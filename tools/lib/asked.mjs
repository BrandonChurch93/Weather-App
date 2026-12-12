// What the pages of a build asked for, and what they never did (`npm run unasked`, tools/unasked.mjs; the lead's ruling of
// Dec 8, 2026, 9:46 AM MT). The build's mark (./build-mark.mjs) proves the code a page ran; it does not prove public/ or
// data/. This is their cover: the shipped folder's files that no page received, by path.
//   - `noteAsked`: every server of the dist (`serveDist` of ./browser.mjs) notes the files it sent, and the process writes
//     them once when it ends: paths only, no body is read. A run that ends red is entered with its exit code. The log is a
//     FOLDER beside the build's tree, <tree>/out/work/asked/, where the dist's parent is a tree (a package.json and a .git);
//     `WEATHER_ASKED=<folder>` names another, for a dist that is no tree's. EACH PROCESS WRITES A FILE OF ITS OWN in it,
//     whole or nothing, and the reader joins them: processes that end together share nothing. It is ONE BUILD'S (the hash
//     of its index.html): a dist built again begins it again. It holds the runs that fed it, by their own words.
//   - `unaskedOf`: the folder's files less the log's. Those meant to be asked outside a walk are one named list, each with
//     its reason in a word (`ASKED_OUTSIDE_A_WALK`); the rest are bare, and are what the tool prints by path.
//   - A list is a verdict only where the log holds the whole walk (`WALK`, the keeper's every address over the world).
// A path asked that the folder does not hold is answered with the app's page, as the host will do; where it has a
// file's ending it is noted apart (`missing`): a page asking for a file that is not shipped.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { ADDRESS_PART_NAMES } from './address-parts.mjs';
import { ROOT } from './facts.mjs';

/** The walk that makes a list a verdict: the run's own words as the log holds them. */
export const WALK = 'tests/every-address.mjs --world';

/**
 * The same walk in its parts (./address-parts.mjs; the lead's ruling of Dec 10, 2026, 7:55 PM MT: over the world the
 * file runs in parts, each a hold of its own): each part's run in its own words.
 */
export const WALK_PARTS = ADDRESS_PART_NAMES.map((part) => `${WALK} --part ${part}`);

/**
 * Whether a log's runs hold the whole walk: the walk in one run, or every part of it. A run that ended red is entered
 * under other words (its exit code after them), so a red part is no part of a walk.
 */
export const walkedBy = (runNames) => runNames.includes(WALK) || WALK_PARTS.every((name) => runNames.includes(name));

/**
 * Files of the folder that are meant to be asked outside a walk: each with its reason in a word, and what asks for it.
 * A row is read against where the file came from (`sourcesOf`) where that is known, else its path in the folder.
 * Named from a measure (Dec 8, 2026, take 118's build, 22 pages: the walk's 17 addresses at Desktop, three on the other
 * sizes, two as a visitor: 85 of 402 files asked), and ruled row by row by the lead (10:13 AM MT). NOT on it, so printed
 * by path: public/land/fine (43 files, 7,889,778 B, that no line of src names); public/fonts/InterVariable.record.json
 * (read by a test, by no page); and the shipped day's storm cell, data/showcase/day/fields/storms/<cell>/<time>.json
 * (3,145 B): Storm, Warning and the Map opened on that cell asked the storms' index and never the cell's own file.
 */
export const ASKED_OUTSIDE_A_WALK = [
  { match: /^data\/showcase\/kinds\/[^/]+\//, why: 'kind', note: 'a kind\'s own set: asked when an address names a kind (npm run kinds-sheet asks every one); the walk stands on the shipped day' },
  { match: /^data\/showcase\/day\/fields\/forecast\/[^/]+\/(temp|cloud|wind|pres)-f\d+\.png$/, why: 'hour', note: 'a field\'s picture of a later step: asked when the hour moves (time= in an address, the Map\'s time bar); the walk stands at one hour' },
  { match: /^(licences\/|fonts\/LICENSE\.txt$)/, why: 'licence', note: 'a licence\'s text, carried for the reader of the folder: no line of src names it and no page asks for it' },
  { match: /^(land\/first\.png|sw\.js)$/, why: 'visitor', note: 'the small first body, and the site\'s worker (public/sw.js): asked by a visitor\'s page (tests/opening-tap.mjs, scripts/land/first-visit.mjs; the worker is registered by src/data/browser.ts), not by a page in capture' },
];

const sha256 = (data) => createHash('sha256').update(data).digest('hex');
/** A build by one hash: its index.html's, which names its scripts by their own. */
export const indexOf = (dist) => (existsSync(join(dist, 'index.html')) ? sha256(readFileSync(join(dist, 'index.html'))) : null);

/**
 * Where a dist's log lives, a FOLDER: the one `WEATHER_ASKED` names, else beside its tree; null where it is no tree's build.
 * Each process writes a file of its own into it and the reader joins them, so two processes that end together (two chains
 * of a gate) share nothing: neither can drop the other's lines.
 */
export function askedLogOf(dist) {
  if (process.env.WEATHER_ASKED) return process.env.WEATHER_ASKED;
  const top = dirname(dist);
  return existsSync(join(top, 'package.json')) && existsSync(join(top, '.git')) ? join(top, 'out', 'work', 'asked') : null;
}

/** A run in its own words: the script from the repo's root and what it was called with. */
export const runName = () => [relative(ROOT, process.argv[1] ?? ''), ...process.argv.slice(2)].join(' ');

/** The files of a log's folder that read whole, each `{ dist, index, at, run, asked, missing }`. A write in hand (`.part`) is no file of it. */
function partsOf(log) {
  if (!log || !existsSync(log) || !statSync(log).isDirectory()) return [];
  const parts = [];
  for (const name of readdirSync(log).sort()) {
    if (!name.endsWith('.json')) continue;
    try {
      const one = JSON.parse(readFileSync(join(log, name), 'utf8'));
      if (one && typeof one.index === 'string' && typeof one.run === 'string' && Array.isArray(one.asked)) parts.push({ ...one, name });
    } catch { /* a file that does not read is no part of the log */ }
  }
  return parts;
}

/**
 * A log as it stands, joined from its processes' files, or null where there is none:
 * `{ dist, index, runs: { <run>: <times> }, asked: [paths], missing: [paths] }`. It is ONE BUILD'S: the build of the file
 * written last (files of a build before it, not yet cleared, are not read).
 */
export function readAsked(log) {
  const parts = partsOf(log);
  if (parts.length === 0) return null;
  const last = parts.reduce((a, b) => ((b.at ?? 0) >= (a.at ?? 0) ? b : a));
  const ours = parts.filter((one) => one.index === last.index && one.dist === last.dist);
  const runs = {};
  for (const one of ours) runs[one.run] = (runs[one.run] ?? 0) + 1;
  return {
    dist: last.dist, index: last.index, runs,
    asked: [...new Set(ours.flatMap((one) => one.asked))].sort(),
    missing: [...new Set(ours.flatMap((one) => one.missing ?? []))].sort(),
  };
}

/**
 * Writes what a process's servers sent as a file of its own in the dist's log: whole or nothing (written beside as
 * `.part`, then renamed), and shared with no other process. Files of another build than the folder holds now are cleared:
 * a dist built again begins the log again. Never ends a run: a log that cannot be written is said in one line on the
 * error stream.
 */
export function noteAsked(dist, asked, missing = new Set(), { log = askedLogOf(dist), run = runName() } = {}) {
  if (!log) return null;
  try {
    const index = indexOf(dist);
    mkdirSync(log, { recursive: true });
    for (const one of partsOf(log)) {
      if (one.index === index && one.dist === dist) continue;
      try { unlinkSync(join(log, one.name)); } catch { /* another process cleared it first */ }
    }
    const mine = { dist, index, at: Date.now(), run, asked: [...asked].sort(), missing: [...missing].sort() };
    const file = join(log, `${String(mine.at).padStart(14, '0')}-${process.pid}.json`);
    writeFileSync(`${file}.part`, `${JSON.stringify(mine, null, 1)}\n`);
    renameSync(`${file}.part`, file);
    return mine;
  } catch (error) {
    console.error(`The log of what this build's pages asked could not be written (${log}): ${error.message}`);
    return null;
  }
}

/** Every file of a folder, by its path from the folder and its bytes, sorted. */
export function folderFiles(dist) {
  const files = [];
  const walk = (folder) => {
    for (const name of readdirSync(folder).sort()) {
      const full = join(folder, name);
      const stat = statSync(full);
      if (stat.isDirectory()) walk(full);
      else files.push({ path: relative(dist, full).split('\\').join('/'), bytes: stat.size });
    }
  };
  walk(dist);
  return files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

/**
 * Where the folder's files came from, as the build's own lists of the shipped sets say it (dist/assets/shipped*.js, written
 * by vite from src/data/shippedList.ts and its fellows: `"<path from the repo's root>":new URL(\`<file>\`,import.meta.url)`):
 * a Map of the file's path in the folder to its path in the repo. A set's file carries a hashed name in the folder
 * (assets/denver-co-<hash>.json), so its own name does not say whose it is; this does. Empty where the folder has no such list.
 */
export function sourcesOf(dist) {
  const sources = new Map();
  const assets = join(dist, 'assets');
  if (!existsSync(assets)) return sources;
  for (const name of readdirSync(assets).sort()) {
    if (!/^shipped[A-Za-z]*-[^.]+\.js$/.test(name)) continue;
    const text = readFileSync(join(assets, name), 'utf8');
    for (const [, from, file] of text.matchAll(/"([^"]+)":new URL\(["'`]([^"'`]+)["'`],import\.meta\.url\)/g)) {
      const path = `assets/${file}`;
      if (!sources.has(path)) sources.set(path, from);
    }
  }
  return new Map([...sources].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)));
}

/**
 * The folder's files less those asked: `asked` in count and bytes, the unasked that the list names (with the reason), and
 * the bare rest. A row of the list is read against where the file came from (`sources`, `from`) where that is known, else
 * against its path in the folder.
 */
export function unaskedOf(files, asked, list = ASKED_OUTSIDE_A_WALK, sources = new Map()) {
  const got = files.filter((file) => asked.has(file.path));
  const listed = [];
  const bare = [];
  for (const file of files) {
    if (asked.has(file.path)) continue;
    const from = sources.get(file.path);
    const named = from === undefined ? file : { ...file, from };
    const row = list.find((one) => one.match.test(from ?? file.path));
    if (row) listed.push({ path: file.path, bytes: file.bytes, why: row.why, ...(from === undefined ? {} : { from }) });
    else bare.push(named);
  }
  return { asked: { files: got.length, bytes: got.reduce((sum, file) => sum + file.bytes, 0) }, listed, bare };
}
