// npm run budget [-- --sizes desktop,ipad,iphone,3840x2160 --runs 5]
// Seconds per frame of the built app in capture, at each size and at
// 3840x2160: the median of 5 frames after one warm-up frame, each size on a
// fresh page. Two numbers each: the frame alone (window.drawn.frame(n) and
// one pixel read back, so the drawing itself is waited for; before Dec 5, 2026
// this number did not wait and read about 0.05 s), and the frame with its
// PNG, as a recorder pays for it. Written to out/work/budget.json.
import { join } from 'node:path';
import { formatFor, openCapture, withApp, LAUNCH_FLAGS } from './lib/browser.mjs';
import { mustBeWhole } from './lib/build-mark.mjs';
import { machine, readJson } from './lib/facts.mjs';
import { WORK, arg, recordOf, writeJson } from './lib/record.mjs';

const config = readJson('config/showcase.json');
const sizes = arg('sizes', 'desktop,ipad,iphone,3840x2160').split(',');
const runs = Number(arg('runs', '5'));
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

const result = await withApp(async ({ browser, origin, executablePath, version }) => {
  const out = { runs, sizes: {}, browser: { executablePath, version, flags: LAUNCH_FLAGS }, machine: machine() };
  for (const size of sizes) {
    const app = await openCapture(browser, origin, formatFor(config, size));
    await app.page.evaluate(() => window.drawn.frame(0));
    const frameSeconds = [];
    const withPngSeconds = [];
    for (let i = 0; i < runs; i += 1) {
      const n = 60 + i * 17;
      // The tool's own stopwatch, in the page. The app itself reads no clock in capture.
      frameSeconds.push(await app.page.evaluate(async (frame) => {
        const start = performance.now();
        await window.drawn.frame(frame);
        // The promise ends when the frame's commands are sent, not when they are drawn. One pixel read
        // back makes the page wait for the drawing itself, so this is a frame's true cost.
        const gl = document.querySelector('canvas')?.getContext('webgl2');
        if (gl) gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        return (performance.now() - start) / 1000;
      }, n));
      const start = process.hrtime.bigint();
      await app.page.evaluate((frame) => window.drawn.frame(frame), n + 1);
      await app.page.screenshot({ type: 'png' });
      withPngSeconds.push(Number(process.hrtime.bigint() - start) / 1e9);
    }
    const info = await app.page.evaluate(() => window.drawn.info());
    // The mark of the build the page was served (tools/lib/build-mark.mjs): the run ends by one that is not whole.
    const build = mustBeWhole(await app.mark(info));
    await app.close();
    const fps = config.film.fps;
    out.sizes[size] = {
      pixels: `${info.format.pixelWidth}x${info.format.pixelHeight}`,
      secondsPerFrame: median(frameSeconds),
      secondsPerFrameWithPng: median(withPngSeconds),
      all: { frameSeconds, withPngSeconds },
      // What one minute of film at film.fps would take to record at this size, in hours.
      hoursPerFilmMinute: (median(withPngSeconds) * fps * 60) / 3600,
      world: info.world,
      record: recordOf(info, { build }),
    };
    console.log(`${size} ${out.sizes[size].pixels}: ${median(frameSeconds).toFixed(3)} s a frame, ${median(withPngSeconds).toFixed(3)} s with its PNG (median of ${runs}); a minute of film at ${fps} fps: ${out.sizes[size].hoursPerFilmMinute.toFixed(2)} h`);
  }
  return out;
});
writeJson(join(WORK, 'budget.json'), result);
console.log(`written: ${join(WORK, 'budget.json')}`);
