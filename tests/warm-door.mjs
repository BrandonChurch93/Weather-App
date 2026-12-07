// The warm-up behind the preloader, on the page (src/app/warm.ts, the page's half; the seam `warmBuffers(): number`
// of src/capture/drawn.ts; the world's door, src/world/index.ts `World.warmBuffers`; kit/03-METHOD.md, part 16, lines
// 303, 304 and 308; the lead's orders of Dec 6, 2026, 9:03 and 9:09 PM MT). The slicer's own tests are
// tests/frame-warm.test.ts. Not part of `npm run test` (a browser). Two runs:
//   node tests/warm-door.mjs               `slice-short` on the three sizes, in capture and on a live page: the slices run
//                                          in the order of the list written ahead, one part a slice, every part of the
//                                          list met; the runtime's number after each slice is the world's (parts left);
//                                          no slice asks the card for more than one program; no door was heard to
//                                          throw; on a live page the first frame is made unseen before the warm-up and
//                                          the page is not shown before the warm-up is over, the warm-up comes after
//                                          the probe, and the preloader's bar never moves back and ends full. The slices' times
//                                          are LOGGED and not asserted (line 308: the build machine draws in
//                                          software), the longest with its part. Exit 0 when all hold.
//   node tests/warm-door.mjs --made-early  `made-early`: the four counts (programs, textures, buffers, targets MADE,
//                                          counted in the page) read at the end of the preloader and again after a
//                                          walk of Now, Map, Storm and Places on a live page. Exit 0 only when the two
//                                          reads are equal. It fails while a part makes its things at its first draw
//                                          and not behind its door (fault 149: the world's, the stage's, the land's).
// Every address here names its view, and each page is fresh. `data=showcase` keeps a page on fixed data.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';

const OUT = join(ROOT, 'out', 'work', 'warm-door');
mkdirSync(OUT, { recursive: true });
const config = readJson('config/showcase.json');
const SIZES = ['desktop', 'ipad', 'iphone'];
const KINDS = ['programs', 'textures', 'buffers', 'targets'];
/** The most a page is waited on, ms of the machine's own time, and how often it is asked. */
const WAIT_MS = 300000;
const ASK_MS = 50;
/** `made-early`: the frames drawn at rest on a screen of the walk before its counts are read. */
const FRAMES_AT_REST = 3;
const WALK = ['now', 'map', 'storm', 'places'];
const run = process.argv.includes('--made-early') ? 'made-early' : 'slice-short';
const failures = [];
const record = { run };
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};
const told = (made) => KINDS.map((kind) => `${made[kind]} ${kind}`).join(', ');

/**
 * Counted in the page before any script of the app runs: the four counts of part 16, each a count of things MADE.
 * `__madeAtEnd`: the counts as they stood when the first thing was asked for after the warm-up ended (so what the
 * preloader made, exactly; null while nothing has been made since). `__madeBySlice`: the programs asked for while
 * a slice ran, by the slice's part.
 */
function countMade() {
  const made = { programs: 0, textures: 0, buffers: 0, targets: 0 };
  window.__made = made;
  window.__madeAtEnd = null;
  window.__madeBySlice = {};
  const count = (name, key) => {
    const own = WebGL2RenderingContext.prototype[name];
    WebGL2RenderingContext.prototype[name] = function counted(...args) {
      const warm = window.drawn && window.drawn.warm ? window.drawn.warm() : null;
      if (warm && warm.ended && warm.meeting === null && window.__madeAtEnd === null) window.__madeAtEnd = { ...made };
      if (warm && warm.meeting !== null) {
        const slice = (window.__madeBySlice[warm.meeting] ??= { programs: 0, textures: 0, buffers: 0, targets: 0 });
        slice[key] += 1;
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
    warmed: world && Array.isArray(world.warmed) ? world.warmed : null,
    warmLeft: world ? world.warmLeft ?? null : null,
    move: info ? info.move ?? null : null,
    opening: info ? (info.opening ?? null) !== null : null,
    made: { ...window.__made },
    madeAtEnd: window.__madeAtEnd ? { ...window.__madeAtEnd } : null,
    madeBySlice: JSON.parse(JSON.stringify(window.__madeBySlice)),
  };
};

/** The checks of a warm-up that is over, the same in capture and live. `where` names the page. */
function sliceShort(where, one) {
  const warm = one.warm;
  if (!warm) { check(false, `${where}: the page has a readout of its warm-up (window.drawn.warm)`); return; }
  const list = one.registered ?? [];
  const n = list.length;
  check(n > 0 && one.drawer === 'pipeline', `${where}: the world has built parts and draws by its pipeline (${n} parts, drawer ${one.drawer})`);
  check(warm.ended && warm.done === n && warm.listed.length === n, `${where}: every part of the list was met (${warm.done} parts of ${warm.listed.length} listed in ${warm.slices.length} slices, ${n} parts registered)`);
  // The order of the list written ahead: each slice meets the first part the world has not finished, so the parts
  // of the slices, a part met again counted once, are the list. (A part whose door says "more" has several slices.)
  const order = warm.slices.map((slice) => slice.part).filter((part, at, all) => at === 0 || part !== all[at - 1]);
  const firstOut = order.findIndex((part, at) => part !== list[at]);
  check(order.length === n && firstOut === -1, `${where}: the slices ran in the order of the list written ahead, one part a slice${firstOut === -1 ? '' : ` (slice ${firstOut} met ${order[firstOut]}, the list says ${list[firstOut]})`}`);
  // The runtime's number is the world's: it never rises, it ends at none, and the part a slice met is the one the
  // number before it points at (n less the parts left); the world's own readout says none left.
  const wrong = warm.slices.findIndex((slice, at) => {
    const before = at === 0 ? n : warm.slices[at - 1].left;
    return slice.left > before || slice.left < before - 1 || list[n - before] !== slice.part;
  });
  check(wrong === -1 && warm.leftAtEnd === 0 && one.warmLeft === 0, `${where}: the runtime's number after each slice is the world's, parts left, down to none (the world reads ${one.warmLeft} left${wrong === -1 ? '' : `; slice ${wrong} met ${warm.slices[wrong].part} and read ${warm.slices[wrong].left}`})`);
  const doors = one.warmed ?? [];
  const doorsInOrder = doors.every((part, at) => list.indexOf(part) !== -1 && (at === 0 || list.indexOf(part) > list.indexOf(doors[at - 1])));
  check(doorsInOrder, `${where}: the parts whose drawer had a door were called in the list's order (${doors.length} of ${n} have one${doors.length ? `: ${doors.join(', ')}` : ''})`);
  check(warm.heard.length === 0, `${where}: no door was heard to throw (${warm.heard[0] ?? 'none'})`);
  check(warm.unmet === null && warm.gaveUp === null, `${where}: the world never answered none where parts were not met, and no door said "more" past the limit (${warm.unmet === null ? 'never' : `answered ${warm.unmet}`}; ${warm.gaveUp ? `${warm.gaveUp.part} after ${warm.gaveUp.calls} calls` : 'none'})`);
  const heavy = Object.entries(one.madeBySlice).filter(([, made]) => made.programs > 1);
  check(heavy.length === 0, `${where}: no slice asked the card for more than one program (${heavy.map(([part, made]) => `${part} ${made.programs}`).join(', ') || 'none did'})`);
  const inSlices = { programs: 0, textures: 0, buffers: 0, targets: 0 };
  for (const made of Object.values(one.madeBySlice)) for (const kind of KINDS) inSlices[kind] += made[kind];
  console.log(`     MADE inside the slices, all together: ${told(inSlices)}`);
}

await withApp(async ({ browser, origin }) => {
  /** A fresh live page of the day that ships. `query` stands before the `#`; the route after it. */
  const openLive = async (size, query, route) => {
    const preset = config.sizes[size];
    const context = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.addInitScript(countMade);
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
    return { page, context, problems, address, read, until, close: () => context.close() };
  };

  if (run === 'slice-short') {
    for (const size of SIZES) {
      // In capture: the warm-up is whole before `ready`.
      {
        const app = await openCapture(browser, origin, formatFor(config, size), '', 'now', countMade);
        const one = await app.page.evaluate(readPage);
        const where = `capture ${size}`;
        check(one.frames === 0, `${where}: at \`ready\` no frame has been drawn (${one.frames})`);
        sliceShort(where, one);
        check(app.outside.length === 0 && app.errors.length === 0, `${where}: no error and no call outside (${app.errors[0] ?? app.outside[0] ?? 'none'})`);
        record[`capture-${size}`] = { ...one, warm: { ...one.warm, slices: undefined } };
        await app.close();
      }
      // In capture with the stand-in drawer: the world has no door to meet, the runtime's number is 0, no slice runs.
      if (size === 'desktop') {
        const app = await openCapture(browser, origin, formatFor(config, size), 'drawer=standins', 'now', countMade);
        const one = await app.page.evaluate(readPage);
        check(one.drawer === 'standins' && one.warm && one.warm.ended && one.warm.slices.length === 0 && one.warm.listed.length === 0 && one.warmLeft === 0, `capture ${size}, drawer=standins: nothing is listed and no slice runs (drawer ${one.drawer}, ${one.warm ? one.warm.slices.length : '?'} slices, the world reads ${one.warmLeft} left)`);
        await app.close();
      }
      // On the live page of the product (probed): the probe, then the warm-up, then the first frame, shown.
      {
        const app = await openLive(size, '', 'now');
        const { last, held, reads } = await app.until((one) => one.warm !== null && one.warm.ended && one.frames >= 1 && one.shown === true);
        const where = `live ${size} ${app.address}`;
        check(held, `${where}: the warm-up ended and a frame was drawn and shown (${last.frames} frames, shown ${last.shown})`);
        // The first frame is MADE behind the preloader, unseen, before the warm-up (the pipeline of the size is made by
        // its first frame, and the world's door warms nothing before it stands: `warmReady`); none is SHOWN before the
        // warm-up is over.
        const early = reads.filter((one) => one.warm !== null && !one.warm.ended && one.shown === true);
        check(early.length === 0, `${where}: of ${reads.length} reads none found the page shown before the warm-up was over (${early.length} did)`);
        const unmade = reads.filter((one) => one.warm !== null && one.warm.done > 0 && one.frames === 0);
        check(unmade.length === 0, `${where}: no slice was done before the first frame was made (${unmade.length} reads found one)`);
        const pre = last.preloader;
        check(pre !== null && pre.ended && pre.fill === 1 && pre.listed[0] === 'page:the level' && pre.listed[1] === 'page:the first frame' && pre.listed.length === last.warm.listed.length + 2, `${where}: the preloader's list is the probe, the first frame and the world's parts, and it ended full (${pre ? `${pre.listed.length} listed, fill ${pre.fill}, ended ${pre.ended}` : 'no readout'})`);
        check(pre !== null && pre.unmet.length === 0 && pre.warmWhole === true, `${where}: every part of the list was met and the world's 0 was "nothing left" (unmet: ${pre ? pre.unmet.join(', ') || 'none' : '?'}; warmWhole ${pre ? pre.warmWhole : '?'})`);
        const fills = reads.map((one) => (one.preloader ? one.preloader.fill : 0));
        check(fills.every((fill, i) => i === 0 || fill >= fills[i - 1]), `${where}: of ${reads.length} reads the bar's fill never moved back`);
        console.log(`     LOGGED: the preloader stood ${pre ? pre.stoodSeconds.toFixed(2) : '?'} s from the program's start; spent ${pre ? pre.spent : '?'}`);
        const beforeProbe = reads.filter((one) => one.warm !== null && one.warm.done > 0 && one.level !== null && one.level.by !== 'probe');
        check(last.level !== null && last.level.by === 'probe' && beforeProbe.length === 0, `${where}: the warm-up came after the probe (level by ${last.level ? last.level.by : '?'}; ${beforeProbe.length} reads found a slice done before it)`);
        sliceShort(where, last);
        check(app.problems.length === 0, `${where}: no error and no call outside (${app.problems[0] ?? 'none'})`);
        const warm = last.warm;
        const slow = [...warm.slices].sort((a, b) => b.seconds - a.seconds).slice(0, 3);
        console.log(`     LOGGED, not asserted (line 308): ${warm.slices.length} slices in ${(warm.seconds * 1000).toFixed(1)} ms; the longest ${warm.longest ? `${(warm.longest.seconds * 1000).toFixed(1)} ms (${warm.longest.part})` : 'none'}; then ${slow.slice(1).map((slice) => `${(slice.seconds * 1000).toFixed(1)} ms (${slice.part})`).join(', ')}; against the kit's 50 ms on a card`);
        const first = reads.find((one) => one.frames >= 1);
        console.log(`     the first frame was read ${first ? first.at : '?'} ms after the page was asked for`);
        record[`live-${size}`] = { ...last, firstFrameMs: first ? first.at : null, reads: reads.length };
        await app.close();
      }
    }
  }

  if (run === 'made-early') {
    // A live page whose address names its level (no probe, no steps): the counts at the end of the preloader, then
    // each screen of the walk at rest, by the address as a visitor's tap changes it.
    const app = await openLive('desktop', 'level=high', 'now');
    const rest = (frames0) => (one) => one.warm !== null && one.warm.ended && one.opening === false && one.move === null && one.frames >= frames0 + FRAMES_AT_REST;
    const walk = [];
    let framesBefore = 0;
    for (const route of WALK) {
      if (route !== WALK[0]) {
        framesBefore = (await app.read()).frames;
        await app.page.evaluate((to) => { window.location.hash = `#/${to}`; }, route);
        // The move begins with the next frame drawn: one frame first, so `move` is not read as over before it began.
        await app.until((one) => one.frames >= framesBefore + 1);
        framesBefore = (await app.read()).frames;
      }
      const { last, held } = await app.until(rest(framesBefore));
      check(held, `${app.address}: the page came to rest on /${route} (frame ${last.frames}, opening ${last.opening}, move ${last.move ? last.move.name : 'none'})`);
      walk.push({ route, frames: last.frames, made: last.made, madeAtEnd: last.madeAtEnd });
      console.log(`     /${route} at rest, frame ${last.frames}: MADE so far ${told(last.made)}`);
    }
    const end = walk[walk.length - 1];
    const atEnd = end.madeAtEnd ?? end.made;
    console.log(`     at the end of the preloader: MADE ${told(atEnd)}`);
    console.log(`     after the walk of Now, Map, Storm and Places: MADE ${told(end.made)}`);
    for (const kind of KINDS) check(end.made[kind] === atEnd[kind], `made-early: ${kind} made after the preloader: ${end.made[kind] - atEnd[kind]} (${atEnd[kind]} at its end, ${end.made[kind]} after the walk)`);
    check(app.problems.length === 0, `${app.address}: no error and no call outside (${app.problems[0] ?? 'none'})`);
    record.walk = walk;
    record.atEnd = atEnd;
    await app.close();
  }
});

writeFileSync(join(OUT, `warm-door-${run}.json`), `${JSON.stringify(record, null, 1)}\n`);
console.log(failures.length === 0 ? `warm-door (${run}): all hold` : `warm-door (${run}): ${failures.length} FAILED\n${failures.map((line) => `  ${line}`).join('\n')}`);
process.exit(failures.length === 0 ? 0 : 1);
