// THE FIRST VISIT'S NUMBER (kit/FAULTS.md 128): "the land first drawn after the Map was asked, on iPhone after 20, 60
// and 120 s on Now, inside the move's own length". A live page of the built app (no capture, the machine's own clock),
// opened on Now, left for the seconds named, then the Map's button pressed. Read from the page every `ASK_MS`: the
// land's own readout (`window.drawn.info().world.parts['map-slab']`) and the page's clock in bars.
//   WEATHER_DIST=<a built app outside the repo> node scripts/land/first-visit.mjs <size> <seconds,seconds,...> [out.json]
// Run under `flock /tmp/heavy.lock`. Not a gate and not a test: a measure. It asks nothing of any host but its own.
import { writeFileSync } from 'node:fs';
import { formatFor, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';
import { stopOutside } from './stop-outside.mjs';

const [size = 'iphone', waits = '20,60,120', out = ''] = process.argv.slice(2);
const config = readJson('config/showcase.json');
const format = formatFor(config, size);
/** How often the page is asked, in ms of the machine's own time. */
const ASK_MS = 50;
/** The most seconds a visit is watched after the button. */
const WATCH_SECONDS = 90;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const seconds = (from) => Number(process.hrtime.bigint() - from) / 1e9;

const rows = [];
await withApp(async ({ browser, origin }) => {
  for (const wait of waits.split(',').map(Number)) {
    const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: format.scale, serviceWorkers: 'block' });
    // No page of the app before every outside address is stopped and counted (it throws if the stop is not proved).
    const outside = await stopOutside(context, origin);
    const page = await context.newPage();
    const errors = [], asked = [];
    page.on('request', (request) => {
      const url = request.url();
      if (url.startsWith(origin) && url.includes('/land/')) asked.push(url.slice(origin.length));
    });
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(`${origin}/#/now`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    const read = () => page.evaluate(() => {
      const info = window.drawn.info();
      const part = info.world?.parts?.['map-slab'] ?? null;
      return { bars: info.motionTime ?? null, frames: info.world?.frames ?? info.frames ?? null, move: info.move ? true : false, part };
    });
    const opened = process.hrtime.bigint();
    await sleep(wait * 1000);
    const before = await read();
    const askedBefore = asked.length;
    const tapped = process.hrtime.bigint();
    await page.getByRole('button', { name: 'Map', exact: true }).first().evaluate((button) => button.click());
    const row = { size, waitedS: wait, onNowS: seconds(opened), before: { bars: before.bars, part: before.part }, askedOnNow: askedBefore, firstDrawn: null, firstBody: null, ownBody: null, whole: null, moveEnded: null, outsideAskedAndStopped: 0, outsideLetThrough: outside.through, errors };
    let moved = false;
    while (seconds(tapped) < WATCH_SECONDS) {
      const now = await read();
      const at = { s: Number(seconds(tapped).toFixed(2)), bars: now.bars === null || before.bars === null ? null : Number((now.bars - before.bars).toFixed(3)) };
      const part = now.part;
      if (now.move) moved = true;
      if (moved && !now.move && !row.moveEnded) row.moveEnded = at;
      if (part && part.failed) { row.failed = part.failed; break; }
      if (part && part.draws > 0 && part.triangles > 0) {
        if (!row.firstDrawn) row.firstDrawn = { ...at, first: part.first, share: part.share };
        if (part.first && !row.firstBody) row.firstBody = at;
        if (!part.first && !row.ownBody) row.ownBody = { ...at, grow: part.grow };
        if (part.share >= 1 && !row.whole) row.whole = { ...at, first: part.first };
      }
      if (row.ownBody && row.whole && part.grow >= 1 && (row.moveEnded || !moved)) { row.linesGrown = at; break; }
      await sleep(ASK_MS);
    }
    row.askedAfter = asked.slice(askedBefore);
    row.last = (await read()).part;
    // The outside addresses the live page asked for, each stopped; by host (a live page reads the day's data where the app does).
    row.outsideAskedAndStopped = outside.asked;
    row.outsideHosts = outside.hosts();
    rows.push(row);
    console.log(JSON.stringify(row));
    await context.close();
  }
});
if (out) writeFileSync(out, JSON.stringify(rows, null, 1));
