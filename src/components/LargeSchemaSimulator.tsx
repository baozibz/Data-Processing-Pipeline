import { useState, useMemo } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { computeSchemaPruningFunnel } from '../utils/pipelineLogic';

const PRESETS = [
  { label: '30 张表 · 中小型业务库', count: 30 },
  { label: '300 张表 · 部门级数仓', count: 300 },
  { label: '1,800 张表 · 企业级全量数仓', count: 1800 },
];

export function LargeSchemaSimulator() {
  const [tableCount, setTableCount] = useState<number>(600);
  const metrics = useMemo(() => computeSchemaPruningFunnel(tableCount), [tableCount]);

  const stages = [
    {
      step: '01',
      name: '原始物理表全集',
      value: `${metrics.rawTables} 张表`,
      barRatio: 100,
      desc: '直接塞入 DDL 约需 ' + metrics.rawPromptTokens.toLocaleString() + ' Tokens，远超有效注意力区间',
    },
    {
      step: '02',
      name: '按日/月分表通配折叠',
      value: `${metrics.afterPartitionFolding} 张逻辑表`,
      barRatio: Math.max(12, Math.round((metrics.afterPartitionFolding / metrics.rawTables) * 100)),
      desc: '将 log_20260101.. 等分片表折叠为 log_*（Spider 2.0 关键工程优化）',
    },
    {
      step: '03',
      name: '业务域路由（Domain Routing）',
      value: `${metrics.afterDomainRouting} 张域内表`,
      barRatio: Math.max(10, Math.round((metrics.afterDomainRouting / metrics.rawTables) * 100)),
      desc: '参考 Databricks Multi-Space / Snowflake 语义域，先定位主题域再检索',
    },
    {
      step: '04',
      name: 'TableRAG 向量 + BM25 粗召回',
      value: `${metrics.afterVectorRecall} 张核心候选`,
      barRatio: Math.max(8, Math.round((metrics.afterVectorRecall / metrics.rawTables) * 100)),
      desc: '依据表注释、指标描述与历史 SQL 语义相似度筛选核心表',
    },
    {
      step: '05',
      name: '外键图谱 1~2 跳扩散补全',
      value: `${metrics.afterGraphExpansion} 张完整关联图`,
      barRatio: Math.max(8, Math.round((metrics.afterGraphExpansion / metrics.rawTables) * 100)),
      desc: '沿外键/血缘图自动拉回必要的桥接表与维度表，防止断链',
    },
    {
      step: '06',
      name: '列裁剪 + LSH 值检索 + M-Schema',
      value: `${metrics.finalColumns} 列 · ${metrics.prunedMSchemaTokens} Tokens`,
      barRatio: 6,
      desc: '只保留相关列与 LSH 命中的枚举样本值，打包为高信噪比 M-Schema',
    },
  ];

  const isHighRisk = metrics.rawTables >= 300;
  const isMidRisk = metrics.rawTables >= 50 && metrics.rawTables < 300;

  return (
    <section id="largeschema" className="scroll-mt-20 border-y border-slate-200 bg-white">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium text-sky-700">04. 表数量特别大时的应对架构</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
            千张级表规模下的六层 Schema Linking 裁剪漏斗
          </h2>
          <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-slate-600">
            拖动库表规模滑块，观察 XiYan-SQL、JoyDataAgent (TableRAG) 与 Databricks Genie 如何将数百上千张表逐级压缩为几千 Token 以内的高精度上下文。
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.count}
              type="button"
              onClick={() => setTableCount(preset.count)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tableCount === preset.count
                  ? 'border-sky-600 bg-sky-50 text-sky-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Control & Live Metrics Deck */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="table-count-slider" className="text-sm font-semibold text-slate-900">
                数仓物理表总数
              </label>
              <span className="font-mono text-lg font-bold text-sky-700 tabular-nums">
                {metrics.rawTables.toLocaleString()} 张表
              </span>
            </div>

            <input
              id="table-count-slider"
              type="range"
              min={10}
              max={2500}
              step={10}
              value={tableCount}
              onChange={(e) => setTableCount(Number(e.target.value))}
              className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-sky-700"
            />
            <div className="mt-2 flex justify-between font-mono text-[11px] text-slate-400 tabular-nums">
              <span>10 张</span>
              <span>500 张</span>
              <span>1,500 张</span>
              <span>2,500 张</span>
            </div>

            {/* Key KPI grid */}
            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5">
              <div>
                <div className="text-xs text-slate-500">原始全量 DDL 估算</div>
                <div className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {metrics.rawPromptTokens.toLocaleString()} Tok
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">裁剪后 M-Schema</div>
                <div className="mt-1 font-mono text-lg font-semibold text-sky-700 tabular-nums">
                  {metrics.prunedMSchemaTokens.toLocaleString()} Tok
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">上下文 Token 压缩率</div>
                <div className="mt-1 font-mono text-lg font-semibold text-emerald-700 tabular-nums">
                  -{metrics.tokenReductionPct}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">最终入模表 / 字段</div>
                <div className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {metrics.afterGraphExpansion} 表 / {metrics.finalColumns} 列
                </div>
              </div>
            </div>
          </div>

          {/* Explicit text + icon status indicator (No hue-only state) */}
          <div
            className={`mt-6 flex items-start gap-2.5 rounded-lg border p-3.5 text-xs leading-relaxed ${
              isHighRisk
                ? 'border-amber-200 bg-amber-50 text-amber-900'
                : isMidRisk
                  ? 'border-sky-200 bg-sky-50 text-sky-900'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900'
            }`}
          >
            {isHighRisk ? (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
            ) : isMidRisk ? (
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-sky-700" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
            )}
            <div>
              <span className="font-semibold">多表陷阱与选表风险评估：</span>
              {metrics.fanTrapRiskLevel}
            </div>
          </div>
        </div>

        {/* Interactive 6-Stage Pruning Funnel */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              实时 Schema 压缩漏斗流程
            </h3>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {metrics.rawTables} 表 → {metrics.afterGraphExpansion} 表
            </span>
          </div>

          <div className="mt-4 space-y-3.5">
            {stages.map((stage) => (
              <div key={stage.step} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-slate-800">
                    <span className="font-mono text-sky-700">{stage.step}</span>
                    <span>{stage.name}</span>
                  </div>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {stage.value}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-sky-600 transition-all duration-300"
                    style={{ width: `${stage.barRatio}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500">{stage.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
