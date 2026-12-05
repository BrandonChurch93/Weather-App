// node tests/motion-clock.mjs
// The clock of a place in the runtime (D102, D112): every local hour the runtime shows is the place's own at the
// instant, by the values' `utcOffsetMinutes(placeId, instantMs)`. On the built app in capture at a small size.
// The answers are held against this machine's own zone tables, read here in Node only: the page never reads them.
import { openCapture, withApp } from '../tools/lib/browser.mjs';
import { steps } from './motion-steps.mjs';

/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 6;
const WIDE = 704;
const HIGH = 396;
const format = { name: `${WIDE}x${HIGH}`, query: '', viewport: { width: WIDE, height: HIGH }, scale: 1 };
const { failures, check, lap } = steps(LIMIT_MINUTES);
/** Places of the list in four zones, one of them with one clock all year, and the zone each is in. */
const PLACES = [['denver-co', 'America/Denver'], ['honolulu-hi', 'Pacific/Honolulu'], ['phoenix-az', 'America/Phoenix'], ['atlanta-ga', 'America/New_York']];
/** A summer kind and a winter one: the two sides of the clock change. */
const KINDS = ['rainbow', 'snow'];
/** The hour asked by `time`, to prove the start of world time is set by the place's own clock. */
const ASKED = '06:30';
const ASKED_MINUTES = 6 * 60 + 30;

const localMinutes = (iso, zone) => {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(iso));
  const of = (type) => Number(parts.find((one) => one.type === type).value);
  return of('hour') * 60 + of('minute');
};

await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, format);
  const errors = [];
  app.page.on('pageerror', (error) => errors.push(String(error)));
  const at = (address) => app.page.evaluate(async ([a]) => {
    await window.drawn.setAddress(a, null, 0);
    const info = window.drawn.info();
    return { worldTime: info.worldTime, minutes: info.worldTimeMinutes, nowHour: window.drawn.hours.nowHour() };
  }, [address]);
  const seen = new Set();
  for (const kind of KINDS) {
    for (const [place, zone] of PLACES) {
      const read = await at(`/now?kind=${kind}&place=${place}`);
      const wanted = localMinutes(read.worldTime, zone);
      seen.add(`${read.minutes - localMinutes(read.worldTime, 'UTC')}`);
      check(Math.abs(read.minutes - wanted) < 1 && Math.abs(read.nowHour * 60 - read.minutes) < 1e-6, `${kind} at ${place}: world time ${read.worldTime} is ${(read.minutes / 60).toFixed(2)} h of the local day, and the zone ${zone} says ${(wanted / 60).toFixed(2)} h; the hours' now is ${read.nowHour.toFixed(2)} h`);
    }
    lap(`${kind} at ${PLACES.length} places`);
  }
  check(seen.size >= 4, `the places and the two seasons give ${seen.size} different offsets, not one`);
  for (const [place, zone] of PLACES) {
    const read = await at(`/now?kind=rainbow&place=${place}&time=${ASKED}`);
    check(Math.abs(read.minutes - ASKED_MINUTES) < 1 && Math.abs(localMinutes(read.worldTime, zone) - ASKED_MINUTES) < 1, `time=${ASKED} at ${place}: world time ${read.worldTime} is ${(read.minutes / 60).toFixed(2)} h there, and ${(localMinutes(read.worldTime, zone) / 60).toFixed(2)} h by the zone ${zone}`);
  }
  // A place the list cannot place: capture takes the first place's clock, whatever was drawn before.
  await at('/now?kind=rainbow&place=honolulu-hi');
  const [unplaced, first] = [await at('/now?kind=rainbow&place=no-such-place-zz'), await at('/now?kind=rainbow')];
  check(unplaced.minutes === first.minutes, `a place the list cannot place takes the first place's clock in capture, after another place was drawn (${unplaced.minutes} and ${first.minutes} minutes)`);
  check(errors.length === 0, `no page error (${errors.join('; ')})`);
  await app.context.close();
});
console.log(failures.length === 0 ? 'motion-clock: pass' : `motion-clock: ${failures.length} FAIL`);
process.exit(failures.length === 0 ? 0 : 1);
