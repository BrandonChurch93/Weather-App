// node lab/vapour/kinds-strip.mjs out=<folder> [frame=240] [kinds=a,b,...]
// The 25 kinds' Now on Desktop's layout at half its pixels (1408x792), one frame each of the built app in capture: a PNG
// and the frame's pixel hash per kind, for a tree beside another (the kinds whose hashes are equal need no look).
import { mkdirSync, writeFileSync } from 'node:fs';
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const config = readJson('config/showcase.json');
const kinds = args.kinds ? args.kinds.split(',') : (Array.isArray(config.kinds) ? config.kinds.map((k) => k.id ?? k) : Object.keys(config.kinds));
const frame = Number(args.frame ?? 240);
mkdirSync(args.out, { recursive: true });
const hashes = {};
await withApp(async ({ browser, origin }) => {
  for (const kind of kinds) {
    const app = await openCapture(browser, origin, { ...formatFor(config, 'desktop'), scale: 1 }, `kind=${kind}`);
    await app.page.evaluate((n) => window.drawn.frame(n), frame);
    hashes[kind] = (await app.page.evaluate(() => window.drawn.pixelHash())).slice(0, 16);
    await app.page.screenshot({ path: `${args.out}/${kind}.png`, type: 'png' });
    console.log(kind, hashes[kind], app.errors.join('; '));
    await app.close();
  }
});
writeFileSync(`${args.out}/hashes.json`, JSON.stringify(hashes, null, 1));
