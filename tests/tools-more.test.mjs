// The lesser tools (npm run seq, keep, probe): what they refuse and what they
// write. No browser is opened here and nothing is called.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, readJson, sha256 } from '../tools/lib/facts.mjs';

const config = readJson('config/showcase.json');
const run = (command, args) => spawnSync(command, args, { cwd: ROOT, encoding: 'utf8' });

test('probe: prints the probe page of the host and opens nothing', () => {
  const out = run('node', ['tools/probe.mjs']);
  assert.equal(out.status, 0);
  const first = out.stdout.split('\n')[0];
  const host = config.host.public ?? config.host.whileBuilding;
  assert.ok(first.startsWith(host.split('#')[0].split('?')[0]));
  assert.equal(new URL(first).searchParams.get('mode'), 'probe');
  const given = run('node', ['tools/probe.mjs', '--host', 'https://example.test/app/']);
  assert.equal(given.stdout.split('\n')[0], 'https://example.test/app/?mode=probe');
});

test('seq: a run without a name, or one that writes mode itself, is refused before a browser opens', () => {
  assert.equal(run('node', ['tools/seq.mjs', '--from', '0', '--to', '3']).status, 2);
  assert.equal(run('node', ['tools/seq.mjs', '--name', 'a/b', '--from', '0', '--to', '3']).status, 2);
  assert.equal(run('node', ['tools/seq.mjs', '--name', 'x', '--from', '4', '--to', '3']).status, 2);
  assert.notEqual(run('node', ['tools/seq.mjs', '--name', 'x', '--from', '0', '--to', '3', '--query', 'mode=live']).status, 0);
});

test('keep: a look is a small JPEG, the same bytes twice, and no folder of the work is written', () => {
  const temp = mkdtempSync(join(tmpdir(), 'keep-'));
  const to = `out/trial-keep-${process.pid}`;
  try {
    const picture = join(temp, 'frame.png');
    execFileSync('python3', ['-c', `
import numpy as np
from PIL import Image
y, x = np.mgrid[0:1584, 0:2816]
rng = np.random.default_rng(7)
im = np.stack([(x * 255 // 2816), (y * 255 // 1584), rng.integers(0, 255, x.shape)], axis=-1).astype('uint8')
Image.fromarray(im).save(${JSON.stringify(picture)})
`]);
    const first = run('python3', ['tools/keep.py', '--to', to, picture, '--as', 'look']);
    assert.equal(first.status, 0, first.stderr);
    const kept = join(ROOT, to, 'look.jpg');
    assert.ok(statSync(kept).size <= 400_000);
    const size = execFileSync('python3', ['-c', `from PIL import Image; im = Image.open(${JSON.stringify(kept)}); print(max(im.size), len(im.info.get('exif', b'')))`], { encoding: 'utf8' }).trim();
    assert.equal(size, '1200 0');
    const before = sha256(readFileSync(kept));
    assert.equal(run('python3', ['tools/keep.py', '--to', to, picture, '--as', 'look']).status, 0);
    assert.equal(sha256(readFileSync(kept)), before);
    assert.equal(run('python3', ['tools/keep.py', '--to', to, picture, '--as', 'second', '--most', '1']).status, 1);
    for (const never of ['references/approved', 'src/kept', 'kit', '../elsewhere', 'out/work/kept']) {
      assert.equal(run('python3', ['tools/keep.py', '--to', never, picture]).status, 1, never);
    }
    assert.ok(!existsSync(join(ROOT, 'src', 'kept')));
  } finally {
    rmSync(join(ROOT, to), { recursive: true, force: true });
    rmSync(temp, { recursive: true, force: true });
  }
});

test('hostcheck: an approved picture holds a maker\'s record, a picture encoded again holds none', async () => {
  const { recordsIn } = await import('../tools/lib/makers.mjs');
  const approved = join(ROOT, 'references', 'approved', 'film', 'Weather App - Desk Scene - 2816x1584.png');
  const finds = recordsIn(readFileSync(approved), 'approved.png');
  assert.ok(finds.some((line) => line.includes('caBX')), finds.join('; '));
  assert.ok(finds.some((line) => line.includes('c2pa')));
  const temp = mkdtempSync(join(tmpdir(), 'makers-'));
  try {
    const again = join(temp, 'again.png');
    execFileSync('python3', ['-c', `from PIL import Image; Image.open(${JSON.stringify(approved)}).convert('RGB').resize((64, 36)).save(${JSON.stringify(again)})`]);
    assert.deepEqual(recordsIn(readFileSync(again), 'again.png'), []);
    assert.deepEqual(recordsIn(Buffer.from('P\0e\0r\0p\0l\0e\0x\0i\0t\0y\0'), 'a.bin').length, 1);
    assert.deepEqual(recordsIn(Buffer.from('plain text'), 'a.png').length, 1);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('measure: the names on a sheet\'s Test rows, and where each one\'s test is', async () => {
  const { namesOnSheet, testsOnSheet, fileOf } = await import('../tools/measure.mjs');
  const sheet = ['### 4.1 The glass', '| Row | Value | Source |', '| --- | --- | --- |', '| Tests | `glass-bend`, `glass-not-white` (over one `turn`, 2 px); `caustic` | `kit/03-METHOD.md`, 1. Glass |',
    '| Test | `rigid-glass`: the same within 0.5% in `capture` | `kit/spec/MOTION.md` |', '### 4.3 The rain', '| Test | On iPhone 1 in `capture` no mark is under 1 CSS px | `kit/spec/MOTION.md`, 12.5 |', '| Method | `not-a-test` | x |'].join('\n');
  assert.deepEqual(namesOnSheet(sheet), ['glass-bend', 'glass-not-white', 'caustic', 'rigid-glass']);
  const read = testsOnSheet(sheet);
  assert.deepEqual(read.names[2], { name: 'caustic', under: '4.1 The glass', source: 'kit/03-METHOD.md, 1. Glass' });
  assert.deepEqual(read.inWords.map((one) => one.under), ['4.3 The rain']);
  const files = new Map([['glass-bend.test.ts', 'test("glass-not-white", () => {}); // in capture'], ['camera-rigid-glass.test.ts', ''], ['other.test.mjs', '']]);
  assert.equal(fileOf('glass-bend', files).file, 'glass-bend');
  assert.equal(fileOf('rigid-glass', files).file, 'camera-rigid-glass');
  assert.equal(fileOf('glass-not-white', files).file, 'glass-bend');
  assert.equal(fileOf('caustic', files), null);
  assert.equal(fileOf('capture', files), null);
});

test('hostcheck: a chunk that imports nothing and runs nothing is data, anything else is program', async () => {
  const { isData } = await import('../tools/lib/chunks.mjs');
  assert.equal(isData('var e={schema:1,list:JSON.parse(`[1,2,3]`),names:`a,b`.split(`,`),on:!0,low:-1};export{e as default};'), true);
  assert.equal(isData('var e=new URL(`cloud-BhVhrZCD.png`,import.meta.url).href;export{e as default};'), true);
  assert.equal(isData('import{a}from"./index.js";var e={a};export{e as default};'), false);
  assert.equal(isData('var e={draw:()=>1};export{e as default};'), false);
  assert.equal(isData('var e=fetch(`https://example.test`);export{e as default};'), false);
  assert.equal(isData('var e=new Worker(`w.js`);export{e as default};'), false);
  assert.equal(isData('var e={a:`${globalThis.x}`};export{e as default};'), false);
  assert.equal(isData('this is not a program {'), false);
});

test('gate: the script run behind the lock writes the instant the lock was had and ends with the script\'s exit code', () => {
  const dir = mkdtempSync(join(tmpdir(), 'held-'));
  const stamp = join(dir, 'stamp.txt');
  const before = Date.now();
  const ok = run('node', ['tools/lib/held.mjs', stamp, '-e', 'console.log("ran")']);
  assert.equal(ok.status, 0);
  assert.equal(ok.stdout.trim(), 'ran');
  const at = Number(readFileSync(stamp, 'utf8'));
  assert.ok(at >= before && at <= Date.now());
  assert.equal(run('node', ['tools/lib/held.mjs', stamp, '-e', 'process.exit(7)']).status, 7);
  assert.equal(run('node', ['tools/lib/held.mjs', stamp]).status, 2);
  rmSync(dir, { recursive: true, force: true });
});

test('gate: every phase ends by the lines it printed, and no line of the file reads a name that is not in reach', () => {
  const text = readFileSync(join(ROOT, 'tools', 'gate.mjs'), 'utf8');
  assert.equal(text.trim().split('\n').slice(-1)[0], "process.exit(lines.some((line) => line.state === 'FAIL') ? 1 : 0);");
  const asked = run('node', ['tools/gate.mjs', '--phase', '9']);
  assert.equal(asked.status, 2);
});
