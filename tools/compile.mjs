// npm run compile                                   the gate's set on desktop, ipad and iphone
// npm run compile -- --whole                        the whole set: every step and every live level
// npm run compile -- --sizes desktop --only kinds   a part of it (names of `--list`; the count of texts is then not whole)
// npm run compile -- --size desktop --query "kind=rain" [--route map] [--frame 120]   one address, as a seat asks it
//   (with COMPILE_AT=1 one address prints first `at <path?query#route>`, as the page itself says it when read: D1166)
// npm run compile -- --list                         the set
// npm run compile -- --whole --full-pixels --only <the walk's parts>   the capture walks at each size's own pixels (the proof's other half)
// npm run compile -- --whole --same-as-full         the proof: the walks at pixel ratio 1 against the same at full pixels; draws nothing
//
// The compile read over a set of pages (tools/lib/links.mjs): what the graphics driver said of every program the
// built app links. A shader that does not compile throws nothing, draws nothing and passes a build; this asks
// the driver. For each size one capture walks the set (every kind, every screen, the Map's layers, Storm, Places,
// the close view, the raw view, a move, a fade, a strike) on one page, then the live pages are opened (each level,
// and one with no word of a level, where the probe runs), since a live page holds what a capture never makes.
// After each step the programs linked so far are counted.
//
// THE WALK IS DRAWN AT PIXEL RATIO 1 (the lead's ruling of Dec 8, 2026, 11:25 AM MT), in the size's own viewport:
// the read asks the driver and reads no pixel, and the pixels are what a step costs on the software card. Its proof
// is `--same-as-full`: each walk's linked texts the same TO THE LETTER (by the hash of each text's two sources) as
// the walk at the size's own pixels (`--full-pixels`, kept beside it as <size>...-full.json) of the same built app;
// exit 0 the same, 1 not or not drawn.
// The live pages were at ratio 1 before and are not touched. Each page's record says the ratio as the page read it.
//
// How the set is known to be whole: every string of shader text under src/ (as `npm run strict` finds them) is cut
// into its pieces (tools/lib/strict.mjs, `shaderPieces`), and every piece must be found in the text of a shader the
// page handed to the driver. A text none of whose pieces reached the driver is NOT REACHED: the set has a hole (or
// the text is dead), and the run ends 1 until an address is added to the set (tools/lib/compile-set.mjs) or the
// text is entered in NOT_LINKED here with its reason.
// Both sides of that search are put into one spelling of numbers first (the lead's word of Dec 11, 2026, 8:16 AM
// MT): the product's build writes a number without its zeros (`0.0` is `0.`, tools/lib/lean.mjs, `zeros`), so the
// piece of src/ and the driver's text each go through `leanZeros` before the white space is taken out
// (`zeroless` of `shaderPieces`; the page's side in `KEEP_TEXTS` below). Searched letter for letter as
// written, a piece with a number in it is never found in a build made lean (`d.y>=0.0?` of src/ is `d.y>=0.?` in
// the build): 50 texts read as NOT REACHED on the dry tip 9456cdc0 by that search.
//
// TWO SETS FROM ONE LIST (the lead's ruling of Dec 7, 2026, 12:48 PM MT). The whole set is every step and every
// live level; it runs at each join's whole check and whenever a head changes a shader's text or a door, and has no
// limit of its own. The gate's set is the whole set less the names of LET_OUT (tools/lib/compile-set.mjs: a step
// that linked no text new on any size, a live level that linked the same texts as the level kept), each written
// there with its date and its measure. Both count every shader text of src/, so a gate's set with a hole fails;
// and the whole set proves the list each time: a name let out that links a text no kept step links FAILS BY NAME.
//
// THE BUILT TEXT IS READ FOR BARE CALLS (the lead's ruling of Dec 10, 2026, 7:55 PM MT, (f); tools/lib/strict.mjs,
// net 2): every shader text a page hands the driver is kept as handed and read for a bare pow, normalize, asin, acos
// or atan, whatever string of src/ it came from (`npm run strict` reads src/ as written and cannot follow every
// `${...}`). three's own text is let out BY EXACT TEXT ONLY, row by row (tools/lib/three-rows.mjs), and counted on
// the line "three's own text: N rows blanked". A bare call in any other row fails the run, by its page and its row.
//
// One JSON line a page on stdout, then the whole; a record in out/work/compile/. A size whose record still matches
// (the built app, the set, the flags) is kept and not drawn again (`--fresh` draws it anyway), so a run that is
// stopped goes on where it was.
// Exit 0: every program compiled and linked, at least one was linked on every page, no page error stood, no call
// went outside, and every shader text of src/ was reached. Exit 2: no program, page or text failed and the list of
// what is let out is stale (a name let out links a text no kept step links, or is no step of the set); the last
// line ends THE LIST IS STALE with the names. Exit 1: otherwise. Each name let out carries the tree it was last
// proven on, and a line before the last says how many of the lead's takes this tree stands past it.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LAUNCH_FLAGS, formatFor, openCapture, withApp } from './lib/browser.mjs';
import { CAPTURE_PIXEL_RATIO, LET_OUT, LIVE, ONCE, TAKE_SUBJECT, aimWords, captureFormat, endOf, gateOf, judge, provenWords, sameLinked, setOf, takeOf } from './lib/compile-set.mjs';
import { ROOT, readJson, sha256 } from './lib/facts.mjs';
import { distHash } from './lib/judged.mjs';
import { LINK_HOOK, readLinks } from './lib/links.mjs';
import { WORK, arg, flag, writeJson } from './lib/record.mjs';
import { leanZeros } from './lib/lean.mjs';
import { renameWords, treeNames, wordsOf } from './lib/shader-names.mjs';
import { builtFailLines, scanBuilt, shaderPieces, sourceFiles } from './lib/strict.mjs';
import { THREE_ROWS, threeVersion } from './lib/three-rows.mjs';

const config = readJson('config/showcase.json');
const KINDS = Object.keys(config.kinds);
const SIZES = ['desktop', 'ipad', 'iphone'];
/** The frame whose motion time every address is drawn at, and the frame a single address is drawn at. */
const FRAME = 120;
/**
 * A live page is read when it has drawn this many frames, and is given this long to draw them, ms. Its limit: a
 * live page links on as it goes (its doors, the world behind the stand-ins), for minutes on this machine's
 * software card (a live Storm page on Desktop: 23 programs at frame 2, 31 at frame 23, 134 s in; MEASURED Dec 7,
 * 2026), so what a live page links later than these frames is not read here.
 */
const LIVE_WAIT_MS = 120000;
const LIVE_FRAMES = 6;

/**
 * Shader texts of src/ the set does not reach, each { file, starts, why }: the file, how the text's first piece
 * starts (comments and white space out), and the reason. A text entered here is not asked for; one that is
 * reached after all fails the run until the entry is struck.
 */
const NOT_LINKED = [];

const SET = setOf(KINDS);

const only = arg('only') ? arg('only').split(',') : null;
const sizes = (arg('sizes') ?? arg('size') ?? SIZES.join(',')).split(',');
const one = arg('query') !== null || arg('route') !== null;
const groups = [...new Set(SET.map((step) => step.group)), 'live'];
/** The whole set where it is asked for; else the gate's. */
const wholeSet = flag('whole');
const inSet = (list) => (wholeSet ? list : gateOf(list));
/** The capture walk at each size's own pixels, for the proof of the walk at ratio 1; its records are kept apart. */
const fullPixels = flag('full-pixels');
const full = fullPixels ? '-full' : '';

if (flag('list')) {
  const out = new Set(LET_OUT.map((entry) => entry.name));
  for (const group of groups) console.log(`${group}: ${(group === 'live' ? LIVE : SET.filter((step) => step.group === group)).map((step) => `${step.name}${out.has(step.name) ? ' (let out of the gate\'s set)' : ''}`).join(', ')}`);
  if (ONCE.length > 0) console.log(`once: ${ONCE.map((page) => `${page.name} (${page.size}, for the text ${page.until})`).join(', ')}`);
  process.exit(0);
}
if (only) for (const name of only) if (!groups.includes(name)) { console.error(`Not a part of the set: ${name}. The parts: ${groups.join(', ')}.`); process.exit(1); }
for (const size of sizes) if (!one && !SIZES.includes(size)) { console.error(`Not a size of the set: ${size}. Use ${SIZES.join(', ')}.`); process.exit(1); }

const steps = inSet(SET).filter((step) => !only || only.includes(step.group));
const lives = !only || only.includes('live') ? inSet(LIVE) : [];
/** The pages opened once, where their size is asked for. */
const onces = lives.length > 0 ? ONCE.filter((page) => sizes.includes(page.size)) : [];
/** The name a record is kept under: the whole set's, the gate's, or a part's (which leaves both as they are). */
const kind = only ? '-part' : wholeSet ? '' : '-gate';
// The product ships the names written in shader text alone as two letters (tools/lib/shader-names.mjs). The count
// below puts both sides in that spelling: each piece of src/ and each text the driver was handed. A product built
// with the names as written is counted the same: its long names are spelled short here on both sides.
const NAMES = treeNames(ROOT, sourceFiles().map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') }))).names;
const pieces = shaderPieces(undefined, undefined, (piece) => renameWords(piece, NAMES));

/**
 * Runs in the page before any of its own, after the hook: keeps the text of every shader handed to the driver,
 * comments and all white space out, as `shaderPieces` cuts the text of src/ (`__shaderTexts`: a page opened for one
 * text waits on it); each text once as it was handed (`__shaderRaw`), for the built text's reading of bare calls;
 * and the text with every number written the build's leanest way before the white space goes
 * (`__shaderTextsZeroless`, by `leanZeros` of tools/lib/lean.mjs, the product's own number pass as a spelling: what
 * tests/tools-compile-zeros.test.mjs reads). The count of the shader texts of src/ (`REACHED` below) reads
 * `__shaderRaw` and spells it itself, names first and then numbers. The script stands here, in the tool, because
 * tests/tools-strict-nets.test.mjs reads this file for it; tests/tools-compile-zeros.test.mjs runs it with no browser.
 */
const KEEP_TEXTS = `(() => {
  const leanZeros = ${leanZeros.toString()};
  const kept = new Set();
  const raw = new Set();
  const zeroless = new Set();
  window.__shaderTexts = kept;
  window.__shaderRaw = raw;
  window.__shaderTextsZeroless = zeroless;
  for (const Context of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    if (typeof Context !== 'function') continue;
    const source = Context.prototype.shaderSource;
    Context.prototype.shaderSource = function shaderSource(shader, text) {
      raw.add(String(text));
      const plain = String(text).replace(/\\/\\*[\\s\\S]*?\\*\\//g, ' ').replace(/\\/\\/[^\\n]*/g, ' ');
      kept.add(plain.replace(/\\s+/g, ''));
      zeroless.add(leanZeros(plain).replace(/\\s+/g, ''));
      return source.call(this, shader, text);
    };
  }
})();`;

/**
 * Which pieces the page's shaders hold: for each text of src/, for each of its pieces, true or false. Both sides are
 * in the one spelling of numbers and of names (`zeroless`): the piece of src/, and each text the driver was handed
 * (`__shaderRaw`), put here through the same passes in the same order: notes out, names, numbers, white space out.
 */
const REACHED = `(all, names) => {
  const leanZeros = ${leanZeros.toString()};
  const wordsOf = ${wordsOf.toString()};
  const renameWords = ${renameWords.toString()};
  const texts = [...(window.__shaderRaw ?? [])].map((text) => leanZeros(renameWords(text.replace(/\\/\\*[\\s\\S]*?\\*\\//g, ' ').replace(/\\/\\/[^\\n]*/g, ' '), names, wordsOf)).replace(/\\s+/g, ''));
  return all.map((list) => list.map((piece) => texts.some((text) => text.includes(piece))));
}`;
const piecesReached = (page) => page.evaluate(`(${REACHED})(${JSON.stringify(pieces.map((text) => text.zeroless))}, ${JSON.stringify(NAMES)})`);

/** The built text's reading of a page: its texts as handed, read for bare calls, three's own rows blanked by exact text. */
const bareOf = async (page) => scanBuilt(await page.evaluate(() => [...(window.__shaderRaw ?? [])]), THREE_ROWS.map((entry) => entry.row));
/** The reading's lines over pages: the fails by page, and the count of three's rows blanked (each row once, and its places). */
function bareLines(pages) {
  const rows = new Set();
  let places = 0;
  let texts = 0;
  const fails = [];
  for (const page of pages) {
    texts += page.bare.texts;
    for (const one of page.bare.blanked) { rows.add(one.row); places += one.in; }
    fails.push(...builtFailLines(page.page, page.bare));
  }
  return { fails, line: `three's own text: ${rows.size} rows blanked (in ${places} places of ${texts} texts handed to the driver; each by its exact text, of the ${THREE_ROWS.length} rows of tools/lib/three-rows.mjs, three ${threeVersion()})` };
}

const told = (links, before) => ({ programs: links.programs, texts: links.texts.length, newTexts: links.texts.length - before });

/** One capture of a size, walking the steps. */
async function walk(browser, origin, size) {
  const began = Date.now();
  const app = await openCapture(browser, origin, captureFormat(formatFor(config, size), { fullPixels }), `kind=${KINDS[0]}`, '', KEEP_TEXTS);
  const ratio = await app.page.evaluate(() => window.devicePixelRatio);
  const bars = await app.page.evaluate((n) => window.drawn.barsOfFrame(n), FRAME);
  const walked = [];
  let before = 0;
  for (const step of steps) {
    const started = Date.now();
    await app.page.evaluate(async ({ step: at, bars: time }) => {
      if (at.cue) window.drawn.setCues([{ ...at.cue, atBars: time }]);
      if (at.move) await window.drawn.setMove({ ...at.move, startedAtBars: time }, null, time + at.beats / 4); // four beats to the bar
      else await window.drawn.setAddress(at.address, null, time + (at.laterBars ?? 0));
      await window.drawn.pixelHash();
      if (at.cue) window.drawn.setCues(null);
    }, { step, bars });
    const links = await readLinks(app.page);
    walked.push({ name: step.name, ...told(links, before), seconds: (Date.now() - started) / 1000 });
    before = links.texts.length;
  }
  const links = await readLinks(app.page);
  const reached = await piecesReached(app.page);
  const bare = await bareOf(app.page);
  const out = { page: `${size} capture`, size, ratio, programs: links.programs, lost: links.lost, texts: links.texts, bad: links.bad, errors: [...app.errors], outside: [...app.outside], steps: walked, reached, bare, seconds: (Date.now() - began) / 1000 };
  await app.close();
  return out;
}

/** One live page of a size (tools/lib/compile-set.mjs, LIVE), on Showcase data: no call outside. */
async function livePage(browser, origin, size, live) {
  const began = Date.now();
  const preset = config.sizes[size];
  const context = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: 1 });
  await context.addInitScript(LINK_HOOK);
  await context.addInitScript(KEEP_TEXTS);
  const page = await context.newPage();
  const errors = [];
  const outside = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(origin) && !url.startsWith('data:') && !url.startsWith('blob:')) outside.push(url);
  });
  await page.goto(`${origin}/index.html?${live.query}&size=${size}#/${live.route}`, { waitUntil: 'load' });
  await page.waitForFunction((frames) => Boolean(window.drawn && window.drawn.info && window.drawn.info().framesDrawn >= frames), LIVE_FRAMES, { timeout: LIVE_WAIT_MS });
  // A page opened for one text (ONCE) goes on drawing until a shader that holds it is handed to the driver.
  if (live.until) {
    const found = await page.waitForFunction((starts) => [...(window.__shaderTexts ?? [])].some((text) => text.includes(starts)), live.until, { timeout: live.mostSeconds * 1000 - (Date.now() - began), polling: 1000 }).then(() => true, () => false);
    if (!found) errors.push(`${live.name}: the page did not hand the driver the text it is opened for (${live.until}) within ${live.mostSeconds} s`);
  }
  const links = await readLinks(page);
  const reached = await piecesReached(page);
  const bare = await bareOf(page);
  const out = { page: `${size} ${live.name}`, size, programs: links.programs, lost: links.lost, texts: links.texts, bad: links.bad, errors, outside, steps: [], reached, bare, seconds: (Date.now() - began) / 1000 };
  await context.close();
  return out;
}

/** One address, as the rain's lab tool asked it: a size, a query, a route and a frame. */
async function oneAddress(browser, origin, size) {
  const app = await openCapture(browser, origin, formatFor(config, size), (arg('query') ?? '').replaceAll('+', '&'), arg('route') ?? '', KEEP_TEXTS);
  await app.page.evaluate(async (n) => { await window.drawn.frame(n); await window.drawn.pixelHash(); }, Number(arg('frame', String(FRAME))));
  const links = await app.links();
  const out = { programs: links.programs, lost: links.lost, bad: links.bad.map((bad) => bad.words), errors: [...app.errors], bare: await bareOf(app.page) };
  // Where the page itself says it stands when it has been read (the lead's order D1166 of Dec 13, 2026: a gate's line
  // prints each page's own route as read back, not the one asked). Printed only where COMPILE_AT is set.
  out.at = await app.page.evaluate(() => `${location.pathname}${location.search}${location.hash}`);
  await app.close();
  return out;
}

const folder = join(WORK, 'compile');
mkdirSync(folder, { recursive: true });

if (one) {
  let failed = false;
  await withApp(async ({ browser, origin }) => {
    for (const size of sizes) {
      const out = await oneAddress(browser, origin, size);
      if (process.env.COMPILE_AT) console.log(`at ${out.at}`);
      delete out.at;
      const bare = bareLines([{ page: `${size} ${arg('route') ?? ''}?${arg('query') ?? ''}`, bare: out.bare }]);
      // The built text's lines go first: the size's JSON line stays the last line and holds what it held.
      for (const line of bare.fails) console.log(`FAIL  ${line}`);
      console.log(bare.line);
      // The rows themselves, for the one who enters three's rows (tools/lib/three-rows.mjs), where a file is named for them.
      if (process.env.COMPILE_BARE_ROWS) writeJson(process.env.COMPILE_BARE_ROWS, { size, query: arg('query'), route: arg('route'), ...out.bare });
      delete out.bare;
      console.log(JSON.stringify({ size, ...out }));
      failed = failed || out.programs === 0 || out.bad.length > 0 || out.errors.length > 0 || bare.fails.length > 0;
    }
  });
  process.exit(failed ? 1 : 0);
}

// The proof of the walk at ratio 1: the records of both ways are read, nothing is drawn.
if (flag('same-as-full')) {
  const read = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null);
  let failed = false;
  let saved = 0;
  for (const size of sizes) {
    const one = read(join(folder, `${size}${kind}.json`));
    const other = read(join(folder, `${size}${kind}-full.json`)) ?? read(join(folder, `${size}-part-full.json`));
    if (!one || !other) { console.log(`FAIL  ${size}: ${!one ? `no record at pixel ratio 1 (${size}${kind}.json)` : 'no record at full pixels'}: nothing is proven`); failed = true; continue; }
    const walks = (record) => record.pages.filter((page) => page.steps.length > 0);
    const wrong = [];
    if (!one.dist || one.dist !== other.dist) wrong.push(`the two records are not of one built app (${one.dist ?? 'not said'} and ${other.dist ?? 'not said'})`);
    for (const page of walks(one)) if (page.ratio !== CAPTURE_PIXEL_RATIO) wrong.push(`${page.page}: the page read pixel ratio ${page.ratio}, not ${CAPTURE_PIXEL_RATIO}`);
    for (const page of walks(other)) if (page.ratio !== config.sizes[size].pixelRatio) wrong.push(`${page.page}: at full pixels the page read pixel ratio ${page.ratio}, not the size's ${config.sizes[size].pixelRatio}`);
    const same = sameLinked(one.pages, walks(other));
    for (const line of [...wrong, ...same.fails]) console.log(`FAIL  ${line}`);
    for (const line of same.told) console.log(`told  ${line}`);
    for (const page of same.pages) {
      const mine = one.pages.find((entry) => entry.page === page.page);
      const theirs = other.pages.find((entry) => entry.page === page.page);
      saved += theirs.seconds - mine.seconds;
      console.log(`${page.page}: ${page.texts} texts of ${page.names} names at pixel ratio ${mine.ratio}, ${page.textsFull} at ratio ${theirs.ratio}; ${page.sameKeys} of them the same text to the letter (the hash of its two sources); ${mine.steps.length} steps and ${theirs.steps.length}; ${mine.seconds.toFixed(0)} s and ${theirs.seconds.toFixed(0)} s`);
    }
    if (same.notCompared.length > 0) console.log(`${size}: not drawn at full pixels and not compared (a live page is at ratio 1 either way): ${same.notCompared.length} page(s)`);
    failed = failed || wrong.length > 0 || !same.same;
  }
  console.log(`compile, the walks at pixel ratio ${CAPTURE_PIXEL_RATIO} against full pixels, ${sizes.join(', ')}: ${failed ? 'NOT THE SAME, or not proven' : 'each walk\'s linked texts the same to the letter'}; the walks took ${saved.toFixed(0)} s less at ratio ${CAPTURE_PIXEL_RATIO}`);
  process.exit(failed ? 1 : 0);
}

const dist = distHash();
const key = sha256(JSON.stringify({ dist, flags: LAUNCH_FLAGS, steps, live: lives, frame: FRAME, ratio: fullPixels ? 'the size\'s own' : CAPTURE_PIXEL_RATIO, pieces: pieces.map((text) => text.pieces), zeroless: pieces.map((text) => text.zeroless), bare: THREE_ROWS.map((entry) => entry.row) }));
const pages = [];
const started = Date.now();
let drawn = 0;
/** The seconds the set's pages took when they were drawn, now or when their record was kept. */
let took = 0;
for (const size of sizes) {
  const file = join(folder, `${size}${kind}${full}.json`);
  const kept = !flag('fresh') && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  if (kept && kept.key === key) {
    pages.push(...kept.pages);
    took += kept.seconds;
    console.log(`${size}: kept (${kept.pages.length} pages, ${kept.seconds.toFixed(0)} s when drawn)`);
    continue;
  }
  const began = Date.now();
  const mine = [];
  await withApp(async ({ browser, origin }) => {
    if (steps.length > 0) mine.push(await walk(browser, origin, size));
    for (const one of lives) mine.push(await livePage(browser, origin, size, one));
  });
  for (const page of mine) console.log(JSON.stringify({ page: page.page, ...(page.ratio ? { ratio: page.ratio } : {}), programs: page.programs, texts: page.texts.length, bad: page.bad.map((bad) => bad.words), errors: page.errors, outside: page.outside.length, lost: page.lost, seconds: page.seconds }));
  writeJson(file, { tool: 'compile.mjs', key, dist, size, seconds: (Date.now() - began) / 1000, browser: { flags: LAUNCH_FLAGS }, pages: mine });
  pages.push(...mine);
  took += (Date.now() - began) / 1000;
  drawn += 1;
}

// The pages opened once: one record for both sets.
if (onces.length > 0) {
  const file = join(folder, 'once.json');
  const onceKey = sha256(JSON.stringify({ dist: distHash(), flags: LAUNCH_FLAGS, pages: onces, frames: LIVE_FRAMES, pieces: pieces.map((text) => text.pieces), zeroless: pieces.map((text) => text.zeroless), bare: THREE_ROWS.map((entry) => entry.row) }));
  const kept = !flag('fresh') && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
  if (kept && kept.key === onceKey) {
    pages.push(...kept.pages);
    took += kept.seconds;
    console.log(`once: kept (${kept.pages.length} pages, ${kept.seconds.toFixed(0)} s when drawn)`);
  } else {
    const began = Date.now();
    const mine = [];
    await withApp(async ({ browser, origin }) => { for (const one of onces) mine.push(await livePage(browser, origin, one.size, one)); });
    for (const page of mine) console.log(JSON.stringify({ page: page.page, programs: page.programs, texts: page.texts.length, bad: page.bad.map((bad) => bad.words), errors: page.errors, outside: page.outside.length, lost: page.lost, seconds: page.seconds }));
    writeJson(file, { tool: 'compile.mjs', key: onceKey, seconds: (Date.now() - began) / 1000, browser: { flags: LAUNCH_FLAGS }, pages: mine });
    pages.push(...mine);
    took += (Date.now() - began) / 1000;
  }
}

// The whole: the programs, the texts, and whether every shader text of src/ reached the driver.
const partial = Boolean(only) || sizes.length < SIZES.length;
const whole = judge({ pages, pieces, partial, notLinked: NOT_LINKED, letOut: LET_OUT, wholeSet });
// The built text's reading: a bare call in a row that is not three's own by exact text fails the run with the rest.
const bare = bareLines(pages);
whole.fails.push(...bare.fails);
const seconds = (Date.now() - started) / 1000;
writeJson(join(folder, `compile${kind}${full}.json`), {
  tool: 'compile.mjs', key, dist, walkRatio: fullPixels ? 'the size\'s own' : CAPTURE_PIXEL_RATIO, set: wholeSet ? 'whole' : 'gate', sizes, only, partial, programsLinked: whole.programs, programsFailed: whole.failed, programTexts: whole.texts, srcTexts: whole.src, fails: whole.fails, told: whole.told, bare: bare.line, seconds,
  pages: pages.map((page) => ({ page: page.page, ratio: page.ratio ?? null, programs: page.programs, texts: page.texts.length, bad: page.bad, errors: page.errors, lost: page.lost, bare: page.bare, steps: page.steps, seconds: page.seconds })),
});
const end = endOf(whole);
/** The numbers of the lead's takes this tree holds past a commit, by their subjects (`takeOf`: "Take (37) into ..." and "Take 96: ..."); null where git does not know it. */
const takesSince = (tree) => {
  try { return execFileSync('git', ['log', '--format=%s', `${tree}..HEAD`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').map(takeOf).filter(Boolean).reverse(); } catch { return null; }
};
/** The lead's last take this tree holds: the tree a whole set proves the list on. */
const lastTake = () => {
  try { return execFileSync('git', ['log', '-1', '--format=%h', '--abbrev=8', '--extended-regexp', `--grep=${TAKE_SUBJECT}`, 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || null; } catch { return null; }
};
for (const line of whole.told) console.log(`told  ${line}`);
for (const line of whole.fails) console.log(`FAIL  ${line}`);
console.log(bare.line);
const elsewhere = process.env.WEATHER_DIST ? ' (the takes are read from this folder\'s history, not from the build named by WEATHER_DIST)' : '';
console.log(`${provenWords(LET_OUT, takesSince)}${elsewhere}`);
if (wholeSet && !partial && whole.stale.length === 0 && !elsewhere) {
  const tree = lastTake();
  const behind = LET_OUT.filter((entry) => entry.proven !== tree).length;
  if (tree && behind > 0) console.log(`the whole set proves the list on this tree: write proven: '${tree}' on ${behind === LET_OUT.length ? 'every name' : `the ${behind} names not yet on it`} of LET_OUT (tools/lib/compile-set.mjs)`);
}
console.log(`compile, the ${wholeSet ? 'whole' : 'gate\'s'} set: ${pages.length} pages (${drawn} sizes drawn now), ${whole.programs} programs linked, ${whole.texts} program texts, ${whole.failed} failed; shader texts of src/: ${whole.src.whole} of ${whole.src.counted} reached whole, ${whole.src.partly.length} in part, ${whole.src.never.length} not reached${partial ? ' (a part of the set was asked: a text not reached is told, not failed)' : ''}; ${whole.fails.length} fail, ${seconds.toFixed(0)} s${aimWords(took, { wholeSet, partial })}${end.words}`);
process.exit(end.exit);
