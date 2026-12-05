// node lab/glass/mirror-resize.mjs [from WxH] [to WxH] [frame]
// The drawn proof that a size move keeps the picture right: one page is opened in capture at the first size, draws
// the frame, is moved to the second size (the pipeline is kept and its targets are resized in place, the sea's
// mirror with its smaller copies and its depth among them), and draws the frame again; a fresh page at the second
// size draws the same frame. The two pictures must be the same to the pixel, and the first page must still hold the
// pipeline it was made with. Prints one line of JSON. A lab tool: nothing of it is in src.
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';
const [from = '960x600', to = '800x500', frame = '600'] = process.argv.slice(2);
const config = readJson('config/showcase.json');
const [toW, toH] = to.split('x').map(Number);
const out = await withApp(async ({ browser, origin }) => {
  const draw = async (page) => {
    await page.evaluate((n) => window.drawn.frame(n), Number(frame));
    return { hash: await page.evaluate(() => window.drawn.pixelHash()), info: await page.evaluate(() => window.drawn.info()), canvas: await page.evaluate(() => { const c = document.querySelector('canvas'); return [c.width, c.height]; }) };
  };
  const moved = await openCapture(browser, origin, formatFor(config, from));
  const first = await draw(moved.page);
  await moved.page.setViewportSize({ width: toW, height: toH });
  await moved.page.waitForFunction(([w, h]) => window.innerWidth === w && window.innerHeight === h, [toW, toH]);
  const after = await draw(moved.page);
  const errorsMoved = moved.errors.slice(); await moved.close();
  const fresh = await openCapture(browser, origin, formatFor(config, to));
  const alone = await draw(fresh.page);
  const errorsFresh = fresh.errors.slice(); await fresh.close();
  return {
    from, to, frame: Number(frame), same: after.hash === alone.hash, sizesDiffer: first.hash !== after.hash,
    hashes: { first: first.hash, afterMove: after.hash, fresh: alone.hash },
    canvas: { first: first.canvas, afterMove: after.canvas, fresh: alone.canvas },
    made: { first: first.info.made, afterMove: after.info.made, fresh: alone.info.made },
    errors: [...errorsMoved, ...errorsFresh],
  };
});
console.log(JSON.stringify(out));
