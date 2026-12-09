// A world that was lost is an error of the page (the one seat in tools/lib/browser.mjs; the lead's YES of Dec 8, 2026,
// 5:27 PM MT, on four terms: red first; only where the address asks for the world, the interface view let be; the
// whole npm run test once before the push; nothing mended in another seat's test).
//
// What happened that day: twice a page opened in capture, `drawn.frame(n)` came back, `app.errors` stayed empty, and
// the world was not in the picture; `drawn.pixelHash()` gave the sha256 of no bytes. A test that asserts only
// "errors 0" and "the two hashes are equal" passes on two such pages. This proof loses the WebGL context of a real
// page by the driver's own extension (WEBGL_lose_context), the way tools/determinism.mjs --lose-context does, and
// asks what `openCapture` then says:
//   1. a healthy page of Now: bytes in the canvas, errors 0 before and after its close;
//   2. Now, the context lost AFTER a frame: the canvas gives no bytes, and `app.errors` holds the loss BEFORE the
//      close (where the tests read it) and after it, said once;
//   3. Now, the context lost BEFORE the frame is drawn: the same;
//   4. the interface view (`diag=interface`, no world asked), its context lost: errors stay 0, before and after.
//
// Run alone, after a build:  npm run -s build && flock /tmp/heavy.lock node tests/world-lost.mjs
// Four pages at 704x396, about 30 s. Limit 4 minutes. Exit 0: every line ok; 1: a line failed; 3: over the limit.
// Its own count line is the last: "PASSED: n of n" or "n of m FAILED".
import { openCapture, withApp } from '../tools/lib/browser.mjs';
import { NO_BYTES } from '../tools/lib/drawn-whole.mjs';

const LIMIT_MINUTES = 4;
const FORMAT = { name: '704x396', query: '', viewport: { width: 704, height: 396 }, scale: 1 };
const FRAME = 30;
/** What the loss must be called in the page's errors. */
const SAID = /NOT DRAWN: .*WebGL context .*lost/;

const began = Date.now();
const limit = setTimeout(() => { console.log(`OVER THE LIMIT of ${LIMIT_MINUTES} minutes`); process.exit(3); }, LIMIT_MINUTES * 60 * 1000);
let lines = 0;
let failed = 0;
const check = (ok, text) => { lines += 1; if (!ok) failed += 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${text} [${((Date.now() - began) / 1000).toFixed(1)} s]`); };

/** Loses every WebGL context of the page's canvases, as the driver itself would; the count lost. */
const lose = (page) => page.evaluate(() => {
  let lost = 0;
  for (const canvas of document.querySelectorAll('canvas')) {
    let gl = null;
    try { gl = canvas.getContext('webgl2'); } catch { gl = null; }
    const way = gl ? gl.getExtension('WEBGL_lose_context') : null;
    if (way) { way.loseContext(); lost += 1; }
  }
  return lost;
});
/** The page's turn: the loss is told to the canvas in a task of its own, so two turns of the page go by. */
const turn = (page) => page.evaluate(() => new Promise((done) => { setTimeout(() => setTimeout(done, 20), 20); }));
const short = (errors) => (errors.length === 0 ? 'none' : errors.map((error) => String(error).slice(0, 160)).join(' | '));

await withApp(async ({ browser, origin }) => {
  // 1. Healthy.
  {
    const app = await openCapture(browser, origin, FORMAT, '', 'now');
    await app.page.evaluate((frame) => window.drawn.frame(frame), FRAME);
    const hash = await app.page.evaluate(() => window.drawn.pixelHash());
    await turn(app.page);
    const before = app.errors.length;
    await app.close();
    check(hash !== NO_BYTES && before === 0 && app.errors.length === 0, `1. a healthy page of Now: pixels ${hash.slice(0, 16)}, errors ${before} before the close and ${app.errors.length} after (${short(app.errors)})`);
  }
  // 2. Lost after a frame.
  {
    const app = await openCapture(browser, origin, FORMAT, '', 'now');
    await app.page.evaluate((frame) => window.drawn.frame(frame), FRAME);
    const lost = await lose(app.page);
    const hash = await app.page.evaluate(() => window.drawn.pixelHash());
    await turn(app.page);
    const before = [...app.errors];
    await app.close();
    check(lost >= 1 && hash === NO_BYTES, `2. Now, ${lost} context(s) lost after frame ${FRAME}: the canvas gives ${hash === NO_BYTES ? 'no bytes (the hash of nothing)' : `bytes (${hash.slice(0, 16)})`}`);
    check(before.some((error) => SAID.test(String(error))), `2. and the loss is in app.errors BEFORE the close, where the tests read it: ${before.length} error(s) (${short(before)})`);
    check(app.errors.filter((error) => SAID.test(String(error))).length === 1, `2. and after the close it is said once: ${app.errors.length} error(s) (${short(app.errors)})`);
  }
  // 3. Lost before the frame.
  {
    const app = await openCapture(browser, origin, FORMAT, '', 'now');
    const lost = await lose(app.page);
    await turn(app.page);
    const drew = await app.page.evaluate((frame) => Promise.resolve(window.drawn.frame(frame)).then(() => 'came back', (error) => `threw ${String(error).slice(0, 120)}`), FRAME);
    const hash = await app.page.evaluate(() => window.drawn.pixelHash()).catch((error) => `threw ${String(error).slice(0, 120)}`);
    const before = [...app.errors];
    await app.close();
    check(lost >= 1 && before.some((error) => SAID.test(String(error))), `3. Now, ${lost} context(s) lost BEFORE frame ${FRAME} (drawn.frame ${drew}; pixels ${hash === NO_BYTES ? 'no bytes' : String(hash).slice(0, 16)}): the loss is in app.errors before the close: ${before.length} error(s) (${short(before)})`);
  }
  // 4. The interface view is let be.
  {
    const app = await openCapture(browser, origin, FORMAT, 'diag=interface', 'now');
    await app.page.evaluate((frame) => window.drawn.frame(frame), FRAME);
    const world = await app.page.evaluate(() => window.drawn.info().world);
    const lost = await lose(app.page);
    await turn(app.page);
    const before = app.errors.length;
    await app.close();
    check(world.built === false && before === 0 && app.errors.length === 0, `4. the interface view (world.built ${world.built}; ${lost} context(s) lost): let be, errors ${before} before the close and ${app.errors.length} after (${short(app.errors)})`);
  }
});
clearTimeout(limit);
console.log(failed === 0 ? `PASSED: ${lines} of ${lines}` : `${failed} of ${lines} FAILED`);
process.exit(failed === 0 ? 0 : 1);
