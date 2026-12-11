import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { SANDBOX_MODELS, SANDBOX_ILLUSTRATION } from '../data/researchData';

export function SandboxArchitecture() {
  const [selectedId, setSelectedId] = useState<string>(SANDBOX_MODELS[0].id);
  const [imgFailed, setImgFailed] = useState(false);

  const active = SANDBOX_MODELS.find((s) => s.id === selectedId) ?? SANDBOX_MODELS[0];

  return (
    <section id="sandbox" className="scroll-mt-20 border-y border-slate-200 bg-white">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-sky-700">04. 外置沙箱与安全隔离边界</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
              外置代码沙箱如何隔离执行风险与生产数仓压力？
            </h2>
            <p className="mt-3 max-w-[66ch] text-sm leading-relaxed text-slate-600">
              当 Agent 具备自主写 Python 清洗、多表混算和绘图能力时，直接跑在宿主机存在任意代码执行与拖库风险。
              业界按能力边界分化出四类隔离方案，其中「<strong className="font-semibold text-slate-900">E2B / Docker 外置沙箱 + 内嵌 DuckDB</strong>」正成为复杂分析 Agent 的主流最佳实践。
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[4/3] max-h-[250px] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              {!imgFailed ? (
                <img
                  src={SANDBOX_ILLUSTRATION}
                  alt="外置微虚拟机容器沙箱与企业数仓物理隔离屏障剖面图"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center bg-slate-100 p-6 text-center">
                  <ShieldCheck className="h-8 w-8 text-emerald-700" aria-hidden="true" />
                  <p className="mt-2 text-xs font-medium text-slate-700">沙箱安全隔离边界</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sandbox Selector Tabs */}
        <div
          role="tablist"
          aria-label="外置沙箱架构方案切换"
          className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-4"
        >
          {SANDBOX_MODELS.map((model) => {
            const isSelected = model.id === active.id;
            return (
              <button
                key={model.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedId(model.id)}
                className={`rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                {model.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Security Boundary Flowchart SVG */}
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800">
              隔离数据流拓扑：{active.name}
            </span>
            <span className="text-xs text-slate-500">适用项目：{active.projects}</span>
          </div>

          <svg
            viewBox="0 0 1060 175"
            className="w-full min-w-[760px]"
            role="img"
            aria-label="主控网关、安全隔离墙与外置沙箱的数据传输拓扑图"
          >
            <defs>
              <marker id="sb-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
              </marker>
              <marker id="sb-ret" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
              </marker>
            </defs>

            {/* Zone 1: Enterprise Warehouse & Control Plane */}
            <rect x="12" y="16" width="414" height="142" rx="10" fill="#ffffff" stroke="#cbd5e1" />
            <text x="28" y="38" fontSize="11" fontWeight="700" fill="#475569">
              可信企业内网平面（控制面 + 生产数仓）
            </text>

            <rect x="28" y="54" width="165" height="84" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
            <text x="110" y="80" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0f172a">
              主控网关 &amp; 权限引擎
            </text>
            <text x="110" y="99" textAnchor="middle" fontSize="10.5" fill="#64748b">
              Schema Linking / RLS
            </text>
            <text x="110" y="116" textAnchor="middle" fontSize="10.5" fill="#64748b">
              凭证不进沙箱
            </text>

            <line x1="193" y1="96" x2="234" y2="96" stroke="#0284c7" strokeWidth="1.75" markerEnd="url(#sb-arrow)" />

            <rect x="238" y="54" width="172" height="84" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
            <text x="324" y="80" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0f172a">
              {active.id === 'sql-guardrails' ? 'SQL AST 校验与改写' : '窄表切片导出通道'}
            </text>
            <text x="324" y="99" textAnchor="middle" fontSize="10.5" fill="#64748b">
              {active.id === 'sql-guardrails' ? 'LIMIT + 只读 SELECT' : '裁剪为 Parquet / Arrow'}
            </text>
            <text x="324" y="116" textAnchor="middle" fontSize="10.5" fill="#64748b">
              最小授权数据面
            </text>

            {/* Security Wall */}
            <line
              x1="494"
              y1="12"
              x2="494"
              y2="162"
              stroke="#dc2626"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <rect x="438" y="66" width="112" height="40" rx="6" fill="#fef2f2" stroke="#fca5a5" />
            <text x="494" y="84" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#991b1b">
              网络与内核隔离墙
            </text>
            <text x="494" y="99" textAnchor="middle" fontSize="10" fill="#b91c1c">
              禁内网直连
            </text>

            <line x1="410" y1="86" x2="436" y2="86" stroke="#0284c7" strokeWidth="1.75" markerEnd="url(#sb-arrow)" />
            <line x1="550" y1="86" x2="584" y2="86" stroke="#0284c7" strokeWidth="1.75" markerEnd="url(#sb-arrow)" />

            {/* Zone 2: Isolated Sandbox Execution Plane */}
            <rect x="588" y="16" width="460" height="142" rx="10" fill="#f0f9ff" stroke="#38bdf8" />
            <text x="606" y="38" fontSize="11" fontWeight="700" fill="#0369a1">
              隔离执行平面：{active.shortLabel}
            </text>

            <rect x="606" y="54" width="196" height="84" rx="8" fill="#ffffff" stroke="#7dd3fc" />
            <text x="704" y="79" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0f172a">
              {active.id === 'sql-guardrails'
                ? '只读副本查询池'
                : active.id === 'dify-seccomp'
                  ? 'Seccomp Python 沙盒'
                  : '隔离运行时 + DuckDB'}
            </text>
            <text x="704" y="99" textAnchor="middle" fontSize="10.5" fill="#475569">
              {active.id === 'sql-guardrails'
                ? '资源组熔断 · 仅查不写'
                : '沙箱内高速试错多表关联'}
            </text>
            <text x="704" y="116" textAnchor="middle" fontSize="10.5" fill="#0284c7">
              冷启动: {active.svgColdStart}
            </text>

            <line x1="802" y1="96" x2="844" y2="96" stroke="#059669" strokeWidth="1.75" markerEnd="url(#sb-ret)" />

            <rect x="848" y="54" width="182" height="84" rx="8" fill="#ecfdf5" stroke="#6ee7b7" />
            <text x="939" y="80" textAnchor="middle" fontSize="12" fontWeight="600" fill="#065f46">
              安全产物回传
            </text>
            <text x="939" y="99" textAnchor="middle" fontSize="10.5" fill="#047857">
              表格 JSON / Plotly 图表
            </text>
            <text x="939" y="116" textAnchor="middle" fontSize="10.5" fill="#047857">
              {active.svgState}
            </text>
          </svg>
        </div>

        {/* Details Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-sm leading-relaxed text-slate-600">{active.architectureSummary}</p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-200 pt-4 text-xs">
              <div>
                <dt className="text-slate-500">隔离强度</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{active.isolationLevel}</dd>
              </div>
              <div>
                <dt className="text-slate-500">冷启动延迟</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                  {active.coldStart}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">会话状态保持</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{active.statefulness}</dd>
              </div>
              <div>
                <dt className="text-slate-500">网络出站策略</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{active.networkPolicy}</dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {active.layers.map((layer, idx) => (
                <div key={layer.name} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="font-mono text-[11px] font-semibold text-sky-700">
                    LAYER 0{idx + 1}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-900">{layer.name}</div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{layer.role}</p>
                  <div className="mt-2 font-mono text-[11px] text-slate-500">{layer.tech}</div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-semibold text-slate-900">安全边界要点</div>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600">
                {active.securityBoundaryNotes.map((note) => (
                  <li key={note} className="flex items-start gap-2">
                    <span className="text-sky-700 font-bold" aria-hidden="true">·</span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
