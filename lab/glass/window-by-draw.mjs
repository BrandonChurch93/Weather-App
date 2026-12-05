// node lab/glass/window-by-draw.mjs <size> <x0> <y0> <x1> <y1> [frame]
// What each draw call of one frame leaves in a window of the picture: after every draw into a target of the frame's
// own size, the window's mean is read back from that target (linear light, before the tone curve) and printed when it
// changed. The window is in device pixels from the top left of the still. A lab tool: nothing of it is in src.
import { formatFor, openCapture, withApp } from '../../tools/lib/browser.mjs';
import { readJson } from '../../tools/lib/facts.mjs';
const [size = 'desktop', x0 = '0', y0 = '0', x1 = '8', y1 = '8', frame = '600'] = process.argv.slice(2);
const format = formatFor(readJson('config/showcase.json'), size);
const NAMES = [
  ['uBloom1', 'post (grade, glow added)'], ['uCut', 'glow cut'], ['uStep', 'glow blur'], ['#define OWN_SHAPE 1', 'glass, the big cloud'], ['uFaceSky', 'glass, a dressed small body'], ['uSunLine', 'glass'],
  ['uCrestGap', 'water: rings stamp'], ['vSpray', 'water: crowns'], ['uCamWorld', 'background: sky and water'], ['uSeaLoop', 'water: sea heights'], ['uHair', 'rain'], ['uBowArc', 'bow'],
];
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, format, '');
  await app.page.evaluate((n) => window.drawn.frame(n), Number(frame) - 1);
  await app.page.evaluate(() => window.drawn.pixelHash());
  await app.page.evaluate(([wx0, wy0, wx1, wy1]) => {
    const canvas = [...document.querySelectorAll('canvas')].find((c) => c.getContext('webgl2'));
    const gl = canvas.getContext('webgl2');
    const log = []; let target = 'screen'; const ids = new Map(); const progs = new Map();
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
    const W = canvas.width, H = canvas.height;
    const read = () => {
      const v = gl.getParameter(gl.VIEWPORT); if (v[2] !== W || v[3] !== H) return null;
      const w = wx1 - wx0, h = wy1 - wy0; const type = gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE);
      const float = type === gl.FLOAT || type === gl.HALF_FLOAT;
      const into = float ? new Float32Array(w * h * 4) : new Uint8Array(w * h * 4);
      gl.readPixels(wx0, H - wy1, w, h, gl.RGBA, float ? gl.FLOAT : gl.UNSIGNED_BYTE, into);
      if (gl.getError() !== gl.NO_ERROR) return null;
      const sum = [0, 0, 0, 0]; for (let i = 0; i < into.length; i++) sum[i % 4] += into[i];
      return sum.map((s) => s / (w * h) / (float ? 1 : 255));
    };
    for (const fn of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const real = gl[fn].bind(gl);
      gl[fn] = (...a) => { const out = real(...a); log.push({ target, program: name(), mean: read() }); return out; };
    }
    window.__byDraw = { take: () => log.splice(0, log.length), sources: () => [...progs.values()].map((p) => ({ id: p.id, src: p.src })) };
  }, [x0, y0, x1, y1].map(Number));
  await app.page.evaluate((n) => window.drawn.frame(n), Number(frame));
  await app.page.evaluate(() => window.drawn.pixelHash());
  const log = await app.page.evaluate(() => window.__byDraw.take());
  const sources = await app.page.evaluate(() => window.__byDraw.sources());
  const label = new Map(sources.map((s) => { const hit = NAMES.find(([w]) => s.src.includes(w)); return [s.id, (hit ? hit[1] : 'program ' + s.id) + ' ' + s.src.length]; }));
  console.log(`${size} frame ${frame}, window x ${x0} to ${x1}, y ${y0} to ${y1} (device pixels from the top left); the window's mean after each draw that changed it`);
  const lastOf = new Map();
  log.forEach((d, i) => {
    if (!d.mean) return;
    const was = lastOf.get(d.target); lastOf.set(d.target, d.mean);
    if (was && was.every((v, k) => Math.abs(v - d.mean[k]) < 1e-5)) return;
    const step = was ? d.mean.map((v, k) => v - was[k]) : d.mean;
    console.log(`draw ${String(i + 1).padStart(3)}  ${d.target.padEnd(10)} ${label.get(d.program).padEnd(40)} mean ${d.mean.slice(0, 3).map((v) => v.toFixed(4)).join(' ')}   step ${step.slice(0, 3).map((v) => (v >= 0 ? '+' : '') + v.toFixed(4)).join(' ')}`);
  });
  console.log(JSON.stringify({ errors: app.errors }));
  await app.close();
});
