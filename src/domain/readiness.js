'use strict';

const { CHECKS } = require('./checks');

// Normalized issue shape consumed by the engine:
// {
//   key: 'ENG-123', summary: string, description: string|null,
//   labels: string[], assignee: string|null,
//   storyPoints: number|null, dueDate: 'YYYY-MM-DD'|null,
//   subtasks: { total: number, done: number },
//   blockers: [{ key: string, resolved: boolean }],
// }

const DEFAULT_CONFIG = {
  minScore: 70,
  acLabel: 'acceptance-criteria',
  // Weight per check id; checks missing here default to 1.
  weights: {
    'summary-quality': 1,
    description: 2,
    'acceptance-criteria': 2,
    estimate: 1,
    assignee: 1,
    'due-date': 1,
    'blockers-resolved': 3,
    'subtasks-done': 2,
  },
  // Checks that must pass regardless of the numeric score.
  required: ['blockers-resolved'],
  // Checks an admin disabled in the settings page.
  disabled: [],
};

function normalizeConfig(config = {}) {
  return {
    minScore: typeof config.minScore === 'number' ? config.minScore : DEFAULT_CONFIG.minScore,
    acLabel: config.acLabel || DEFAULT_CONFIG.acLabel,
    weights: { ...DEFAULT_CONFIG.weights, ...(config.weights || {}) },
    required: Array.isArray(config.required) ? config.required : DEFAULT_CONFIG.required,
    disabled: Array.isArray(config.disabled) ? config.disabled : DEFAULT_CONFIG.disabled,
  };
}

function evaluateIssue(issue, rawConfig) {
  const config = normalizeConfig(rawConfig);
  const results = [];
  let earned = 0;
  let possible = 0;

  for (const check of CHECKS) {
    if (config.disabled.includes(check.id)) continue;
    const weight = config.weights[check.id] ?? 1;
    const outcome = check.test(issue, config);
    possible += weight;
    if (outcome.pass) earned += weight;
    results.push({
      id: check.id,
      label: check.label,
      hint: check.hint,
      weight,
      required: config.required.includes(check.id),
      pass: outcome.pass,
      detail: outcome.detail,
    });
  }

  const score = possible === 0 ? 100 : Math.round((earned / possible) * 100);
  const missingRequired = results.filter((r) => r.required && !r.pass).map((r) => r.id);
  const ready = score >= config.minScore && missingRequired.length === 0;

  return {
    key: issue.key,
    score,
    ready,
    verdict: ready ? 'READY' : 'NOT READY',
    missingRequired,
    checks: results,
    missing: results.filter((r) => !r.pass).map((r) => r.id),
  };
}

function evaluateVersion(issues, rawConfig) {
  const config = normalizeConfig(rawConfig);
  const evaluated = issues.map((issue) => evaluateIssue(issue, config));
  const total = evaluated.length;
  const readyCount = evaluated.filter((e) => e.ready).length;
  const avgScore = total === 0 ? 0 : Math.round(evaluated.reduce((a, e) => a + e.score, 0) / total);

  const missingCounts = {};
  for (const e of evaluated) {
    for (const id of e.missing) missingCounts[id] = (missingCounts[id] || 0) + 1;
  }
  const topBlockers = Object.entries(missingCounts)
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    total,
    readyCount,
    notReadyCount: total - readyCount,
    avgScore,
    releaseReady: total > 0 && readyCount === total,
    topBlockers,
    issues: evaluated,
  };
}

module.exports = { DEFAULT_CONFIG, normalizeConfig, evaluateIssue, evaluateVersion };
