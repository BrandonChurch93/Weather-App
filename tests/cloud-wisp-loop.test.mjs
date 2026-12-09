// THE PILLARS' WISP CLOSES ITS LOOP ON THE BUILT PAGE (kit/spec/MOTION.md 7.4: "Each wisp climbs its pillar once per
// loop", "Wisps and bubbles close every loop"; the lead's ruling of Dec 8, 2026, 7:10 AM MT: raw 0 against raw last by
// hash, pinned). On the built app, in a capture, on the raw view, which has no grain (two different frame numbers are
// compared): This week at frame 0 and at the loop's last frame, one loop on, are the same pixels, by hash.
// The test proves that it sees: the wisp is drawn in both (one card a pillar in the sea's mirror and one after the
// glass, by the pipeline's own count), and the loop's middle is another picture.
// It builds the app first (dist/), so the page is this tree's own, unless `npm run test` built it once for the whole
// plain half and said so (tools/lib/test-build.mjs); under the heavy lock like every run of `npm run test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openCapture, withApp } from '../tools/lib/browser.mjs';
import { buildForTest } from '../tools/lib/test-build.mjs';
import { ROOT, readJson } from '../tools/lib/facts.mjs';

const SIZE = { width: 704, height: 396, pixelRatio: 1 };
const PILLARS = 7, PASSES = 2;
// The loop (laws M4 and M5; src/world/shared/motion.ts, MOTION.loopBars and MOTION.beatsPerBar): two bars of four beats.
const LOOP_BEATS = 2 * 4;

test('This week on the raw view: the loop\'s last frame is the first frame\'s picture, by hash, with the wisp drawn in both', { timeout: 600000 }, async () => {
  buildForTest();
  const config = readJson('config/showcase.json');
  const loop = LOOP_BEATS * config.motion.liveBeatSeconds * config.film.fps;
  const format = { name: `${SIZE.width}x${SIZE.height}`, query: '', viewport: { width: SIZE.width, height: SIZE.height }, scale: SIZE.pixelRatio };
  await withApp(async ({ browser, origin }) => {
    const app = await openCapture(browser, origin, format, 'ui=0&diag=raw', 'week');
    const draw = (n) => app.page.evaluate(async (frame) => {
      await window.drawn.frame(frame);
      const info = window.drawn.info(), world = info.world ?? info;
      return { hash: await window.drawn.pixelHash(), wisp: world.pipeline?.byPart?.['pillar-wisp'] ?? null };
    }, n);
    const first = await draw(0), middle = await draw(loop / 2), last = await draw(loop);
    await app.close();
    assert.deepEqual(app.errors, [], 'the page\'s errors');
    assert.equal(Number.isInteger(loop) && loop > 0, true, `the loop's frames, ${loop}`);
    for (const [name, one] of [['first', first], ['middle', middle], ['last', last]]) assert.equal(one.wisp?.calls, PILLARS * PASSES, `the wisp's draws in the ${name} frame, or the test sees nothing`);
    assert.notEqual(middle.hash, first.hash, 'the loop\'s middle is another picture, or the test sees nothing');
    assert.equal(last.hash, first.hash, `frame ${loop} on the raw view is not frame 0's picture`);
  });
});
