'use strict';

const { evaluateIssue, evaluateVersion, normalizeConfig } = require('./domain/readiness');
const { normalizeIssue } = require('./jira');

// Resolver factory with injected dependencies (Jira fetcher + config
// store). src/index.js wires the real Forge implementations; tests
// wire fakes. Every resolver returns plain JSON for the Custom UI.

function createResolvers({ fetchIssueByKey, searchIssues, configStore, storyPointsField }) {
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
    async getVersionReport({ payload }) {
      const versionName = payload && payload.versionName;
      if (!versionName) throw new Error('getVersionReport: versionName is required');
      const jql = `fixVersion = "${versionName.replace(/"/g, '')}" ORDER BY key ASC`;
      const rawIssues = await searchIssues(jql);
      const config = await currentConfig();
      const normalized = rawIssues.map((raw) => normalizeIssue(raw, { storyPointsField }));
      return { versionName, ...evaluateVersion(normalized, config) };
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
  };
}

module.exports = { createResolvers };
