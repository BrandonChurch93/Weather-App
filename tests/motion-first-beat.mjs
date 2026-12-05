// node tests/motion-first-beat.mjs
// An event on the first beat of a move (kit/spec/MOTION.md, 9.2: "Events are held off during a move and start again
// on the first beat after it"), on the built app in capture at a small size so that it is quick. The move starts on
// a beat where the rainbow's own schedule starts a `drip`: the move's first frame holds it off, the left address
// drawn alone has it, and the two pictures are the same once the schedule is held off on both. A move that ends on
// that beat lets it fire.
import { openCapture, withApp } from '../tools/lib/browser.mjs';
import { startOfMove } from './motion-start.mjs';
import { steps } from './motion-steps.mjs';

/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 6;
const WIDE = 704;
const HIGH = 396;
const format = { name: `${WIDE}x${HIGH}`, query: '', viewport: { width: WIDE, height: HIGH }, scale: 1 };
const { failures, check, lap } = steps(LIMIT_MINUTES);
const FROM = '/now?kind=rainbow';
const TO = '/now?kind=thunderstorm';
/** One schedule, in beats, looked through for the start of a drip; the second schedule on, so that a move can end on it. */
const SCHEDULE_BEATS = 32;

await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, format);
  // The page's own answer: the beats of the second schedule on which the rainbow starts a drip.
  const starts = await app.page.evaluate(async ([address, beats]) => {
    await window.drawn.setAddress(address, null, 0);
    const found = [];
    for (let beat = beats; beat < 2 * beats; beat += 1) {
      const bars = beat / 4;
      if (window.drawn.readout('events', bars).some((one) => one.name === 'drip' && one.by === 'schedule' && one.startBars === bars)) found.push(bars);
    }
    return found;
  }, [FROM, SCHEDULE_BEATS]);
  check(starts.length === 6, `the rainbow's schedule starts 6 drips in 8 bars: bars ${starts.join(', ')}`);
  const at = starts[0];
  lap(`the move starts on bar ${at}`);
  const move = { from: FROM, to: TO, startedAtBars: at };
  const found = await startOfMove(app.page, check, move, `a kind change on bar ${at}`);
  check(found.starting.some((one) => one.name === 'drip'), 'the case is the one meant: the left address alone starts a drip on the move\'s first beat');
  // Through the move the drip never comes up; an event begun before the move runs on.
  const through = await app.page.evaluate(async ([m, t]) => {
    const seen = [];
    for (const share of [0, 0.125, 0.25, 0.5]) {
      await window.drawn.setMove(m, null, t + share);
      seen.push(window.drawn.info().events.filter((one) => one.by === 'schedule' && one.startBars >= t).map((one) => one.name));
    }
    return seen;
  }, [move, at]);
  check(through.every((names) => names.length === 0), 'through the move no event of the schedule starts');
  // A move that ends on that beat: the drip fires on the first beat after it.
  const ending = await app.page.evaluate(async ([from, to, t]) => {
    await window.drawn.setMove({ from: to, to: from, startedAtBars: t - 1 }, null, t - 1);
    const endBars = window.drawn.readout('move', t - 1).state.endBars;
    await window.drawn.setMove({ from: to, to: from, startedAtBars: t - 1 }, null, t);
    return { endBars, events: window.drawn.info().events };
  }, [FROM, TO, at]);
  check(ending.endBars === at && ending.events.some((one) => one.name === 'drip' && one.by === 'schedule' && one.startBars === at && one.share === 0), `a move that ends on bar ${ending.endBars}: the drip starts on the first beat after it`);
  check(app.errors.length === 0, `no page error (${app.errors.length})`);
  await app.close();
});
console.log(failures.length === 0 ? 'motion-first-beat: pass' : `motion-first-beat: ${failures.length} FAIL`);
process.exit(failures.length === 0 ? 0 : 1);
