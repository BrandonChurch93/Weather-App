// node tests/motion-recorded.mjs
// DATA 1.3 (kit/spec/DATA.md line 48): "An id with no folder is ignored and logged, and the app runs as if it were
// not given." Proved on the built app in capture: a page opened with `?recorded=<an id with no folder>` stands,
// once its values are on hand, at the showcase moment, not at the instant in the id's digits; its picture is the
// showcase day's own; and a day that has a folder still stands at the instant of its manifest.
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { dataOnHand, steps } from './motion-steps.mjs';

/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 3;
/** An id of the right form with no folder under data/recorded/. */
const NO_FOLDER = '20261205T0700Z';
/** A recorded day that has a folder. */
const WITH_FOLDER = '20261205T0639Z';
/** The frame read. */
const FRAME = 0;

const { failures, check, lap } = steps(LIMIT_MINUTES);
const config = readJson('config/showcase.json');
const showcaseMs = Date.parse(config.showcase.moment);

await withApp(async ({ browser, origin }) => {
  const read = async (query) => {
    const { page, errors } = await openCapture(browser, origin, formatFor(config, 'desktop'), query);
    await page.evaluate((n) => window.drawn.frame(n), FRAME);
    await dataOnHand(page);
    await page.evaluate((n) => window.drawn.frame(n), FRAME);
    const got = await page.evaluate(async () => ({ info: window.drawn.info(), hash: await window.drawn.pixelHash() }));
    await page.context().close();
    return { ...got, errors };
  };
  const plain = await read('');
  lap(`no recorded day: world time ${plain.info.worldTime}`);
  const refused = await read(`recorded=${NO_FOLDER}`);
  lap(`recorded=${NO_FOLDER} (no folder): world time ${refused.info.worldTime}`);
  const held = await read(`recorded=${WITH_FOLDER}`);
  lap(`recorded=${WITH_FOLDER} (a folder): world time ${held.info.worldTime}`);
  check(Date.parse(plain.info.worldTime) === showcaseMs, 'with no recorded day the clock stands at the showcase moment');
  check(Date.parse(refused.info.worldTime) === showcaseMs, `a day with no folder: the clock stands at the showcase moment, not at the instant in the id (${refused.info.worldTime})`);
  check(refused.hash === plain.hash, 'a day with no folder: the picture is the showcase day drawn with no recorded day');
  check(Date.parse(held.info.worldTime) !== showcaseMs && held.info.worldTime.startsWith('2026-12-05T06:39'), `a day with a folder: the clock stands at its manifest's instant (${held.info.worldTime})`);
  check(plain.errors.length + refused.errors.length + held.errors.length === 0, 'no page error');
});
console.log(failures.length ? `FAILED ${failures.length}` : 'PASSED');
process.exit(failures.length ? 1 : 0);
