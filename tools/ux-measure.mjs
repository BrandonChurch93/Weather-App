// node tools/ux-measure.mjs [--base http://localhost:8080/Weather-App/] [--size phone|tablet|desktop] [--force] [--slow] [--out dir] [--video] [--doors walk|after|card]
// A visitor's first visit and four page moves, timed in a real browser: when the first paint came, when the
// preloader left, the long tasks, and the frames of each page move. `--force` adds `graphics=force` so the 3D
// picture is drawn where the machine draws in software; `--slow` throttles the CPU 4x and the network to "Fast 3G".
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const value = (name, fallback) => { const at = args.indexOf(`--${name}`); return at >= 0 ? args[at + 1] : fallback; };
const SIZES = { phone: { width: 393, height: 852, dpr: 3, touch: true }, tablet: { width: 820, height: 1180, dpr: 2, touch: true }, desktop: { width: 1440, height: 900, dpr: 1, touch: false } };
const sizeName = value('size', 'desktop');
const size = SIZES[sizeName];
const base = value('base', 'http://localhost:8080/Weather-App/');
const out = value('out', `/tmp/ux/${sizeName}${flag('force') ? '-force' : ''}${flag('slow') ? '-slow' : ''}`);
const place = value('place', 'Denver');
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
const context = await browser.newContext({
  viewport: { width: size.width, height: size.height }, deviceScaleFactor: size.dpr, hasTouch: size.touch, isMobile: size.touch,
  ...(flag('video') ? { recordVideo: { dir: out, size: { width: Math.round(size.width / (size.touch ? 1 : 2)), height: Math.round(size.height / (size.touch ? 1 : 2)) } } } : {}),
});
const page = await context.newPage();
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text().slice(0, 300)); });
page.on('pageerror', (error) => errors.push(`pageerror: ${String(error).slice(0, 300)}`));
page.on('requestfailed', (request) => errors.push(`failed: ${request.url().slice(0, 160)}`));

await page.addInitScript(() => {
  const ux = (window.__ux = { long: [], frames: [], marks: {}, paints: {} });
  try { new PerformanceObserver((list) => { for (const entry of list.getEntries()) ux.long.push([Math.round(entry.startTime), Math.round(entry.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* no long tasks here */ }
  try { new PerformanceObserver((list) => { for (const entry of list.getEntries()) ux.paints[entry.name] = Math.round(entry.startTime); }).observe({ type: 'paint', buffered: true }); } catch { /* no paints here */ }
  let last = performance.now();
  const tick = (now) => { ux.frames.push([Math.round(now), Math.round(now - last)]); last = now; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
});

if (flag('slow')) {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
}

const shot = async (name) => { try { await page.screenshot({ path: join(out, `${name}.png`), timeout: 60000 }); } catch (error) { errors.push(`shot ${name}: ${String(error).slice(0, 120)}`); } };
const now = () => page.evaluate(() => Math.round(performance.now()));
/** What a visitor sees: the cover, the picker, the readings, the picture. */
const seen = () => page.evaluate(() => {
  const shown = (element) => { if (!element) return false; let alpha = 1; for (let one = element; one && one.nodeType === 1; one = one.parentElement) { const style = getComputedStyle(one); if (style.visibility === 'hidden' || style.display === 'none') return false; alpha *= Number(style.opacity); } const box = element.getBoundingClientRect(); return alpha > 0.5 && box.width > 0 && box.height > 0; };
  const canvas = document.querySelector('[data-frame="app"] canvas');
  const boot = document.getElementById('boot'), light = document.querySelector('[data-light-scene]');
  const parts = [...document.querySelectorAll('[data-interface] > [data-part]:not([data-visitor-nav]):not([data-part="search-field"]), [data-part="visitor-forecast"], [data-part="visitor-map"]')];
  let info = null; try { info = window.drawn && window.drawn.info ? window.drawn.info() : null; } catch { info = null; }
  let move = null; try { move = info && info.move ? (info.move.share ?? info.move.state?.share ?? -1) : null; } catch { move = null; }
  return {
    at: Math.round(performance.now()),
    cover: shown(document.getElementById('pre')) || (!!boot && shown(boot) && !boot.hasAttribute('data-lift')),
    coverWord: boot ? boot.querySelector('[data-boot-status]')?.textContent ?? null : null,
    trouble: !!boot && boot.hasAttribute('data-trouble'),
    picker: /Use my location/.test(document.body.innerText) && !(boot && shown(boot) && !boot.hasAttribute('data-lift')),
    reading: parts.some((part) => /\d+°/.test(part.textContent || '') && shown(part)),
    words: parts.some((part) => (part.textContent || '').trim().length > 0 && shown(part)),
    curtain: document.documentElement.dataset.readings ?? null,
    canvas: !!canvas && canvas.width > 300 && shown(canvas) && !light,
    light: !!light,
    route: document.querySelector('[data-interface]')?.getAttribute('data-route') ?? null,
    tab: document.querySelector('[data-visitor-nav] [aria-current], [data-visitor-nav] [aria-selected="true"], [data-visitor-nav] [aria-pressed="true"]')?.getAttribute('data-control') ?? null,
    drawn: info ? info.framesDrawn ?? null : null,
    move,
    builtParts: info && info.world && info.world.last ? (info.world.last.builtParts || []).length : null,
  };
});

const words = [flag('force') ? 'graphics=force' : '', value('doors', '') ? `doors=${value('doors', '')}` : ''].filter(Boolean);
const query = words.length ? `?${words.join('&')}` : '';
const started = Date.now();
await page.goto(base + query, { waitUntil: 'commit' });
const timeline = [];
const sample = async (label) => { const state = await seen().catch(() => null); if (state) timeline.push({ label, ...state }); return state; };
// First visit: until the picker (or a reading) can be used.
let firstShot = false;
for (;;) {
  const state = await sample('boot');
  if (!firstShot && state) { firstShot = true; await shot('00-first'); }
  if (state && (state.picker || state.reading) && !state.cover) break;
  if (Date.now() - started > 120000) { errors.push('never reached the picker'); break; }
  await page.waitForTimeout(100);
}
const pickerAt = await now();
await shot('01-picker');
// Choose a place.
const field = page.locator('input[role="combobox"], input[type="text"], input[type="search"]').first();
await field.fill(place);
await page.locator('[role="option"]').first().waitFor({ timeout: 30000 });
const chosenAt = await now();
await page.locator('[role="option"]').first().click();
let readingAt = null, pictureAt = null, n = 0;
for (;;) {
  const state = await sample('place');
  if (state) {
    if (readingAt === null && state.reading && !state.cover) readingAt = state.at;
    if (pictureAt === null && state.canvas && !state.cover) pictureAt = state.at;
  }
  if (n < 12 && n % 2 === 0) await shot(`02-place-${String(n).padStart(2, '0')}`);
  n += 1;
  if (pictureAt !== null && readingAt !== null) break;
  if (!flag('force') && readingAt !== null && Date.now() - started > 20000) break;
  if (Date.now() - started > 240000) { errors.push('the picture never came'); break; }
  await page.waitForTimeout(250);
}
await page.waitForTimeout(3000);
await shot('03-now');
const settledAt = await now();

// Four page moves: Forecast, Map, Places, Now.
const moves = [];
for (const tab of ['Forecast', 'Map', 'Places', 'Now']) {
  const from = await now();
  const button = page.locator(`[data-control="tab:${tab.toLowerCase()}"]`).first();
  try { await button.click({ timeout: 20000 }); } catch (error) { errors.push(`tab ${tab}: ${String(error).slice(0, 160)}`); continue; }
  // The order of a page move, sampled: the readings go, the artwork arrives alone, the readings come.
  const trace = [];
  let shots = 0;
  for (const began = Date.now(); Date.now() - began < 9000;) {
    const state = await seen().catch(() => null);
    if (state) trace.push(state);
    const since = Date.now() - began;
    if ((shots === 0 && since >= 120) || (shots === 1 && since >= 700) || (shots === 2 && since >= 2600)) { await shot(`04-${tab.toLowerCase()}-${shots}`); shots += 1; }
    if (state && since > 1500 && state.curtain === null && state.move === null && trace.length > 6) break;
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(1200);
  await shot(`04-${tab.toLowerCase()}-rest`);
  const first = (test) => { const one = trace.find(test); return one ? one.at - from : null; };
  const routeWas = trace[0]?.route ?? null;
  const routeAt = first((one) => one.route !== routeWas);
  const order = {
    readingsOutMs: first((one) => one.curtain === 'out'), routeChangedMs: routeAt,
    moveBeganMs: first((one) => one.move !== null), moveEndedMs: (() => { const begun = trace.findIndex((one) => one.move !== null); if (begun < 0) return null; const ended = trace.slice(begun).find((one) => one.move === null); return ended ? ended.at - from : null; })(),
    readingsInMs: (() => { const out = trace.findIndex((one) => one.curtain === 'out'); if (out < 0) return null; const back = trace.slice(out).find((one) => one.curtain !== 'out'); return back ? back.at - from : null; })(),
    // A reading in sight after the address changed and before the curtain let it in: none is the rule.
    readingsSeenEarly: trace.filter((one) => one.route !== routeWas && one.words && one.curtain === 'out').length,
    wordsSeenWhileOut: trace.filter((one) => one.words && one.curtain === 'out' && one.at - from > 260).length,
    samples: trace.length,
  };
  const to = await now();
  const read = await page.evaluate(([a, b]) => {
    const frames = window.__ux.frames.filter(([at]) => at >= a && at <= b).map(([, gap]) => gap);
    const long = window.__ux.long.filter(([at, length]) => at + length >= a && at <= b);
    const sorted = [...frames].sort((x, y) => x - y);
    return { frames: frames.length, fps: frames.length ? Math.round((frames.length * 1000) / (b - a)) : 0, worstGapMs: sorted.at(-1) ?? 0, p95GapMs: sorted[Math.floor(sorted.length * 0.95)] ?? 0, gapsOver100: frames.filter((gap) => gap > 100).length, longTasks: long.length, longTaskMs: long.reduce((sum, [, length]) => sum + length, 0), worstLongMs: Math.max(0, ...long.map(([, length]) => length)) };
  }, [from, to]);
  moves.push({ tab, ...read, order });
}
await shot('05-end');
const ux = await page.evaluate(() => window.__ux);
// The page's own readout of its first page (src/app/main.tsx `uxNote`): which way the programs were made, how many, and when each step fell.
const own = await page.evaluate(() => { const v = window.drawn?.visitor?.(); if (!v) return null; const at = (word) => v.log?.find(([, line]) => line.includes(word))?.[0] ?? null; const from = at('place chosen'); const after = (word) => (at(word) === null || from === null ? null : at(word) - from); return { way: v.way ?? null, programsMade: v.programsMade ?? null, coverLeavesAfterChoiceMs: after('cover leaves'), coverWord: v.log?.find(([, line]) => line.includes('cover leaves'))?.[1] ?? null, canvasInSightAfterChoiceMs: after('canvas in sight'), readingsInAfterChoiceMs: after('readings in') }; }).catch(() => null);
const load = ux.long.filter(([at]) => at <= settledAt);
// The display's own pace from the choice of a place to the page at rest: the gaps between two ticks (a tick held back
// is a picture that stood still, whatever the page's thread was doing).
const gaps = ux.frames.filter(([at]) => at >= chosenAt && at <= settledAt).map(([, gap]) => gap).sort((x, y) => x - y);
const firstPageFrames = { ticks: gaps.length, worstGapMs: gaps.at(-1) ?? 0, p95GapMs: gaps[Math.floor(gaps.length * 0.95)] ?? 0, gapsOver100: gaps.filter((gap) => gap > 100).length, gapsOver250: gaps.filter((gap) => gap > 250).length, gapsOver1000: gaps.filter((gap) => gap > 1000).length };
const report = {
  base: base + query, size: sizeName, slow: flag('slow'), force: flag('force'),
  firstPaintMs: ux.paints['first-paint'] ?? null, firstContentfulPaintMs: ux.paints['first-contentful-paint'] ?? null,
  pickerUsableMs: pickerAt, placeChosenMs: chosenAt,
  readingAfterChoiceMs: readingAt === null ? null : readingAt - chosenAt, pictureAfterChoiceMs: pictureAt === null ? null : pictureAt - chosenAt,
  loadLongTasks: load.length, loadLongTaskMs: load.reduce((sum, [, length]) => sum + length, 0), loadWorstLongMs: Math.max(0, ...load.map(([, length]) => length)),
  loadLong: load, afterChoiceLong: load.filter(([at]) => at >= chosenAt).map(([at, length]) => [at - chosenAt, length]), firstPageFrames,
  own, moves, errors: [...new Set(errors)].slice(0, 20),
};
writeFileSync(join(out, 'report.json'), JSON.stringify({ report, timeline }, null, 1));
console.log(JSON.stringify(report, null, 1));
await context.close();
await browser.close();
