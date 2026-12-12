// The warm-up on the page (src/app/warm.ts, the page's half; the seam `warmPart(part, step?)` and `partsOf()` of
// src/capture/drawn.ts; the world's door, src/world/index.ts `World.warmPart`; kit/03-METHOD.md, part 16, lines 303
// to 308; the lead's rulings of Dec 7, 2026, 3:22, 3:38 and 3:48 AM MT). The lists' own tests are
// tests/frame-warm.test.ts. Not part of `npm run test` (a browser). Two runs:
//   node tests/warm-door.mjs               `slice-short` on the three sizes.
//                                          IN CAPTURE: the list met before `ready` is what the address draws, whole,
//                                          the pipeline first, and no frame has been drawn; ONE CALL OF A DOOR IS ONE
//                                          SLICE, and no slice asks the card for more than one program; the first
//                                          frame then asks for none. With `warm=whole` in the address every part of
//                                          the world is met whole (the whole warm-up, once a gate a size). A capture
//                                          page that goes on to another scene draws that scene's parts whole in the
//                                          first frame that shows them: its pixels are those of a page that met
//                                          every part first.
//                                          ON A VISITOR'S PAGE: the probe, then the first list (what the first frame
//                                          draws whole, every other part empty), then the first frame, shown; the page
//                                          is not shown before the list is over; the bar never moves back and stood
//                                          full when the cover went; the first frame's draw asks for no program; the
//                                          second list (those parts filled, slabs last) runs after the first frame,
//                                          never two slices a frame and only after a frame that left room. The
//                                          slices' times are LOGGED and not asserted (line 308: the build machine
//                                          draws in software), the longest with its part, and the slices behind the
//                                          live page over 4 ms by part. Exit 0 when all hold.
//   node tests/warm-door.mjs --made-early  `made-early`: the four counts (programs, textures, buffers, targets MADE,
//                                          counted in the page) read when the first list ended and again after a
//                                          walk of Now, Map, Storm and Places on a live page; what was made since is
//                                          told by the part whose slice of the second list made it, the rest at a
//                                          first draw. Exit 0 only when the two reads are equal (line 304). It fails
//                                          while a part makes its things in its filling or at its first draw and not
//                                          empty behind the cover (fault 149: each part's own builder's).
//   node tests/warm-door.mjs --rest        the lead's ruling of Dec 7, 2026, 4:06 AM MT (line 304): under the cover
//                                          the doors are handed the FRAME AT REST, every object whole, so nothing is
//                                          made once the cover has gone. On iPad and iPhone, a visitor's page at Now
//                                          on the day that ships and on one kind (pages that can not leave the build:
//                                          the lead's ruling of Dec 7, 2026, 8:31 PM MT; a recorded day has no folder
//                                          in dist, so its page ran Live): the four counts as they stood when the first list
//                                          ended, again at rest after the whole opening, again after one step of
//                                          level down and after the step back up. Exit 0 only when nothing was made
//                                          on the way; what was is told by the part whose slice made it.
//   node tests/warm-door.mjs --ready [kind]  the four counts when a visitor's page says ready and 9 s later, on the
//                                          three sizes at level=high and at level=low (rainbow, or the kind named:
//                                          the lead's word of Dec 7, 2026, 12:03 PM MT): ready is said with the
//                                          cover's list met whole, and nothing is made after it.
//   node tests/warm-door.mjs --first [kind]  fault 154 (the lead's word of Dec 7, 2026, 7:16 AM MT): what the FIRST DRAWN
//                                          FRAME makes on iPhone under one kind (thunderstorm where none is named), on a
//                                          capture page and on a visitor's page: programs, textures, buffers and targets
//                                          made by that frame's draw, and the geometries alive before it and after it
//                                          (the renderer's own count). The aim is none. Exit 0 only when the frame asked
//                                          the card for no program on both pages. It runs on a build with no caller too
//                                          (WEATHER_DIST): the capture page's counts are read the same way there.
// Every address here names its view, and each page is fresh. `data=showcase` keeps a page on fixed data.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { BEATS_PER_BAR, MOVE_MOST_BEATS, STALL_MS } from './by-motion.mjs';

const OUT = join(ROOT, 'out', 'work', 'warm-door');
mkdirSync(OUT, { recursive: true });
const config = readJson('config/showcase.json');
const SIZES = ['desktop', 'ipad', 'iphone'];
const KINDS = ['programs', 'textures', 'buffers', 'targets'];
/** The most a page is waited on, ms of the machine's own time, and how often it is asked. */
const WAIT_MS = 300000;
const ASK_MS = 50;
/** src/app/warm.ts, `WARM_LIVE_SLICE_SECONDS`, in ms: what a slice behind the live page should cost on a card. Logged against, never asserted. */
const LIVE_SLICE_MS = 4;
/**
 * The scenes a capture page of `/now` goes on to after its first frame (the runtime's `setAddress`: an address, the
 * address's own world time, a motion time in bars), each a screen that draws parts the first list of `/now` does not
 * hold. `checked`: its three lines are checks. Not checked: a READING beside them, logged. `/map` joined the check on
 * the lead's word of Dec 7, 2026, 9:01 PM MT, its pixels equal on the three sizes. MEASURED Dec 7, 2026: the
 * film's own frames never left the first scene on this page (no cue sheet is set, so `frame(n)` only moves the bar:
 * frames 0 to 2400 by hundreds drew the same six parts, all listed), so the five frames this once walked proved nothing.
 */
const NEXT_SCENES = [{ address: '/storm', checked: true }, { address: '/map', checked: true }];
/** The motion time the next scene is put at, bars: the same on the page going on and on the fresh one. */
const NEXT_BARS = 8;
/** `made-early`: the frames drawn at rest on a screen of the walk before its counts are read. */
const FRAMES_AT_REST = 3;
// This Week and the way back stand in it by the lead's order of Dec 11, 2026, 6:41 PM MT (two programs were linked inside Now to This Week).
const WALK = ['now', 'week', 'now', 'map', 'storm', 'places'];
/** `rest`: two recorded days, the first and the last the repository holds (data/recorded). */
/**
 * `--rest`: the pages read on each size, by what their address adds. Both stay in the build: the day that ships and
 * one kind. Until Dec 7, 2026, 8:31 PM MT these were two recorded days; dist holds no `/data/recorded/` (vite.config.ts,
 * `NEVER_IN_DIST`), so the source ran each "as if it were not given" (src/data/source.ts, `withoutRecorded`): Live,
 * MEASURED by its calls to api.weather.gov and the data repo.
 */
const REST_PAGES = [{ name: 'the day that ships', query: '' }, { name: 'thunderstorm', query: '&kind=thunderstorm' }];
/**
 * `--rest`, a reading's switches (the lead's ruling of Dec 7, 2026, 8:31 PM MT), none of them a check's line:
 * `WARM_REST_SIZES` the sizes read (comma), `WARM_REST_WAIT_MS` the wall's bound on the second list's end,
 * `WARM_STACKS=1` each thing made outside a slice after the first list ended is written down with its caller's
 * stack and the frame it was made at (read back through a build's maps by lab/frame/stacks.scratch.mjs).
 */
const REST_SIZES = (process.env.WARM_REST_SIZES ?? 'ipad,iphone').split(',');
const REST_WAIT_MS = Number(process.env.WARM_REST_WAIT_MS ?? WAIT_MS);
const STACKS = process.env.WARM_STACKS === '1';
const run = process.argv.includes('--made-early') ? 'made-early' : process.argv.includes('--rest') ? 'rest' : process.argv.includes('--ready') ? 'ready' : process.argv.includes('--first') ? 'first' : 'slice-short';
/** `first`: the kind the first drawn frame is counted under; the word after `--first`, thunderstorm where none is given. */
const FIRST_WORD = process.argv.includes('--first') ? process.argv[process.argv.indexOf('--first') + 1] : undefined;
const FIRST_KIND = FIRST_WORD && !FIRST_WORD.startsWith('--') ? FIRST_WORD : 'thunderstorm';
/** `ready`: how long after the page says ready its counts are read again, ms of the machine's own time (the lead's word of Dec 7, 2026, 4:22 AM MT). */
const READY_AGAIN_MS = 9000;
/** `--ready`: the levels read on each size, and the kind (the word after `--ready`, rainbow where none is given). */
const READY_LEVELS = ['high', 'low'];
const READY_WORD = process.argv[process.argv.indexOf('--ready') + 1];
const READY_KIND = process.argv.includes('--ready') && READY_WORD && !READY_WORD.startsWith('--') ? READY_WORD : 'rainbow';
const failures = [];
const record = { run };
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};
const told = (made) => KINDS.map((kind) => `${made[kind]} ${kind}`).join(', ');
const none = () => ({ programs: 0, textures: 0, buffers: 0, targets: 0 });

/**
 * Counted in the page before any script of the app runs: the four counts of part 16, each a count of things MADE.
 * `__madeBySlice`: what was asked for while a slice of the first list ran, by the slice's number, with its part.
 * `__madeAfter`: what was asked for while a slice of the second list ran, by its part. `__madeAtEnd`: the counts
 * as they stood when the first thing was asked for after the first list ended (so what was made before the first
 * frame's draw, exactly; null while nothing has been made since). `__madeLoose`: what was asked for after the first
 * list ended and outside any slice: a first draw's.
 */
function countMade(stacks = false) {
  if (stacks) Error.stackTraceLimit = 60;
  const blank = () => ({ programs: 0, textures: 0, buffers: 0, targets: 0 });
  const made = blank();
  window.__made = made;
  window.__madeAtEnd = null;
  window.__madeBySlice = {};
  window.__madeAfter = {};
  window.__madeLoose = blank();
  // BY FRAME (the lead's order of Dec 11, 2026, 5:38 PM MT: which part makes late): what was asked for outside any slice
  // after the first list ended, by the count of frames drawn when it was asked (`framesDrawn` rises after a frame's
  // draw, so a thing counted at n was made while frame n + 1 was drawn or just before it); the names of the shaders
  // whose text was handed to the card there; and, for each frame, the parts that stood in a drawn frame for the first
  // time (`info().world.last.builtParts`). A part that is first in frame n + 1 is the likely maker of what is counted at n.
  window.__madeByFrame = {};
  window.__shadersByFrame = {};
  window.__partsFirstIn = {};
  const framesNow = () => { const info = window.drawn && window.drawn.info ? window.drawn.info() : null; return info ? info.framesDrawn : -1; };
  const partsSeen = new Set();
  let frameRead = -1;
  const watchFrames = () => {
    const info = window.drawn && window.drawn.info ? window.drawn.info() : null;
    if (info && info.framesDrawn !== frameRead) {
      frameRead = info.framesDrawn;
      const parts = info.world && info.world.last && Array.isArray(info.world.last.builtParts) ? info.world.last.builtParts : [];
      const first = parts.filter((name) => !partsSeen.has(name));
      for (const name of first) partsSeen.add(name);
      if (first.length > 0) window.__partsFirstIn[frameRead] = first;
    }
    requestAnimationFrame(watchFrames);
  };
  requestAnimationFrame(watchFrames);
  const ownSource = WebGL2RenderingContext.prototype.shaderSource;
  WebGL2RenderingContext.prototype.shaderSource = function named(shader, text) {
    const warm = window.drawn && window.drawn.warm ? window.drawn.warm() : null;
    if (warm && warm.meeting === null && !(warm.after && warm.after.meeting !== null) && warm.ended && warm.listed.length > 0) {
      // A raw shader carries no name: its fragment text is told by its length, its first uniform and its own defines.
      const source = String(text);
      const name = /#define SHADER_NAME (\S+)/.exec(source);
      const fragment = this.getShaderParameter(shader, this.SHADER_TYPE) === this.FRAGMENT_SHADER;
      const uniform = /uniform\s+\S+\s+(\w+)/.exec(source);
      const defines = [...source.matchAll(/#define ([A-Z][A-Z_0-9]+)(?: (\S+))?/g)].map((one) => (one[2] ? `${one[1]} ${one[2]}` : one[1])).filter((one) => !/^SHADER_NAME|^GAMMA_FACTOR|^HIGH_PRECISION/.test(one)).slice(0, 10);
      const label = `${name ? name[1] : 'no name'} (${fragment ? 'fragment' : 'vertex'}, ${source.length} chars, first uniform ${uniform ? uniform[1] : 'none'}${defines.length > 0 ? `, defines ${defines.join(' ')}` : ''})`;
      const names = (window.__shadersByFrame[framesNow()] ??= []);
      if (fragment && !names.includes(label)) names.push(label);
    }
    return ownSource.call(this, shader, text);
  };
  // The bytes first handed to each buffer made there: four buffers of 48, 48, 32 and 12 bytes are one flat sheet,
  // and a seat knows its own shapes by their sizes where no part is first in the frame.
  window.__bufferBytesByFrame = {};
  const filled = new WeakSet();
  const ownData = WebGL2RenderingContext.prototype.bufferData;
  WebGL2RenderingContext.prototype.bufferData = function sized(target, data, ...rest) {
    const warm = window.drawn && window.drawn.warm ? window.drawn.warm() : null;
    if (warm && warm.meeting === null && !(warm.after && warm.after.meeting !== null) && warm.ended && warm.listed.length > 0) {
      const buffer = this.getParameter(target === this.ELEMENT_ARRAY_BUFFER ? this.ELEMENT_ARRAY_BUFFER_BINDING : this.ARRAY_BUFFER_BINDING);
      if (buffer && !filled.has(buffer)) {
        filled.add(buffer);
        const bytes = typeof data === 'number' ? data : data && typeof data.byteLength === 'number' ? data.byteLength : 0;
        const sizes = (window.__bufferBytesByFrame[framesNow()] ??= {});
        sizes[bytes] = (sizes[bytes] ?? 0) + 1;
      }
    }
    return ownData.call(this, target, data, ...rest);
  };
  const count = (name, key) => {
    const own = WebGL2RenderingContext.prototype[name];
    WebGL2RenderingContext.prototype[name] = function counted(...args) {
      const warm = window.drawn && window.drawn.warm ? window.drawn.warm() : null;
      if (warm && warm.meeting !== null) {
        const slice = (window.__madeBySlice[warm.slices.length] ??= { part: warm.meeting, ...blank() });
        slice[key] += 1;
      } else if (warm && warm.after && warm.after.meeting !== null) {
        if (window.__madeAtEnd === null) window.__madeAtEnd = { ...made };
        const part = (window.__madeAfter[warm.after.meeting] ??= blank());
        part[key] += 1;
      } else if (warm && warm.ended && warm.listed.length > 0) {
        if (window.__madeAtEnd === null) window.__madeAtEnd = { ...made };
        // What stood alive when the first thing was asked for outside a slice (`first`: the geometries before the first draw made any).
        if (window.__aliveAtEnd === undefined) window.__aliveAtEnd = window.drawn.level ? window.drawn.level().counts ?? null : null;
        window.__madeLoose[key] += 1;
        (window.__madeByFrame[framesNow()] ??= blank())[key] += 1;
        if (stacks) {
          const info = window.drawn.info ? window.drawn.info() : null;
          const stack = String(new Error().stack).split('\n').slice(2, 40).join('\n');
          const row = ((window.__madeStacks ??= {})[`${key}\n${stack}`] ??= { what: key, many: 0, frames: [], tiers: [], stack });
          row.many += 1;
          if (info && row.frames[row.frames.length - 1] !== info.framesDrawn) { row.frames.push(info.framesDrawn); row.tiers.push(info.tier); }
        }
      }
      made[key] += 1;
      return own.apply(this, args);
    };
  };
  count('createProgram', 'programs');
  count('createTexture', 'textures');
  count('createBuffer', 'buffers');
  count('createFramebuffer', 'targets');
}

/** What a page says of its warm-up, its world and its counts. */
const readPage = () => {
  const info = window.drawn.info ? window.drawn.info() : null;
  const world = info ? info.world ?? null : null;
  const root = document.getElementById('root');
  return {
    warm: window.drawn.warm ? window.drawn.warm() : null,
    frames: info ? info.framesDrawn : null,
    // Shown: the page's own root is not hidden and the preloader's cover (index.html, `#pre`) has gone.
    shown: root ? root.style.visibility !== 'hidden' && document.getElementById('pre') === null : null,
    preloader: window.drawn.preloader ? window.drawn.preloader() : null,
    level: window.drawn.level ? window.drawn.level() : null,
    registered: world && Array.isArray(world.registered) ? world.registered : null,
    drawer: world ? world.drawer ?? null : null,
    warmReady: world ? world.warmReady ?? null : null,
    warmed: world && Array.isArray(world.warmed) ? world.warmed.length : null,
    warmLeft: world ? world.warmLeft ?? null : null,
    alive: window.drawn.level ? window.drawn.level().counts ?? null : null,
    drew: world && world.last && Array.isArray(world.last.builtParts) ? world.last.builtParts : null,
    move: info ? info.move ?? null : null,
    tier: info ? info.tier ?? null : null,
    opening: info ? (info.opening ?? null) !== null : null,
    bars: info ? info.motionTime ?? 0 : 0,
    made: { ...window.__made },
    madeAtEnd: window.__madeAtEnd ? { ...window.__madeAtEnd } : null,
    madeBySlice: JSON.parse(JSON.stringify(window.__madeBySlice)),
    madeAfter: JSON.parse(JSON.stringify(window.__madeAfter)),
    madeLoose: { ...window.__madeLoose },
    madeByFrame: JSON.parse(JSON.stringify(window.__madeByFrame ?? {})),
    shadersByFrame: JSON.parse(JSON.stringify(window.__shadersByFrame ?? {})),
    partsFirstIn: JSON.parse(JSON.stringify(window.__partsFirstIn ?? {})),
    bufferBytesByFrame: JSON.parse(JSON.stringify(window.__bufferBytesByFrame ?? {})),
    aliveAtEnd: window.__aliveAtEnd ?? null,
  };
};

/** The checks of a first list that is over, the same in capture and live. `where` names the page; `kind` the list it should be. */
function sliceShort(where, one, kind) {
  const warm = one.warm;
  if (!warm) { check(false, `${where}: the page has a readout of its warm-up (window.drawn.warm)`); return; }
  const registered = one.registered ?? [];
  const n = registered.length;
  check(n > 0 && one.drawer === 'pipeline', `${where}: the world has built parts and draws by its pipeline (${n} parts, drawer ${one.drawer})`);
  const listed = warm.listed;
  const strange = listed.filter((part, at) => (part !== 'pipeline' && !registered.includes(part)) || listed.indexOf(part) !== at);
  check(listed[0] === 'pipeline' && strange.length === 0, `${where}: the list begins with the pipeline and holds parts of the world alone, each once (${listed.length} listed; first ${listed[0]}; strange: ${strange.join(', ') || 'none'})`);
  check(warm.ended && warm.done === listed.length && warm.leftAtEnd === 0 && warm.gaveUp.length === 0, `${where}: every part of the list was met and none given up (${warm.done} of ${listed.length} in ${warm.slices.length} slices; given up: ${warm.gaveUp.join(', ') || 'none'})`);
  // The order of the list written ahead: the parts of the slices, a part met again counted once, are the list.
  const order = warm.slices.map((slice) => slice.part).filter((part, at, all) => at === 0 || part !== all[at - 1]);
  const firstOut = order.findIndex((part, at) => part !== listed[at]);
  check(order.length === listed.length && firstOut === -1, `${where}: the slices ran in the order of the list written ahead${firstOut === -1 ? '' : ` (slice ${firstOut} met ${order[firstOut]}, the list says ${listed[firstOut]})`}`);
  // Which step each part was asked for: none (whole), or `empty`.
  const whole = [...new Set(warm.slices.filter((slice) => slice.step === null).map((slice) => slice.part))];
  const empty = [...new Set(warm.slices.filter((slice) => slice.step === 'empty').map((slice) => slice.part))];
  const filled = warm.slices.filter((slice) => slice.step === 'fill').length;
  if (kind === 'whole') check(whole.length === n + 1 && empty.length === 0 && filled === 0, `${where}: every part of the world was met whole, and the pipeline (${whole.length} whole of ${n} registered and the pipeline; ${empty.length} empty)`);
  if (kind === 'first') check(empty.length === 0 && filled === 0 && whole.length === listed.length, `${where}: what the address draws was met whole and nothing else (${whole.length} of ${n} registered and the pipeline: ${whole.join(', ')})`);
  if (kind === 'live') check(whole.length + empty.length === n + 1 && filled === 0 && whole.every((part) => !empty.includes(part)), `${where}: what the first frame draws was met whole (${whole.length}: ${whole.join(', ')}) and every other part empty (${empty.length})`);
  check(one.warmReady === true, `${where}: the world says its pipeline stands (warmReady ${one.warmReady})`);
  check(warm.heard.length === 0, `${where}: no door was heard (${warm.heard[0] ?? 'none'})`);
  // ONE CALL A SLICE (src/app/warm.ts; pinned by tests/frame-warm.test.ts, `one call a slice`), and a door asks for
  // one program a call at the most: so no slice asks the card for more than one.
  const heavy = Object.entries(one.madeBySlice).filter(([, made]) => made.programs > 1);
  check(heavy.length === 0, `${where}: one call a slice, and no slice asked the card for more than one program (${heavy.map(([slice, made]) => `slice ${slice} of ${made.part}: ${made.programs}`).join(', ') || 'none did'})`);
  const inSlices = none();
  for (const made of Object.values(one.madeBySlice)) for (const key of KINDS) inSlices[key] += made[key];
  const waits = warm.slices.filter((slice) => slice.said === 'wait').length;
  console.log(`     MADE inside the ${warm.slices.length} slices, all together: ${told(inSlices)}; ${waits} slices said "wait"`);
  const slow = [...warm.slices].sort((a, b) => b.seconds - a.seconds).slice(0, 3);
  console.log(`     LOGGED, not asserted (line 308): the slices took ${(warm.seconds * 1000).toFixed(1)} ms; the longest ${slow.map((slice) => `${(slice.seconds * 1000).toFixed(1)} ms (${slice.part}${slice.step ? ` ${slice.step}` : ''})`).join(', ') || 'none'}`);
}

await withApp(async ({ browser, origin }) => {
  /** A fresh live page of the day that ships. `query` stands before the `#`; the route after it. */
  const openLive = async (size, query, route) => {
    const preset = config.sizes[size];
    const context = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.addInitScript(countMade, STACKS);
    const problems = [];
    page.on('console', (message) => { if (message.type() === 'error') problems.push(`console: ${message.text()}`); });
    page.on('pageerror', (error) => problems.push(`page: ${error}`));
    page.on('request', (request) => {
      const target = request.url();
      if (!target.startsWith(origin) && !target.startsWith('data:') && !target.startsWith('blob:')) problems.push(`outside call: ${target}`);
    });
    const address = `/index.html?data=showcase${query ? `&${query}` : ''}#/${route}`;
    const from = Date.now();
    await page.goto(`${origin}${address}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready && window.drawn.warm), null, { timeout: WAIT_MS });
    const read = () => page.evaluate(readPage);
    /** Reads until `done(read)` holds, keeping every read. */
    const until = async (done, ms = WAIT_MS) => {
      const reads = [];
      const start = Date.now();
      let last = await read();
      reads.push({ at: Date.now() - from, ...last });
      let held = done(last);
      while (!held && Date.now() - start < ms) {
        await new Promise((resolve) => setTimeout(resolve, ASK_MS));
        last = await read();
        reads.push({ at: Date.now() - from, ...last });
        held = done(last);
      }
      return { last, held, reads };
    };
    /**
     * The same, bound by the page's OWN MOTION and not by the wall: for a wait that is over only when an opening or
     * a move is (tests/by-motion.mjs has the rule and its reason, fault 139; the lead's ruling of Dec 7, 2026,
     * 8:12 AM MT, after tests/level-probe.mjs ran out of the wall with the opening still on). Live, a frame carries
     * the opening on by no more than the cap, so its 8 beats are 80 frames at the least. It gives up when the
     * page's motion has gone on by more than `beats` since the wait began (or since the cover went, where the
     * wait began under it: the cover's length is the warm-up's, not a move's), or when the page has for
     * `STALL_MS` neither drawn a frame nor warmed a part (under the cover the warm-up goes on with no frame drawn).
     */
    const untilByMotion = async (done, beats = MOVE_MOST_BEATS) => {
      const reads = [];
      const moved = (one) => `${one.frames} ${one.warmed} ${one.warm ? one.warm.done : ''} ${one.warm && one.warm.after ? one.warm.after.done : ''}`;
      const first = await read();
      let last = first;
      let movedAt = Date.now();
      let stalled = false;
      reads.push({ at: Date.now() - from, ...last });
      let held = done(last);
      let fromBars = last.shown === true ? last.bars : null;
      const gone = () => (fromBars === null ? 0 : (last.bars - fromBars) * BEATS_PER_BAR);
      while (!held) {
        if (gone() > beats) break;
        if (Date.now() - movedAt > STALL_MS) { stalled = true; break; }
        await new Promise((resolve) => setTimeout(resolve, ASK_MS));
        const one = await read();
        if (moved(one) !== moved(last)) movedAt = Date.now();
        last = one;
        if (fromBars === null && last.shown === true) fromBars = last.bars;
        reads.push({ at: Date.now() - from, ...last });
        held = done(last);
      }
      return { last, held, reads, beats: gone(), frames: last.frames - first.frames, stalled };
    };
    return { page, context, problems, address, read, until, untilByMotion, close: () => context.close() };
  };
  const lean = (one) => ({ ...one, warm: one.warm ? { ...one.warm, slices: one.warm.slices.length, after: { ...one.warm.after, slices: one.warm.after.slices.length } } : null });

  if (run === 'slice-short') {
    for (const size of SIZES) {
      const format = formatFor(config, size);
      // In capture: what the address draws is met before `ready`, and the first frame then asks the card for no program.
      {
        const app = await openCapture(browser, origin, format, '', 'now', countMade);
        const one = await app.page.evaluate(readPage);
        const where = `capture ${size} #/now`;
        check(one.frames === 0, `${where}: at \`ready\` no frame has been drawn (${one.frames})`);
        sliceShort(where, one, 'first');
        await app.page.evaluate(() => window.drawn.frame(0));
        const drawn = await app.page.evaluate(readPage);
        const outside = (drawn.drew ?? []).filter((part) => !one.warm.listed.includes(part));
        check(drawn.frames === 1 && outside.length === 0, `${where}: the first frame drew no part the list did not hold (${(drawn.drew ?? []).length} parts drawn; not listed: ${outside.join(', ') || 'none'})`);
        check(drawn.madeLoose.programs === 0, `${where}: the first frame asked the card for no program (MADE by it: ${told(drawn.madeLoose)})`);
        check(app.outside.length === 0 && app.errors.length === 0, `${where}: no error and no call outside (${app.errors[0] ?? app.outside[0] ?? 'none'})`);
        record[`capture-${size}`] = lean(drawn);
        await app.close();
      }
      // In capture with the word: the WHOLE list, once a gate a size.
      {
        const app = await openCapture(browser, origin, format, 'warm=whole', 'now', countMade);
        const one = await app.page.evaluate(readPage);
        const where = `capture ${size} warm=whole #/now`;
        check(one.frames === 0, `${where}: at \`ready\` no frame has been drawn (${one.frames})`);
        sliceShort(where, one, 'whole');
        check(app.outside.length === 0 && app.errors.length === 0, `${where}: no error and no call outside (${app.errors[0] ?? app.outside[0] ?? 'none'})`);
        record[`capture-whole-${size}`] = lean(one);
        await app.close();
      }
      // A capture page that goes on to another scene: the frame that first shows parts its list did not hold draws
      // them whole. Its pixels are those of a fresh page that met every part first and drew that frame alone.
      for (const next of NEXT_SCENES) {
        const say = next.checked ? check : (ok, text) => console.log(`     READ, not a check yet (${ok ? 'holds' : 'DOES NOT HOLD'}): ${text}`);
        const app = await openCapture(browser, origin, format, '', 'now', countMade);
        const first = await app.page.evaluate(readPage);
        await app.page.evaluate(() => window.drawn.frame(0));
        const goOn = ({ address, bars }) => window.drawn.setAddress(address, null, bars).then(() => window.drawn.pixelHash());
        const going = await app.page.evaluate(goOn, { address: next.address, bars: NEXT_BARS });
        const now = await app.page.evaluate(readPage);
        const fresh = (now.drew ?? []).filter((part) => !first.warm.listed.includes(part));
        const where = `capture ${size}, going on from /now to ${next.address}`;
        say(fresh.length > 0, `${where}: the next scene draws a part the first list did not hold (${fresh.join(', ') || 'none'}; ${(now.drew ?? []).length} parts drawn, ${first.warm.listed.length} listed)`);
        const whole = await openCapture(browser, origin, format, 'warm=whole', 'now', countMade);
        const alone = await whole.page.evaluate(goOn, { address: next.address, bars: NEXT_BARS });
        say(alone === going, `${where}: the frame has the pixels of a fresh page that met every part first (${going.slice(0, 12)} going on, ${alone.slice(0, 12)} fresh and whole)`);
        console.log(`     MADE at first use on the way to ${next.address}: ${told(now.madeLoose)}`);
        if (alone !== going) {
          // The pair of stills, for the eye: the page going on, and the fresh one.
          const at = (name) => join(ROOT, 'out', 'work', 'warm-door', `next-${size}-${next.address.slice(1)}-${name}.png`);
          mkdirSync(join(ROOT, 'out', 'work', 'warm-door'), { recursive: true });
          await app.page.screenshot({ path: at('going') });
          await whole.page.screenshot({ path: at('fresh') });
          console.log(`     the pair of stills: ${at('going')}, ${at('fresh')}`);
        }
        say(whole.outside.length === 0 && whole.errors.length === 0, `${where}, fresh and whole: no error and no call outside (${whole.errors[0] ?? whole.outside[0] ?? 'none'})`);
        say(app.outside.length === 0 && app.errors.length === 0, `${where}: no error and no call outside (${app.errors[0] ?? app.outside[0] ?? 'none'})`);
        record[`next-${size}-${next.address.slice(1)}`] = { listed: first.warm.listed, drew: now.drew, fresh, going, alone, made: now.madeLoose };
        await whole.close();
        await app.close();
      }

      // In capture with the stand-in drawer: the world has no door to meet, nothing is listed, no slice runs.
      if (size === 'desktop') {
        const app = await openCapture(browser, origin, format, 'drawer=standins', 'now', countMade);
        const one = await app.page.evaluate(readPage);
        check(one.drawer === 'standins' && one.warm && one.warm.ended && one.warm.slices.length === 0 && one.warm.listed.length === 0, `capture ${size}, drawer=standins: nothing is listed and no slice runs (drawer ${one.drawer}, ${one.warm ? one.warm.listed.length : '?'} listed, ${one.warm ? one.warm.slices.length : '?'} slices)`);
        await app.close();
      }
      // On the live page of the product (probed): the probe, then the first list, then the first frame, shown; then
      // the second list behind the live page.
      {
        const app = await openLive(size, '', 'now');
        const { last: atFirst, held, reads } = await app.until((one) => one.warm !== null && one.warm.ended && one.warm.listed.length > 0 && one.frames >= 1 && one.shown === true);
        const where = `live ${size} ${app.address}`;
        check(held, `${where}: the first list ended and a frame was drawn and shown (${atFirst.frames} frames, shown ${atFirst.shown})`);
        const early = reads.filter((one) => one.warm !== null && !(one.warm.ended && one.warm.listed.length > 0) && (one.shown === true || one.frames > 0));
        check(early.length === 0, `${where}: of ${reads.length} reads none found a frame drawn or the page shown before the first list was over (${early.length} did)`);
        const pre = atFirst.preloader;
        check(pre !== null && pre.ended && pre.fill === 1 && pre.listed[0] === 'page:the level' && pre.listed.length === atFirst.warm.listed.length + 2 && atFirst.warm.listed.every((part, at) => pre.listed[at + 1] === part) && pre.listed.at(-1) === 'page:the first frame', `${where}: the preloader's list is the probe, then the warm-up's first list, then the frame the cover leaves onto (${pre ? pre.listed.length : '?'} listed; ${atFirst.warm.listed.length} parts)`);
        check(pre !== null && pre.unmet.length === 0 && pre.coverMet === true, `${where}: the bar stood full when the cover went: every part of its list was met, and the world says so (unmet: ${pre ? pre.unmet.join(', ') || 'none' : '?'}; coverMet ${pre ? pre.coverMet : '?'})`);
        const fills = reads.map((one) => (one.preloader ? one.preloader.fill : 0));
        check(fills.every((fill, i) => i === 0 || fill >= fills[i - 1]), `${where}: of ${reads.length} reads the bar's fill never moved back`);
        console.log(`     LOGGED, not asserted (line 308): the cover stood ${pre ? pre.stoodSeconds.toFixed(2) : '?'} s from the program's start (past its 8 s: ${pre ? pre.late : '?'}); the first frame's draw held the page ${pre && pre.firstDrawSeconds !== null ? (pre.firstDrawSeconds * 1000).toFixed(0) : '?'} ms`);
        const beforeProbe = reads.filter((one) => one.warm !== null && one.warm.done > 0 && one.level !== null && one.level.by !== 'probe');
        check(atFirst.level !== null && atFirst.level.by === 'probe' && beforeProbe.length === 0, `${where}: the warm-up came after the probe (level by ${atFirst.level ? atFirst.level.by : '?'}; ${beforeProbe.length} reads found a slice done before it)`);
        // A card whose probe was cut (under the lowest floor) is listed as a capture is: the first frame's parts alone
        // (src/app/main.tsx, `writeWarm`; first launch on a slow card, Dec 11, 2026). The readout names the plan.
        sliceShort(where, atFirst, atFirst.warm.plan === 'first' ? 'first' : 'live');
        // Fault 169: the first frame's draw asks the card for no program. What it made is what was made loose
        // before a second frame.
        const firstRead = reads.find((one) => one.frames >= 1);
        check(firstRead !== undefined && firstRead.frames === 1 ? firstRead.madeLoose.programs === 0 : true, `${where}: the first frame's draw asked the card for no program (${firstRead && firstRead.frames === 1 ? `MADE by it: ${told(firstRead.madeLoose)}` : `not read: the first read with a frame found ${firstRead ? firstRead.frames : '?'} frames; MADE loose by then: ${firstRead ? told(firstRead.madeLoose) : '?'}`})`);
        // The second list: after the first frame, never two slices a frame, only after a frame that left room.
        const rest = await app.until((one) => one.warm.after.ended, 60000);
        const after = rest.last.warm.after;
        const frames = rest.last.warm.frames;
        const tooSoon = reads.filter((one) => one.frames === 0 && one.warm !== null && one.warm.after.slices.length > 0);
        check(tooSoon.length === 0, `${where}: no slice of the second list ran before the first frame (${tooSoon.length} reads found one)`);
        check(after.slices.length <= frames.room && frames.room <= frames.drawn, `${where}: never two slices a frame, and a slice only after a frame that left room (${after.slices.length} slices; ${frames.room} of ${frames.drawn} frames left room)`);
        const afterNames = after.listed;
        const slabsLast = afterNames.every((part, at) => !part.endsWith('-slab') || afterNames.slice(at).every((later) => later.endsWith('-slab')));
        check(after.slices.every((slice) => slice.step === 'fill') && slabsLast && afterNames.every((part) => atFirst.warm.slices.some((slice) => slice.part === part && slice.step === 'empty')), `${where}: the second list is the parts met empty, to be filled, slabs last (${afterNames.length} parts: ${afterNames.join(', ') || 'none'})`);
        const over = after.slices.filter((slice) => slice.seconds * 1000 > LIVE_SLICE_MS);
        const overBy = {};
        for (const slice of over) overBy[slice.part] = (overBy[slice.part] ?? 0) + 1;
        console.log(`     LOGGED, not asserted (line 308): behind the live page ${after.done} of ${afterNames.length} parts filled in ${after.slices.length} slices${rest.held ? '' : ' when the watch ended (60 s)'}; ${frames.room} of ${frames.drawn} frames left room; ${over.length} slices over ${LIVE_SLICE_MS} ms${over.length ? ` (${Object.entries(overBy).map(([part, count]) => `${part} ${count}`).join(', ')})` : ''}; heard ${after.heard.length}${after.heard.length ? `: ${after.heard[0]}` : ''}`);
        console.log(`     MADE in the slices of the second list, by part (line 304: each should be none): ${Object.entries(rest.last.madeAfter).map(([part, made]) => `${part}: ${told(made)}`).join('; ') || 'nothing'}; MADE loose, at a first draw: ${told(rest.last.madeLoose)}`);
        check(app.problems.length === 0, `${where}: no error and no call outside (${app.problems[0] ?? 'none'})`);
        console.log(`     the first frame was read ${firstRead ? firstRead.at : '?'} ms after the page was asked for`);
        record[`live-${size}`] = { ...lean(rest.last), firstFrameMs: firstRead ? firstRead.at : null, reads: reads.length, afterEnded: rest.held, afterSlices: after.slices };
        await app.close();
      }
    }
  }

  if (run === 'first') {
    // Fault 154: the first drawn frame on iPhone under one kind. A frame's draw that makes a program holds the page
    // while the card links it; with every name of `partsOf()` asked behind the cover it makes none.
    const less = (a, b) => Object.fromEntries(KINDS.map((key) => [key, a[key] - b[key]]));
    const geometries = (alive) => (alive && typeof alive.geometries === 'number' ? alive.geometries : null);
    const size = 'iphone';
    const rows = {};
    {
      // In capture: read at `ready` (no frame drawn), one frame drawn, read again. The counts are exact.
      const app = await openCapture(browser, origin, formatFor(config, size), `kind=${FIRST_KIND}`, 'now', countMade);
      const before = await app.page.evaluate(readPage);
      await app.page.evaluate(() => window.drawn.frame(0));
      const after = await app.page.evaluate(readPage);
      const made = less(after.made, before.made);
      const where = `capture ${size} kind=${FIRST_KIND} #/now`;
      console.log(`     ${where}: the list ${before.warm ? `${before.warm.done} of ${before.warm.listed.length} parts met in ${before.warm.slices.length} slices (${before.warm.listed.join(', ')})` : 'none: this build has no caller'}; MADE before the first frame ${told(before.made)}`);
      console.log(`     ${where}: THE FIRST DRAWN FRAME MADE ${told(made)}; geometries alive ${geometries(before.alive) ?? '?'} before it, ${geometries(after.alive) ?? '?'} after it; ${(after.drew ?? []).length} parts drawn`);
      check(before.frames === 0 && after.frames === 1, `${where}: read with no frame drawn, then with one (${before.frames}, ${after.frames})`);
      check(made.programs === 0, `${where}: the first drawn frame asked the card for no program (${made.programs})`);
      check(app.outside.length === 0 && app.errors.length === 0, `${where}: no error and no call outside (${app.errors[0] ?? app.outside[0] ?? 'none'})`);
      rows.capture = { where, listed: before.warm ? before.warm.listed : null, madeBefore: before.made, made, geometriesBefore: geometries(before.alive), geometriesAfter: geometries(after.alive), drew: after.drew };
      await app.close();
    }
    if (process.env.FIRST_CAPTURE_ONLY !== '1') {
      // On a visitor's page: read every ASK_MS; the first read that finds a frame says how many it found.
      const app = await openLive(size, `size=${size}&kind=${FIRST_KIND}`, 'now');
      const { last, held, reads } = await app.until((one) => one.warm !== null && one.warm.ended && one.warm.listed.length > 0 && one.frames >= 1 && one.shown === true);
      const where = `live ${size} ${app.address}`;
      const firstRead = reads.find((one) => one.frames >= 1) ?? last;
      const beforeRead = [...reads].reverse().find((one) => one.frames === 0 && one.warm !== null && one.warm.ended) ?? null;
      const whole = [...new Set(last.warm.slices.filter((slice) => slice.step === null).map((slice) => slice.part))];
      const empty = [...new Set(last.warm.slices.filter((slice) => slice.step === 'empty').map((slice) => slice.part))];
      const before = geometries(firstRead.aliveAtEnd) ?? geometries(beforeRead ? beforeRead.alive : null);
      check(held, `${where}: the first list ended and a frame was drawn and shown (${last.frames} frames, shown ${last.shown})`);
      console.log(`     ${where}: the cover's list ${last.warm.done} of ${last.warm.listed.length} parts met in ${last.warm.slices.length} slices; WHOLE ${whole.length} (${whole.join(', ')}); empty ${empty.length}; MADE under the cover ${told(firstRead.madeAtEnd ?? firstRead.made)}`);
      console.log(`     ${where}: THE FIRST DRAWN FRAME MADE ${told(firstRead.madeLoose)} (read at frame ${firstRead.frames}, ${firstRead.at} ms after the page was asked for); geometries alive ${before ?? (KINDS.every((key) => firstRead.madeLoose[key] === 0) ? 'as after (nothing was made)' : '?')} before it, ${geometries(firstRead.alive) ?? '?'} at that read; ${(firstRead.drew ?? []).length} parts drawn`);
      check(firstRead.frames === 1, `${where}: the first read with a frame found one frame, so the count is the first frame's alone (${firstRead.frames})`);
      check(firstRead.madeLoose.programs === 0, `${where}: the first drawn frame asked the card for no program (${firstRead.madeLoose.programs})`);
      check(app.problems.length === 0, `${where}: no error and no call outside (${app.problems[0] ?? 'none'})`);
      rows.live = { where, listed: last.warm.listed, whole, empty, madeUnderCover: firstRead.madeAtEnd ?? firstRead.made, made: firstRead.madeLoose, readAtFrame: firstRead.frames, geometriesBefore: before, geometriesAtRead: geometries(firstRead.alive), drew: firstRead.drew };
      await app.close();
    }
    record.first = rows;
    record.kind = FIRST_KIND;
  }

  if (run === 'ready') {
    // LOGGED beside the small icons' numbers of 4:22 AM MT (a live Desktop page, rainbow, level=high: 53 parts left at
    // ready, +9 programs and +43 buffers nine seconds on): the four counts when the page says ready and 9 s later.
    const less = (a, b) => Object.fromEntries(KINDS.map((key) => [key, a[key] - b[key]]));
    const rows = [];
    for (const size of SIZES) for (const level of READY_LEVELS) {
      const app = await openLive(size, `size=${size}&kind=${READY_KIND}&level=${level}`, 'now');
      const where = `${size} ${app.address}`;
      // Ready, as a visitor has it: the page's own promise kept (type and data in hand) and the cover gone.
      await app.page.evaluate(() => window.drawn.ready);
      const a = (await app.until((one) => one.shown === true)).last;
      await new Promise((resolve) => setTimeout(resolve, READY_AGAIN_MS));
      const b = await app.read();
      const since = less(b.made, a.made);
      const alive = (one) => (one.alive ? `${one.alive.programs} programs, ${one.alive.geometries} geometries, ${one.alive.textures} textures alive` : 'no count alive');
      console.log(`     ${where} AT READY (frame ${a.frames}): MADE ${told(a.made)}; ${alive(a)}; the world: ${a.warmed} parts met by a door, ${a.warmLeft} left, warmReady ${a.warmReady}; the cover's list ${a.warm.ended ? 'over' : 'NOT over'}, ${a.warm.done} of ${a.warm.listed.length} parts`);
      console.log(`     ${where} 9 s LATER (frame ${b.frames}): MADE ${told(b.made)}; ${alive(b)}; the world: ${b.warmed} met, ${b.warmLeft} left`);
      // Met, thrown and given up, counted apart and named (the lead's ruling of Dec 7, 2026, 1:22 PM MT): a door
      // that throws is counted on by the bar and is NOT warm, so a throw is always red; a part given up is listed
      // with the calls its door was given, by answer, and the lead rules on each.
      const threw = a.warm.threw ?? [], gaveUp = a.warm.gaveUp ?? [];
      const callsOf = (part) => { const of = a.warm.slices.filter((slice) => slice.part === part); return `${part}: ${of.length} calls (${of.filter((slice) => slice.said === 'more').length} "more", ${of.filter((slice) => slice.said === 'wait').length} "wait")`; };
      console.log(`     ${where} THE COVER'S LIST: ${a.warm.listed.length} listed; ${a.warm.done - threw.length} met, ${threw.length} thrown, ${gaveUp.length} given up; thrown: ${a.warm.heard.filter((line) => threw.some((part) => line.startsWith(`${part}: `))).join(' | ') || 'none'}; given up: ${gaveUp.map(callsOf).join('; ') || 'none'}; the two with the most calls: ${[...new Set(a.warm.slices.map((slice) => slice.part))].map((part) => [part, a.warm.slices.filter((slice) => slice.part === part).length]).sort((x, y) => y[1] - x[1]).slice(0, 2).map(([part, calls]) => `${part} ${calls}`).join(', ')}`);
      check(threw.length === 0, `${where}: no door threw behind the cover (${threw.length} thrown: ${threw.join(', ') || 'none'})`);
      check(gaveUp.length === 0, `${where}: no part was given up behind the cover (${gaveUp.map(callsOf).join('; ') || 'none'})`);
      // The world's two words (its answer of Dec 7, 2026, 1:54 PM MT, by the lead): `warmReady` says the pipeline stands for the layout in hand; the list met is `warmReady` AND `warmLeft` 0.
      check(a.warm.ended && a.warmReady === true && a.warmLeft === 0 && a.warm.done - threw.length === a.warm.listed.length, `${where}: ready is said with the cover's list met whole (${a.warm.done - threw.length} met of ${a.warm.listed.length}; the world's warmReady ${a.warmReady}, warmLeft ${a.warmLeft})`);
      check(KINDS.every((key) => since[key] === 0), `${where}: nothing was made in the 9 s after ready (${told(since)}; in the second list's slices, by part: ${Object.entries(b.madeAfter).map(([part, made]) => `${part}: ${told(made)}`).join('; ') || 'nothing'}; at a draw: ${told(b.madeLoose)})`);
      check(app.problems.length === 0, `${where}: no error and no call outside (${app.problems[0] ?? 'none'})`);
      rows.push({ size, level, kind: READY_KIND, address: app.address, atReady: { frames: a.frames, made: a.made, alive: a.alive, warmed: a.warmed, warmLeft: a.warmLeft, warmReady: a.warmReady }, later: { frames: b.frames, made: b.made, alive: b.alive, warmed: b.warmed, warmLeft: b.warmLeft }, since });
      await app.close();
    }
    record.ready = rows;
  }

  if (run === 'rest') {
    /** What a page has made since its first list ended: nothing while `__madeAtEnd` stands unset. */
    const sinceEnd = (one) => (one.madeAtEnd === null ? none() : Object.fromEntries(KINDS.map((key) => [key, one.made[key] - one.madeAtEnd[key]])));
    const less = (a, b) => Object.fromEntries(KINDS.map((key) => [key, a[key] - b[key]]));
    const byPart = (one) => Object.entries(one.madeAfter).filter(([, made]) => KINDS.some((key) => made[key] > 0)).map(([part, made]) => `${part}: ${told(made)}`).join('; ') || 'nothing';
    const rows = [];
    for (const size of REST_SIZES) for (const { name: day, query } of REST_PAGES) {
      const app = await openLive(size, `size=${size}${query}&level=high`, 'now');
      const where = `${size} ${app.address}`;
      // To rest: the first list over, the opening seen and over, no move, and frames drawn at rest.
      let opened = false;
      let restFrom = null;
      const rested = await app.untilByMotion((one) => {
        if (one.opening) opened = true;
        const atRest = one.warm !== null && one.warm.ended && one.warm.listed.length > 0 && one.shown === true && one.opening === false && one.move === null;
        restFrom = atRest ? restFrom ?? one.frames : null;
        return atRest && one.frames >= restFrom + FRAMES_AT_REST;
      });
      const a = rested.last;
      check(rested.held && opened, `${where}: the cover went, the opening ran whole and the page came to rest (frame ${a.frames}; an opening was read: ${opened})`);
      const toRest = sinceEnd(a);
      check(KINDS.every((key) => toRest[key] === 0), `${where}: from the cover's end through the whole opening to rest nothing was made (${told(toRest)}; in the second list's slices, by part: ${byPart(a)}; at a draw, outside any slice: ${told(a.madeLoose)})`);
      console.log(`     the cover's list: ${a.warm.listed.length} parts in ${a.warm.slices.length} slices, ${a.warm.seconds.toFixed(3)} s; MADE under the cover ${a.madeAtEnd ? told(a.madeAtEnd) : told(a.made)}; behind the live page ${a.warm.after.done} of ${a.warm.after.listed.length} parts filled`);
      // To the end of the second list (the lead's ruling of 4:12 AM MT: filling only, and it ends on every machine).
      const shownAt = rested.reads.find((one) => one.shown === true)?.at ?? null;
      const filled = await app.until((one) => one.warm.after.ended, REST_WAIT_MS);
      const f = filled.last;
      const endAt = filled.reads.find((one) => one.warm.after.ended)?.at ?? null;
      const toEnd = sinceEnd(f);
      check(filled.held, `${where}: the second list came to its end (${f.warm.after.done} of ${f.warm.after.listed.length} parts in ${f.warm.after.slices.length} slices; ${f.warm.frames.room} of ${f.warm.frames.drawn} frames left room, ${f.warm.frames.starved} slices were given at rest with none)`);
      check(KINDS.every((key) => toEnd[key] === 0), `${where}: from the cover's end through every slice of the second list nothing was made (${told(toEnd)}; in its slices, by part: ${byPart(f)}; at a draw, outside any slice: ${told(f.madeLoose)})`);
      console.log(`     LOGGED: the second list ended ${shownAt === null || endAt === null ? '?' : ((endAt - shownAt) / 1000).toFixed(1)} s after the page was shown (read every ${ASK_MS} ms); its slices took ${f.warm.after.seconds.toFixed(3)} s, the longest ${f.warm.after.longest ? `${(f.warm.after.longest.seconds * 1000).toFixed(1)} ms (${f.warm.after.longest.part})` : 'none'}`);
      await app.page.evaluate(() => window.drawn.stepLevel('medium'));
      const down = await app.until((one) => one.tier === 'medium' && one.frames >= f.frames + FRAMES_AT_REST);
      const b = down.last;
      const madeDown = less(b.made, f.made);
      check(down.held && KINDS.every((key) => madeDown[key] === 0), `${where}: one step of level down, to medium, made nothing (${told(madeDown)}; frame ${b.frames}, drawn at ${b.tier})`);
      await app.page.evaluate(() => window.drawn.stepLevel('high'));
      const up = await app.until((one) => one.tier === 'high' && one.frames >= b.frames + FRAMES_AT_REST);
      const c = up.last;
      const madeUp = less(c.made, b.made);
      check(up.held && KINDS.every((key) => madeUp[key] === 0), `${where}: the step back up, to high, made nothing (${told(madeUp)}; frame ${c.frames}, drawn at ${c.tier})`);
      if (KINDS.some((key) => madeDown[key] + madeUp[key] > 0)) console.log(`     MADE across the two steps, in the second list's slices by part: ${byPart(c)}; outside any slice since the cover: ${told(c.madeLoose)}`);
      check(app.problems.length === 0, `${where}: no error and no call outside (${app.problems[0] ?? 'none'})`);
      rows.push({ size, day, address: app.address, restFrame: a.frames, madeUnderCover: a.madeAtEnd ?? a.made, toRest, toEnd, afterEndedS: shownAt === null || endAt === null ? null : (endAt - shownAt) / 1000, afterSlices: f.warm.after.slices.length, frames: f.warm.frames, madeDown, madeUp, madeAfter: c.madeAfter, madeLoose: c.madeLoose, ...(STACKS ? { said: await app.page.evaluate(() => { const info = window.drawn.info(); return { dataMode: info.dataMode, kind: info.kind, place: info.place, worldTime: info.worldTime, address: info.address }; }), framesAt: { rest: a.frames, secondListEnd: f.frames, down: b.frames, up: c.frames }, stacks: await app.page.evaluate(() => Object.values(window.__madeStacks ?? {})) } : {}), listed: a.warm.listed, slices: a.warm.slices.length, coverSeconds: a.warm.seconds });
      await app.close();
    }
    record.rest = rows;
  }

  if (run === 'made-early') {
    // A live page whose address names its level (no probe, no steps): the counts when the first list ended, then
    // each screen of the walk at rest, by the address as a visitor's tap changes it.
    const app = await openLive('desktop', 'level=high', 'now');
    const rest = (frames0) => (one) => one.warm !== null && one.warm.ended && one.warm.listed.length > 0 && one.opening === false && one.move === null && one.frames >= frames0 + FRAMES_AT_REST;
    const walk = [];
    let framesBefore = 0;
    for (const [step, route] of WALK.entries()) {
      if (step > 0) {
        framesBefore = (await app.read()).frames;
        await app.page.evaluate((to) => { window.location.hash = `#/${to}`; }, route);
        // The move begins with the next frame drawn: one frame first, so `move` is not read as over before it began.
        await app.until((one) => one.frames >= framesBefore + 1);
        framesBefore = (await app.read()).frames;
      }
      const { last, held } = await app.untilByMotion(rest(framesBefore));
      check(held, `${app.address}: the page came to rest on /${route} (frame ${last.frames}, opening ${last.opening}, move ${last.move ? last.move.name : 'none'})`);
      walk.push({ route, frames: last.frames, made: last.made, madeAtEnd: last.madeAtEnd, madeAfter: last.madeAfter, madeLoose: last.madeLoose, filled: last.warm.after.done, toFill: last.warm.after.listed.length });
      console.log(`     /${route} at rest, frame ${last.frames}: MADE so far ${told(last.made)}; ${last.warm.after.done} of ${last.warm.after.listed.length} parts filled`);
    }
    const end = walk[walk.length - 1];
    const inSlices = none();
    for (const made of Object.values(end.madeAfter)) for (const key of KINDS) inSlices[key] += made[key];
    const since = Object.fromEntries(KINDS.map((key) => [key, inSlices[key] + end.madeLoose[key]]));
    console.log(`     after the walk of ${WALK.join(', ')}: MADE ${told(end.made)}; since the first list ended ${told(since)}`);
    console.log(`     of that, in the slices of the second list, by part: ${Object.entries(end.madeAfter).filter(([, made]) => KINDS.some((key) => made[key] > 0)).map(([part, made]) => `${part}: ${told(made)}`).join('; ') || 'nothing'}`);
    console.log(`     and at a first draw, outside any slice: ${told(end.madeLoose)}`);
    // BY FRAME, for the seats whose parts make late: each count of frames drawn at which something was asked for, the
    // screen the walk was on its way to, what was made, the shaders named there, and the parts first in the next frame.
    const finish = await app.read();
    const toScreen = (frame) => walk.find((one) => frame < one.frames)?.route ?? walk[walk.length - 1].route;
    const firstIn = (frame) => finish.partsFirstIn[frame] ?? [];
    const byFrame = Object.entries(finish.madeByFrame).map(([frame, made]) => ({ frame: Number(frame), made })).sort((a, b) => a.frame - b.frame);
    console.log(`     BY FRAME (a thing counted at n was made while frame n + 1 was drawn or just before it; ${byFrame.length} counts hold something):`);
    for (const { frame, made } of byFrame) {
      const shaders = finish.shadersByFrame[frame] ?? [];
      const sizes = Object.entries(finish.bufferBytesByFrame[frame] ?? {}).sort((a, b) => Number(a[0]) - Number(b[0])).map(([bytes, many]) => `${bytes} B x ${many}`);
      console.log(`       at ${frame} drawn, on the way to /${toScreen(frame)}: ${told(made)}; parts first in frame ${frame + 1}: ${firstIn(frame + 1).join(', ') || 'none'}${firstIn(frame).length > 0 && frame > 0 ? `; first in frame ${frame}: ${firstIn(frame).join(', ')}` : ''}${sizes.length > 0 ? `; buffers first filled: ${sizes.join(', ')}` : ''}${shaders.length > 0 ? `; shaders: ${shaders.join(' | ')}` : ''}`);
    }
    record.byFrame = byFrame.map(({ frame, made }) => ({ frame, to: toScreen(frame), made, partsFirstInNext: firstIn(frame + 1), partsFirstInThis: firstIn(frame), shaders: finish.shadersByFrame[frame] ?? [], bufferBytes: finish.bufferBytesByFrame[frame] ?? {} }));
    for (const key of KINDS) check(since[key] === 0, `made-early: ${key} made after the first list ended: ${since[key]} (${inSlices[key]} in the second list's slices, ${end.madeLoose[key]} at a first draw)`);
    check(app.problems.length === 0, `${app.address}: no error and no call outside (${app.problems[0] ?? 'none'})`);
    record.walk = walk;
    record.since = since;
    await app.close();
  }
});

writeFileSync(join(OUT, `warm-door-${run}.json`), `${JSON.stringify(record, null, 1)}\n`);
console.log(failures.length === 0 ? `warm-door (${run}): all hold` : `warm-door (${run}): ${failures.length} FAILED\n${failures.map((line) => `  ${line}`).join('\n')}`);
process.exit(failures.length === 0 ? 0 : 1);
