// node lab/glass/frame-time.mjs [kind=thunderstorm] [size=desktop] [from=600] [count=40]
// The time of a drawn frame of the built app (dist/) in capture on this machine's renderer: `count` frames in a row
// from `from`, each finished by a read of one pixel, the first left out as warm-up. Median and worst, ms. A lab
// measure for setting two builds side by side on one machine, not a device's number.
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const config = readJson('config/showcase.json');
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, formatFor(config, args.size ?? 'desktop'), args.kind ? `kind=${args.kind}` : '');
  const read = await app.page.evaluate(async ([from, count]) => {
    const gl = document.querySelector('canvas').getContext('webgl2'), px = new Uint8Array(4), ms = [];
    for (let n = from; n < from + count; n++) {
      const t0 = performance.now();
      await window.drawn.frame(n);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      ms.push(performance.now() - t0);
    }
    const kept = ms.slice(1).sort((a, b) => a - b);
    return { median: kept[Math.floor(kept.length / 2)], worst: kept[kept.length - 1], calls: window.drawn.info().world?.last?.calls };
  }, [Number(args.from ?? 600), Number(args.count ?? 40)]);
  console.log(args.kind ?? 'the address\'s own kind', args.size ?? 'desktop', `median ${read.median.toFixed(1)} ms, worst ${read.worst.toFixed(1)} ms, ${read.calls} draw calls`, app.errors.join('; '));
  await app.close();
});
