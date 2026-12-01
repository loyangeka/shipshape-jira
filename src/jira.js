'use strict';

// Maps raw Jira REST API issue payloads into the normalized shape the
// readiness engine consumes. Pure functions — no network here; the
// resolver layer fetches and passes payloads in.

// Atlassian Document Format (ADF) -> plain text, good enough for the
// length and keyword checks the engine performs.
function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(adfToText).join(' ');
  let out = '';
  if (node.type === 'text') out += node.text || '';
  if (Array.isArray(node.content)) out += ' ' + node.content.map(adfToText).join(' ');
  return out;
}

function normalizeIssue(raw, options = {}) {
  const storyPointsField = options.storyPointsField || 'customfield_10016';
  const fields = raw.fields || {};

  const description =
    typeof fields.description === 'string'
      ? fields.description
      : adfToText(fields.description).replace(/\s+/g, ' ').trim() || null;

  const subtasks = Array.isArray(fields.subtasks) ? fields.subtasks : [];
  const subtasksDone = subtasks.filter(
    (s) => (s.fields && s.fields.status && s.fields.status.statusCategory || {}).key === 'done'
  ).length;

  const blockers = [];
  for (const link of fields.issuelinks || []) {
    if (link.type && link.type.name === 'Blocks' && link.inwardIssue) {
      const cat = (link.inwardIssue.fields && link.inwardIssue.fields.status || {}).statusCategory || {};
      blockers.push({ key: link.inwardIssue.key, resolved: cat.key === 'done' });
    }
  }

  return {
    key: raw.key,
    summary: fields.summary || '',
    description,
    labels: fields.labels || [],
    assignee: fields.assignee ? fields.assignee.displayName : null,
    storyPoints: typeof fields[storyPointsField] === 'number' ? fields[storyPointsField] : null,
    dueDate: fields.duedate || null,
    subtasks: { total: subtasks.length, done: subtasksDone },
    blockers,
  };
}

module.exports = { adfToText, normalizeIssue };
