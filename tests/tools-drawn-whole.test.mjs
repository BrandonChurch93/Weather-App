// A STILL WITH NO WORLD MUST FAIL (tools/lib/drawn-whole.mjs; the lead's order of Dec 8, 2026, 4:46 PM MT, after two
// launches that day drew no world, threw nothing, gave the hash of no bytes and ended 0).
// 1. The rule itself, on the page's own words.
// 2. `npm run still` on a built page that is a fixture (a folder served as dist/ is, WEATHER_DIST): a page whose canvas
//    gives no bytes, and one whose world drew nothing, each end the run non-zero with the still's file named and the
//    record saying so; a page that drew ends 0.
// 3. The batch drawer of `npm run unit` and `npm run seq` (tools/lib/draw.mjs): the same page ends the run non-zero,
//    names the still, and leaves no record, so the frame is owed again and never kept.
// 4. A tool that READS a still (npm run week-wall) refuses one whose record says it was not drawn.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from '../tools/lib/facts.mjs';
import { NO_BYTES, mustBeDrawn, notDrawn, recordNotDrawn } from '../tools/lib/drawn-whole.mjs';

const GOOD = 'ab'.repeat(32);
const DREW = { view: 'world', last: { calls: 41, triangles: 900, objects: 12 } };

test('the rule: no bytes, no word of the world, no frame and no draw call are each named; a frame that drew is not', () => {
  assert.equal(NO_BYTES, 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  assert.equal(notDrawn({ world: DREW }, GOOD), null);
  assert.match(notDrawn({ world: DREW }, NO_BYTES), /^the canvas gave no bytes \(pixelHash e3b0c44298fc1c14, the hash of nothing\)/);
  assert.match(notDrawn({ world: DREW }, ''), /^the canvas gave no bytes/);
  assert.match(notDrawn({ world: DREW }, undefined), /^the canvas gave no bytes/);
  assert.match(notDrawn({}, GOOD), /^the page says nothing of its world/);
  assert.match(notDrawn({ world: { view: 'world', last: null } }, GOOD), /^the world drew nothing: it has drawn no frame/);
  assert.match(notDrawn({ world: { view: 'world', last: { calls: 0 } } }, GOOD), /^the world drew nothing: 0 draw calls/);
  assert.match(notDrawn({ world: { view: 'world', last: {} } }, GOOD), /^the world drew nothing: null draw calls/);
  // The view that has no world by its own word is let be, but not when its canvas gave no bytes.
  const flat = { world: { view: 'interface', built: false, drawn: false } };
  assert.equal(notDrawn(flat, GOOD), null);
  assert.match(notDrawn(flat, NO_BYTES), /^the canvas gave no bytes/);
  assert.throws(() => mustBeDrawn('out/work/stills/a.png', { world: DREW }, NO_BYTES), /^Error: NOT DRAWN: out\/work\/stills\/a\.png: the canvas gave no bytes/);
  assert.doesNotThrow(() => mustBeDrawn('out/work/stills/a.png', { world: DREW }, GOOD));
  assert.equal(recordNotDrawn({ pixelSha256: GOOD }), null);
  assert.match(recordNotDrawn({ pixelSha256: NO_BYTES }), /hash of no bytes/);
  assert.equal(recordNotDrawn({ pixelSha256: GOOD, notDrawn: 'the world drew nothing: 0 draw calls' }), 'the world drew nothing: 0 draw calls');
});

// The fixtures: a built page whose `window.drawn` answers as a capture's does, with the hash and the world's word given.
const folder = mkdtempSync(join(tmpdir(), 'drawn-whole-'));
const scratch = join(folder, 'scratch');
mkdirSync(scratch);
const stills = join(ROOT, 'out', 'work', 'stills');
const names = [];
after(() => {
  rmSync(folder, { recursive: true, force: true });
  for (const name of names) for (const end of ['.png', '.json']) rmSync(join(stills, `${name}${end}`), { force: true });
});
const INDEX = '<!doctype html><meta charset="utf-8"><title>a page</title><script type="module" src="./assets/app.js"></script>';
const appJs = (hash, world) => `window.drawn = { ready: Promise.resolve(), frame: async () => {}, pixelHash: () => '${hash}', info: () => ({ name: 'fixture', hashes: { code: '${'c0'.repeat(32)}', config: '${'d0'.repeat(32)}' }, versions: {}, format: { pixelWidth: 64, pixelHeight: 64 }, tier: 'final', samples: 1, mode: 'capture', dataMode: 'showcase', kind: 'clear', place: 'x', frame: 0, worldTime: '', motionTime: 0, standIns: 0, standInNames: []${world === undefined ? '' : `, world: ${JSON.stringify(world)}`} }) };\n`;
function dist(name, hash, world) {
  const top = join(folder, name, 'dist');
  mkdirSync(join(top, 'assets'), { recursive: true });
  writeFileSync(join(top, 'index.html'), INDEX);
  writeFileSync(join(top, 'assets', 'app.js'), appJs(hash, world));
  return top;
}
const still = (name, from) => {
  names.push(name);
  const done = spawnSync(process.execPath, [join(ROOT, 'tools', 'still.mjs'), '--size', '64x64', '--out', name], { cwd: ROOT, encoding: 'utf8', timeout: 120000, env: { ...process.env, WEATHER_DIST: from, TMPDIR: scratch } });
  const record = join(stills, `${name}.json`);
  return { status: done.status, out: done.stdout, err: done.stderr, record: existsSync(record) ? JSON.parse(readFileSync(record, 'utf8')) : null };
};
const id = `drawn-whole-test-${process.pid}`;

test('npm run still: a page that drew ends 0 and its record carries no fault', () => {
  const done = still(`${id}-whole`, dist('whole', GOOD, DREW));
  assert.equal(done.status, 0, done.err + done.out);
  assert.equal(done.record.pixelSha256, GOOD);
  assert.equal('notDrawn' in done.record, false);
});

test('npm run still: a canvas that gave no bytes ends the run non-zero, names the still, and the record says so', () => {
  const done = still(`${id}-nobytes`, dist('nobytes', NO_BYTES, DREW));
  assert.notEqual(done.status, 0, `ended ${done.status}: ${done.out}`);
  assert.match(done.err, new RegExp(`NOT DRAWN: .*${id}-nobytes\\.png: the canvas gave no bytes \\(pixelHash e3b0c44298fc1c14, the hash of nothing\\)`));
  assert.doesNotMatch(done.out, /pixels e3b0c44298fc1c14/, 'the line of a good still is not printed');
  assert.match(done.record.notDrawn, /^the canvas gave no bytes/);
});

test('npm run still: a world that drew nothing ends the run non-zero and names the still, though the canvas has bytes and the page threw nothing', () => {
  const done = still(`${id}-noworld`, dist('noworld', GOOD, { view: 'world', last: null }));
  assert.notEqual(done.status, 0, `ended ${done.status}: ${done.out}`);
  assert.match(done.err, new RegExp(`NOT DRAWN: .*${id}-noworld\\.png: the world drew nothing: it has drawn no frame`));
  assert.deepEqual(done.record.pageErrors, []);
  assert.match(done.record.notDrawn, /^the world drew nothing/);
});

test('the batch drawer (tools/lib/draw.mjs): a still with no bytes ends the run non-zero, is named, and leaves no record, so it is owed again', () => {
  const from = dist('batch', NO_BYTES, DREW);
  const out = join(folder, 'drawn');
  mkdirSync(out);
  const file = join(scratch, 'batch.mjs');
  writeFileSync(file, `import { readFileSync } from 'node:fs';
import { drawFrames } from '${pathToFileURL(join(ROOT, 'tools', 'lib', 'draw.mjs')).href}';
const config = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const job = (what) => ({ what, draw: { size: '64x64', scale: 1, route: '', query: '', before: [] }, frame: 0, png: ${JSON.stringify(out)} + '/' + what + '.png', record: ${JSON.stringify(out)} + '/' + what + '.json', ownPage: true, extra: {} });
const result = await drawFrames(config, [job('one')], { minutes: 5, fresh: true, say: console.log });
console.log('drawn ' + result.drawn);
`);
  const done = spawnSync(process.execPath, [file], { cwd: ROOT, encoding: 'utf8', timeout: 120000, env: { ...process.env, WEATHER_DIST: from, TMPDIR: scratch } });
  assert.notEqual(done.status, 0, `ended ${done.status}: ${done.stdout}`);
  assert.doesNotMatch(done.stdout, /^drawn /m);
  assert.match(done.stderr, /NOT DRAWN: .*one\.png: the canvas gave no bytes/);
  assert.equal(existsSync(join(out, 'one.json')), false, 'no record: the frame is owed again and never kept');
});

test('npm run week-wall refuses a still whose record says it was not drawn', () => {
  const at = join(folder, 'read');
  mkdirSync(at);
  const png = readFileSync(join(ROOT, 'references', 'approved', 'screens', 'desktop', 'Weather App - Desktop 01 Now - 2816x1584.png'));
  const record = (frame, more) => JSON.stringify({ name: 'Weather App', codeHash: 'c0'.repeat(32), frame, format: { name: 'desktop', pixelWidth: 2816, pixelHeight: 1584 }, pixelSha256: GOOD, ...more });
  for (const [name, frame, more] of [['across', 240, { pixelSha256: NO_BYTES }], ['height', 600, {}], ['said', 240, { notDrawn: 'the world drew nothing: 0 draw calls in the frame (info().world.last.calls)' }]]) {
    writeFileSync(join(at, `${name}.png`), png);
    writeFileSync(join(at, `${name}.json`), record(frame, more));
  }
  const run = (...files) => spawnSync(process.execPath, [join(ROOT, 'tools', 'week-wall.mjs'), 'desktop', ...files.map((name) => join(at, `${name}.png`))], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, TMPDIR: scratch } });
  const bytes = run('across', 'height');
  assert.equal(bytes.status, 2, bytes.stderr + bytes.stdout);
  assert.match(bytes.stderr, /across\.png: NOT DRAWN: its record's pixel hash is the hash of no bytes/);
  const said = run('said', 'height');
  assert.equal(said.status, 2, said.stderr + said.stdout);
  assert.match(said.stderr, /said\.png: NOT DRAWN: the world drew nothing: 0 draw calls/);
});
