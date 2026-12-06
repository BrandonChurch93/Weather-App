// node tests/motion-opening-live.mjs
// The opening on the live page (kit/spec/MOTION.md, 9.3; SCREENS R46, R47), with the browser's
// time stepped by hand: a first launch (2 bars), a press and a key that end it, a later launch
// (2 beats), a return within 30 minutes (no opening), and a first launch under the device's
// reduced-motion setting (one fade of 1 beat from the blue). What stands at each step is read
// from `info().opening`, the call the frame reads, and from the canvas's own pixels.
// It needs the frame to hand the launch to the runtime (`createRuntime({ opening })`, in src/app/):
// where it does not yet, the script says NOT RUN and exits 2.
// A small frame on purpose: a frame of the world costs seconds at full size here.
import { withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { GATE_OFF, ownHostHeld, ownHostOnly, steps as limited } from './motion-steps.mjs';

const config = readJson('config/showcase.json');
/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 8;
const { failures, check } = limited(LIMIT_MINUTES);
const BEAT_MS = config.motion.liveBeatSeconds * 1000;
const VIEWPORT = { width: 704, height: 396 };
const BLUE = [0x0b, 0x1f, 0x4a];
/** The key the frame keeps the last visit under on the device (src/app/main.tsx). */
const KEPT_VISITED = 'visited';
/** The step (from 0) the opening's count starts on: the second frame, the first that starts after one was drawn. */
const COUNT_STARTS_ON_STEP = 1;
/** A slow page, in beats of the page's clock (1 s a beat live): to its first frame, and from there to its second. */
const SLOW_BOOT_BEATS = 5;
const SLOW_FRAME_BEATS = 3;
const NOW = new Date('2026-12-04T19:00:01Z');
const ADDRESS = '/now?kind=rainbow';
const began = Date.now();
const lap = (text) => console.log(`     [${((Date.now() - began) / 1000).toFixed(1)} s] ${text}`);

async function openLive(browser, origin, { reduced = false, visitedMinutesAgo = null } = {}) {
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  if (visitedMinutesAgo !== null) {
    await context.addInitScript(([key, at]) => { window.localStorage.setItem(key, String(at)); }, [KEPT_VISITED, NOW.getTime() - visitedMinutesAgo * 60000]);
  }
  const page = await context.newPage();
  await ownHostOnly(page, origin);
  await page.clock.install({ time: new Date(NOW.getTime() - 1000) });
  await page.clock.pauseAt(NOW);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${origin}/?${GATE_OFF}#${ADDRESS}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
  await page.evaluate(() => window.drawn.ready);
  const step = async (beats) => {
    await page.clock.fastForward(beats * BEAT_MS);
    return page.evaluate(async (blue) => {
      const gl = document.querySelector('canvas').getContext('webgl2');
      const out = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, out);
      let offBlue = 0;
      let far = 0;
      for (let i = 0; i < out.length; i += 4) {
        const d = Math.max(Math.abs(out[i] - blue[0]), Math.abs(out[i + 1] - blue[1]), Math.abs(out[i + 2] - blue[2]));
        if (d > 0) offBlue += 1;
        far += d;
      }
      const info = window.drawn.info();
      const parts = [...document.querySelectorAll('[data-part]')];
      const seen = parts.filter((one) => { const style = getComputedStyle(one); return style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0 && one.getClientRects().length > 0; });
      return {
        bars: info.motionTime, beats: info.motionTime * 4, opening: info.opening, move: info.move, address: info.address,
        events: (info.events ?? []).map((one) => one.name), scheduled: (info.events ?? []).filter((one) => one.by === 'schedule').map((one) => ({ name: one.name, startBars: one.startBars })),
        pixels: out.length / 4, offBlue, far: far / (out.length / 4), parts: parts.length, partsSeen: seen.length,
      };
    }, BLUE);
  };
  return { page, errors, step, close: () => context.close() };
}
const line = (one) => {
  const o = one.opening;
  const read = o ? `${o.form} ${o.state} beats ${o.beats.toFixed(2)} of ${o.lengthBeats}  blue ${o.blue.toFixed(2)} sky ${o.sky.toFixed(2)} sculpture ${o.sculpture.toFixed(2)} weather ${o.weather} numbers ${o.numbers} parts ${Object.values(o.parts).map((n) => n.toFixed(2)).join(' ')}` : 'no opening';
  return `     bars ${one.bars.toFixed(4)}  ${read}  | off the blue ${(100 * one.offBlue / one.pixels).toFixed(0)}% far ${one.far.toFixed(1)}  events ${one.events.join(',') || '-'}  interface parts seen ${one.partsSeen} of ${one.parts}`;
};
async function steps(app, count, beats, show = true) {
  const list = [];
  for (let i = 0; i < count; i += 1) { const one = await app.step(beats); list.push(one); if (show) console.log(line(one)); }
  // The opening counts from the first frame that starts after one was drawn (src/capture/settings.ts, OPENING_COUNTS_AFTER_FRAMES):
  // `since` is the beats from that frame, the step the count starts on.
  const zero = list[Math.min(COUNT_STARTS_ON_STEP, list.length - 1)];
  for (const one of list) { one.since = Math.max(one.beats - zero.beats, 0); one.zeroBars = zero.bars; }
  return list;
}
const rising = (list) => list.every((value, i) => i === 0 || value >= list[i - 1] - 1e-9);

const errors = [];
await withApp(async ({ browser, origin }) => {
  // ---- A first launch: 2 bars.
  console.log('     a first launch, a half beat a step:');
  let app = await openLive(browser, origin);
  const first = await steps(app, 20, 0.5);
  errors.push(...app.errors);
  await app.close();
  lap('first launch');
  if (first[0].opening === null) {
    console.log('NOT RUN: the page has no opening on a first launch. The frame does not hand the launch to the runtime in this build (src/app/main.tsx, `createRuntime({ opening })`).');
    process.exit(2);
  }
  const run = first.filter((one) => one.opening !== null);
  const length = run[run.length - 1].opening.lengthBeats;
  check(run[0].opening.form === 'first' && run.every((one) => Math.abs(one.opening.beats - one.since) < 1e-9), `a fresh device opens as a first launch, counted from the second frame drawn and not from the page's clock (beats ${run.slice(0, 3).map((one) => one.opening.beats).join(', ')} on bars ${run.slice(0, 3).map((one) => one.bars).join(', ')})`);
  check(run[0].opening.blue === 1 && run[0].offBlue === 0, `the first frame is the icon's blue (#0b1f4a) on every one of ${run[0].pixels} pixels (off it: ${run[0].offBlue})`);
  check(rising(run.map((one) => -one.opening.blue)) && rising(run.map((one) => one.opening.sculpture)), `the blue only opens (${run.map((one) => one.opening.blue.toFixed(2)).join(' ')}) and the sculpture only comes`);
  const open = first.find((one) => one.opening === null);
  check(open !== undefined && open.since >= length && open.since - 0.5 < length, `the opening is ${length} beats: it ends on the step at beat ${open ? open.since : 'none'} of its count`);
  check(first.filter((one) => one.opening === null).every((one) => one.offBlue / one.pixels > 0.99), 'after it no frame is the blue');
  const data = run.find((one) => one.opening.state === 'opening');
  console.log(`     data on hand from beat ${data ? data.opening.beats : 'never'}; the weather starts at beat ${data ? data.opening.weatherAtBeats : 'none'}; the bow's launch is at beat ${data ? data.opening.bowLaunchAtBeats : 'none'}`);
  const bow = first.find((one) => one.events.some((name) => /bow\.shoot/.test(name)));
  check(data !== undefined && bow !== undefined && bow.since >= data.opening.bowLaunchAtBeats && bow.since - 0.5 < data.opening.bowLaunchAtBeats + 1e-9, `the bow's shot runs from the step at beat ${bow ? bow.since : 'none'} (launch at ${data ? data.opening.bowLaunchAtBeats : 'none'})`);
  const inside = [...new Set(run.flatMap((one) => one.events))];
  check(inside.every((name) => /bow\.shoot/.test(name)), `no event of the schedule runs inside the opening: only what the arrival brings (${inside.join(', ') || 'none'})`);
  const order = ['condition', 'readings', 'hours', 'week', 'tab-pill'];
  const lastParts = run.filter((one) => one.opening.state === 'opening').map((one) => order.map((name) => one.opening.parts[name]));
  check(lastParts.every((parts) => rising(parts.map((n) => -n))) && lastParts.some((parts) => parts[0] > parts[4]), 'the interface\'s parts come in their order, the condition first and the tab pill last');
  console.log(`     the interface on the first frame: ${first[0].partsSeen} of ${first[0].parts} parts seen (it reads the opening's end today, not each part's share)`);

  // ---- A page that costs seconds before its first picture, and a first picture that costs seconds: no beat of the opening is spent.
  app = await openLive(browser, origin);
  const slow = [await app.step(SLOW_BOOT_BEATS), await app.step(SLOW_FRAME_BEATS), await app.step(0.5)];
  errors.push(...app.errors);
  await app.close();
  check(slow.every((one) => one.opening !== null) && slow[0].opening.beats === 0 && slow[1].opening.beats === 0 && slow[0].offBlue === 0 && slow[1].offBlue === 0 && Math.abs(slow[2].opening.beats - 0.5) < 1e-9 && slow[2].opening.blue === 1,
    `a page ${SLOW_BOOT_BEATS} s to its first frame and ${SLOW_FRAME_BEATS} s to its second: both are the blue at beat ${slow.slice(0, 2).map((one) => one.opening ? one.opening.beats : 'none').join(', ')}, and a half beat on the opening stands at beat ${slow[2].opening ? slow[2].opening.beats : 'none'} (motion bars ${slow.map((one) => one.bars).join(', ')})`);
  lap('a slow page');

  // ---- A press ends it; a key ends it.
  for (const [name, act] of [['a press on the scene', (page) => page.mouse.click(VIEWPORT.width / 2, VIEWPORT.height * 0.3)], ['a key', (page) => page.keyboard.press('Shift')]]) {
    app = await openLive(browser, origin);
    const before = await steps(app, 4, 0.5, false);
    await act(app.page);
    const after = await steps(app, 2, 0.5, false);
    errors.push(...app.errors);
    await app.close();
    check(before[3].opening !== null && after[0].opening === null && after[0].offBlue / after[0].pixels > 0.99 && after[1].address === before[0].address, `${name} at beat ${before[3].since} ends the opening: the next frame has none and is the screen (${(100 * after[0].offBlue / after[0].pixels).toFixed(0)}% off the blue; before it ${(100 * before[3].offBlue / before[3].pixels).toFixed(0)}%), the address unchanged`);
  }
  lap('a press, a key');

  // ---- A later launch: 2 beats. A return within 30 minutes: none.
  console.log('     a later launch (last here 31 minutes ago), a quarter beat a step:');
  app = await openLive(browser, origin, { visitedMinutesAgo: 31 });
  const later = await steps(app, 12, 0.25);
  errors.push(...app.errors);
  await app.close();
  const laterRun = later.filter((one) => one.opening !== null);
  const laterOpen = later.find((one) => one.opening === null);
  check(laterRun.length > 0 && laterRun[0].opening.form === 'later' && laterRun[laterRun.length - 1].opening.lengthBeats === 2 && laterOpen !== undefined && laterOpen.since === 2, `31 minutes away: a later launch, 2 beats, over on the step at beat ${laterOpen ? laterOpen.since : 'none'} of its count`);
  const early = later.flatMap((one) => one.scheduled).filter((one) => one.startBars < later[0].zeroBars + 2 / 4);
  check(later.some((one) => one.opening === null) && early.length === 0, `after it nothing the schedule began before its end comes up half run (${early.map((one) => `${one.name} from bar ${one.startBars}`).join(', ') || 'none'}; running after it: ${[...new Set(later.filter((one) => one.opening === null).flatMap((one) => one.events))].join(', ') || 'none'})`);
  app = await openLive(browser, origin, { visitedMinutesAgo: 5 });
  const back = await steps(app, 2, 0.25, false);
  errors.push(...app.errors);
  await app.close();
  check(back.every((one) => one.opening === null && one.offBlue / one.pixels > 0.99), '5 minutes away: no opening, the screen from the first frame');
  lap('later launch, a return');

  // ---- A first launch under the device's reduced-motion setting: one fade of 1 beat from the blue.
  console.log('     a first launch under the device\'s reduced-motion setting, a quarter beat a step:');
  app = await openLive(browser, origin, { reduced: true });
  const reduced = await steps(app, 8, 0.25);
  errors.push(...app.errors);
  await app.close();
  const reducedRun = reduced.filter((one) => one.opening !== null && one.opening.state === 'opening');
  const reducedOpen = reduced.find((one) => one.opening === null);
  const reducedLength = reducedRun.length > 0 ? reducedRun[reducedRun.length - 1].opening.lengthBeats : null;
  check(reducedRun.length > 0 && reducedOpen !== undefined && reducedOpen.since >= reducedLength && reducedOpen.since - 0.25 < reducedLength, `reduced: the opening is one fade, ${reducedLength} beat(s) with data on hand from beat ${reducedRun.length > 0 ? reducedRun[0].opening.weatherAtBeats : 'none'}, over on the step at beat ${reducedOpen ? reducedOpen.since : 'none'}`);
  check(reducedRun.every((one) => Math.abs(one.opening.blue - (1 - Math.min(one.opening.beats, 1))) < 1e-9 && Math.abs(one.opening.sky - (1 - one.opening.blue)) < 1e-9), `reduced: the blue falls evenly over 1 beat (${reducedRun.map((one) => one.opening.blue.toFixed(2)).join(' ')})`);
  check(rising(reducedRun.map((one) => one.far)) && reducedRun[0].far < reduced[reduced.length - 1].far, `reduced: every frame is further from the blue than the one before (mean distance a pixel ${reduced.map((one) => one.far.toFixed(1)).join(' ')})`);
  check(reducedRun.every((one) => new Set(Object.values(one.opening.parts)).size === 1 && one.move === null), 'reduced: nothing travels: every part comes at one share, with the fade, and no move runs');
  lap('reduced first launch');
  check(errors.length === 0, `no page errors (${errors.length})${errors.length > 0 ? `: ${errors[0]}` : ''}`);
});

{ const held = ownHostHeld(); check(held.ok, held.text); }
console.log(failures.length === 0 ? `motion opening live: pass (${((Date.now() - began) / 1000).toFixed(1)} s)` : `motion opening live: ${failures.length} FAIL`);
process.exit(failures.length === 0 ? 0 : 1);
