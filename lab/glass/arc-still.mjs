// node lab/glass/arc-still.mjs out=<file.png> [kind=thunderstorm] [frame=600] [size=desktop] [diag=<view>] [ui=0]
// One frame of the built app (dist/) in capture on a kind of the Now screen: PNG, pixel hash, the parts in the frame.
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const config = readJson('config/showcase.json');
await withApp(async ({ browser, origin }) => {
  const query = [args.kind ? `kind=${args.kind}` : '', args.diag ? `diag=${args.diag}` : '', args.ui ? `ui=${args.ui}` : ''].filter(Boolean).join('&');
  const app = await openCapture(browser, origin, formatFor(config, args.size ?? 'desktop'), query);
  await app.page.evaluate((n) => window.drawn.frame(n), Number(args.frame ?? 600));
  const read = await app.page.evaluate(async () => { const i = window.drawn.info(); return { hash: await window.drawn.pixelHash(), built: i.world?.last?.builtParts, standIn: i.world?.last?.standInParts, calls: i.world?.last?.calls }; });
  if (args.out) await app.page.screenshot({ path: args.out, type: 'png' });
  console.log(args.kind ?? 'the address\'s own kind', args.size ?? 'desktop', 'frame', args.frame ?? 600, args.diag ?? '', read.hash.slice(0, 16), JSON.stringify(read), app.errors.join('; '));
  await app.close();
});
