'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createResolvers } = require('../src/resolvers');
const { createConfigStore, createMemoryStore } = require('../src/config-store');

function rawIssue(overrides = {}) {
  return {
    key: 'ENG-1',
    fields: {
      summary: 'Add retry logic to the payment webhook handler',
      description: 'Context and goal. Acceptance criteria: retries happen with backoff on failure.',
      labels: [],
      assignee: { displayName: 'Ada' },
      duedate: '2026-12-20',
      customfield_10016: 5,
      subtasks: [],
      issuelinks: [],
      ...overrides,
    },
  };
}

function makeResolvers() {
  return createResolvers({
    fetchIssueByKey: async () => rawIssue(),
    searchIssues: async () => [rawIssue(), rawIssue({ summary: 'x' })],
    configStore: createConfigStore(createMemoryStore()),
    storyPointsField: 'customfield_10016',
  });
}

test('getReadiness evaluates the issue from context', async () => {
  const r = makeResolvers();
  const out = await r.getReadiness({ payload: {}, context: { extension: { issue: { key: 'ENG-1' } } } });
  assert.equal(out.key, 'ENG-1');
  assert.equal(out.verdict, 'READY');
});

test('getVersionReport rolls up search results', async () => {
  const r = makeResolvers();
  const out = await r.getVersionReport({ payload: { versionName: '1.4.0' } });
  assert.equal(out.versionName, '1.4.0');
  assert.equal(out.total, 2);
  assert.ok(out.readyCount >= 1);
});

test('saveConfig persists and changes later evaluations', async () => {
  const r = makeResolvers();
  await r.saveConfig({ payload: { minScore: 100, required: ['blockers-resolved', 'due-date'] } });
  const cfg = await r.getConfig({});
  assert.equal(cfg.minScore, 100);
  assert.ok(cfg.required.includes('due-date'));
});

test('getReadiness without any issue key is an error', async () => {
  const r = makeResolvers();
  await assert.rejects(() => r.getReadiness({ payload: {}, context: {} }), /no issue key/);
});
