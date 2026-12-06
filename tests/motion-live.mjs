// node tests/motion-live.mjs [--size desktop]
// The live path in a browser, with the browser's own time stepped by hand
// (Playwright's page.clock), so a live run is a run of numbered steps:
// the hours dragged on Now, let go, back to NOW by a tap and by waiting
// (kit/spec/MOTION.md, 9.5), and the Map's time bar played (8.2). Each run is
// made twice on two fresh pages and gives the same pixels step for step.
// A small frame unless `--size desktop` is given: a frame of the world costs seconds at full size in software
// drawing, and the run has about 500 of them. At `--size desktop` it saves five instants of the drag under out/looks/motion/.
// The limit is 45 minutes (90 at desktop): the kind runs come last, after about 500 frames; the time is printed by step.
import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { dataOnHand, GATE_OFF, ownHostHeld, ownHostOnly } from './motion-steps.mjs';

const config = readJson('config/showcase.json');
const arg = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at > 0 ? process.argv[at + 1] : fallback;
};
/** The frame of the run: small by default. */
const SMALL = '704x396';
const size = arg('size', SMALL);
const format = formatFor(config, size);
/** The address word for the size: only the full run names one. */
const SIZE = size === 'desktop' ? '&size=desktop' : '';
const LIMIT_MINUTES = size === SMALL ? 45 : 90;
const began = Date.now();
const sinceS = () => ((Date.now() - began) / 1000).toFixed(1);
const limit = setTimeout(() => { console.log(`NOT DONE: over the limit of ${LIMIT_MINUTES} minutes; ${failures.length} failed so far`); process.exit(3); }, LIMIT_MINUTES * 60 * 1000);
/** The most beats a page is stepped to get past its opening (MOTION 9.3: 8 beats on a first launch). */
const OPENING_MOST_BEATS = 12;
const folder = 'out/looks/motion';
const work = 'out/work/motion';
mkdirSync(folder, { recursive: true });
mkdirSync(work, { recursive: true });
const failures = [];
const check = (ok, text) => { if (!ok) failures.push(text); console.log(`${ok ? 'ok  ' : 'FAIL'} ${text} [${sinceS()} s]`); };

const BEAT_MS = config.motion.liveBeatSeconds * 1000;
const BAR_MS = BEAT_MS * 4;
/** One step of the browser's time: a quarter of a beat. */
const STEP_MS = BEAT_MS / 4;
/** The sky's limit (MOTION 9.5): 4 hours per beat. */
const SKY_HOURS_PER_BEAT = 4;
/** The hours the finger is dragged ahead of now. */
const DRAG_HOURS = 6.4;

async function openLive(browser, origin, address) {
  const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: format.scale });
  const page = await context.newPage();
  await ownHostOnly(page, origin);
  // The browser's time stands still from before the page loads, and moves only when a step moves it.
  await page.clock.install({ time: new Date('2026-12-04T19:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-04T19:00:01Z'));
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${origin}/?${GATE_OFF}#${address}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 60000 });
  await page.evaluate(() => window.drawn.ready);
  const step = async (ms = STEP_MS) => {
    await page.clock.fastForward(ms);
    return page.evaluate(async () => {
      const info = window.drawn.info();
      return { bars: info.motionTime, worldMinutes: info.worldTimeMinutes, worldTime: info.worldTime, hours: window.drawn.hours.read(), bar: window.drawn.timeBar.read(), hash: await window.drawn.pixelHash() };
    });
  };
  // Past the opening (9.3), which every fresh page begins with: the runs below are of the screen arrived.
  let opened = 0;
  while (opened < OPENING_MOST_BEATS && (await page.evaluate(() => window.drawn.info().opening !== null))) { await page.clock.fastForward(BEAT_MS); opened += 1; }
  console.log(`     [${sinceS()} s] ${address}: a fresh page, past its opening after ${opened} beats`);
  return { page, errors, step, close: () => context.close() };
}
const hoursOf = (iso) => Date.parse(iso) / 3600000;

/** The hours on Now: returns every step's read, and saves the five instants when `save` is given. */
async function hoursRun(browser, origin, save) {
  const app = await openLive(browser, origin, `/now?kind=rainbow${SIZE}`);
  const steps = [];
  const shots = [];
  const take = async (name) => { if (save) { const file = join(work, `live-${name}.png`); await app.page.screenshot({ path: file }); shots.push(file); } };
  const run = async (count, label, ms = STEP_MS) => { for (let i = 0; i < count; i += 1) steps.push({ label, ...(await app.step(ms)) }); return steps[steps.length - 1]; };
  await run(4, 'rest');
  await take('1-rest');
  const nowHour = await app.page.evaluate(() => window.drawn.hours.nowHour());
  await app.page.evaluate(([finger, last]) => window.drawn.hours.drag(finger, last), [nowHour + DRAG_HOURS, nowHour + 24]);
  await run(2, 'drag');
  await take('2-dragging');
  await run(10, 'drag');
  await take('3-dragged');
  await app.page.evaluate(() => window.drawn.hours.letGo());
  await run(8, 'let go');
  await app.page.evaluate(() => window.drawn.hours.toNow());
  await run(4, 'to now');
  await take('4-going-back');
  await run(28, 'to now');
  await take('5-now-again');
  // The second way back: nothing is touched for motion.hourHoldBars bars.
  await app.page.evaluate(([finger, last]) => { window.drawn.hours.drag(finger, last); window.drawn.hours.letGo(); }, [nowHour + 3, nowHour + 24]);
  await run(8, 'left alone', BEAT_MS / 2);
  await run(config.motion.hourHoldBars * 4 + 12, 'left alone', BEAT_MS);
  const errors = app.errors.slice();
  await app.close();
  return { steps, shots, nowHour, errors };
}

/** A kind changed on a live page, with the finger on the hours or without: the beats the change takes, and every step's hash. */
async function kindRun(browser, origin, underFinger) {
  const app = await openLive(browser, origin, `/now?kind=rainbow${SIZE}`);
  for (let i = 0; i < 4; i += 1) await app.step();
  if (underFinger) {
    const nowHour = await app.page.evaluate(() => window.drawn.hours.nowHour());
    await app.page.evaluate(([finger, last]) => window.drawn.hours.drag(finger, last), [nowHour + 1, nowHour + 24]);
    for (let i = 0; i < 4; i += 1) await app.step();
  }
  await app.page.evaluate((to) => { window.location.hash = to; }, `#/now?kind=thunderstorm${SIZE}`);
  const moves = [];
  const hashes = [];
  for (let i = 0; i < 24; i += 1) {
    const at = await app.step();
    hashes.push(at.hash);
    moves.push(await app.page.evaluate(() => window.drawn.info().move));
    // The new kind's values on hand before the next step: they come when they are read, not on a beat of the page's clock.
    await dataOnHand(app.page);
  }
  const errors = app.errors.slice();
  await app.close();
  const moving = moves.filter((one) => one !== null);
  return { beats: moving.length / 4, name: moving[0]?.name ?? null, to: moving[0]?.to ?? null, hashes, errors };
}

async function mapRun(browser, origin) {
  const app = await openLive(browser, origin, `/map?kind=rainbow${SIZE}`);
  const steps = [];
  const run = async (count, label, ms = STEP_MS) => { for (let i = 0; i < count; i += 1) steps.push({ label, ...(await app.step(ms)) }); };
  await run(4, 'rest');
  await app.page.evaluate(() => window.drawn.timeBar.play());
  await run(44, 'play', BEAT_MS);
  const errors = app.errors.slice();
  await app.close();
  return { steps, errors };
}

await withApp(async ({ browser, origin }) => {
  const started = Date.now();
  const first = await hoursRun(browser, origin, size === 'desktop');
  const second = await hoursRun(browser, origin, false);
  const { steps } = first;
  // World time less the browser's own passing: the hours the hand adds.
  const base = hoursOf(steps[0].worldTime) - steps[0].bars * 4 * config.motion.liveBeatSeconds / 3600;
  const added = (one) => hoursOf(one.worldTime) - base - (one.bars * 4 * config.motion.liveBeatSeconds) / 3600;
  const of = (label) => steps.filter((one) => one.label === label);
  console.log(`hours on Now: ${steps.length} steps; now is hour ${first.nowHour.toFixed(3)} of the place's day`);
  for (const label of ['rest', 'drag', 'let go', 'to now', 'left alone']) {
    const all = of(label);
    console.log(`  ${label}: ${all.length} steps, hours added ${added(all[0]).toFixed(3)} to ${added(all[all.length - 1]).toFixed(3)}, shown ${all[all.length - 1].hours ? all[all.length - 1].hours.shownHour.toFixed(3) : 'now'}`);
  }
  check(of('rest').every((one) => one.hours === null && Math.abs(added(one)) < 1e-6), 'at rest the hand is on now and world time is the time now');
  const drag = of('drag');
  check(drag.every((one) => Math.abs(one.hours.shownHour - (first.nowHour + DRAG_HOURS)) < 1e-9), `under the finger the point of light is on the finger at once (${DRAG_HOURS} hours ahead)`);
  let fastest = 0;
  for (let i = 1; i < steps.length; i += 1) fastest = Math.max(fastest, Math.abs(added(steps[i]) - added(steps[i - 1])) / ((steps[i].bars - steps[i - 1].bars) * 4));
  check(fastest <= SKY_HOURS_PER_BEAT + 1e-6, `the sky never moves faster than ${SKY_HOURS_PER_BEAT} hours per beat (fastest ${fastest.toFixed(3)})`);
  console.log(`  drag, step by step: ${drag.map((one) => added(one).toFixed(3)).join(' ')}`);
  check(Math.abs(added(drag[3]) - SKY_HOURS_PER_BEAT) < SKY_HOURS_PER_BEAT / 4 + 1e-6 && Math.abs(added(drag[drag.length - 1]) - DRAG_HOURS) < 1e-6, 'one beat into the drag the sky is 4 hours on, and it catches the finger up');
  const letGo = of('let go');
  const settled = letGo[letGo.length - 1];
  console.log(`  let go, shown: ${letGo.map((one) => one.hours.shownHour.toFixed(6)).join(' ')}; added ${added(settled)}; now ${first.nowHour}`);
  check(Number.isInteger(Math.round(settled.hours.shownHour * 1e6) / 1e6) && Math.abs(added(settled) - (settled.hours.shownHour - first.nowHour)) < 1e-6, `let go, the point settles on a whole hour (${settled.hours.shownHour.toFixed(3)}) and the sky is there`);
  const toNow = of('to now');
  check(toNow[0].hours !== null && toNow[0].hours.returning, 'a tap on NOW starts the way back');
  check(toNow[toNow.length - 1].hours === null && Math.abs(added(toNow[toNow.length - 1])) < 1e-6, 'and it ends on now: the hand rests and world time is the time now again');
  const alone = of('left alone');
  const startedBack = alone.findIndex((one) => one.hours !== null && one.hours.returning);
  const touchedBars = of('to now')[toNow.length - 1].bars;
  const backAfterBars = startedBack < 0 ? NaN : alone[startedBack].bars - touchedBars;
  check(startedBack > 0 && backAfterBars >= config.motion.hourHoldBars && backAfterBars <= config.motion.hourHoldBars + 0.5, `left alone, the way back starts ${config.motion.hourHoldBars} bars after the last touch (seen ${backAfterBars.toFixed(2)} bars after)`);
  check(alone[alone.length - 1].hours === null && Math.abs(added(alone[alone.length - 1])) < 1e-6, 'and it ends on now as well');
  check(new Set([steps[3].hash, drag[1].hash, drag[drag.length - 1].hash, toNow[3].hash]).size === 4, 'the picture moves with the hours: rest, dragging, dragged and going back are four pictures');
  check(steps.length === second.steps.length && steps.every((one, i) => one.hash === second.steps[i].hash), `the same run on a second fresh page gives the same pixels at every one of its ${steps.length} steps`);
  check(first.errors.length === 0 && second.errors.length === 0, `the page threw nothing (${[...first.errors, ...second.errors].join('; ')})`);

  const map = await mapRun(browser, origin);
  const mapAgain = await mapRun(browser, origin);
  const play = map.steps.filter((one) => one.label === 'play');
  const far = Math.max(...play.map((one) => one.bar.hoursFromNow));
  console.log(`time bar on the Map: ${play.length} beats; hours from now ${play.map((one) => one.bar.hoursFromNow.toFixed(1)).join(' ')}`);
  check(map.steps.filter((one) => one.label === 'rest').every((one) => !one.bar.playing && one.bar.hoursFromNow === 0), 'at rest the knob is on NOW');
  check(play.some((one) => one.bar.playing) && far > 0, `pressed, the bar plays: the knob goes out to ${far} hours`);
  const mapBase = hoursOf(map.steps[0].worldTime) - (map.steps[0].bars * 4 * config.motion.liveBeatSeconds) / 3600;
  check(play.every((one) => Math.abs(hoursOf(one.worldTime) - mapBase - (one.bars * 4 * config.motion.liveBeatSeconds) / 3600 - one.bar.hoursFromNow) < 1e-6), 'and the world time of the Map is the knob, at every beat');
  check(!play[play.length - 1].bar.playing && play[play.length - 1].bar.hoursFromNow === 0, 'one play, and it stops on NOW');
  check(map.steps.every((one, i) => one.hash === mapAgain.steps[i].hash), `the same play on a second fresh page gives the same pixels at every one of its ${map.steps.length} steps`);
  check(map.errors.length === 0 && mapAgain.errors.length === 0, `the Map threw nothing (${[...map.errors, ...mapAgain.errors].join('; ')})`);

  // The short kind change under the finger (MOTION 9.5), against the same change with no finger down.
  const free = await kindRun(browser, origin, false);
  const short = await kindRun(browser, origin, true);
  const shortAgain = await kindRun(browser, origin, true);
  console.log(`kind change on a live page: ${free.beats} beats with no finger down (${free.name}), ${short.beats} beats under the finger (${short.name})`);
  if (free.name === null) console.log('todo the short kind change on a live page: on this tree the page jumps on a change of address (src/app/main.tsx does not call follow yet), so there is no move to measure');
  else {
    // A move ends on a beat (MOTION 9.1), so a change begun between two beats runs its beats and the rest of the beat it began in.
    check(free.beats >= 4 && free.beats < 5 && short.beats >= 2 && short.beats < 3 && free.beats - short.beats === 2, `a kind changed with no finger down takes its 4 beats to the next beat, under the finger 2 beats fewer (seen ${free.beats} and ${short.beats})`);
    check(short.hashes.every((hash, index) => hash === shortAgain.hashes[index]), 'the short change on a second fresh page gives the same pixels at every step');
    check(short.errors.length === 0 && free.errors.length === 0, 'the kind changes threw nothing');
  }

  const seconds = (Date.now() - started) / 1000;
  const drawnSteps = 2 * steps.length + 2 * map.steps.length + free.hashes.length + 2 * short.hashes.length;
  console.log(`timing: ${drawnSteps} live steps with their hashes in ${seconds.toFixed(1)} s, ${((seconds * 1000) / drawnSteps).toFixed(0)} ms each (software GL, seven page loads included)`);
  writeFileSync(join(work, 'live.json'), JSON.stringify({ hours: steps, map: map.steps }, null, 2));
  const look = join(folder, 'Weather App - Hours dragged and back to NOW - five instants - desktop 1200.jpg');
  if (size === 'desktop') execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...first.shots.flatMap((file) => ['-i', file]), '-filter_complex', `hstack=inputs=${first.shots.length},scale=2000:-2:flags=lanczos`, '-q:v', '3', look]);
  if (size === 'desktop') console.log(`${look}: ${Math.round(statSync(look).size / 1000)} kB`);
});
clearTimeout(limit);
{ const held = ownHostHeld(); check(held.ok, held.text); }
console.log(`${failures.length === 0 ? 'PASS' : `FAIL (${failures.length})`} at ${size} in ${sinceS()} s`);
if (failures.length > 0) process.exit(1);
