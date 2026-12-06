// O14: a still is a function of its address and frame alone. One frame of the built app in capture, the whole
// picture, drawn six times, each in a fresh browser with the tools' own flags as `npm run still` does: two on the
// machine's own clock, then with the page's clock at instants ten minutes, a day's end and half a year apart, the
// last with the font's answer held back 1.5 s (a load order). Every screenshot must be the same bytes, the world's
// hash and the interface's boxes and words the same.
// `--one-browser` draws the six in one browser instead: there a later page can differ from the first by 1 of 255
// in a few dozen px of the large numerals, since Chromium's graphics process carries its glyph and path store from
// page to page (found Dec 5, 2026). With the tools' flags (`--disable-gpu-rasterization` among them since O23) the
// six are the same bytes; `--plain` draws with the list as it was before, where the odd take lives.
// By hand (about 15 s a page with no graphics card; tests/frame-checks.mjs runs the quick form on the stand-ins):
//   node tests/still-clock.mjs [--size desktop] [--frame 600] [--route wind] [--one-browser] [--plain]
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { LAUNCH_FLAGS, PLAIN_FLAGS, findBrowser, formatFor, serveDist } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';

const args = process.argv.slice(2);
const arg = (name, otherwise) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : otherwise);
const config = readJson('config/showcase.json');
const size = arg('size', 'desktop');
const frame = Number(arg('frame', '600'));
const route = arg('route', '');
const format = formatFor(config, size);
const OUT = join(process.cwd(), 'out', 'work', 'still-clock');
mkdirSync(OUT, { recursive: true });
const CLOCKS = [null, null, '2026-12-05T14:00:00Z', '2026-12-05T14:10:00Z', '2026-12-05T23:59:58Z', '2027-06-21T03:00:00Z'];
const SLOW_FONT_MS = 1500;

const oneBrowser = args.includes('--one-browser');
// The tools' one list, as `npm run still`, `npm run unit` and the recorder draw; `--plain` asks for the list as it
// was before O23 (no `--disable-gpu-rasterization`), for comparison only.
const flags = args.includes('--plain') ? PLAIN_FLAGS : LAUNCH_FLAGS;
const fresh = () => chromium.launch({ executablePath: findBrowser(), headless: true, args: flags });
const server = await serveDist();
const origin = server.origin;
const shared = oneBrowser ? await fresh() : null;
try {
  const rows = [];
  for (const [i, clock] of CLOCKS.entries()) {
    const browser = shared ?? (await fresh());
    const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: format.scale });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    if (clock !== null) await page.clock.install({ time: new Date(clock) });
    const slowFont = i === CLOCKS.length - 1;
    if (slowFont) {
      await page.route(/\.(woff2?|ttf|otf)(\?|$)/, async (route) => {
        await new Promise((done) => setTimeout(done, SLOW_FONT_MS));
        await route.continue();
      });
    }
    await page.goto(`${origin}/?mode=capture&${format.query}${route ? `#/${route}` : ''}`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 120000 });
    await page.evaluate(() => window.drawn.ready);
    await page.evaluate((n) => window.drawn.frame(n), frame);
    const pixels = await page.evaluate(() => window.drawn.pixelHash());
    const png = await page.screenshot({ type: 'png' });
    const file = join(OUT, `${size}-f${frame}-${i}.png`);
    writeFileSync(file, png);
    // The interface alone, as text: every part's box and what it says.
    const dom = await page.evaluate(() => Array.from(document.querySelectorAll('[data-interface] *')).map((one) => { const box = one.getBoundingClientRect(); const style = getComputedStyle(one); return `${one.tagName} ${one.getAttribute('data-part') ?? ''} ${box.x},${box.y},${box.width},${box.height} o${style.opacity} ${style.fontFamily.slice(0, 30)} ${style.fontSize} ${one.childElementCount === 0 ? one.textContent : ''}`; }).join('\n'));
    writeFileSync(join(OUT, `${size}-f${frame}-${i}.dom.txt`), dom);
    rows.push({ i, clock, slowFont, world: pixels.slice(0, 16), png: createHash('sha256').update(png).digest('hex').slice(0, 16), dom: createHash('sha256').update(dom).digest('hex').slice(0, 16), errors: errors.length });
    console.log(JSON.stringify(rows[rows.length - 1]));
    await context.close();
    if (!shared) await browser.close();
  }
  const same = rows.every((row) => row.png === rows[0].png && row.world === rows[0].world && row.dom === rows[0].dom);
  console.log(same ? 'every screenshot is the same bytes' : 'the screenshots differ');
  process.exitCode = same ? 0 : 1;
} finally {
  if (shared) await shared.close();
  await server.close();
}
