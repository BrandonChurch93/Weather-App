// node tests/motion-stall.mjs
// Where a page run's time goes, step by step (the lead's 3:22 item 1): each call of the
// runtime timed from outside, with the page's frame callbacks, its finish and read-back calls
// and a lost graphics context counted from inside. Prints each step as it ends.
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { steps } from './motion-steps.mjs';

const config = readJson('config/showcase.json');
const format = formatFor(config, process.argv[2] ?? 'desktop');
/** The limit of this script in minutes (tests/motion-steps.mjs); each step prints its time. */
const LIMIT_MINUTES = 8;
steps(LIMIT_MINUTES);
const began = Date.now();
const say = (text) => console.log(`${((Date.now() - began) / 1000).toFixed(1).padStart(7)} s  ${text}`);

await withApp(async ({ browser, origin }) => {
  say('opening the page');
  const app = await openCapture(browser, origin, format);
  say('the page is ready');
  await app.page.evaluate(() => {
    const seen = { asked: 0, called: 0, finishMs: 0, readMs: 0, finishes: 0, reads: 0, lost: 0, restored: 0, hidden: document.visibilityState };
    window.__seen = seen;
    const ask = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => { seen.asked += 1; return ask((time) => { seen.called += 1; callback(time); }); };
    const proto = WebGL2RenderingContext.prototype;
    const finish = proto.finish;
    proto.finish = function patched() { const at = performance.now(); finish.call(this); seen.finishMs += performance.now() - at; seen.finishes += 1; };
    const read = proto.readPixels;
    proto.readPixels = function patched(...all) { const at = performance.now(); read.apply(this, all); seen.readMs += performance.now() - at; seen.reads += 1; };
    const canvas = document.querySelector('canvas');
    canvas.addEventListener('webglcontextlost', () => { seen.lost += 1; });
    canvas.addEventListener('webglcontextrestored', () => { seen.restored += 1; });
  });
  const step = async (name, work, arg) => {
    const before = await app.page.evaluate(() => ({ ...window.__seen }));
    const at = Date.now();
    let ended = 'ended';
    try {
      await Promise.race([app.page.evaluate(work, arg), new Promise((_, no) => setTimeout(() => no(new Error('no end in 60 s')), 60000))]);
    } catch (error) { ended = String(error.message).split('\n')[0]; }
    const ms = Date.now() - at;
    const after = await Promise.race([app.page.evaluate(() => ({ ...window.__seen, visible: document.visibilityState })), new Promise((yes) => setTimeout(() => yes(null), 5000))]);
    if (!after) { say(`${name}: ${ended} after ${ms} ms; the page no longer answers`); return false; }
    say(`${name}: ${ended} in ${ms} ms; frame callbacks asked ${after.asked - before.asked}, called ${after.called - before.called}; finish ${after.finishes - before.finishes} calls ${(after.finishMs - before.finishMs).toFixed(0)} ms; read-back ${after.reads - before.reads} calls ${(after.readMs - before.readMs).toFixed(0)} ms; context lost ${after.lost}, restored ${after.restored}; page ${after.visible}`);
    return ended === 'ended';
  };
  const address = (a, t) => step(`setAddress ${a} at ${t}`, async ([x, y]) => { await window.drawn.setAddress(x, null, y); }, [a, t]);
  const move = (m, t, name) => step(`setMove ${name} at ${t}`, async ([x, y]) => { await window.drawn.setMove(x, null, y); }, [m, t]);
  for (const t of [3, 3.25, 3.5]) await address('/now?kind=rainbow', t);
  const kinds = { from: '/now?kind=rainbow', to: '/now?kind=thunderstorm', startedAtBars: 3 };
  for (const t of [3, 3.5, 4]) await move(kinds, t, 'rainbow to thunderstorm');
  await step('pixelHash', async () => { await window.drawn.pixelHash(); });
  const sizes = { from: '/now?size=iphone', to: '/now?size=ipad', startedAtBars: 15, lengthBeats: 2 };
  for (const t of [15, 15.25, 15.5]) if (!(await move(sizes, t, 'iphone to ipad'))) break;
  const across = { from: '/now?size=1260x792', to: '/now?size=1340x792', startedAtBars: 17, lengthBeats: 2 };
  for (let i = 0; i <= 8; i += 1) if (!(await move(across, 17 + (i / 8) * 0.5, '1260 to 1340'))) break;
  for (const t of [3, 3.25]) await address('/now?kind=rainbow&size=desktop', t);
  for (const beats of [0, 2.5, 3]) await address(`/now?kind=rainbow&opening=${beats}`, 5);
  say(`page errors: ${app.errors.join('; ') || 'none'}`);
  await app.close();
});
say('closed');
