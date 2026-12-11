import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause, RotateCcw } from 'lucide-react';
import { ARCHITECTURE_ROUTES, PIPELINE_NODES } from '../data/researchData';

export function PipelineExplorer() {
  const [selectedRouteId, setSelectedRouteId] = useState<string>(ARCHITECTURE_ROUTES[0].id);
  const [selectedStageId, setSelectedStageId] = useState<string>('intent');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const activeRoute =
    ARCHITECTURE_ROUTES.find((r) => r.id === selectedRouteId) ?? ARCHITECTURE_ROUTES[0];
  const activeStage = activeRoute.stages[selectedStageId] ?? activeRoute.stages['intent'];
  const currentIdx = PIPELINE_NODES.findIndex((n) => n.id === selectedStageId);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSelectedStageId((prev) => {
        const idx = PIPELINE_NODES.findIndex((n) => n.id === prev);
        const nextIdx = (idx + 1) % PIPELINE_NODES.length;
        return PIPELINE_NODES[nextIdx].id;
      });
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const handleStep = (delta: number) => {
    setIsPlaying(false);
    const nextIdx = (currentIdx + delta + PIPELINE_NODES.length) % PIPELINE_NODES.length;
    setSelectedStageId(PIPELINE_NODES[nextIdx].id);
  };

  return (
    <section id="pipeline" className="scroll-mt-20 border-y border-slate-200 bg-white">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-sky-700">02. 全链路数据处理流水线</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
            四大技术路线的数据流向与核心控制点
          </h2>
          <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-slate-600">
            切换不同问数 Agent 架构路线并点击流程图中的任意节点，查看该阶段如何完成 Schema 过滤、多表关联约束、代码生成与异常自愈。
          </p>
        </div>

        {/* Playback controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="上一步流程节点"
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>上一步</span>
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>暂停演示</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>自动演示</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="下一步流程节点"
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>下一步</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setSelectedStageId('intent');
            }}
            aria-label="重置流程节点"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Route Selector Tabs */}
      <div
        role="tablist"
        aria-label="问数 Agent 技术路线选择"
        className="mt-6 grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-100/80 p-1.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {ARCHITECTURE_ROUTES.map((route) => {
          const isSelected = route.id === activeRoute.id;
          return (
            <button
              key={route.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setSelectedRouteId(route.id);
              }}
              className={`rounded-lg px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <div className="text-xs font-semibold text-sky-700 truncate">{route.categoryLabel}</div>
              <div className="mt-0.5 text-sm font-semibold truncate">{route.name}</div>
            </button>
          );
        })}
      </div>

      {/* Interactive SVG Flowchart Canvas */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div className="text-sm font-semibold text-slate-900">{activeRoute.subtitle}</div>
          <div className="text-xs text-slate-500">
            代表项目：{activeRoute.representativeProjects.join(' · ')}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <svg
            viewBox="0 0 1140 290"
            className="w-full min-w-[820px] select-none"
            role="img"
            aria-label="问数 Agent 六阶段数据处理交互流程图"
          >
            <defs>
              <marker
                id="arrow-active"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
              </marker>
              <marker
                id="arrow-muted"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
              </marker>
              <marker
                id="arrow-amber"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706" />
              </marker>
            </defs>

            {/* Top external dependency layer: Vector KB & Semantic Registry */}
            <g>
              <rect
                x="210"
                y="14"
                width="335"
                height="46"
                rx="8"
                fill="#f8fafc"
                stroke="#cbd5e1"
                strokeDasharray="4 3"
              />
              <text x="377" y="34" textAnchor="middle" fill="#334155" fontSize="12" fontWeight="600">
                元数据资产层：向量库 · 语义模型 · 外键图谱 · 黄金 SQL
              </text>
              <text x="377" y="50" textAnchor="middle" fill="#64748b" fontSize="11">
                支撑高召回 Schema Linking 与口径对齐
              </text>
              <line
                x1="285"
                y1="60"
                x2="285"
                y2="92"
                stroke="#94a3b8"
                strokeWidth="1.5"
                markerEnd="url(#arrow-muted)"
              />
              <line
                x1="472"
                y1="60"
                x2="472"
                y2="92"
                stroke="#94a3b8"
                strokeWidth="1.5"
                markerEnd="url(#arrow-muted)"
              />
            </g>

            {/* Bottom external dependency layer: Warehouse / Sandbox */}
            <g>
              <rect
                x="765"
                y="224"
                width="175"
                height="50"
                rx="8"
                fill="#f0f9ff"
                stroke="#7dd3fc"
              />
              <text x="852" y="245" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="600">
                {activeRoute.id === 'dbgpt'
                  ? 'Docker / E2B 沙箱 + DuckDB'
                  : activeRoute.id === 'xiyan'
                    ? '沙箱试跑 + 一致性投票'
                    : '只读数仓 / DuckDB Ibis'}
              </text>
              <text x="852" y="262" textAnchor="middle" fill="#0284c7" fontSize="11">
                隔离边界与行列权限控制
              </text>
              <line
                x1="852"
                y1="176"
                x2="852"
                y2="220"
                stroke="#0284c7"
                strokeWidth="1.75"
                markerEnd="url(#arrow-active)"
              />
            </g>

            {/* Self-correction loop from stage 06 back to stage 04 */}
            <path
              d="M 1042 176 L 1042 206 L 662 206 L 662 178"
              fill="none"
              stroke={selectedStageId === 'reflect' ? '#d97706' : '#cbd5e1'}
              strokeWidth={selectedStageId === 'reflect' ? '2' : '1.5'}
              strokeDasharray="5 4"
              markerEnd={selectedStageId === 'reflect' ? 'url(#arrow-amber)' : 'url(#arrow-muted)'}
            />
            <text
              x="852"
              y="199"
              textAnchor="middle"
              fill={selectedStageId === 'reflect' ? '#b45309' : '#64748b'}
              fontSize="11"
              fontWeight="500"
            >
              异常 Traceback / 语义校验失败 → 反思重写循环（Self-Correction）
            </text>

            {/* 6 Main Pipeline Nodes + Connectors */}
            {PIPELINE_NODES.map((node, index) => {
              const x = 18 + index * 188;
              const y = 96;
              const w = 162;
              const h = 78;
              const isSelected = node.id === selectedStageId;
              const isPassed = index <= currentIdx;

              return (
                <g key={node.id}>
                  {/* Connector line to next node */}
                  {index < PIPELINE_NODES.length - 1 && (
                    <line
                      x1={x + w}
                      y1={y + h / 2}
                      x2={x + 188 - 3}
                      y2={y + h / 2}
                      stroke={isPassed ? '#0284c7' : '#cbd5e1'}
                      strokeWidth={isPassed ? '2.2' : '1.75'}
                      className={isPassed ? 'svg-flow-animated' : ''}
                      markerEnd={isPassed ? 'url(#arrow-active)' : 'url(#arrow-muted)'}
                    />
                  )}

                  {/* Clickable node group */}
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label={`查看步骤 ${node.order} ${node.label}`}
                    onClick={() => {
                      setIsPlaying(false);
                      setSelectedStageId(node.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setIsPlaying(false);
                        setSelectedStageId(node.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx="10"
                      fill={isSelected ? '#0284c7' : isPassed ? '#f0f9ff' : '#ffffff'}
                      stroke={isSelected ? '#0369a1' : isPassed ? '#38bdf8' : '#cbd5e1'}
                      strokeWidth={isSelected ? '2' : '1.25'}
                    />
                    <text
                      x={x + 14}
                      y={y + 24}
                      fill={isSelected ? '#bae6fd' : '#0284c7'}
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      STEP {node.order}
                    </text>
                    <text
                      x={x + 14}
                      y={y + 46}
                      fill={isSelected ? '#ffffff' : '#0f172a'}
                      fontSize="13.5"
                      fontWeight="600"
                    >
                      {node.label}
                    </text>
                    <text
                      x={x + 14}
                      y={y + 65}
                      fill={isSelected ? '#e0f2fe' : '#64748b'}
                      fontSize="11"
                    >
                      {node.sub}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Stage Detailed Deck (Single-level flat grid, zero nested borders) */}
        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2 text-xs font-medium text-sky-700">
              <span className="font-mono">STEP {activeStage.stageOrder}</span>
              <span aria-hidden="true">·</span>
              <span>{activeRoute.name}</span>
            </div>
            <h3 className="mt-1.5 text-xl font-bold text-slate-900">{activeStage.title}</h3>
            <p className="mt-2 text-sm font-medium text-slate-800">{activeStage.role}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{activeStage.mechanism}</p>

            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <div>
                <div className="text-xs font-medium text-slate-500">本阶段输出物</div>
                <div className="mt-1 text-sm font-medium text-slate-900">
                  {activeStage.outputArtifact}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500">适用业务场景</div>
                <div className="mt-1 text-sm text-slate-700">{activeRoute.bestFor}</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            {activeStage.codeExample ? (
              <div className="h-full rounded-xl bg-slate-900 p-4 text-slate-100">
                <div className="text-xs font-medium text-sky-300">
                  {activeStage.codeExample.caption}
                </div>
                <pre className="mt-2.5 overflow-x-auto text-xs leading-relaxed text-slate-100">
                  <code>{activeStage.codeExample.code}</code>
                </pre>
              </div>
            ) : (
              <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-5">
                <div>
                  <div className="text-xs font-medium text-slate-500">路线核心设计哲学</div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {activeRoute.corePhilosophy}
                  </p>
                </div>
                <div className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-500">
                  提示：点击流程图中 STEP 03 或 STEP 04 可查看该路线的核心 S2SQL / MDL / M-Schema / Python 代码样本。
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
