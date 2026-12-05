// npm run showcase must pass on the sets in data/showcase/, and must print one line per check.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = spawnSync(process.execPath, [join(ROOT, 'tools', 'showcase.mjs')], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
const lines = run.stdout.trim().split('\n');

test('npm run showcase ends with no failed check', () => {
  const failures = lines.filter((line) => line.startsWith('FAIL'));
  assert.equal(run.status, 0, failures.slice(0, 10).join('\n'));
  assert.deepEqual(failures, []);
});

test('npm run showcase checks the day and each of the 25 kinds', () => {
  const sets = new Set(lines.filter((line) => line.startsWith('ok  ')).map((line) => line.slice(5).split(':')[0]));
  assert.ok(sets.has('day'));
  assert.equal([...sets].filter((name) => name.startsWith('kinds/')).length, 25);
  assert.match(lines[lines.length - 1], /^\d+ checks, 0 failed$/);
});
