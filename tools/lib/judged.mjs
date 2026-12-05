// What the judging tools share (unit, sheet, pack, crops, compare): where a
// unit's judged rows are read from, where its outputs lie, and the key by
// which a drawn frame is reused. Reads only; nothing here opens a browser.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { ROOT, readJson, sha256 } from './facts.mjs';
import { DIST, LAUNCH_FLAGS } from './browser.mjs';
import { WORK } from './record.mjs';

/** The default place of a unit's judged rows. Another is given with `--rows <path>`. */
export const rowsPathOf = (unit) => join('tools', 'judged', `${unit}.json`);
export const unitFolder = (unit) => join(WORK, 'unit', unit);
export const SIZES = ['desktop', 'ipad', 'iphone'];
export const COMPARES = ['camera', 'look', 'none'];

function fail(message) {
  throw new Error(message);
}

/** A row's own checks: a wrong row stops the tool before a browser opens. */
function checkDraw(row, where, config) {
  if (!SIZES.includes(row.size)) fail(`${where}: size is ${JSON.stringify(row.size)}; it is one of ${SIZES.join(', ')}.`);
  for (const name of ['route', 'query']) if (row[name] !== undefined && typeof row[name] !== 'string') fail(`${where}: ${name} is not text.`);
  if (/(^|&)(mode|size)=/.test(row.query ?? '')) fail(`${where}: the query names mode or size; the tool writes those.`);
  if (row.scale !== undefined && !(row.scale > 0 && row.scale <= config.sizes[row.size].pixelRatio)) fail(`${where}: scale is over the size's pixel ratio or not above 0.`);
  for (const step of row.before ?? []) {
    if (!['setAddress', 'setMove', 'setCues'].includes(step.call) || !Array.isArray(step.args)) fail(`${where}: a "before" step is { "call": "setAddress" | "setMove" | "setCues", "args": [...] }.`);
  }
}

const whole = (n) => Number.isInteger(n) && n >= 0;

/** True when the config's own rows of a unit have frames: every still there has a whole frame number. */
export const configHasRows = (row) => Array.isArray(row?.stills) && row.stills.length > 0 && row.stills.every((still) => whole(still.frame));

/**
 * Reads and checks a unit's judged rows (the shape is written in tools/judged/README.md).
 * Returns the rows with every absent field filled, and the hash of the file as read.
 */
export function readRows(unit, path = null, config = readJson('config/showcase.json')) {
  const row = config.units.find((entry) => entry.id === unit);
  if (!row) fail(`No unit named ${unit} in config/showcase.json, units.`);
  // Where the rows are read from (the lead's ruling, Dec 5, 2026): the file given by --rows; else the config's own
  // rows of the unit, `units[<unit>]`, once they have frames (every still of the unit there has a whole frame number);
  // else tools/judged/<unit>.json. The tools print which was read.
  const inConfig = path === null && configHasRows(row);
  let file;
  let text;
  let rows;
  if (inConfig) {
    file = `config/showcase.json, units[${unit}]`;
    rows = { unit, fps: config.film.fps, provisional: false, says: null, stills: row.stills, clip: whole(row.clip?.frames) ? row.clip : null };
    text = JSON.stringify(rows);
  } else {
    file = path ?? rowsPathOf(unit);
    const full = resolve(ROOT, file);
    if (!existsSync(full)) fail(`The judged rows of ${unit} are not in config/showcase.json (its stills have no frames yet) and not at ${file}. Give them with --rows <path>.`);
    text = readFileSync(full, 'utf8');
    rows = JSON.parse(text);
  }
  if (rows.unit !== unit) fail(`${file}: unit is ${JSON.stringify(rows.unit)}, not ${unit}.`);
  if (rows.fps !== config.film.fps) fail(`${file}: fps is ${rows.fps}; frames count at film.fps, ${config.film.fps}.`);
  if (!Array.isArray(rows.stills) || rows.stills.length !== row.stills.length) fail(`${file}: ${row.stills.length} stills are owed (config, units), ${rows.stills?.length ?? 0} are given.`);
  const keys = new Map(config.keys.map((key) => [key.id, key]));
  const seen = new Set();
  const stills = rows.stills.map((still, at) => {
    const where = `${file}, still ${at + 1}`;
    if (!/^[a-z0-9-]+$/.test(still.id ?? '') || seen.has(still.id)) fail(`${where}: id is missing, not plain, or given twice.`);
    seen.add(still.id);
    checkDraw(still, where, config);
    if (!whole(still.frame)) fail(`${where}: frame is not a whole number from 0.`);
    const compare = still.compare ?? 'none';
    if (!COMPARES.includes(compare)) fail(`${where}: compare is one of ${COMPARES.join(', ')}.`);
    if (compare !== 'none' && !keys.has(still.key)) fail(`${where}: key ${JSON.stringify(still.key)} is not an approved key of the config.`);
    for (const region of still.regions ?? []) {
      const box = region.box;
      if (!/^[a-z0-9-]+$/.test(region.name ?? '') || !Array.isArray(box) || box.length !== 4 || box.some((v) => !(v >= 0 && v <= 1)) || box[2] <= box[0] || box[3] <= box[1]) {
        fail(`${where}: a region is { "name": "plain-name", "box": [x0, y0, x1, y1] } in shares of the frame, 0 to 1.`);
      }
    }
    return {
      id: still.id, shows: still.shows ?? row.stills[at].shows, size: still.size, route: still.route ?? '', query: still.query ?? '',
      scale: still.scale ?? config.sizes[still.size].pixelRatio, before: still.before ?? [], frame: still.frame,
      key: compare === 'none' ? null : still.key, compare, regions: still.regions ?? [],
    };
  });
  let clip = null;
  if (rows.clip) {
    const where = `${file}, clip`;
    checkDraw(rows.clip, where, config);
    const first = rows.clip.firstFrame ?? 0;
    if (!whole(first) || !whole(rows.clip.frames) || rows.clip.frames < 1) fail(`${where}: firstFrame and frames are whole numbers, frames at least 1.`);
    const parts = rows.clip.parts ?? [{ name: 'clip', firstFrame: first, frames: rows.clip.frames }];
    let next = first;
    for (const part of parts) {
      if (part.firstFrame !== next || !whole(part.frames) || part.frames < 1) fail(`${where}: the parts do not follow one another from firstFrame with no gap.`);
      next += part.frames;
    }
    if (next !== first + rows.clip.frames) fail(`${where}: the parts hold ${next - first} frames, the clip ${rows.clip.frames}.`);
    clip = {
      shows: rows.clip.shows ?? row.clip.shows, size: rows.clip.size, route: rows.clip.route ?? '', query: rows.clip.query ?? '',
      scale: rows.clip.scale ?? config.sizes[rows.clip.size].pixelRatio, before: rows.clip.before ?? [], firstFrame: first, frames: rows.clip.frames,
      parts, sheetFrames: rows.clip.sheetFrames ?? 16,
    };
  }
  return { unit, fps: rows.fps, provisional: rows.provisional === true, says: rows.says ?? null, stills, clip, file, from: inConfig ? 'config' : path ? 'the file given by --rows' : 'tools/judged', sha256: sha256(text) };
}

/** The clip's frames a motion sheet is made of: `count` frames evenly spaced over each part, first and last of the part among them. */
export function sheetFramesOf(clip) {
  const frames = new Set();
  const total = clip.frames;
  for (const part of clip.parts) {
    const count = Math.max(2, Math.min(part.frames, Math.round((clip.sheetFrames * part.frames) / total)));
    for (let i = 0; i < count; i += 1) frames.add(part.firstFrame + Math.round((i * (part.frames - 1)) / (count - 1)));
  }
  return [...frames].sort((a, b) => a - b);
}

let builtHash = null;
/** One hash of the built app: every file of dist/, by its path and its bytes. A frame is reused only while this stands. */
export function distHash() {
  if (builtHash) return builtHash;
  const lines = [];
  const walk = (folder) => {
    for (const name of readdirSync(folder).sort()) {
      const full = join(folder, name);
      if (statSync(full).isDirectory()) walk(full);
      else lines.push(`${relative(DIST, full)} ${sha256(readFileSync(full))}`);
    }
  };
  if (!existsSync(join(DIST, 'index.html'))) fail('dist/ is not built. Run `npm run build` first.');
  walk(DIST);
  builtHash = sha256(lines.join('\n'));
  return builtHash;
}

/** What a drawn frame hangs on: the built app, the browser's flags, and how it is asked for. The same key, the same bytes. */
export function reuseKey(draw, frame) {
  return sha256(JSON.stringify({
    dist: distHash(), flags: LAUNCH_FLAGS, size: draw.size, scale: draw.scale, route: draw.route, query: draw.query, before: draw.before, frame,
  }));
}

/** True where the picture and its record are both there, the record holds this key, and the picture's bytes are the record's. */
export function reusable(png, record, key) {
  if (!existsSync(png) || !existsSync(record)) return false;
  try {
    const held = JSON.parse(readFileSync(record, 'utf8'));
    return held.reuseKey === key && held.fileSha256 === sha256(readFileSync(png));
  } catch {
    return false;
  }
}

export const frameName = (frame) => `f${String(frame).padStart(5, '0')}`;
