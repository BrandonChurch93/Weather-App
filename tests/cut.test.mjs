// The cut list: no gap, no overlap, the film's length; and the lint stops a bad cue sheet with the line that failed.
// Run with: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const config = read('config/showcase.json');
const list = read('cut/CUTLIST.json');
const total = config.film.bodySeconds * config.film.fps;

// Runs the lint only, on a changed copy of the cue sheet kept outside the repo.
function lintWith(change) {
  const dir = mkdtempSync(join(tmpdir(), 'cut-test-'));
  try {
    const sheet = read('cut/cues.json');
    change(sheet);
    const file = join(dir, 'cues.json');
    writeFileSync(file, JSON.stringify(sheet));
    return spawnSync('node', [join(ROOT, 'tools', 'cut.mjs'), '--check'], { encoding: 'utf8', env: { ...process.env, CUT_CUES: file } });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const cue = (sheet, id) => sheet.scenes.flatMap((s) => s.cues || []).find((c) => c.id === id);

test('the committed cue sheet passes the lint', () => {
  const r = spawnSync('node', [join(ROOT, 'tools', 'cut.mjs'), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout);
  assert.doesNotMatch(r.stdout, /^FAIL/m);
});

test('the cut list is the one the cue sheet and the map compile to', () => {
  const sha = (p) => createHash('sha256').update(readFileSync(join(ROOT, p), 'utf8')).digest('hex');
  assert.equal(list.sources.cues_sha256, sha('cut/cues.json'), 'cut/cues.json changed after the last npm run cut');
  assert.equal(list.sources.map_sha256, sha('cut/MAP.json'), 'cut/MAP.json changed after the last npm run cut');
  assert.equal(list.fps, config.film.fps);
  assert.equal(list.sources.track_sha256, config.music.sha256);
  assert.equal(list.totals.cues, read('cut/cues.json').scenes.reduce((n, s) => n + (s.cues || []).length, 0));
});

test('no gap and no overlap between the shots, and the total is the film', () => {
  let at = 0;
  for (const s of list.shots) {
    assert.equal(s.from_frame, at, `shot ${s.shot} (${s.starts_on}) starts on ${s.from_frame}; the one before ends on ${at - 1}`);
    assert.ok(s.to_frame > s.from_frame, `shot ${s.shot} has no frames`);
    assert.equal(s.frames, s.to_frame - s.from_frame);
    at = s.to_frame;
  }
  assert.equal(at, total);
  assert.equal(list.frames, total);
  assert.equal(list.shots.reduce((n, s) => n + s.frames, 0), total);
  assert.ok(list.shots.length <= config.film.maxShots);
});

test('no gap and no overlap between the parts', () => {
  let at = 0;
  for (const p of list.parts) {
    assert.equal(p.from_frame, at, `part ${p.id}`);
    at = p.to_frame;
  }
  assert.equal(at, total);
  assert.deepEqual(list.parts.map((p) => p.id), config.film.parts.filter((p) => p !== 'prompt'));
});

test('every cue is inside the body, inside one shot, and in time order', () => {
  let last = -1;
  for (const c of list.cues) {
    assert.ok(c.frame >= 0 && c.frame < total, c.id);
    assert.ok(c.frame > last, `${c.id} on frame ${c.frame} after frame ${last}`);
    last = c.frame;
    const inside = list.shots.filter((s) => c.frame >= s.from_frame && c.frame < s.to_frame);
    assert.equal(inside.length, 1, c.id);
    assert.equal(inside[0].shot, c.shot, c.id);
    assert.ok(config.film.parts.includes(c.part) && c.part !== 'prompt', c.id);
  }
});

test('a frame holds the instant of its beat: never the frame after', () => {
  for (const c of list.cues) {
    assert.ok(c.frame / list.fps <= c.t + 1e-6 && (c.frame + 1) / list.fps > c.t - 1e-6, `${c.id}: frame ${c.frame}, ${c.t} s`);
  }
});

test('bar-change: every bar has a cue', () => {
  for (const b of list.bars) assert.ok(list.cues.some((c) => c.bar === b.bar), `bar ${b.bar}`);
});

test('the lint stops a gap at the head with its line', () => {
  const r = lintWith((s) => { delete cue(s, 'street:open').cut; });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /^FAIL no-gap-no-overlap: a gap of \d+ frames/m);
});

test('the lint stops a fixed cue that was moved', () => {
  const r = lintWith((s) => { cue(s, 'desk:strike').at = '29.3'; });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /^FAIL fixed-cues: desk:strike/m);
});

test('the lint stops a part with no cue, and a cue in no part', () => {
  let r = lintWith((s) => { s.scenes = s.scenes.filter((x) => x.id !== 'opens'); });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /^FAIL parts-have-cues: the part "opens"/m);
  r = lintWith((s) => { s.scenes.find((x) => x.id === 'hand').id = 'glove'; });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /^FAIL parts-known: /m);
});

test('the lint stops two cuts on one frame and a cue the map does not carry', () => {
  let r = lintWith((s) => { cue(s, 'home:phone').at = '1.1'; });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /^FAIL parts-in-order: .*stand on the same frame/m);
  r = lintWith((s) => { cue(s, 'opens:arrive').expect = 'quiet'; });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /^FAIL cue-expects: opens:arrive/m);
});
