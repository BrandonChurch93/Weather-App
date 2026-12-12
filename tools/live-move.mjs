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
// THE TILES (the lead's ruling of Dec 8, 2026, 11:25 AM MT). The whole frame's light is one number a step: a thing that
// pops, or a hero swapped at the half, inside a frame whose mean stays between its ends passes it. So every step is also
// read in 8 by 8 tiles (readTiles): each tile against its OWN two ends, and each tile's change from one step to the next
// against its due, the share of the move between the two steps times the distance between the tile's ends. A tile outside,
// and a pop, are named by step and tile. A second sheet lays the worst step's tile at 1 to 1 beside the same place in the
// two ends and in the step before it, with the whole frame small and the tile marked.
//
//   --size=704x396   the frame (WxH, or desktop, ipad, iphone). Small by default: on this machine's software
//                    drawing a still of a live page at Desktop size did not come within 30 s (Dec 8, 2026).
//   --step=0.25      beats of the page's clock between two readings
//   --stills=2       a still is kept at every so many steps (each step is read for its light whatever this is)
//   --over=0.02      how far outside its ends a step's luminance (the frame's, and a tile's) may stand before it is named
//   --pop=0.05       how far over its due a tile's change from one step to the next may be before it is named a pop
//                    ABOVE THE PAGE'S OWN REST: the line is --pop over the largest change of a tile between two of
//                    the steps read at rest before the move (decision D534), and the run prints the line it used
//   --route=now      the screen
//
// WHAT IT IS WORTH. The browser's clock is held and stepped (page.clock), because a still takes longer than a beat
// here; what a visitor's eye sees between two steps is not drawn. The page is opened with gate=off, as the stepped
// tests open it. The luminance is of the whole frame, type and all. One browser; run it under the heavy lock.
// What the tiles do between two steps AT REST is printed beside them (a cloud drifts, a wave moves): the pop line
// stands over the rest before the move by itself; weigh --over against it.
// Exit 0: measured (and, with --prove, no step and no tile outside and no pop). Exit 1: with --prove, a step or a tile
// outside its ends, a pop, or no move was read at all. Exit 2: a bad call.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, formatFor, withApp } from './lib/browser.mjs';
import { labelOf, markLine, mustBeWhole, watchBuild } from './lib/build-mark.mjs';
import { ROOT, readJson } from './lib/facts.mjs';
import { TILES, meanLuminance, readMove, readTiles, tileLuminance, tileName } from './lib/live-move.mjs';
import { dataOnHand, GATE_OFF, ownHostOnly } from '../tests/motion-steps.mjs';

const config = readJson('config/showcase.json');
const args = process.argv.slice(2);
const arg = (name, absent) => args.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3) ?? absent;
const [fromKind, toKind] = args.filter((one) => !one.startsWith('--'));
const prove = args.includes('--prove');
const STEP_BEATS = Number(arg('step', 0.25));
const KEEP_EVERY = Number(arg('stills', 2));
const OVER = Number(arg('over', 0.02));
const POP = Number(arg('pop', 0.05));
const route = arg('route', 'now');
if (!fromKind || !toKind || !(fromKind in config.kinds) || !(toKind in config.kinds) || !(STEP_BEATS > 0) || !(KEEP_EVERY >= 1) || !(OVER >= 0) || !(POP >= 0)) {
  console.error('usage: npm run live-move -- <from kind> <to kind> [--prove] [--size=704x396] [--step=0.25] [--stills=2] [--over=0.02] [--pop=0.05] [--route=now]');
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

/**
 * In a blank page: one still's light, of the whole frame and of each tile. The arithmetic is tools/lib/live-move.mjs's own
 * (meanLuminance, tileLuminance), handed over as text.
 */
function lightInPage({ url, tiles, mean, tile }) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error('the still did not load'));
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.drawImage(image, 0, 0);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      resolve({ luminance: new Function(`return (${mean})`)()(data), tiles: new Function(`return (${tile})`)()(data, canvas.width, canvas.height, tiles), width: canvas.width, height: canvas.height });
    };
    image.src = url;
  });
}

let read = null;
let tiled = null;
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
  /** Every step's still, by its step: the worst step's tile is cut from them when the move has been read. */
  const stills = new Map();
  let pixels = null;
  const keep = (row, png) => {
    writeFileSync(join(OUT, `${name}-step-${String(row.step).padStart(2, '0')}.png`), png);
    kept.push({ row, url: `data:image/png;base64,${png.toString('base64')}` });
  };
  const step = async (n) => {
    await page.clock.fastForward(STEP_MS);
    await dataOnHand(page);
    const at = await page.evaluate(() => { const info = window.drawn.info(); return { bars: info.motionTime, worldTime: info.worldTime, move: info.move }; });
    const png = await page.screenshot({ type: 'png', timeout: STILL_MS });
    const { luminance, tiles, width, height } = await bench.evaluate(lightInPage, { url: `data:image/png;base64,${png.toString('base64')}`, tiles: TILES, mean: meanLuminance.toString(), tile: tileLuminance.toString() });
    pixels = { width, height };
    const row = { step: n, beats: n * STEP_BEATS, moving: at.move !== null, share: at.move?.share ?? null, move: at.move?.name ?? null, bars: at.bars, worldTime: at.worldTime, luminance, tiles };
    rows.push(row);
    stills.set(n, png);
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
  tiled = readTiles(rows, { over: OVER, pop: POP });
  // The mark of the build the page was served (tools/lib/build-mark.mjs): in the record and in each sheet's label; the run ends by one that is not whole.
  const build = await mark(await page.evaluate(() => window.drawn.info()));
  const label = `<div style="clear:both;font:11px/16px sans-serif;color:#aaa;padding:2px 4px">${name}, a live page; ${labelOf(build)}</div>`;

  // The sheet: the kept stills in order, each under its step, share, world time and light.
  const w = Math.floor(SHEET_PX / SHEET_ACROSS);
  const h = Math.round((w * format.viewport.height) / format.viewport.width);
  const cells = kept.map(({ row, url }) => `<div style="float:left;width:${w}px"><img src="${url}" style="display:block;width:${w}px;height:${h}px"><div style="height:30px;font:11px/15px sans-serif;color:#ddd;padding:0 4px;overflow:hidden">step ${row.step}, ${row.moving ? `share ${row.share.toFixed(2)}` : 'at rest'}, light ${row.luminance.toFixed(3)}<br>${row.worldTime ?? ''}</div></div>`).join('');
  await bench.setViewportSize({ width: w * SHEET_ACROSS, height: Math.ceil(kept.length / SHEET_ACROSS) * (h + 30) + 20 });
  await bench.setContent(`<body style="margin:0;background:#111">${cells}${label}</body>`);
  await bench.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => null))));
  const sheet = join(OUT, `${name}-sheet.jpg`);
  await bench.screenshot({ path: sheet, type: 'jpeg', quality: 85 });
  // The second sheet: the worst step's tile at 1 to 1 (the still's own pixels) beside the same place in the two ends and in the
  // step before it, and the worst step's whole frame small with the tile marked. The worst is the largest pop where a tile
  // pops, else the tile furthest outside its ends, else the largest change over its due though none is over.
  let worstSheet = null;
  if (tiled !== null && pixels !== null) {
    const pick = tiled.pops.count > 0 || tiled.outside.count === 0 || tiled.outside.worst === null
      ? { ...tiled.pops.worst, why: `${tiled.pops.count > 0 ? 'the largest pop' : 'the largest change over its due (no tile pops)'}: its light changed ${tiled.pops.worst.change.toFixed(3)} from step ${tiled.pops.worst.from}, ${tiled.pops.worst.due.toFixed(3)} due` }
      : { ...tiled.outside.worst, from: rows[rows.findIndex((row) => row.step === tiled.outside.worst.step) - 1].step, why: `the tile furthest outside its ends: ${tiled.outside.worst.luminance.toFixed(3)} for ends of ${tiled.outside.worst.low.toFixed(3)} and ${tiled.outside.worst.high.toFixed(3)}` };
    const col = pick.tile % TILES; const down = Math.floor(pick.tile / TILES);
    const x0 = Math.ceil((col * pixels.width) / TILES); const x1 = Math.ceil(((col + 1) * pixels.width) / TILES);
    const y0 = Math.ceil((down * pixels.height) / TILES); const y1 = Math.ceil(((down + 1) * pixels.height) / TILES);
    const tw = x1 - x0; const th = y1 - y0;
    const url = (n) => `data:image/png;base64,${stills.get(n).toString('base64')}`;
    const light = (n) => rows.find((row) => row.step === n).tiles[pick.tile].toFixed(3);
    const cut = (n, words) => `<div style="float:left;width:${tw}px;margin-right:4px"><div style="position:relative;width:${tw}px;height:${th}px;overflow:hidden"><img src="${url(n)}" style="position:absolute;left:${-x0}px;top:${-y0}px;width:${pixels.width}px;height:${pixels.height}px"></div><div style="height:32px;font:11px/15px sans-serif;color:#ddd;padding:1px 2px;overflow:hidden">${words}, step ${n}<br>light ${light(n)}</div></div>`;
    const smallW = Math.min(2 * tw + 4, 800); const times = smallW / pixels.width; const smallH = Math.round(pixels.height * times);
    const whole = `<div style="float:left;width:${smallW}px"><div style="position:relative;width:${smallW}px;height:${smallH}px"><img src="${url(pick.step)}" style="display:block;width:${smallW}px;height:${smallH}px"><div style="position:absolute;left:${x0 * times}px;top:${y0 * times}px;width:${tw * times}px;height:${th * times}px;outline:2px solid #ff3b30"></div></div><div style="height:32px;font:11px/15px sans-serif;color:#ddd;padding:1px 2px">step ${pick.step} whole, made ${times.toFixed(2)} times its size; the tile is marked</div></div>`;
    const first = rows.find((row) => row.step === read.before.step); const lastRow = rows.find((row) => row.step === read.after.step);
    const head = `<div style="font:12px/18px sans-serif;color:#fff;padding:2px 4px">${name}: ${tileName(pick.tile)} at step ${pick.step}, ${pick.why}. Each cut is the still's own pixels, 1 to 1.</div>`;
    await bench.setViewportSize({ width: Math.max(3 * (tw + 4), tw + 4 + smallW), height: 20 + (th + 34) + Math.max(th, smallH) + 34 + 20 });
    await bench.setContent(`<body style="margin:0;background:#111">${head}<div style="overflow:hidden">${cut(first.step, 'at rest before')}${cut(pick.step, 'THE WORST STEP')}${cut(lastRow.step, 'at rest after')}</div><div style="overflow:hidden">${cut(pick.from, 'the step before it')}${whole}</div>${label}</body>`);
    await bench.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => null))));
    worstSheet = join(OUT, `${name}-worst.png`);
    await bench.screenshot({ path: worstSheet, type: 'png' });
  }
  const record = join(OUT, `${name}.json`);
  writeFileSync(record, `${JSON.stringify({ from: FROM, to: TO, size: format, stepBeats: STEP_BEATS, over: OVER, pop: POP, read, tiled, rows, errors, build }, null, 1)}\n`);
  console.log(`${sheet}\n${worstSheet ?? 'no sheet of the worst tile: no move was read'}\n${record}\n${markLine(build)}`);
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
if (tiled !== null) {
  const out = tiled.outside; const pops = tiled.pops;
  console.log(`live-move: tiles, ${tiled.tiles} by ${tiled.tiles}: ${out.count} tile(s) outside their own two ends by more than ${OVER}, at ${out.steps.length} step(s) of ${tiled.steps}${out.steps.length ? ` (${out.steps.join(', ')})` : ''}${out.worst && out.count ? `; the furthest: step ${out.worst.step}, ${tileName(out.worst.tile)}, ${out.worst.luminance.toFixed(3)} for ends of ${out.worst.low.toFixed(3)} and ${out.worst.high.toFixed(3)}` : ''}`);
  console.log(`live-move: tiles: ${pops.count} pop(s), a tile's change from one step to the next over its due by more than ${tiled.popLine.toFixed(3)} (${POP} over this page's own rest before the move, ${tiled.restMost.before.toFixed(3)}), at ${pops.steps.length} step(s)${pops.steps.length ? ` (${pops.steps.join(', ')})` : ''}; the largest: step ${pops.worst.from} to step ${pops.worst.step}, ${tileName(pops.worst.tile)}, changed ${pops.worst.change.toFixed(3)} where ${pops.worst.due.toFixed(3)} was due`);
  console.log(`live-move: tiles: the pops step by step (step: tiles of ${tiled.tiles * tiled.tiles}): ${pops.byStep.length ? pops.byStep.map((at) => `${at.step}: ${at.tiles}`).join(', ') : 'none'}`);
  console.log(`live-move: tiles: ${pops.cuts.length === 0 ? 'no step at which half the tiles or more pop at once: the picture is not cut whole' : `THE PICTURE IS CUT, not crossed, at ${pops.cuts.length} step(s), half its tiles or more popping at once: ${pops.cuts.map((at) => `step ${at.from} to step ${at.step} (share ${at.share.toFixed(2)}, ${at.tiles} tiles)`).join('; ')}`}`);
  console.log(`live-move: tiles at rest: the largest change of a tile between two steps with no move is ${tiled.restMost.before.toFixed(3)} before the move and ${tiled.restMost.after.toFixed(3)} after it`);
}
const red = read.outside.length > 0 || (tiled !== null && (tiled.outside.count > 0 || tiled.pops.count > 0));
process.exit(prove && red ? 1 : 0);
