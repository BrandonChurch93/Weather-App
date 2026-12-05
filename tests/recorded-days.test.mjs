// The Bytes test of kit/spec/DATA.md, 10.12 Recorded days: every file of a recorded day has the
// byte count and the SHA-256 its manifest gives, the manifest says "recorded": true, no reply
// carries "authored": true, and the folder holds nothing the manifest does not list.
// Run: node --test tests/recorded-days.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'recorded');
const walk = (dir, out = []) => { for (const n of readdirSync(dir)) { const p = join(dir, n); statSync(p).isDirectory() ? walk(p, out) : out.push(p); } return out; };
const days = existsSync(ROOT) ? readdirSync(ROOT).filter((n) => statSync(join(ROOT, n)).isDirectory()) : [];

test('at least one recorded day exists', () => { assert.ok(days.length >= 1); });

for (const id of days) {
  test(`recorded day ${id}: bytes, hashes and the list file`, () => {
    assert.match(id, /^\d{8}T\d{4}Z$/);
    const dir = join(ROOT, id);
    const m = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
    assert.equal(m.recorded, true);
    assert.equal(m.authored, undefined);
    assert.equal(m.id, id);
    assert.equal(m.instant.replace(/[-:]/g, '').slice(0, 13) + 'Z', id);
    assert.ok(Array.isArray(m.places) && m.places.length >= 1);
    for (const f of m.files) {
      const body = readFileSync(join(dir, f.path));
      assert.equal(body.length, f.bytes, f.path);
      assert.equal(createHash('sha256').update(body).digest('hex'), f.sha256, f.path);
      assert.match(f.address, /^https:\/\//, f.path);
      assert.ok(f.date && !Number.isNaN(Date.parse(f.date)), `${f.path} has the reply's date header`);
      assert.ok(Date.parse(f.date) <= Date.parse(m.instant), `${f.path} is not later than the instant`);
      // The map files of the data repo are pictures; every other file is a JSON reply.
      if (!f.path.endsWith('.png')) assert.equal(JSON.parse(body.toString('utf8')).authored, undefined, f.path);
    }
    const onDisk = walk(dir).map((p) => relative(dir, p)).filter((p) => p !== 'manifest.json').sort();
    assert.deepEqual(onDisk, m.files.map((f) => f.path).sort());
  });
}
