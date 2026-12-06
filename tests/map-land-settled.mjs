// The Map's land and the frame (the lead's order of Dec 6, 2026, 9:44 AM MT): the land's files are read the first time a frame
// holds the slab, so a frame could depend on when they came. It must not. The page's `frame(n)` and `setAddress` wait for what the
// world's drawers asked for and draw again (`World.settled` of src/world/index.ts, `settledDraw` of src/capture/drawn.ts), so a Map
// frame drawn on a fresh page, its files not yet read, holds the bytes of the same frame drawn after they are in.
//
// What is drawn, on the three sizes:
//   - a page opened on Now (the land not asked for): the Map's address, film frame `FRAME`, then Now, then the Map's address and
//     the film frame again. The two draws of the address hold the same bytes, and the two of the frame;
//   - a second page opened on the Map whose first call is the film frame: the same bytes as the first page's.
//   - a third page opened on Now whose first call is a MOVE to the Map, read `MOVE_AT_BEATS` beats into it (`setMove`; the lead's
//     ruling of Dec 6, 2026, 11:40 AM MT, item 4): the land is read and drawn within that call, and the same call made again,
//     the files in, holds the same bytes. So no frame of a move to the Map draws a bare sea.
// And on Desktop, a page whose land files do not come (every request under `land/` is refused): the Map's address still answers,
// the drawer says why it draws nothing (`failed`), and a second draw holds the first's bytes.
//
// Run alone:  node tests/map-land-settled.mjs --build     (without --build it reads dist/ as it stands, or WEATHER_DIST)
// Ten pages. Limit 10 minutes; the time is printed by line. Exit 0: every line holds; 1: one does not.
// `--short`: the smallest size alone and no refused read, for the default `npm run test` through tests/map-land-settled.test.ts.
// To stay under 20 s (the lead's order of Dec 6, 2026, 12:40 PM MT) the short pass differs from the whole in three named ways,
// every line of the size kept: the page is drawn at `SHORT_SCALE` device pixels to a CSS pixel; its three pages are open at once
// (neither has the other's files: each page is its own browser context); and between the two draws of the Map's address stands
// the film frame alone, without the walk to Now and back. MEASURED Dec 6, 2026, 12:51 PM MT, alone on a builder's machine:
// 65 s before, of which Now's draw 12.5 s; 16 s after, the build's check included.
// The whole runs under `npm run test -- --full`, or alone as above.
import { spawnSync } from 'node:child_process';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { ROOT, readJson } from '../tools/lib/facts.mjs';

if (process.argv.includes('--build')) {
  const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}
const SHORT = process.argv.includes('--short');
/** The size the short pass draws: the fewest pixels. */
const SHORT_SIZE = 'iphone';
/** The short pass's device pixels to a CSS pixel: the same page and layout as the phone's, a 36th of its pixels (the phone's own is 3). The whole pass draws each size at its own. */
const SHORT_SCALE = 0.5;

const LIMIT_MINUTES = 10;
/** The film frame drawn: the Map's judged still on Desktop. */
const FRAME = 120;
/** The bar the addresses are drawn at: the screen at rest. */
const BAR_READ = 25;
const SIZES = SHORT ? [SHORT_SIZE] : ['desktop', 'ipad', 'iphone'];
const PART = 'map-slab';
/** The size the refused read is tried on. */
const REFUSED_ON = 'desktop';
const LAND_FILES = '**/land/**';
/** The move read: from Now to the Map, begun at bar `MOVE_FROM_BARS`, read `MOVE_AT_BEATS` beats in (inside the move, the Map already in the frame). */
const MOVE_FROM_BARS = 25;
const MOVE_AT_BEATS = 3;
const BEATS_PER_BAR = 4;

const config = readJson('config/showcase.json');
const began = Date.now();
const since = () => `${((Date.now() - began) / 1000).toFixed(1)} s`;
const limit = setTimeout(() => { console.log(`OVER THE LIMIT of ${LIMIT_MINUTES} minutes`); process.exit(3); }, LIMIT_MINUTES * 60 * 1000);

const atAddress = async ([address, bars]) => { await window.drawn.setAddress(address, null, bars); return window.drawn.pixelHash(); };
const atFrame = async (n) => { await window.drawn.frame(n); return window.drawn.pixelHash(); };
const atMove = async ([move, bars]) => { await window.drawn.setMove(move, null, bars); return window.drawn.pixelHash(); };
const landOf = (part) => window.drawn.info().world.parts[part] ?? null;
const short = (hash) => String(hash).slice(0, 8);

let failed = 0;
const say = (holds, words) => { if (!holds) failed += 1; console.log(`${holds ? 'ok  ' : 'FAIL'} ${words} (${since()})`); };

await withApp(async ({ browser, origin }) => {
  for (const size of SIZES) {
    const format = SHORT ? { ...formatFor(config, size), scale: SHORT_SCALE } : formatFor(config, size);
    const map = `/map?size=${size}`;
    // A page opened on Now: the land is not asked for.
    const onNow = async () => {
      const first = await openCapture(browser, origin, format);
      const before = await first.page.evaluate(landOf, PART);
      const fresh = await first.page.evaluate(atAddress, [map, BAR_READ]);
      const land = await first.page.evaluate(landOf, PART);
      const frameFresh = await first.page.evaluate(atFrame, FRAME);
      if (!SHORT) await first.page.evaluate(atAddress, [`/now?size=${size}`, BAR_READ]);
      const after = await first.page.evaluate(atAddress, [map, BAR_READ]);
      const frameAfter = await first.page.evaluate(atFrame, FRAME);
      const errors = first.errors.length;
      await first.close();
      return { before, fresh, land, frameFresh, after, frameAfter, errors };
    };
    // A page opened on the Map: its first call is the film frame.
    const onMap = async () => {
      const second = await openCapture(browser, origin, format, '', 'map');
      const frameFirst = await second.page.evaluate(atFrame, FRAME);
      const landSecond = await second.page.evaluate(landOf, PART);
      await second.close();
      return { frameFirst, landSecond };
    };
    // A page opened on Now: its first call is a move to the Map, read inside the move.
    const onMove = async () => {
      const third = await openCapture(browser, origin, format);
      const move = { from: `/now?size=${size}`, to: map, startedAtBars: MOVE_FROM_BARS };
      const moveBars = MOVE_FROM_BARS + MOVE_AT_BEATS / BEATS_PER_BAR;
      const moveFresh = await third.page.evaluate(atMove, [move, moveBars]);
      const landMove = await third.page.evaluate(landOf, PART);
      const moving = await third.page.evaluate(() => window.drawn.info().move);
      const moveAfter = await third.page.evaluate(atMove, [move, moveBars]);
      const moveErrors = third.errors.length;
      await third.close();
      return { moveFresh, landMove, moving, moveAfter, moveErrors };
    };
    const firstPage = SHORT ? onNow() : await onNow();
    const secondPage = SHORT ? onMap() : await onMap();
    const thirdPage = SHORT ? onMove() : await onMove();
    const { before, fresh, land, frameFresh, after, frameAfter, errors } = await firstPage;
    const { frameFirst, landSecond } = await secondPage;
    const { moveFresh, landMove, moving, moveAfter, moveErrors } = await thirdPage;
    say(before === null || before.asked === false, `${size}: before the Map is drawn the land is not asked for (${JSON.stringify(before)})`);
    say(land !== null && land.read === true && land.failed === null && land.triangles > 0 && land.draws > 0, `${size}: the first call that holds the slab answers with the land drawn (${JSON.stringify(land)})`);
    say(fresh === after, `${size}: the Map's address on a fresh page ${short(fresh)}, and after its files are in ${short(after)}`);
    say(frameFresh === frameAfter, `${size}: film frame ${FRAME} on that page ${short(frameFresh)}, and again ${short(frameAfter)}`);
    say(errors === 0, `${size}: no error on the page (${errors})`);
    say(frameFirst === frameFresh && landSecond !== null && landSecond.triangles > 0, `${size}: film frame ${FRAME} as a fresh page's first call ${short(frameFirst)}, the other page's ${short(frameFresh)}`);
    say(landMove !== null && landMove.read === true && landMove.failed === null && landMove.triangles > 0 && landMove.draws > 0, `${size}: a move to the Map as a fresh page's first call answers with the land drawn (${JSON.stringify(landMove)})`);
    say(moving !== null && moving.share > 0 && moving.share < 1, `${size}: the instant read is inside the move, ${MOVE_AT_BEATS} beats in (${JSON.stringify(moving)})`);
    say(moveFresh === moveAfter && moveErrors === 0, `${size}: that instant of the move ${short(moveFresh)}, and again with the files in ${short(moveAfter)}; errors ${moveErrors}`);
  }
  if (SHORT) return;
  // The files do not come: the address still answers, the drawer says why, and the picture is one picture.
  const format = formatFor(config, REFUSED_ON);
  const refused = await openCapture(browser, origin, format);
  await refused.page.route(LAND_FILES, (route) => route.abort());
  const map = `/map?size=${REFUSED_ON}`;
  const one = await refused.page.evaluate(atAddress, [map, BAR_READ]);
  const land = await refused.page.evaluate(landOf, PART);
  const two = await refused.page.evaluate(atAddress, [map, BAR_READ]);
  await refused.close();
  say(land !== null && typeof land.failed === 'string' && land.triangles === 0, `${REFUSED_ON}, the land's files refused: the drawer draws nothing and says why (${JSON.stringify(land)})`);
  say(one === two, `${REFUSED_ON}, the land's files refused: the Map's address ${short(one)}, and again ${short(two)}`);
});

clearTimeout(limit);
console.log(`${failed === 0 ? 'PASS' : `FAIL: ${failed} line${failed === 1 ? '' : 's'}`}, ${since()}`);
process.exit(failed === 0 ? 0 : 1);
