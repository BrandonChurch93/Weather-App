// A PAGE THAT CAME THROUGH A SIZE MOVE DRAWS THE SEA OF A FRESH PAGE (kit/FAULTS.md row 595; the lead's ruling D1184,
// Dec 13, 2026: "A page that came through a size move must draw the same as a fresh page from the frame the move ends").
// The sea's part of it that STAYED: eleven of the sea's numbers that are a layout's own (src/world/pipeline.ts, the
// block after `byLayout`) were written only while the frame carried a reflow. The frame after the move's end carries
// none, so the last frame drawn inside the move left its mix of the two layouts in them, and the page drew another sea
// than a fresh page for as long as it lived: 112,722 px of a 959x539 picture differed 4 s after the end, the largest by 17 of 255.
// On the built app, in a capture, kind rain: one page starts on the iPhone's size and is drawn once inside the move to
// Desktop, well short of its end, then once at rest after it. Another page starts on Desktop's size and is drawn at
// that same time alone. The two pictures at rest must be the same pixels, by hash.
// The test proves that it sees: the frame inside the move must be in the move, on the layout arrived at and short of
// its end, and the frame after it must be at rest on both pages.
// What it does not pin: the first second after the move's end, where the fall and its splashes on the sea still differ
// by the births of the move (the rain's side of the same ruling).
// It builds the app first (dist/), so the page is this tree's own, unless `npm run test` built it once for the whole
// plain half and said so (tools/lib/test-build.mjs); under the heavy lock like every run of `npm run test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { buildForTest } from '../tools/lib/test-build.mjs';
import { readJson } from '../tools/lib/facts.mjs';

const KIND = 'rain';
const FROM = 'iphone', TO = 'desktop';
const SCALE = 0.5; // of the layout's CSS size: the numbers left behind are the sea's, not a size of the picture
const START_BARS = 3, LENGTH_BEATS = 2;
const INSIDE_S = 340 / 60, REST_S = 10; // seconds from the move's start: inside it, and at rest after it

test('the sea of a page that came through a size move is the sea of a fresh page, by hash', { timeout: 600000 }, async () => {
  buildForTest();
  const config = readJson('config/showcase.json');
  const barS = config.motion.liveBeatSeconds * 4;
  await withApp(async ({ browser, origin }) => {
    const page = async (from, seconds) => {
      const app = await openCapture(browser, origin, { ...formatFor(config, from), scale: SCALE }, '', '');
      const move = { from: `/now?kind=${KIND}&size=${from}`, to: `/now?kind=${KIND}&size=${TO}`, startedAtBars: START_BARS, lengthBeats: LENGTH_BEATS };
      const drawn = [];
      for (const s of seconds) {
        drawn.push(await app.page.evaluate(async ([m, t]) => {
          await window.drawn.setMove(m, null, t);
          const info = window.drawn.info();
          return { hash: await window.drawn.pixelHash(), layout: info.format.layout, share: info.move ? info.move.share : null };
        }, [move, START_BARS + s / barS]));
      }
      assert.deepEqual(app.errors.map((error) => String(error?.message ?? error)), [], 'the page raised no error');
      await app.close();
      return drawn;
    };
    const [inside, through] = await page(FROM, [INSIDE_S, REST_S]);
    const [fresh] = await page(TO, [REST_S]);
    assert.equal(inside.layout, TO, 'the frame inside the move is drawn on the layout arrived at');
    assert.ok(inside.share !== null && inside.share > 0.5 && inside.share < 0.97, `the frame inside the move is in it and short of its end (share ${inside.share})`);
    assert.equal(through.share, null, 'the page that came through the move is at rest');
    assert.equal(fresh.share, null, 'the fresh page is at rest');
    assert.equal(through.layout, fresh.layout);
    assert.equal(through.hash, fresh.hash, 'the picture at rest after a size move is the fresh page\'s, to the pixel');
  });
});
