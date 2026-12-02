'use strict';

const { evaluateIssue, evaluateVersion, normalizeConfig } = require('./domain/readiness');
const { snapshotOf, appendSnapshot, forecast } = require('./domain/trend');
const { createTrendStore } = require('./trend-store');
const { normalizeIssue } = require('./jira');

// Resolver factory with injected dependencies (Jira fetcher + config
// store + trend store). src/index.js wires the real Forge
// implementations; tests wire fakes. Every resolver returns plain JSON
// for the Custom UI. buildReadinessAnswer and snapshotTrackedVersions
// are not UI resolvers: they back the Rovo action and the daily
// scheduled trigger respectively.

function createResolvers({
  fetchIssueByKey,
  searchIssues,
  searchIssuesAsApp,
  configStore,
  trendStore,
  storyPointsField,
  now,
}) {
  const trends = trendStore || createTrendStore();
  const clock = now || (() => new Date());

  async function currentConfig() {
    const saved = await configStore.loadConfig();
    return normalizeConfig({
      ...saved,
      // A SHIPSHAPE_MIN_SCORE env var (forge variables) wins over the
      // admin page value, so ops can pin a floor per environment.
      ...(process.env.SHIPSHAPE_MIN_SCORE
        ? { minScore: Number(process.env.SHIPSHAPE_MIN_SCORE) }
        : {}),
    });
  }

  async function evaluateVersionByName(versionName, search) {
    const jql = `fixVersion = "${versionName.replace(/"/g, '')}" ORDER BY key ASC`;
    const rawIssues = await search(jql);
    const config = await currentConfig();
    const normalized = rawIssues.map((raw) => normalizeIssue(raw, { storyPointsField }));
    return evaluateVersion(normalized, config);
  }

  // Record today's snapshot for a version and return its trend view.
  // Trend bookkeeping must never break the board: on any storage
  // failure the caller gets an empty trend instead of an error.
  async function recordSnapshot(versionName, report) {
    try {
      const date = clock().toISOString().slice(0, 10);
      const history = appendSnapshot(
        await trends.loadHistory(versionName),
        snapshotOf(report, date),
      );
      await trends.saveHistory(versionName, history);
      await trends.registerVersion(versionName);
      return { points: history, forecast: forecast(history) };
    } catch (err) {
      return { points: [], forecast: { status: 'no-data', points: 0 } };
    }
  }

  async function trendView(versionName) {
    const history = await trends.loadHistory(versionName).catch(() => []);
    return { points: history, forecast: forecast(history) };
  }

  return {
    // Issue panel: readiness for the issue in context.
    async getReadiness({ payload, context }) {
      const issueKey = (payload && payload.issueKey) || (context && context.extension && context.extension.issue && context.extension.issue.key);
      if (!issueKey) throw new Error('getReadiness: no issue key in payload or context');
      const raw = await fetchIssueByKey(issueKey);
      const config = await currentConfig();
      return evaluateIssue(normalizeIssue(raw, { storyPointsField }), config);
    },

    // Project page: rollup over the issues of one fix version.
    // Each view also records the day's trend snapshot.
    async getVersionReport({ payload }) {
      const versionName = payload && payload.versionName;
      if (!versionName) throw new Error('getVersionReport: versionName is required');
      const report = await evaluateVersionByName(versionName, searchIssues);
      const trend = await recordSnapshot(versionName, report);
      return { versionName, ...report, trend };
    },

    // Admin page: read current configuration.
    async getConfig() {
      return currentConfig();
    },

    // Admin page: persist configuration (validated by normalizeConfig).
    async saveConfig({ payload }) {
      const next = normalizeConfig(payload || {});
      await configStore.saveConfig(next);
      return next;
    },

    // Rovo action backend: a compact, narration-ready answer about one
    // fix version. Read-only; records no snapshot (a chat question must
    // not pollute the trend).
    async buildReadinessAnswer(versionName) {
      if (!versionName) throw new Error('buildReadinessAnswer: versionName is required');
      const report = await evaluateVersionByName(versionName, searchIssues);
      const trend = await trendView(versionName);
      return {
        versionName,
        releaseReady: report.releaseReady,
        verdict: report.releaseReady ? 'READY TO SHIP' : 'NOT READY',
        total: report.total,
        readyCount: report.readyCount,
        notReadyCount: report.notReadyCount,
        avgScore: report.avgScore,
        topBlockers: report.topBlockers,
        blockers: report.issues
          .filter((i) => !i.ready)
          .map((i) => ({ key: i.key, score: i.score, missing: i.missing })),
        forecast: trend.forecast,
      };
    },

    // Daily scheduled trigger: snapshot every version ShipShape has
    // seen, using app-context Jira access (no user is present).
    async snapshotTrackedVersions() {
      const search = searchIssuesAsApp || searchIssues;
      const registry = await trends.loadRegistry();
      let done = 0;
      for (const versionName of registry) {
        const report = await evaluateVersionByName(versionName, search);
        await recordSnapshot(versionName, report);
        done += 1;
      }
      return done;
    },
  };
}

module.exports = { createResolvers };
