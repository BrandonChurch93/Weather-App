// npm run live-move -- <from kind> <to kind>            the app's own move between two kinds on a LIVE page
// npm run live-move -- <from kind> <to kind> --prove    and exit 1 where a step of the move stands outside its two ends
//
// The app's OWN kind-to-kind move as a visitor's page draws it: a live page (not capture's setMove), opened on
// /now?kind=<from>, past its opening, and the kind changed as a visitor changes it (the address's hash, as
// tests/motion-live.mjs changes a kind). At every step it prints the page's own word of its move
// (window.drawn.info(): the move's name and share, the bars, the world's time) and the still's mean relative luminance,
// and it writes the stills, a sheet of them and a record to out/work/live-move/.
// kit/spec/MOTION.md, the table of moves, kind to kind: "the sky crosses over and no travel of the sun or moon ... is
// drawn". A cross of two pictures is never lighter than the lighter of its ends nor darker than the darker, so the
// measure is each moving step's luminance against the two stills at rest (tools/lib/live-move.mjs, readMove).
//
//   --size=704x396   the frame (WxH, or desktop, ipad, iphone). Small by default: on this machine's software
//                    drawing a still of a live page at Desktop size did not come within 30 s (Dec 8, 2026).
//   --step=0.25      beats of the page's clock between two readings
//   --stills=2       a still is kept at every so many steps (each step is read for its light whatever this is)
//   --over=0.02      how far outside its ends a step's luminance may stand before it is named
//   --route=now      the screen
//
// WHAT IT IS WORTH. The browser's clock is held and stepped (page.clock), because a still takes longer than a beat
// here; what a visitor's eye sees between two steps is not drawn. The page is opened with gate=off, as the stepped
// tests open it. The luminance is of the whole frame, type and all. One browser; run it under the heavy lock.
// Exit 0: measured (and, with --prove, no step outside). Exit 1: with --prove, a step outside its ends, or no move
// was read at all. Exit 2: a bad call.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, formatFor, withApp } from './lib/browser.mjs';
import { markLine, mustBeWhole, watchBuild } from './lib/build-mark.mjs';
import { ROOT, readJson } from './lib/facts.mjs';
import { readMove } from './lib/live-move.mjs';
import { dataOnHand, GATE_OFF, ownHostOnly } from '../tests/motion-steps.mjs';

const config = readJson('config/showcase.json');
const args = process.argv.slice(2);
const arg = (name, absent) => args.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3) ?? absent;
const [fromKind, toKind] = args.filter((one) => !one.startsWith('--'));
const prove = args.includes('--prove');
const STEP_BEATS = Number(arg('step', 0.25));
const KEEP_EVERY = Number(arg('stills', 2));
const OVER = Number(arg('over', 0.02));
const route = arg('route', 'now');
if (!fromKind || !toKind || !(fromKind in config.kinds) || !(toKind in config.kinds) || !(STEP_BEATS > 0) || !(KEEP_EVERY >= 1) || !(OVER >= 0)) {
  console.error('usage: npm run live-move -- <from kind> <to kind> [--prove] [--size=704x396] [--step=0.25] [--stills=2] [--over=0.02] [--route=now]');
  process.exit(2);
}
let format;
try { format = formatFor(config, arg('size', '704x396')); } catch (error) { console.error(String(error.message ?? error)); process.exit(2); }

const OUT = join(ROOT, 'out', 'work', 'live-move');
mkdirSync(OUT, { recursive: true });
const BEAT_MS = config.motion.liveBeatSeconds * 1000;
const STEP_MS = BEAT_MS * STEP_BEATS;
/** The steps at rest read before the change and asked after the move has ended, and the most steps a move is waited for. */
const REST_STEPS = 4;
const MOST_STEPS = Math.ceil(16 / STEP_BEATS);
const STILL_MS = 90000;
const SHEET_PX = 1200;
const SHEET_ACROSS = 4;
const FROM = `/${route}?kind=${fromKind}`;
const TO = `/${route}?kind=${toKind}`;
const name = `${fromKind}-to-${toKind}-${format.name}`;
const began = Date.now();
const since = () => ((Date.now() - began) / 1000).toFixed(1);

/** In a blank page: the mean relative luminance of one still (the arithmetic of tools/lib/live-move.mjs, meanLuminance). */
function lightInPage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error('the still did not load'));
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.drawImage(image, 0, 0);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      const linear = new Float64Array(256);
      for (let i = 0; i < 256; i += 1) { const v = i / 255; linear[i] = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) sum += 0.2126 * linear[data[i]] + 0.7152 * linear[data[i + 1]] + 0.0722 * linear[data[i + 2]];
      resolve(sum / (data.length / 4));
    };
    image.src = url;
  });
}

let read = null;
await withApp(async ({ browser, origin }) => {
  const bench = await browser.newPage();
  const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: format.scale });
  const page = await context.newPage();
  await ownHostOnly(page, origin);
  const mark = watchBuild(page, origin, DIST);
  await page.clock.install({ time: new Date('2026-12-04T19:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-04T19:00:01Z'));
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${origin}/?${[GATE_OFF, format.query].filter(Boolean).join('&')}#${FROM}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
  await page.evaluate(() => window.drawn.ready);
  let opened = 0;
  while (opened < 12 && (await page.evaluate(() => window.drawn.info().opening !== null))) { await page.clock.fastForward(BEAT_MS); opened += 1; }
  console.log(`[${since()} s] a live page at ${FROM}, ${format.viewport.width}x${format.viewport.height}, past its opening after ${opened} beats`);

  const rows = [];
  const kept = [];
  const keep = (row, png) => {
    writeFileSync(join(OUT, `${name}-step-${String(row.step).padStart(2, '0')}.png`), png);
    kept.push({ row, url: `data:image/png;base64,${png.toString('base64')}` });
  };
  const step = async (n) => {
    await page.clock.fastForward(STEP_MS);
    await dataOnHand(page);
    const at = await page.evaluate(() => { const info = window.drawn.info(); return { bars: info.motionTime, worldTime: info.worldTime, move: info.move }; });
    const png = await page.screenshot({ type: 'png', timeout: STILL_MS });
    const luminance = await bench.evaluate(lightInPage, `data:image/png;base64,${png.toString('base64')}`);
    const row = { step: n, beats: n * STEP_BEATS, moving: at.move !== null, share: at.move?.share ?? null, move: at.move?.name ?? null, bars: at.bars, worldTime: at.worldTime, luminance };
    rows.push(row);
    console.log(`[${since()} s] step ${String(n).padStart(2)} (${row.beats.toFixed(2)} beats): ${row.moving ? `${row.move} share ${row.share.toFixed(3)}` : 'at rest'}, bars ${row.bars}, world ${row.worldTime}, luminance ${luminance.toFixed(3)}`);
    return { row, png };
  };
  for (let i = 1 - REST_STEPS; i <= 0; i += 1) { const { row, png } = await step(i); if (i === 0) keep(row, png); }
  await page.evaluate((to) => { window.location.hash = to; }, `#${TO}`);
  let rested = 0;
  for (let n = 1; n <= MOST_STEPS && rested < REST_STEPS; n += 1) {
    const before = rows[rows.length - 1];
    const { row, png } = await step(n);
    const seen = rows.some((one) => one.moving);
    rested = seen && !row.moving ? rested + 1 : 0;
    // Kept: every so many steps of the move, the first step at rest after it and the last step read.
    if ((row.moving && n % KEEP_EVERY === 0) || (seen && !row.moving && (before.moving || rested === REST_STEPS))) keep(row, png);
  }
  read = readMove(rows, OVER);

  // The sheet: the kept stills in order, each under its step, share, world time and light.
  const w = Math.floor(SHEET_PX / SHEET_ACROSS);
  const h = Math.round((w * format.viewport.height) / format.viewport.width);
  const cells = kept.map(({ row, url }) => `<div style="float:left;width:${w}px"><img src="${url}" style="display:block;width:${w}px;height:${h}px"><div style="height:30px;font:11px/15px sans-serif;color:#ddd;padding:0 4px;overflow:hidden">step ${row.step}, ${row.moving ? `share ${row.share.toFixed(2)}` : 'at rest'}, light ${row.luminance.toFixed(3)}<br>${row.worldTime ?? ''}</div></div>`).join('');
  await bench.setViewportSize({ width: w * SHEET_ACROSS, height: Math.ceil(kept.length / SHEET_ACROSS) * (h + 30) });
  await bench.setContent(`<body style="margin:0;background:#111">${cells}</body>`);
  await bench.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => null))));
  const sheet = join(OUT, `${name}-sheet.jpg`);
  await bench.screenshot({ path: sheet, type: 'jpeg', quality: 85 });
  const record = join(OUT, `${name}.json`);
  // The mark of the build the page was served (tools/lib/build-mark.mjs): in the record; the run ends by one that is not whole.
  const build = await mark(await page.evaluate(() => window.drawn.info()));
  writeFileSync(record, `${JSON.stringify({ from: FROM, to: TO, size: format, stepBeats: STEP_BEATS, over: OVER, read, rows, errors, build }, null, 1)}\n`);
  console.log(`${sheet}\n${record}\n${markLine(build)}`);
  mustBeWhole(build);
  console.log(`page errors: ${errors.length}${errors.length ? ` ${errors.join(' | ').slice(0, 400)}` : ''}`);
  await context.close();
});

if (read === null) {
  console.log(`live-move: ${fromKind} to ${toKind}: no move was read (the page drew no move, or it did not end within ${MOST_STEPS} steps)`);
  process.exit(prove ? 1 : 0);
}
const days = read.worldDays === null ? 'its world times not all read' : `${read.worldTimes} world time(s) in the move's ${read.steps} steps, ${read.worldDays.toFixed(2)} days from the earliest to the latest`;
console.log(`live-move: ${fromKind} to ${toKind}: ${read.steps} steps of ${STEP_BEATS} beats; at rest before ${read.before.luminance.toFixed(3)}, after ${read.after.luminance.toFixed(3)}; ${days}`);
for (const one of read.outside) console.log(`  step ${one.step}: luminance ${one.luminance.toFixed(3)}, ${one.by > 0 ? `${one.by.toFixed(3)} over the lighter end` : `${(-one.by).toFixed(3)} under the darker end`}`);
console.log(`live-move: ${read.outside.length} step(s) of ${read.steps} outside the two ends by more than ${OVER}${read.worst ? `; the furthest step ${read.worst.step}, ${read.worst.luminance.toFixed(3)}` : ''}`);
process.exit(prove && read.outside.length > 0 ? 1 : 0);
