// npm run weigh [-- --only now,map] [--sizes desktop,iphone] [--fresh] [--whole]
// The kit's `bundle` check (kit/03-METHOD.md line 384: "`bundle` asserts the three load sizes"; the limits stand on
// line 365 and in config/showcase.json, perf.firstPaintMb and perf.loadedMb): what a page truly asks, weighed.
// hostcheck weighs the program by reading the folder; this opens the built app as a visitor's page and hears
// every request it makes, so a file shipped as data (JSON as written, a picture, a font) is counted where it is
// asked. Run `npm run build` first. One headless browser: run it under the lock,
// `flock /tmp/heavy.lock npm run weigh`.
//
// The pages: Now, Map, Storm and Places on Desktop, iPad and iPhone, twelve live pages (no capture word, no word
// of a level), each a fresh browser context with nothing kept from the one before. They are opened on the
// Showcase data (`data=showcase`), which the page's own files answer: a visitor's page on live data asks the
// weather service outside instead, and those bytes are not the host's.
//
// For every file asked: the bytes as written, the bytes by gzip level 9 of the file alone, and the bytes a host
// sends, which are the judged ones (the lead's ruling of Dec 7, 2026): gzip for the text kinds (js, mjs, css, html,
// json, svg, txt, map), as written for every other kind. A file asked twice is weighed once.
//
// The marks, read in the page's own clock every 50 ms (so a request begun within 50 ms after a mark may be
// counted before it: the sum can only be too large by that, never too small):
//   the first paint, where a cover stands over the page (index.html's `#pre`, src/app/preloader.ts; the lead's
//     ruling of Dec 8, 2026, 8:12 AM MT: kit/03-METHOD.md line 365 names two marks with two limits, so with a
//     cover the visitor's first paint is the cover's): the browser's own `first-paint` entry, not a 50 ms read,
//     with the cover found standing in the document when the entry is handed (the same turn of the display).
//     What was asked up to it is JUDGED against perf.firstPaintMb. What was asked behind the cover, up to the
//     world's first frame, is then JUDGED against perf.loadedMb of the size, and printed once more as a line of
//     its own with how many times the first paint's limit it is (kit/05-ARCHITECTURE.md line 69 puts the map's
//     relief after the first frame: the line shows what a list holds before it).
//   the first frame: `window.drawn.info().framesDrawn >= 1`. Where no cover stands it is the first paint: what
//     was asked up to it is JUDGED against perf.firstPaintMb.
//   the cover's end, where the page has a preloader (`window.drawn.preloader`): `preloader().ended === true` and
//     `.coverMet === true`. What was asked up to it is JUDGED against perf.loadedMb of the size.
//   where the page has no preloader: the opening's end, `info().opening === null` after the first frame. What was
//     asked up to it is PRINTED AND NOT JUDGED, and the line says the cover's mark waits for the frame's head.
//   `--whole`: the page also waits for `window.drawn.warm().after.ended === true` (the second list's end, minutes
//     on the software card) and prints what was asked up to it. Ask it of one page: `--only now --sizes desktop`.
// And the whole folder, every file of the build by the same rule of bytes, is JUDGED against perf.loadedMb of
// each size: where the folder is under the limit nothing a page asks later can pass it.
//
// The later mark is waited for by the page's own beats, not by the wall: a live frame carries the opening on by
// no more than its cap, so the opening's 8 beats are 80 frames at the least, and on a card whose frame takes
// seconds that is minutes (MEASURED Dec 7, 2026, on the software card: Desktop Storm's opening ended 273.1 s
// after the page began, at frame 86; Desktop Now's at 230.0 s; iPad Storm's at 235.6 s). The wait gives up when
// the opening has run past twice its own length in beats, when the page has drawn no frame for `--stall-seconds`
// (180), or at the wall's cap `--later-seconds` (900), and the line says which.
//
// The software card's page asks the same files as a real one, so the bytes are true here. Its seconds are this
// card's alone: the line prints them beside each mark, in the page's own clock from its start, and judges none.
// On that card a page takes about four to five minutes, the twelve about 50: weigh a page or a size at a call so
// the lock is given back between,
// `for size in desktop ipad iphone; do flock /tmp/heavy.lock npm run weigh -- --sizes $size; done`, and then
// `npm run weigh` prints all twelve lines from the kept records. A page's record is kept in out/work/weigh/ by
// the hash of the built app and is not drawn again until the build changes (`--fresh` draws it anyway), so a run
// that is stopped goes on where it was.
// Exit 0: every judged sum is inside its limit, a first frame was drawn on every page, no page asked outside its
// own origin and none threw. Exit 1: otherwise, each by its page's name.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, normalize, relative } from 'node:path';
import { DIST, LAUNCH_FLAGS, withApp } from './lib/browser.mjs';
import { readJson, sha256 } from './lib/facts.mjs';
import { SIZES, distHash } from './lib/judged.mjs';
import { WORK, arg, flag, writeJson } from './lib/record.mjs';
import { askedBy, judgePage, sumOf, weighFile } from './lib/weigh.mjs';

/** The pages weighed, each at its address in the app. */
export const PAGES = [
  { name: 'now', title: 'Now', route: '' },
  { name: 'map', title: 'Map', route: 'map' },
  { name: 'storm', title: 'Storm', route: 'storm' },
  { name: 'places', title: 'Places', route: 'places' },
];
/** The cover's id in index.html: `PRELOADER_ID` of src/app/preloader.ts (tests/tools-weigh.test.mjs holds the two together). */
export const COVER_ID = 'pre';
/** How often the page reads its marks, milliseconds. */
const MARK_EVERY_MS = 50;
/**
 * The most a page is given: to its first frame; from there to the later mark, the wall's cap on a wait that is
 * bound by the page's own beats; with no frame drawn; and to the second list's end.
 */
const FIRST_SECONDS = Number(arg('first-seconds', 240));
const LATER_SECONDS = Number(arg('later-seconds', 900));
const STALL_SECONDS = Number(arg('stall-seconds', 180));
const WHOLE_SECONDS = Number(arg('whole-seconds', 1500));
/** The opening is given up when it has run this many times its own length in beats and has not ended. */
const MOST_OF_LENGTH = 2;
/** How often the tool asks the page for its marks while it waits on the later one, milliseconds. */
const ASK_MS = 250;
/** After a mark, how long the tool waits with no request in flight before it reads, and the most it waits. */
const QUIET_MS = 500;
const MOST_QUIET_MS = 15000;

const config = readJson('config/showcase.json');
const only = arg('only') ? arg('only').split(',') : null;
const sizes = arg('sizes') ? arg('sizes').split(',') : SIZES;
const whole = flag('whole');
if (only) for (const name of only) if (!PAGES.some((page) => page.name === name)) { console.error(`Not a page of the weigh: ${name}. The pages: ${PAGES.map((page) => page.name).join(', ')}.`); process.exit(1); }
for (const size of sizes) if (!SIZES.includes(size)) { console.error(`Not a size: ${size}. Use ${SIZES.join(', ')}.`); process.exit(1); }
const pages = PAGES.filter((page) => !only || only.includes(page.name));

// Every file of the build and its weight, read once.
const under = (dir) => readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).flatMap((entry) => (entry.isDirectory() ? under(join(dir, entry.name)) : [join(dir, entry.name)]));
const weights = new Map(under(DIST).map((file) => { const name = relative(DIST, file).split('\\').join('/'); return [name, weighFile(name, readFileSync(file))]; }));
const folder = sumOf([...weights.values()]);
/** The file a path of the page's origin is answered with, as the host and tools/lib/browser.mjs's server do: a path that is no file gets the app. */
const fileOf = (path) => {
  const file = join(DIST, normalize(decodeURIComponent(path)));
  return file.startsWith(DIST) && existsSync(file) && !statSync(file).isDirectory() ? relative(DIST, file).split('\\').join('/') : 'index.html';
};

/** Runs in the page before any of its own: the marks, in the page's clock. */
const MARKS = `(() => {
  const marks = window.__weigh = { first: null, later: null, laterBy: null, whole: null, preloader: false, firstSeconds: null, laterSeconds: null, laterFrame: null, frames: 0, frameSeconds: 0, beats: null, lengthBeats: null, paint: null, paintSeconds: null, cover: false };
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name !== 'first-paint' || marks.paint !== null) continue;
        marks.paint = performance.timeOrigin + entry.startTime;
        marks.paintSeconds = entry.startTime / 1000;
        const cover = document.getElementById('${COVER_ID}');
        const box = cover ? cover.getBoundingClientRect() : null;
        marks.cover = box !== null && box.width > 0 && box.height > 0;
      }
    }).observe({ type: 'paint', buffered: true });
  } catch (error) { marks.error = String(error); }
  const read = () => {
    try {
      const drawn = window.drawn;
      const info = drawn && typeof drawn.info === 'function' ? drawn.info() : null;
      const seconds = performance.now() / 1000;
      const now = performance.timeOrigin + performance.now();
      if (info && info.framesDrawn !== marks.frames) { marks.frames = info.framesDrawn; marks.frameSeconds = seconds; }
      if (info && info.opening && typeof info.opening.beats === 'number') marks.beats = info.opening.beats;
      if (info && info.opening && typeof info.opening.lengthBeats === 'number') marks.lengthBeats = info.opening.lengthBeats;
      if (info && marks.first === null && info.framesDrawn >= 1) { marks.first = now; marks.firstSeconds = seconds; }
      const was = marks.later;
      if (drawn && typeof drawn.preloader === 'function') {
        marks.preloader = true;
        const cover = drawn.preloader();
        if (marks.first !== null && marks.later === null && cover && cover.ended === true && cover.coverMet === true) { marks.later = now; marks.laterBy = 'cover'; }
      } else if (info && marks.first !== null && marks.later === null && info.opening === null) { marks.later = now; marks.laterBy = 'opening'; }
      if (was === null && marks.later !== null) { marks.laterSeconds = seconds; marks.laterFrame = marks.frames; }
      if (marks.whole === null && drawn && typeof drawn.warm === 'function') { const warm = drawn.warm(); if (warm && warm.after && warm.after.ended === true) marks.whole = now; }
    } catch (error) { marks.error = String(error); }
  };
  setInterval(read, ${MARK_EVERY_MS});
})();`;

async function weighPage(browser, origin, size, page) {
  const preset = config.sizes[size];
  const context = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: 1 });
  await context.addInitScript(MARKS);
  const tab = await context.newPage();
  const errors = [];
  const outside = [];
  const heard = [];
  let flying = 0, lastMove = Date.now();
  tab.on('pageerror', (error) => errors.push(String(error).slice(0, 300)));
  const done = () => { flying -= 1; lastMove = Date.now(); };
  context.on('request', (request) => {
    const url = request.url();
    if (url.startsWith('data:') || url.startsWith('blob:')) return;
    flying += 1; lastMove = Date.now();
    if (!url.startsWith(origin)) { outside.push(url); return; }
    heard.push({ request, name: fileOf(new URL(url).pathname), method: request.method(), at: Date.now() });
  });
  context.on('requestfinished', done);
  context.on('requestfailed', done);
  const address = `/index.html?data=showcase&size=${size}${page.route ? `#/${page.route}` : ''}`;
  const mark = (name, seconds) => tab.waitForFunction((which) => window.__weigh && window.__weigh[which] !== null, name, { timeout: seconds * 1000, polling: 100 }).then(() => true, () => false);
  // The later mark, by the page's own beats: over when the mark is set; given up, with the reason, when the opening
  // has run past its own length, when no frame has been drawn for the stall, or at the wall's cap.
  const later = async () => {
    const from = Date.now();
    for (;;) {
      const now = await tab.evaluate(() => ({ ...window.__weigh, seconds: performance.now() / 1000 }));
      if (now.later !== null) return null;
      const at = `${now.beats === null ? '' : `at beat ${now.beats.toFixed(1)}${now.lengthBeats === null ? '' : ` of ${now.lengthBeats}`}, `}frame ${now.frames}, ${now.seconds.toFixed(1)} s`;
      if (now.beats !== null && now.lengthBeats !== null && now.beats > now.lengthBeats * MOST_OF_LENGTH) return `${at}: its beats ran past ${MOST_OF_LENGTH} times its length`;
      if (now.seconds - now.frameSeconds > STALL_SECONDS) return `${at}: the page drew no frame for ${STALL_SECONDS} s`;
      if (Date.now() - from > LATER_SECONDS * 1000) return `${at}: the wall's cap of ${LATER_SECONDS} s`;
      await new Promise((wait) => setTimeout(wait, ASK_MS));
    }
  };
  const quiet = async () => { const from = Date.now(); while ((flying > 0 || Date.now() - lastMove < QUIET_MS) && Date.now() - from < MOST_QUIET_MS) await new Promise((wait) => setTimeout(wait, 100)); };
  try {
    await tab.goto(`${origin}${address}`, { waitUntil: 'load' });
    const drew = await mark('first', FIRST_SECONDS);
    const gaveUp = drew ? await later() : null;
    if (drew && whole) await mark('whole', WHOLE_SECONDS);
    await quiet();
    const marks = await tab.evaluate(() => window.__weigh);
    // A request's own start, in the same clock as the marks (milliseconds since 1970), where the browser gives it.
    const requests = heard.map((one) => { const start = one.request.timing().startTime; return { name: one.name, method: one.method, at: start > 0 ? start : one.at }; });
    const laterBy = marks.later !== null ? marks.laterBy : marks.preloader ? 'cover' : null;
    return {
      page: page.title, size, address, preloader: marks.preloader, cover: marks.cover, laterBy, markError: marks.error ?? null,
      seconds: { paint: marks.paintSeconds, first: marks.firstSeconds, later: marks.laterSeconds, laterFrame: marks.laterFrame }, gaveUp,
      heard: requests.length, paint: marks.cover ? askedBy(requests, weights, marks.paint) : null, first: askedBy(requests, weights, marks.first), later: askedBy(requests, weights, marks.later), whole: whole ? askedBy(requests, weights, marks.whole) : null,
      paintNames: marks.cover ? requests.filter((request) => request.at <= marks.paint).map((request) => `${request.method} ${request.name}`) : null,
      firstNames: requests.filter((request) => marks.first !== null && request.at <= marks.first).map((request) => `${request.method} ${request.name}`),
      outside, errors,
    };
  } finally {
    await context.close();
  }
}

/** Where the records are kept; `--record` names another folder (the tool's own test does). */
const folderOf = arg('record') ? arg('record') : join(WORK, 'weigh');
mkdirSync(folderOf, { recursive: true });
const key = sha256(JSON.stringify({ dist: distHash(), flags: LAUNCH_FLAGS, marks: MARKS, whole, seconds: [FIRST_SECONDS, LATER_SECONDS, STALL_SECONDS, WHOLE_SECONDS, MOST_OF_LENGTH] }));
const reads = [];
let drawn = 0;
for (const size of sizes) {
  for (const page of pages) {
    const file = join(folderOf, `${size}-${page.name}${whole ? '-whole' : ''}.json`);
    const kept = !flag('fresh') && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
    if (kept && kept.key === key) { reads.push(kept.read); continue; }
    const read = await withApp(({ browser, origin }) => weighPage(browser, origin, size, page));
    writeJson(file, { tool: 'weigh.mjs', key, browser: { flags: LAUNCH_FLAGS }, read });
    reads.push(read);
    drawn += 1;
    // The log of a long run: one line a page as it is weighed, on the error stream so the lines below stay whole.
    console.error(`weigh: ${size} ${page.title} weighed and kept, ${reads.length} of ${sizes.length * pages.length}`);
  }
}

const fails = [];
const lines = [];
const behind = [];
for (const read of reads) {
  const judged = judgePage({ ...read, folder, firstPaintMb: config.perf.firstPaintMb, loadedMb: config.perf.loadedMb[read.size] });
  if (read.markError) judged.fails.push(`${read.size} ${read.page}: the marks could not be read: ${read.markError}`);
  fails.push(...judged.fails);
  lines.push(judged.line);
  if (judged.behind) behind.push(judged.behind);
  console.log(judged.line);
}
// What each page with a cover asks behind it, a line of its own (the lead's ruling of Dec 8, 2026, 8:12 AM MT).
for (const line of behind) console.log(line);
for (const line of fails) console.log(`FAIL  ${line}`);
writeJson(join(folderOf, 'weigh.json'), {
  tool: 'weigh.mjs', key, sizes, pages: pages.map((page) => page.name), whole,
  limits: { firstPaintMb: config.perf.firstPaintMb, loadedMb: config.perf.loadedMb }, folder, reads, lines, behind, fails,
});
const cover = reads.some((read) => read.preloader);
const painted = reads.some((read) => read.cover);
const firstWords = painted ? 'the first paint (the cover\'s where a page has one, the world\'s first frame where it has none)' : 'the first frame';
const loadedWords = painted ? 'the world\'s first frame behind a cover, the cover\'s end and the whole folder' : cover ? 'the cover\'s end and the whole folder' : 'the whole folder (this tree has no preloader: the cover\'s mark waits for the frame\'s head)';
console.log(`weigh (the kit's bundle check): ${reads.length} pages (${drawn} drawn now), judged by the bytes a host sends: ${firstWords} against perf.firstPaintMb ${config.perf.firstPaintMb} MB, ${loadedWords} against perf.loadedMb of the size; ${fails.length} fail`);
process.exit(fails.length === 0 ? 0 : 1);
