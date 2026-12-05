// node lab/glass/pass-times.mjs <size> <frames> [live [seconds to settle]]
// With `live` it also prints the first frames by themselves: compile and link against draw.
// The cost of a frame of the built app split by draw call: in the page, each draw is followed by a read of one pixel (which waits for the draw) and timed,
// and named by the render target it writes and by words found in its fragment shader. A lab tool: nothing of it is in src.
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';
const [size = 'desktop', count = '4', tier = 'capture', settleS = '40'] = process.argv.slice(2);
// RINGS=skip leaves the rings' stamp draw out (the frame's whole time then says what the draw costs); RINGS=twice
// draws it a second time straight after the first, with nothing queued between, and times that one by itself.
const ringsMode = process.env.RINGS ?? '';
const format = formatFor(readJson('config/showcase.json'), size);
// Words that name a fragment shader, first match wins.
const NAMES = [
  ['uBloom1', 'post (grade, glow added)'], ['uCut', 'glow cut'], ['uStep', 'glow blur'], ['#define OWN_SHAPE 1', 'glass, the big cloud'], ['uFaceSky', 'glass, a dressed small body'], ['uSunLine', 'glass'],
  ['uCrestGap', 'water: rings stamp'], ['vSpray', 'water: crowns'], ['uCamWorld', 'background: sky and water'], ['uSeaLoop', 'water: sea heights'], ['uHair', 'rain'], ['uBowArc', 'bow'],
];
// The timer, put into the page: every draw call waits for the one before, draws, waits again and is logged with the
// target in hand, its program and the frame it fell in (in the live page a frame is one turn of requestAnimationFrame).
const hook = () => {
  const start = (gl) => {
    if (window.__passTimes) return;
    const log = []; let target = 'screen'; const ids = new Map(); const progs = new Map(); let frame = 0;
    const bind = gl.bindFramebuffer.bind(gl);
    const isRings = new Map(); const progs0 = (p) => { if (!isRings.has(p)) { const fs = gl.getAttachedShaders(p).find((s) => gl.getShaderParameter(s, gl.SHADER_TYPE) === gl.FRAGMENT_SHADER); isRings.set(p, gl.getShaderSource(fs).includes('uCrestGap')); } return isRings.get(p); };
    gl.bindFramebuffer = (t, fb) => { if (t !== gl.READ_FRAMEBUFFER) { if (fb && !ids.has(fb)) ids.set(fb, 'target ' + (ids.size + 1)); target = fb ? ids.get(fb) : 'screen'; } return bind(t, fb); };
    const name = () => {
      const p = gl.getParameter(gl.CURRENT_PROGRAM);
      if (!progs.has(p)) {
        const fs = gl.getAttachedShaders(p).find((s) => gl.getShaderParameter(s, gl.SHADER_TYPE) === gl.FRAGMENT_SHADER);
        progs.set(p, { id: progs.size + 1, src: gl.getShaderSource(fs) });
      }
      return progs.get(p).id;
    };
    // gl.finish() does not wait in this browser; reading one pixel back from the target in hand does.
    const sync = () => {
      const type = gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE), format = gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_FORMAT);
      const n = format === gl.RGBA ? 4 : format === gl.RGB ? 3 : format === gl.RG ? 2 : 1;
      const into = type === gl.FLOAT ? new Float32Array(n) : type === gl.HALF_FLOAT ? new Uint16Array(n) : new Uint8Array(n);
      gl.readPixels(0, 0, 1, 1, format, type, into);
    };
    for (const fn of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const real = gl[fn].bind(gl);
      gl[fn] = (...a) => {
        // The plain modes time nothing inside the frame (no read after a draw, so the browser queues as it does for
        // a visitor): the frame's whole time alone, with the rings' stamp drawn (plain) or left out (plain-skip).
        if (window.__ringsMode === 'plain') return real(...a);
        if (window.__ringsMode === 'plain-skip') return progs0(gl.getParameter(gl.CURRENT_PROGRAM)) ? undefined : real(...a);
        const id = name(); const rings = window.__ringsMode && progs.get(gl.getParameter(gl.CURRENT_PROGRAM)).src.includes('uCrestGap');
        const v = gl.getParameter(gl.VIEWPORT);
        if (rings && window.__ringsMode === 'skip') { log.push({ frame, target, program: id, ms: 0, w: v[2], h: v[3] }); return undefined; }
        sync(); const t0 = performance.now(); const out = real(...a); sync(); log.push({ frame, target, program: id, ms: performance.now() - t0, w: v[2], h: v[3] });
        if (rings && window.__ringsMode === 'twice') { const t1 = performance.now(); real(...a); sync(); log.push({ frame, target: target + ' again', program: id, ms: performance.now() - t1, w: v[2], h: v[3] }); }
        return out;
      };
    }
    // What a first frame pays beside its draws: the time inside the calls that compile and link a program (the link's
    // status is asked for at a program's first use and waits for it) and inside the calls that hand a texture over.
    const extra = [];
    const timed = (fn, kind, when) => {
      if (!gl[fn]) return; const real = gl[fn].bind(gl);
      gl[fn] = (...a) => { if (when && !when(a)) return real(...a); const t0 = performance.now(); const out = real(...a); extra.push({ frame, kind, ms: performance.now() - t0 }); return out; };
    };
    timed('compileShader', 'compile'); timed('linkProgram', 'compile'); timed('getProgramParameter', 'compile', (a) => a[1] === gl.LINK_STATUS);
    for (const fn of ['texImage2D', 'texImage3D', 'texSubImage2D', 'texSubImage3D', 'texStorage2D', 'texStorage3D', 'generateMipmap']) timed(fn, 'upload');
    const raf = window.requestAnimationFrame.bind(window); const turns = [];
    window.requestAnimationFrame = (cb) => raf((t) => { frame++; turns.push(performance.now()); return cb(t); });
    window.__passTimes = { log, progs, turns, extra, frame: () => frame, take: () => log.splice(0, log.length), sources: () => [...progs.values()].map((p) => ({ id: p.id, src: p.src })) };
  };
  const canvas = [...document.querySelectorAll('canvas')].find((c) => c.getContext('webgl2'));
  if (canvas) return start(canvas.getContext('webgl2'));
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { const gl = real.call(this, kind, ...rest); if (kind === 'webgl2' && gl) start(gl); return gl; };
};
await withApp(async ({ browser, origin }) => {
  const frames = []; let app; let firsts = null;
  if (tier === 'live') {
    // The live page: the visitor's own, no capture mode. The timer is in before the app starts; the frames are the
    // turns of requestAnimationFrame after the first two.
    const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: format.scale });
    const page = await context.newPage(); const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.addInitScript(hook);
    await page.goto(`${origin}/${format.query ? '?' + format.query : ''}`, { waitUntil: 'load' });
    app = { page, errors, close: () => context.close() };
    // The page is left to settle (the opening over, the sculpture standing), then the last whole frames are taken.
    await page.waitForTimeout(Number(settleS) * 1000);
    const from = await page.evaluate(() => window.__passTimes.frame());
    const want = from + Number(count) + 1;
    await page.waitForFunction((n) => window.__passTimes.frame() > n, want, { timeout: 600000, polling: 500 });
    const got = await page.evaluate(() => ({ log: window.__passTimes.log.slice(), turns: window.__passTimes.turns.slice(), extra: window.__passTimes.extra.slice() }));
    // The first frames: every turn up to the last one that compiled a program, each with its whole time, the time in
    // compile and link calls, in texture calls, and in its draws. Frame 0 is what ran before the first turn.
    const lastCompile = Math.max(0, ...got.extra.filter((e) => e.kind === 'compile').map((e) => e.frame));
    const of = (list, f, kind) => list.filter((e) => e.frame === f && (!kind || e.kind === kind));
    firsts = [];
    for (let f = 0; f <= Math.min(lastCompile + 1, from); f++) {
      const compile = of(got.extra, f, 'compile'), upload = of(got.extra, f, 'upload'), drawn = of(got.log, f);
      if (!compile.length && !upload.length && !drawn.length) continue;
      const add = (list) => list.reduce((a, e) => a + e.ms, 0);
      firsts.push({ frame: f, whole: f > 0 && got.turns[f] !== undefined ? got.turns[f] - got.turns[f - 1] : null, first: drawn.map((d) => ({ ...d })), compile: add(compile), compiles: compile.length, upload: add(upload), draws: add(drawn), drawn: drawn.length });
    }
    firsts.log = got.log;
    for (let f = from + 1; f <= want - 1; f++) frames.push({ ms: got.turns[f] - got.turns[f - 1], log: got.log.filter((d) => d.frame === f) });
  } else {
    app = await openCapture(browser, origin, format, '');
    await app.page.evaluate((n) => window.drawn.frame(n), 599);
    await app.page.evaluate(() => window.drawn.pixelHash());
    await app.page.evaluate((mode) => { window.__ringsMode = mode; }, ringsMode);
    await app.page.evaluate(hook);
    for (let i = 0; i < Number(count); i++) {
      const t0 = process.hrtime.bigint();
      await app.page.evaluate((n) => window.drawn.frame(n), 600 + i);
      await app.page.evaluate(() => window.drawn.pixelHash());
      const ms = Number(process.hrtime.bigint() - t0) / 1e6;
      frames.push({ ms, log: await app.page.evaluate(() => window.__passTimes.take()) });
    }
  }
  const sources = await app.page.evaluate(() => window.__passTimes.sources());
  // A program is named by the first of NAMES found in its fragment shader, else by the uniforms few other programs have.
  const uniformsOf = (src) => [...src.matchAll(/uniform\s+\w+\s+([^;]+);/g)].flatMap((m) => m[1].split(',').map((u) => u.trim().replace(/\[.*$/, '')));
  const seen = new Map();
  for (const s of sources) for (const u of new Set(uniformsOf(s.src))) seen.set(u, (seen.get(u) ?? 0) + 1);
  const label = new Map(sources.map((s) => {
    const hit = NAMES.find(([w]) => (w.startsWith('!') ? !s.src.includes(w.slice(1)) : s.src.includes(w)) );
    const own = uniformsOf(s.src).filter((u) => seen.get(u) <= 2).slice(0, 6).join(' ');
    return [s.id, (hit ? hit[1] : 'program ' + s.id + ' (' + own + ')') + ' ' + s.src.length];
  }));
  if (ringsMode.startsWith('plain')) {
    const ms = frames.map((f) => f.ms); const rest = ms.slice(1); const mean = rest.reduce((a, b) => a + b, 0) / rest.length;
    console.log(`the rings' stamp draw: ${ringsMode} (no timer inside the frame); ${tier} size ${size}; frames ${ms.map((v) => Math.round(v)).join(' ')} ms; mean of all but the first ${Math.round(mean)} ms; median ${Math.round(rest.slice().sort((a, b) => a - b)[Math.floor(rest.length / 2)])} ms`);
    console.log(JSON.stringify({ errors: app.errors }));
    await app.close();
    return;
  }
  // A turn that drew nothing (the page skipped it) is left out of the table.
  const drew = frames.filter((f) => f.log.length > 0);
  const use = drew.length > 1 ? drew.slice(1) : drew;
  const draws = use[0].log.map((d, i) => {
    const ms = use.map((f) => (f.log[i] ? f.log[i].ms : 0)).sort((a, b) => a - b);
    return { target: d.target, size: d.w + 'x' + d.h, program: label.get(d.program), ms: ms[Math.floor(ms.length / 2)] };
  });
  // Draws one after another into one target by one program are one row.
  const rows = [];
  for (const d of draws) {
    const lastRow = rows[rows.length - 1];
    if (lastRow && lastRow.target === d.target && lastRow.program === d.program) { lastRow.ms += d.ms; lastRow.draws++; } else rows.push({ ...d, draws: 1 });
  }
  const whole = use.map((f) => f.ms).sort((a, b) => a - b)[Math.floor(use.length / 2)];
  const sum = draws.reduce((a, r) => a + r.ms, 0);
  if (ringsMode) console.log(`the rings' stamp draw: ${ringsMode}`);
  console.log(`${tier} size ${size} ${format.viewport.width}x${format.viewport.height}; frames ${frames.map((f) => Math.round(f.ms)).join(' ')} ms; median ${Math.round(whole)} ms (first left out); draws ${draws.length}; sum of draws ${Math.round(sum)} ms`);
  for (const r of rows) if (r.ms >= 2) console.log(`${r.target.padEnd(10)} ${r.size.padEnd(10)} ${r.ms.toFixed(0).padStart(6)} ms  ${String(r.draws).padStart(3)} draws  ${r.program}`);
  console.log(`rows under 2 ms: ${rows.filter((r) => r.ms < 2).length}, together ${rows.filter((r) => r.ms < 2).reduce((a, r) => a + r.ms, 0).toFixed(0)} ms`);
  if (firsts) {
    console.log('the first frames (frame 0: before the first turn), ms: whole turn; in compile and link calls (calls); in texture calls; in draws (draws)');
    for (const f of firsts) if (f.compile >= 1 || f.frame <= 3) console.log(`frame ${String(f.frame).padStart(3)}  whole ${f.whole === null ? '     -' : f.whole.toFixed(0).padStart(6)}  compile ${f.compile.toFixed(0).padStart(6)} (${f.compiles})  textures ${f.upload.toFixed(0).padStart(5)}  draws ${f.draws.toFixed(0).padStart(6)} (${f.drawn})`);
    const add = (k) => firsts.reduce((a, f) => a + f[k], 0);
    console.log(`first frames together: compile ${add('compile').toFixed(0)} ms in ${add('compiles')} calls, textures ${add('upload').toFixed(0)} ms; a settled frame ${Math.round(whole)} ms`);
    // The calls above return at once in this browser: a program is made ready inside the first draw that uses it. So
    // each program's first draw into each target is set against the median of its settled draws there; what the first
    // one took beyond a settled one is the price of its first use (the program made ready, its textures first read).
    const key = (d) => d.target + '|' + d.program + '|' + d.w + 'x' + d.h;
    const settled = new Map();
    for (const f of use) for (const d of f.log) { if (!settled.has(key(d))) settled.set(key(d), []); settled.get(key(d)).push(d.ms); }
    const seen = new Set(); let over = 0, firstUse = 0, known = 0;
    console.log('the first draw of each program in each target against its settled draw, ms (first, settled, over), rows over 20 ms:');
    for (const d of firsts.log) {
      if (seen.has(key(d))) continue; seen.add(key(d));
      const list = settled.get(key(d)); if (!list) continue;
      const mid = list.slice().sort((a, b) => a - b)[Math.floor(list.length / 2)]; known++;
      firstUse += d.ms; over += Math.max(0, d.ms - mid);
      if (d.ms - mid >= 20) console.log(`frame ${String(d.frame).padStart(3)}  ${d.target.padEnd(10)} ${(d.w + 'x' + d.h).padEnd(10)} ${d.ms.toFixed(0).padStart(6)} ${mid.toFixed(0).padStart(6)} ${(d.ms - mid).toFixed(0).padStart(6)}  ${label.get(d.program)}`);
    }
    console.log(`first uses: ${known} draws, ${firstUse.toFixed(0)} ms, of it ${over.toFixed(0)} ms over their settled draws`);
  }
  console.log(JSON.stringify({ errors: app.errors }));
  await app.close();
});
