// Draws the lab page with no window in this machine's own Chromium and saves stills and timings.
// usage: node lab/glass/shoot.mjs name=desktop size=desktop level=high route=full pr=2 t=2.37 frames=3 [capture=1] [out=out/looks/glass]
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export const FLAGS = ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--disable-gpu-vsync', '--headless=new'];
export function findChromium() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  const base = path.join(os.homedir(), '.cache', 'ms-playwright');
  for (const d of fs.existsSync(base) ? fs.readdirSync(base).sort().reverse() : []) {
    const p = path.join(base, d, 'chrome-linux64', 'chrome'); if (/^chromium-\d+$/.test(d) && fs.existsSync(p)) return p;
  }
  for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
  throw new Error('no Chromium on this machine');
}
export async function open() {
  const server = await createServer({ root: process.cwd(), configFile: false, logLevel: 'error', server: { port: 5199, strictPort: false, hmr: false, watch: null } });
  await server.listen();
  const port = server.httpServer.address().port;
  const browser = await chromium.launch({ executablePath: findChromium(), headless: true, args: FLAGS });
  return { server, browser, port, async close() { await browser.close(); await server.close(); } };
}
export async function shoot(ctx, o) {
  const page = await ctx.browser.newPage({ viewport: { width: 800, height: 600 } });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 600)); });
  page.on('pageerror', (e) => errs.push(String(e).slice(0, 600)));
  const qs = new URLSearchParams({ size: o.size || 'desktop', level: o.level || 'high' });
  if (o.route) qs.set('route', o.route); if (o.pr) qs.set('pr', o.pr); if (o.capture) qs.set('capture', '1');
  await page.goto(`http://localhost:${ctx.port}/lab/glass/index.html?${qs}`);
  try { await page.waitForFunction('window.__ready === true', null, { timeout: 120000 }); } catch (e) { errs.push('not ready: ' + e.message.slice(0, 200)); await page.close(); return { name: o.name, errs }; }
  const t = Number(o.t ?? 2.37), frames = Number(o.frames ?? 3), times = [];
  const fps = 60, barS = 4;
  for (let i = 0; i < frames; i++) times.push(await page.evaluate(([b]) => window.__lab.draw(b), [t + i / (fps * barS)], ));
  const steady = times.slice(1).sort((a, b) => a - b);
  const res = { name: o.name, size: o.size || 'desktop', level: o.level || 'high', firstFrameS: +times[0].toFixed(3), secondsPerFrame: steady.length ? +steady[steady.length >> 1].toFixed(3) : null, times: times.map((x) => +x.toFixed(3)),
    info: await page.evaluate(() => window.__lab.info()), stats: await page.evaluate(() => window.__lab.stats()), gpu: await page.evaluate(() => { const g = window.__lab.gpu; return { renderer: g.renderer, vendor: g.vendor, version: g.version, three: g.three, floatExt: g.extensions.filter((e) => /float/.test(e)) }; }), errs };
  if (o.name && o.still !== '0') {
    const url = await page.evaluate(([m]) => window.__lab.still(m), [Number(o.edge ?? 1200)]);
    const dir = o.out || 'out/looks/glass'; fs.mkdirSync(dir, { recursive: true });
    res.file = path.join(dir, `${o.name}.png`);
    fs.writeFileSync(res.file, Buffer.from(url.split(',')[1], 'base64'));
  }
  await page.close();
  return res;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const o = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
  const ctx = await open();
  const r = await shoot(ctx, o);
  console.log(JSON.stringify(r, null, 1));
  await ctx.close();
}
