import { useState, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { SURVEYED_PROJECTS, RouteCategory } from '../data/researchData';
import { filterProjects } from '../utils/pipelineLogic';

const CATEGORY_FILTERS: { id: RouteCategory | 'all'; label: string }[] = [
  { id: 'all', label: '全部项目 (8)' },
  { id: 'semantic', label: '语义层 + Headless BI' },
  { id: 'multi-agent', label: '多智能体 + 代码沙箱' },
  { id: 'rag', label: 'RAG + 反思闭环' },
  { id: 'sota', label: '超大表 SOTA' },
];

export function ProjectMatrix() {
  const [category, setCategory] = useState<RouteCategory | 'all'>('all');
  const [query, setQuery] = useState<string>('');

  const filtered = useMemo(
    () => filterProjects(SURVEYED_PROJECTS, category, query),
    [category, query]
  );

  return (
    <section id="matrix" className="scroll-mt-20 mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-sky-700">01. 调研项目全景横评矩阵</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
            8 个主流问数 Agent 核心能力与选型对比
          </h2>
        </div>

        <div className="relative w-full md:w-72">
          <label htmlFor="project-search" className="sr-only">
            搜索项目或关键词
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="project-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索 DuckDB、E2B、M-Schema..."
            className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="清空搜索"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-5 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 p-1.5 w-fit">
        {CATEGORY_FILTERS.map((item) => {
          const isActive = category === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategory(item.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Table or Empty State */}
      {filtered.length > 0 ? (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-xs leading-relaxed">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <th className="py-3.5 px-4 font-semibold whitespace-nowrap">项目 / 机构</th>
                <th className="py-3.5 px-4 font-semibold whitespace-nowrap">语义与建模层</th>
                <th className="py-3.5 px-4 font-semibold whitespace-nowrap">多表加工策略</th>
                <th className="py-3.5 px-4 font-semibold whitespace-nowrap">超大表应对</th>
                <th className="py-3.5 px-4 font-semibold whitespace-nowrap">外置沙箱 / 隔离</th>
                <th className="py-3.5 px-4 font-semibold whitespace-nowrap">核心优势与局限</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.map((project) => (
                <tr key={project.id} className="hover:bg-slate-50/70 transition-colors align-top">
                  <td className="py-4 px-4 min-w-[155px]">
                    <div className="text-sm font-semibold text-slate-900">{project.name}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {project.org} · {project.categoryLabel}
                    </div>
                  </td>
                  <td className="py-4 px-4 min-w-[180px] text-slate-700">{project.semanticLayer}</td>
                  <td className="py-4 px-4 min-w-[200px] text-slate-700">
                    {project.multiTableStrategy}
                  </td>
                  <td className="py-4 px-4 min-w-[180px] text-slate-700">
                    {project.largeSchemaStrategy}
                  </td>
                  <td className="py-4 px-4 min-w-[190px] font-medium text-slate-800">
                    {project.sandboxMechanism}
                  </td>
                  <td className="py-4 px-4 min-w-[210px]">
                    <div className="text-emerald-800">优势：{project.strengths}</div>
                    <div className="mt-1 text-slate-500">局限：{project.tradeoffs}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white py-12 px-6 text-center">
          <p className="text-sm font-semibold text-slate-900">未找到匹配的问数 Agent 项目</p>
          <p className="mt-1 text-xs text-slate-500">
            没有匹配当前分类与关键词“{query}”的项目，请重置筛选条件查看完整矩阵。
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setQuery('');
            }}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer"
          >
            重置筛选条件
          </button>
        </div>
      )}
    </section>
  );
}
