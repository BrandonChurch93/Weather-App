// node lab/glass/arrival-strip.mjs out=<folder> [to=thunderstorm] [size=desktop] [bars=3,3.0625,...]
// The sculpture's arrival through a kind change from rainbow (started at bar 3, a beat is a quarter of a bar): a PNG
// of the page at each bar asked, with the arrival the frame hands the sculpture and the frame's pixel hash.
import { mkdirSync } from 'node:fs';
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const config = readJson('config/showcase.json');
const size = args.size ?? 'desktop', to = args.to ?? 'thunderstorm';
const bars = (args.bars ?? '3,3.0625,3.125,3.1875,3.25,3.375').split(',').map(Number);
if (args.out) mkdirSync(args.out, { recursive: true });
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, formatFor(config, size), args.diag ? `diag=${args.diag}` : '');
  const move = { from: `/now?kind=rainbow&size=${size}`, to: `/now?kind=${to}&size=${size}`, startedAtBars: 3 };
  for (const at of bars) {
    const read = await app.page.evaluate(async ([m, t]) => {
      await window.drawn.setMove(m, null, t);
      const info = window.drawn.info();
      return { hash: (await window.drawn.pixelHash()).slice(0, 16), calls: info.world?.last?.calls };
    }, [move, at]);
    if (args.out) await app.page.screenshot({ path: `${args.out}/bar-${at}.png`, type: 'png' });
    console.log(size, 'to', to, 'bars', at, JSON.stringify(read), app.errors.join('; '));
  }
  await app.close();
});
