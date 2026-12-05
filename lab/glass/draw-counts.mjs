// node lab/glass/draw-counts.mjs [size=desktop] [frame=600] [runs=5]
// The renderer's own counts for one frame of the built app in capture (dist/): draw calls, triangles and programs as
// the pipeline's info() gives them, and the frame's cost by the method of tools/budget.mjs (the frame and one pixel
// read back; the median of the runs after one warm-up frame). The tool's own stopwatch, in the page.
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const size = args.size ?? 'desktop', frame = Number(args.frame ?? 600), runs = Number(args.runs ?? 5);
const config = readJson('config/showcase.json');
const out = await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, formatFor(config, size));
  await app.page.evaluate((n) => window.drawn.frame(n), frame);
  const seconds = [];
  for (let i = 0; i < runs; i += 1) {
    seconds.push(await app.page.evaluate(async (n) => {
      const start = performance.now();
      await window.drawn.frame(n);
      const gl = document.querySelector('canvas')?.getContext('webgl2');
      if (gl) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      return (performance.now() - start) / 1000;
    }, frame));
  }
  const info = await app.page.evaluate(() => window.drawn.info());
  await app.page.close();
  return { info, seconds };
});
const world = out.info?.world ?? out.info, pipe = world?.pipeline ?? out.info?.pipeline;
const sorted = [...out.seconds].sort((a, b) => a - b);
console.log(JSON.stringify({ size, frame, drawCalls: pipe?.drawCalls ?? world?.last?.calls, triangles: pipe?.triangles ?? world?.last?.triangles, programs: pipe?.programs, secondsMedian: sorted[Math.floor(sorted.length / 2)], seconds: out.seconds.map((s) => Number(s.toFixed(3))) }));
