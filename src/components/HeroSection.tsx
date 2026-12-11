import { useState } from 'react';
import { ArrowDownRight, Layers } from 'lucide-react';
import { HERO_ILLUSTRATION } from '../data/researchData';
import type { SectionId } from './TopNav';

interface HeroSectionProps {
  onNavigate: (id: SectionId) => void;
}

const SUMMARY_METRICS = [
  { value: '8 个', label: '代表性开源与工业项目', note: 'SuperSonic / WrenAI / DB-GPT / XiYan 等' },
  { value: '4 种', label: '多表关联加工范式', note: '粒度有向图 / DuckDB 混算 / AST 模板 / 探查 CTE' },
  { value: '6 阶段', label: '超大表 Schema 裁剪链', note: '分表折叠至 M-Schema 压缩降低 95%+ Token' },
  { value: '4 类', label: '外置沙箱与隔离方案', note: 'MicroVM / 有状态 Docker / Seccomp / 只读 AST' },
];

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="top" className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-sky-700">
                深度技术调研 · 数据处理链路 · 工程架构图谱
              </p>
              <h1 className="mt-3 text-[26px] font-bold leading-[1.25] tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.16] [text-wrap:balance]">
                问数 Agent 架构解析：多表计算、超大表裁剪与外置沙箱
              </h1>
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-slate-600">
                对比腾讯音乐 SuperSonic、WrenAI、DB-GPT、Vanna、DataEase SQLBot、MetaGPT Data
                Interpreter、京东 JoyDataAgent 与阿里 XiYan-SQL，拆解从自然语言到复杂多表计算的端到端工程实现。
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('pipeline')}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sky-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>交互查看全链路流程图</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('largeschema')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Layers className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <span>模拟千张表裁剪漏斗</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[260px] overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              {!imgFailed ? (
                <img
                  src={HERO_ILLUSTRATION}
                  alt="问数 Agent 语义层、关系表图谱与外置微虚拟机沙箱架构等轴测示意图"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-sky-50 p-6 text-center">
                  <Layers className="h-10 w-10 text-sky-700" aria-hidden="true" />
                  <p className="mt-3 text-sm font-semibold text-slate-800">
                    语义层 · 多表图谱 · 外置隔离沙箱
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-width 4-column summary strip */}
        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
          {SUMMARY_METRICS.map((m) => (
            <div key={m.label} className="bg-slate-50/80 px-5 py-4">
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {m.value}
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-800">{m.label}</div>
              <div className="mt-0.5 text-xs text-slate-500">{m.note}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
