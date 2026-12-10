// Lab draw (the lead's GO of Dec 10, 5:49 AM MT, form N): a move drawn frame by frame. Default the tools' own case (capture, size=ipad, window 1408 by 852 at scale 1, rain),
// Now to This Week from bar 2.05, frame n at 2.05 + n / 120; then, on the same page, the way back. env SIZE (ipad | iphone | desktop: the config's own format for the last two),
// KIND (rain), SET_P (JSON array: an object { cover, edge }: form P by quarters of the last eighth, index 0 to 4), OUT. A still of each frame, its hash, the programs linked.
// node /tmp/s110/moveP.mjs <label> <nw frames, comma> <wn frames, comma>   (cwd a tree with tools/lib/browser.mjs; WEATHER_DIST the build)
import { join } from 'node:path';
const { formatFor, openCapture, withApp } = await import(join(process.cwd(), 'tools/lib/browser.mjs'));
const { readJson } = await import(join(process.cwd(), 'tools/lib/facts.mjs'));
const [label, nw = '', wn = ''] = process.argv.slice(2), started = Date.now(), size = process.env.SIZE ?? 'ipad', kind = process.env.KIND ?? 'rain';
const list = (text) => text.split(',').filter(Boolean).map(Number);
await withApp(async ({ browser, origin }) => {
  const format = size === 'ipad' ? { name: 'moveP', query: 'size=ipad', viewport: { width: 1408, height: 852 }, scale: 1 } : formatFor(readJson('config/showcase.json'), size);
  const app = await openCapture(browser, origin, format, `kind=${kind}`, 'now');
  const read = () => app.page.evaluate(() => ({ programs: window.__links?.programs ?? -1 }));
  if (process.env.SET_P) await app.page.evaluate((k) => { globalThis.__labP = k; }, JSON.parse(process.env.SET_P));
  let was = await read(); console.log(`${label} ${size} ready: programs ${was.programs} viewport ${JSON.stringify(app.page.viewport?.() ?? app.page.viewportSize?.() ?? null)}`);
  const q = `?kind=${kind}&size=${size}`;
  for (const [way, from, to, frames] of [['nw', 'now', 'week', list(nw)], ['wn', 'week', 'now', list(wn)]]) for (const frame of frames) {
    const hash = await app.page.evaluate(async ({ from, to, bars }) => { window.drawn.setCues?.([]); await window.drawn.setMove({ from, to, startedAtBars: 2.05 }, null, bars); return window.drawn.pixelHash(); }, { from: `/${from}${q}`, to: `/${to}${q}`, bars: 2.05 + frame / 120 });
    await app.page.screenshot({ path: `${process.env.OUT ?? '/tmp/s115'}/${label}-${way}-f${String(frame).padStart(3, '0')}.png`, type: 'png' });
    const now = await read();
    console.log(`${label} ${way} frame ${frame}: ${String(hash).slice(0, 10)} programs ${now.programs} (+${now.programs - was.programs}) ${((Date.now() - started) / 1000).toFixed(0)} s errors ${app.errors.length}`);
    was = now;
  }
  if (app.errors.length) console.log('ERRORS', app.errors.slice(0, 3).join(' | ').slice(0, 500));
});
console.log('done');
