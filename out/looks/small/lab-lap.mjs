// Lab tool (the lead's word of Dec 10, 1:48 AM MT, owed on fault 373's mend): what the hour ring's draws keep on the card at each rest over laps of sizes
// (iPhone to iPad to Desktop and back to iPhone, Now in rain), and whether a second lap adds any. One page; each leg stepped by STEP/48 bar until its share is 1.
// node /tmp/s110/lap.mjs [laps]   (cwd a tree with tools/lib/browser.mjs; WEATHER_DIST the built page). Reads info().world.pipeline.madeByPart and .held: [programs, geometries, textures].
import { join } from 'node:path';
const { openCapture, withApp } = await import(join(process.cwd(), 'tools/lib/browser.mjs'));
const laps = Number(process.argv[2] ?? 2), STEP = Number(process.env.STEP ?? 8), started = Date.now(), budget = Number(process.env.BUDGET ?? 150) * 1000;
const sizes = ['iphone', 'ipad', 'desktop', 'iphone'], url = (size) => `/now?size=${size}&kind=rain&ui=0`;
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, { name: 'lap', query: 'size=iphone', viewport: { width: 1408, height: 852 }, scale: 1 }, 'kind=rain&ui=0', 'now');
  const read = () => app.page.evaluate(async () => { const p = window.drawn.info().world.pipeline; return { ring: p.madeByPart['hour-ring'] ?? null, boxes: p.madeByPart['icon-boxes'] ?? null, held: p.held, cores: (globalThis.__labShops ?? []).map((keys) => keys()).filter((keys) => keys.some((key) => key.startsWith('core|'))).map((keys) => `${keys.filter((key) => key.startsWith('core|')).length} cores of ${keys.length} kept`), hash: String(await window.drawn.pixelHash()).slice(0, 12) }; });
  console.log('ready', JSON.stringify(await read()));
  let at = 33;
  for (let lap = 1; lap <= laps; lap += 1) for (let leg = 0; leg < 3; leg += 1) {
    let share = 0, n = 0;
    for (; share < 1 && n <= 480; n += STEP) {
      if (Date.now() - started > budget) { console.log(`budget spent in lap ${lap} leg ${sizes[leg]} to ${sizes[leg + 1]} at step ${n}`); return; }
      share = await app.page.evaluate(async ({ from, to, at, bars }) => { await window.drawn.setMove({ from, to, startedAtBars: at }, null, bars); return window.drawn.info().move?.share ?? 1; }, { from: url(sizes[leg]), to: url(sizes[leg + 1]), at, bars: at + n / 48 });
    }
    console.log(`lap ${lap} ${sizes[leg]} to ${sizes[leg + 1]}: ${n / STEP} steps of ${STEP}/48 bar, rest`, JSON.stringify(await read()), `${((Date.now() - started) / 1000).toFixed(0)} s`);
    at += Math.ceil(n / 48) + 1;
  }
});
