// A FRAME WITH NO TYPE READS NO SHADE OF A FRAME BEFORE (fault 329, the lead's order of 9:37 AM MT, Dec 9, 2026, after
// the vapour's find in the film: the Hot close view recorded after the desk's northern lights drew a cut haze band and
// then a sky dark at both sides). The soft shade's amount is a picture the sky draws only in a frame that carries a
// shade WITH blocks (src/world/sky/panorama.ts); a close view of a shaded kind with the interface off carries a depth
// over 0 and no blocks, so it must read no amount at all, never the one a frame before it left behind.
// On the built app, in a capture, as tests/cloud-order.test.mjs does it: a close view drawn on a fresh page, then on
// ONE other page a frame with type in a shaded kind (northern lights on Now, the interface on) and the same close view
// after it. The two pictures of the close view must be the same pixels, by hash.
// The test proves that it sees: the frame before must be another picture than the close view.
// It builds the app first (dist/), so the page is this tree's own, unless `npm run test` built it once for the whole
// plain half and said so (tools/lib/test-build.mjs); under the heavy lock like every run of `npm run test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openCapture, withApp } from '../tools/lib/browser.mjs';
import { buildForTest } from '../tools/lib/test-build.mjs';

const CLOSE_VIEWS = ['hot', 'sunny'];
const BEFORE = '/now?kind=northern_lights';
const SIZE = { width: 1408, height: 792, pixelRatio: 1 };
const BARS = 2;

test('a close view with the interface off reads no shade of a frame with type drawn before it: the same picture as on a fresh page, by hash', { timeout: 600000 }, async () => {
  buildForTest();
  const faults = [];
  const format = { name: `${SIZE.width}x${SIZE.height}`, query: '', viewport: { width: SIZE.width, height: SIZE.height }, scale: SIZE.pixelRatio };
  await withApp(async ({ browser, origin }) => {
    for (const kind of CLOSE_VIEWS) {
      const close = `/now?kind=${kind}&diag=closeup&ui=0`;
      const at = (page, address) => page.evaluate(async ([to, bars]) => { await window.drawn.setAddress(to, null, bars); return window.drawn.pixelHash(); }, [address, BARS]);
      const alone = await openCapture(browser, origin, format, `kind=${kind}&diag=closeup&ui=0`, 'now');
      const fresh = await at(alone.page, close);
      await alone.close();
      const app = await openCapture(browser, origin, format, 'kind=northern_lights', 'now');
      const before = await at(app.page, BEFORE);
      const after = await at(app.page, close);
      await app.close();
      assert.deepEqual([...alone.errors, ...app.errors], [], `${kind}: the pages' errors`);
      assert.notEqual(before, fresh, `${kind}: the frame before is another picture, or the test sees nothing`);
      if (after !== fresh) faults.push(`${kind}: the close view after a frame with type (${BEFORE}) is ${after.slice(0, 12)}, the fresh page's picture ${fresh.slice(0, 12)}`);
    }
  });
  assert.deepEqual(faults, []);
});
