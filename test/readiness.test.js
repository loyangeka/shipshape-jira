'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { evaluateIssue, evaluateVersion, normalizeConfig } = require('../src/domain/readiness');

const completeIssue = {
  key: 'ENG-1',
  summary: 'Add retry logic to the payment webhook handler',
  description: 'Context: webhooks fail silently. Goal: retry with backoff. Acceptance criteria: given a 500, when the webhook fires, then it retries 3 times.',
  labels: [],
  assignee: 'Ada',
  storyPoints: 5,
  dueDate: '2026-12-20',
  subtasks: { total: 2, done: 2 },
  blockers: [{ key: 'ENG-0', resolved: true }],
};

const bareIssue = {
  key: 'ENG-2',
  summary: 'Fix bug',
  description: null,
  labels: [],
  assignee: null,
  storyPoints: null,
  dueDate: null,
  subtasks: { total: 0, done: 0 },
  blockers: [],
};

test('complete issue scores 100 and is READY', () => {
  const r = evaluateIssue(completeIssue);
  assert.equal(r.score, 100);
  assert.equal(r.ready, true);
  assert.equal(r.verdict, 'READY');
  assert.deepEqual(r.missing, []);
});

test('bare issue fails the substantive checks', () => {
  const r = evaluateIssue(bareIssue);
  assert.equal(r.ready, false);
  for (const id of ['summary-quality', 'description', 'acceptance-criteria', 'estimate', 'assignee', 'due-date']) {
    assert.ok(r.missing.includes(id), `expected ${id} to be missing`);
  }
  // No subtasks and no blockers are passes, not failures.
  assert.ok(!r.missing.includes('subtasks-done'));
  assert.ok(!r.missing.includes('blockers-resolved'));
});

test('unresolved blocker vetoes readiness even at a passing score', () => {
  const blocked = { ...completeIssue, blockers: [{ key: 'ENG-9', resolved: false }] };
  const r = evaluateIssue(blocked);
  assert.ok(r.score >= 70, `score ${r.score} should pass the numeric bar`);
  assert.equal(r.ready, false);
  assert.deepEqual(r.missingRequired, ['blockers-resolved']);
});

test('disabled checks are excluded from scoring', () => {
  const r = evaluateIssue(bareIssue, { disabled: ['description', 'acceptance-criteria', 'estimate', 'assignee', 'due-date', 'summary-quality'] });
  assert.equal(r.score, 100);
  assert.equal(r.ready, true);
});

test('acceptance criteria can come from the configured label', () => {
  const labeled = { ...bareIssue, labels: ['acceptance-criteria'] };
  const r = evaluateIssue(labeled);
  assert.ok(!r.missing.includes('acceptance-criteria'));
});

test('version rollup aggregates counts, average and top blockers', () => {
  const v = evaluateVersion([completeIssue, bareIssue, bareIssue]);
  assert.equal(v.total, 3);
  assert.equal(v.readyCount, 1);
  assert.equal(v.notReadyCount, 2);
  assert.equal(v.releaseReady, false);
  assert.equal(v.topBlockers[0].count, 2);
});

test('normalizeConfig merges weights and keeps defaults', () => {
  const c = normalizeConfig({ weights: { estimate: 5 } });
  assert.equal(c.weights.estimate, 5);
  assert.equal(c.weights.description, 2);
  assert.equal(c.minScore, 70);
});
