// node lab/glass/made-count.mjs [frames=0,52,239,68,240,52]
// Q39: how many pipelines the world's seam has made after each of the portfolio loop's named frames, on one page
// of the built app (dist/), Desktop, capture. The loop's change of kind (frame 52 hands no sculpture, 239 one whose
// box is mid-move) must leave the count at 1. Prints each frame's count, what the pipeline is made for and the
// pixels' hash; exit 0 when the count is 1 at the end.
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const frames = (args.frames ?? '0,52,239,68,240,52').split(',').map(Number);
const config = readJson('config/showcase.json');
let made = null;
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, formatFor(config, 'desktop'));
  for (const frame of frames) {
    const one = await app.page.evaluate(async (n) => {
      await window.drawn.loopFrame(n);
      const p = window.drawn.info().world.pipeline;
      return { made: p.made, format: p.format, hash: (await window.drawn.pixelHash()).slice(0, 16) };
    }, frame);
    made = one.made;
    console.log(`loop frame ${frame}: made ${one.made}, for ${one.format}, pixels ${one.hash}`);
  }
});
process.exit(made === 1 ? 0 : 1);
