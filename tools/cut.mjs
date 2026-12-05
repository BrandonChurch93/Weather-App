#!/usr/bin/env node
// npm run cut: compile the cue sheet on the map of the track, and lint it.
//
//   npm run cut              lint cut/cues.json against cut/MAP.json; on a pass write cut/CUTLIST.json and cut/CUES.md
//   npm run cut -- --check   lint only, write nothing
//
// cut/CUTLIST.json is the only place a bar becomes a frame (kit/03-METHOD.md, 17. The film machinery).
// Every time here is read from the map bar by bar: a bar's start is the map's, its length is the gap to the
// next bar's start, and no bar is ever multiplied by a constant. The frame rate is film.fps of the config.
// A frame is the one that holds the instant of its beat, so a cut stands on the frame of its beat or the
// frame before, never the frame after (kit/spec/FILM.md, Joins that are not cuts; beat-sync, cutting rules).
//
// A lint failure prints the line that failed and exits 1, and nothing is written.
// The cue sheet is never changed by this command, and neither is the map.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILES = {
  config: join(ROOT, 'config', 'showcase.json'),
  cues: process.env.CUT_CUES || join(ROOT, 'cut', 'cues.json'), // CUT_CUES and CUT_MAP exist for this command's own tests
  map: process.env.CUT_MAP || join(ROOT, 'cut', 'MAP.json'),
  film: join(ROOT, 'kit', 'spec', 'FILM.md'),
  cutlist: join(ROOT, 'cut', 'CUTLIST.json'),
  table: join(ROOT, 'cut', 'CUES.md'),
};
const CHECK_ONLY = process.argv.includes('--check');

// What the map must have for each word of `expect` (the beat-sync skill's table).
const WANT = { kick: 'KX', snare: 'SX', low: 'KkX', soft: 'k', hat: 'h', any: 'KkSXh', quiet: '.' };
const NAME = { K: 'kick', k: 'soft low hit', S: 'snare', X: 'kick and snare', h: 'hat', '.': 'nothing new' };
// Fields of a cue that the compile works out again; every other field of the sheet is carried over as written.
const OWN = new Set(['at', 'at_s', 'id', 'do', 'expect', 'fixed', 'cut']);
// The heading of kit/spec/FILM.md that names the fixed cues, and the tolerance of a time written in milliseconds.
const FIXED_HEADING = '## The cues the builder may move';
const MS = 0.0005;

const sha256 = (s) => createHash('sha256').update(s).digest('hex');
const round6 = (n) => Math.round(n * 1e6) / 1e6;

function readJson(path) {
  const text = readFileSync(path, 'utf8');
  return { text, data: JSON.parse(text) };
}

// ---------- the map as a grid, bar by bar ----------

function makeGrid(map) {
  const bars = map.bars;
  const bpb = map.meter.beats_per_bar;
  const cpb = map.meter.cells_per_bar;
  const n = bars.length;
  const start = (bar) => bars[bar - 1].t;
  // The last bar has no next bar to end on: its length is the map's own bar length.
  const end = (bar) => (bar < n ? bars[bar].t : bars[bar - 1].t + map.meter.bar_s);
  // beat counts from 1 and may carry a share of a beat (1.5 is the half beat after beat 1).
  const time = (bar, beat) => {
    const b = bars[bar - 1];
    const whole = Math.floor(beat + 1e-9);
    const share = beat - whole;
    const at = (k) => {
      if (k > bpb) return end(bar);
      if (Array.isArray(b.beats) && b.beats.length === bpb) return b.beats[k - 1];
      return start(bar) + ((k - 1) * (end(bar) - start(bar))) / bpb;
    };
    return at(whole) + share * (at(whole + 1) - at(whole));
  };
  const cell = (bar, beat) => {
    const c = ((beat - 1) * cpb) / bpb;
    if (Math.abs(c - Math.round(c)) > 1e-6) return null;
    return bars[bar - 1].cells[Math.round(c)];
  };
  const parse = (pos) => {
    const m = /^(\d+)\.(\d+)(\+?)$/.exec(String(pos).trim());
    if (!m) return null;
    return { bar: Number(m[1]), beat: Number(m[2]) + (m[3] ? 0.5 : 0) };
  };
  const write = (bar, beat) => `${bar}.${Math.floor(beat)}${beat % 1 ? '+' : ''}`;
  // A place in the music as beats from bar 1 beat 1, to measure lengths in beats.
  const beats = (bar, beat) => (bar - 1) * bpb + (beat - 1);
  const fromBeats = (x) => ({ bar: Math.floor(x / bpb + 1e-9) + 1, beat: x - Math.floor(x / bpb + 1e-9) * bpb + 1 });
  return { bars, bpb, cpb, n, start, end, time, cell, parse, write, beats, fromBeats, tail: end(n) };
}

// ---------- the nine fixed cues, read from kit/spec/FILM.md ----------

function fixedFromFilm(text) {
  const lines = text.split('\n');
  const head = lines.findIndex((l) => l.trim() === FIXED_HEADING);
  if (head < 0) return null;
  for (let i = head + 1; i < lines.length && !lines[i].startsWith('## '); i += 1) {
    if (!lines[i].startsWith('- Never:')) continue;
    const found = [...lines[i].matchAll(/`([a-z]+:[a-z0-9_]+)`\s+(\d+\.\d+\+?)/g)].map((m) => ({ id: m[1], at: m[2] }));
    return { line: lines[i], cues: found };
  }
  return null;
}

// ---------- compile ----------

function compile() {
  const config = readJson(FILES.config).data;
  const sheetFile = readJson(FILES.cues);
  const mapFile = readJson(FILES.map);
  const sheet = sheetFile.data;
  const map = mapFile.data;
  const film = config.film;
  const fps = film.fps;
  const g = makeGrid(map);
  const frameOf = (t) => Math.floor(t * fps + 1e-6);
  const total = Math.round(film.bodySeconds * fps);

  const lint = [];
  const pass = (name, text) => lint.push({ check: name, pass: true, line: text });
  const fail = (name, text) => lint.push({ check: name, pass: false, line: text });
  const rule = (name, bad, good) => (bad.length ? bad.forEach((b) => fail(name, b)) : pass(name, good));

  // The sheet and the map are the ones the config speaks of.
  rule('sheet-form', [
    ...(sheet.schema === 'beat-sync/cues 1' ? [] : [`cut/cues.json: schema is ${sheet.schema}, not beat-sync/cues 1`]),
    ...(sheet.fps === undefined || sheet.fps === fps ? [] : [`cut/cues.json: fps is ${sheet.fps}; film.fps is ${fps}`]),
    ...(sheet.body_seconds === undefined || sheet.body_seconds === film.bodySeconds ? [] : [`cut/cues.json: body_seconds is ${sheet.body_seconds}; film.bodySeconds is ${film.bodySeconds}`]),
    ...(sheet.body_frames === undefined || sheet.body_frames === total ? [] : [`cut/cues.json: body_frames is ${sheet.body_frames}; film.bodySeconds times film.fps is ${total}`]),
    ...(Number.isInteger(film.bodySeconds * fps) ? [] : [`film.bodySeconds ${film.bodySeconds} times film.fps ${fps} is not a whole number of frames`]),
  ], `beat-sync/cues 1 at ${fps} frames a second, a body of ${film.bodySeconds} s, ${total} frames`);
  rule('map-names-track', map.source.sha256 === config.music.sha256 ? [] : [`cut/MAP.json: source.sha256 ${map.source.sha256} is not music.sha256 ${config.music.sha256}`],
    `the map is of the track music.sha256 ${config.music.sha256.slice(0, 12)}`);
  rule('map-holds-film', map.source.seconds >= film.bodySeconds && g.tail <= film.bodySeconds ? [] : [`the body of ${film.bodySeconds} s does not hold the map's ${g.n} bars (they end at ${g.tail.toFixed(3)} s) inside the file's ${map.source.seconds} s`],
    `${g.n} bars end at ${g.tail.toFixed(3)} s, inside the body of ${film.bodySeconds} s and the file's ${map.source.seconds} s`);

  // Every cue, in the order of the sheet.
  const parts = film.parts;
  const cues = [];
  const bad = { part: [], id: [], place: [], expect: [] };
  const seen = new Set();
  for (const scene of sheet.scenes || []) {
    if (!parts.includes(scene.id)) bad.part.push(`scene "${scene.id}" (${scene.name || 'no name'}) is not one of film.parts`);
    for (const c of scene.cues || []) {
      const label = c.id || JSON.stringify(c).slice(0, 80);
      const idPart = String(c.id || '').split(':')[0];
      if (!/^[a-z]+:[a-z0-9_]+$/.test(c.id || '')) bad.id.push(`${label}: the name is not a part's id, a colon and a word`);
      else if (seen.has(c.id)) bad.id.push(`${c.id}: the name is used twice`);
      else if (idPart !== scene.id) bad.part.push(`${c.id}: its part "${idPart}" is not the part it is written under, "${scene.id}"`);
      if (!parts.includes(idPart)) bad.part.push(`${label}: its part "${idPart}" is not one of film.parts`);
      seen.add(c.id);
      const out = { id: c.id, part: scene.id };
      let t = null;
      let found = null;
      if ('at' in c && 'at_s' in c) bad.place.push(`${label}: has both at and at_s`);
      if ('at' in c) {
        const p = g.parse(c.at);
        if (!p || p.bar < 1 || p.bar > g.n || p.beat < 1 || p.beat >= g.bpb + 1) {
          bad.place.push(`${label}: at "${c.at}" is not a bar and beat of the map (bars 1 to ${g.n}, beats 1 to ${g.bpb}, a plus sign for the half beat)`);
          continue;
        }
        t = g.time(p.bar, p.beat);
        found = g.cell(p.bar, p.beat);
        Object.assign(out, { at: g.write(p.bar, p.beat), bar: p.bar, beat: p.beat });
      } else if ('at_s' in c) {
        t = Number(c.at_s);
        if (!Number.isFinite(t) || (t >= g.start(1) && t < g.tail - MS)) {
          bad.place.push(`${label}: at_s ${c.at_s} lies inside the bars (${g.start(1)} to ${g.tail.toFixed(3)} s); seconds are for before bar 1 and after bar ${g.n} only`);
          continue;
        }
        out.at_s = t;
      } else {
        bad.place.push(`${label}: has neither at nor at_s`);
        continue;
      }
      const frame = frameOf(t);
      if (frame < 0 || frame >= total) bad.place.push(`${label}: frame ${frame} is outside the body, 0 to ${total - 1}`);
      const expect = c.expect ?? 'none';
      if (expect in WANT) {
        if ('at_s' in out) bad.expect.push(`${label}: expects ${expect}, and a cue written in seconds has no cell in the map`);
        else if (found === null) bad.expect.push(`${label} at ${out.at}: expects ${expect}, and the place is not on an eighth note`);
        else if (!WANT[expect].includes(found)) bad.expect.push(`${label} at ${out.at}: expects ${expect}, the map has ${NAME[found] || found}`);
      } else if (expect !== 'none' && expect !== 'pickup') {
        bad.expect.push(`${label}: "${expect}" is not a word expect knows`);
      }
      Object.assign(out, { t: round6(t), frame, expect, found: found ?? null, fixed: c.fixed === true, cut: c.cut === true, do: c.do || '' });
      for (const [k, v] of Object.entries(c)) if (!OWN.has(k)) out[k] = v;
      cues.push(out);
    }
  }
  rule('cue-names', bad.id, `${cues.length} cues, each named by its part, a colon and a word, none twice`);
  rule('parts-known', bad.part, 'every cue\'s part is one of film.parts and is the part it is written under');
  rule('cue-places', bad.place, 'every cue stands on a bar and beat of the map, or in seconds outside the bars, inside the body');
  rule('cue-expects', bad.expect, 'the map has what every cue expects at its place');

  // Every part other than the prompt has a cue; the prompt, which is before the music, has none in the body.
  const count = Object.fromEntries(parts.map((p) => [p, cues.filter((c) => c.part === p).length]));
  rule('parts-have-cues', [
    ...parts.filter((p) => p !== 'prompt' && !count[p]).map((p) => `the part "${p}" of film.parts has no cue`),
    ...(count.prompt ? [`the part "prompt" is before the music and has ${count.prompt} cues in the body`] : []),
  ], parts.filter((p) => p !== 'prompt').map((p) => `${p} ${count[p]}`).join(', '));

  // In time order the parts follow film.parts, and no two cues that are cuts share a frame.
  const sorted = cues.map((c, i) => ({ c, i })).sort((a, b) => a.c.t - b.c.t || a.i - b.i).map((x) => x.c);
  const order = [];
  for (let i = 1; i < sorted.length; i += 1) {
    if (parts.indexOf(sorted[i].part) < parts.indexOf(sorted[i - 1].part)) order.push(`${sorted[i].id} (${sorted[i].at || `${sorted[i].at_s} s`}) of part "${sorted[i].part}" comes after ${sorted[i - 1].id} of part "${sorted[i - 1].part}"`);
    if (sorted[i].frame === sorted[i - 1].frame) order.push(`${sorted[i].id} and ${sorted[i - 1].id} stand on the same frame, ${sorted[i].frame}`);
  }
  rule('parts-in-order', order, 'in time the parts follow film.parts and no two cues share a frame');

  // The nine fixed cues stand where kit/spec/FILM.md puts them.
  let filmText = '';
  try { filmText = readFileSync(FILES.film, 'utf8'); } catch { /* reported below */ }
  const fixed = fixedFromFilm(filmText);
  const fx = [];
  if (!fixed || fixed.cues.length === 0) fx.push(`kit/spec/FILM.md: no line "- Never:" with the fixed cues under "${FIXED_HEADING}"`);
  else {
    if (!/\bnine\b/.test(fixed.line) || fixed.cues.length !== 9) fx.push(`kit/spec/FILM.md names ${fixed.cues.length} fixed cues on its line; nine are expected: ${fixed.line}`);
    for (const f of fixed.cues) {
      const c = cues.find((x) => x.id === f.id);
      if (!c) fx.push(`${f.id}: kit/spec/FILM.md fixes it at ${f.at} and the cue sheet has no such cue`);
      else if (c.at !== f.at) fx.push(`${f.id}: kit/spec/FILM.md fixes it at ${f.at}; the cue sheet has it at ${c.at || `${c.at_s} s`}`);
      else if (!c.fixed) fx.push(`${f.id} at ${f.at}: kit/spec/FILM.md fixes it and the cue sheet does not mark it fixed`);
    }
    for (const c of cues) if (c.fixed && !fixed.cues.some((f) => f.id === c.id)) fx.push(`${c.id}: marked fixed in the cue sheet and not among the fixed cues of kit/spec/FILM.md`);
  }
  rule('fixed-cues', fx, fixed ? fixed.cues.map((f) => `${f.id} ${f.at}`).join(', ') : '');

  // A fixed cue stands on the frame of its hit or the frame before (kit/08-BUILD-ORDER.md, Phase 1, Gate).
  const hits = [];
  const hitRows = [];
  for (const c of cues.filter((x) => x.fixed)) {
    const lm = (map.landmarks || []).find((l) => l.at === c.at);
    if (!lm) { hitRows.push(`${c.id} frame ${c.frame} (no measured onset in the map at ${c.at}; the grid is the hit)`); continue; }
    const hitFrame = frameOf(lm.onset_s);
    if (hitFrame - c.frame !== 0 && hitFrame - c.frame !== 1) hits.push(`${c.id} at ${c.at}: frame ${c.frame}; its hit is at ${lm.onset_s} s, frame ${hitFrame}`);
    hitRows.push(`${c.id} frame ${c.frame}, hit frame ${hitFrame}`);
  }
  rule('fixed-on-hit', hits, hitRows.join('; '));

  // bar-change: every bar of the body has at least one cue (kit/spec/FILM.md, What keeps the film from dragging).
  const empty = [];
  for (let b = 1; b <= g.n; b += 1) if (!cues.some((c) => c.bar === b)) empty.push(`bar ${b} has no cue`);
  rule('bar-change', empty, `every bar from 1 to ${g.n} has a cue`);

  // The shots: one for every cue that is a hard cut, each running to the next.
  const cuts = sorted.filter((c) => c.cut);
  const shotBad = [];
  if (!cuts.length || cuts[0].frame !== 0) shotBad.push(`the first hard cut is ${cuts[0] ? `${cuts[0].id} on frame ${cuts[0].frame}` : 'missing'}; frame 0 of the body must start a shot`);
  const muted = new Set((map.events || []).filter((e) => e.type === 'muted_downbeat').flatMap((e) => e.bars || []));
  const shots = cuts.map((c, i) => {
    const next = cuts[i + 1];
    const to = next ? next.frame : total;
    const beats = next && c.bar && next.bar ? round6(g.beats(next.bar, next.beat) - g.beats(c.bar, c.beat)) : null;
    const inside = sorted.filter((x) => x.frame >= c.frame && x.frame < to);
    const shot = {
      shot: i + 1, starts_on: c.id, part: c.part, parts: [...new Set(inside.map((x) => x.part))],
      from_frame: c.frame, to_frame: to, frames: to - c.frame, from_s: round6(c.frame / fps), seconds: round6((to - c.frame) / fps),
      from: c.at || null, to: next ? next.at : null, beats, cues: inside.map((x) => x.id),
    };
    if (c.kind) shot.kind = c.kind;
    if (c.data) shot.data = c.data;
    if (shot.frames <= 0) shotBad.push(`shot ${i + 1} (${c.id}) has ${shot.frames} frames`);
    if (beats !== null) {
      const run = [...Array(Math.max(1, Math.ceil(beats / g.bpb)))].every((_, k) => muted.has(c.bar + k)) && muted.has(c.bar);
      const least = run ? 1 : film.minShotBeats;
      if (beats < least - 1e-9) shotBad.push(`shot ${i + 1} (${c.id}, ${c.at}) is ${beats} beats long; the least is ${least}${run ? ' in a bar with a muted downbeat' : ' (film.minShotBeats)'}`);
    }
    return shot;
  });
  for (const c of sorted) c.shot = (shots.find((s) => c.frame >= s.from_frame && c.frame < s.to_frame) || {}).shot ?? null;
  rule('shots-fit', shotBad, `${shots.length} shots; the shortest is ${Math.min(...shots.filter((s) => s.beats !== null).map((s) => s.beats))} beat(s), in the bar with the muted downbeat (${[...muted].join(', ')}); elsewhere at least film.minShotBeats ${film.minShotBeats}`);
  rule('max-shots', shots.length <= film.maxShots ? [] : [`${shots.length} shots; film.maxShots is ${film.maxShots}`], `${shots.length} shots, film.maxShots ${film.maxShots}`);

  // No gap and no overlap, and the total is the film's length.
  const tile = (rows, what) => {
    const out = [];
    let at = 0;
    for (const r of rows) {
      if (r.from_frame > at) out.push(`a gap of ${r.from_frame - at} frames before ${what} ${r.name} (frames ${at} to ${r.from_frame - 1})`);
      if (r.from_frame < at) out.push(`an overlap of ${at - r.from_frame} frames at ${what} ${r.name} (it starts on frame ${r.from_frame}; the one before ends on ${at - 1})`);
      at = r.to_frame;
    }
    if (at !== total) out.push(`the ${what}s end on frame ${at}; the film is ${total} frames (film.bodySeconds ${film.bodySeconds} at film.fps ${fps})`);
    return out;
  };
  rule('no-gap-no-overlap', tile(shots.map((s) => ({ ...s, name: `${s.shot} (${s.starts_on})` })), 'shot'), `${shots.length} shots cover frames 0 to ${total - 1} once each`);
  const sum = shots.reduce((a, s) => a + s.frames, 0);
  rule('total', sum === total ? [] : [`the shots add up to ${sum} frames, ${(sum / fps).toFixed(3)} s; the film is ${total} frames, ${film.bodySeconds} s`], `${sum} frames, ${(sum / fps).toFixed(3)} s at ${fps} frames a second`);

  // The parts as stretches of frames: each from its first cue to the next part's first cue.
  const partRows = parts.filter((p) => count[p]).map((p) => {
    const mine = sorted.filter((c) => c.part === p);
    return { id: p, from_frame: mine[0].frame, from: mine[0].at || null, cues: mine.length };
  });
  partRows.forEach((p, i) => {
    p.to_frame = i + 1 < partRows.length ? partRows[i + 1].from_frame : total;
    p.frames = p.to_frame - p.from_frame;
    p.from_s = round6(p.from_frame / fps);
    p.seconds = round6(p.frames / fps);
    p.bars = [...new Set(sorted.filter((c) => c.part === p.id && c.bar).map((c) => c.bar))];
    p.bars = p.bars.length ? [Math.min(...p.bars), Math.max(...p.bars)] : null;
    p.shots = shots.filter((s) => s.part === p.id).map((s) => s.shot);
  });
  rule('parts-tile', tile(partRows.map((p) => ({ ...p, name: p.id })), 'part'), `${partRows.length} parts cover frames 0 to ${total - 1} once each`);

  // Text drawn by the film's own layer: its words are in the config, and it lives inside the one shot of film.realDataShot.
  const textBad = [];
  for (const c of sorted.filter((x) => x.layer || x.text_key)) {
    const words = String(c.text_key || '').split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), config);
    if (typeof words !== 'string' || !words) textBad.push(`${c.id}: text_key "${c.text_key}" names no words in the config`);
    const until = c.until ? g.parse(c.until) : null;
    if (!until || until.bar > g.n) { textBad.push(`${c.id}: until "${c.until}" is not a bar and beat of the map`); continue; }
    c.until_frame = frameOf(g.time(until.bar, until.beat));
    if (c.until_frame <= c.frame) textBad.push(`${c.id}: until ${c.until} (frame ${c.until_frame}) is not after the cue (frame ${c.frame})`);
    if (typeof c.fade_beats === 'number' && c.bar) {
      const p = g.fromBeats(g.beats(c.bar, c.beat) - c.fade_beats);
      c.fade_from_frame = p.bar >= 1 ? frameOf(g.time(p.bar, p.beat)) : 0;
    }
    const shot = shots.find((s) => s.shot === c.shot);
    if (!shot || shot.starts_on !== film.realDataShot) textBad.push(`${c.id}: stands in the shot of ${shot ? shot.starts_on : 'no cut'}; text may stand only in the shot of film.realDataShot, ${film.realDataShot}`);
    else {
      if ((c.fade_from_frame ?? c.frame) < shot.from_frame) textBad.push(`${c.id}: its fade starts on frame ${c.fade_from_frame}, before its shot starts on ${shot.from_frame}`);
      if (c.until_frame !== shot.to_frame) textBad.push(`${c.id}: gone on frame ${c.until_frame} (${c.until}); its shot ends on frame ${shot.to_frame}`);
    }
  }
  rule('film-text', textBad, sorted.filter((x) => x.layer || x.text_key).map((c) => `${c.id}: fade from frame ${c.fade_from_frame}, full on ${c.frame}, gone on ${c.until_frame}, inside the shot of ${film.realDataShot}`).join('; ') || 'no text cue');

  // The bars as frames, for everything that must find a beat without multiplying.
  const bars = g.bars.map((b) => {
    const cells = [];
    for (let c = 0; c < g.cpb; c += 1) {
      const beat = 1 + (c * g.bpb) / g.cpb;
      const t = g.time(b.bar, beat);
      cells.push({ at: g.write(b.bar, beat), t: round6(t), frame: frameOf(t), hit: b.cells[c] });
    }
    const endFrame = Math.min(total, frameOf(g.end(b.bar)));
    return { bar: b.bar, t: round6(b.t), frame: frameOf(b.t), to_frame: endFrame, frames: endFrame - frameOf(b.t), cells };
  });

  const failed = lint.filter((l) => !l.pass);
  const cutlist = {
    schema: 'weather-app/cutlist 1',
    made_by: 'npm run cut (tools/cut.mjs) from cut/cues.json and cut/MAP.json. Never edited by hand.',
    sources: { cues_sha256: sha256(sheetFile.text), map_sha256: sha256(mapFile.text), track_sha256: map.source.sha256 },
    fps,
    frames: total,
    seconds: film.bodySeconds,
    preview: { fps: film.previewFps, frames: Math.round(film.bodySeconds * film.previewFps), film_frames_per_preview_frame: fps / film.previewFps },
    music: { file: config.music.file, sha256: config.music.sha256, arrangement: config.music.arrangement, starts_on_frame: 0, joins: [] },
    totals: { frames: total, seconds: film.bodySeconds, shots: shots.length, cues: sorted.length, parts: partRows.length, bars: g.n },
    parts: partRows,
    shots,
    cues: sorted,
    tail: { from_s: round6(g.tail), from_frame: frameOf(g.tail), to_frame: total },
    bars,
    lint: lint.map((l) => ({ check: l.check, pass: l.pass, line: l.line })),
  };
  return { cutlist, lint, failed, map, config, g };
}

// ---------- the same cues in plain words ----------

function plain(c, shots) {
  const bits = [c.do.replace(/\.$/, '')];
  if (c.cut) bits.push(`A hard cut: shot ${shots.find((s) => s.starts_on === c.id).shot} starts`);
  if (c.fixed) bits.push('Fixed: it may not be moved');
  if (c.kind) bits.push(`Kind: ${c.kind}`);
  if (c.fires) bits.push(`Fires ${c.fires}${c.on ? ` on ${c.on}` : ''}${c.instant ? ` (on the beat: ${c.instant})` : ''}`);
  if (c.touch) bits.push(`Touch: ${c.touch}`);
  if (c.camera) bits.push(`Film camera: ${c.camera}`);
  if (c.hold) bits.push(`Held off from here until a cue fires them: ${c.hold.join(', ')}`);
  if (c.data) bits.push(`Plays ${c.data}`);
  if (c.text_key) bits.push(`Text of the film's own layer: the words of ${c.text_key}, fading up over ${c.fade_beats} beat from frame ${c.fade_from_frame}, gone at ${c.until} (frame ${c.until_frame})`);
  return bits.join('. ').replace(/\|/g, '/') + '.';
}

function table({ cutlist, config }) {
  const { cues, shots, parts, totals, fps } = cutlist;
  const names = Object.fromEntries((JSON.parse(readFileSync(FILES.cues, 'utf8')).scenes || []).map((s) => [s.id, s.name]));
  const out = [
    '# The cue sheet in plain words', '',
    'Made by `npm run cut` from `cut/cues.json` and `cut/MAP.json`. Never edited by hand: change the cue sheet and run the command again.', '',
    `- The body: ${totals.frames} frames, ${totals.seconds} s at ${fps} frames a second (\`film.bodySeconds\`, \`film.fps\`). The music starts on frame 0.`,
    `- ${totals.shots} shots, ${totals.cues} cues, ${totals.parts} parts, ${totals.bars} bars and the ring-out.`,
    '- A frame is the one that holds the instant of its beat, so a cut stands on the frame of its beat or the frame before, never the frame after.',
    '- The music there: what the map has on that eighth note. "nothing new" means no drum hit starts there.',
    `- The part \`prompt\` is before the music, in the With Prompt cut only, and has no cue here.`, '',
  ];
  for (const p of parts) {
    out.push(`## ${names[p.id] || p.id}`, '', `Frames ${p.from_frame} to ${p.to_frame - 1}, ${p.seconds.toFixed(3)} s${p.bars ? `, bars ${p.bars[0]} to ${p.bars[1]}` : ''}.`, '',
      '| Cue | Bar and beat | Seconds | Frame | The music there | What happens |', '| --- | --- | --- | --- | --- | --- |');
    for (const c of cues.filter((x) => x.part === p.id)) {
      out.push(`| \`${c.id}\` | ${c.at || `${c.at_s} s`} | ${c.t.toFixed(3)} | ${c.frame} | ${c.at ? NAME[c.found] || 'between eighth notes' : 'the ring-out'} | ${plain(c, shots)} |`);
    }
    out.push('');
  }
  out.push('## The shots', '', '| Shot | Starts on | Part | From | First frame | Last frame | Frames | Seconds | Beats |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const s of shots) out.push(`| ${s.shot} | \`${s.starts_on}\` | ${s.parts.join(', ')} | ${s.from || ''} | ${s.from_frame} | ${s.to_frame - 1} | ${s.frames} | ${s.seconds.toFixed(3)} | ${s.beats ?? 'to the end'} |`);
  out.push('', '## The checks', '', '| Check | Result | Line |', '| --- | --- | --- |');
  for (const l of cutlist.lint) out.push(`| \`${l.check}\` | ${l.pass ? 'pass' : 'fail'} | ${l.line.replace(/\|/g, '/')} |`);
  out.push('', `The track: \`music.sha256\` ${config.music.sha256}. ${config.music.arrangement}.`, '');
  return out.join('\n');
}

// ---------- run ----------

function main() {
  let r;
  try {
    r = compile();
  } catch (err) {
    console.log(`FAIL cut: ${err.message}`);
    process.exit(1);
  }
  console.log('npm run cut: cut/cues.json on cut/MAP.json');
  for (const l of r.lint) console.log(`${l.pass ? 'PASS' : 'FAIL'} ${l.check}: ${l.line}`);
  const t = r.cutlist.totals;
  if (r.failed.length) {
    console.log(`NOT COMPILED: ${r.failed.length} line(s) failed. Fix the cue sheet, never the map. Nothing was written.`);
    process.exit(1);
  }
  console.log(`MEASURED ${t.frames} frames, ${t.seconds} s at ${r.cutlist.fps} frames a second; ${t.shots} shots; ${t.cues} cues; ${t.parts} parts; ${t.bars} bars`);
  if (CHECK_ONLY) {
    console.log('checked only: nothing was written');
    return;
  }
  writeFileSync(FILES.cutlist, `${JSON.stringify(r.cutlist, null, 1)}\n`);
  writeFileSync(FILES.table, table(r));
  console.log('written: cut/CUTLIST.json, cut/CUES.md');
}

main();
