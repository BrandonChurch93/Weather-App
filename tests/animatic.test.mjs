// The rough cut's table of pictures, cut/ANIMATIC.json, against the cut list and the approved pictures.
// Run with: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPlan } from '../tools/animatic.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const APPROVED = join(ROOT, 'references', 'approved');
const read = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const config = read('config/showcase.json');
const list = read('cut/CUTLIST.json');
const table = read('cut/ANIMATIC.json');
const plan = buildPlan();
const total = config.film.bodySeconds * config.film.previewFps;
const previewFrame = (filmFrame) => Math.floor(filmFrame / (config.film.fps / config.film.previewFps));
const cue = (id) => list.cues.find((c) => c.id === id);

test('the plan has no problem', () => {
  assert.deepEqual(plan.problems, []);
});

test('every shot of the cut list has at least one entry, and one on its cut', () => {
  for (const s of list.shots) {
    const mine = table.entries.filter((e) => s.cues.includes(e.at));
    assert.ok(mine.length >= 1, `shot ${s.shot} (${s.starts_on}) has no entry`);
    assert.ok(mine.some((e) => e.at === s.starts_on), `shot ${s.shot}: no entry starts on its cut, ${s.starts_on}`);
  }
});

test('the long shots change picture on their cues', () => {
  for (const s of list.shots.filter((x) => x.cues.length >= 7)) {
    const mine = table.entries.filter((e) => s.cues.includes(e.at));
    assert.ok(mine.length >= 3, `shot ${s.shot} has ${s.cues.length} cues and ${mine.length} pictures`);
  }
});

test('every part of the film other than the prompt is shown', () => {
  const shown = new Set(table.entries.map((e) => e.at.split(':')[0]));
  for (const p of config.film.parts.filter((x) => x !== 'prompt')) assert.ok(shown.has(p), p);
});

test('every entry starts on a cue and has a picture, a stand-in, a clip or a plate, and says why', () => {
  for (const e of table.entries) {
    assert.ok(cue(e.at), `${e.at} is not a cue`);
    assert.equal([e.picture, e.stand_in, e.clip, e.plate].filter(Boolean).length, 1, e.at);
    assert.ok(e.why && e.why.length > 10, e.at);
    if (e.stand_in) assert.match(e.stand_in, /^STAND-IN: /, e.at);
  }
});

test('a clip is kept footage of the street only, with its recipe beside it, and never stands where the app is read', () => {
  for (const e of table.entries.filter((x) => x.clip)) {
    assert.match(e.clip, /^assets-src\/street\//, `${e.at}: ${e.clip}`);
    assert.ok(existsSync(join(ROOT, e.clip)), `${e.at}: ${e.clip} is not there`);
    assert.ok(existsSync(join(ROOT, 'assets-src', 'street', 'RECIPE.md')), 'assets-src/street/RECIPE.md is not there');
    assert.ok(typeof e.from_s === 'number' && e.from_s >= 0, `${e.at}: from_s`);
    assert.equal(e.at.split(':')[0], 'street', `${e.at}: a clip may stand only on a cue of the part street in the rough cut`);
    assert.ok(statSync(join(ROOT, e.clip)).size < config.repo.maxFileMb * 1024 * 1024, `${e.at}: ${e.clip} is over repo.maxFileMb`);
  }
});

test('a plate is a kept still of the street, with its recipe beside it, on a cue of a part the street is seen in', () => {
  for (const e of table.entries.filter((x) => x.plate)) {
    assert.match(e.plate, /^assets-src\/street\//, `${e.at}: ${e.plate}`);
    assert.ok(existsSync(join(ROOT, e.plate)), `${e.at}: ${e.plate} is not there`);
    assert.ok(existsSync(join(ROOT, 'assets-src', 'street', 'RECIPE.md')), 'assets-src/street/RECIPE.md is not there');
    assert.ok(['street', 'home', 'return'].includes(e.at.split(':')[0]), `${e.at}: a plate of the street may not stand where the app fills the frame`);
  }
});

test('every picture named exists and is listed in references/approved/MANIFEST.sha256', () => {
  const listed = new Set(readFileSync(join(APPROVED, 'MANIFEST.sha256'), 'utf8').split('\n').filter(Boolean).map((l) => l.replace(/^[0-9a-f]{64}\s+\*?/, '')));
  for (const e of table.entries.filter((x) => x.picture)) {
    assert.ok(existsSync(join(APPROVED, e.picture)), `${e.at}: ${e.picture} is not there`);
    assert.ok(listed.has(e.picture), `${e.at}: ${e.picture} is not in the manifest`);
  }
});

test('the entries tile the preview frames 0 to the last with no gap and no overlap', () => {
  const starts = table.entries.map((e) => ({ at: e.at, from: previewFrame(cue(e.at).frame) })).sort((a, b) => a.from - b.from);
  assert.equal(starts[0].from, 0, 'the first entry starts on frame 0');
  for (let i = 1; i < starts.length; i += 1) assert.ok(starts[i].from > starts[i - 1].from, `${starts[i].at} and ${starts[i - 1].at} start on the same preview frame`);
  // Each entry runs to the frame before the next; the last runs to the last frame.
  const spans = starts.map((s, i) => ({ ...s, to: i + 1 < starts.length ? starts[i + 1].from : total }));
  assert.equal(spans.reduce((n, s) => n + (s.to - s.from), 0), total);
  assert.equal(spans[spans.length - 1].to - 1, total - 1);
  assert.equal(total, list.preview.frames);
});

test('the segments, one for each cue, tile the preview the same way', () => {
  let at = 0;
  for (const s of plan.segments) {
    assert.equal(s.from_frame, at, s.cue);
    assert.ok(s.to_frame > s.from_frame, s.cue);
    at = s.to_frame;
  }
  assert.equal(at, total);
  assert.equal(plan.segments.length, list.cues.length);
});

test('the nine fixed cues each start a change of picture or of label on their preview frame', () => {
  const fixed = list.cues.filter((c) => c.fixed);
  assert.equal(fixed.length, 9);
  for (const c of fixed) {
    const seg = plan.segments.find((s) => s.cue === c.id);
    assert.ok(seg, c.id);
    assert.equal(seg.from_frame, previewFrame(c.frame), `${c.id} starts on preview frame ${seg.from_frame}`);
    // The preview frame holds the cue's instant: it never starts after it.
    assert.ok(seg.from_frame / config.film.previewFps <= c.t + 1e-6 && (seg.from_frame + 1) / config.film.previewFps > c.t - 1e-6, c.id);
    const before = plan.segments[plan.segments.indexOf(seg) - 1];
    assert.ok(seg.starts_entry || seg.label !== before.label, `${c.id} changes neither the picture nor the label`);
    assert.ok(seg.label.includes(c.id) && seg.label.includes('ANIMATIC'), c.id);
  }
});

test('no approved picture is tracked as changed, and nothing under out/work/ is tracked', async () => {
  const { execFileSync } = await import('node:child_process');
  const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  assert.equal(git('status', '--porcelain', '--', 'references/approved').trim(), '');
  assert.equal(git('ls-files', 'out/work').trim(), '');
});
