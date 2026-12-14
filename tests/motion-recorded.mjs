// node tests/motion-recorded.mjs
// A RECORDED DAY THAT DOES NOT PLAY SAYS SO (kit/FAULTS.md row 579; src/data/source.ts, `notPlayed`). DATA 1.3 had "An
// id with no folder is ignored and logged, and the app runs as if it were not given", and this script held that: the
// showcase day drawn under the id, with no sign of it. Since row 579 a capture page named `?recorded=<id>` whose day
// does not play does not open: its load fails with the line "recorded=<id> did not play in this build (asked at
// <address>): the day shown is not the recorded one.", and no frame of another day is drawn under the id. Proved on
// the built app in capture: a page opened with `?recorded=<an id with no folder>` is refused with that line. A day the
// repo holds is judged by what the build serves: where the build serves its manifest the page opens and the clock is
// the manifest's instant; where the build serves no `data/recorded/` (the day has no folder in that build) it is
// refused like any other, with the same line.
// Also here, on the same pages: `window.drawn.barsOfFrame(n)` is the motion time `frame(n)` stands at.
// Three pages; five draws of the whole frame on each page that opens (about 108 s a page on the build of Dec 10, 2026). Exit 0: every
// line ok; 1: a line failed; 3: a hang.
// The limit is a guard against a hang and no expectation of a picture (the lead's rulings of 8:11 and 9:20 PM MT,
// Dec 10, 2026: the 5 minutes over the whole run that stood here cut an honest run on its third page, before its
// first check line): it is a draw's, set anew at each draw's start (tools/lib/step-guard.mjs), with one for a page's
// opening and its closing. The run prints the limits it used in its count line.
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { stepGuard } from '../tools/lib/step-guard.mjs';
import { dataOnHand } from './motion-steps.mjs';

/** A single draw over this is a hang (tests/motion-again.mjs holds the same). */
const DRAW_LIMIT_SECONDS = 90;
/** The browser, the server and a page's first load, before any draw is asked; and a page's closing. */
const OPEN_LIMIT_SECONDS = 180;
/** An id of the right form with no folder under data/recorded/. */
const NO_FOLDER = '20261205T0700Z';
/** A recorded day that has a folder. */
const WITH_FOLDER = '20261205T0639Z';
/** The frame read. */
const FRAME = 0;
/** The film frames `barsOfFrame` is asked for: the first, one inside a bar, one far on. */
const BARS_FRAMES = [0, 37, 1371];

// The lines are those of `steps` (tests/motion-steps.mjs), letter for letter, without its limit over the whole run.
const began = process.hrtime.bigint();
const failures = [];
let checks = 0;
const sinceS = () => (Number(process.hrtime.bigint() - began) / 1e9).toFixed(1);
const check = (ok, text) => { checks += 1; if (!ok) failures.push(text); console.log(`${ok ? 'ok  ' : 'FAIL'} ${text} [${sinceS()} s]`); };
const lap = (text) => console.log(`     [${sinceS()} s] ${text}`);
const guard = stepGuard({ seconds: DRAW_LIMIT_SECONDS, over: (line) => { console.log(`     [${sinceS()} s] ${line}`); process.exit(3); } });
const config = readJson('config/showcase.json');
const showcaseMs = Date.parse(config.showcase.moment);

let pages = 0;
guard.step('the browser opens', OPEN_LIMIT_SECONDS);
await withApp(async ({ browser, origin }) => {
  const read = async (query) => {
    pages += 1;
    const name = `page ${pages} (${query || 'no recorded day'})`;
    guard.step(`${name} opens`, OPEN_LIMIT_SECONDS);
    const { page, errors } = await openCapture(browser, origin, formatFor(config, 'desktop'), query);
    guard.step(`${name}: draw 1, frame ${FRAME}, and its values on hand`);
    await page.evaluate((n) => window.drawn.frame(n), FRAME);
    await dataOnHand(page);
    guard.step(`${name}: draw 2, frame ${FRAME}, and its reading`);
    await page.evaluate((n) => window.drawn.frame(n), FRAME);
    const got = await page.evaluate(async ([id, frames]) => ({
      info: window.drawn.info(),
      hash: await window.drawn.pixelHash(),
      served: id === null ? null : await fetch(`data/recorded/${id}/manifest.json`).then((answer) => answer.ok && (answer.headers.get('content-type') ?? '').includes('json'), () => false),
      bars: typeof window.drawn.barsOfFrame === 'function' ? frames.map((n) => window.drawn.barsOfFrame(n)) : null,
    }), [/recorded=([^&]+)/.exec(query)?.[1] ?? null, BARS_FRAMES]);
    // The bars `frame(n)` itself stands at, read after the rest so the frame judged above is FRAME.
    got.stood = [];
    for (const n of BARS_FRAMES) {
      guard.step(`${name}: draw ${3 + got.stood.length}, frame ${n}`);
      got.stood.push(await page.evaluate(async (frame) => { await window.drawn.frame(frame); return window.drawn.info().motionTime; }, n));
    }
    guard.step(`${name} closes`, OPEN_LIMIT_SECONDS);
    await page.context().close();
    return { ...got, errors };
  };
  // Row 579: a page whose recorded day does not play does not open; what it said is kept in place of its reading.
  const tried = (query) => read(query).catch((error) => ({ refusal: String(error?.message ?? error) }));
  const said = (got, id) => typeof got.refusal === 'string' && got.refusal.includes(`recorded=${id} did not play in this build`) && got.refusal.includes('the day shown is not the recorded one');
  const servedByBuild = await fetch(`${origin}/data/recorded/${WITH_FOLDER}/manifest.json`).then((answer) => answer.ok && (answer.headers.get('content-type') ?? '').includes('json'), () => false);
  const plain = await read('');
  lap(`no recorded day: world time ${plain.info.worldTime}`);
  const refused = await tried(`recorded=${NO_FOLDER}`);
  lap(`recorded=${NO_FOLDER} (no folder): ${refused.refusal === undefined ? `it opened, world time ${refused.info.worldTime}` : `refused, ${refused.refusal.slice(0, 200)}`}`);
  const held = await tried(`recorded=${WITH_FOLDER}`);
  lap(`recorded=${WITH_FOLDER} (a folder; served by this build: ${servedByBuild}): ${held.refusal === undefined ? `it opened, world time ${held.info.worldTime}` : `refused, ${held.refusal.slice(0, 200)}`}`);
  check(Date.parse(plain.info.worldTime) === showcaseMs, 'with no recorded day the clock stands at the showcase moment');
  check(said(refused, NO_FOLDER), 'a day with no folder: the page does not open, and says the day did not play in this build (row 579)');
  check(refused.info === undefined && refused.hash === undefined, 'a day with no folder: no frame of another day is read under the id');
  if (servedByBuild) check(held.refusal === undefined && held.served === true && Date.parse(held.info.worldTime) !== showcaseMs && held.info.worldTime.startsWith('2026-12-05T06:39'), `a day the build serves: the clock stands at its manifest's instant (${held.info?.worldTime})`);
  else check(said(held, WITH_FOLDER) && held.info === undefined, 'a day the repo holds and this build does not serve (no data/recorded/ in it): refused like any other, with the same line');
  check(plain.bars !== null && plain.bars.every((bars, i) => bars === plain.stood[i]) && new Set(plain.bars).size === BARS_FRAMES.length, `barsOfFrame(n) is the motion time frame(n) stands at, for frames ${BARS_FRAMES.join(', ')} (${plain.bars?.join(', ')})`);
  check([plain, refused, held].every((got) => got.refusal !== undefined || got.errors.length === 0), 'no page error on a page that opened');
  guard.step('the browser closes', OPEN_LIMIT_SECONDS);
});
guard.end();
console.log(`motion-recorded: ${checks} check lines, ${failures.length} failed, in ${sinceS()} s; ${guard.line()}`);
console.log(failures.length ? `FAILED ${failures.length}` : 'PASSED');
process.exit(failures.length ? 1 : 0);
