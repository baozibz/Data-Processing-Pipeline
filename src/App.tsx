import { useState, useEffect } from 'react';
import { TopNav, SectionId } from './components/TopNav';
import { HeroSection } from './components/HeroSection';
import { PipelineExplorer } from './components/PipelineExplorer';
import { MultiTableLab } from './components/MultiTableLab';
import { LargeSchemaSimulator } from './components/LargeSchemaSimulator';
import { SandboxArchitecture } from './components/SandboxArchitecture';
import { ProjectMatrix } from './components/ProjectMatrix';
import { FrameworkDeepDive } from './components/FrameworkDeepDive';
import {
  HERO_ILLUSTRATION,
  MULTITABLE_ILLUSTRATION,
  SANDBOX_ILLUSTRATION,
  SURVEYED_PROJECTS,
} from './data/researchData';
import { buildStandaloneHtmlReport } from './utils/pipelineLogic';

async function fetchAsDataUrl(url: string): Promise<string | undefined> {
  try {
    const res = await fetch(url);
    if (!res.ok) return undefined;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read image blob'));
      reader.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('matrix');
  const [exportSuccessMessage, setExportSuccessMessage] = useState<string>('');

  useEffect(() => {
    const ids: SectionId[] = ['matrix', 'pipeline', 'multitable', 'largeschema', 'sandbox', 'deepdive'];
    const handleScroll = () => {
      const scrollMid = window.scrollY + 180;
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.offsetTop <= scrollMid) {
          setActiveSection(ids[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavigate = (id: SectionId) => {
    setActiveSection(id);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleExportHtml = async () => {
    const [hero, multitable, sandbox] = await Promise.all([
      fetchAsDataUrl(HERO_ILLUSTRATION),
      fetchAsDataUrl(MULTITABLE_ILLUSTRATION),
      fetchAsDataUrl(SANDBOX_ILLUSTRATION),
    ]);
    const html = buildStandaloneHtmlReport(SURVEYED_PROJECTS, {
      hero,
      multitable,
      sandbox,
    });
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '问数Agent架构调研图谱_离线交互版.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportSuccessMessage('已导出完整离线交互版 HTML：问数Agent架构调研图谱_离线交互版.html');
    window.setTimeout(() => setExportSuccessMessage(''), 4000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopNav
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onExportHtml={handleExportHtml}
      />

      {exportSuccessMessage && (
        <div
          role="status"
          aria-live="polite"
          className="border-b border-emerald-200 bg-emerald-50 px-4 py-2 text-center text-xs font-medium text-emerald-900"
        >
          {exportSuccessMessage}
        </div>
      )}

      <main>
        <HeroSection onNavigate={handleNavigate} />
        <ProjectMatrix />
        <PipelineExplorer />
        <MultiTableLab />
        <LargeSchemaSimulator />
        <SandboxArchitecture />
        <FrameworkDeepDive />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            问数 Agent 架构调研图谱 · 涵盖语义层、Schema Linking、多表防膨胀与隔离沙箱工程实践
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
            >
              返回顶部
            </button>
            <button
              type="button"
              onClick={handleExportHtml}
              className="font-medium text-sky-700 hover:text-sky-800 cursor-pointer"
            >
              下载离线 HTML 报告
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
