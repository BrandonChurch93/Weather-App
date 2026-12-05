// node lab/glass/size-move.mjs [from] [to] [frames] : a walk from one size to another inside one layout, a new size each
// frame, drawn by the built app in capture.
// Says how many pipelines the world made through the move (1: kept, its targets resized in place), what a frame of
// the move costs, and whether the move's last frame is, to the pixel, the arrived size drawn alone on a fresh page
// (a pipeline made for that size from nothing). Run `npm run build` first.
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';

const [from = '1340x792', to = '1408x792', count = '8'] = process.argv.slice(2);
const config = readJson('config/showcase.json');
const START_BARS = 15, LENGTH_BEATS = 2, BEATS_PER_BAR = 4;
const endBars = START_BARS + LENGTH_BEATS / BEATS_PER_BAR;
const pipelineOf = (info) => info.world?.pipeline ?? info.pipeline ?? info.world ?? {};

await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, formatFor(config, from), '');
  // The sizes of the move, one a frame, each handed as an address of its own at one motion time: the world sees a
  // new width and height each frame, as it does inside a move that carries the size of the instant.
  const [fw, fh] = from.split('x').map(Number), [tw, th] = to.split('x').map(Number);
  const seen = [];
  for (let i = 0; i <= Number(count); i += 1) {
    const share = i / Number(count);
    const size = `${Math.round(fw + (tw - fw) * share)}x${Math.round(fh + (th - fh) * share)}`;
    const began = process.hrtime.bigint();
    const one = await app.page.evaluate(async ([a, t]) => {
      await window.drawn.setAddress(a, null, t);
      const hash = await window.drawn.pixelHash();
      const info = window.drawn.info();
      return { hash, width: info.format.width, height: info.format.height, layout: info.format.layout, info };
    }, [`/now?size=${size}`, endBars]);
    const p = pipelineOf(one.info);
    seen.push({ width: one.width, height: one.height, layout: one.layout, made: p.made ?? null, renderSize: p.renderSize ?? null, ms: Math.round(Number(process.hrtime.bigint() - began) / 1e6), hash: one.hash.slice(0, 16) });
  }
  const errors = app.errors;
  await app.close();
  const fresh = await openCapture(browser, origin, formatFor(config, to), '');
  const alone = await fresh.page.evaluate(async ([a, t]) => { await window.drawn.setAddress(a, null, t); return window.drawn.pixelHash(); }, [`/now?size=${to}`, endBars]);
  await fresh.close();
  const last = seen[seen.length - 1];
  console.log(JSON.stringify({ from, to, frames: seen, madeAtEnd: last.made, lastIsArrivedAlone: alone.slice(0, 16) === last.hash, aloneHash: alone.slice(0, 16), errors }, null, 1));
});
