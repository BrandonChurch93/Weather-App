// An address names its view or has the page's own (fault 112; `adopted` of src/capture/drawn.ts): the view an address names with
// `diag` is that address's alone, and the plain address drawn after it on the same page is the screen again. Found on the film's
// Preview 04, where This Week drawn after a close shot kept the close view and showed five bars for seven days.
//
// The proof, on the three sizes: the judged still of `week` (config `units[].stills`), drawn as the judged list says, then on the
// same page the same route under each view of `VIEWS`, then the plain address again: its bytes are the judged still's.
// Then, on Desktop, a close view and a plain address on one used page, twice (This Week and Now), each against a fresh page.
// Not an empty proof: each view named draws other bytes than the screen on at least one size, and `closeup` does on Desktop.
//
// Run alone, after a build:  npm run -s build && node tests/address-view.mjs
// Six pages: three of eight draws, two of one and one of four. MEASURED Dec 6, 2026: see the sheet's section 33. Limit 8 minutes.
// Exit 0: every size holds; 1: one does not.
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';

const LIMIT_MINUTES = 8;
const UNIT = 'week';
const SIZES = ['desktop', 'ipad', 'iphone'];
/** The views named in an address between two plain ones: the close view (the film's close shots) and the stand-ins' flagged view. */
const VIEWS = ['closeup', 'standins'];
/** The size the close view is another frame on (SCREENS: the close view is Desktop's). */
const CLOSE_ON = 'desktop';
/** A close view as the film's recording draws one, and the two plain addresses drawn after it; the bar they are read at, the screen at rest. */
const CLOSE_VIEW = '/now?kind=thunderstorm&size=desktop&ui=0&diag=closeup';
const AFTER_CLOSE = ['/week?size=desktop', '/now?size=desktop'];
const BAR_READ = 25;

const config = readJson('config/showcase.json');
const unitOf = (node) => {
  if (Array.isArray(node)) { for (const one of node) { const found = unitOf(one); if (found) return found; } return null; }
  if (node === null || typeof node !== 'object') return null;
  if (node.id === UNIT && Array.isArray(node.stills)) return node;
  for (const key of Object.keys(node)) { const found = unitOf(node[key]); if (found) return found; }
  return null;
};
const unit = unitOf(config);
const began = Date.now();
const limit = setTimeout(() => { console.log(`OVER THE LIMIT of ${LIMIT_MINUTES} minutes`); process.exit(3); }, LIMIT_MINUTES * 60 * 1000);
const draw = async ([address, bars]) => { await window.drawn.setAddress(address, null, bars); return window.drawn.pixelHash(); };

let failed = 0;
const differs = Object.fromEntries(VIEWS.map((view) => [view, []]));
await withApp(async ({ browser, origin }) => {
  for (const size of SIZES) {
    const still = unit.stills.find((one) => one.id === size);
    const app = await openCapture(browser, origin, formatFor(config, still.size), still.query ?? '', still.route ?? '');
    for (const step of still.before ?? []) await app.page.evaluate(([call, args]) => window.drawn[call](...args), [step.call, step.args]);
    const judged = await app.page.evaluate(async (n) => { await window.drawn.frame(n); return { hash: await window.drawn.pixelHash(), bars: window.drawn.info().motionTime }; }, still.frame);
    const plain = `/${still.route}?size=${size}`;
    const hash = (words) => app.page.evaluate(draw, [`${plain}${words}`, judged.bars]);
    const first = await hash('');
    const told = [];
    let holds = first === judged.hash;
    for (const view of VIEWS) {
      const under = await hash(`&diag=${view}`);
      const after = await hash('');
      if (under !== judged.hash) differs[view].push(size);
      holds = holds && after === judged.hash;
      told.push(`under ${view} ${under.slice(0, 8)}, plain after it ${after.slice(0, 8)}`);
    }
    const again = await app.page.evaluate(async (n) => { await window.drawn.frame(n); return window.drawn.pixelHash(); }, still.frame);
    holds = holds && again === judged.hash && app.errors.length === 0;
    if (!holds) failed += 1;
    console.log(`${holds ? 'ok  ' : 'FAIL'} ${UNIT} ${size}: judged still ${judged.hash.slice(0, 8)} (frame ${still.frame}, ${judged.bars} bars), the plain address ${first.slice(0, 8)}, ${told.join(', ')}, frame ${still.frame} again ${again.slice(0, 8)}, page errors ${app.errors.length}`);
    await app.close();
  }
  // The film's measure (the lead's order of Dec 6, 2026, 6:51 AM MT): the recording page draws close views before its first shot, and
  // every plain Desktop frame after them kept the close view. So: on one used page a close view and then a plain address, twice
  // (This Week, then Desktop Now), each byte for byte the same address on a page of its own that never drew a close view.
  const format = formatFor(config, CLOSE_ON);
  const fresh = [];
  for (const address of AFTER_CLOSE) {
    const app = await openCapture(browser, origin, format);
    fresh.push(await app.page.evaluate(draw, [address, BAR_READ]));
    await app.close();
  }
  const used = await openCapture(browser, origin, format);
  for (const [i, address] of AFTER_CLOSE.entries()) {
    const close = await used.page.evaluate(draw, [CLOSE_VIEW, BAR_READ]);
    const after = await used.page.evaluate(draw, [address, BAR_READ]);
    const holds = after === fresh[i] && close !== after;
    if (!holds) failed += 1;
    console.log(`${holds ? 'ok  ' : 'FAIL'} ${address} after ${CLOSE_VIEW} on a used page ${after.slice(0, 8)}, on a fresh page ${fresh[i].slice(0, 8)}, the close view ${close.slice(0, 8)}`);
  }
  if (used.errors.length > 0) failed += 1;
  await used.close();
});
clearTimeout(limit);
for (const view of VIEWS) {
  const empty = differs[view].length === 0 || (view === 'closeup' && !differs[view].includes(CLOSE_ON));
  if (empty) failed += 1;
  console.log(`${empty ? 'FAIL' : 'ok  '} diag=${view} draws other bytes than the screen on: ${differs[view].join(', ') || 'no size'}`);
}
console.log(failed === 0 ? `PASSED in ${((Date.now() - began) / 1000).toFixed(1)} s` : `${failed} do not hold`);
process.exit(failed === 0 ? 0 : 1);
