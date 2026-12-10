// Lab tool, fault 373: a size move walked frame by frame at pixel ratio 0.5, then the arrived address alone on a fresh page.
// node /tmp/s110/walk.mjs <name> <from size> <to size> <kind> [first last step]   (WEATHER_DIST names the built page; cwd the tree)
import { join } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
const ROOT = process.cwd();
const { formatFor, openCapture, withApp } = await import(join(ROOT, 'tools/lib/browser.mjs'));
const { readJson } = await import(join(ROOT, 'tools/lib/facts.mjs'));
const [name, from, to, kind, first = '954', last = '1086', step = '2'] = process.argv.slice(2);
const out = '/tmp/s110/walk'; mkdirSync(out, { recursive: true });
const config = readJson('config/showcase.json');
const keep = new Set((process.env.KEEP ?? '986,1000,1020,1040,1060,1080,1086').split(',').map(Number));
const big = [from, to].map((s) => formatFor(config, s)).sort((a, b) => b.viewport.width - a.viewport.width)[0];
const view = process.env.VIEW ? { width: Number(process.env.VIEW.split('x')[0]), height: Number(process.env.VIEW.split('x')[1]) } : big.viewport; // VIEW=1194x852: the world's road's viewport
const format = { ...formatFor(config, to), viewport: view, scale: 0.5 };
await withApp(async ({ browser, origin }) => {
  const rows = [];
  if (process.env.ALONE !== '0') {
    const one = await openCapture(browser, origin, format, 'kind=' + kind, '', process.env.INIT ?? null);
    for (const f of [1080, 1086]) {
      const hash = await one.page.evaluate(async ([a, t]) => { await window.drawn.setAddress(a, null, t); return window.drawn.pixelHash(); }, [`/now?size=${to}&kind=${kind}`, f / 240]);
      await one.page.screenshot({ path: join(out, `${name}-alone-f${f}.png`), type: 'png' });
      rows.push({ alone: true, frame: f, hash });
      console.log(`${name} alone f${f} ${String(hash).slice(0, 12)}`);
    }
    await one.close();
  }
  const app = await openCapture(browser, origin, { ...format, query: 'size=' + from }, 'kind=' + kind, '', process.env.INIT ?? null);
  const move = { from: `/now?size=${from}&kind=${kind}`, to: `/now?size=${to}&kind=${kind}`, startedAtBars: 4, lengthBeats: 2 };
  for (let f = Number(first); f <= Number(last); f += Number(step)) {
    const read = await app.page.evaluate(async ([m, t]) => { await window.drawn.setMove(m, null, t); const info = window.drawn.info(); return { hash: await window.drawn.pixelHash(), share: info.move ? info.move.share : null, width: info.format.width, height: info.format.height }; }, [move, f / 240]);
    if (keep.has(f)) await app.page.screenshot({ path: join(out, `${name}-f${f}.png`), type: 'png' });
    rows.push({ frame: f, ...read });
    console.log(`${name} f${f} share ${read.share} ${read.width}x${read.height} ${String(read.hash).slice(0, 12)}`);
  }
  await app.close();
  writeFileSync(join(out, `${name}.json`), JSON.stringify(rows, null, 1));
});
console.log('done');
