// node tests/motion-touch-live.mjs
// Hover, pressed and scroll on the built app in capture (MOTION 9.6, 9.7), at a small size so that it is quick:
// the object under a point, a hovered plate's rise on the frame half a beat later and its rest after release,
// the frame behind the panels shifted by 30% of a scroll and still under reduced motion.
// The limit is 8 minutes; the time is printed by step.
import { openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { GATE_OFF, ownHostHeld, ownHostOnly } from './motion-steps.mjs';

const LIMIT_MS = 8 * 60 * 1000;
const WIDE = 704;
const HIGH = 396;
const format = { name: `${WIDE}x${HIGH}`, query: '', viewport: { width: WIDE, height: HIGH }, scale: 1 };
const failures = [];
const began = process.hrtime.bigint();
const sinceS = () => (Number(process.hrtime.bigint() - began) / 1e9).toFixed(1);
const check = (ok, text) => { if (!ok) failures.push(text); console.log(`${ok ? 'ok  ' : 'FAIL'} ${text} [${sinceS()} s]`); };
const limit = setTimeout(() => { console.log(`NOT DONE: over the limit of ${LIMIT_MS / 60000} minutes`); process.exit(3); }, LIMIT_MS);

await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, format);
  const ADDRESS = '/now?kind=rainbow';
  const BEAT = 0.25;
  /** Draws the address at a bar and gives the canvas back as bytes, rows from the top. */
  const draw = (bars, address = ADDRESS) => app.page.evaluate(async ([a, t]) => {
    await window.drawn.setAddress(a, null, t);
    const gl = document.querySelector('canvas').getContext('webgl2');
    const [w, h] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    const out = new Uint8Array(w * h * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, out);
    const rows = [];
    for (let y = h - 1; y >= 0; y -= 1) rows.push(Array.from(out.subarray(y * w * 4, (y + 1) * w * 4)));
    return { w, h, rows, info: window.drawn.info() };
  }, [address, bars]);
  /** Where two pictures differ: the count of pixels and the box that holds them. */
  const differ = (a, b) => {
    let count = 0;
    const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    for (let y = 0; y < a.h; y += 1) for (let x = 0; x < a.w; x += 1) {
      const i = x * 4;
      if (a.rows[y][i] !== b.rows[y][i] || a.rows[y][i + 1] !== b.rows[y][i + 1] || a.rows[y][i + 2] !== b.rows[y][i + 2]) {
        count += 1;
        box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x); box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y);
      }
    }
    return { count, box };
  };
  /** The share of the pixels of `shifted` that are the pixels of `rest` moved down by `px` rows (rows that left the frame are not counted). */
  const shiftedShare = (rest, shifted, px) => {
    let same = 0;
    let all = 0;
    for (let y = Math.max(0, px); y < Math.min(rest.h, rest.h + px); y += 1) for (let x = 0; x < rest.w; x += 1) {
      const i = x * 4;
      all += 1;
      if (Math.abs(rest.rows[y - px][i] - shifted.rows[y][i]) <= 2 && Math.abs(rest.rows[y - px][i + 1] - shifted.rows[y][i + 1]) <= 2 && Math.abs(rest.rows[y - px][i + 2] - shifted.rows[y][i + 2]) <= 2) same += 1;
    }
    return same / all;
  };

  // The object under a point.
  const rest2 = await draw(2);
  const seen = await app.page.evaluate(([w, h]) => {
    const found = {};
    for (let y = 2; y < h; y += 4) for (let x = 2; x < w; x += 4) {
      const id = window.drawn.touch.under(x, y);
      if (id !== null) { const one = found[id] ?? (found[id] = { n: 0, x: 0, y: 0 }); one.n += 1; one.x += x; one.y += y; }
    }
    for (const one of Object.values(found)) { one.x = Math.round(one.x / one.n); one.y = Math.round(one.y / one.n); }
    return found;
  }, [WIDE, HIGH]);
  console.log(`under a point, on a grid of 4 px: ${Object.entries(seen).map(([id, one]) => `${id} (${one.n} at ${one.x}, ${one.y})`).join('; ')}`);
  const plates = Object.keys(seen).filter((id) => /^now\.plate\.\d+$/.test(id));
  check(plates.length === 7 && 'now.sculpture' in seen, `the pointer finds the seven plates and the sculpture (${plates.length} plates)`);
  check(await app.page.evaluate(() => window.drawn.touch.under(3, 3)) === null, 'and nothing in the corner of the sky');

  // Hover: half a beat later the plate has risen; only the plate's own neighbourhood of the frame has changed.
  const PLATE = 'now.plate.3';
  const at = seen[PLATE];
  const restHalf = await draw(2 + BEAT / 2);
  await app.page.evaluate(([id]) => window.drawn.touch.hover(id, 2), [PLATE]);
  const hovered = await draw(2 + BEAT / 2);
  const read = await app.page.evaluate(([id]) => window.drawn.touch.read(id), [PLATE]);
  check(read && Math.abs(read.rise - 0.03) < 1e-9 && Math.abs(read.rimBrightness - 1.15) < 1e-9, `half a beat after the hover is set the plate stands risen 3% with its rim 15% brighter (${read ? `${read.rise.toFixed(4)}, ${read.rimBrightness.toFixed(4)}` : 'at rest'})`);
  const change = differ(restHalf, hovered);
  console.log(`hover on ${PLATE} at (${at.x}, ${at.y}): ${change.count} pixels differ from the rest picture of that bar, in columns ${change.box.x0} to ${change.box.x1}, rows ${change.box.y0} to ${change.box.y1}`);
  check(change.count > 0, 'the rise is on the frame: the picture is not the rest picture of that bar');
  const again = await draw(2 + BEAT / 2);
  check(differ(hovered, again).count === 0, 'the hovered frame drawn again is the same pixels');
  // Pressed, then lifted and left: at rest one beat later.
  await app.page.evaluate(([id, x, y]) => window.drawn.touch.press(id, x, y, 3), [PLATE, at.x, at.y]);
  const pressed = await draw(3);
  const pressedRead = await app.page.evaluate(([id]) => window.drawn.touch.read(id), [PLATE]);
  check(pressedRead && Math.abs(pressedRead.rise - 0.01) < 1e-9 && pressedRead.ringOfLight === 0, `pressed: on that very frame it has sunk 2% from its hover and the ring of light starts (${pressedRead ? `${pressedRead.rise.toFixed(4)}, ring ${pressedRead.ringOfLight}` : 'at rest'})`);
  await app.page.evaluate(() => { window.drawn.touch.release(3.25); window.drawn.touch.hover(null, 3.25); });
  const rest4 = await (async () => { const one = await draw(3.25 + BEAT); return one; })();
  const after = await app.page.evaluate(([id]) => window.drawn.touch.read(id), [PLATE]);
  check(after === null, 'one beat after the finger lifts and the pointer leaves the plate is at rest');
  // The rest picture of that bar, from a page that was never touched in this way: the same address at the same bar after the touch has ended.
  const hoveredOnce = differ(pressed, rest4).count;
  check(hoveredOnce > 0, 'and the pressed frame was another picture than the rest');

  // Scroll: the frame behind the panels (MOTION 9.7). Three things hold, each with its own line (the lead's ruling,
  // Dec 5, 2026, 11:57 PM MT): the scene alone is shifted as one rigid whole, 30 px is the shift and no other, and
  // the tab pill and the search button stand still. The interface is drawn in the canvas, so the scene is measured
  // on the canvas alone (`ui=0`) and the interface on the picture that holds it.
  /** The same address with no interface drawn: the canvas alone. */
  const ALONE = `${ADDRESS}&ui=0`;
  /**
   * The rows of the scrolled picture the shift is told apart on: rows 66 to 299, under the interface's own rows (the
   * tab pill and the search button stand in the rows over them) and over the frame's foot, where the scene has
   * things that move with the scroll. The rows outside them are near flat, so they fit one pixel off nearly as well
   * as at 30 px and blunt the line; the line prints the fit on every counted row beside them, so both can be read.
   */
  const TOLD_ROWS = [66, 300];
  /** The share of a box of two pictures that is the same, within 2 of 255. */
  const sameShare = (a, b, box) => {
    let same = 0;
    let all = 0;
    for (let y = box.y0; y < box.y1; y += 1) for (let x = box.x0; x < box.x1; x += 1) {
      const i = x * 4;
      all += 1;
      if (Math.abs(a.rows[y][i] - b.rows[y][i]) <= 2 && Math.abs(a.rows[y][i + 1] - b.rows[y][i + 1]) <= 2 && Math.abs(a.rows[y][i + 2] - b.rows[y][i + 2]) <= 2) same += 1;
    }
    return all === 0 ? 0 : same / all;
  };
  /** The share of the told rows of `shifted` that are the rows of `rest` that many px lower. */
  const toldShare = (rest, shifted, px) => {
    const lower = { w: rest.w, h: rest.h, rows: shifted.rows.map((_, y) => rest.rows[Math.min(rest.h - 1, y + px)]) };
    return sameShare(lower, shifted, { x0: 0, x1: rest.w, y0: TOLD_ROWS[0], y1: TOLD_ROWS[1] });
  };
  /** The rects the canvas is handed for the interface, as text, and the search button's box in whole pixels. */
  const handed = () => app.page.evaluate(() => {
    const face = window.drawn.interfacePanels();
    const rects = [...(face.panels ?? []), ...(face.icons ?? [])].map((one) => `${one.id} ${one.rect.x},${one.rect.y},${one.rect.width},${one.rect.height}`);
    const button = (face.panels ?? []).find((one) => one.id === 'search-button');
    return { rects, button: button ? { x0: Math.floor(button.rect.x), x1: Math.ceil(button.rect.x + button.rect.width), y0: Math.floor(button.rect.y), y1: Math.ceil(button.rect.y + button.rect.height) } : null };
  });
  const restS = await draw(5);
  const handedRest = await handed();
  const restAlone = await draw(5, ALONE);
  await app.page.evaluate(() => window.drawn.scroll.drag(-100, -300, 0));
  const scrolledAlone = await draw(5, ALONE);
  const stateAlone = await app.page.evaluate(() => window.drawn.scroll.read());
  const scrolled = await draw(5);
  const handedScrolled = await handed();
  const state = await app.page.evaluate(() => window.drawn.scroll.read());
  check(state.panel === -100 && state.scene === -30 && stateAlone.panel === -100 && stateAlone.scene === -30, `a scroll of 100 px: the panels at ${state.panel}, the frame behind shifted by ${state.scene} (the canvas alone: ${stateAlone.panel}, ${stateAlone.scene})`);
  const moved = differ(restS, scrolled);
  const share = shiftedShare(restS, scrolled, -30);
  const shareStill = shiftedShare(restS, scrolled, 0);
  const shareAlone = shiftedShare(restAlone, scrolledAlone, -30);
  console.log(`scroll: ${moved.count} of ${WIDE * HIGH} pixels differ from the rest picture; with the interface ${(share * 100).toFixed(1)}% of the frame is the rest picture moved up by 30 px (within 2 of 255) and ${(shareStill * 100).toFixed(1)}% is the rest picture unmoved; the canvas alone: ${(shareAlone * 100).toFixed(1)}% moved up by 30 px, ${differ(restAlone, scrolledAlone).count} pixels differ`);
  check(moved.count > 0, 'the scrolled frame is another picture than the rest');
  check(shareAlone > 0.9, `the scene alone is shifted as one rigid whole: over 90% of the canvas alone is the rest picture 30 px up (${(shareAlone * 100).toFixed(1)}%)`);
  const told = [29, 30, 31].map((px) => toldShare(restAlone, scrolledAlone, px) * 100);
  const whole = [29, 30, 31].map((px) => shiftedShare(restAlone, scrolledAlone, -px) * 100);
  check(told[1] - told[0] > 20 && told[1] - told[2] > 20, `30 px is the shift and no other: on rows ${TOLD_ROWS[0]} to ${TOLD_ROWS[1] - 1} of the canvas alone (under the interface, where the scene moves) the fit at 30 px (${told[1].toFixed(1)}%) is over 20 points above the fit at 29 px (${told[0].toFixed(1)}%) and at 31 px (${told[2].toFixed(1)}%); on every counted row ${whole[1].toFixed(1)}% against ${whole[0].toFixed(1)}% and ${whole[2].toFixed(1)}%`);
  const button = handedRest.button;
  const buttonStill = button ? sameShare(restS, scrolled, button) : 0;
  check(button !== null && buttonStill > 0.9, `the search button stands still: over 90% of its box is the rest picture unmoved (${(buttonStill * 100).toFixed(1)}%${button ? ` of ${(button.x1 - button.x0) * (button.y1 - button.y0)} px` : ', no box handed'})`);
  const rectsUnlike = handedRest.rects.filter((one, i) => one !== handedScrolled.rects[i]);
  check(handedRest.rects.length > 0 && handedRest.rects.length === handedScrolled.rects.length && rectsUnlike.length === 0, `the tab pill and the search button stand still: the ${handedRest.rects.length} handed rects are equal before and after the scroll${rectsUnlike.length > 0 ? `; unlike: ${rectsUnlike[0]}` : ''}`);
  // Reduced motion, by the device's setting, on live pages with the browser's time stepped by hand: twin pages, one scrolled.
  /** Half a beat of the live page's time (`motion.liveBeatSeconds`). */
  const HALF_BEAT_MS = (readJson('config/showcase.json').motion.liveBeatSeconds * 1000) / 2;
  const openLive = async (reduced) => {
    const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const page = await context.newPage();
    await ownHostOnly(page, origin);
    await page.clock.install({ time: new Date('2026-12-04T19:00:00Z') });
    await page.clock.pauseAt(new Date('2026-12-04T19:00:01Z'));
    await page.goto(`${origin}/?${GATE_OFF}#${ADDRESS}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    const step = async (ms) => {
      await page.clock.fastForward(ms);
      return page.evaluate(async () => ({ hash: await window.drawn.pixelHash(), scroll: window.drawn.scroll.read(), bars: window.drawn.info().motionTime, opening: window.drawn.info().opening !== null }));
    };
    return { page, step, close: () => context.close() };
  };
  for (const reduced of [true, false]) {
    const [one, twin] = [await openLive(reduced), await openLive(reduced)];
    let a = null;
    let b = null;
    // Past the opening, the two pages in step.
    for (let i = 0; i < 40 && (a === null || a.opening); i += 1) [a, b] = [await one.step(HALF_BEAT_MS), await twin.step(HALF_BEAT_MS)];
    check(a.hash === b.hash && !a.opening, `${reduced ? 'reduced motion (the device\'s setting)' : 'full motion'}, live: twin pages past the opening show the same pixels at bar ${a.bars} (${a.hash.slice(0, 12)})`);
    await one.page.evaluate(() => window.drawn.scroll.drag(-100, -300, 0));
    [a, b] = [await one.step(HALF_BEAT_MS / 2), await twin.step(HALF_BEAT_MS / 2)];
    if (reduced) {
      check(a.scroll.panel === -100 && a.scroll.scene === 0, `reduced: the panels at ${a.scroll.panel}, the frame behind shifted by ${a.scroll.scene}`);
      check(a.hash === b.hash, `reduced: the scrolled page's frame is the unscrolled twin's, pixel for pixel (${a.hash.slice(0, 12)})`);
    } else {
      check(a.scroll.scene === -30 && a.hash !== b.hash, `full motion: the frame behind is shifted by ${a.scroll.scene} and is another picture than the twin's`);
    }
    await one.close();
    await twin.close();
    console.log(`     [${sinceS()} s]`);
  }
  check(app.errors.length === 0, `no page error (${app.errors.length})`);
  check(app.outside.length === 0, `no call outside (${app.outside.length})`);
});
clearTimeout(limit);
{ const held = ownHostHeld(); check(held.ok, held.text); }
console.log(failures.length === 0 ? `PASS in ${sinceS()} s` : `FAIL (${failures.length}) in ${sinceS()} s`);
process.exit(failures.length === 0 ? 0 : 1);
