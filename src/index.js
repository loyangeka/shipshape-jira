'use strict';

// Forge entry point. This file is the only one that touches the Forge
// runtime (@forge/api, @forge/resolver); everything it wires together
// is plain, locally testable JavaScript.

const Resolver = require('@forge/resolver').default;
const api = require('@forge/api');
const { route } = require('@forge/api');

const { createResolvers } = require('./resolvers');
const { createConfigStore, createForgeStore } = require('./config-store');
const { createTrendStore } = require('./trend-store');

const STORY_POINTS_FIELD = process.env.SHIPSHAPE_STORY_POINTS_FIELD || 'customfield_10016';
const ISSUE_FIELDS =
  'summary,description,labels,assignee,duedate,subtasks,issuelinks,' + STORY_POINTS_FIELD;

async function fetchIssueByKey(issueKey) {
  const res = await api
    .asUser()
    .requestJira(route`/rest/api/3/issue/${issueKey}?fields=${ISSUE_FIELDS}`, {
      headers: { Accept: 'application/json' },
    });
  if (!res.ok) throw new Error(`Jira issue fetch failed: ${res.status} for ${issueKey}`);
  return res.json();
}

async function searchWith(client, jql) {
  const res = await client.requestJira(
    route`/rest/api/3/search/jql?jql=${jql}&fields=${ISSUE_FIELDS}&maxResults=100`,
    { headers: { Accept: 'application/json' } },
  );
  if (!res.ok) throw new Error(`Jira search failed: ${res.status}`);
  const body = await res.json();
  return body.issues || [];
}

async function searchIssues(jql) {
  return searchWith(api.asUser(), jql);
}

// Scheduled triggers run without a user; the app itself reads Jira.
async function searchIssuesAsApp(jql) {
  return searchWith(api.asApp(), jql);
}

const backend = createForgeStore();
const resolvers = createResolvers({
  fetchIssueByKey,
  searchIssues,
  searchIssuesAsApp,
  configStore: createConfigStore(backend),
  trendStore: createTrendStore(backend),
  storyPointsField: STORY_POINTS_FIELD,
});

const resolver = new Resolver();
for (const name of ['getReadiness', 'getVersionReport', 'getConfig', 'saveConfig']) {
  resolver.define(name, resolvers[name]);
}

exports.handler = resolver.getDefinitions();

// Rovo action (manifest: action/release-readiness). The payload carries
// the action inputs; the return value is what the agent narrates.
exports.rovoReadiness = async (payload) => {
  return resolvers.buildReadinessAnswer(payload && payload.versionName);
};

// Daily scheduled trigger (manifest: scheduledTrigger/daily-snapshot).
exports.snapshotAll = async () => {
  const done = await resolvers.snapshotTrackedVersions();
  console.log(`ShipShape daily snapshot: ${done} version(s) recorded`);
};
