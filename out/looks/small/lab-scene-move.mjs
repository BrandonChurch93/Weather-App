// Lab tool, the lead's cell of Dec 9, 10:45 PM MT: frames of a move between two screens.
// node /tmp/s110/scene.mjs <name> <size> <from path> <to path> <frames...>   (WEATHER_DIST names the built page; cwd the repo; CROP=x,y,w,h in CSS px)
import { join } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
const ROOT = process.cwd();
const { formatFor, openCapture, withApp } = await import(join(ROOT, 'tools/lib/browser.mjs'));
const { readJson } = await import(join(ROOT, 'tools/lib/facts.mjs'));
const [name, size, from, to, ...frames] = process.argv.slice(2);
const out = '/tmp/s110/sc'; mkdirSync(out, { recursive: true });
const config = readJson('config/showcase.json');
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, formatFor(config, size), process.env.QUERY ?? 'kind=partly_cloudy_night', '', '');
  const rows = [];
  for (const f of frames.map(Number)) {
    const bars = f / 240, started = Date.now();
    const read = await app.page.evaluate(async ({ bars, from, to }) => {
      window.drawn.setCues?.([]);
      await window.drawn.setMove({ from, to, startedAtBars: 0 }, null, bars);
      const objects = window.drawn.readout('objects', bars);
      return { hash: await window.drawn.pixelHash(), objects, move: window.drawn.info().move };
    }, { bars, from, to });
    const crop = process.env.CROP ? process.env.CROP.split(',').map(Number) : null;
    await app.page.screenshot({ path: join(out, `${name}-f${f}.png`), type: 'png', ...(crop ? { clip: { x: crop[0], y: crop[1], width: crop[2], height: crop[3] } } : {}) });
    rows.push({ frame: f, bars, ...read });
    console.log(`${name} frame ${f} share ${read.move?.share} pixels ${String(read.hash).slice(0, 12)} in ${((Date.now() - started) / 1000).toFixed(1)} s`);
  }
  writeFileSync(join(out, `${name}.json`), JSON.stringify(rows));
});
