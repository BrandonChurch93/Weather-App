// The travelling close view on the page (Q47): on Desktop in capture, `diag=closeup&closeup=0` draws the same bytes as the screen's
// own frame, and `closeup=1` the same bytes as `diag=closeup` with no share named; a share between draws another frame than either.
// The staging is held by `tests/closeup-share.test.ts`; this is the proof in pixels.
//
// Run alone, after a build:  npm run -s build && node tests/closeup-share.mjs
// One page, seven addresses, six draws each, and eleven pictures where CLOSEUP_OUT is named. MEASURED Dec 6, 2026: 266 s with the
// pictures. Limit 10 minutes.
// Exit 0: every address holds; 1: one does not. CLOSEUP_OUT names a folder: a picture of each of the eleven shares on the first address.
import { mkdirSync } from 'node:fs';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';

const LIMIT_MINUTES = 10;
/** The bar drawn: the screen at rest. */
const BAR_READ = 25;
const VIEW = 'closeup';
const JPEG_QUALITY = 85;
/** The shares pictured, as `CLOSEUP_PROVED_SHARES` of src/scenes/closeup.settings.ts: eleven, by tenths. */
const TENTHS = 10;
/** A share between the ends, for the frame that is neither. */
const BETWEEN = 0.5;
/** The addresses: the film's kind and one more kind on Now with no interface, Now as the screen, and four screen units. */
const BASES = ['/now?kind=thunderstorm&size=desktop&ui=0', '/now?kind=sunny&size=desktop&ui=0', '/now?size=desktop', '/week?size=desktop', '/map?layer=cloud&size=desktop', '/storm?size=desktop', '/places?size=desktop'];

const config = readJson('config/showcase.json');
const OUT = process.env.CLOSEUP_OUT ?? null;
if (OUT) mkdirSync(OUT, { recursive: true });
const began = Date.now();
const limit = setTimeout(() => { console.log(`OVER THE LIMIT of ${LIMIT_MINUTES} minutes`); process.exit(3); }, LIMIT_MINUTES * 60 * 1000);
// An address names its view or has the page's own (fault 112, `adopted` of src/capture/drawn.ts): the view is in the address alone,
// and the plain address drawn after a close one (`screen again`) is the proof that no view is carried from one address to the next.
const draw = async ([address, bars]) => { await window.drawn.setAddress(address, null, bars); return window.drawn.pixelHash(); };

let failed = 0;
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, formatFor(config, 'desktop'));
  for (const base of BASES) {
    const hash = (words) => app.page.evaluate(draw, [`${base}${words}`, BAR_READ]);
    const screen = await hash('');
    const share0 = await hash(`&diag=${VIEW}&closeup=0`);
    const share1 = await hash(`&diag=${VIEW}&closeup=1`);
    const none = await hash(`&diag=${VIEW}`);
    const between = await hash(`&diag=${VIEW}&closeup=${BETWEEN}`);
    const again = await hash('');
    const holds = screen === share0 && share1 === none && screen === again && between !== screen && between !== none && screen !== none;
    if (!holds) failed += 1;
    console.log(`${holds ? 'ok  ' : 'FAIL'} ${base}: screen ${screen}, share 0 ${share0}, share 1 ${share1}, no share ${none}, share ${BETWEEN} ${between}, screen again ${again}`);
  }
  if (OUT) {
    for (let n = 0; n <= TENTHS; n += 1) {
      await app.page.evaluate(draw, [`${BASES[0]}&diag=${VIEW}&closeup=${n / TENTHS}`, BAR_READ]);
      await app.page.screenshot({ path: `${OUT}/share-${String(n).padStart(2, '0')}.jpg`, type: 'jpeg', quality: JPEG_QUALITY });
    }
  }
  await app.close();
});
clearTimeout(limit);
console.log(failed === 0 ? `PASSED in ${((Date.now() - began) / 1000).toFixed(1)} s` : `${failed} addresses do not hold`);
process.exit(failed === 0 ? 0 : 1);
