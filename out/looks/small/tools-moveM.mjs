// Lab draw (the lead's GO of Dec 10, 5:00 AM MT, form M): the tools' own case (capture, size=ipad, window 1408 by 852 at scale 1, rain), Now to This Week from bar 2.05,
// frame n at 2.05 + n / 120; then, on the same page, This Week to Now ("the way back"). A still of each frame, the programs linked, the texts new since the frame before.
// node /tmp/s110/moveM.mjs <label> <nw frames, comma> <wn frames, comma>   (cwd a tree with tools/lib/browser.mjs; WEATHER_DIST the build)
import { join } from 'node:path';
const { openCapture, withApp } = await import(join(process.cwd(), 'tools/lib/browser.mjs'));
const [label, nw = '', wn = ''] = process.argv.slice(2), started = Date.now();
const list = (text) => text.split(',').filter(Boolean).map(Number);
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, { name: 'moveM', query: 'size=ipad', viewport: { width: 1408, height: 852 }, scale: 1 }, 'kind=rain', 'now');
  const read = () => app.page.evaluate(() => ({ programs: window.__links?.programs ?? -1, texts: (window.__links?.texts ?? []).map((one) => one.name + '~' + String(one.key).length) }));
  let was = await read(); console.log(`${label} ready: programs ${was.programs}`);
  for (const [way, from, to, frames] of [['nw', 'now', 'week', list(nw)], ['wn', 'week', 'now', list(wn)]]) for (const frame of frames) {
    const hash = await app.page.evaluate(async ({ from, to, bars }) => { window.drawn.setCues?.([]); await window.drawn.setMove({ from: `/${from}?kind=rain&size=ipad`, to: `/${to}?kind=rain&size=ipad`, startedAtBars: 2.05 }, null, bars); return window.drawn.pixelHash(); }, { from, to, bars: 2.05 + frame / 120 });
    await app.page.screenshot({ path: `/tmp/s112/${label}-${way}-f${String(frame).padStart(3, '0')}.png`, type: 'png' });
    const now = await read();
    console.log(`${label} ${way} frame ${frame}: ${String(hash).slice(0, 10)} programs ${now.programs} (+${now.programs - was.programs}) ${((Date.now() - started) / 1000).toFixed(0)} s errors ${app.errors.length}`);
    was = now;
  }
  if (app.errors.length) console.log('ERRORS', app.errors.slice(0, 3).join(' | ').slice(0, 500));
});
console.log('done');
