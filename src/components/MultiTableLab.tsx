import { useState } from 'react';
import { AlertTriangle, CheckCircle2, GitMerge } from 'lucide-react';
import { MULTI_TABLE_PATTERNS, MULTITABLE_ILLUSTRATION } from '../data/researchData';

export function MultiTableLab() {
  const [selectedId, setSelectedId] = useState<string>(MULTI_TABLE_PATTERNS[0].id);
  const [imgFailed, setImgFailed] = useState(false);

  const active = MULTI_TABLE_PATTERNS.find((p) => p.id === selectedId) ?? MULTI_TABLE_PATTERNS[0];

  return (
    <section id="multitable" className="scroll-mt-20 border-y border-slate-200 bg-white">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-sky-700">02. 多张表加工与关联计算机制</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
              如何防止多表 JOIN 幻觉与指标扇形膨胀（Fan Trap）？
            </h2>
            <p className="mt-3 max-w-[66ch] text-sm leading-relaxed text-slate-600">
              多表问数最大的难点并非“生成 JOIN 关键词”，而是主表（如订单）与明细表（如退货明细）在{' '}
              <span className="font-mono text-slate-800">1:N</span> 关联后直接{' '}
              <span className="font-mono text-slate-800">SUM()</span> 会导致金额翻倍。成熟项目主要通过以下四种工程模式解决多表加工计算。
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[4/3] max-h-[250px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              {!imgFailed ? (
                <img
                  src={MULTITABLE_ILLUSTRATION}
                  alt="多表星型雪花关联与聚合立方体架构示意图"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center bg-slate-100 p-6 text-center">
                  <GitMerge className="h-8 w-8 text-sky-700" aria-hidden="true" />
                  <p className="mt-2 text-xs font-medium text-slate-700">星型 / 雪花多表关联模型</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4 Pattern Tabs */}
        <div
          role="tablist"
          aria-label="多表加工模式切换"
          className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-4"
        >
          {MULTI_TABLE_PATTERNS.map((pattern) => {
            const isSelected = pattern.id === active.id;
            return (
              <button
                key={pattern.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedId(pattern.id)}
                className={`rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-sky-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                {pattern.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Pattern Visual Flow + Mechanics */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <div className="text-xs font-medium text-slate-500">代表项目：{active.projects}</div>
              <h3 className="mt-1 text-lg font-bold text-slate-900">{active.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{active.mechanism}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-semibold text-slate-800">核心解决的工程痛点</div>
              <p className="mt-1 text-sm text-slate-600">{active.riskSolved}</p>
            </div>

            {/* 3-step SVG/Structured process */}
            <div className="space-y-3">
              {active.steps.map((step, idx) => (
                <div
                  key={step.label}
                  className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3"
                >
                  <span className="font-mono text-xs font-semibold text-sky-700 pt-0.5 tabular-nums">
                    0{idx + 1}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{step.label}</div>
                    <div className="mt-0.5 text-xs text-slate-600">{step.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Visual Fan-Trap Diagram + Side-by-Side Code */}
          <div className="lg:col-span-7 space-y-4">
            {/* Inline SVG visual explanation */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-2 text-xs font-semibold text-slate-700">
                多表关联计算逻辑对比图（直接关联膨胀 vs 分层加工收敛）
              </div>
              <svg
                viewBox="0 0 680 150"
                className="w-full min-w-[540px]"
                role="img"
                aria-label="多表关联直接累加膨胀与分步预聚合收敛对比流程图"
              >
                <defs>
                  <marker id="mt-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626" />
                  </marker>
                  <marker id="mt-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
                  </marker>
                </defs>

                {/* Top Path: Naive Join */}
                <rect x="8" y="14" width="128" height="44" rx="6" fill="#fff" stroke="#cbd5e1" />
                <text x="72" y="34" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0f172a">orders (1行)</text>
                <text x="72" y="49" textAnchor="middle" fontSize="10" fill="#64748b">pay_amt = 100</text>

                <line x1="136" y1="36" x2="174" y2="36" stroke="#dc2626" strokeWidth="1.5" markerEnd="url(#mt-red)" />

                <rect x="178" y="14" width="156" height="44" rx="6" fill="#fff" stroke="#fca5a5" />
                <text x="256" y="34" textAnchor="middle" fontSize="11" fontWeight="600" fill="#991b1b">直连 order_items (3行)</text>
                <text x="256" y="49" textAnchor="middle" fontSize="10" fill="#b91c1c">行膨胀为 3 行</text>

                <line x1="334" y1="36" x2="372" y2="36" stroke="#dc2626" strokeWidth="1.5" markerEnd="url(#mt-red)" />

                <rect x="376" y="14" width="292" height="44" rx="6" fill="#fef2f2" stroke="#fca5a5" />
                <text x="522" y="34" textAnchor="middle" fontSize="11" fontWeight="600" fill="#991b1b">
                  ▲ 风险：直接 SUM(pay_amt) = 300（虚增 3 倍）
                </text>
                <text x="522" y="49" textAnchor="middle" fontSize="10" fill="#b91c1c">
                  无粒度约束导致 Fan Trap
                </text>

                {/* Bottom Path: Governed / Sandbox Pre-Aggregation */}
                <rect x="8" y="88" width="128" height="48" rx="6" fill="#fff" stroke="#cbd5e1" />
                <text x="72" y="109" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0f172a">事实表 A / B</text>
                <text x="72" y="125" textAnchor="middle" fontSize="10" fill="#64748b">不同粒度分开</text>

                <line x1="136" y1="112" x2="174" y2="112" stroke="#059669" strokeWidth="1.5" markerEnd="url(#mt-blue)" />

                <rect x="178" y="88" width="176" height="48" rx="6" fill="#ecfdf5" stroke="#6ee7b7" />
                <text x="266" y="109" textAnchor="middle" fontSize="11" fontWeight="600" fill="#065f46">
                  {active.id === 'sandbox-duckdb' ? '切片入沙箱 DuckDB 运算' : 'CTE / 粒度图先各自聚合'}
                </text>
                <text x="266" y="125" textAnchor="middle" fontSize="10" fill="#047857">对齐到同一维度主键</text>

                <line x1="354" y1="112" x2="392" y2="112" stroke="#059669" strokeWidth="1.5" markerEnd="url(#mt-blue)" />

                <rect x="396" y="88" width="272" height="48" rx="6" fill="#ecfdf5" stroke="#34d399" />
                <text x="532" y="109" textAnchor="middle" fontSize="11" fontWeight="600" fill="#065f46">
                  ● 正确：按公共维度键安全 JOIN（总额 = 100）
                </text>
                <text x="532" y="125" textAnchor="middle" fontSize="10" fill="#047857">口径零膨胀 · 逻辑可追溯</text>
              </svg>
            </div>

            {/* Anti-pattern vs Recommended SQL/Python */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>常见多表陷阱（Anti-Pattern）</span>
              </div>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs leading-relaxed text-amber-100">
                <code>{active.antiPatternSql}</code>
              </pre>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{active.recommendedCodeTitle}</span>
              </div>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs leading-relaxed text-emerald-100">
                <code>{active.recommendedCode}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
