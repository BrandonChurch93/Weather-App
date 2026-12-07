// npm run compile                                   the whole set on desktop, ipad and iphone
// npm run compile -- --sizes desktop --only kinds   a part of it (names of `--list`; the count of texts is then not whole)
// npm run compile -- --size desktop --query "kind=rain" [--route map] [--frame 120]   one address, as a seat asks it
// npm run compile -- --list                         the set
//
// The compile read over a set of pages (tools/lib/links.mjs): what the graphics driver said of every program the
// built app links. A shader that does not compile throws nothing, draws nothing and passes a build; this asks
// the driver. For each size one capture walks the set (every kind, every screen, the Map's layers, Storm, Places,
// the close view, the raw view, a move, a fade, a strike) on one page, then the live pages are opened (each level,
// Storm, the level's probe), since a live page holds what a capture never makes. After each step the programs
// linked so far are counted.
//
// How the set is known to be whole: every string of shader text under src/ (as `npm run strict` finds them) is cut
// into its pieces (tools/lib/strict.mjs, `shaderPieces`), and every piece must be found in the text of a shader the
// page handed to the driver. A text none of whose pieces reached the driver is NOT REACHED: the set has a hole (or
// the text is dead), and the run ends 1 until an address is added to the set (tools/lib/compile-set.mjs) or the
// text is entered in NOT_LINKED here with its reason.
//
// One JSON line a page on stdout, then the whole; a record in out/work/compile/. A size whose record still matches
// (the built app, the set, the flags) is kept and not drawn again (`--fresh` draws it anyway), so a run that is
// stopped goes on where it was.
// Exit 0: every program compiled and linked, at least one was linked on every page, no page error stood, no call
// went outside, and every shader text of src/ was reached. Exit 1: otherwise.
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { LAUNCH_FLAGS, formatFor, openCapture, withApp } from './lib/browser.mjs';
import { LIVE, judge, setOf } from './lib/compile-set.mjs';
import { readJson, sha256 } from './lib/facts.mjs';
import { distHash } from './lib/judged.mjs';
import { LINK_HOOK, readLinks } from './lib/links.mjs';
import { WORK, arg, flag, writeJson } from './lib/record.mjs';
import { shaderPieces } from './lib/strict.mjs';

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
const NOT_LINKED = [
  {
    file: 'src/world/glass/shaders.ts', starts: 'gl_FragColor.rgb=mix(gl_FragColor.rgb,uSlabTopLine.rgb*uSlabTopWhite.x,slabTopLineAt',
    why: 'a slab\'s top with no light of its own: both makers of a slab\'s top hand the light (the Map\'s land, src/scenes/map/land.ts, whose `underSun` is never null; Storm\'s slab, src/world/land/storm.ts), so no address asks for this line. By reading, Dec 7, 2026; told to the lead as text the product ships and never links.',
  },
  {
    file: 'src/world/vapour/body.ts', starts: 'voidmain(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    why: 'the lay-up of a body marched small: a live page alone marches a body small (a capture marches it whole), and after the body\'s door. Not linked within 158 s by a live Storm page or a live Map page at cloud on this machine\'s software card (MEASURED Dec 7, 2026). NOT PROVEN by this set: a hole, said in the report.',
  },
  {
    file: 'src/world/vapour/body.ts', starts: 'uniformsampler2DuBodyHalf;uniformvec4uBodyView;',
    why: 'the same lay-up\'s fragment shader: as the line above.',
  },
];

const SET = setOf(KINDS);

const only = arg('only') ? arg('only').split(',') : null;
const sizes = (arg('sizes') ?? arg('size') ?? SIZES.join(',')).split(',');
const one = arg('query') !== null || arg('route') !== null;
const groups = [...new Set(SET.map((step) => step.group)), 'live'];

if (flag('list')) {
  for (const group of groups) console.log(`${group}: ${(group === 'live' ? LIVE : SET.filter((step) => step.group === group)).map((step) => step.name).join(', ')}`);
  process.exit(0);
}
if (only) for (const name of only) if (!groups.includes(name)) { console.error(`Not a part of the set: ${name}. The parts: ${groups.join(', ')}.`); process.exit(1); }
for (const size of sizes) if (!one && !SIZES.includes(size)) { console.error(`Not a size of the set: ${size}. Use ${SIZES.join(', ')}.`); process.exit(1); }

const steps = SET.filter((step) => !only || only.includes(step.group));
const live = !only || only.includes('live');
const pieces = shaderPieces();

/**
 * Runs in the page before any of its own, after the hook: keeps the text of every shader handed to the driver,
 * comments and all white space out, as `shaderPieces` cuts the text of src/.
 */
const KEEP_TEXTS = `(() => {
  const kept = new Set();
  window.__shaderTexts = kept;
  for (const Context of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    if (typeof Context !== 'function') continue;
    const source = Context.prototype.shaderSource;
    Context.prototype.shaderSource = function shaderSource(shader, text) {
      kept.add(String(text).replace(/\\/\\*[\\s\\S]*?\\*\\//g, ' ').replace(/\\/\\/[^\\n]*/g, ' ').replace(/\\s+/g, ''));
      return source.call(this, shader, text);
    };
  }
})();`;

/** Which pieces the page's shaders hold: for each text of src/, for each of its pieces, true or false. */
const piecesReached = (page) => page.evaluate((all) => {
  const texts = [...(window.__shaderTexts ?? [])];
  return all.map((list) => list.map((piece) => texts.some((text) => text.includes(piece))));
}, pieces.map((text) => text.pieces));

const told = (links, before) => ({ programs: links.programs, texts: links.texts.length, newTexts: links.texts.length - before });

/** One capture of a size, walking the steps. */
async function walk(browser, origin, size) {
  const began = Date.now();
  const app = await openCapture(browser, origin, formatFor(config, size), `kind=${KINDS[0]}`, '', KEEP_TEXTS);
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
  const out = { page: `${size} capture`, size, programs: links.programs, lost: links.lost, texts: links.texts, bad: links.bad, errors: [...app.errors], outside: [...app.outside], steps: walked, reached, seconds: (Date.now() - began) / 1000 };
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
  const links = await readLinks(page);
  const reached = await piecesReached(page);
  const out = { page: `${size} ${live.name}`, size, programs: links.programs, lost: links.lost, texts: links.texts, bad: links.bad, errors, outside, steps: [], reached, seconds: (Date.now() - began) / 1000 };
  await context.close();
  return out;
}

/** One address, as the rain's lab tool asked it: a size, a query, a route and a frame. */
async function oneAddress(browser, origin, size) {
  const app = await openCapture(browser, origin, formatFor(config, size), (arg('query') ?? '').replaceAll('+', '&'), arg('route') ?? '');
  await app.page.evaluate(async (n) => { await window.drawn.frame(n); await window.drawn.pixelHash(); }, Number(arg('frame', String(FRAME))));
  const links = await app.links();
  const out = { programs: links.programs, lost: links.lost, bad: links.bad.map((bad) => bad.words), errors: [...app.errors] };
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
      console.log(JSON.stringify({ size, ...out }));
      failed = failed || out.programs === 0 || out.bad.length > 0 || out.errors.length > 0;
    }
  });
  process.exit(failed ? 1 : 0);
}

const key = sha256(JSON.stringify({ dist: distHash(), flags: LAUNCH_FLAGS, steps, live: live ? LIVE : [], frame: FRAME, pieces: pieces.map((text) => text.pieces) }));
const pages = [];
const started = Date.now();
let drawn = 0;
for (const size of sizes) {
  const file = join(folder, `${size}${only ? '-part' : ''}.json`); // a part asked for leaves the whole set's record as it is
  const kept = !flag('fresh') && existsSync(file) ? readJson(file) : null;
  if (kept && kept.key === key) {
    pages.push(...kept.pages);
    console.log(`${size}: kept (${kept.pages.length} pages, ${kept.seconds.toFixed(0)} s when drawn)`);
    continue;
  }
  const began = Date.now();
  const mine = [];
  await withApp(async ({ browser, origin }) => {
    if (steps.length > 0) mine.push(await walk(browser, origin, size));
    if (live) for (const one of LIVE) mine.push(await livePage(browser, origin, size, one));
  });
  for (const page of mine) console.log(JSON.stringify({ page: page.page, programs: page.programs, texts: page.texts.length, bad: page.bad.map((bad) => bad.words), errors: page.errors, outside: page.outside.length, lost: page.lost, seconds: page.seconds }));
  writeJson(file, { tool: 'compile.mjs', key, size, seconds: (Date.now() - began) / 1000, browser: { flags: LAUNCH_FLAGS }, pages: mine });
  pages.push(...mine);
  drawn += 1;
}

// The whole: the programs, the texts, and whether every shader text of src/ reached the driver.
const partial = Boolean(only) || sizes.length < SIZES.length;
const whole = judge({ pages, pieces, partial, notLinked: NOT_LINKED });
const seconds = (Date.now() - started) / 1000;
writeJson(join(folder, only ? 'compile-part.json' : 'compile.json'), {
  tool: 'compile.mjs', key, sizes, only, partial, programsLinked: whole.programs, programsFailed: whole.failed, programTexts: whole.texts, srcTexts: whole.src, fails: whole.fails, told: whole.told, seconds,
  pages: pages.map((page) => ({ page: page.page, programs: page.programs, texts: page.texts.length, bad: page.bad, errors: page.errors, lost: page.lost, steps: page.steps, seconds: page.seconds })),
});
for (const line of whole.told) console.log(`told  ${line}`);
for (const line of whole.fails) console.log(`FAIL  ${line}`);
console.log(`compile: ${pages.length} pages (${drawn} sizes drawn now), ${whole.programs} programs linked, ${whole.texts} program texts, ${whole.failed} failed; shader texts of src/: ${whole.src.whole} of ${whole.src.counted} reached whole, ${whole.src.partly.length} in part, ${whole.src.never.length} not reached${partial ? ' (a part of the set was asked: a text not reached is told, not failed)' : ''}; ${whole.fails.length} fail, ${seconds.toFixed(0)} s`);
process.exit(whole.fails.length === 0 ? 0 : 1);
