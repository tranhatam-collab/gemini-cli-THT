#!/usr/bin/env node
/**
 * LICH30 soft machine gate for gemini-cli-THT.
 * No secrets, no deploy, no live API. Static + bind assertions only.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '../..');
const failures = [];

function fail(msg) {
  failures.push(msg);
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (
      name === 'node_modules' ||
      name === '.git' ||
      name === 'dist' ||
      name === 'bundle' ||
      name === 'coverage'
    ) {
      continue;
    }
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

// M1: a2a-server must bind localhost only
const a2aApp = join(root, 'packages/a2a-server/src/http/app.ts');
if (!existsSync(a2aApp)) {
  fail('M1 missing packages/a2a-server/src/http/app.ts');
} else {
  const src = readFileSync(a2aApp, 'utf8');
  if (!src.includes(".listen(port, 'localhost'")) {
    fail("M1 a2a-server listen must use host 'localhost'");
  }
  if (/listen\([^)]*0\.0\.0\.0/.test(src)) {
    fail('M1 a2a-server must not listen on 0.0.0.0');
  }
}

// M2: no world-bind listen patterns in package sources
const listenHits = [];
for (const file of walk(join(root, 'packages'))) {
  if (!/\.(ts|js|mjs|cjs)$/.test(file)) continue;
  if (file.includes('.test.') || file.includes('.spec.')) continue;
  const text = readFileSync(file, 'utf8');
  if (/listen\([^;]*0\.0\.0\.0/.test(text) || /host:\s*['"]0\.0\.0\.0['"]/.test(text)) {
    listenHits.push(relative(root, file));
  }
}
if (listenHits.length) {
  fail(`M2 world-bind listen in: ${listenHits.join(', ')}`);
}

// M3: no committed private key / .env secrets
const secretHits = [];
const secretRe =
  /-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----|AIza[0-9A-Za-z_-]{35}|sk-[a-zA-Z0-9]{32,}/;
for (const file of walk(root)) {
  const rel = relative(root, file);
  if (rel.startsWith('scripts/tht/')) continue;
  // Test/fixture files intentionally use dummy keys for sanitization coverage.
  if (/\.(test|spec)\.[cm]?[jt]sx?$/.test(file)) continue;
  if (rel.includes('__fixtures__') || rel.includes('/fixtures/')) continue;
  if (!/\.(ts|js|mjs|cjs|json|yml|yaml|env|pem|key|txt)$/.test(file)) continue;
  if (rel === 'package-lock.json') continue;
  const text = readFileSync(file, 'utf8');
  if (secretRe.test(text)) secretHits.push(rel);
}
if (existsSync(join(root, '.env'))) fail('M3 .env present in workspace (must not commit/use here)');
if (secretHits.length) fail(`M3 secret-like material: ${secretHits.join(', ')}`);

// M4: default a2a URL stays loopback
const cardUrlOk =
  existsSync(a2aApp) &&
  readFileSync(a2aApp, 'utf8').includes("url: 'http://localhost:41242/'");
if (!cardUrlOk) fail('M4 agent card default URL must be http://localhost:41242/');

if (failures.length) {
  console.error('LICH30 gate:machine FAIL');
  for (const f of failures) console.error(` - ${f}`);
  process.exit(1);
}

console.log('LICH30 gate:machine PASS');
console.log('M1 a2a listen=localhost');
console.log('M2 no 0.0.0.0 binds in packages');
console.log('M3 no committed secrets / no .env');
console.log('M4 agent card loopback :41242');
console.log('NOTE: live E2E needs GEMINI_API_KEY — BLOCKED (no secrets this run)');
process.exit(0);
