// npm run draws -- --kind <kind> --level <high|medium|low> [--size desktop|ipad|iphone] [--route now] [--step 50] [--rest 40]
// The draws of a LIVE page, frame by frame and BY PART, against the kit's line for its size and level (kit/03-METHOD.md,
// 16. Devices and budgets, the table's "Draw calls per frame"; config/showcase.json `tiers.budgets.<size>.<level>.maxDrawCalls`).
// The lead's order of Dec 8, 2026, 7:00 PM MT (fault 163): one command by kind, level and size; exit 1 when any frame is over its line.
//
// The page is a visitor's page with no capture word, at the level named for good (`level=<level>`: no probe, no step), its
// doors off (`gate=off`), on the kind's own values (`kind=<kind>`; with no `--kind`, the day that ships, `data=showcase`), so it
// asks its own host alone. Its time is stepped by hand, as tools/live-move.mjs steps it: `--step` ms a frame while the opening
// runs (to its end), then `--rest` frames 250 ms apart. At every frame the world's own count is read:
// `info().world.pipeline.drawCalls` and `.byPart`. Nothing is drawn twice and nothing is retried: a frame over the line stays over.
//
// Prints the frame of the most draws while the opening runs and the frames at rest, by part, every frame over the line, the
// build's mark, and one count line last. Writes out/work/draws/<name>.json (every frame read, and the mark) and, as it goes,
// out/work/draws/<name>.log (a line a frame). MEASURED Dec 8, 2026 on the two cores and the software card: Desktop low under
// Blizzard, 203 frames, 528 s (2.6 s a frame); a level that draws more px takes longer, so give it the lock for that long.
// Exit 0: no frame read is over the line. Exit 1: a frame is over it. Exit 2: NOT READ (no line for the size, a frame with no
// count, the page not at the level or the size asked, a page error, a call outside), or a word the tool does not know.
// Run `npm run build` first. One headless browser: `flock /tmp/heavy.lock npm run draws -- --kind blizzard --level low`.
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, formatFor, withApp } from './lib/browser.mjs';
import { markLine, mustBeWhole, watchBuild } from './lib/build-mark.mjs';
import { countLine, lineOf, partTable, phaseOf, verdict } from './lib/draws.mjs';
import { LOST_HOOK, lostWords, readLost } from './lib/drawn-whole.mjs';
import { machine, readJson } from './lib/facts.mjs';
import { WORK, arg, writeJson } from './lib/record.mjs';

const LEVELS = ['high', 'medium', 'low'];
const SIZES = ['desktop', 'ipad', 'iphone'];
const kind = arg('kind'), level = arg('level', 'low'), size = arg('size', 'desktop'), route = arg('route', 'now');
const stepMs = Number(arg('step', '50')), restFrames = Number(arg('rest', '40'));
/** The rest's step, ms of the page's time; the most frames the opening is followed for; the real time the world's files are waited for. */
const REST_STEP_MS = 250, MOST_OPENING_FRAMES = 1200, FILES_WAIT_MS = 20000;
if (!LEVELS.includes(level) || !SIZES.includes(size) || !(stepMs > 0) || !(restFrames > 0) || (kind !== null && !/^[a-z_]+$/.test(kind)) || !/^[a-z]+$/.test(route)) {
  console.error('Usage: npm run draws -- --kind <kind> --level <high|medium|low> [--size desktop|ipad|iphone] [--route now] [--step 50] [--rest 40]');
  process.exit(2);
}
const config = readJson('config/showcase.json');
const format = formatFor(config, size);
const line = lineOf(config, size, level);
const address = `/?${[`level=${level}`, 'gate=off', format.query, kind === null ? 'data=showcase' : ''].filter(Boolean).join('&')}#/${route}${kind === null ? '' : `?kind=${kind}`}`;
const what = `${size} ${level}, ${address}`;
const name = `draws-${size}-${level}-${route}-${kind ?? 'showcase'}`;

// The log: a line a frame as it is read, so a run that is stopped leaves what it read (one live page's opening is one stretch
// and cannot be taken up again in the middle: a stopped run is run again from its start).
const LOG = join(WORK, 'draws', `${name}.log`);
mkdirSync(join(WORK, 'draws'), { recursive: true });
writeFileSync(LOG, `${what}; the line ${line ?? 'NONE'}\n`);

let frames = [], build = null, page_ = null;
const faults = [];
await withApp(async ({ browser, origin }) => {
  const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: format.scale });
  await context.addInitScript(LOST_HOOK);
  const page = await context.newPage();
  const mark = watchBuild(page, origin, DIST);
  const errors = [], outside = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('request', (request) => { const url = request.url(); if (!url.startsWith(`${origin}/`) && !/^(data|blob|about):/.test(url)) outside.push(url); });
  await page.clock.install({ time: new Date('2026-12-04T19:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-04T19:00:01Z'));
  await page.goto(`${origin}${address}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
  await page.evaluate(() => window.drawn.ready);
  let passed = 0;
  const step = async (ms, phase) => {
    await page.clock.fastForward(ms);
    passed += ms;
    const read = await page.evaluate(() => {
      const info = window.drawn.info(), p = info.world?.pipeline ?? {};
      return { opening: info.opening !== null, move: info.move ?? null, level: p.level ?? null, layout: p.layout ?? null, capture: p.capture ?? null, renderSize: p.renderSize ?? null, calls: p.drawCalls ?? null, triangles: p.triangles ?? null, byPart: p.byPart ?? {} };
    });
    const frame = { at: passed, phase: phase ?? (read.opening ? 'opening' : 'rest'), ...read };
    frames.push(frame);
    appendFileSync(LOG, `${frame.at} ms ${frame.phase}: ${frame.calls ?? 'NOT READ'} draws${line !== null && frame.calls > line ? ` OVER by ${frame.calls - line}` : ''}\n`);
    return frame;
  };
  // The world's files are read in the machine's own time, not the page's: wait for every part that asked for one.
  const settle = async () => {
    const began = Date.now();
    for (;;) {
      const waiting = await page.evaluate(() => Object.entries(window.drawn.info().world?.parts ?? {}).filter(([, part]) => part !== null && typeof part === 'object' && part.asked === true && part.read !== true && !part.failed).map(([part]) => part));
      if (waiting.length === 0 || Date.now() - began > FILES_WAIT_MS) return waiting;
      await new Promise((done) => setTimeout(done, 100));
    }
  };
  await step(20);
  await step(20);
  const waitingFirst = await settle();
  for (let read = 0; read < MOST_OPENING_FRAMES; read += 1) { const frame = await step(stepMs); if (!frame.opening && frames.length > 6) break; }
  const openingEnded = !frames[frames.length - 1].opening;
  const waitingRest = await settle();
  for (let read = 0; read < restFrames; read += 1) await step(REST_STEP_MS, 'rest');
  build = await mark(await page.evaluate(() => window.drawn.info()));
  let timer;
  const lost = await Promise.race([readLost(page).catch(() => null), new Promise((done) => { timer = setTimeout(() => done(null), 2000); })]);
  clearTimeout(timer);
  const why = lostWords(lost);
  if (why) errors.push(why);
  await context.close();
  const last = frames[frames.length - 1];
  page_ = { level: last.level, layout: last.layout, capture: last.capture, renderSize: last.renderSize, openingEnded, waitingFirst, waitingRest, errors, outside };
  if (last.level !== level) faults.push(`the page drew at level ${last.level}, not ${level}`);
  if (last.layout !== size) faults.push(`the page's layout is ${last.layout}, not ${size}`);
  if (last.capture !== false) faults.push(`the page is not a live page (capture ${last.capture})`);
  if (!openingEnded) faults.push(`the opening did not end within ${MOST_OPENING_FRAMES} frames of ${stepMs} ms`);
  if (waitingRest.length > 0) faults.push(`parts still waiting for a file at rest: ${waitingRest.join(', ')}`);
  if (errors.length > 0) faults.push(`page errors: ${errors.join(' | ').slice(0, 400)}`);
  if (outside.length > 0) faults.push(`${outside.length} call(s) outside the page's own host, the first ${outside[0]}`);
});

const found = verdict(frames, line);
const opening = phaseOf(frames, 'opening'), rest = phaseOf(frames, 'rest');
const out = [];
out.push(`live ${size} ${format.viewport.width} by ${format.viewport.height} at ${format.scale}, ${address}; the page's own level ${page_.level}, layout ${page_.layout}, capture ${page_.capture}, render size ${JSON.stringify(page_.renderSize)}; the kit's line ${line ?? 'NONE'} draws a frame`);
out.push(`frames read: ${opening.frames} with the opening on (steps of ${stepMs} ms), then ${rest.frames} at rest (steps of ${REST_STEP_MS} ms; ${frames.filter((frame) => frame.phase === 'rest' && frame.move !== null).length} of them with a move); parts waiting for a file: ${page_.waitingFirst.join(', ') || 'none'} at the start, ${page_.waitingRest.join(', ') || 'none'} before the rest`);
if (opening.most) out.push(`the opening's PEAK: ${opening.most.calls} draws at ${opening.most.at} ms (its least ${opening.least.calls})`);
if (rest.most) out.push(`at REST: most ${rest.most.calls}, least ${rest.least.calls}, the last frame ${rest.last.calls}`);
out.push(...partTable([{ title: 'peak', frame: opening.most }, { title: 'rest most', frame: rest.most }, { title: 'rest last', frame: rest.last }]));
out.push(`the opening's counts in order: ${frames.filter((frame) => frame.phase === 'opening').map((frame) => frame.calls ?? 'NOT READ').join(' ')}`);
out.push(`the rest's counts in order: ${frames.filter((frame) => frame.phase === 'rest').map((frame) => frame.calls ?? 'NOT READ').join(' ')}`);
for (const frame of found.over.slice(0, 12)) out.push(`OVER: ${frame.calls} draws at ${frame.at} ms (${frame.phase}), ${frame.calls - line} over the line of ${line}`);
if (found.over.length > 12) out.push(`OVER: and ${found.over.length - 12} more frame(s); all are in the record`);
for (const fault of faults) out.push(`NOT READ: ${fault}`);
const record = join(WORK, 'draws', `${name}.json`);
writeJson(record, { name, kind, level, size, route, address, line, stepMs, restStepMs: REST_STEP_MS, page: page_, over: found.over.map((frame) => ({ at: frame.at, phase: frame.phase, calls: frame.calls })), most: found.most, faults, frames, build, machine: machine() });
out.push(record, LOG, markLine(build));
console.log(out.join('\n'));
mustBeWhole(build);
console.log(countLine(found, what));
process.exit(found.exit === 1 ? 1 : faults.length > 0 ? 2 : found.exit);
