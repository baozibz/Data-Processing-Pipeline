import { SurveyedProject, RouteCategory } from '../data/researchData';

export interface SchemaPruningMetrics {
  rawTables: number;
  afterPartitionFolding: number;
  afterDomainRouting: number;
  afterVectorRecall: number;
  afterGraphExpansion: number;
  finalColumns: number;
  rawPromptTokens: number;
  prunedMSchemaTokens: number;
  tokenReductionPct: number;
  fanTrapRiskLevel: string;
}

/**
 * Deterministic model illustrating how multi-stage Schema Linking
 * compresses massive enterprise warehouse schemas into an LLM-safe context.
 */
export function computeSchemaPruningFunnel(rawTablesInput: number): SchemaPruningMetrics {
  const rawTables = Math.max(5, Math.min(5000, Math.round(rawTablesInput)));

  // 1. Fold date-sharded tables (e.g. log_20260101.. -> log_*) when table count > 40
  const foldRatio = rawTables > 100 ? 0.68 : rawTables > 30 ? 0.85 : 1;
  const afterPartitionFolding = Math.max(4, Math.round(rawTables * foldRatio));

  // 2. Domain / Space routing narrows to the relevant business domain (e.g. Sales/Supply Chain)
  const afterDomainRouting =
    afterPartitionFolding > 60
      ? Math.max(18, Math.round(afterPartitionFolding * 0.22))
      : afterPartitionFolding;

  // 3. TableRAG coarse recall (Vector + BM25) isolates top candidates
  const afterVectorRecall = Math.min(afterDomainRouting, Math.max(3, Math.round(4 + Math.log2(rawTables) * 1.4)));

  // 4. Foreign-key graph 1-2 hop expansion adds bridge/dimension tables (capped tightly)
  const bridgeTables = rawTables >= 20 ? 2 : 1;
  const afterGraphExpansion = Math.min(afterDomainRouting, afterVectorRecall + bridgeTables);

  // 5. Column pruning + M-Schema formatting (~7 relevant columns per selected table, ~38 tokens/col)
  const avgColsPerRawTable = 22;
  const rawPromptTokens = rawTables * avgColsPerRawTable * 26;
  const finalColumns = afterGraphExpansion * 7;
  const prunedMSchemaTokens = afterGraphExpansion * 280 + 180;

  const tokenReductionPct = Math.max(
    0,
    Math.min(99.9, Number((((rawPromptTokens - prunedMSchemaTokens) / rawPromptTokens) * 100).toFixed(1)))
  );

  const fanTrapRiskLevel =
    rawTables >= 300
      ? '高风险（必须依赖语义粒度图或分步 CTE 隔离）'
      : rawTables >= 50
        ? '中风险（需 FK 图谱补全 + 预聚合防膨胀）'
        : '可控（常规主外键校验即可）';

  return {
    rawTables,
    afterPartitionFolding,
    afterDomainRouting,
    afterVectorRecall,
    afterGraphExpansion,
    finalColumns,
    rawPromptTokens,
    prunedMSchemaTokens,
    tokenReductionPct,
    fanTrapRiskLevel,
  };
}

export function filterProjects(
  projects: SurveyedProject[],
  category: RouteCategory | 'all',
  query: string
): SurveyedProject[] {
  const normalized = query.trim().toLowerCase();
  return projects.filter((project) => {
    const matchesCategory = category === 'all' || project.category === category;
    if (!matchesCategory) return false;
    if (!normalized) return true;
    const haystack = [
      project.name,
      project.org,
      project.semanticLayer,
      project.multiTableStrategy,
      project.largeSchemaStrategy,
      project.sandboxMechanism,
      project.strengths,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

import {
  generateInteractiveOfflineHtml,
  EmbeddedOfflineImages,
} from './offlineHtmlExporter';

export function buildStandaloneHtmlReport(
  projects: SurveyedProject[],
  images: EmbeddedOfflineImages = {}
): string {
  return generateInteractiveOfflineHtml(projects, images);
}
