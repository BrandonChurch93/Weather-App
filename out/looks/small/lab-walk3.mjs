// Lab tool (the lead's order A, Dec 10, 1:31 AM MT): the tools' second walk case's step 9 drawn IN A WALK (steps -3 to 9 in order on one page),
// opened as the tools' leg opens it (tools/lib/walk-case.mjs, LEG). node /tmp/s110/walk3.mjs [from step]   (cwd the repo; WEATHER_DIST the built page)
import { join } from 'node:path';
import { createHash } from 'node:crypto';
const { openCapture, withApp } = await import(join(process.cwd(), 'tools/lib/browser.mjs'));
const first = Number(process.argv[2] ?? -3);
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, { name: 'leg', query: 'size=ipad', viewport: { width: 1194, height: 852 }, scale: 1 }, 'kind=rain&ui=0', 'now');
  for (let step = first; step <= 9; step += 1) {
    const hash = await app.page.evaluate(async ({ bars }) => { await window.drawn.setMove({ from: '/now?size=ipad&kind=rain&ui=0', to: '/now?size=iphone&kind=rain&ui=0', startedAtBars: 33 }, null, bars); return window.drawn.pixelHash(); }, { bars: 33 + step / 48 });
    const shot = step === 9 ? createHash('sha256').update(await app.page.screenshot({ type: 'png' })).digest('hex').slice(0, 12) : '';
    console.log(`step ${step}: pixels ${String(hash).slice(0, 12)}${shot ? ` picture ${shot}` : ''}`);
  }
});
