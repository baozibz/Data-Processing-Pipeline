import {
  ARCHITECTURE_ROUTES,
  MULTI_TABLE_PATTERNS,
  PIPELINE_NODES,
  SANDBOX_MODELS,
  SurveyedProject,
} from '../data/researchData';
import { FRAMEWORK_DEEP_DIVES } from '../data/frameworkDeepDive';

export interface EmbeddedOfflineImages {
  hero?: string;
  multitable?: string;
  sandbox?: string;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026');
}

export function generateInteractiveOfflineHtml(
  projects: SurveyedProject[],
  images: EmbeddedOfflineImages = {}
): string {
  const payload = safeJsonForScript({
    pipelineNodes: PIPELINE_NODES,
    routes: ARCHITECTURE_ROUTES,
    multiTablePatterns: MULTI_TABLE_PATTERNS,
    sandboxModels: SANDBOX_MODELS,
    projects,
    deepDives: FRAMEWORK_DEEP_DIVES,
  });

  const heroMedia = images.hero
    ? `<img src="${escapeHtml(images.hero)}" alt="问数 Agent 语义层、关系表图谱与外置微虚拟机沙箱架构等轴测示意图" class="media-cover" />`
    : `<div class="media-fallback"><strong>语义层 · 多表图谱 · 外置隔离沙箱</strong><span>问数 Agent 全链路等轴测架构</span></div>`;

  const multiTableMedia = images.multitable
    ? `<img src="${escapeHtml(images.multitable)}" alt="多表星型雪花关联与聚合立方体架构示意图" class="media-cover" />`
    : `<div class="media-fallback"><strong>星型 / 雪花多表关联模型</strong><span>Pre-Aggregation CTE 防膨胀</span></div>`;

  const sandboxMedia = images.sandbox
    ? `<img src="${escapeHtml(images.sandbox)}" alt="外置微虚拟机容器沙箱与企业数仓物理隔离屏障剖面图" class="media-cover" />`
    : `<div class="media-fallback"><strong>沙箱安全隔离边界</strong><span>MicroVM / Docker + DuckDB</span></div>`;

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>问数 Agent 架构调研图谱 — 离线交互版</title>
  <style>
    :root {
      --bg: #f8fafc;
      --surface: #ffffff;
      --surface-muted: #f1f5f9;
      --border: #e2e8f0;
      --border-strong: #cbd5e1;
      --text: #0f172a;
      --text-secondary: #475569;
      --text-muted: #64748b;
      --sky: #0284c7;
      --sky-dark: #0369a1;
      --sky-bg: #f0f9ff;
      --emerald: #059669;
      --emerald-bg: #ecfdf5;
      --amber: #b45309;
      --amber-bg: #fffbeb;
      --red: #dc2626;
      --mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      --sans: "DM Sans", "Plus Jakarta Sans", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: var(--sans);
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }
    .container { max-width: 1280px; margin: 0 auto; padding: 0 24px; }
    .tabular { font-variant-numeric: tabular-nums; font-family: var(--mono); }

    /* Sticky Top Nav (3-zone contract) */
    header {
      position: sticky; top: 0; z-index: 40;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
    }
    .nav-inner {
      max-width: 1280px; margin: 0 auto; padding: 0 24px; min-height: 58px;
      display: flex; align-items: center; justify-content: space-between; gap: 32px;
    }
    .brand {
      font-size: 17px; font-weight: 700; color: var(--text);
      text-decoration: none; white-space: nowrap; flex-shrink: 0;
    }
    .nav-links {
      display: flex; align-items: stretch; gap: 24px; align-self: stretch;
    }
    .nav-link {
      background: none; border: none; padding: 0; font-size: 14px; font-weight: 500;
      color: var(--text-secondary); cursor: pointer; white-space: nowrap; position: relative;
      font-family: inherit; display: inline-flex; align-items: center; flex-shrink: 0;
    }
    .nav-link:hover { color: var(--text); }
    .nav-link.active { color: var(--sky-dark); }
    .nav-link.active::after {
      content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: var(--sky);
    }
    .nav-action {
      background: var(--text); color: #fff; border: none; border-radius: 8px;
      padding: 8px 14px; font-size: 12px; font-weight: 500; cursor: pointer;
      white-space: nowrap; flex-shrink: 0; font-family: inherit;
    }
    .nav-action:hover { background: #1e293b; }
    .nav-mobile {
      display: none; align-items: center; justify-content: space-between; gap: 6px;
      border-top: 1px solid var(--surface-muted); padding: 6px 14px;
      overflow-x: auto; scrollbar-width: none; -ms-overflow-style: none;
    }
    .nav-mobile::-webkit-scrollbar { display: none; }
    .nav-mobile-btn {
      background: none; border: none; border-radius: 6px; padding: 5px 8px;
      font-size: 12px; font-weight: 500; color: var(--text-secondary);
      white-space: nowrap; flex-shrink: 0; cursor: pointer; font-family: inherit;
    }
    .nav-mobile-btn.active { background: var(--sky-bg); color: var(--sky-dark); }

    /* Hero */
    .hero { background: var(--surface); border-bottom: 1px solid var(--border); padding: 48px 0; }
    .hero-grid { display: grid; grid-template-columns: 1.05fr 1fr; gap: 40px; align-items: stretch; }
    .kicker { font-size: 12px; font-weight: 600; color: var(--sky-dark); margin: 0; }
    h1 {
      margin: 10px 0 0; font-size: clamp(26px, 3.4vw, 40px); line-height: 1.18;
      letter-spacing: -0.02em; font-weight: 700; text-wrap: balance;
    }
    .lead { margin: 16px 0 0; color: var(--text-secondary); font-size: 15px; max-width: 62ch; }
    .hero-actions { margin-top: 28px; display: flex; flex-wrap: wrap; gap: 12px; }
    .btn-primary {
      background: var(--sky-dark); color: #fff; border: none; border-radius: 8px;
      padding: 10px 18px; font-size: 14px; font-weight: 500; cursor: pointer; font-family: inherit;
    }
    .btn-primary:hover { background: #075985; }
    .btn-secondary {
      background: #fff; color: #334155; border: 1px solid var(--border-strong); border-radius: 8px;
      padding: 10px 18px; font-size: 14px; font-weight: 500; cursor: pointer; font-family: inherit;
    }
    .btn-secondary:hover { background: var(--bg); }
    .media-frame {
      border: 1px solid var(--border); border-radius: 12px; overflow: hidden;
      background: var(--bg); min-height: 250px; display: flex; align-items: stretch;
    }
    .media-cover { width: 100%; height: 100%; object-fit: cover; display: block; }
    .media-fallback {
      width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 24px; text-align: center; background: linear-gradient(135deg, #f1f5f9, #e0f2fe);
      color: #1e293b; font-size: 13px; gap: 6px;
    }
    .kpi-strip {
      margin-top: 36px; display: grid; grid-template-columns: repeat(4, 1fr);
      border: 1px solid var(--border); border-radius: 12px; overflow: hidden; background: var(--border); gap: 1px;
    }
    .kpi-cell { background: #fbfdff; padding: 16px 20px; }
    .kpi-val { font-size: 24px; font-weight: 700; font-family: var(--mono); font-variant-numeric: tabular-nums; }
    .kpi-title { margin-top: 4px; font-size: 14px; font-weight: 600; }
    .kpi-note { margin-top: 2px; font-size: 12px; color: var(--text-muted); }

    /* Sections */
    section.band { padding: 56px 0; scroll-margin-top: 72px; }
    section.band-white { background: var(--surface); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
    .sec-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px; }
    h2 { margin: 4px 0 0; font-size: clamp(22px, 2.5vw, 30px); line-height: 1.25; font-weight: 700; }
    .sec-desc { margin: 8px 0 0; font-size: 14px; color: var(--text-secondary); max-width: 68ch; }

    /* Controls & Tabs */
    .btn-group { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .btn-sm {
      border: 1px solid var(--border); background: #fff; color: #334155;
      border-radius: 8px; padding: 7px 12px; font-size: 12px; font-weight: 500; cursor: pointer;
      font-family: inherit; white-space: nowrap;
    }
    .btn-sm:hover { background: var(--bg); }
    .btn-sm.dark { background: var(--text); color: #fff; border-color: var(--text); }
    .btn-sm.active-sky { background: var(--sky-bg); border-color: var(--sky); color: var(--sky-dark); }

    .route-tabs {
      margin-top: 24px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;
      background: var(--surface-muted); border: 1px solid var(--border); border-radius: 12px; padding: 6px;
    }
    .route-tab {
      text-align: left; background: transparent; border: 1px solid transparent; border-radius: 8px;
      padding: 10px 14px; cursor: pointer; font-family: inherit; color: var(--text-secondary);
    }
    .route-tab:hover { background: rgba(255,255,255,0.6); color: var(--text); }
    .route-tab.active { background: #fff; border-color: var(--border); color: var(--text); box-shadow: 0 1px 2px rgba(15,23,42,0.05); }
    .route-tab .rt-cat { font-size: 11px; font-weight: 600; color: var(--sky-dark); }
    .route-tab .rt-name { font-size: 13px; font-weight: 600; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    .hero-grid > *, .detail-grid > *, .two-col-57 > *, .two-col-66 > *, .sub-kv > *, .layer-grid > * { min-width: 0; }
    .card {
      margin-top: 20px; background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 24px; min-width: 0;
    }
    .card-head {
      display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px;
      padding-bottom: 14px; border-bottom: 1px solid var(--surface-muted); font-size: 13px;
    }
    .svg-wrap { overflow-x: auto; margin-top: 16px; }
    .detail-grid {
      margin-top: 22px; padding-top: 22px; border-top: 1px solid var(--border);
      display: grid; grid-template-columns: 1.35fr 1fr; gap: 24px;
    }
    .meta-line { display: flex; gap: 8px; align-items: center; font-size: 12px; font-weight: 600; color: var(--sky-dark); }
    h3 { margin: 6px 0 0; font-size: 20px; font-weight: 700; }
    .sub-kv {
      margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--surface-muted);
      display: grid; grid-template-columns: 1fr 1fr; gap: 16px; font-size: 13px;
    }
    .kv-label { font-size: 12px; color: var(--text-muted); }
    .kv-val { margin-top: 4px; font-weight: 500; color: var(--text); }

    pre.codebox {
      margin: 0; background: #0f172a; color: #f8fafc; border-radius: 10px; padding: 16px;
      font-family: var(--mono); font-size: 12px; line-height: 1.6; overflow-x: auto;
    }
    .code-panel { background: #0f172a; border-radius: 12px; padding: 16px; height: 100%; }
    .code-cap { font-size: 12px; font-weight: 600; color: #7dd3fc; margin-bottom: 10px; }
    .philo-box {
      border: 1px solid var(--border); background: var(--bg); border-radius: 12px; padding: 20px;
      height: 100%; display: flex; flex-direction: column; justify-content: space-between;
    }

    /* Pill-like tabs (functional segmented buttons) */
    .seg-tabs { margin-top: 28px; padding-bottom: 16px; border-bottom: 1px solid var(--border); display: flex; flex-wrap: wrap; gap: 8px; }
    .seg-btn {
      border: none; border-radius: 8px; padding: 8px 16px; font-size: 13px; font-weight: 500;
      cursor: pointer; background: var(--surface-muted); color: #334155; font-family: inherit;
    }
    .seg-btn:hover { background: #e2e8f0; }
    .seg-btn.active { background: var(--sky-dark); color: #fff; }
    .seg-btn.active-dark { background: var(--text); color: #fff; }

    .two-col-57 { margin-top: 24px; display: grid; grid-template-columns: 5fr 7fr; gap: 28px; align-items: start; }
    .two-col-66 { display: grid; grid-template-columns: 7fr 5fr; gap: 28px; align-items: center; }
    .step-item {
      border: 1px solid var(--border); border-radius: 8px; padding: 12px 14px; background: #fff;
      display: flex; gap: 12px; align-items: flex-start;
    }
    .alert-box { border-radius: 10px; padding: 14px; border: 1px solid var(--border); }
    .alert-amber { background: #fffbeb; border-color: #fde68a; }
    .alert-emerald { background: #ecfdf5; border-color: #a7f3d0; }
    .alert-sky { background: #f0f9ff; border-color: #bae6fd; }

    /* Large Schema Funnel */
    .funnel-row { margin-bottom: 14px; }
    .funnel-head { display: flex; justify-content: space-between; font-size: 12px; font-weight: 600; margin-bottom: 6px; }
    .bar-track { height: 10px; background: var(--surface-muted); border-radius: 999px; overflow: hidden; }
    .bar-fill { height: 100%; background: var(--sky); border-radius: 999px; transition: width 0.2s ease; }
    input[type="range"] { width: 100%; accent-color: var(--sky-dark); cursor: pointer; }

    /* Layers */
    .layer-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .layer-card { border: 1px solid var(--border); background: var(--bg); border-radius: 8px; padding: 14px; }

    /* Matrix Table */
    .search-wrap { position: relative; width: 280px; max-width: 100%; }
    .search-input {
      width: 100%; height: 36px; border: 1px solid var(--border-strong); border-radius: 8px;
      padding: 0 32px 0 12px; font-size: 13px; font-family: inherit;
    }
    .search-clear {
      position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
      border: none; background: none; color: var(--text-muted); cursor: pointer; font-size: 14px;
    }
    .table-wrap { margin-top: 20px; overflow-x: auto; border: 1px solid var(--border); border-radius: 12px; background: #fff; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; text-align: left; }
    th { background: var(--bg); padding: 12px 14px; font-weight: 600; color: #334155; border-bottom: 1px solid var(--border); white-space: nowrap; }
    td { padding: 14px; border-bottom: 1px solid var(--border); vertical-align: top; color: #334155; }
    tr:last-child td { border-bottom: none; }
    tr:hover td { background: #f8fafc; }

    footer { background: #fff; border-top: 1px solid var(--border); padding: 28px 0; font-size: 12px; color: var(--text-muted); }
    .footer-inner { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }

    @keyframes flowPulse { 0% { stroke-dashoffset: 24; } 100% { stroke-dashoffset: 0; } }
    .svg-flow { stroke-dasharray: 6 6; animation: flowPulse 1.1s linear infinite; }

    /* Deep Dive */
    .dd-tabs {
      margin-top: 24px; display: grid; grid-template-columns: repeat(8, 1fr); gap: 8px;
      background: var(--surface-muted); border: 1px solid var(--border); border-radius: 12px; padding: 6px;
    }
    .dd-tab {
      text-align: left; background: transparent; border: 1px solid transparent; border-radius: 8px;
      padding: 8px 10px; cursor: pointer; font-family: inherit; color: var(--text-secondary); min-width: 0;
    }
    .dd-tab:hover { background: rgba(255,255,255,0.6); color: var(--text); }
    .dd-tab.active { background: #fff; border-color: var(--border); color: var(--text); box-shadow: 0 1px 2px rgba(15,23,42,0.05); }
    .dd-grid-75 { margin-top: 20px; display: grid; grid-template-columns: 7fr 5fr; gap: 20px; align-items: stretch; }
    .dd-grid-75 > * { min-width: 0; }
    .dd-mod-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-top: 8px; }
    .dd-mod-grid > * { min-width: 0; }
    .dd-mod-card { border: 1px solid var(--border); background: var(--bg); border-radius: 8px; padding: 8px 10px; }

    @media (max-width: 960px) {
      .hero-grid, .two-col-66, .two-col-57, .detail-grid, .dd-grid-75 { grid-template-columns: 1fr; }
      .route-tabs, .kpi-strip { grid-template-columns: repeat(2, 1fr); }
      .dd-tabs { grid-template-columns: repeat(4, 1fr); }
      .layer-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 768px) {
      .nav-inner { padding: 10px 16px; min-height: 52px; gap: 12px; }
      .nav-links { display: none; }
      .nav-mobile { display: flex; }
    }
    @media (max-width: 640px) {
      .route-tabs, .kpi-strip, .sub-kv, .dd-mod-grid { grid-template-columns: 1fr; }
      .dd-tabs { grid-template-columns: repeat(2, 1fr); }
    }
    @media print {
      header { position: static; }
      .nav-action, .nav-mobile { display: none !important; }
    }
  </style>
</head>
<body>
  <header>
    <div class="nav-inner">
      <a href="#top" class="brand">问数 Agent 架构图谱</a>
      <nav class="nav-links" aria-label="离线报告导航">
        <button type="button" class="nav-link active" data-nav="matrix">项目对比</button>
        <button type="button" class="nav-link" data-nav="pipeline">全链路流程</button>
        <button type="button" class="nav-link" data-nav="multitable">多表加工</button>
        <button type="button" class="nav-link" data-nav="largeschema">超大表裁剪</button>
        <button type="button" class="nav-link" data-nav="sandbox">外置沙箱</button>
        <button type="button" class="nav-link" data-nav="deepdive">源码拆解</button>
      </nav>
      <button type="button" class="nav-action" id="print-btn">打印 / 存为 PDF</button>
    </div>
    <nav class="nav-mobile" aria-label="移动端导航">
      <button type="button" class="nav-mobile-btn active" data-nav="matrix">项目对比</button>
      <button type="button" class="nav-mobile-btn" data-nav="pipeline">全链路流程</button>
      <button type="button" class="nav-mobile-btn" data-nav="multitable">多表加工</button>
      <button type="button" class="nav-mobile-btn" data-nav="largeschema">超大表裁剪</button>
      <button type="button" class="nav-mobile-btn" data-nav="sandbox">外置沙箱</button>
      <button type="button" class="nav-mobile-btn" data-nav="deepdive">源码拆解</button>
    </nav>
  </header>

  <main id="top">
    <!-- Hero -->
    <section class="hero">
      <div class="container">
        <div class="hero-grid">
          <div style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <p class="kicker">深度技术调研 · 数据处理链路 · 工程架构图谱（离线交互版）</p>
              <h1>问数 Agent 架构解析：多表计算、超大表裁剪与外置沙箱</h1>
              <p class="lead">
                对比腾讯音乐 SuperSonic、WrenAI、DB-GPT、Vanna、DataEase SQLBot、MetaGPT Data Interpreter、京东 JoyDataAgent 与阿里 XiYan-SQL，拆解从自然语言到复杂多表计算的端到端工程实现。
              </p>
            </div>
            <div class="hero-actions">
              <button type="button" class="btn-primary" data-nav="pipeline">交互查看全链路流程图 ↘</button>
              <button type="button" class="btn-secondary" data-nav="largeschema">模拟千张表裁剪漏斗</button>
            </div>
          </div>
          <div class="media-frame">${heroMedia}</div>
        </div>

        <div class="kpi-strip">
          <div class="kpi-cell"><div class="kpi-val">8 个</div><div class="kpi-title">代表性开源与工业项目</div><div class="kpi-note">SuperSonic / WrenAI / DB-GPT / XiYan 等</div></div>
          <div class="kpi-cell"><div class="kpi-val">4 种</div><div class="kpi-title">多表关联加工范式</div><div class="kpi-note">粒度有向图 / DuckDB 混算 / AST 模板 / 探查 CTE</div></div>
          <div class="kpi-cell"><div class="kpi-val">6 阶段</div><div class="kpi-title">超大表 Schema 裁剪链</div><div class="kpi-note">分表折叠至 M-Schema 压缩降低 95%+ Token</div></div>
          <div class="kpi-cell"><div class="kpi-val">4 类</div><div class="kpi-title">外置沙箱与隔离方案</div><div class="kpi-note">MicroVM / 有状态 Docker / Seccomp / 只读 AST</div></div>
        </div>
      </div>
    </section>

    <!-- 01. Project Matrix -->
    <section id="matrix" class="band">
      <div class="container">
        <div class="sec-head">
          <div>
            <p class="kicker">01. 调研项目全景横评矩阵</p>
            <h2>8 个主流问数 Agent 核心能力与选型对比</h2>
          </div>
          <div class="search-wrap">
            <input id="matrix-search" type="text" class="search-input" placeholder="搜索 DuckDB、E2B、M-Schema..." aria-label="搜索项目或关键词" />
            <button id="matrix-clear" type="button" class="search-clear" aria-label="清空搜索" style="display:none;">✕</button>
          </div>
        </div>

        <div class="btn-group" id="matrix-filters" style="margin-top:16px;"></div>
        <div class="table-wrap" id="matrix-table-wrap"></div>
      </div>
    </section>

    <!-- 02. Pipeline Explorer -->
    <section id="pipeline" class="band band-white">
      <div class="container">
        <div class="sec-head">
          <div>
            <p class="kicker">02. 全链路数据处理流水线</p>
            <h2>四大技术路线的数据流向与核心控制点</h2>
            <p class="sec-desc">切换不同问数 Agent 架构路线并点击流程图中的任意节点，查看该阶段如何完成 Schema 过滤、多表关联约束、代码生成与异常自愈。</p>
          </div>
          <div class="btn-group">
            <button type="button" class="btn-sm" id="pipe-prev">← 上一步</button>
            <button type="button" class="btn-sm dark" id="pipe-play">▶ 自动演示</button>
            <button type="button" class="btn-sm" id="pipe-next">下一步 →</button>
            <button type="button" class="btn-sm" id="pipe-reset">重置</button>
          </div>
        </div>

        <div class="route-tabs" id="route-tabs"></div>

        <div class="card">
          <div class="card-head">
            <strong id="route-subtitle"></strong>
            <span id="route-projects" style="color:var(--text-muted)"></span>
          </div>
          <div class="svg-wrap" id="pipeline-svg-container"></div>
          <div class="detail-grid" id="pipeline-detail-container"></div>
        </div>
      </div>
    </section>

    <!-- 03. Multi-Table Lab -->
    <section id="multitable" class="band">
      <div class="container">
        <div class="two-col-66">
          <div>
            <p class="kicker">03. 多张表加工与关联计算机制</p>
            <h2>如何防止多表 JOIN 幻觉与指标扇形膨胀（Fan Trap）？</h2>
            <p class="sec-desc">多表问数最大的难点并非“生成 JOIN 关键词”，而是主表（如订单）与明细表（如退货明细）在 1:N 关联后直接 SUM() 会导致金额翻倍。成熟项目主要通过以下四种工程模式解决多表加工计算。</p>
          </div>
          <div class="media-frame" style="aspect-ratio:4/3;max-height:240px;">${multiTableMedia}</div>
        </div>

        <div class="seg-tabs" id="multitable-tabs"></div>
        <div class="two-col-57" id="multitable-body"></div>
      </div>
    </section>

    <!-- 04. Large Schema Simulator -->
    <section id="largeschema" class="band band-white">
      <div class="container">
        <div class="sec-head">
          <div>
            <p class="kicker">04. 表数量特别大时的应对架构</p>
            <h2>千张级表规模下的六层 Schema Linking 裁剪漏斗</h2>
            <p class="sec-desc">拖动库表规模滑块，观察 XiYan-SQL、JoyDataAgent (TableRAG) 与 Databricks Genie 如何将数百上千张表逐级压缩为几千 Token 以内的高精度上下文。</p>
          </div>
          <div class="btn-group" id="schema-presets">
            <button type="button" class="btn-sm" data-preset="30">30 张表 · 中小型业务库</button>
            <button type="button" class="btn-sm" data-preset="300">300 张表 · 部门级数仓</button>
            <button type="button" class="btn-sm" data-preset="1800">1,800 张表 · 企业级全量数仓</button>
          </div>
        </div>

        <div class="two-col-57" style="margin-top:24px;">
          <div class="card" style="margin-top:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <label for="offline-table-slider" style="font-size:14px;font-weight:600;">数仓物理表总数</label>
              <span id="slider-val-label" class="tabular" style="font-size:18px;font-weight:700;color:var(--sky-dark);">600 张表</span>
            </div>
            <input id="offline-table-slider" type="range" min="10" max="2500" step="10" value="600" style="margin-top:16px;" />
            <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-muted);margin-top:6px;" class="tabular">
              <span>10 张</span><span>500 张</span><span>1,500 张</span><span>2,500 张</span>
            </div>
            <div class="sub-kv" style="margin-top:20px;padding-top:18px;">
              <div><div class="kv-label">原始全量 DDL 估算</div><div id="kpi-raw-tok" class="kv-val tabular" style="font-size:17px;font-weight:700;"></div></div>
              <div><div class="kv-label">裁剪后 M-Schema</div><div id="kpi-pruned-tok" class="kv-val tabular" style="font-size:17px;font-weight:700;color:var(--sky-dark);"></div></div>
              <div><div class="kv-label">上下文 Token 压缩率</div><div id="kpi-reduction" class="kv-val tabular" style="font-size:17px;font-weight:700;color:var(--emerald);"></div></div>
              <div><div class="kv-label">最终入模表 / 字段</div><div id="kpi-final-shape" class="kv-val tabular" style="font-size:17px;font-weight:700;"></div></div>
            </div>
            <div id="schema-risk-banner" class="alert-box alert-amber" style="margin-top:20px;font-size:12px;"></div>
          </div>

          <div class="card" style="margin-top:0;">
            <div class="card-head">
              <strong>实时 Schema 压缩漏斗流程</strong>
              <span id="funnel-summary-badge" class="tabular" style="color:var(--text-muted)"></span>
            </div>
            <div id="funnel-bars" style="margin-top:16px;"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- 05. Sandbox Architecture -->
    <section id="sandbox" class="band">
      <div class="container">
        <div class="two-col-66">
          <div>
            <p class="kicker">05. 外置沙箱与安全隔离边界</p>
            <h2>外置代码沙箱如何隔离执行风险与生产数仓压力？</h2>
            <p class="sec-desc">当 Agent 具备自主写 Python 清洗、多表混算和绘图能力时，直接跑在宿主机存在任意代码执行与拖库风险。业界按能力边界分化出四类隔离方案，其中「<strong>E2B / Docker 外置沙箱 + 内嵌 DuckDB</strong>」正成为复杂分析 Agent 的主流最佳实践。</p>
          </div>
          <div class="media-frame" style="aspect-ratio:4/3;max-height:240px;">${sandboxMedia}</div>
        </div>

        <div class="seg-tabs" id="sandbox-tabs"></div>
        <div class="card" style="background:#fff;" id="sandbox-svg-box"></div>
        <div class="two-col-57" id="sandbox-details"></div>
      </div>
    </section>

    <!-- 06. Framework Source Deep Dive -->
    <section id="deepdive" class="band band-white">
      <div class="container">
        <div class="sec-head">
          <div>
            <p class="kicker">06. 源码级内部机制与流程图拆解</p>
            <h2>8 大框架源码调用链、数据结构流转与三线执行图谱</h2>
            <p class="sec-desc">切换任意开源问数框架，点击源码流程图中的核心类/算子节点，查看真实包路径、输入输出数据结构、闭环纠错分支、伪代码实现，以及大表裁剪/多表关联/外置沙箱的三线内部架构图。</p>
          </div>
          <div class="btn-group">
            <button type="button" class="btn-sm" id="dd-prev">← 上一节点</button>
            <button type="button" class="btn-sm dark" id="dd-next">下一节点 →</button>
          </div>
        </div>

        <div class="dd-tabs" id="dd-tabs"></div>

        <div class="card" style="background:var(--bg);">
          <div class="card-head" style="border-color:var(--border);align-items:flex-start;gap:16px;">
            <div style="flex:1;min-width:260px;">
              <h3 id="dd-title" style="margin:0;font-size:18px;"></h3>
              <p id="dd-summary" style="font-size:13px;color:var(--text-secondary);margin:6px 0 0;"></p>
            </div>
            <div style="font-size:11px;color:var(--text-muted);text-align:right;max-width:360px;">
              <div id="dd-repo" class="tabular" style="font-weight:600;color:#334155;"></div>
              <div id="dd-stack" class="tabular" style="margin-top:3px;"></div>
            </div>
          </div>

          <div style="margin-top:16px;">
            <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;margin-bottom:8px;">
              <span>核心源码执行流与异常自愈闭环（点击任意模块节点下钻源码实现）</span>
              <span id="dd-node-counter" class="tabular" style="color:var(--text-muted);"></span>
            </div>
            <div class="svg-wrap" id="dd-flow-svg" style="margin-top:0;background:#fff;border:1px solid var(--border);border-radius:10px;padding:12px;"></div>
          </div>

          <div class="dd-grid-75" id="dd-inspector"></div>

          <div class="card" style="margin-top:20px;padding:16px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;margin-bottom:10px;">
              <strong id="dd-lane-title" style="font-size:12px;"></strong>
              <span style="font-size:11px;color:var(--text-muted);">对比三大核心工程难题在源码中的真实流水线分段</span>
            </div>
            <div class="svg-wrap" id="dd-lane-svg" style="margin-top:0;"></div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="container footer-inner">
      <div>问数 Agent 架构调研图谱 · 离线交互单文件版（支持无网络环境本地浏览与全部交互演示）</div>
      <div><a href="#top" style="color:var(--sky-dark);text-decoration:none;font-weight:600;">返回顶部 ↑</a></div>
    </div>
  </footer>

  <script>
  (function() {
    var DATA = ${payload};
    var state = {
      routeId: DATA.routes[0].id,
      stageId: 'intent',
      playing: false,
      playTimer: null,
      multiTableId: DATA.multiTablePatterns[0].id,
      tableCount: 600,
      sandboxId: DATA.sandboxModels[0].id,
      matrixCategory: 'all',
      matrixQuery: '',
      deepDiveId: DATA.deepDives[0].id,
      deepDiveNodeIdx: 0
    };

    function esc(s) {
      return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    // Navigation smooth scroll & active highlight
    document.querySelectorAll('[data-nav]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var id = btn.getAttribute('data-nav');
        var el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    document.getElementById('print-btn').addEventListener('click', function() { window.print(); });

    window.addEventListener('scroll', function() {
      var ids = ['matrix', 'pipeline', 'multitable', 'largeschema', 'sandbox', 'deepdive'];
      var mid = window.scrollY + 180;
      var active = 'matrix';
      for (var i = ids.length - 1; i >= 0; i--) {
        var el = document.getElementById(ids[i]);
        if (el && el.offsetTop <= mid) { active = ids[i]; break; }
      }
      document.querySelectorAll('.nav-link, .nav-mobile-btn').forEach(function(b) {
        b.classList.toggle('active', b.getAttribute('data-nav') === active);
      });
    }, { passive: true });

    // --- 01. Pipeline Explorer ---
    function renderPipeline() {
      var route = DATA.routes.find(function(r) { return r.id === state.routeId; }) || DATA.routes[0];
      var stage = route.stages[state.stageId] || route.stages.intent;
      var currentIdx = DATA.pipelineNodes.findIndex(function(n) { return n.id === state.stageId; });

      document.getElementById('route-tabs').innerHTML = DATA.routes.map(function(r) {
        return '<button type="button" class="route-tab ' + (r.id === route.id ? 'active' : '') + '" data-route="' + esc(r.id) + '">' +
          '<div class="rt-cat">' + esc(r.categoryLabel) + '</div>' +
          '<div class="rt-name">' + esc(r.name) + '</div>' +
        '</button>';
      }).join('');

      document.querySelectorAll('[data-route]').forEach(function(b) {
        b.addEventListener('click', function() {
          state.routeId = b.getAttribute('data-route');
          renderPipeline();
        });
      });

      document.getElementById('route-subtitle').textContent = route.subtitle;
      document.getElementById('route-projects').textContent = '代表项目：' + route.representativeProjects.join(' · ');

      var sandboxLabel = route.id === 'dbgpt' ? 'Docker / E2B 沙箱 + DuckDB'
        : route.id === 'xiyan' ? '沙箱试跑 + 一致性投票'
        : '只读数仓 / DuckDB Ibis';
      var isReflect = state.stageId === 'reflect';

      var nodesSvg = DATA.pipelineNodes.map(function(node, index) {
        var x = 18 + index * 188, y = 96, w = 162, h = 78;
        var isSel = node.id === state.stageId;
        var isPass = index <= currentIdx;
        var conn = index < DATA.pipelineNodes.length - 1
          ? '<line x1="' + (x + w) + '" y1="' + (y + h / 2) + '" x2="' + (x + 185) + '" y2="' + (y + h / 2) + '" stroke="' + (isPass ? '#0284c7' : '#cbd5e1') + '" stroke-width="' + (isPass ? '2.2' : '1.75') + '" class="' + (isPass ? 'svg-flow' : '') + '" marker-end="url(#' + (isPass ? 'p-act' : 'p-mut') + ')" />'
          : '';
        return conn +
          '<g class="pipe-node" data-stage="' + esc(node.id) + '" style="cursor:pointer" role="button" tabindex="0">' +
            '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + (isSel ? '#0284c7' : isPass ? '#f0f9ff' : '#ffffff') + '" stroke="' + (isSel ? '#0369a1' : isPass ? '#38bdf8' : '#cbd5e1') + '" stroke-width="' + (isSel ? '2' : '1.25') + '" />' +
            '<text x="' + (x + 14) + '" y="' + (y + 24) + '" fill="' + (isSel ? '#bae6fd' : '#0284c7') + '" font-size="11" font-weight="700" font-family="monospace">STEP ' + esc(node.order) + '</text>' +
            '<text x="' + (x + 14) + '" y="' + (y + 46) + '" fill="' + (isSel ? '#ffffff' : '#0f172a') + '" font-size="13.5" font-weight="600">' + esc(node.label) + '</text>' +
            '<text x="' + (x + 14) + '" y="' + (y + 65) + '" fill="' + (isSel ? '#e0f2fe' : '#64748b') + '" font-size="11">' + esc(node.sub) + '</text>' +
          '</g>';
      }).join('');

      document.getElementById('pipeline-svg-container').innerHTML =
        '<svg viewBox="0 0 1140 290" style="width:100%;min-width:820px;user-select:none">' +
          '<defs>' +
            '<marker id="p-act" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7"/></marker>' +
            '<marker id="p-mut" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8"/></marker>' +
            '<marker id="p-amb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706"/></marker>' +
          '</defs>' +
          '<rect x="210" y="14" width="335" height="46" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-dasharray="4 3"/>' +
          '<text x="377" y="34" text-anchor="middle" fill="#334155" font-size="12" font-weight="600">元数据资产层：向量库 · 语义模型 · 外键图谱 · 黄金 SQL</text>' +
          '<text x="377" y="50" text-anchor="middle" fill="#64748b" font-size="11">支撑高召回 Schema Linking 与口径对齐</text>' +
          '<line x1="285" y1="60" x2="285" y2="92" stroke="#94a3b8" stroke-width="1.5" marker-end="url(#p-mut)"/>' +
          '<line x1="472" y1="60" x2="472" y2="92" stroke="#94a3b8" stroke-width="1.5" marker-end="url(#p-mut)"/>' +
          '<rect x="765" y="224" width="175" height="50" rx="8" fill="#f0f9ff" stroke="#7dd3fc"/>' +
          '<text x="852" y="245" text-anchor="middle" fill="#0369a1" font-size="12" font-weight="600">' + esc(sandboxLabel) + '</text>' +
          '<text x="852" y="262" text-anchor="middle" fill="#0284c7" font-size="11">隔离边界与行列权限控制</text>' +
          '<line x1="852" y1="176" x2="852" y2="220" stroke="#0284c7" stroke-width="1.75" marker-end="url(#p-act)"/>' +
          '<path d="M 1042 176 L 1042 206 L 662 206 L 662 178" fill="none" stroke="' + (isReflect ? '#d97706' : '#cbd5e1') + '" stroke-width="' + (isReflect ? '2' : '1.5') + '" stroke-dasharray="5 4" marker-end="url(#' + (isReflect ? 'p-amb' : 'p-mut') + ')"/>' +
          '<text x="852" y="199" text-anchor="middle" fill="' + (isReflect ? '#b45309' : '#64748b') + '" font-size="11" font-weight="500">异常 Traceback / 语义校验失败 → 反思重写循环（Self-Correction）</text>' +
          nodesSvg +
        '</svg>';

      document.querySelectorAll('.pipe-node').forEach(function(g) {
        g.addEventListener('click', function() {
          stopPlay();
          state.stageId = g.getAttribute('data-stage');
          renderPipeline();
        });
      });

      var rightCol = stage.codeExample
        ? '<div class="code-panel"><div class="code-cap">' + esc(stage.codeExample.caption) + '</div><pre class="codebox" style="padding:0;"><code>' + esc(stage.codeExample.code) + '</code></pre></div>'
        : '<div class="philo-box"><div><div class="kv-label">路线核心设计哲学</div><p style="font-size:14px;color:#334155;margin:8px 0 0;">' + esc(route.corePhilosophy) + '</p></div><div style="border-top:1px solid var(--border);padding-top:12px;margin-top:16px;font-size:12px;color:var(--text-muted);">提示：点击流程图中 STEP 03 或 STEP 04 可查看该路线的核心 S2SQL / MDL / M-Schema / Python 代码样本。</div></div>';

      document.getElementById('pipeline-detail-container').innerHTML =
        '<div>' +
          '<div class="meta-line"><span class="tabular">STEP ' + esc(stage.stageOrder) + '</span><span>·</span><span>' + esc(route.name) + '</span></div>' +
          '<h3>' + esc(stage.title) + '</h3>' +
          '<p style="font-size:14px;font-weight:600;margin:8px 0 0;">' + esc(stage.role) + '</p>' +
          '<p style="font-size:14px;color:var(--text-secondary);margin:8px 0 0;">' + esc(stage.mechanism) + '</p>' +
          '<div class="sub-kv">' +
            '<div><div class="kv-label">本阶段输出物</div><div class="kv-val">' + esc(stage.outputArtifact) + '</div></div>' +
            '<div><div class="kv-label">适用业务场景</div><div class="kv-val" style="font-weight:400;color:var(--text-secondary);">' + esc(route.bestFor) + '</div></div>' +
          '</div>' +
        '</div>' +
        '<div>' + rightCol + '</div>';

      document.getElementById('pipe-play').textContent = state.playing ? '❚❚ 暂停演示' : '▶ 自动演示';
    }

    function stopPlay() {
      state.playing = false;
      if (state.playTimer) { clearInterval(state.playTimer); state.playTimer = null; }
    }
    document.getElementById('pipe-prev').addEventListener('click', function() {
      stopPlay();
      var i = DATA.pipelineNodes.findIndex(function(n) { return n.id === state.stageId; });
      state.stageId = DATA.pipelineNodes[(i - 1 + DATA.pipelineNodes.length) % DATA.pipelineNodes.length].id;
      renderPipeline();
    });
    document.getElementById('pipe-next').addEventListener('click', function() {
      stopPlay();
      var i = DATA.pipelineNodes.findIndex(function(n) { return n.id === state.stageId; });
      state.stageId = DATA.pipelineNodes[(i + 1) % DATA.pipelineNodes.length].id;
      renderPipeline();
    });
    document.getElementById('pipe-reset').addEventListener('click', function() {
      stopPlay();
      state.stageId = 'intent';
      renderPipeline();
    });
    document.getElementById('pipe-play').addEventListener('click', function() {
      if (state.playing) { stopPlay(); renderPipeline(); return; }
      state.playing = true;
      state.playTimer = setInterval(function() {
        var i = DATA.pipelineNodes.findIndex(function(n) { return n.id === state.stageId; });
        state.stageId = DATA.pipelineNodes[(i + 1) % DATA.pipelineNodes.length].id;
        renderPipeline();
      }, 2400);
      renderPipeline();
    });

    // --- 02. Multi-Table Lab ---
    function renderMultiTable() {
      var active = DATA.multiTablePatterns.find(function(p) { return p.id === state.multiTableId; }) || DATA.multiTablePatterns[0];
      document.getElementById('multitable-tabs').innerHTML = DATA.multiTablePatterns.map(function(p) {
        return '<button type="button" class="seg-btn ' + (p.id === active.id ? 'active' : '') + '" data-mt="' + esc(p.id) + '">' + esc(p.shortLabel) + '</button>';
      }).join('');
      document.querySelectorAll('[data-mt]').forEach(function(b) {
        b.addEventListener('click', function() {
          state.multiTableId = b.getAttribute('data-mt');
          renderMultiTable();
        });
      });

      var midLabel = active.id === 'sandbox-duckdb' ? '切片入沙箱 DuckDB 运算' : 'CTE / 粒度图先各自聚合';
      var stepsHtml = active.steps.map(function(s, i) {
        return '<div class="step-item">' +
          '<span class="tabular" style="font-size:12px;font-weight:700;color:var(--sky-dark);padding-top:2px;">0' + (i + 1) + '</span>' +
          '<div><div style="font-size:13px;font-weight:600;">' + esc(s.label) + '</div><div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">' + esc(s.detail) + '</div></div>' +
        '</div>';
      }).join('');

      document.getElementById('multitable-body').innerHTML =
        '<div style="display:flex;flex-direction:column;gap:16px;">' +
          '<div>' +
            '<div style="font-size:12px;color:var(--text-muted);">代表项目：' + esc(active.projects) + '</div>' +
            '<h3 style="margin-top:4px;font-size:18px;">' + esc(active.name) + '</h3>' +
            '<p style="font-size:14px;color:var(--text-secondary);margin:8px 0 0;">' + esc(active.mechanism) + '</p>' +
          '</div>' +
          '<div class="alert-box" style="background:var(--bg);"><div style="font-size:12px;font-weight:600;">核心解决的工程痛点</div><p style="font-size:13px;color:var(--text-secondary);margin:4px 0 0;">' + esc(active.riskSolved) + '</p></div>' +
          '<div style="display:flex;flex-direction:column;gap:10px;">' + stepsHtml + '</div>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:16px;">' +
          '<div class="alert-box" style="background:var(--bg);overflow-x:auto;">' +
            '<div style="font-size:12px;font-weight:600;margin-bottom:8px;">多表关联计算逻辑对比图（直接关联膨胀 vs 分层加工收敛）</div>' +
            '<svg viewBox="0 0 680 150" style="width:100%;min-width:520px">' +
              '<defs>' +
                '<marker id="mt-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626"/></marker>' +
                '<marker id="mt-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#059669"/></marker>' +
              '</defs>' +
              '<rect x="8" y="14" width="128" height="44" rx="6" fill="#fff" stroke="#cbd5e1"/><text x="72" y="34" text-anchor="middle" font-size="11" font-weight="600" fill="#0f172a">orders (1行)</text><text x="72" y="49" text-anchor="middle" font-size="10" fill="#64748b">pay_amt = 100</text>' +
              '<line x1="136" y1="36" x2="174" y2="36" stroke="#dc2626" stroke-width="1.5" marker-end="url(#mt-r)"/>' +
              '<rect x="178" y="14" width="156" height="44" rx="6" fill="#fff" stroke="#fca5a5"/><text x="256" y="34" text-anchor="middle" font-size="11" font-weight="600" fill="#991b1b">直连 order_items (3行)</text><text x="256" y="49" text-anchor="middle" font-size="10" fill="#b91c1c">行膨胀为 3 行</text>' +
              '<line x1="334" y1="36" x2="372" y2="36" stroke="#dc2626" stroke-width="1.5" marker-end="url(#mt-r)"/>' +
              '<rect x="376" y="14" width="292" height="44" rx="6" fill="#fef2f2" stroke="#fca5a5"/><text x="522" y="34" text-anchor="middle" font-size="11" font-weight="600" fill="#991b1b">▲ 风险：直接 SUM(pay_amt) = 300（虚增 3 倍）</text><text x="522" y="49" text-anchor="middle" font-size="10" fill="#b91c1c">无粒度约束导致 Fan Trap</text>' +
              '<rect x="8" y="88" width="128" height="48" rx="6" fill="#fff" stroke="#cbd5e1"/><text x="72" y="109" text-anchor="middle" font-size="11" font-weight="600" fill="#0f172a">事实表 A / B</text><text x="72" y="125" text-anchor="middle" font-size="10" fill="#64748b">不同粒度分开</text>' +
              '<line x1="136" y1="112" x2="174" y2="112" stroke="#059669" stroke-width="1.5" marker-end="url(#mt-g)"/>' +
              '<rect x="178" y="88" width="176" height="48" rx="6" fill="#ecfdf5" stroke="#6ee7b7"/><text x="266" y="109" text-anchor="middle" font-size="11" font-weight="600" fill="#065f46">' + esc(midLabel) + '</text><text x="266" y="125" text-anchor="middle" font-size="10" fill="#047857">对齐到同一维度主键</text>' +
              '<line x1="354" y1="112" x2="392" y2="112" stroke="#059669" stroke-width="1.5" marker-end="url(#mt-g)"/>' +
              '<rect x="396" y="88" width="272" height="48" rx="6" fill="#ecfdf5" stroke="#34d399"/><text x="532" y="109" text-anchor="middle" font-size="11" font-weight="600" fill="#065f46">● 正确：按公共维度键安全 JOIN（总额 = 100）</text><text x="532" y="125" text-anchor="middle" font-size="10" fill="#047857">口径零膨胀 · 逻辑可追溯</text>' +
            '</svg>' +
          '</div>' +
          '<div class="alert-box alert-amber"><div style="font-size:12px;font-weight:600;color:#92400e;margin-bottom:8px;">▲ 常见多表陷阱（Anti-Pattern）</div><pre class="codebox" style="color:#fef3c7;"><code>' + esc(active.antiPatternSql) + '</code></pre></div>' +
          '<div class="alert-box alert-emerald"><div style="font-size:12px;font-weight:600;color:#065f46;margin-bottom:8px;">' + esc(active.recommendedCodeTitle) + '</div><pre class="codebox" style="color:#d1fae5;"><code>' + esc(active.recommendedCode) + '</code></pre></div>' +
        '</div>';
    }

    // --- 03. Large Schema Simulator ---
    function calcPruning(n) {
      var raw = Math.max(5, Math.min(5000, Math.round(n)));
      var foldRatio = raw > 100 ? 0.68 : raw > 30 ? 0.85 : 1;
      var fold = Math.max(4, Math.round(raw * foldRatio));
      var domain = fold > 60 ? Math.max(18, Math.round(fold * 0.22)) : fold;
      var vec = Math.min(domain, Math.max(3, Math.round(4 + Math.log2(raw) * 1.4)));
      var bridge = raw >= 20 ? 2 : 1;
      var graph = Math.min(domain, vec + bridge);
      var rawTok = raw * 22 * 26;
      var cols = graph * 7;
      var prunedTok = graph * 280 + 180;
      var pct = Math.max(0, Math.min(99.9, Number((((rawTok - prunedTok) / rawTok) * 100).toFixed(1))));
      var risk = raw >= 300 ? '高风险（必须依赖语义粒度图或分步 CTE 隔离）' : raw >= 50 ? '中风险（需 FK 图谱补全 + 预聚合防膨胀）' : '可控（常规主外键校验即可）';
      return { raw: raw, fold: fold, domain: domain, vec: vec, graph: graph, cols: cols, rawTok: rawTok, prunedTok: prunedTok, pct: pct, risk: risk };
    }

    function renderSchemaSim() {
      var m = calcPruning(state.tableCount);
      document.getElementById('slider-val-label').textContent = m.raw.toLocaleString() + ' 张表';
      document.getElementById('offline-table-slider').value = String(m.raw);
      document.getElementById('kpi-raw-tok').textContent = m.rawTok.toLocaleString() + ' Tok';
      document.getElementById('kpi-pruned-tok').textContent = m.prunedTok.toLocaleString() + ' Tok';
      document.getElementById('kpi-reduction').textContent = '-' + m.pct + '%';
      document.getElementById('kpi-final-shape').textContent = m.graph + ' 表 / ' + m.cols + ' 列';
      document.getElementById('funnel-summary-badge').textContent = m.raw + ' 表 → ' + m.graph + ' 表';

      var banner = document.getElementById('schema-risk-banner');
      banner.className = 'alert-box ' + (m.raw >= 300 ? 'alert-amber' : m.raw >= 50 ? 'alert-sky' : 'alert-emerald');
      banner.innerHTML = '<strong>多表陷阱与选表风险评估：</strong>' + esc(m.risk);

      document.querySelectorAll('[data-preset]').forEach(function(b) {
        b.classList.toggle('active-sky', Number(b.getAttribute('data-preset')) === m.raw);
      });

      var stages = [
        { s: '01', n: '原始物理表全集', v: m.raw + ' 张表', r: 100, d: '直接塞入 DDL 约需 ' + m.rawTok.toLocaleString() + ' Tokens，远超有效注意力区间' },
        { s: '02', n: '按日/月分表通配折叠', v: m.fold + ' 张逻辑表', r: Math.max(12, Math.round(m.fold / m.raw * 100)), d: '将 log_20260101.. 等分片表折叠为 log_*（Spider 2.0 关键工程优化）' },
        { s: '03', n: '业务域路由（Domain Routing）', v: m.domain + ' 张域内表', r: Math.max(10, Math.round(m.domain / m.raw * 100)), d: '参考 Databricks Multi-Space / Snowflake 语义域，先定位主题域再检索' },
        { s: '04', n: 'TableRAG 向量 + BM25 粗召回', v: m.vec + ' 张核心候选', r: Math.max(8, Math.round(m.vec / m.raw * 100)), d: '依据表注释、指标描述与历史 SQL 语义相似度筛选核心表' },
        { s: '05', n: '外键图谱 1~2 跳扩散补全', v: m.graph + ' 张完整关联图', r: Math.max(8, Math.round(m.graph / m.raw * 100)), d: '沿外键/血缘图自动拉回必要的桥接表与维度表，防止断链' },
        { s: '06', n: '列裁剪 + LSH 值检索 + M-Schema', v: m.cols + ' 列 · ' + m.prunedTok + ' Tokens', r: 6, d: '只保留相关列与 LSH 命中的枚举样本值，打包为高信噪比 M-Schema' }
      ];
      document.getElementById('funnel-bars').innerHTML = stages.map(function(st) {
        return '<div class="funnel-row">' +
          '<div class="funnel-head"><span><span class="tabular" style="color:var(--sky-dark);margin-right:6px;">' + st.s + '</span>' + esc(st.n) + '</span><span class="tabular">' + esc(st.v) + '</span></div>' +
          '<div class="bar-track"><div class="bar-fill" style="width:' + st.r + '%;"></div></div>' +
          '<div style="font-size:12px;color:var(--text-muted);margin-top:4px;">' + esc(st.d) + '</div>' +
        '</div>';
      }).join('');
    }
    document.getElementById('offline-table-slider').addEventListener('input', function(e) {
      state.tableCount = Number(e.target.value);
      renderSchemaSim();
    });
    document.querySelectorAll('[data-preset]').forEach(function(b) {
      b.addEventListener('click', function() {
        state.tableCount = Number(b.getAttribute('data-preset'));
        renderSchemaSim();
      });
    });

    // --- 04. Sandbox Architecture ---
    function renderSandbox() {
      var active = DATA.sandboxModels.find(function(s) { return s.id === state.sandboxId; }) || DATA.sandboxModels[0];
      document.getElementById('sandbox-tabs').innerHTML = DATA.sandboxModels.map(function(m) {
        return '<button type="button" class="seg-btn ' + (m.id === active.id ? 'active-dark' : '') + '" data-sb="' + esc(m.id) + '">' + esc(m.shortLabel) + '</button>';
      }).join('');
      document.querySelectorAll('[data-sb]').forEach(function(b) {
        b.addEventListener('click', function() {
          state.sandboxId = b.getAttribute('data-sb');
          renderSandbox();
        });
      });

      var isSql = active.id === 'sql-guardrails';
      var isSeccomp = active.id === 'dify-seccomp';
      var rtTitle = isSql ? '只读副本查询池' : isSeccomp ? 'Seccomp Python 沙盒' : '隔离运行时 + DuckDB';
      var rtSub = isSql ? '资源组熔断 · 仅查不写' : '沙箱内高速试错多表关联';

      document.getElementById('sandbox-svg-box').innerHTML =
        '<div class="card-head" style="border-color:var(--border);"><strong>隔离数据流拓扑：' + esc(active.name) + '</strong><span style="color:var(--text-muted)">适用项目：' + esc(active.projects) + '</span></div>' +
        '<div class="svg-wrap">' +
          '<svg viewBox="0 0 1060 175" style="width:100%;min-width:760px">' +
            '<defs>' +
              '<marker id="sb-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7"/></marker>' +
              '<marker id="sb-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#059669"/></marker>' +
            '</defs>' +
            '<rect x="12" y="16" width="414" height="142" rx="10" fill="#ffffff" stroke="#cbd5e1"/>' +
            '<text x="28" y="38" font-size="11" font-weight="700" fill="#475569">可信企业内网平面（控制面 + 生产数仓）</text>' +
            '<rect x="28" y="54" width="165" height="84" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>' +
            '<text x="110" y="80" text-anchor="middle" font-size="12" font-weight="600" fill="#0f172a">主控网关 &amp; 权限引擎</text>' +
            '<text x="110" y="99" text-anchor="middle" font-size="10.5" fill="#64748b">Schema Linking / RLS</text>' +
            '<text x="110" y="116" text-anchor="middle" font-size="10.5" fill="#64748b">凭证不进沙箱</text>' +
            '<line x1="193" y1="96" x2="234" y2="96" stroke="#0284c7" stroke-width="1.75" marker-end="url(#sb-a)"/>' +
            '<rect x="238" y="54" width="172" height="84" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>' +
            '<text x="324" y="80" text-anchor="middle" font-size="12" font-weight="600" fill="#0f172a">' + (isSql ? 'SQL AST 校验与改写' : '窄表切片导出通道') + '</text>' +
            '<text x="324" y="99" text-anchor="middle" font-size="10.5" fill="#64748b">' + (isSql ? 'LIMIT + 只读 SELECT' : '裁剪为 Parquet / Arrow') + '</text>' +
            '<text x="324" y="116" text-anchor="middle" font-size="10.5" fill="#64748b">最小授权数据面</text>' +
            '<line x1="494" y1="12" x2="494" y2="162" stroke="#dc2626" stroke-width="2" stroke-dasharray="6 4"/>' +
            '<rect x="438" y="66" width="112" height="40" rx="6" fill="#fef2f2" stroke="#fca5a5"/>' +
            '<text x="494" y="84" text-anchor="middle" font-size="10.5" font-weight="700" fill="#991b1b">网络与内核隔离墙</text>' +
            '<text x="494" y="99" text-anchor="middle" font-size="10" fill="#b91c1c">禁内网直连</text>' +
            '<line x1="410" y1="86" x2="436" y2="86" stroke="#0284c7" stroke-width="1.75" marker-end="url(#sb-a)"/>' +
            '<line x1="550" y1="86" x2="584" y2="86" stroke="#0284c7" stroke-width="1.75" marker-end="url(#sb-a)"/>' +
            '<rect x="588" y="16" width="460" height="142" rx="10" fill="#f0f9ff" stroke="#38bdf8"/>' +
            '<text x="606" y="38" font-size="11" font-weight="700" fill="#0369a1">隔离执行平面：' + esc(active.shortLabel) + '</text>' +
            '<rect x="606" y="54" width="196" height="84" rx="8" fill="#ffffff" stroke="#7dd3fc"/>' +
            '<text x="704" y="79" text-anchor="middle" font-size="12" font-weight="600" fill="#0f172a">' + esc(rtTitle) + '</text>' +
            '<text x="704" y="99" text-anchor="middle" font-size="10.5" fill="#475569">' + esc(rtSub) + '</text>' +
            '<text x="704" y="116" text-anchor="middle" font-size="10.5" fill="#0284c7">冷启动: ' + esc(active.svgColdStart) + '</text>' +
            '<line x1="802" y1="96" x2="844" y2="96" stroke="#059669" stroke-width="1.75" marker-end="url(#sb-r)"/>' +
            '<rect x="848" y="54" width="182" height="84" rx="8" fill="#ecfdf5" stroke="#6ee7b7"/>' +
            '<text x="939" y="80" text-anchor="middle" font-size="12" font-weight="600" fill="#065f46">安全产物回传</text>' +
            '<text x="939" y="99" text-anchor="middle" font-size="10.5" fill="#047857">表格 JSON / Plotly 图表</text>' +
            '<text x="939" y="116" text-anchor="middle" font-size="10.5" fill="#047857">' + esc(active.svgState) + '</text>' +
          '</svg>' +
        '</div>';

      var layersHtml = active.layers.map(function(l, i) {
        return '<div class="layer-card">' +
          '<div class="tabular" style="font-size:11px;font-weight:700;color:var(--sky-dark);">LAYER 0' + (i + 1) + '</div>' +
          '<div style="font-size:13px;font-weight:600;margin-top:4px;">' + esc(l.name) + '</div>' +
          '<p style="font-size:12px;color:var(--text-secondary);margin:6px 0 0;">' + esc(l.role) + '</p>' +
          '<div class="tabular" style="font-size:11px;color:var(--text-muted);margin-top:8px;">' + esc(l.tech) + '</div>' +
        '</div>';
      }).join('');

      var notesHtml = active.securityBoundaryNotes.map(function(n) {
        return '<li style="margin-top:6px;">' + esc(n) + '</li>';
      }).join('');

      document.getElementById('sandbox-details').innerHTML =
        '<div>' +
          '<p style="font-size:14px;color:var(--text-secondary);margin:0;">' + esc(active.architectureSummary) + '</p>' +
          '<div class="sub-kv" style="margin-top:18px;">' +
            '<div><div class="kv-label">隔离强度</div><div class="kv-val">' + esc(active.isolationLevel) + '</div></div>' +
            '<div><div class="kv-label">冷启动延迟</div><div class="kv-val tabular">' + esc(active.coldStart) + '</div></div>' +
            '<div><div class="kv-label">会话状态保持</div><div class="kv-val">' + esc(active.statefulness) + '</div></div>' +
            '<div><div class="kv-label">网络出站策略</div><div class="kv-val">' + esc(active.networkPolicy) + '</div></div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:14px;">' +
          '<div class="layer-grid">' + layersHtml + '</div>' +
          '<div class="alert-box" style="background:#fff;"><div style="font-size:12px;font-weight:600;">安全边界要点</div><ul style="margin:6px 0 0;padding-left:18px;font-size:12px;color:var(--text-secondary);">' + notesHtml + '</ul></div>' +
        '</div>';
    }

    // --- 05. Project Matrix ---
    var CATS = [
      { id: 'all', label: '全部项目 (' + DATA.projects.length + ')' },
      { id: 'semantic', label: '语义层 + Headless BI' },
      { id: 'multi-agent', label: '多智能体 + 代码沙箱' },
      { id: 'rag', label: 'RAG + 反思闭环' },
      { id: 'sota', label: '超大表 SOTA' }
    ];

    function renderMatrix() {
      document.getElementById('matrix-filters').innerHTML = CATS.map(function(c) {
        return '<button type="button" class="btn-sm ' + (state.matrixCategory === c.id ? 'active-sky' : '') + '" data-cat="' + esc(c.id) + '">' + esc(c.label) + '</button>';
      }).join('');
      document.querySelectorAll('[data-cat]').forEach(function(b) {
        b.addEventListener('click', function() {
          state.matrixCategory = b.getAttribute('data-cat');
          renderMatrix();
        });
      });

      var q = state.matrixQuery.trim().toLowerCase();
      document.getElementById('matrix-clear').style.display = state.matrixQuery ? 'block' : 'none';

      var filtered = DATA.projects.filter(function(p) {
        if (state.matrixCategory !== 'all' && p.category !== state.matrixCategory) return false;
        if (!q) return true;
        return [p.name, p.org, p.semanticLayer, p.multiTableStrategy, p.largeSchemaStrategy, p.sandboxMechanism, p.strengths].join(' ').toLowerCase().includes(q);
      });

      var wrap = document.getElementById('matrix-table-wrap');
      if (!filtered.length) {
        wrap.innerHTML = '<div style="padding:40px;text-align:center;"><div style="font-size:14px;font-weight:600;">未找到匹配的问数 Agent 项目</div><p style="font-size:12px;color:var(--text-muted);margin:6px 0 14px;">请调整筛选类别或搜索关键词。</p><button type="button" id="matrix-reset-btn" class="btn-sm dark">重置筛选条件</button></div>';
        document.getElementById('matrix-reset-btn').addEventListener('click', function() {
          state.matrixCategory = 'all';
          state.matrixQuery = '';
          document.getElementById('matrix-search').value = '';
          renderMatrix();
        });
        return;
      }

      var rows = filtered.map(function(p) {
        return '<tr>' +
          '<td style="min-width:150px;"><div style="font-size:13px;font-weight:600;color:var(--text);">' + esc(p.name) + '</div><div style="font-size:11px;color:var(--text-muted);margin-top:2px;">' + esc(p.org) + ' · ' + esc(p.categoryLabel) + '</div></td>' +
          '<td style="min-width:170px;">' + esc(p.semanticLayer) + '</td>' +
          '<td style="min-width:190px;">' + esc(p.multiTableStrategy) + '</td>' +
          '<td style="min-width:170px;">' + esc(p.largeSchemaStrategy) + '</td>' +
          '<td style="min-width:180px;font-weight:500;">' + esc(p.sandboxMechanism) + '</td>' +
          '<td style="min-width:200px;"><div style="color:#065f46;">优势：' + esc(p.strengths) + '</div><div style="color:var(--text-muted);margin-top:4px;">局限：' + esc(p.tradeoffs) + '</div></td>' +
        '</tr>';
      }).join('');

      wrap.innerHTML = '<table><thead><tr><th>项目 / 机构</th><th>语义与建模层</th><th>多表加工策略</th><th>超大表应对</th><th>外置沙箱 / 隔离</th><th>核心优势与局限</th></tr></thead><tbody>' + rows + '</tbody></table>';
    }

    document.getElementById('matrix-search').addEventListener('input', function(e) {
      state.matrixQuery = e.target.value;
      renderMatrix();
    });
    document.getElementById('matrix-clear').addEventListener('click', function() {
      state.matrixQuery = '';
      document.getElementById('matrix-search').value = '';
      renderMatrix();
    });

    // --- 06. Framework Source Deep Dive ---
    function renderDeepDive() {
      var spec = DATA.deepDives.find(function(f) { return f.id === state.deepDiveId; }) || DATA.deepDives[0];
      var idx = Math.min(state.deepDiveNodeIdx, spec.flowNodes.length - 1);
      var node = spec.flowNodes[idx] || spec.flowNodes[0];

      document.getElementById('dd-tabs').innerHTML = DATA.deepDives.map(function(fw) {
        return '<button type="button" class="dd-tab ' + (fw.id === spec.id ? 'active' : '') + '" data-dd="' + esc(fw.id) + '">' +
          '<div style="font-size:11px;font-weight:700;color:var(--sky-dark);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(fw.shortName) + '</div>' +
          '<div style="font-size:11px;color:var(--text-muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(fw.patternBadge) + '</div>' +
        '</button>';
      }).join('');

      document.querySelectorAll('[data-dd]').forEach(function(b) {
        b.addEventListener('click', function() {
          state.deepDiveId = b.getAttribute('data-dd');
          state.deepDiveNodeIdx = 0;
          renderDeepDive();
        });
      });

      document.getElementById('dd-title').textContent = spec.name;
      document.getElementById('dd-summary').textContent = spec.summary;
      document.getElementById('dd-repo').textContent = spec.repo;
      document.getElementById('dd-stack').textContent = spec.techStack;
      document.getElementById('dd-node-counter').textContent = 'Node ' + node.order + ' / 0' + spec.flowNodes.length;

      var fromX = 20 + Math.max(0, Number(spec.feedbackFromOrder) - 1) * 224 + 92;
      var toX = 20 + Math.max(0, Number(spec.feedbackToOrder) - 1) * 224 + 92;
      var midFb = Math.min(fromX, toX) + Math.abs(fromX - toX) / 2;

      var flowSvgNodes = spec.flowNodes.map(function(n, nIdx) {
        var x = 20 + nIdx * 224, y = 52, w = 184, h = 100;
        var isSel = nIdx === idx;
        var isPass = nIdx <= idx;
        var gapMidX = x + w + 20;
        var edge = nIdx < spec.flowNodes.length - 1
          ? '<line x1="' + (x + w) + '" y1="' + (y + h / 2) + '" x2="' + (x + 220) + '" y2="' + (y + h / 2) + '" stroke="' + (isPass ? '#0284c7' : '#cbd5e1') + '" stroke-width="1.75" class="' + (isPass ? 'svg-flow' : '') + '" marker-end="url(#' + (isPass ? 'dd-a' : 'dd-m') + ')"/>' +
            '<line x1="' + gapMidX + '" y1="28" x2="' + gapMidX + '" y2="' + (y + h / 2 - 2) + '" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="2 2"/>' +
            '<text x="' + gapMidX + '" y="20" text-anchor="middle" fill="#475569" font-size="10.5" font-weight="600">' + esc(n.edgeLabel) + '</text>'
          : '';
        var pkg = n.packagePath.length > 26 ? n.packagePath.slice(0, 25) + '…' : n.packagePath;
        var outLbl = n.dataOut.length > 22 ? n.dataOut.slice(0, 21) + '…' : n.dataOut;
        return edge +
          '<g class="dd-node" data-dd-idx="' + nIdx + '" style="cursor:pointer" role="button" tabindex="0">' +
            '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + (isSel ? '#0284c7' : isPass ? '#f0f9ff' : '#ffffff') + '" stroke="' + (isSel ? '#0369a1' : isPass ? '#38bdf8' : '#cbd5e1') + '" stroke-width="' + (isSel ? '2' : '1.25') + '"/>' +
            '<text x="' + (x + 12) + '" y="' + (y + 22) + '" fill="' + (isSel ? '#bae6fd' : '#0284c7') + '" font-size="10.5" font-weight="700" font-family="monospace">NODE ' + esc(n.order) + '</text>' +
            '<text x="' + (x + 12) + '" y="' + (y + 44) + '" fill="' + (isSel ? '#ffffff' : '#0f172a') + '" font-size="13" font-weight="700">' + esc(n.moduleName) + '</text>' +
            '<text x="' + (x + 12) + '" y="' + (y + 64) + '" fill="' + (isSel ? '#e0f2fe' : '#64748b') + '" font-size="10" font-family="monospace">' + esc(pkg) + '</text>' +
            '<text x="' + (x + 12) + '" y="' + (y + 84) + '" fill="' + (isSel ? '#f0f9ff' : '#475569') + '" font-size="10" font-weight="500">输出: ' + esc(outLbl) + '</text>' +
          '</g>';
      }).join('');

      document.getElementById('dd-flow-svg').innerHTML =
        '<svg viewBox="0 0 1120 238" style="width:100%;min-width:880px;user-select:none">' +
          '<defs>' +
            '<marker id="dd-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7"/></marker>' +
            '<marker id="dd-m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8"/></marker>' +
            '<marker id="dd-fb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706"/></marker>' +
          '</defs>' +
          '<path d="M ' + fromX + ' 152 L ' + fromX + ' 192 L ' + toX + ' 192 L ' + toX + ' 156" fill="none" stroke="#d97706" stroke-width="1.75" stroke-dasharray="5 4" marker-end="url(#dd-fb)"/>' +
          '<rect x="' + (midFb - 210) + '" y="179" width="420" height="24" rx="6" fill="#fffbeb" stroke="#fde68a"/>' +
          '<text x="' + midFb + '" y="195" text-anchor="middle" fill="#92400e" font-size="11" font-weight="600">' + esc(spec.feedbackLoopLabel) + '</text>' +
          flowSvgNodes +
        '</svg>';

      document.querySelectorAll('.dd-node').forEach(function(g) {
        g.addEventListener('click', function() {
          state.deepDiveNodeIdx = Number(g.getAttribute('data-dd-idx'));
          renderDeepDive();
        });
      });

      var modsHtml = spec.keyModules.map(function(m) {
        return '<div class="dd-mod-card"><div class="tabular" style="font-size:11px;font-weight:600;color:var(--sky-dark);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(m.path) + '</div><div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">' + esc(m.role) + '</div></div>';
      }).join('');

      document.getElementById('dd-inspector').innerHTML =
        '<div class="card" style="margin-top:0;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;padding-bottom:12px;border-bottom:1px solid var(--surface-muted);">' +
            '<div><div class="tabular" style="font-size:12px;font-weight:600;color:var(--sky-dark);">NODE ' + esc(node.order) + ' · ' + esc(node.packagePath) + '</div><h4 style="margin:4px 0 0;font-size:18px;">' + esc(node.moduleName) + '</h4></div>' +
            '<div class="tabular" style="font-size:12px;background:var(--bg);border:1px solid var(--border);border-radius:6px;padding:4px 10px;align-self:flex-start;">' + esc(node.dataIn) + ' → ' + esc(node.dataOut) + '</div>' +
          '</div>' +
          '<p style="font-size:14px;color:#334155;margin:14px 0 0;">' + esc(node.mechanism) + '</p>' +
          '<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--surface-muted);">' +
            '<div style="font-size:12px;font-weight:600;">核心源码模块清单（' + esc(spec.shortName) + '）</div>' +
            '<div class="dd-mod-grid">' + modsHtml + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="code-panel" style="display:flex;flex-direction:column;justify-content:space-between;">' +
          '<div><div class="code-cap" style="display:flex;justify-content:space-between;"><span>节点源码级核心逻辑示意</span><span class="tabular" style="color:#94a3b8;">' + esc(node.id) + '</span></div><pre class="codebox" style="padding:0;"><code>' + esc(node.codeSnippet) + '</code></pre></div>' +
          '<div style="border-top:1px solid #1e293b;padding-top:10px;margin-top:14px;font-size:11px;color:#94a3b8;">数据结构契约：' + esc(node.dataIn) + ' → ' + esc(node.dataOut) + '</div>' +
        '</div>';

      document.getElementById('dd-lane-title').textContent = '内部三线专项处理流程图（' + spec.shortName + '：超大表裁剪 × 多表计算 × 外置隔离）';
      var lanes = [
        { y: 12, label: '超大表裁剪线', sub: 'Large Schema', steps: spec.threeLaneFlow.largeSchemaSteps, fill: '#f0f9ff', stroke: '#7dd3fc', text: '#0369a1', marker: 'ls-s', ac: '#0284c7' },
        { y: 80, label: '多表计算线', sub: 'Multi-Table', steps: spec.threeLaneFlow.multiTableSteps, fill: '#ecfdf5', stroke: '#6ee7b7', text: '#065f46', marker: 'ls-e', ac: '#059669' },
        { y: 148, label: '安全沙箱线', sub: 'Sandbox / Guard', steps: spec.threeLaneFlow.sandboxSteps, fill: '#f8fafc', stroke: '#cbd5e1', text: '#1e293b', marker: 'ls-n', ac: '#475569' }
      ];
      var laneRows = lanes.map(function(ln) {
        var boxes = ln.steps.map(function(st, sIdx) {
          var bx = 184 + sIdx * 304;
          var pre = sIdx === 0 ? '<line x1="156" y1="' + (ln.y + 26) + '" x2="180" y2="' + (ln.y + 26) + '" stroke="' + ln.ac + '" stroke-width="1.5" marker-end="url(#' + ln.marker + ')"/>' : '';
          var post = sIdx < 2 ? '<line x1="' + (bx + 268) + '" y1="' + (ln.y + 26) + '" x2="' + (bx + 300) + '" y2="' + (ln.y + 26) + '" stroke="' + ln.ac + '" stroke-width="1.5" marker-end="url(#' + ln.marker + ')"/>' : '';
          return pre +
            '<rect x="' + bx + '" y="' + ln.y + '" width="268" height="52" rx="8" fill="' + ln.fill + '" stroke="' + ln.stroke + '"/>' +
            '<text x="' + (bx + 134) + '" y="' + (ln.y + 30) + '" text-anchor="middle" font-size="12" font-weight="600" fill="' + ln.text + '">' + esc(st) + '</text>' +
            post;
        }).join('');
        return '<rect x="8" y="' + ln.y + '" width="148" height="52" rx="8" fill="#ffffff" stroke="' + ln.stroke + '"/>' +
          '<text x="22" y="' + (ln.y + 23) + '" font-size="12" font-weight="700" fill="' + ln.text + '">' + ln.label + '</text>' +
          '<text x="22" y="' + (ln.y + 40) + '" font-size="10" font-family="monospace" fill="#64748b">' + ln.sub + '</text>' +
          boxes;
      }).join('');

      document.getElementById('dd-lane-svg').innerHTML =
        '<svg viewBox="0 0 1080 216" style="width:100%;min-width:820px;user-select:none">' +
          '<defs>' +
            '<marker id="ls-s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7"/></marker>' +
            '<marker id="ls-e" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#059669"/></marker>' +
            '<marker id="ls-n" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#475569"/></marker>' +
          '</defs>' +
          laneRows +
        '</svg>';
    }

    document.getElementById('dd-prev').addEventListener('click', function() {
      var spec = DATA.deepDives.find(function(f) { return f.id === state.deepDiveId; }) || DATA.deepDives[0];
      state.deepDiveNodeIdx = (state.deepDiveNodeIdx - 1 + spec.flowNodes.length) % spec.flowNodes.length;
      renderDeepDive();
    });
    document.getElementById('dd-next').addEventListener('click', function() {
      var spec = DATA.deepDives.find(function(f) { return f.id === state.deepDiveId; }) || DATA.deepDives[0];
      state.deepDiveNodeIdx = (state.deepDiveNodeIdx + 1) % spec.flowNodes.length;
      renderDeepDive();
    });

    renderPipeline();
    renderMultiTable();
    renderSchemaSim();
    renderSandbox();
    renderMatrix();
    renderDeepDive();
  })();
  </script>
</body>
</html>`;
}
