// node lab/glass/pass-times.mjs <size> <frames> [live [seconds to settle]]
// The cost of a frame of the built app split by draw call: in the page, each draw is followed by a read of one pixel (which waits for the draw) and timed,
// and named by the render target it writes and by words found in its fragment shader. A lab tool: nothing of it is in src.
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';
const [size = 'desktop', count = '4', tier = 'capture', settleS = '40'] = process.argv.slice(2);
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
      gl[fn] = (...a) => { sync(); const t0 = performance.now(); const out = real(...a); sync(); const v = gl.getParameter(gl.VIEWPORT); log.push({ frame, target, program: name(), ms: performance.now() - t0, w: v[2], h: v[3] }); return out; };
    }
    const raf = window.requestAnimationFrame.bind(window); const turns = [];
    window.requestAnimationFrame = (cb) => raf((t) => { frame++; turns.push(performance.now()); return cb(t); });
    window.__passTimes = { log, progs, turns, frame: () => frame, take: () => log.splice(0, log.length), sources: () => [...progs.values()].map((p) => ({ id: p.id, src: p.src })) };
  };
  const canvas = [...document.querySelectorAll('canvas')].find((c) => c.getContext('webgl2'));
  if (canvas) return start(canvas.getContext('webgl2'));
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { const gl = real.call(this, kind, ...rest); if (kind === 'webgl2' && gl) start(gl); return gl; };
};
await withApp(async ({ browser, origin }) => {
  const frames = []; let app;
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
    const got = await page.evaluate(() => ({ log: window.__passTimes.log.slice(), turns: window.__passTimes.turns.slice() }));
    for (let f = from + 1; f <= want - 1; f++) frames.push({ ms: got.turns[f] - got.turns[f - 1], log: got.log.filter((d) => d.frame === f) });
  } else {
    app = await openCapture(browser, origin, format, '');
    await app.page.evaluate((n) => window.drawn.frame(n), 599);
    await app.page.evaluate(() => window.drawn.pixelHash());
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
  const use = frames.length > 1 ? frames.slice(1) : frames;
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
  console.log(`${tier} size ${size} ${format.viewport.width}x${format.viewport.height}; frames ${frames.map((f) => Math.round(f.ms)).join(' ')} ms; median ${Math.round(whole)} ms (first left out); draws ${draws.length}; sum of draws ${Math.round(sum)} ms`);
  for (const r of rows) if (r.ms >= 2) console.log(`${r.target.padEnd(10)} ${r.size.padEnd(10)} ${r.ms.toFixed(0).padStart(6)} ms  ${String(r.draws).padStart(3)} draws  ${r.program}`);
  console.log(`rows under 2 ms: ${rows.filter((r) => r.ms < 2).length}, together ${rows.filter((r) => r.ms < 2).reduce((a, r) => a + r.ms, 0).toFixed(0)} ms`);
  console.log(JSON.stringify({ errors: app.errors }));
  await app.close();
});
