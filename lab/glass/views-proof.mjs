// node lab/glass/views-proof.mjs out=<folder>
// The views `raw` and `layer-weather` (and `layer-glass`) on Desktop Now in capture, from the built app (dist/):
// each on a fresh page, PNG saved, pixel hash printed. Also: an unknown word and no word, frame 120, fresh pages.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const out = args.out ?? 'out/work/views-proof';
mkdirSync(out, { recursive: true });
const config = readJson('config/showcase.json');
const CASES = (args.cases ?? 'raw:120,raw:600,none:120,nonsense:120,none:120,layer-weather:120,layer-weather:600,layer-glass:120').split(',').map((one) => one.split(':'));
const record = [];
await withApp(async ({ browser, origin }) => {
  let n = 0;
  for (const [view, frame] of CASES) {
    const app = await openCapture(browser, origin, formatFor(config, 'desktop'), view === 'none' ? '' : `diag=${view}`);
    await app.page.evaluate((f) => window.drawn.frame(f), Number(frame));
    const hash = await app.page.evaluate(() => window.drawn.pixelHash());
    const file = join(out, `${String(n++).padStart(2, '0')}-${view}-${frame}.png`);
    await app.page.screenshot({ path: file, type: 'png' });
    const info = await app.page.evaluate(() => { const i = window.drawn.info(); return { diag: i.format?.diagnostic ?? null, calls: i.world?.drawCalls ?? i.world?.last?.calls ?? null, errors: null }; });
    record.push({ view, frame: Number(frame), hash, file, info, pageErrors: app.errors });
    console.log(view, frame, hash.slice(0, 16), JSON.stringify(info), app.errors.length ? app.errors.join('; ') : '');
    await app.close();
  }
});
writeFileSync(join(out, 'record.json'), JSON.stringify(record, null, 1));
