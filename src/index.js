'use strict';

// Forge entry point. This file is the only one that touches the Forge
// runtime (@forge/api, @forge/resolver); everything it wires together
// is plain, locally testable JavaScript.

const Resolver = require('@forge/resolver').default;
const api = require('@forge/api');
const { route } = require('@forge/api');

const { createResolvers } = require('./resolvers');
const { createConfigStore, createForgeStore } = require('./config-store');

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

async function searchIssues(jql) {
  const res = await api
    .asUser()
    .requestJira(route`/rest/api/3/search/jql?jql=${jql}&fields=${ISSUE_FIELDS}&maxResults=100`, {
      headers: { Accept: 'application/json' },
    });
  if (!res.ok) throw new Error(`Jira search failed: ${res.status}`);
  const body = await res.json();
  return body.issues || [];
}

const resolvers = createResolvers({
  fetchIssueByKey,
  searchIssues,
  configStore: createConfigStore(createForgeStore()),
  storyPointsField: STORY_POINTS_FIELD,
});

const resolver = new Resolver();
for (const [name, fn] of Object.entries(resolvers)) {
  resolver.define(name, fn);
}

exports.handler = resolver.getDefinitions();
