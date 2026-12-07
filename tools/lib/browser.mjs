// Opens the built app in this machine's own Chromium, with no window, through
// playwright-core. Nothing here downloads a browser.
import { existsSync, readdirSync, createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { homedir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { ROOT } from './facts.mjs';
import { LINK_HOOK, readLinks } from './links.mjs';

/** The built app. WEATHER_DIST names another build's folder, so a check can be run against a build that is not this tree's. */
export const DIST = process.env.WEATHER_DIST ? resolve(process.env.WEATHER_DIST) : join(ROOT, 'dist');

/**
 * The flags of every browser these tools and tests open: WebGL2 with no window and no graphics card (software
 * drawing, SwiftShader behind ANGLE), and the page's own drawing in software as well
 * (`--disable-gpu-rasterization`), so the type and the round corners over the canvas come out the same bytes at
 * every draw (O23, Dec 5, 2026: without it 5 odd stills of 20 and 1 odd recorded frame of 30, with it 0 and 0).
 * One list for the stills, the unit pictures, the recorder and the tests; each record names the list it was drawn
 * with, and nothing drawn with another list is compared with it.
 */
export const LAUNCH_FLAGS = [
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--enable-webgl',
  '--disable-gpu-vsync',
  '--disable-gpu-rasterization',
  '--hide-scrollbars',
  '--force-color-profile=srgb',
  '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding',
];

/** The list as it was before O23, for comparison only (`node tests/still-clock.mjs --plain`): the odd take lives here. */
export const PLAIN_FLAGS = LAUNCH_FLAGS.filter((flag) => flag !== '--disable-gpu-rasterization');

/** This machine's browser: CHROMIUM_PATH, then the workspace's pinned Chromium, then a system one. */
export function findBrowser() {
  const tried = [];
  const candidates = [];
  if (process.env.CHROMIUM_PATH) candidates.push(process.env.CHROMIUM_PATH);
  const cache = process.env.PLAYWRIGHT_BROWSERS_PATH ?? join(homedir(), '.cache', 'ms-playwright');
  if (existsSync(cache)) {
    const builds = readdirSync(cache).filter((name) => /^chromium-\d+$/.test(name)).sort().reverse();
    for (const build of builds) {
      candidates.push(join(cache, build, 'chrome-linux64', 'chrome'), join(cache, build, 'chrome-linux', 'chrome'));
      candidates.push(join(cache, build, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'));
    }
  }
  candidates.push(
    '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  );
  for (const path of candidates) {
    tried.push(path);
    if (existsSync(path)) return path;
  }
  throw new Error(`No Chromium found on this machine. Set CHROMIUM_PATH. Tried:\n${tried.join('\n')}`);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm',
};

/** Serves dist/ on this machine only. Every path that is not a file gets the app, as the host will do. */
export function serveDist() {
  if (!existsSync(join(DIST, 'index.html'))) throw new Error('dist/ is not built. Run `npm run build` first.');
  const server = createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
    let file = join(DIST, path);
    if (!file.startsWith(DIST) || !existsSync(file) || statSync(file).isDirectory()) file = join(DIST, 'index.html');
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(response);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ origin: `http://127.0.0.1:${port}`, close: () => new Promise((done) => server.close(done)) });
    });
  });
}

export async function launch(flags = LAUNCH_FLAGS) {
  const executablePath = findBrowser();
  const browser = await chromium.launch({ executablePath, headless: true, args: flags });
  return { browser, executablePath, version: browser.version() };
}

/** The viewport and device scale of a named size, of `WxH`, or of `3840x2160` (the film's page at scale 2). */
export function formatFor(config, name) {
  if (config.sizes[name]) {
    const size = config.sizes[name];
    return { name, query: `size=${name}`, viewport: { width: size.width, height: size.height }, scale: size.pixelRatio };
  }
  if (name === '3840x2160') return { name, query: '', viewport: { width: 1920, height: 1080 }, scale: 2 };
  if (name === '1920x1080') return { name, query: '', viewport: { width: 1920, height: 1080 }, scale: 1 };
  if (name === '960x540') return { name, query: '', viewport: { width: 1920, height: 1080 }, scale: 0.5 };
  const found = /^(\d+)x(\d+)$/.exec(name);
  if (!found) throw new Error(`Not a size: ${name}. Use desktop, ipad, iphone, 3840x2160 or WxH.`);
  return { name, query: '', viewport: { width: Number(found[1]), height: Number(found[2]) }, scale: 1 };
}

/**
 * A fresh page on the built app in capture, at one format. Fails on any call outside the page's own files.
 * `init` is a script run in the page before any of its own (a check's own probe; the app's files are not changed).
 * Every capture carries the compile read (tools/lib/links.mjs), before `init`: a program that did not compile or
 * link is in `errors` with the driver's own words and which program it was, and `links()` gives the whole list.
 */
export async function openCapture(browser, origin, format, extraQuery = '', route = '', init = null) {
  const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: format.scale });
  await context.addInitScript(LINK_HOOK);
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const outside = [];
  const errors = [];
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(origin) && !url.startsWith('data:') && !url.startsWith('blob:')) outside.push(url);
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  const query = ['mode=capture', format.query, extraQuery].filter(Boolean).join('&');
  await page.goto(`${origin}/?${query}${route ? `#/${route}` : ''}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready), null, { timeout: 60000 });
  await page.evaluate(() => window.drawn.ready);
  return { page, context, outside, errors, links: () => readLinks(page), close: () => context.close() };
}

/** Runs `work` with a browser and a server, and closes both whatever happens. */
export async function withApp(work, flags = LAUNCH_FLAGS) {
  const server = await serveDist();
  const { browser, executablePath, version } = await launch(flags);
  try {
    return await work({ browser, origin: server.origin, executablePath, version });
  } finally {
    await browser.close();
    await server.close();
  }
}
