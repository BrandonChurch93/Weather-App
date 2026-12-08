// A look at the land (not a gate, not a head): builds the app with the land's drawer given to the part `map-slab`
// (scripts/land/look-entry.ts) into a folder outside the repo, opens it on the Map in capture, and saves the frame.
//   WEATHER_DIST=/tmp/land-look-dist node scripts/land/look.mjs build [--boxes]
//   WEATHER_DIST=/tmp/land-look-dist node scripts/land/look.mjs draw <size> <frame> <out.png> [frames to time]
// Run under `flock /tmp/heavy.lock`.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [what, size = 'desktop', frame = '120', out = '/tmp/land-look.png', timed = '0', dress = ''] = process.argv.slice(2);
const dist = process.env.WEATHER_DIST;
if (!dist || resolve(dist).startsWith(resolve('.') + '/')) throw new Error('WEATHER_DIST must name a folder outside the repo');

// What a body hears in a look: the look's own arrival for its id (or for '*'), else the stage's.
const HAND = (object) => `(((globalThis.__lookArrival ?? {})[${object}.id] ?? (globalThis.__lookArrival ?? {})['*'] ?? ${object}.arrival) || undefined)`;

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
        // WHERE A CALL OF THE DOOR GAVE WAY, for `door` alone: each plain `yield;` of the land's files leaves its file and
        // line on the page, so a long call is named by the two places it ran between.
        if (/\/src\/world\/land\/[a-z-]+\.ts$/.test(id)) {
          const whole = code, file = id.slice(id.lastIndexOf('/') + 1);
          code = whole.replace(/\byield;/g, (_, at) => `yield void (globalThis.__doorYield = '${file}:${whole.slice(0, at).split('\n').length}');`);
        }
        // THE SLICES TIMED, for a look alone (scripts/land/slices.mjs): each slice of the reading and of the build by the
        // machine's own clock, left on the page; `warm=n`: the work ahead does its slice in one frame of `n` only.
        if (id.endsWith('/src/world/land/index.ts')) {
          const timed = (what, kind) => {
            if (code.split(what).length !== 2) throw new Error(`the look: the slice is not as it was: ${what}`);
            code = code.replace(what, `const __t = performance.now(); ${what} (globalThis.__landSlices ??= []).push({ kind: '${kind}', ms: performance.now() - __t, done: step.done === true });`);
          };
          timed('const step = ahead.next();', 'read');
          timed('const step = steps.next();', 'build');
          // THE MAP'S DOOR, for `door` alone: which piece of its work each call was, left on the page.
          for (const [what, by] of [
            ['if (!samplers) { doorPiece(walk); return true; }', "if (!samplers) { globalThis.__doorStage = 'reading'; doorPiece(walk); return true; }"],
            ['          const steps = doorMaking.steps;\n          doorPiece(', "          const steps = doorMaking.steps; globalThis.__doorStage = 'body';\n          doorPiece("],
            ['          const lighter = lightMaking.steps;', "          const lighter = lightMaking.steps; globalThis.__doorStage = 'lighter body';"],
            ['for (const picture of one.top) if (warmPicture(renderer ?? null, picture)) return true;', "for (const picture of one.top) if (warmPicture(renderer ?? null, picture)) { globalThis.__doorStage = 'picture'; return true; }"],
            ['if (one.towns?.warm()) return true;', "if (one.towns?.warm()) { globalThis.__doorStage = 'towns'; return true; }"],
            ['for (const dress of [one.front, one.under]) if (dress.warmBuffers()) return true;', "globalThis.__doorStage = 'dress'; for (const dress of [one.front, one.under]) if (dress.warmBuffers()) return true;"],
          ]) {
            if (code.split(what).length !== 2) throw new Error(`the look: the land's door is not as it was: ${what}`);
            code = code.replace(what, by);
          }
          const warm = 'if (frame.format.capture) return;\n        ask();';
          if (code.split(warm).length !== 2) throw new Error('the look: the work ahead is not as it was');
          const burstHears = 'cloudCome(cell.arrival)';
          if (code.split(burstHears).length !== 2) throw new Error('the look: the burst\'s hearing is not as it was');
          code = code.replace(burstHears, `cloudCome(${HAND('cell')})`);
          return code.replace(warm, 'if (frame.format.capture) return;\n        if (globalThis.__landWarmEvery > 1 && (globalThis.__landWarmN = (globalThis.__landWarmN ?? 0) + 1) % globalThis.__landWarmEvery !== 0) return;\n        ask();');
        }
        // THE LEVEL, for a count alone (`level=medium`, `level=low`): a capture is drawn at the app's `final`; a look may ask
        // for the frame as a level would draw it (the pixels' ratio stays the capture's).
        if (id.endsWith('/src/capture/drawn.ts')) {
          const tier = "(address.mode === 'capture' ? 'final' : level)";
          if (code.split(tier).length !== 2) throw new Error('the look: the level\'s line is not as it was');
          return code.replace(tier, "(address.mode === 'capture' ? (globalThis.__lookLevel ?? 'final') : level)");
        }
        // THE CLOUDS' TRIALS (`clouds={...}`): a look lays its own numbers over the settings' (MAP_CLOUDS), part by part.
        if (id.endsWith('/src/world/land/clouds.ts')) {
          const settings = "import { MAP_CLOUDS } from './settings';";
          // WHAT A CLOUD HEARS, for a strip alone: each body's arrival as the stage hands it, left on the page.
          // and AN ARRIVAL SET BY HAND (`arrive={"<id or *>":{...}}`, or a strip's LOOK_HAND): what a body hears is the look's.
          const heard = 'cloudCome(object.arrival)';
          if (code.split(heard).length !== 3) throw new Error('the look: the clouds\' hearing is not as it was');
          const drawn = `const come = ${heard};`;
          if (code.split(drawn).length !== 2) throw new Error('the look: the clouds\' hearing line is not as it was');
          code = code.replace(drawn, `${drawn} (globalThis.__cloudsHeard ??= {})[object.id] = { ...come };`).split(heard).join(`cloudCome(${HAND('object')})`);
          const reset = 'if (pass.name === passes[0]) { draws = 0; triangles = 0; bodies = pass.objects.length; }';
          if (code.split(reset).length !== 2) throw new Error('the look: the clouds\' first pass is not as it was');
          code = code.replace(reset, `${reset} if (globalThis.__lookNoBack && pass.name === passes[0]) return;`);
          if (code.split(settings).length !== 2) throw new Error('the look: the clouds\' settings line is not as it was');
          // A CLOUD'S DRESS, for a look alone (`cdress={...}`): options of the glass's dress laid over what the clouds ask of it.
          const last = "    ...(kind === 'cell' ? { inner: { own: MAP_CLOUDS.cell.inner.colour } } : {}),";
          if (code.split(last).length !== 2) throw new Error('the look: the clouds\' dress is not as it was');
          code = code.replace(last, `${last}\n    ...(globalThis.__lookCloudDress ?? {}),`);
          return code.replace(settings, `import { MAP_CLOUDS as __MAP_CLOUDS } from './settings';
const __laid = (own, over) => (over === undefined ? own : own && typeof own === 'object' && !Array.isArray(own) && over && typeof over === 'object' && !Array.isArray(over) ? Object.fromEntries([...new Set([...Object.keys(own), ...Object.keys(over)])].map((key) => [key, __laid(own[key], over[key])])) : over);
const MAP_CLOUDS = __laid(__MAP_CLOUDS, globalThis.__cloudLook);`);
        }
        // WHAT A CLOUD'S FRONT READS BEHIND IT, for a look of a dark notch alone (`noback=1`, `backclear=[r,g,b,a]`,
        // `behindclear=[r,g,b,a]`): the pass of the far faces and the picture behind are cleared to another colour.
        if (id.endsWith('/src/world/pipeline.ts')) {
          for (const [what, name] of [["    call('glass-back', rtBack, true);", '__lookBackClear'], ["    call('behind', rtBehind, true, [...first, ...standIns, ...rest]);", '__lookBehindClear']]) {
            if (code.split(what).length !== 2) throw new Error(`the look: the pipeline's line is not as it was: ${what}`);
            code = code.replace(what, `    { const c = globalThis.${name}; if (c) r.setClearColor(new THREE.Color(c[0], c[1], c[2]), c[3]);\n${what}\n    if (c) r.setClearColor(black, 0); }`);
          }
          return code;
        }
        // THE STORM'S DOOR, for `door` alone: which piece of its work each call was, left on the page.
        if (id.endsWith('/src/world/land/storm.ts')) {
          for (const [what, by] of [
            ['          const steps = doorMaking.steps;', "          const steps = doorMaking.steps; globalThis.__doorStage = 'body';"],
            ['if (warmPicture(renderer ?? null, picture)) return true;', "if (warmPicture(renderer ?? null, picture)) { globalThis.__doorStage = 'picture'; return true; }"],
            ['if (one.valleys.warm() || one.glints.warm()) return true;', "if (one.valleys.warm() || one.glints.warm()) { globalThis.__doorStage = 'lines'; return true; }"],
            ['if (one.edgeLine.warm() || one.sparks.warm()) return true;', "if (one.edgeLine.warm() || one.sparks.warm()) { globalThis.__doorStage = 'edge and sparks'; return true; }"],
            ['return hold() || one.front.warmBuffers() || one.under.warmBuffers();', "globalThis.__doorStage = 'dress'; return hold() || one.front.warmBuffers() || one.under.warmBuffers();"],
          ]) {
            if (code.split(what).length !== 2) throw new Error(`the look: the storm's line is not as it was: ${what}`);
            code = code.replace(what, by);
          }
          return code;
        }
        // A DRESS MADE EMPTY, THEN FILLED (`empty=1`), for a look alone: each dress of the glass is made on its mesh with every
        // number at 0 (the arrays at their final length; a mesh's pieces kept, the dress counts them at its making), its
        // door is walked to its end, then the numbers are put back and the buffers marked to be sent again. Left on the
        // page: what the making and the door made of the renderer's (programs, buffers, textures, targets), and what the
        // dress's first draws made after the filling. The dress's own text is not changed.
        if (id.endsWith('/src/world/glass/dress.ts')) {
          const head = 'export function dressGlass(renderer: THREE.WebGLRenderer, mesh: GlassMesh, opts: GlassDressOptions): GlassDress {';
          const made = '  const geometry = new THREE.BufferGeometry();\n  geometry.setAttribute(\'position\'';
          if (code.split(head).length !== 2 || code.split(made).length !== 2) throw new Error('the look: the dress\'s making is not as it was');
          return code.replace(head, 'function __dressGlass(renderer: THREE.WebGLRenderer, mesh: GlassMesh, opts: GlassDressOptions, __hold?: { geometry?: THREE.BufferGeometry }): GlassDress {')
            .replace(made, '  const geometry = new THREE.BufferGeometry(); if (__hold) __hold.geometry = geometry;\n  geometry.setAttribute(\'position\'') + `
const __GL = ['createProgram', 'createBuffer', 'createTexture', 'createFramebuffer', 'createRenderbuffer', 'createVertexArray'];
export function dressGlass(renderer: THREE.WebGLRenderer, mesh: GlassMesh, opts: GlassDressOptions): GlassDress {
  const g = globalThis as any;
  if (!g.__lookEmpty) return __dressGlass(renderer, mesh, opts);
  const gl = renderer.getContext() as any;
  if (!g.__glMade) {
    const counts: Record<string, number> = {}; for (const name of __GL) { const own = gl[name].bind(gl); counts[name] = 0; gl[name] = (...given: unknown[]) => { counts[name] += 1; if (g.__lateRow && name === 'createTexture') g.__lateRow.lateTextures.push('made'); return own(...given); }; } g.__glMade = counts;
    // What a texture made at a draw after the filling is: the sizes it is given (the calls that size a texture, while a dress draws).
    for (const name of ['texImage2D', 'texStorage2D', 'texImage3D', 'texStorage3D']) { const own = gl[name].bind(gl); gl[name] = (...given: unknown[]) => { if (g.__lateRow && g.__lateRow.lateTextures.length > 0) g.__lateRow.lateTextures.push(name + ' ' + given.filter((one) => typeof one === 'number').join(',')); return own(...given); }; }
  }
  const now = (): Record<string, number> => ({ ...g.__glMade, programs: renderer.info.programs?.length ?? 0 });
  const less = (a: Record<string, number>, b: Record<string, number>) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k]! - b[k]!]));
  const arrays = [mesh.positions, mesh.normals, mesh.indices, ...(typeof mesh.radius === 'number' ? [] : [mesh.radius])];
  const kept = arrays.map((one) => one.slice());
  for (const one of arrays) one.fill(0);
  const hold: { geometry?: THREE.BufferGeometry } = {}, before = now();
  const dress = __dressGlass(renderer, mesh, opts, hold);
  let calls = 1, more = dress.warmBuffers();
  while (more && calls < 16) { more = dress.warmBuffers(); calls += 1; }
  const afterEmpty = now();
  arrays.forEach((one, i) => (one as Float32Array).set(kept[i] as Float32Array));
  const geometry = hold.geometry!;
  for (const name of Object.keys(geometry.attributes)) geometry.attributes[name]!.needsUpdate = true;
  geometry.index!.needsUpdate = true;
  const row = { vertices: mesh.positions.length / 3, indices: mesh.indices.length, body: opts.body ?? null, doorCalls: calls, doorEnded: !more, madeEmpty: less(afterEmpty, before), draws: 0, madeAtDrawsAfterFill: less(before, before), lateTextures: [] as string[] };
  (g.__emptyDress ??= []).push(row);
  return { ...dress, draw(...given: Parameters<GlassDress['draw']>) {
    g.__lateRow = row; const from = now(), out = dress.draw(...given), made = less(now(), from); g.__lateRow = null;
    row.draws += 1; for (const k of Object.keys(made)) row.madeAtDrawsAfterFill[k] = (row.madeAtDrawsAfterFill[k] ?? 0) + made[k]!;
    return out;
  } };
}
`;
        }
        // A file of the land's with no trial of its own still carries its named places out (WHERE A CALL OF THE DOOR GAVE WAY).
        if (!id.endsWith('/src/world/index.ts')) return /\/src\/world\/land\/[a-z-]+\.ts$/.test(id) ? code : null;
        // THE FRAME'S TRIANGLES PART BY PART, for a count alone: what the renderer has drawn more after each drawer's draw.
        for (const [what, by] of [
          ['renderer.info.reset();', 'renderer.info.reset(); globalThis.__partTriangles = {};'],
          ['drawer: riderOf(drawerOf(part)!)', 'drawer: __counted(renderer, part, riderOf(drawerOf(part)!))'],
          ['drawer: ridden,', "drawer: __counted(renderer, 'stand-ins', ridden),"],
          // THE DOOR, for `door` alone: the world's door left on the page, and the part each call met.
          ['    warmBuffers(layout) {\n      if (!pipeline) return 0;', '    warmBuffers: globalThis.__worldDoor = function (layout) {\n      if (!pipeline) return 0;'],
          ['const now = warmNext(renderer, registry.keys(), drawerOf, warmMet, hand);', 'const now = warmNext(renderer, registry.keys(), drawerOf, warmMet, hand); globalThis.__doorPart = now.part;'],
          // THE BOXES, to time the clouds against (`build --boxes`): the two lines that hang the Map's clouds left out, so the
          // stage's boxes are drawn in their place by the stand-ins' drawer.
          ...(process.argv.includes('--boxes') ? [["registerPart('map-clouds', mapCloudPart('cloud'));", ''], ["registerPart('storm-cells', mapCloudPart('cell'));", '']] : []),
        ]) {
          if (code.split(what).length !== 2) throw new Error(`the look: the world's line is not as it was: ${what}`);
          code = code.replace(what, by);
        }
        code += `
const __countedBy = new Map();
function __counted(renderer, part, drawer) {
  let one = __countedBy.get(drawer);
  if (!one) {
    one = { ...drawer, draw(pass) { if (part === 'stand-ins' && globalThis.__lookNoStandIns) return; const from = renderer.info.render.triangles; drawer.draw(pass); const all = (globalThis.__partTriangles ??= {}); all[part] = (all[part] ?? 0) + renderer.info.render.triangles - from; } };
    __countedBy.set(drawer, one);
  }
  return one;
}
`;
        const hung = "const drawer = landPart(given)(context);";
        if (code.split(hung).length !== 2) throw new Error('the look: the line that hangs the land is not as it was');
        // THE STORM'S PIECE: a look lays its own trials over what the Storm stage gives (`storm={"given":{...}}`).
        const storm = "stormSlabPart(stormSlabGiven(context.config, { file: appFile, shipped: shippedReader }))(context)";
        if (code.split(storm).length !== 2) throw new Error('the look: the line that hangs the storm\'s piece is not as it was');
        return code.replace(hung, "const drawer = landPart({ ...given, ...(globalThis.__landLook ?? {}) })(context);").replace(storm, "stormSlabPart({ ...stormSlabGiven(context.config, { file: appFile, shipped: shippedReader }), ...(globalThis.__landStorm?.given ?? {}) })(context)");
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
    const parts = await app.page.evaluate(() => window.__partTriangles ?? null);
    const emptied = await app.page.evaluate(() => window.__emptyDress ?? null);
    if (emptied) { writeFileSync(out.replace(/\.png$/, '.empty.json'), JSON.stringify(emptied, null, 1)); console.log(JSON.stringify({ emptyDresses: emptied })); }
    const record = { triangles: last.triangles, parts, land: Object.fromEntries(['map-slab', 'storm-slab'].map((part) => [part, info.world.parts?.[part] ?? null]).filter(([, of]) => of && of.triangles).map(([part, of]) => [part, { triangles: of.triangles, vertices: of.vertices, draws: of.draws }])), calls: last.calls, size, frame: n, out, drawThatBuiltTheBodyMs: build, drawAfterMs: first, frameMs: times, asked: await app.page.evaluate(() => window.__land?.asked ?? null), outside: app.outside, errors: app.errors, info };
    writeFileSync(out.replace(/\.png$/, '.json'), JSON.stringify(record, null, 1));
    const sorted = [...times].sort((a, b) => a - b);
    console.log(JSON.stringify({ triangles: last.triangles, parts, calls: last.calls, size, out, built: build === null ? null : Math.round(build), first: Math.round(first), median: sorted.length ? Math.round(sorted[sorted.length >> 1]) : null, asked: record.asked, errors: app.errors, outside: app.outside.length }));
    await app.close();
  });
} else if (what === 'strip') {
  // A MOVE'S FRAMES, there and back, not the film: `strip <size> <first> <out folder> <last>` with LOOK_FROM and LOOK_TO
  // (addresses; '/' to '/map' left out). 12 frames a beat: frame 0 to 47 the move there, 48 to 95 the move back.
  const { formatFor, openCapture, withApp } = await import('../../tools/lib/browser.mjs');
  const { readJson } = await import('../../tools/lib/facts.mjs');
  const { mkdirSync } = await import('node:fs');
  const config = readJson('config/showcase.json');
  const from = process.env.LOOK_FROM ?? '/', to = process.env.LOOK_TO ?? '/map', PER = 48;
  mkdirSync(out, { recursive: true });
  await withApp(async ({ browser, origin }) => {
    const app = await openCapture(browser, origin, formatFor(config, size), process.env.LOOK_QUERY ?? '', 'map');
    // The land's files are asked on the first draw that holds the slab: draw the Map, wait for them.
    for (let tries = 0; tries < 200; tries++) {
      await app.page.evaluate(() => window.drawn.frame(600));
      const part = await app.page.evaluate(() => window.drawn.info().world.parts['map-slab']);
      if (!part || part.triangles > 0) break;
      await new Promise((done) => setTimeout(done, 50));
    }
    const rows = [];
    for (let n = Number(frame); n <= Number(timed); n++) {
      const back = n >= PER, move = back ? { from: to, to: from, startedAtBars: 1 } : { from, to, startedAtBars: 0 };
      // LOOK_HAND='<id>:<change>:<back>': the body `id` hears the hand-over as ordered of the stage: from frame `change` to
      // the move's end a whole body forming by a share 0 to 1; on the way back leaving by a share 0 to 1 up to frame `back`, the last that is the Map's.
      const hand = (process.env.LOOK_HAND ?? '').split(':');
      const whole = { vapour: 1, glass: 1, opacity: 1, weatherBorn: true };
      const heard = hand.length !== 3 ? null : n < PER
        ? (n >= Number(hand[1]) ? { way: 'form', share: (n - Number(hand[1])) / (PER - Number(hand[1])), ...whole } : null)
        : (n <= Number(hand[2]) ? { way: 'unform', share: (n - PER) / (Number(hand[2]) - PER), ...whole } : null);
      await app.page.evaluate((set) => { window.__cloudsHeard = {}; window.__lookArrival = set ?? undefined; }, heard ? { [hand[0]]: heard } : null);
      await app.page.evaluate(({ move, bars }) => window.drawn.setMove(move, null, bars), { move, bars: n / PER });
      await app.page.screenshot({ path: `${out}/f${String(n).padStart(2, '0')}.png`, type: 'png' });
      const row = await app.page.evaluate(() => ({ heard: window.__cloudsHeard, move: window.drawn.info().move, last: window.drawn.info().world.last }));
      rows.push({ frame: n, share: row.move?.share ?? null, triangles: row.last.triangles, calls: row.last.calls, heard: row.heard });
      console.log(JSON.stringify(rows[rows.length - 1]));
    }
    writeFileSync(`${out}/strip-${frame}-${timed}.json`, JSON.stringify(rows, null, 1));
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
} else if (what === 'door') {
  // THE DOOR'S CALLS, each timed by the page's own clock: `door <size> <route or ''> <out.json>`. The page is opened on
  // `route` (Now where none), one frame of it is drawn so the world has its pipeline and its layout, then the world's
  // door is called until nothing is left, one call an ask of the page, so the page gives way between calls (the files).
  // Then the Map's frame 600 is drawn twice and timed: what the door left to the first frame.
  const { formatFor, openCapture, withApp } = await import('../../tools/lib/browser.mjs');
  const { readJson } = await import('../../tools/lib/facts.mjs');
  const config = readJson('config/showcase.json');
  const route = frame === '120' ? '' : frame, MOST = 20000;
  await withApp(async ({ browser, origin }) => {
    const app = await openCapture(browser, origin, formatFor(config, size), process.env.LOOK_QUERY ?? '', route);
    await app.page.evaluate(() => window.drawn.frame(120));
    const calls = [];
    for (let n = 0; n < MOST; n++) {
      const call = await app.page.evaluate(() => { globalThis.__doorStage = null; globalThis.__doorYield = null; const from = performance.now(); const left = globalThis.__worldDoor(); return { ms: performance.now() - from, left, part: globalThis.__doorPart ?? null, stage: globalThis.__doorStage ?? null, to: globalThis.__doorYield ?? null }; });
      // A call ran from where the call before it gave way (within one part) to where it gave way itself.
      const before = calls[calls.length - 1];
      call.from = before && before.part === call.part ? before.to ?? before.from ?? null : null;
      calls.push(call);
      if (call.left === 0) break;
    }
    const parts = {};
    calls.forEach((call, n) => { const of = (parts[call.part] ??= { calls: 0, ms: 0, longestMs: 0, longestAt: -1 }); of.calls += 1; of.ms += call.ms; if (call.ms > of.longestMs) { of.longestMs = call.ms; of.longestAt = n; } });
    for (const of of Object.values(parts)) { of.ms = Number(of.ms.toFixed(1)); of.longestMs = Number(of.longestMs.toFixed(1)); }
    // The storm's own pieces (the look's hook in storm.ts): calls, time and the longest call of each.
    const stages = {};
    for (const call of calls) if (call.stage) { const of = (stages[`${call.part} ${call.stage}`] ??= { calls: 0, ms: 0, longestMs: 0, all: [] }); of.calls += 1; of.all.push(call.ms); of.ms = Number((of.ms + call.ms).toFixed(1)); of.longestMs = Math.max(of.longestMs, Number(call.ms.toFixed(1))); }
    // Of each piece: the middle call, and how many calls were over 4, 8 and 16 ms (a slice between live frames is a few ms).
    for (const of of Object.values(stages)) { const all = of.all.sort((x, y) => x - y); of.medianMs = Number(all[Math.floor(all.length / 2)].toFixed(1)); of.over4 = all.filter((ms) => ms > 4).length; of.over8 = all.filter((ms) => ms > 8).length; of.over16 = all.filter((ms) => ms > 16).length; delete of.all; }
    // The land's calls by the two places each ran between: calls, time, the middle and the longest call, calls over 16 ms.
    const between = {};
    for (const call of calls) if (call.part === 'map-slab' || call.part === 'storm-slab') { const of = (between[`${call.part} | ${call.stage ?? ''} | ${call.from ?? 'the start'} > ${call.to ?? 'the end'}`] ??= { calls: 0, ms: 0, all: [] }); of.calls += 1; of.all.push(call.ms); of.ms = Number((of.ms + call.ms).toFixed(1)); }
    for (const of of Object.values(between)) { const all = of.all.sort((x, y) => x - y); of.medianMs = Number(all[Math.floor(all.length / 2)].toFixed(1)); of.longestMs = Number(all[all.length - 1].toFixed(1)); of.over8 = all.filter((ms) => ms > 8).length; of.over16 = all.filter((ms) => ms > 16).length; delete of.all; }
    const longest = calls.reduce((most, call, n) => (call.ms > most.ms ? { ms: call.ms, part: call.part, at: n } : most), { ms: 0, part: null, at: -1 });
    const over = calls.filter((call) => call.ms > 50).length;
    // What the door left to the frames: the move onto the Map's last frame (the land whole in view), drawn twice.
    const frames = [];
    for (let i = 0; i < 2; i++) {
      const from = process.hrtime.bigint();
      await app.page.evaluate(() => window.drawn.setMove({ from: '/', to: '/map', startedAtBars: 0 }, null, 1));
      frames.push(Number((Number(process.hrtime.bigint() - from) / 1e6).toFixed(1)));
    }
    const land = await app.page.evaluate(() => window.drawn.info().world.parts['map-slab'] ?? null);
    const record = { size, route: route || 'now', calls: calls.length, ended: calls[calls.length - 1].left === 0, totalMs: Number(calls.reduce((sum, call) => sum + call.ms, 0).toFixed(1)), longest: { ...longest, ms: Number(longest.ms.toFixed(1)) }, over50: over, top: calls.map((call, n) => ({ at: n, part: call.part, ...(call.stage ? { stage: call.stage } : {}), ms: Number(call.ms.toFixed(1)) })).sort((a, b) => b.ms - a.ms).slice(0, 8), parts, stages, between, frames, land: land && { triangles: land.triangles, first: land.first, slices: land.slices }, errors: app.errors };
    if (out.endsWith('.json')) writeFileSync(out, JSON.stringify(record, null, 1));
    console.log(JSON.stringify(record));
    await app.close();
  });
} else throw new Error('build, draw, strip, load or door');
