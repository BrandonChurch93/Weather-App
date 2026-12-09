// ONE FRAME, ONE PICTURE, WHATEVER WAS DRAWN BEFORE (the lead's law of 11:22 PM MT, Dec 7, 2026, after the film's
// find in Preview 05: the cloud's vapour drew ringed bands in a close shot recorded after the desk's frames).
// On the built app, in a capture: a frame drawn on a fresh page, then one frame at another size and another pixel
// ratio, then the first frame again at the first size and ratio. The two pictures of the first frame must be the same
// pixels, by hash. The film changes the app's pixel ratio from shot to shot (src/film/main.ts, `showApp`), and the
// final render draws the even frames first and the odd after, so a thing kept from a frame at another ratio shows.
// The kinds: the cloud in the glass (showers, thunderstorm), the free bodies (fog's bank, tornado's).
// The test proves that it sees: the frame between must be drawn at the other pixel ratio, and be another picture.
// It builds the app first (dist/), so the page is this tree's own, unless `npm run test` built it once for the whole
// plain half and said so (tools/lib/test-build.mjs); under the heavy lock like every run of `npm run test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openCapture, withApp } from '../tools/lib/browser.mjs';
import { buildForTest } from '../tools/lib/test-build.mjs';
import { ROOT } from '../tools/lib/facts.mjs';

const KINDS = ['showers', 'thunderstorm', 'fog', 'tornado'];
const SIZE = { width: 704, height: 396, pixelRatio: 1 };
const OTHER = { width: 480, height: 300, pixelRatio: 0.5 };
const FRAME = 120;

test('the cloud\'s vapour keeps nothing of a frame drawn at another size and pixel ratio: the same frame is the same picture, by hash', { timeout: 600000 }, async () => {
  buildForTest();
  const format = { name: `${SIZE.width}x${SIZE.height}`, query: '', viewport: { width: SIZE.width, height: SIZE.height }, scale: SIZE.pixelRatio };
  await withApp(async ({ browser, origin }) => {
    for (const kind of KINDS) {
      const app = await openCapture(browser, origin, format, `kind=${kind}&ui=0`, 'now');
      const draw = (n) => app.page.evaluate(async (frame) => { await window.drawn.frame(frame); return { hash: await window.drawn.pixelHash(), ratio: window.drawn.info().format.pixelRatio }; }, n);
      const size = (to) => app.page.evaluate((format) => window.drawn.setFormat(format), to);
      const fresh = await draw(FRAME);
      await size(OTHER);
      const between = await draw(FRAME);
      await size(SIZE);
      const after = await draw(FRAME);
      await app.close();
      assert.deepEqual(app.errors, [], `${kind}: the page's errors`);
      assert.equal(fresh.ratio, SIZE.pixelRatio, `${kind}: the fresh frame's pixel ratio`);
      assert.equal(between.ratio, OTHER.pixelRatio, `${kind}: the frame between is drawn at the other pixel ratio, or the test sees nothing`);
      assert.notEqual(between.hash, fresh.hash, `${kind}: the frame between is another picture, or the test sees nothing`);
      assert.equal(after.hash, fresh.hash, `${kind}: frame ${FRAME} after a frame at ${OTHER.width}x${OTHER.height} and pixel ratio ${OTHER.pixelRatio} is not the fresh page's picture`);
    }
  });
});
