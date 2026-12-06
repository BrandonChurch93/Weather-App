// A look at the land (not a gate, not a head): builds the app with the land's drawer given to the part `map-slab`
// (scripts/land/look-entry.ts) into a folder outside the repo, opens it on the Map in capture, and saves the frame.
//   WEATHER_DIST=/tmp/land-look-dist node scripts/land/look.mjs build
//   WEATHER_DIST=/tmp/land-look-dist node scripts/land/look.mjs draw <size> <frame> <out.png> [frames to time]
// Run under `flock /tmp/heavy.lock`.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [what, size = 'desktop', frame = '120', out = '/tmp/land-look.png', timed = '0', dress = ''] = process.argv.slice(2);
const dist = process.env.WEATHER_DIST;
if (!dist || resolve(dist).startsWith(resolve('.') + '/')) throw new Error('WEATHER_DIST must name a folder outside the repo');

if (what === 'build') {
  const { build, loadConfigFromFile, mergeConfig } = await import('vite');
  const own = await loadConfigFromFile({ command: 'build', mode: 'production' }, 'vite.config.ts');
  await build(mergeConfig(own.config, {
    configFile: false, root: resolve('.'), logLevel: 'warn',
    build: { outDir: resolve(dist), emptyOutDir: true },
    plugins: [{
      name: 'land-look',
      transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<script type="module" src="./src/app/main.tsx">', '<script type="module" src="./scripts/land/look-entry.ts"></script>\n    <script type="module" src="./src/app/main.tsx">') },
    }],
  }));
  console.log(`built into ${dist}`);
} else if (what === 'draw') {
  const { formatFor, openCapture, withApp } = await import('../../tools/lib/browser.mjs');
  const { readJson } = await import('../../tools/lib/facts.mjs');
  const config = readJson('config/showcase.json');
  await withApp(async ({ browser, origin }) => {
    const app = await openCapture(browser, origin, formatFor(config, size), dress ? `dress=${encodeURIComponent(dress)}` : '', 'map');
    const n = Number(frame);
    // The land's files are asked on the first draw that holds the slab: draw, wait for them, draw again.
    let build = null;
    for (let tries = 0; tries < 200; tries++) {
      const t = process.hrtime.bigint();
      await app.page.evaluate((f) => window.drawn.frame(f), n);
      const part = await app.page.evaluate(() => window.drawn.info().world.parts['map-slab']);
      if (part.failed) throw new Error(part.failed);
      if (part.triangles > 0) { build = Number(process.hrtime.bigint() - t) / 1e6; break; }
      await new Promise((done) => setTimeout(done, 50));
    }
    const started = process.hrtime.bigint();
    await app.page.evaluate((f) => window.drawn.frame(f), n);
    const first = Number(process.hrtime.bigint() - started) / 1e6;
    const times = [];
    for (let i = 0; i < Number(timed); i++) {
      const t = process.hrtime.bigint();
      await app.page.evaluate((f) => window.drawn.frame(f), n + 1 + i);
      times.push(Number(process.hrtime.bigint() - t) / 1e6);
    }
    if (Number(timed) > 0) await app.page.evaluate((f) => window.drawn.frame(f), n);
    await app.page.screenshot({ path: out, type: 'png' });
    const info = await app.page.evaluate(() => window.drawn.info());
    const record = { size, frame: n, out, drawThatBuiltTheBodyMs: build, drawAfterMs: first, frameMs: times, asked: await app.page.evaluate(() => window.__land?.asked ?? null), outside: app.outside, errors: app.errors, info };
    writeFileSync(out.replace(/\.png$/, '.json'), JSON.stringify(record, null, 1));
    const sorted = [...times].sort((a, b) => a - b);
    console.log(JSON.stringify({ size, out, built: Math.round(build), first: Math.round(first), median: sorted.length ? Math.round(sorted[sorted.length >> 1]) : null, asked: record.asked, errors: app.errors, outside: app.outside.length }));
    await app.close();
  });
} else throw new Error('build or draw');
