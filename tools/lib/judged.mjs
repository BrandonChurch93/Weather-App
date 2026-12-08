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
/** The one word a region's `against` may say: our region magnified beside the approved picture whole (tools/crops.py, `AGAINST_WHOLE`). */
export const REGION_AGAINST = 'whole';

function fail(message) {
  throw new Error(message);
}

/** The film's page (D28): its three frames, the units drawn on it, and the count of Part 0's prompt frames. */
export const FILM_SIZES = ['1920x1080', '960x540', '3840x2160'];
export const FILM_UNITS = ['street', 'stage', 'desk'];
export const FILM_ADDRESS = '/film.html?mode=capture&size=desktop';
export const FILM_BUILD = join(WORK, 'film-build');
export const PROMPT_FRAMES = 447;
/** The calls on `window.drawn` a row's `before` may make. A dotted name is walked (`touch.hover`). */
export const BEFORE_CALLS = ['setAddress', 'setMove', 'setCues', 'setHand', 'setReducedMotion', 'touch.hover', 'touch.press'];

/** The film's own frames: its body's seconds at its rate (6,600; frames 0 to 6599). */
export const filmFrames = (config) => config.film.fps * config.film.bodySeconds;
const pageOf = (row) => (row.page === 'film' || (row.page && typeof row.page === 'object' && String(row.page.address ?? '').startsWith('/film.html')) ? 'film' : 'app');
const wordsOf = (row) => row.notDrawable ?? row.notDrawableYet ?? null;

function checkMove(move, where) {
  if (move === undefined || move === null) return null;
  if (typeof move !== 'object' || typeof move.from !== 'string' || typeof move.to !== 'string' || !move.from.startsWith('/') || !move.to.startsWith('/') || typeof move.startedAtBars !== 'number') {
    fail(`${where}: a move is { "from": "/address", "to": "/address", "startedAtBars": number, ... }.`);
  }
  return move;
}

/** A row's own checks: a wrong row stops the tool before a browser opens. */
function checkDraw(row, where, config, page = 'app') {
  for (const name of ['route', 'query']) if (row[name] !== undefined && typeof row[name] !== 'string') fail(`${where}: ${name} is not text.`);
  if (page === 'film') {
    if (!FILM_SIZES.includes(row.size)) fail(`${where}: size is ${JSON.stringify(row.size)}; on the film's page it is one of ${FILM_SIZES.join(', ')}.`);
    if ((row.before ?? []).length > 0 || row.move || row.route || row.query) fail(`${where}: a row of the film's page has no before, move, route or query; the film sets its own address, move and cues.`);
    if (row.scale !== undefined && row.scale !== formatScale(row.size)) fail(`${where}: scale is ${row.scale}; the size ${row.size} is drawn at ${formatScale(row.size)} of 1920x1080. Leave scale out.`);
    return;
  }
  if (!SIZES.includes(row.size)) fail(`${where}: size is ${JSON.stringify(row.size)}; it is one of ${SIZES.join(', ')}.`);
  if (/(^|&)(mode|size)=/.test(row.query ?? '')) fail(`${where}: the query names mode or size; the tool writes those.`);
  if (row.scale !== undefined && !(row.scale > 0 && row.scale <= config.sizes[row.size].pixelRatio)) fail(`${where}: scale is over the size's pixel ratio or not above 0.`);
  for (const step of row.before ?? []) {
    if (!BEFORE_CALLS.includes(step.call) || !Array.isArray(step.args)) fail(`${where}: a "before" step is { "call": ${BEFORE_CALLS.map((call) => `"${call}"`).join(' | ')}, "args": [...] }.`);
  }
  checkMove(row.move, where);
}
const formatScale = (size) => ({ '1920x1080': 1, '960x540': 0.5, '3840x2160': 2 })[size];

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
    rows = { unit, page: row.page, fps: config.film.fps, provisional: false, says: null, stills: row.stills, clip: whole(row.clip?.frames) ? row.clip : null };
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
  // The film's page is named on the unit's rows (`"page": "film"`), or on its stills and its clip, each one.
  const page = pageOf(rows) === 'film' || (Array.isArray(rows.stills) && rows.stills.length > 0 && rows.stills.every((still) => pageOf(still) === 'film')) ? 'film' : 'app';
  if (page === 'app' && [...(rows.stills ?? []), ...(rows.clip ? [rows.clip] : [])].some((one) => pageOf(one) === 'film')) fail(`${file}: some rows name the film's page and some do not; a unit is drawn on one page.`);
  if (page === 'film' && !FILM_UNITS.includes(unit)) fail(`${file}: only ${FILM_UNITS.join(', ')} are drawn on the film's page.`);
  const seen = new Set();
  const stills = rows.stills.map((still, at) => {
    const where = `${file}, still ${at + 1}`;
    if (!/^[a-z0-9-]+$/.test(still.id ?? '') || seen.has(still.id)) fail(`${where}: id is missing, not plain, or given twice.`);
    seen.add(still.id);
    checkDraw(still, where, config, page);
    if (!whole(still.frame)) fail(`${where}: frame is not a whole number from 0.`);
    const count = still.count ?? 'film';
    if (!['film', 'prompt'].includes(count) || (count === 'prompt' && page !== 'film')) fail(`${where}: count is "prompt" only on the film's page (a frame of Part 0, drawn by promptFrame).`);
    if (count === 'prompt' && still.frame >= PROMPT_FRAMES) fail(`${where}: prompt frame ${still.frame} is not one of ${PROMPT_FRAMES} (0 to ${PROMPT_FRAMES - 1}).`);
    if (page === 'film' && count === 'film' && still.frame >= filmFrames(config)) fail(`${where}: film frame ${still.frame} is not one of ${filmFrames(config)}.`);
    const compare = still.compare ?? 'none';
    if (!COMPARES.includes(compare)) fail(`${where}: compare is one of ${COMPARES.join(', ')}.`);
    if (compare !== 'none' && !keys.has(still.key)) fail(`${where}: key ${JSON.stringify(still.key)} is not an approved key of the config.`);
    for (const region of still.regions ?? []) {
      const box = region.box;
      if (!/^[a-z0-9-]+$/.test(region.name ?? '') || !Array.isArray(box) || box.length !== 4 || box.some((v) => !(v >= 0 && v <= 1)) || box[2] <= box[0] || box[3] <= box[1]) {
        fail(`${where}: a region is { "name": "plain-name", "box": [x0, y0, x1, y1] } in shares of the frame, 0 to 1.`);
      }
      // A region may stand against the whole approved picture (tools/crops.py): its one word, on a row that has a picture to stand against.
      if (region.against !== undefined && (region.against !== REGION_AGAINST || compare === 'none')) {
        fail(`${where}: a region's "against" is "${REGION_AGAINST}" and nothing else, on a still that is compared with an approved picture.`);
      }
    }
    const made = {
      id: still.id, shows: still.shows ?? row.stills[at].shows, size: still.size, route: still.route ?? '', query: still.query ?? '',
      scale: page === 'film' ? formatScale(still.size) : still.scale ?? config.sizes[still.size].pixelRatio, before: still.before ?? [], frame: still.frame,
      key: compare === 'none' ? null : still.key, compare, regions: still.regions ?? [],
    };
    // The newer words are held only where a row gives them, so an older row keeps its reuse key.
    if (page === 'film') Object.assign(made, { page, count });
    if (still.move) made.move = still.move;
    if (wordsOf(still)) made.notDrawable = String(wordsOf(still));
    return made;
  });
  let clip = null;
  if (rows.clip) {
    const where = `${file}, clip`;
    checkDraw(rows.clip, where, config, page);
    const first = rows.clip.firstFrame ?? 0;
    if (!whole(first) || !whole(rows.clip.frames) || rows.clip.frames < 1) fail(`${where}: firstFrame and frames are whole numbers, frames at least 1.`);
    if (page === 'film' && first + rows.clip.frames > filmFrames(config)) fail(`${where}: the clip runs past the film's ${filmFrames(config)} frames.`);
    const given = rows.clip.parts ?? [{ name: 'clip', firstFrame: first, frames: rows.clip.frames }];
    let next = first;
    const parts = given.map((part) => {
      if (part.firstFrame !== next || !whole(part.frames) || part.frames < 1) fail(`${where}: the parts do not follow one another from firstFrame with no gap.`);
      next += part.frames;
      const made = { name: part.name, firstFrame: part.firstFrame, frames: part.frames };
      const at = `${where}, part ${part.name}`;
      if (page === 'film' && (part.route !== undefined || part.query !== undefined || part.move || part.steps)) fail(`${at}: a part of a film clip has no route, query, move or steps.`);
      // A part at its own address: where it gives none it takes the clip's.
      for (const name of ['route', 'query']) {
        if (part[name] === undefined) continue;
        if (typeof part[name] !== 'string') fail(`${at}: ${name} is not text.`);
        made[name] = part[name];
      }
      if (/(^|&)(mode|size)=/.test(part.query ?? '')) fail(`${at}: the query names mode or size; the tool writes those.`);
      if (part.move) made.move = checkMove(part.move, at);
      if (part.steps) {
        const steps = part.steps;
        if (typeof steps !== 'object' || !/^[a-z]+$/.test(steps.word ?? '') || !Number.isFinite(steps.from) || !Number.isFinite(steps.to)) fail(`${at}: steps is { "word": "step", "from": 0, "to": 24 }.`);
        if (part.move) fail(`${at}: a part is drawn by a move or by steps, not both.`);
        if (new RegExp(`(^|&)${steps.word}=`).test(part.query ?? rows.clip.query ?? '')) fail(`${at}: the query already names ${steps.word}; steps writes it.`);
        made.steps = { word: steps.word, from: steps.from, to: steps.to };
      }
      if (wordsOf(part)) made.notDrawable = String(wordsOf(part));
      return made;
    });
    if (next !== first + rows.clip.frames) fail(`${where}: the parts hold ${next - first} frames, the clip ${rows.clip.frames}.`);
    clip = {
      shows: rows.clip.shows ?? row.clip.shows, size: rows.clip.size, route: rows.clip.route ?? '', query: rows.clip.query ?? '',
      scale: page === 'film' ? formatScale(rows.clip.size) : rows.clip.scale ?? config.sizes[rows.clip.size].pixelRatio, before: rows.clip.before ?? [], firstFrame: first, frames: rows.clip.frames,
      parts, sheetFrames: rows.clip.sheetFrames ?? 16,
    };
    if (page === 'film') clip.page = page;
    if (rows.clip.move) clip.move = rows.clip.move;
    if (wordsOf(rows.clip)) clip.notDrawable = String(wordsOf(rows.clip));
  }
  // A still of a film unit may lie outside its unit's clip (ruled, D253 e): not refused, said in plain words.
  for (const still of stills) {
    if (page !== 'film' || !clip || still.count === 'prompt') continue;
    const last = clip.firstFrame + clip.frames - 1;
    if (still.frame < clip.firstFrame || still.frame > last) still.outsideClip = `film frame ${still.frame} lies outside the unit's clip (film frames ${clip.firstFrame} to ${last})`;
  }
  for (const still of stills) if (still.count === 'prompt') still.outsideClip = `prompt frame ${still.frame} of ${PROMPT_FRAMES}: Part 0, before film frame 0, outside the unit's clip and the film's own frames`;
  return { unit, page, fps: rows.fps, provisional: rows.provisional === true, says: rows.says ?? null, stills, clip, file, from: inConfig ? 'config' : path ? 'the file given by --rows' : 'tools/judged', sha256: sha256(text) };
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

/** The part of the clip a frame lies in. */
export const partOf = (clip, frame) => clip.parts.find((part) => frame >= part.firstFrame && frame < part.firstFrame + part.frames) ?? null;

/**
 * How one frame of a clip is drawn: the clip's own address, or its part's where the part gives one; by the part's
 * move, by the part's stepped word (one address a frame, the word spread evenly from `from` to `to` over the part's
 * frames, to the nearest whole number), or by its frame number alone. One object a part (or a stepped frame), so
 * frames drawn alike share a page.
 */
const partDraws = new WeakMap();
export function drawOfFrame(clip, frame) {
  const part = partOf(clip, frame);
  if (!part || (part.route === undefined && part.query === undefined && !part.move && !part.steps && !part.notDrawable)) return clip;
  if (!partDraws.has(part)) {
    const draw = { ...clip, route: part.route ?? clip.route, query: part.query ?? clip.query, part: part.name };
    delete draw.parts;
    delete draw.move;
    if (part.move ?? clip.move) draw.move = part.move ?? clip.move;
    if (part.notDrawable ?? clip.notDrawable) draw.notDrawable = part.notDrawable ?? clip.notDrawable;
    if (part.steps) draw.steps = part.steps;
    partDraws.set(part, draw);
  }
  return partDraws.get(part);
}
/** The value of a part's stepped word on a frame. */
export function stepAt(part, frame) {
  const share = part.frames > 1 ? (frame - part.firstFrame) / (part.frames - 1) : 0;
  return Math.round(part.steps.from + (part.steps.to - part.steps.from) * share);
}

const builtHashes = new Map();
function folderHash(root, index, words) {
  if (builtHashes.has(root)) return builtHashes.get(root);
  const lines = [];
  const walk = (folder) => {
    for (const name of readdirSync(folder).sort()) {
      const full = join(folder, name);
      if (statSync(full).isDirectory()) walk(full);
      else lines.push(`${relative(root, full)} ${sha256(readFileSync(full))}`);
    }
  };
  if (!existsSync(join(root, index))) fail(words);
  walk(root);
  builtHashes.set(root, sha256(lines.join('\n')));
  return builtHashes.get(root);
}
/** One hash of the built app: every file of dist/, by its path and its bytes. A frame is reused only while this stands. */
export const distHash = () => folderHash(DIST, 'index.html', 'dist/ is not built. Run `npm run build` first.');
/** The same of the film's page, out/work/film-build/ (built by `node tools/film.mjs --build-only`, never `npm run build`: D28). */
export const filmHash = () => folderHash(FILM_BUILD, 'film.html', 'The film\'s page is not built. Run `flock /tmp/heavy.lock node tools/film.mjs --build-only` first.');
/** The build a row is drawn from. */
export const builtHashOf = (draw) => (draw.page === 'film' ? filmHash() : distHash());

/** What a drawn frame hangs on: the built app, the browser's flags, and how it is asked for. The same key, the same bytes. */
export function reuseKey(draw, frame) {
  const key = { dist: builtHashOf(draw), flags: LAUNCH_FLAGS, size: draw.size, scale: draw.scale, route: draw.route, query: draw.query, before: draw.before, frame };
  // The newer words enter the key only where a row holds them: a row without them keeps the key it had.
  if (draw.page === 'film') Object.assign(key, { page: 'film', count: draw.count ?? 'film' });
  if (draw.move) key.move = draw.move;
  if (draw.steps) key.steps = draw.steps;
  return sha256(JSON.stringify(key));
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
