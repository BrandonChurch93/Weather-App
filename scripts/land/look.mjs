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
    plugins: process.argv.includes('--plain') ? [] : [{
      name: 'land-look',
      enforce: 'pre',
      transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<script type="module" src="./src/app/main.tsx">', '<script type="module" src="./scripts/land/look-entry.ts"></script>\n    <script type="module" src="./src/app/main.tsx">') },
      // The land is hung by the world's own line (src/world/index.ts). A look lays its own trials over what the stage gives
      // (the place under the sun is the stage's now).
      transform(code, id) {
        // THE SLICES TIMED, for a look alone (scripts/land/slices.mjs): each slice of the reading and of the build by the
        // machine's own clock, left on the page; `warm=n`: the work ahead does its slice in one frame of `n` only.
        if (id.endsWith('/src/world/land/index.ts')) {
          const timed = (what, kind) => {
            if (code.split(what).length !== 2) throw new Error(`the look: the slice is not as it was: ${what}`);
            code = code.replace(what, `const __t = performance.now(); ${what} (globalThis.__landSlices ??= []).push({ kind: '${kind}', ms: performance.now() - __t, done: step.done === true });`);
          };
          timed('const step = ahead.next();', 'read');
          timed('const step = making.steps.next();', 'build');
          const warm = 'if (frame.format.capture) return;\n        ask();';
          if (code.split(warm).length !== 2) throw new Error('the look: the work ahead is not as it was');
          return code.replace(warm, 'if (frame.format.capture) return;\n        if (globalThis.__landWarmEvery > 1 && (globalThis.__landWarmN = (globalThis.__landWarmN ?? 0) + 1) % globalThis.__landWarmEvery !== 0) return;\n        ask();');
        }
        if (!id.endsWith('/src/world/index.ts')) return null;
        const hung = "const drawer = landPart(given)(context);";
        if (code.split(hung).length !== 2) throw new Error('the look: the line that hangs the land is not as it was');
        // THE STORM'S PIECE, hung for a look alone (the world hangs it and the stage gives it in the app): the Map's own
        // laying grown about a place until 50,000 ft stand as tall as the rod (0.48 m), the place at the stage's origin.
        const map = "registerPart('map-slab', (context) => {";
        if (code.split(map).length !== 2) throw new Error('the look: the line that registers the land is not as it was');
        const storm = `registerPart('storm-slab', (context) => {
  const map = mapLandGiven(context.config, { file: appFile, shipped: shippedReader });
  const look = globalThis.__landStorm ?? {};
  return __stormSlabPart({ read: map.read, fields: () => map.fields(),
    laying(frame) {
      const fields = map.fields();
      if (!fields) return null;
      const layout = __mapStagingOf(frame.format, context.config);
      const base = __mapLandLay(context.config, layout, fields.grid);
      const at = __landGrid(fields.grid, look.lat ?? 33.749, look.lon ?? -84.388);
      const times = ((look.rodM ?? 0.48) / 15240) / (__layStretch(base, fields.rectangle) / fields.grid.cellMetres);
      return { key: layout + ' look', lay: __grownLay(base, at, times, look.to ?? [0, 0]) };
    }, ...(look.given ?? {}) })(context);
});
`;
        const imports = `
import { stormSlabPart as __stormSlabPart } from './land/storm';
import { grownLay as __grownLay, layStretch as __layStretch } from './land/piece';
import { landGrid as __landGrid } from './land/index';
import { mapLandLay as __mapLandLay } from '../scenes/map/land';
import { mapStagingOf as __mapStagingOf } from '../scenes/map/chips';
`;
        return code.replace(hung, "const drawer = landPart({ ...given, ...(globalThis.__landLook ?? {}) })(context);").replace(map, storm + map) + imports;
      },
    }],
  }));
  console.log(`built into ${dist}`);
} else if (what === 'draw') {
  const { formatFor, openCapture, withApp } = await import('../../tools/lib/browser.mjs');
  const { readJson } = await import('../../tools/lib/facts.mjs');
  const config = readJson('config/showcase.json');
  await withApp(async ({ browser, origin }) => {
    const app = await openCapture(browser, origin, formatFor(config, size), [dress ? `dress=${encodeURIComponent(dress)}` : '', process.env.LOOK_QUERY ?? ''].filter(Boolean).join('&'), process.env.LOOK_ROUTE ?? 'map');
    const partName = process.env.LOOK_PART ?? 'map-slab';
    const n = Number(frame);
    // The land's files are asked on the first draw that holds the slab: draw, wait for them, draw again.
    let build = null;
    for (let tries = 0; tries < 200; tries++) {
      const t = process.hrtime.bigint();
      await app.page.evaluate((f) => window.drawn.frame(f), n);
      const part = await app.page.evaluate((name) => window.drawn.info().world.parts[name], partName);
      if (!part) break;   // a build with no land: the stage's stand-in draws the slab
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
    const last = info.world.last;
    const record = { triangles: last.triangles, calls: last.calls, size, frame: n, out, drawThatBuiltTheBodyMs: build, drawAfterMs: first, frameMs: times, asked: await app.page.evaluate(() => window.__land?.asked ?? null), outside: app.outside, errors: app.errors, info };
    writeFileSync(out.replace(/\.png$/, '.json'), JSON.stringify(record, null, 1));
    const sorted = [...times].sort((a, b) => a - b);
    console.log(JSON.stringify({ triangles: last.triangles, calls: last.calls, size, out, built: build === null ? null : Math.round(build), first: Math.round(first), median: sorted.length ? Math.round(sorted[sorted.length >> 1]) : null, asked: record.asked, errors: app.errors, outside: app.outside.length }));
    await app.close();
  });
} else if (what === 'load') {
  // What a first load asks for and how many bytes it is handed: `load <size> <route or ''>`.
  const { formatFor, openCapture, withApp } = await import('../../tools/lib/browser.mjs');
  const { readJson } = await import('../../tools/lib/facts.mjs');
  const config = readJson('config/showcase.json');
  const route = frame === '120' ? '' : frame;
  await withApp(async ({ browser, origin }) => {
    const context = await browser.newContext({ viewport: formatFor(config, size).viewport, deviceScaleFactor: formatFor(config, size).scale });
    const page = await context.newPage();
    const got = [];
    page.on('response', async (answer) => { try { got.push({ url: answer.url().slice(origin.length), bytes: (await answer.body()).length }); } catch { got.push({ url: answer.url().slice(origin.length), bytes: 0 }); } });
    await page.goto(`${origin}/?mode=capture&${formatFor(config, size).query}${route ? `#/${route}` : ''}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 60000 });
    await page.evaluate(() => window.drawn.ready);
    for (let i = 0; i < 3; i++) { await page.evaluate((f) => window.drawn.frame(f), 120); await new Promise((done) => setTimeout(done, 300)); }
    await page.waitForLoadState('networkidle');
    const land = got.filter((one) => one.url.startsWith('/land/'));
    console.log(JSON.stringify({ size, route: route || 'now', files: got.length, bytes: got.reduce((sum, one) => sum + one.bytes, 0), landFiles: land.length, landBytes: land.reduce((sum, one) => sum + one.bytes, 0) }));
    await context.close();
  });
} else throw new Error('build, draw or load');
