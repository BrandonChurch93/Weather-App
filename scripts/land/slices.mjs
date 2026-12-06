// WHAT A SLICE OF THE LAND'S WORK COSTS (the lead's ask of Dec 6, 2026, 3:36 PM MT, on kit/FAULTS.md 128): a live page of
// a LOOK's build (scripts/land/look.mjs build: each slice timed by the machine's own clock), opened on Now with the work
// ahead in one frame of two, so a frame with a slice stands beside a frame without (alternated pairs). Once the reading
// is whole the Map's button is pressed and the build's slices are timed the same way.
//   WEATHER_DIST=<a look's build outside the repo> node scripts/land/slices.mjs <size> [out.json]
// Run under `flock /tmp/heavy.lock`. Not a gate and not a test: a measure. It asks nothing of any host but its own.
import { writeFileSync } from 'node:fs';
import { formatFor, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';
import { stopOutside } from './stop-outside.mjs';

const [size = 'iphone', out = ''] = process.argv.slice(2);
const config = readJson('config/showcase.json');
const format = formatFor(config, size);
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const seconds = (from) => Number(process.hrtime.bigint() - from) / 1e9;
const median = (list) => { const s = [...list].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : null; };
const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);
const r1 = (n) => (n === null ? null : Number(n.toFixed(1)));
/** The most seconds each half is watched. */
const WATCH_SECONDS = 240;

await withApp(async ({ browser, origin }) => {
  const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: format.scale, serviceWorkers: 'block' });
  // No page of the app before every outside address is stopped and counted (it throws if the stop is not proved).
  const outside = await stopOutside(context, origin);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${origin}/?warm=2&frames=1#/now`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
  await page.evaluate(() => window.drawn.ready);
  const part = () => page.evaluate(() => window.drawn.info().world?.parts?.['map-slab'] ?? null);
  const opened = process.hrtime.bigint();
  let now = await part();
  while (seconds(opened) < WATCH_SECONDS && !(now && now.ahead)) { await sleep(200); now = await part(); }
  const aheadS = seconds(opened);
  const onNow = await page.evaluate(() => ({ slices: globalThis.__landSlices ?? [], frames: globalThis.__landFrames ?? [] }));
  // A frame's time is from its tick to the next; it held a slice where the count of slices rose before the next tick.
  const pairs = (frames) => {
    const withSlice = [], without = [];
    for (let i = 0; i + 1 < frames.length; i++) {
      const ms = frames[i + 1].t - frames[i].t, did = frames[i + 1].slices - frames[i].slices;
      if (did === 1) withSlice.push(ms); else if (did === 0) without.push(ms);
    }
    return { withSlice, without };
  };
  // Only the frames of the work ahead: from the first slice to the last.
  const first = onNow.frames.findIndex((f) => f.slices > 0), last = onNow.frames.findIndex((f) => f.slices >= onNow.slices.length);
  const during = pairs(onNow.frames.slice(Math.max(0, first - 1), last < 0 ? undefined : last + 1));
  const reads = onNow.slices.filter((one) => one.kind === 'read').map((one) => one.ms);
  const tapped = process.hrtime.bigint();
  await page.getByRole('button', { name: 'Map', exact: true }).first().evaluate((button) => button.click());
  now = await part();
  while (seconds(tapped) < WATCH_SECONDS && !(now && now.draws > 0 && now.triangles > 0 && !now.first && now.grow >= 1)) { await sleep(200); now = await part(); }
  const onMap = await page.evaluate(() => ({ slices: globalThis.__landSlices ?? [], frames: globalThis.__landFrames ?? [] }));
  const builds = onMap.slices.slice(onNow.slices.length);
  const buildMs = builds.filter((one) => one.kind === 'build').map((one) => one.ms), lateReads = builds.filter((one) => one.kind === 'read').map((one) => one.ms);
  const mapFrames = onMap.frames.slice(onNow.frames.length - 1);
  const rest = []; for (let i = 0; i + 1 < mapFrames.length; i++) if (mapFrames[i + 1].slices === mapFrames[i].slices) rest.push(mapFrames[i + 1].t - mapFrames[i].t);
  const busy = []; for (let i = 0; i + 1 < mapFrames.length; i++) if (mapFrames[i + 1].slices > mapFrames[i].slices) busy.push({ ms: mapFrames[i + 1].t - mapFrames[i].t, slices: mapFrames[i + 1].slices - mapFrames[i].slices });
  const row = {
    size, viewport: format.viewport, scale: format.scale,
    reading: { slices: reads.length, wholeAfterS: r1(aheadS), sliceMs: { median: r1(median(reads)), mean: r1(mean(reads)), most: r1(Math.max(...reads)), sum: r1(reads.reduce((a, b) => a + b, 0)) } },
    pairsOnNow: { framesWithASlice: during.withSlice.length, framesWithout: during.without.length, withMs: { median: r1(median(during.withSlice)), mean: r1(mean(during.withSlice)) }, withoutMs: { median: r1(median(during.without)), mean: r1(mean(during.without)) } },
    build: { slices: buildMs.length, readSlicesAfterTheButton: lateReads.length, sliceMs: { median: r1(median(buildMs)), mean: r1(mean(buildMs)), most: r1(buildMs.length ? Math.max(...buildMs) : null), sum: r1(buildMs.reduce((a, b) => a + b, 0)) }, bodies: builds.filter((one) => one.kind === 'build' && one.done).length,
      framesWithSlices: busy.length, busyFrameMs: { median: r1(median(busy.map((one) => one.ms))), mean: r1(mean(busy.map((one) => one.ms))) }, framesAtRestAfter: rest.length, restFrameMs: { median: r1(median(rest)) }, ownBodyAfterS: r1(seconds(tapped)) },
    last: now, outsideAskedAndStopped: outside.asked, outsideLetThrough: outside.through, outsideHosts: outside.hosts(), errors,
  };
  console.log(JSON.stringify(row));
  if (out) writeFileSync(out, JSON.stringify({ row, onNowSlices: onNow.slices, buildSlices: builds, frames: onMap.frames }, null, 0));
  await context.close();
});
