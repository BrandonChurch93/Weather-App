// node lab/glass/route-still.mjs out=<file.png> route=search [size=desktop] [frame=600] [diag=<view>] [ui=0] [q=Sea]
// One frame of the built app (dist/) in capture on a screen of its own route: PNG, pixel hash, the draw calls.
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const config = readJson('config/showcase.json');
await withApp(async ({ browser, origin }) => {
  const query = [args.diag ? `diag=${args.diag}` : '', args.ui ? `ui=${args.ui}` : '', args.q ? `q=${args.q}` : ''].filter(Boolean).join('&');
  const app = await openCapture(browser, origin, formatFor(config, args.size ?? 'desktop'), query, args.route ?? '');
  await app.page.evaluate((n) => window.drawn.frame(n), Number(args.frame ?? 600));
  const read = await app.page.evaluate(async () => { const i = window.drawn.info(); return { hash: await window.drawn.pixelHash(), calls: i.world?.last?.calls ?? i.world?.drawCalls ?? null }; });
  if (args.out) await app.page.screenshot({ path: args.out, type: 'png' });
  console.log(args.route ?? '', args.size ?? 'desktop', 'frame', args.frame ?? 600, args.diag ?? '', read.hash.slice(0, 16), JSON.stringify(read), app.errors.join('; '));
  await app.close();
});
