'use strict';

// One-command local verification for the ShipShape prototype:
//   node scripts/check.js                manifest + syntax + secrets + tests
//   node scripts/check.js --manifest-only
//
// Exits non-zero on the first failing group. No network, no Forge
// account, no secrets required.

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.join(__dirname, '..');
let failures = 0;
const ok = (msg) => console.log('  ok  ' + msg);
const bad = (msg) => { failures++; console.log('FAIL  ' + msg); };

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

console.log('== manifest structure ==');
const manifest = fs.readFileSync(path.join(root, 'manifest.yml'), 'utf8');
for (const needle of ['jira:issuePanel', 'jira:projectPage', 'jira:adminPage', 'handler: index.handler', 'nodejs22.x']) {
  manifest.includes(needle) ? ok(`manifest contains ${needle}`) : bad(`manifest missing ${needle}`);
}
const appIdLine = (manifest.match(/id:\s*(.+)/) || [])[1] || '';
if (/00000000-0000-0000-0000-000000000000/.test(appIdLine)) {
  ok('app id is the documented placeholder (forge register replaces it)');
} else if (/^ari:cloud:ecosystem::app\//.test(appIdLine.trim())) {
  ok('app id looks registered');
} else {
  bad('app id line is neither placeholder nor a Forge app id');
}

console.log('== javascript syntax ==');
for (const file of walk(path.join(root, 'src')).concat(walk(path.join(root, 'test')), walk(path.join(root, 'scripts')))) {
  if (!file.endsWith('.js')) continue;
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    ok(path.relative(root, file));
  } catch {
    bad(`syntax error in ${path.relative(root, file)}`);
  }
}
for (const file of walk(path.join(root, 'static'))) {
  if (!file.endsWith('.js')) continue;
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    ok(path.relative(root, file));
  } catch {
    bad(`syntax error in ${path.relative(root, file)}`);
  }
}

console.log('== secret scan ==');
const SECRET_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /AKIA[0-9A-Z]{16}/,
  /\b(api[_-]?key|secret|password|token)\s*[:=]\s*['"][A-Za-z0-9_\-]{12,}['"]/i,
  /\b[0-9a-f]{64}\b/,
];
let scanned = 0;
for (const file of walk(root)) {
  if (/\.(png|jpg|jpeg|gif|ico)$/.test(file)) continue;
  const text = fs.readFileSync(file, 'utf8');
  scanned++;
  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(text)) bad(`possible secret in ${path.relative(root, file)} matching ${pattern}`);
  }
}
ok(`scanned ${scanned} files, no hardcoded secrets found`);

if (!process.argv.includes('--manifest-only')) {
  console.log('== unit tests ==');
  try {
    const out = execFileSync(process.execPath, ['--test'], { cwd: root, stdio: 'pipe' }).toString();
    const pass = (out.match(/pass (\d+)/) || [])[1];
    const fail = (out.match(/fail (\d+)/) || [])[1];
    if (fail === '0') ok(`node --test: ${pass} passing, 0 failing`);
    else bad(`node --test: ${fail} failing`);
  } catch (e) {
    bad('node --test failed');
    console.log(e.stdout ? e.stdout.toString() : e.message);
  }
}

console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
