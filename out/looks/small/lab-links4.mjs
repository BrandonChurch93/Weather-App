// Lab count, no edit (the lead's word of Dec 10, 2:19 AM MT): which draws the links of part `small-icons` after ready are, on the tools' own case
// (capture, size=ipad, window 1408 by 852, Now to This Week in rain from bar 2.05, frame n at 2.05 + n / 120), and what the four texts cost to make on this machine.
// node /tmp/s110/links4.mjs <texts folder> [frames...]   (cwd a tree with tools/lib/browser.mjs; WEATHER_DIST the built page)
import { join } from 'node:path';
import { readFileSync, readdirSync } from 'node:fs';
const { openCapture, withApp } = await import(join(process.cwd(), 'tools/lib/browser.mjs'));
const folder = process.argv[2], frames = process.argv.slice(3).map(Number), started = Date.now();
const texts = [103, 104, 105, 106].map((n) => { const names = readdirSync(folder).filter((name) => name.startsWith(`prog-${n}-`)); return { n, vertex: readFileSync(join(folder, names.find((name) => name.includes('vertex'))), 'utf8'), fragment: readFileSync(join(folder, names.find((name) => name.includes('fragment'))), 'utf8') }; });
await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, { name: 'links4', query: 'size=ipad', viewport: { width: 1408, height: 852 }, scale: 1 }, 'kind=rain', 'now');
  const read = () => app.page.evaluate(() => { const info = window.drawn.info(), w = info.world, by = w.pipeline.madeByPart ?? {}; const part = (w.parts ?? w.drawers ?? {})['small-icons'] ?? null; return { made: by['small-icons']?.[0] ?? null, programs: w.pipeline.held?.[0] ?? null, keys: Object.keys(w), icons: part?.icons ?? part }; });
  let was = await read(); console.log('ready', JSON.stringify(was).slice(0, 600));
  for (const frame of frames) {
    await app.page.evaluate(async ({ at, bars }) => { window.drawn.setCues?.([]); await window.drawn.setMove({ from: '/now?kind=rain&size=ipad', to: '/week?kind=rain&size=ipad', startedAtBars: at }, null, bars); await window.drawn.pixelHash(); }, { at: 2.05, bars: 2.05 + frame / 120 });
    const now = await read();
    console.log(`frame ${frame}: small-icons made ${now.made} (${now.made - was.made} more), programs ${now.programs}; icons ${JSON.stringify((now.icons ?? []).map?.((i) => `${i.id.replace(".icon", "")}:${i.code}:${i.draws}:${JSON.stringify(i.scale)}:${i.triangles}`) ?? now.icons).slice(0, 1200)}; ${((Date.now() - started) / 1000).toFixed(0)} s`);
    was = now;
  }
  // The four texts made on a bare context of the same browser: each compiled and linked, the link waited out (getProgramParameter), three times over (the first is the cold one).
  const cost = await app.page.evaluate((texts) => { const gl = document.createElement('canvas').getContext('webgl2'); const out = [];
    for (let lap = 0; lap < 2; lap += 1) for (const t of texts) { const t0 = performance.now(); const p = gl.createProgram(); for (const [type, src] of [[gl.VERTEX_SHADER, t.vertex], [gl.FRAGMENT_SHADER, t.fragment]]) { const s = gl.createShader(type); gl.shaderSource(s, src + (lap ? `\n// lap ${lap}` : '')); gl.compileShader(s); gl.attachShader(p, s); } gl.linkProgram(p); const ok = gl.getProgramParameter(p, gl.LINK_STATUS); out.push({ n: t.n, lap, ok, ms: Math.round(performance.now() - t0), log: ok ? '' : (gl.getProgramInfoLog(p) || '').slice(0, 200) }); }
    return out; }, texts);
  for (const row of cost) console.log('cost', JSON.stringify(row));
});
