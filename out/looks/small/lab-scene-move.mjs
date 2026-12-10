// Lab tool, the lead's cell of Dec 9, 10:45 PM MT: frames of a move between two screens.
// node /tmp/s110/scene.mjs <name> <size> <from path> <to path> <frames...>   (WEATHER_DIST names the built page; cwd the repo; CROP=x,y,w,h in CSS px)
import { join } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
const ROOT = process.cwd();
const { formatFor, openCapture, withApp } = await import(join(ROOT, 'tools/lib/browser.mjs'));
const { readJson } = await import(join(ROOT, 'tools/lib/facts.mjs'));
const [name, size, from, to, ...frames] = process.argv.slice(2);
const out = process.env.OUT ?? '/tmp/s110/sc'; mkdirSync(out, { recursive: true });
const config = readJson('config/showcase.json');
await withApp(async ({ browser, origin }) => {
  // STAGE=<beats>: the stage's own road (its mail of Dec 9, 10:54 PM MT): viewport 1408 x 852 at scale 1, kind=rain, the move started at <beats> / 4 bars, a frame number is the stage's MOVE frame (share = frame / 120).
  const stage = process.env.STAGE ? Number(process.env.STAGE) / 4 : null;
  const app = stage === null ? await openCapture(browser, origin, formatFor(config, size), process.env.QUERY ?? 'kind=partly_cloudy_night', '', '') : await openCapture(browser, origin, { name: 'walk', query: 'size=' + size, viewport: { width: 1408, height: 852 }, scale: Number(process.env.SCALE ?? 1) }, 'kind=rain' + (process.env.LB ? '&lb=' + encodeURIComponent(process.env.LB) : '') /* LB: lab knobs, a lab build alone reads them */, 'now');
  const rows = [];
  for (const f of frames.map(Number)) {
    const bars = stage === null ? f / 240 : stage + f / 120, started = Date.now();
    const read = await app.page.evaluate(async ({ bars, from, to, at }) => {
      window.drawn.setCues?.([]);
      await window.drawn.setMove({ from, to, startedAtBars: at }, null, bars);
      const objects = window.drawn.readout('objects', bars);
      return { hash: await window.drawn.pixelHash(), objects, move: window.drawn.info().move, links: globalThis.__links?.programs ?? -1, born: globalThis.__labBorn ?? 0, names: (globalThis.__links?.texts ?? []).map((one) => one.name) };
    }, { bars, from, to, at: stage ?? 0 });
    const crop = process.env.CROP ? process.env.CROP.split(',').map(Number) : null;
    await app.page.screenshot({ path: join(out, `${name}-f${f}.png`), type: 'png', ...(crop ? { clip: { x: crop[0], y: crop[1], width: crop[2], height: crop[3] } } : {}) });
    if (process.env.NAMES) { const before = rows.length ? rows[rows.length - 1].names.length : 0; console.log(`names frame ${f}: ${read.names.length} texts` + (rows.length ? `, new: ${read.names.slice(before).join(' | ') || 'none'}` : '')); }
    rows.push({ frame: f, bars, ...read });
    console.log(`${name} frame ${f} share ${read.move?.share} pixels ${String(read.hash).slice(0, 12)} programs ${read.links}${read.born ? ` LAB-ASSERT drops before born ${read.born}` : ''} in ${((Date.now() - started) / 1000).toFixed(1)} s`);
  }
  writeFileSync(join(out, `${name}.json`), JSON.stringify(rows));
});
