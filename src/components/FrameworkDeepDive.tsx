import { useState } from 'react';
import { ChevronLeft, ChevronRight, Code2, FolderGit2, GitBranch } from 'lucide-react';
import { FRAMEWORK_DEEP_DIVES, FrameworkSourceSpec } from '../data/frameworkDeepDive';

function getFeedbackBoxX(order: string): number {
  const index = Math.max(0, Number(order) - 1);
  return 20 + index * 224 + 92;
}

export function FrameworkDeepDive() {
  const [activeFrameworkId, setActiveFrameworkId] = useState<string>(
    FRAMEWORK_DEEP_DIVES[0].id
  );
  const [activeNodeIndex, setActiveNodeIndex] = useState<number>(0);

  const spec: FrameworkSourceSpec =
    FRAMEWORK_DEEP_DIVES.find((f) => f.id === activeFrameworkId) ??
    FRAMEWORK_DEEP_DIVES[0];

  const safeNodeIndex = Math.min(activeNodeIndex, spec.flowNodes.length - 1);
  const currentNode = spec.flowNodes[safeNodeIndex] ?? spec.flowNodes[0];

  const handleSelectFramework = (id: string) => {
    setActiveFrameworkId(id);
    setActiveNodeIndex(0);
  };

  const fromX = getFeedbackBoxX(spec.feedbackFromOrder);
  const toX = getFeedbackBoxX(spec.feedbackToOrder);

  return (
    <section
      id="deepdive"
      className="scroll-mt-20 border-t border-slate-200 bg-white py-14 sm:py-16"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-sky-700">
              06. 源码级内部机制与流程图拆解
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              8 大框架源码调用链、数据结构流转与三线执行图谱
            </h2>
            <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-slate-600">
              切换任意开源问数框架，点击源码流程图中的核心类/算子节点，查看真实包路径、输入输出数据结构、闭环纠错分支、伪代码实现，以及大表裁剪/多表关联/外置沙箱的三线内部架构图。
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setActiveNodeIndex(
                  (safeNodeIndex - 1 + spec.flowNodes.length) % spec.flowNodes.length
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>上一节点</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveNodeIndex((safeNodeIndex + 1) % spec.flowNodes.length)
              }
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer"
            >
              <span>下一节点</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Framework switcher */}
        <div
          role="tablist"
          aria-label="选择拆解框架源码"
          className="mt-6 grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-100 p-1.5 sm:grid-cols-4 lg:grid-cols-8"
        >
          {FRAMEWORK_DEEP_DIVES.map((fw) => {
            const isSelected = fw.id === spec.id;
            return (
              <button
                key={fw.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectFramework(fw.id)}
                className={`rounded-lg px-2.5 py-2 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                <div className="text-[11px] font-semibold text-sky-700 truncate">
                  {fw.shortName}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500 truncate">
                  {fw.patternBadge}
                </div>
              </button>
            );
          })}
        </div>

        {/* Framework header metadata */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
          <div className="flex flex-col gap-3 border-b border-slate-200 pb-3.5 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold text-slate-900">{spec.name}</h3>
              <p className="mt-1 text-sm text-slate-600">{spec.summary}</p>
            </div>
            <div className="text-left md:text-right text-xs text-slate-500 space-y-1 shrink-0 md:max-w-[380px]">
              <div className="inline-flex items-center gap-1.5 font-mono text-slate-700 md:justify-end">
                <FolderGit2 className="h-3.5 w-3.5 text-sky-600 shrink-0" aria-hidden="true" />
                <span>{spec.repo}</span>
              </div>
              <div className="font-mono text-[11px] text-slate-500">{spec.techStack}</div>
            </div>
          </div>

          {/* Flowchart 1: Source Call Chain & Feedback Loop SVG */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
              <span className="inline-flex items-center gap-1.5">
                <GitBranch className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                <span>核心源码执行流与异常自愈闭环（点击任意模块节点下钻源码实现）</span>
              </span>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                Node {currentNode.order} / 0{spec.flowNodes.length}
              </span>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-3">
              <svg
                viewBox="0 0 1120 238"
                className="w-full min-w-[880px] select-none"
                role="img"
                aria-label={`${spec.name} 源码调用流程图`}
              >
                <defs>
                  <marker
                    id="dd-arrow"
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
                    id="dd-arrow-muted"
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
                    id="dd-arrow-amber"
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

                {/* Feedback loop under nodes */}
                <path
                  d={`M ${fromX} 152 L ${fromX} 192 L ${toX} 192 L ${toX} 156`}
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="1.75"
                  strokeDasharray="5 4"
                  markerEnd="url(#dd-arrow-amber)"
                />
                <rect
                  x={Math.min(fromX, toX) + Math.abs(fromX - toX) / 2 - 210}
                  y="179"
                  width="420"
                  height="24"
                  rx="6"
                  fill="#fffbeb"
                  stroke="#fde68a"
                />
                <text
                  x={Math.min(fromX, toX) + Math.abs(fromX - toX) / 2}
                  y="195"
                  textAnchor="middle"
                  fill="#92400e"
                  fontSize="11"
                  fontWeight="600"
                >
                  {spec.feedbackLoopLabel}
                </text>

                {spec.flowNodes.map((node, idx) => {
                  const x = 20 + idx * 224;
                  const y = 52;
                  const w = 184;
                  const h = 100;
                  const isSelected = idx === safeNodeIndex;
                  const isPassed = idx <= safeNodeIndex;
                  const gapMidX = x + w + 20;
                  const outLabel =
                    node.dataOut.length > 22
                      ? `${node.dataOut.slice(0, 21)}…`
                      : node.dataOut;

                  return (
                    <g key={node.id}>
                      {idx < spec.flowNodes.length - 1 && (
                        <>
                          <line
                            x1={x + w}
                            y1={y + h / 2}
                            x2={x + 220}
                            y2={y + h / 2}
                            stroke={isPassed ? '#0284c7' : '#cbd5e1'}
                            strokeWidth="1.75"
                            className={isPassed ? 'svg-flow-line' : ''}
                            markerEnd={
                              isPassed ? 'url(#dd-arrow)' : 'url(#dd-arrow-muted)'
                            }
                          />
                          <line
                            x1={gapMidX}
                            y1={28}
                            x2={gapMidX}
                            y2={y + h / 2 - 2}
                            stroke="#cbd5e1"
                            strokeWidth="1"
                            strokeDasharray="2 2"
                          />
                          <text
                            x={gapMidX}
                            y={20}
                            textAnchor="middle"
                            fill="#475569"
                            fontSize="10.5"
                            fontWeight="600"
                          >
                            {node.edgeLabel}
                          </text>
                        </>
                      )}

                      <g
                        role="button"
                        tabIndex={0}
                        aria-label={`${node.order} ${node.moduleName}`}
                        onClick={() => setActiveNodeIndex(idx)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveNodeIndex(idx);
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
                          fill={
                            isSelected ? '#0284c7' : isPassed ? '#f0f9ff' : '#ffffff'
                          }
                          stroke={
                            isSelected ? '#0369a1' : isPassed ? '#38bdf8' : '#cbd5e1'
                          }
                          strokeWidth={isSelected ? '2' : '1.25'}
                        />
                        <text
                          x={x + 12}
                          y={y + 22}
                          fill={isSelected ? '#bae6fd' : '#0284c7'}
                          fontSize="10.5"
                          fontWeight="700"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          NODE {node.order}
                        </text>
                        <text
                          x={x + 12}
                          y={y + 44}
                          fill={isSelected ? '#ffffff' : '#0f172a'}
                          fontSize="13"
                          fontWeight="700"
                        >
                          {node.moduleName}
                        </text>
                        <text
                          x={x + 12}
                          y={y + 64}
                          fill={isSelected ? '#e0f2fe' : '#64748b'}
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {node.packagePath.length > 26
                            ? `${node.packagePath.slice(0, 25)}…`
                            : node.packagePath}
                        </text>
                        <text
                          x={x + 12}
                          y={y + 84}
                          fill={isSelected ? '#f0f9ff' : '#475569'}
                          fontSize="10"
                          fontWeight="500"
                        >
                          输出: {outLabel}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Selected Node Detail + Code Inspector */}
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="font-mono text-xs font-semibold text-sky-700">
                    NODE {currentNode.order} · {currentNode.packagePath}
                  </span>
                  <h4 className="mt-0.5 text-lg font-bold text-slate-900">
                    {currentNode.moduleName}
                  </h4>
                </div>
                <div className="font-mono text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1">
                  {currentNode.dataIn} → {currentNode.dataOut}
                </div>
              </div>

              <p className="text-sm leading-relaxed text-slate-700">
                {currentNode.mechanism}
              </p>

              <div className="border-t border-slate-100 pt-3">
                <div className="text-xs font-semibold text-slate-800 mb-2">
                  核心源码模块清单（{spec.shortName}）
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {spec.keyModules.map((mod) => (
                    <div
                      key={mod.path}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                    >
                      <div className="font-mono text-[11px] font-semibold text-sky-800 truncate">
                        {mod.path}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-600">{mod.role}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-slate-900 p-4 text-slate-100 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-sky-300 font-semibold mb-2.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>节点源码级核心逻辑示意</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {currentNode.id}
                  </span>
                </div>
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-100">
                  <code>{currentNode.codeSnippet}</code>
                </pre>
              </div>
              <div className="mt-4 border-t border-slate-800 pt-2.5 text-[11px] text-slate-400">
                数据结构契约：{currentNode.dataIn} 经本节点处理后输出 {currentNode.dataOut}
              </div>
            </div>
          </div>

          {/* Flowchart 2: 3-Lane Internal Pipeline SVG */}
          <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="text-xs font-semibold text-slate-800">
                内部三线专项处理流程图（{spec.shortName}：超大表裁剪 × 多表计算 × 外置隔离）
              </div>
              <span className="text-[11px] text-slate-500">
                对比三大核心工程难题在源码中的真实流水线分段
              </span>
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox="0 0 1080 216"
                className="w-full min-w-[820px] select-none"
                role="img"
                aria-label={`${spec.shortName} 三线内部机制流程图`}
              >
                <defs>
                  <marker
                    id="lane-sky"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
                  </marker>
                  <marker
                    id="lane-emerald"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
                  </marker>
                  <marker
                    id="lane-slate"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
                  </marker>
                </defs>

                {[
                  {
                    y: 12,
                    label: '超大表裁剪线',
                    sub: 'Large Schema',
                    steps: spec.threeLaneFlow.largeSchemaSteps,
                    fill: '#f0f9ff',
                    stroke: '#7dd3fc',
                    text: '#0369a1',
                    marker: 'lane-sky',
                    arrowColor: '#0284c7',
                  },
                  {
                    y: 80,
                    label: '多表计算线',
                    sub: 'Multi-Table',
                    steps: spec.threeLaneFlow.multiTableSteps,
                    fill: '#ecfdf5',
                    stroke: '#6ee7b7',
                    text: '#065f46',
                    marker: 'lane-emerald',
                    arrowColor: '#059669',
                  },
                  {
                    y: 148,
                    label: '安全沙箱线',
                    sub: 'Sandbox / Guard',
                    steps: spec.threeLaneFlow.sandboxSteps,
                    fill: '#f8fafc',
                    stroke: '#cbd5e1',
                    text: '#1e293b',
                    marker: 'lane-slate',
                    arrowColor: '#475569',
                  },
                ].map((lane) => (
                  <g key={lane.label}>
                    <rect
                      x="8"
                      y={lane.y}
                      width="148"
                      height="52"
                      rx="8"
                      fill="#ffffff"
                      stroke={lane.stroke}
                    />
                    <text
                      x="22"
                      y={lane.y + 23}
                      fontSize="12"
                      fontWeight="700"
                      fill={lane.text}
                    >
                      {lane.label}
                    </text>
                    <text
                      x="22"
                      y={lane.y + 40}
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                      fill="#64748b"
                    >
                      {lane.sub}
                    </text>

                    {lane.steps.map((stepText, sIdx) => {
                      const bx = 184 + sIdx * 304;
                      return (
                        <g key={sIdx}>
                          {sIdx === 0 && (
                            <line
                              x1="156"
                              y1={lane.y + 26}
                              x2="180"
                              y2={lane.y + 26}
                              stroke={lane.arrowColor}
                              strokeWidth="1.5"
                              markerEnd={`url(#${lane.marker})`}
                            />
                          )}
                          <rect
                            x={bx}
                            y={lane.y}
                            width="268"
                            height="52"
                            rx="8"
                            fill={lane.fill}
                            stroke={lane.stroke}
                          />
                          <text
                            x={bx + 134}
                            y={lane.y + 30}
                            textAnchor="middle"
                            fontSize="12"
                            fontWeight="600"
                            fill={lane.text}
                          >
                            {stepText}
                          </text>
                          {sIdx < 2 && (
                            <line
                              x1={bx + 268}
                              y1={lane.y + 26}
                              x2={bx + 300}
                              y2={lane.y + 26}
                              stroke={lane.arrowColor}
                              strokeWidth="1.5"
                              markerEnd={`url(#${lane.marker})`}
                            />
                          )}
                        </g>
                      );
                    })}
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
