import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSchemaPruningFunnel,
  filterProjects,
  buildStandaloneHtmlReport,
} from './pipelineLogic';
import { SURVEYED_PROJECTS } from '../data/researchData';
import { FRAMEWORK_DEEP_DIVES } from '../data/frameworkDeepDive';

test('computeSchemaPruningFunnel compresses large schemas aggressively and bounds context tokens', () => {
  const small = computeSchemaPruningFunnel(12);
  const huge = computeSchemaPruningFunnel(1800);

  assert.equal(small.rawTables, 12);
  assert.equal(huge.rawTables, 1800);
  assert.ok(huge.afterPartitionFolding < huge.rawTables);
  assert.ok(huge.afterDomainRouting < huge.afterPartitionFolding);
  assert.ok(huge.afterVectorRecall < huge.afterDomainRouting);
  assert.ok(huge.afterGraphExpansion <= 25);
  assert.ok(huge.prunedMSchemaTokens < 8000);
  assert.ok(huge.tokenReductionPct > 95);
});

test('filterProjects filters accurately by category and keyword', () => {
  const semanticOnly = filterProjects(SURVEYED_PROJECTS, 'semantic', '');
  assert.ok(semanticOnly.length >= 2);
  assert.ok(semanticOnly.every((p) => p.category === 'semantic'));

  const duckdbMatches = filterProjects(SURVEYED_PROJECTS, 'all', 'DuckDB');
  assert.ok(duckdbMatches.some((p) => p.id === 'wrenai'));

  const emptyMatches = filterProjects(SURVEYED_PROJECTS, 'all', 'nonexistent_xyz_token');
  assert.equal(emptyMatches.length, 0);
});

test('framework deep-dive dataset covers all 8 frameworks with complete flowcharts and 3-lane internals', () => {
  assert.equal(FRAMEWORK_DEEP_DIVES.length, 8);
  for (const fw of FRAMEWORK_DEEP_DIVES) {
    assert.ok(fw.flowNodes.length >= 5, `${fw.id} should have >= 5 flowNodes`);
    assert.equal(fw.threeLaneFlow.largeSchemaSteps.length, 3);
    assert.equal(fw.threeLaneFlow.multiTableSteps.length, 3);
    assert.equal(fw.threeLaneFlow.sandboxSteps.length, 3);
    for (const node of fw.flowNodes) {
      assert.ok(node.codeSnippet.trim().length > 10);
      assert.ok(node.packagePath.trim().length > 0);
    }
  }
});

test('buildStandaloneHtmlReport builds full-parity interactive offline HTML with all 6 modules and embedded images', () => {
  const html = buildStandaloneHtmlReport(SURVEYED_PROJECTS, {
    hero: 'data:image/jpeg;base64,HERO_MOCK',
    multitable: 'data:image/jpeg;base64,MT_MOCK',
    sandbox: 'data:image/jpeg;base64,SB_MOCK',
  });
  assert.ok(html.includes('<!doctype html>'));
  assert.ok(html.includes('SuperSonic'));
  assert.ok(html.includes('DB-GPT'));
  assert.ok(html.includes('XiYan-SQL'));
  assert.ok(html.includes('id="pipeline"'));
  assert.ok(html.includes('id="multitable"'));
  assert.ok(html.includes('id="largeschema"'));
  assert.ok(html.includes('id="sandbox"'));
  assert.ok(html.includes('id="matrix"'));
  assert.ok(html.includes('id="deepdive"'));
  assert.ok(html.includes('offline-table-slider'));
  assert.ok(html.includes('data:image/jpeg;base64,HERO_MOCK'));
  assert.ok(html.includes('function renderPipeline()'));
  assert.ok(html.includes('function renderDeepDive()'));
});
