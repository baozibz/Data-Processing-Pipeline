import { Download } from 'lucide-react';

export type SectionId = 'pipeline' | 'multitable' | 'largeschema' | 'sandbox' | 'matrix' | 'deepdive';

interface TopNavProps {
  activeSection: SectionId;
  onNavigate: (id: SectionId) => void;
  onExportHtml: () => void;
}

const NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'matrix', label: '项目对比' },
  { id: 'pipeline', label: '全链路流程' },
  { id: 'multitable', label: '多表加工' },
  { id: 'largeschema', label: '超大表裁剪' },
  { id: 'sandbox', label: '外置沙箱' },
  { id: 'deepdive', label: '源码拆解' },
];

export function TopNav({ activeSection, onNavigate, onExportHtml }: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-4 py-3 sm:px-6 lg:px-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:text-lg"
        >
          问数 Agent 架构图谱
        </a>

        <nav aria-label="主导航" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-sky-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-sky-600"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportHtml}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>导出离线 HTML</span>
          </button>
        </div>
      </div>

      {/* Mobile horizontal nav strip */}
      <nav
        aria-label="移动端导航"
        className="flex md:hidden items-center justify-between gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-t border-slate-100 px-3 py-1.5"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`text-xs font-medium whitespace-nowrap shrink-0 py-1 px-2 rounded transition-colors ${
                isActive
                  ? 'bg-sky-50 text-sky-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
