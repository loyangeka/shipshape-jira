'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { snapshotOf, appendSnapshot, forecast } = require('../src/domain/trend');
const { createTrendStore } = require('../src/trend-store');
const { createMemoryStore } = require('../src/config-store');

test('snapshotOf keeps only the trend fields', () => {
  const s = snapshotOf({ total: 5, readyCount: 2, avgScore: 61, issues: [1, 2] }, '2026-12-02');
  assert.deepEqual(s, { date: '2026-12-02', total: 5, readyCount: 2, avgScore: 61 });
});

test('appendSnapshot replaces the same day and keeps order + cap', () => {
  let h = [];
  h = appendSnapshot(h, { date: '2026-12-01', total: 3, readyCount: 1, avgScore: 50 });
  h = appendSnapshot(h, { date: '2026-12-02', total: 3, readyCount: 2, avgScore: 60 });
  h = appendSnapshot(h, { date: '2026-12-02', total: 3, readyCount: 3, avgScore: 70 });
  assert.equal(h.length, 2);
  assert.equal(h[1].readyCount, 3);
  const many = Array.from({ length: 40 }, (_, i) => ({
    date: '2026-11-' + String(1 + (i % 28)).padStart(2, '0') + '-' + i, total: 1, readyCount: 0, avgScore: 0,
  }));
  assert.ok(appendSnapshot(many, { date: '2026-12-31', total: 1, readyCount: 1, avgScore: 9 }).length <= 30);
});

test('forecast: collecting until two snapshots on different days', () => {
  assert.equal(forecast([]).status, 'no-data');
  assert.equal(forecast([{ date: '2026-12-01', total: 4, readyCount: 1, avgScore: 40 }]).status, 'collecting');
  assert.equal(forecast([
    { date: '2026-12-01', total: 4, readyCount: 1, avgScore: 40 },
    { date: '2026-12-01', total: 4, readyCount: 2, avgScore: 50 },
  ]).status, 'collecting');
});

test('forecast: on-track computes days from the ready slope', () => {
  const f = forecast([
    { date: '2026-12-01', total: 6, readyCount: 1, avgScore: 40 },
    { date: '2026-12-03', total: 6, readyCount: 3, avgScore: 55 },
  ]);
  assert.equal(f.status, 'on-track');
  assert.equal(f.readyPerDay, 1);
  assert.equal(f.daysToReady, 3); // 3 remaining at 1/day
});

test('forecast: stalled when ready count does not move', () => {
  const f = forecast([
    { date: '2026-12-01', total: 6, readyCount: 2, avgScore: 40 },
    { date: '2026-12-04', total: 6, readyCount: 2, avgScore: 44 },
  ]);
  assert.equal(f.status, 'stalled');
  assert.equal(f.remaining, 4);
});

test('forecast: ready when everything is ready', () => {
  const f = forecast([{ date: '2026-12-01', total: 3, readyCount: 3, avgScore: 90 }]);
  assert.equal(f.status, 'ready');
});

test('trend store round-trips history and registry', async () => {
  const store = createTrendStore(createMemoryStore());
  assert.deepEqual(await store.loadHistory('v1.0'), []);
  await store.saveHistory('v1.0', [{ date: '2026-12-02', total: 3, readyCount: 1, avgScore: 62 }]);
  assert.equal((await store.loadHistory('v1.0')).length, 1);
  await store.registerVersion('v1.0');
  await store.registerVersion('v1.0');
  await store.registerVersion('v1.1');
  assert.deepEqual(await store.loadRegistry(), ['v1.0', 'v1.1']);
});
