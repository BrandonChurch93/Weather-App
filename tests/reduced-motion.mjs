// The frame's reduced-motion word as the world receives it (law M10), on the built app in capture: false by default
// on the three layouts, true in the frame drawn after `window.drawn.setReducedMotion(true)`, false again after
// `(false)`; and the picture of frame 0 with the word false is the same bytes before and after the two calls.
// The picture is the canvas's own (`window.drawn.pixelHash()`, the hash the determinism check takes), not the page's
// screenshot: the interface over the canvas is not the stage's to answer for.
// The world says what it was handed in `window.drawn.info().world.last.reducedMotion`.
// By hand, after `npm run build`:  node tests/reduced-motion.mjs
import assert from 'node:assert/strict';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';

const config = readJson('config/showcase.json');
const FRAME = 0;
const received = (page) => page.evaluate(() => window.drawn.info().world.last?.reducedMotion ?? null);
const draw = async (page) => {
  await page.evaluate((n) => window.drawn.frame(n), FRAME);
  return page.evaluate(() => window.drawn.pixelHash());
};

await withApp(async ({ browser, origin }) => {
  for (const size of ['desktop', 'ipad', 'iphone']) {
    const app = await openCapture(browser, origin, formatFor(config, size), '');
    const before = await draw(app.page);
    assert.equal(await received(app.page), false, `${size}: false by default`);
    await app.page.evaluate(() => window.drawn.setReducedMotion(true));
    await draw(app.page);
    assert.equal(await received(app.page), true, `${size}: true after setReducedMotion(true)`);
    await app.page.evaluate(() => window.drawn.setReducedMotion(false));
    const after = await draw(app.page);
    assert.equal(await received(app.page), false, `${size}: false again after setReducedMotion(false)`);
    assert.equal(after, before, `${size}: frame ${FRAME} with the word false is the same bytes before and after`);
    assert.equal(app.errors.length, 0, `${size}: ${app.errors.join(' | ')}`);
    console.log(`${size}: false, true, false; frame ${FRAME} ${before} both times`);
    await app.close();
  }
});
console.log('reduced-motion: pass');
