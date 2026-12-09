// node lab/vapour/wisp-gate.mjs <out folder> [stills|arrival|turn ...]
// The pillars' wisp's gate pictures on the built page, one browser: This week's stills (Desktop at frames 0, 240 and
// 480, iPad and iPhone at 480, Desktop at 480 under the reduced-motion word, the raw view at 0 and at the loop's last
// frame by hash); a strip of the week's arrival from Now (the move's beats); a strip of a turn of the view (a drag held).
import { mkdirSync } from 'node:fs';
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';

const [out = 'out/work/stills', ...asked] = process.argv.slice(2);
const want = (name) => asked.length === 0 || asked.includes(name);
const config = readJson('config/showcase.json');
mkdirSync(out, { recursive: true });
const shot = async (app, name, said) => {
  const hash = await app.page.evaluate(() => window.drawn.pixelHash());
  await app.page.screenshot({ path: `${out}/${name}.png`, type: 'png' });
  console.log(`${name} ${said} ${hash.slice(0, 16)} errors ${app.errors.length} ${app.errors.join('; ').slice(0, 200)}`);
};
await withApp(async ({ browser, origin }) => {
  if (want('stills')) {
    for (const [name, size, frame, query, reduced] of [['G-d0', 'desktop', 0, 'ui=0', false], ['G-d240', 'desktop', 240, 'ui=0', false], ['G-d480', 'desktop', 480, 'ui=0', false], ['G-ipad480', 'ipad', 480, 'ui=0', false], ['G-iphone480', 'iphone', 480, 'ui=0', false], ['G-reduced480', 'desktop', 480, 'ui=0', true], ['G-raw0', 'desktop', 0, 'ui=0&diag=raw', false], ['G-raw480', 'desktop', 480, 'ui=0&diag=raw', false]]) {
      const app = await openCapture(browser, origin, formatFor(config, size), query, 'week');
      if (reduced) await app.page.evaluate(() => window.drawn.setReducedMotion(true));
      await app.page.evaluate((n) => window.drawn.frame(n), frame);
      await shot(app, name, `${size} week ${frame} ${query}${reduced ? ' reduced' : ''}`);
      await app.close();
    }
  }
  if (want('arrival')) {
    // Now to This week (MOTION 9.4): the pillars rise out of the sea over beats 0 to 4; a beat is a quarter of a bar.
    const app = await openCapture(browser, origin, formatFor(config, 'desktop'), 'ui=0');
    const move = { from: '/now?size=desktop', to: '/week?size=desktop', startedAtBars: 3 };
    for (const beat of [1, 2, 3, 3.5, 4]) {
      const read = await app.page.evaluate(async ([m, t]) => {
        await window.drawn.setMove(m, null, t);
        return window.drawn.readout('objects', t).filter((o) => o.part === 'pillars').map((o) => [o.id.slice(-1), +o.at.position[1].toFixed(3), o.arrival ? [+o.arrival.glass.toFixed(2), +o.arrival.opacity.toFixed(2)] : null]);
      }, [move, 3 + beat / 4]);
      await shot(app, `G-arrive-${beat}`, `desktop now to week beat ${beat} pillars ${JSON.stringify(read)}`);
    }
    await app.close();
  }
  if (want('turn')) {
    // A drag held on the stage (src/app/pointer.ts, `view.drag`): CSS px across and down from the press.
    for (const [name, across, down] of [['G-turn-L', -400, 0], ['G-turn-R', 400, 0], ['G-turn-up', 300, -300], ['G-turn-down', -300, 300]]) {
      const app = await openCapture(browser, origin, formatFor(config, 'desktop'), 'ui=0', 'week');
      await app.page.evaluate((n) => window.drawn.frame(n), 480);
      const rest = await app.page.evaluate(() => window.drawn.pixelHash());
      const view = await app.page.evaluate(async ([x, y]) => { window.drawn.view.drag(x, y, 'mouse'); await window.drawn.frame(480); const i = window.drawn.info(); return JSON.stringify(i.view ?? i.camera ?? null).slice(0, 300); }, [across, down]);
      const hash = await app.page.evaluate(() => window.drawn.pixelHash());
      await shot(app, name, `desktop week 480 drag ${across} ${down} turned ${hash !== rest} view ${view}`);
      await app.close();
    }
  }
});
console.log('GATE_PICTURES_DONE');
