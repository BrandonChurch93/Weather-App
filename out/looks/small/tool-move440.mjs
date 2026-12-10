// Row 440, the measuring turn (the lead's ruling of Dec 10, 11:42 AM MT): tree 37's own build, Desktop, Now to This Week on ONE leave, the interface on, the fixture's own kind
// and hour (no kind, no time in the query), frame n at bar 2.05 + n / 120. A still of each frame; a line a frame as it is drawn. No knob, no build.
// node /tmp/s110/move440.mjs <label> <frames, comma>   (cwd a tree with tools/lib/browser.mjs; WEATHER_DIST the build; OUT the folder)
import { join } from 'node:path';
const { formatFor, openCapture, withApp } = await import(join(process.cwd(), 'tools/lib/browser.mjs'));
const { readJson } = await import(join(process.cwd(), 'tools/lib/facts.mjs'));
const [label, frames = ''] = process.argv.slice(2), started = Date.now(), out = process.env.OUT ?? '/tmp/s110/m440', more = process.env.MORE ?? '';
const sec = () => ((Date.now() - started) / 1000).toFixed(0);
await withApp(async ({ browser, origin }) => {
  const format = formatFor(readJson('config/showcase.json'), 'desktop');
  const app = await openCapture(browser, origin, format, more.replace(/^&/, ''), 'now');
  const read = () => app.page.evaluate(() => ({ programs: window.__links?.programs ?? -1, world: Object.keys(window.drawn.info?.().world ?? {}).join(',').slice(0, 300) }));
  if (process.env.SET) await app.page.evaluate((k) => { globalThis.__lab440 = k; }, JSON.parse(process.env.SET));
  const way = process.env.WAY === 'wn' ? ['week', 'now', 'wn'] : ['now', 'week', 'nw'];
  let was = await read(); console.log(`${label} desktop ready in ${sec()} s: programs ${was.programs}; the readout's names: ${was.world}`);
  if (process.env.REST) { const hash = await app.page.evaluate(() => window.drawn.pixelHash()); await app.page.screenshot({ path: `${out}/${label}-rest.png`, type: 'png' }); console.log(`${label} rest: ${hash} at ${sec()} s`); }
  const q = `?size=desktop${more}`;
  for (const frame of frames.split(',').filter(Boolean).map(Number)) {
    await app.page.evaluate(async ({ from, to, bars }) => { window.drawn.setCues?.([]); await window.drawn.setMove({ from, to, startedAtBars: 2.05 }, null, bars); }, { from: `/${way[0]}${q}`, to: `/${way[1]}${q}`, bars: 2.05 + frame / 120 });
    await app.page.screenshot({ path: `${out}/${label}-${way[2]}-f${String(frame).padStart(3, '0')}.png`, type: 'png' });
    const now = await read();
    console.log(`${label} ${way[2]} frame ${frame}: programs ${now.programs} (+${now.programs - was.programs}) at ${sec()} s errors ${app.errors.length}`);
    was = now;
  }
  if (app.errors.length) console.log('ERRORS', app.errors.slice(0, 3).join(' | ').slice(0, 500));
});
console.log('done');
