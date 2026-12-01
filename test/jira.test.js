'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { adfToText, normalizeIssue } = require('../src/jira');

test('adfToText flattens nested ADF', () => {
  const adf = {
    type: 'doc',
    content: [
      { type: 'paragraph', content: [{ type: 'text', text: 'Hello' }, { type: 'text', text: 'world' }] },
      { type: 'paragraph', content: [{ type: 'text', text: 'Acceptance criteria: it works' }] },
    ],
  };
  const text = adfToText(adf);
  assert.ok(text.includes('Hello'));
  assert.ok(text.includes('Acceptance criteria'));
});

test('normalizeIssue maps a raw Jira payload', () => {
  const raw = {
    key: 'ENG-7',
    fields: {
      summary: 'Ship the new onboarding flow',
      description: {
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text: 'A long enough description of the onboarding work to pass.' }] }],
      },
      labels: ['acceptance-criteria'],
      assignee: { displayName: 'Grace' },
      duedate: '2026-12-24',
      customfield_10016: 8,
      subtasks: [
        { fields: { status: { statusCategory: { key: 'done' } } } },
        { fields: { status: { statusCategory: { key: 'new' } } } },
      ],
      issuelinks: [
        { type: { name: 'Blocks' }, inwardIssue: { key: 'ENG-3', fields: { status: { statusCategory: { key: 'done' } } } } },
        { type: { name: 'Blocks' }, inwardIssue: { key: 'ENG-4', fields: { status: { statusCategory: { key: 'indeterminate' } } } } },
        { type: { name: 'Relates' }, inwardIssue: { key: 'ENG-5', fields: { status: {} } } },
      ],
    },
  };
  const n = normalizeIssue(raw);
  assert.equal(n.key, 'ENG-7');
  assert.equal(n.assignee, 'Grace');
  assert.equal(n.storyPoints, 8);
  assert.equal(n.dueDate, '2026-12-24');
  assert.deepEqual(n.subtasks, { total: 2, done: 1 });
  assert.deepEqual(n.blockers, [
    { key: 'ENG-3', resolved: true },
    { key: 'ENG-4', resolved: false },
  ]);
  assert.ok(n.description.includes('onboarding'));
});
