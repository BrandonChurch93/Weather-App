// THE LAND IN THE MOVE FROM NOW TO THE MAP, LIVE (kit/FAULTS.md 176: a body whose making begins inside the move was built
// to a slab still under the water and stayed sunk). A live page of a built app with `gate=off`, its time stepped by hand
// (one frame a step), opened on Now; the land's ground is read ahead there, as on a visitor's page; then the Map's button
// is pressed and every frame of the move is read, a still kept of each `EVERY`th, and one of the rest `REST_FRAMES`
// frames after the move ended.
//   WEATHER_DIST=<a built app, outside the repo> node scripts/land/sunk.mjs <size> <out folder> [door | visitor]
// `visitor`: a page as a visitor has it (any built app; no switch, no hook, the machine's own clock), see below.
// `door`: before the button the world's door is called until nothing is left (the look's hook `__worldDoor`, which
// scripts/land/look.mjs `build` leaves on the page), so the land's body is made before the move as behind a preloader.
// Run under `flock /tmp/heavy.lock`. Not a gate and not a test: a look. It asks nothing of any host but its own.
import { mkdirSync, writeFileSync } from 'node:fs';
import { formatFor, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';
import { stopOutside } from './stop-outside.mjs';

const [size = 'desktop', out = '/tmp/land-look/sunk', door = ''] = process.argv.slice(2);
const config = readJson('config/showcase.json');
const format = formatFor(config, size);
/** One frame of the page's own time, ms; the first two frames' step (a live page's opening counts from its second frame). */
const FRAME_MS = 1000 / 60, FIRST_FRAME_MS = 20;
/** A step on Now while the opening plays and the ground is read ahead, ms of the page's time: a slow machine's frame. */
const NOW_STEP_MS = 250;
/** A still of every this many frames of the move; the rest's still this many frames after the move ended. */
const EVERY = 24, REST_FRAMES = 40;
/** The most frames on Now while the ground is read ahead, and the most frames watched after the button. */
const AHEAD_MOST = 600, MOVE_MOST = 900;
/** The most steps waited for the page to be ready, and one such step in ms of the page's time. */
const READY_MOST = 400, READY_STEP_MS = 1000;
/** The page's first instant: fixed, so two runs stand on one time. */
const START = new Date('2026-12-04T19:00:00Z');
/** A visitor's page: the most seconds on Now, the move's shares a still is kept at, the seconds watched after the rest's still. */
const VISITOR_MOST_S = 150, VISITOR_SHARES = [0.1, 0.3, 0.5, 0.7, 0.9], VISITOR_AFTER_S = 20;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

mkdirSync(out, { recursive: true });
await withApp(async ({ browser, origin }) => {
  const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: format.scale, serviceWorkers: 'block' });
  // No page of the app before every outside address is stopped and counted (it throws if the stop is not proved).
  const outside = await stopOutside(context, origin);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  if (door === 'visitor') {
    // AS A VISITOR HAS IT: no switch in the address, no hook, the machine's own clock. Now is left to rest until the land's
    // ground is read ahead (or `VISITOR_MOST_S`), the button is pressed, a still is kept as the move passes each of
    // `VISITOR_SHARES`, and one `REST_FRAMES` frames of 1/60 s after the move ended.
    await page.goto(`${origin}/#/`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    const read = () => page.evaluate(() => {
      const info = window.drawn.info();
      const part = info.world?.parts?.['map-slab'] ?? null;
      return { move: info.move ? Number((info.move.share ?? 0).toFixed(4)) : null, opening: (info.opening ?? null) !== null, inFrame: (info.world?.last?.builtParts ?? []).includes('map-slab'), part: part ? { read: part.read, ahead: part.ahead, first: part.first, share: part.share, grow: part.grow, draws: part.draws, triangles: part.triangles, failed: part.failed } : null };
    });
    const opened = process.hrtime.bigint(), since = (from) => Number((Number(process.hrtime.bigint() - from) / 1e9).toFixed(2));
    let last = await read();
    while (since(opened) < VISITOR_MOST_S && !(last.part && (last.part.ahead || last.part.failed) && !last.opening)) { await sleep(100); last = await read(); }
    const onNowS = since(opened), before = last.part;
    await page.screenshot({ path: `${out}/now.png`, type: 'png' });
    // The page's own readout of its world before the button and at rest after the move: what the move's frames made.
    const made = () => page.evaluate(() => {
      const world = window.drawn.info().world ?? {};
      return { programs: world.pipeline?.programs ?? null, registered: world.registered ?? null, warmed: world.warmed ?? null, builtParts: world.last?.builtParts ?? null, standInParts: world.last?.standInParts ?? null, calls: world.last?.calls ?? null, triangles: world.last?.triangles ?? null, parts: world.parts ?? null };
    });
    const madeBefore = await made();
    const tapped = process.hrtime.bigint();
    await page.getByRole('button', { name: 'Map', exact: true }).first().evaluate((button) => button.click());
    const rows = [], left = [...VISITOR_SHARES];
    let moved = false, ended = null;
    while (since(tapped) < 60) {
      const now = await read();
      if (now.move !== null) moved = true;
      if (moved && now.move === null && ended === null) ended = process.hrtime.bigint();
      let still = null;
      if (ended === null && now.move !== null && left.length > 0 && now.move >= left[0]) { still = `m${String(Math.round(left.shift() * 100)).padStart(3, '0')}`; while (left.length > 0 && now.move >= left[0]) left.shift(); }
      if (ended !== null && since(ended) >= REST_FRAMES / 60) still = 'rest';
      if (still) await page.screenshot({ path: `${out}/${still}.png`, type: 'png' });
      rows.push({ s: since(tapped), ...now, still });
      if (still === 'rest') break;
    }
    const madeAtRest = await made();
    writeFileSync(`${out}/made.json`, JSON.stringify({ before: madeBefore, atRest: madeAtRest }, null, 1));
    // After the rest's still: whether the land comes whole later, watched `VISITOR_AFTER_S` more.
    const restAt = process.hrtime.bigint();
    let later = await read();
    while (since(restAt) < VISITOR_AFTER_S && !(later.part && later.part.draws > 0 && !later.part.first && later.part.share >= 1 && later.part.grow >= 1)) { await sleep(100); later = await read(); }
    await page.screenshot({ path: `${out}/later.png`, type: 'png' });
    const record = { size, visitor: true, onNowS, before, moveEndedS: ended === null ? null : Number((Number(ended - tapped) / 1e9).toFixed(2)), firstTheLandDrewS: rows.find((row) => row.part && row.inFrame && row.part.draws > 0)?.s ?? null, atRest: rows[rows.length - 1], laterS: since(restAt), later, outsideAskedAndStopped: outside.asked, outsideHosts: outside.hosts(), errors, rows };
    writeFileSync(`${out}/sunk.json`, JSON.stringify(record, null, 1));
    console.log(JSON.stringify({ ...record, rows: rows.length }));
    await context.close();
    return;
  }
  await page.clock.install({ time: START });
  await page.clock.pauseAt(new Date(START.getTime() + 1000));
  await page.goto(`${origin}/index.html?gate=off#/`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
  // The page is ready when its values are in; an ask of them that waits on the page's own time waits on these steps.
  await page.evaluate(() => { window.drawn.ready.then(() => { window.__sunkReady = true; }, () => { window.__sunkReady = true; }); });
  let waited = 0;
  const began = process.hrtime.bigint(), at = () => (Number(process.hrtime.bigint() - began) / 1e9).toFixed(1);
  while (!(await page.evaluate(() => window.__sunkReady === true))) {
    if (waited >= READY_MOST) throw new Error(`the page was not ready after ${READY_MOST} steps of ${READY_STEP_MS} ms`);
    await page.clock.fastForward(READY_STEP_MS);
    await sleep(50);
    waited += 1;
    if (waited % 5 === 0) console.error(`${at()} s not ready: ${waited} steps`);
  }
  console.error(`ready after ${waited} steps`);
  const step = async (ms) => {
    await page.clock.fastForward(ms);
    return page.evaluate(() => {
      const info = window.drawn.info();
      const part = info.world?.parts?.['map-slab'] ?? null;
      return { move: info.move ? Number((info.move.share ?? 0).toFixed(4)) : null, inFrame: (info.world?.last?.builtParts ?? []).includes('map-slab'), part: part ? { read: part.read, ahead: part.ahead, first: part.first, share: part.share, grow: part.grow, draws: part.draws, triangles: part.triangles, failed: part.failed } : null };
    });
  };
  for (let i = 0; i < 2; i += 1) await step(FIRST_FRAME_MS);
  console.error(`two frames, ${at()} s`);
  // On Now: the ground is read ahead, a few slices a frame; a file comes in the machine's own time, so the page gives way.
  let onNow = 0, last = await step(NOW_STEP_MS);
  while (onNow < AHEAD_MOST && !(last.part && (last.part.ahead || last.part.failed))) {
    if (!last.part || !last.part.read) await sleep(20);
    last = await step(NOW_STEP_MS);
    onNow += 1;
    if (onNow % 5 === 0) console.error(`${at()} s on Now: ${onNow} steps, read ${last.part?.read ?? null}, ahead ${last.part?.ahead ?? null}`);
  }
  // The door, where asked: until nothing is left, one call an ask of the page.
  let doorCalls = null;
  if (door === 'door') {
    doorCalls = 0;
    for (; doorCalls < 20000; doorCalls += 1) if ((await page.evaluate(() => globalThis.__worldDoor())) === 0) break;
  }
  const before = (await step(FRAME_MS)).part;
  await page.screenshot({ path: `${out}/now.png`, type: 'png' });
  await page.getByRole('button', { name: 'Map', exact: true }).first().evaluate((button) => button.click());
  const rows = [];
  let moved = false, ended = null;
  for (let n = 0; n < MOVE_MOST; n += 1) {
    const now = await step(FRAME_MS);
    if (now.move !== null) moved = true;
    if (moved && now.move === null && ended === null) ended = n;
    const still = ended === null ? n % EVERY === 0 : n === ended + REST_FRAMES;
    if (still) await page.screenshot({ path: `${out}/${ended === null ? 'm' : 'rest'}${String(n).padStart(3, '0')}.png`, type: 'png' });
    rows.push({ frame: n, ...now, still });
    if (n % 40 === 0) console.error(`${at()} s the move: frame ${n}, share ${now.move}, land ${JSON.stringify(now.part && { first: now.part.first, share: now.part.share, draws: now.part.draws })}`);
    if (ended !== null && n === ended + REST_FRAMES) break;
  }
  const record = { size, door: door === 'door', doorCalls, framesOnNow: onNow, before, moveEndedAtFrame: ended, firstFrameWithTheSlab: rows.find((row) => row.inFrame)?.frame ?? null, firstFrameTheLandDrew: rows.find((row) => row.part && row.inFrame && row.part.draws > 0)?.frame ?? null, last: rows[rows.length - 1], outsideAskedAndStopped: outside.asked, outsideHosts: outside.hosts(), errors, rows };
  writeFileSync(`${out}/sunk.json`, JSON.stringify(record, null, 1));
  console.log(JSON.stringify({ ...record, rows: rows.length }));
  await context.close();
});
