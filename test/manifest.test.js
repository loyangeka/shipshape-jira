'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const manifest = fs.readFileSync(path.join(root, 'manifest.yml'), 'utf8');

test('manifest declares the three UI modules and the resolver function', () => {
  for (const needle of ['jira:issuePanel', 'jira:projectPage', 'jira:adminPage', 'function:', 'handler: index.handler']) {
    assert.ok(manifest.includes(needle), `manifest missing ${needle}`);
  }
});

test('every resource path in the manifest exists with an index.html', () => {
  const paths = [...manifest.matchAll(/path:\s*(static\/[\w-]+)/g)].map((m) => m[1]);
  assert.ok(paths.length >= 3);
  for (const p of paths) {
    assert.ok(fs.existsSync(path.join(root, p, 'index.html')), `${p}/index.html missing`);
    assert.ok(fs.existsSync(path.join(root, p, 'app.js')), `${p}/app.js missing`);
  }
});

test('manifest requests only the scopes the code uses', () => {
  assert.ok(manifest.includes('read:jira-work'));
  assert.ok(manifest.includes('storage:app'));
  assert.ok(!manifest.includes('write:jira-work'), 'prototype must stay read-only against Jira');
});

test('resolver entry point exists and exports a handler', () => {
  const index = fs.readFileSync(path.join(root, 'src', 'index.js'), 'utf8');
  assert.ok(index.includes('exports.handler'));
});
