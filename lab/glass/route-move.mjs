// node lab/glass/route-move.mjs [size] : Now, the Map (a screen with no sculpture), Now, the Map and Now again, each drawn
// by the built app in capture at one motion time.
// Says how many pipelines the world made through the walk (1: kept through a screen with no sculpture), how many
// programs the renderer holds after each screen (the same count: none linked anew) and whether
// Now drawn after the Map is, to the pixel, Now drawn before it. Run `npm run build` first.
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';

const [size = '1408x792'] = process.argv.slice(2);
const config = readJson('config/showcase.json');
const AT_BARS = 15.5;
const pipelineOf = (info) => info.world?.pipeline ?? info.pipeline ?? info.world ?? {};

await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, formatFor(config, size), '');
  const seen = [];
  for (const route of ['/now', '/map', '/now', '/map', '/now']) {
    const began = process.hrtime.bigint();
    const one = await app.page.evaluate(async ([a, t]) => {
      await window.drawn.setAddress(a, null, t);
      const hash = await window.drawn.pixelHash();
      return { hash, info: window.drawn.info() };
    }, [`${route}?size=${size}`, AT_BARS]);
    const p = pipelineOf(one.info);
    seen.push({ route, made: p.made ?? null, drawCalls: p.drawCalls ?? null, programs: p.programs ?? null, ms: Math.round(Number(process.hrtime.bigint() - began) / 1e6), hash: one.hash.slice(0, 16) });
  }
  const errors = app.errors;
  await app.close();
  console.log(JSON.stringify({ size, frames: seen, madeAtEnd: seen[4].made, nowAgainIsNow: seen[0].hash === seen[2].hash && seen[0].hash === seen[4].hash, mapAgainIsMap: seen[1].hash === seen[3].hash, programsHeld: seen.map((one) => one.programs), errors }, null, 1));
});
