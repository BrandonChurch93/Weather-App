// THE LAND IN THE MOVE FROM NOW TO THE MAP, LIVE (kit/FAULTS.md 176: a body whose making begins inside the move was built
// to a slab still under the water and stayed sunk). A live page of a built app with `gate=off`, its time stepped by hand
// (one frame a step), opened on Now; the land's ground is read ahead there, as on a visitor's page; then the Map's button
// is pressed and every frame of the move is read, a still kept of each `EVERY`th, and one of the rest `REST_FRAMES`
// frames after the move ended.
//   WEATHER_DIST=<a built app of the look, outside the repo> node scripts/land/sunk.mjs <size> <out folder> [door]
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
/** A still of every this many frames of the move; the rest's still this many frames after the move ended. */
const EVERY = 4, REST_FRAMES = 40;
/** The most frames on Now while the ground is read ahead, and the most frames watched after the button. */
const AHEAD_MOST = 6000, MOVE_MOST = 900;
/** The page's first instant: fixed, so two runs stand on one time. */
const START = new Date('2026-12-04T19:00:00Z');
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

mkdirSync(out, { recursive: true });
await withApp(async ({ browser, origin }) => {
  const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: format.scale, serviceWorkers: 'block' });
  // No page of the app before every outside address is stopped and counted (it throws if the stop is not proved).
  const outside = await stopOutside(context, origin);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.clock.install({ time: START });
  await page.clock.pauseAt(new Date(START.getTime() + 1000));
  await page.goto(`${origin}/index.html?gate=off#/`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
  await page.evaluate(() => window.drawn.ready);
  const step = async (ms) => {
    await page.clock.fastForward(ms);
    return page.evaluate(() => {
      const info = window.drawn.info();
      const part = info.world?.parts?.['map-slab'] ?? null;
      return { move: info.move ? Number((info.move.share ?? 0).toFixed(4)) : null, inFrame: (info.world?.last?.builtParts ?? []).includes('map-slab'), part: part ? { read: part.read, ahead: part.ahead, first: part.first, share: part.share, grow: part.grow, draws: part.draws, triangles: part.triangles, failed: part.failed } : null };
    });
  };
  for (let i = 0; i < 2; i += 1) await step(FIRST_FRAME_MS);
  // On Now: the ground is read ahead, a few slices a frame; a file comes in the machine's own time, so the page gives way.
  let onNow = 0, last = await step(FRAME_MS);
  while (onNow < AHEAD_MOST && !(last.part && (last.part.ahead || last.part.failed))) {
    if (!last.part || !last.part.read) await sleep(20);
    last = await step(FRAME_MS);
    onNow += 1;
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
    if (ended !== null && n === ended + REST_FRAMES) break;
  }
  const record = { size, door: door === 'door', doorCalls, framesOnNow: onNow, before, moveEndedAtFrame: ended, firstFrameWithTheSlab: rows.find((row) => row.inFrame)?.frame ?? null, firstFrameTheLandDrew: rows.find((row) => row.part && row.inFrame && row.part.draws > 0)?.frame ?? null, last: rows[rows.length - 1], outsideAskedAndStopped: outside.asked, outsideHosts: outside.hosts(), errors, rows };
  writeFileSync(`${out}/sunk.json`, JSON.stringify(record, null, 1));
  console.log(JSON.stringify({ ...record, rows: rows.length }));
  await context.close();
});
