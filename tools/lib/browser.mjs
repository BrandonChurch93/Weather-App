// Opens the built app in this machine's own Chromium, with no window, through
// playwright-core. Nothing here downloads a browser.
import { existsSync, readdirSync, createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { homedir } from 'node:os';
import { extname, join, normalize, relative, resolve, sep } from 'node:path';
import { chromium } from 'playwright-core';
import { noteAsked, runName } from './asked.mjs';
import { watchEnd, withEnd } from './browser-ended.mjs';
import { watchBuild } from './build-mark.mjs';
import { LOST_HOOK, lostWords, readLost } from './drawn-whole.mjs';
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
  // FILM SHOWCASE R37 (Dec 30, 2026): WEATHER_GL=gpu draws on the rented cloud card (ANGLE on EGL, an NVIDIA T4), as the
  // Dec 28 film render did; left out, the list is the software one above, unchanged.
  ...(process.env.WEATHER_GL === 'gpu' ? ['--use-angle=gl-egl', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']),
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

/**
 * Where a browser may stand on a machine, in the order tried: CHROMIUM_PATH, then Playwright's own folder of
 * browsers (the newest build first), then a system one. Playwright keeps its browsers under `~/.cache` on Linux and
 * under `~/Library/Caches` on a Mac, and names the build's folder by the chip (READ in playwright-core 1.65.2,
 * EXECUTABLE_PATHS: `chrome-mac-arm64` and `chrome-mac-x64` hold "Google Chrome for Testing.app"; builds before it
 * held `chrome-mac/Chromium.app`). NOT RUN on a Mac: the Mac's lines here are from that reading alone.
 * `machine` is handed in by the test: `{ env, home, platform, has(path), names(folder) }`.
 */
export function browserCandidates(machine) {
  const { env, home, platform, has, names } = machine;
  const candidates = [];
  if (env.CHROMIUM_PATH) candidates.push(env.CHROMIUM_PATH);
  const caches = env.PLAYWRIGHT_BROWSERS_PATH
    ? [env.PLAYWRIGHT_BROWSERS_PATH]
    : platform === 'darwin'
      ? [join(home, 'Library', 'Caches', 'ms-playwright'), join(home, '.cache', 'ms-playwright')]
      : [join(home, '.cache', 'ms-playwright')];
  const chromeForTesting = ['Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'];
  const chromiumApp = ['Chromium.app', 'Contents', 'MacOS', 'Chromium'];
  for (const cache of caches) {
    if (!has(cache)) continue;
    const builds = names(cache).filter((name) => /^chromium-\d+$/.test(name))
      .sort((a, b) => Number(b.slice(9)) - Number(a.slice(9)));
    for (const build of builds) {
      candidates.push(join(cache, build, 'chrome-linux64', 'chrome'), join(cache, build, 'chrome-linux', 'chrome'));
      candidates.push(join(cache, build, 'chrome-linux-arm64', 'chrome'));
      for (const folder of ['chrome-mac-arm64', 'chrome-mac-x64', 'chrome-mac']) {
        candidates.push(join(cache, build, folder, ...chromeForTesting), join(cache, build, folder, ...chromiumApp));
      }
    }
  }
  candidates.push(
    '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  );
  return candidates;
}

/** This machine's browser: the first of `browserCandidates` that is there. */
export function findBrowser() {
  const candidates = browserCandidates({
    env: process.env, home: homedir(), platform: process.platform, has: existsSync, names: (folder) => readdirSync(folder),
  });
  const found = candidates.find((path) => existsSync(path));
  if (found) return found;
  throw new Error(`No Chromium found on this machine. Set CHROMIUM_PATH. Tried:\n${candidates.join('\n')}`);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm',
};

// What this process's servers of dist/ sent, by path alone, for the log of what the build's pages asked (./asked.mjs,
// `npm run unasked`): written once, when the process ends, under the run's own words; a run that ends red is entered
// with its exit code, so a walk that failed is never read as the whole walk. A run stopped by a signal writes nothing.
const asked = new Set();
const missing = new Set();
let noted = false;
function noteAtEnd() {
  if (noted) return;
  noted = true;
  process.once('exit', (code) => noteAsked(DIST, asked, missing, { run: code === 0 ? runName() : `${runName()} (exit ${code})` }));
}

/** Serves dist/ on this machine only. Every path that is not a file gets the app, as the host will do. */
export function serveDist() {
  if (!existsSync(join(DIST, 'index.html'))) throw new Error('dist/ is not built. Run `npm run build` first.');
  noteAtEnd();
  const server = createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
    let file = join(DIST, path);
    if (!file.startsWith(DIST) || !existsSync(file) || statSync(file).isDirectory()) {
      // A path with a file's ending that the folder does not hold: a page asking for a file that is not shipped.
      // (/favicon.ico is the browser's own ask where a page names no icon, not a page's.)
      if (extname(path) !== '' && path !== `${sep}favicon.ico`) missing.add(path.split(sep).join('/').replace(/^\/+/, ''));
      file = join(DIST, 'index.html');
    }
    asked.add(relative(DIST, file).split(sep).join('/'));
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

/**
 * Starts the browser. Every browser started here is watched to its end (tools/lib/browser-ended.mjs): if its
 * process ends before the tool calls `browser.close()`, how it ended is written to out/work/browser-ended.log and
 * onto the tool's error stream. Nothing is tried again.
 */
export async function launch(flags = LAUNCH_FLAGS) {
  const executablePath = findBrowser();
  const browser = await chromium.launch({ executablePath, headless: true, args: flags });
  watchEnd(browser, flags);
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
 * `mark(info)` gives the mark of the build this page was served (tools/lib/build-mark.mjs): the folder, index.html and
 * every script as the page received them, and the tree's commit where the folder says it. Nothing of it is read until asked.
 * Every capture carries the lost world's hook as well (tools/lib/drawn-whole.mjs, LOST_HOOK): a WebGL context lost on a
 * page that asks for the world is in `errors` when it happens, and `close()` asks once more before the page goes.
 */
export async function openCapture(browser, origin, format, extraQuery = '', route = '', init = null) {
  const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: format.scale });
  await context.addInitScript(LINK_HOOK);
  await context.addInitScript(LOST_HOOK);
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  const outside = [];
  const errors = [];
  const mark = watchBuild(page, origin, DIST);
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(origin) && !url.startsWith('data:') && !url.startsWith('blob:')) outside.push(url);
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  const query = ['mode=capture', format.query, extraQuery].filter(Boolean).join('&');
  await page.goto(`${origin}/?${query}${route ? `#/${route}` : ''}`, { waitUntil: 'load' });
  await waitReady(page, { what: `/?${query}${route ? `#/${route}` : ''} at ${format.name ?? `${format.viewport.width}x${format.viewport.height}`}`, errors });
  const close = async () => {
    // A page that is gone cannot be asked: how it ended is said where the browser's end is (withEnd).
    // Nor is a page whose thread is held waited for: two seconds, then it goes unasked.
    let timer;
    const read = await Promise.race([readLost(page).catch(() => null), new Promise((done) => { timer = setTimeout(() => done(null), 2000); })]);
    clearTimeout(timer);
    const why = lostWords(read);
    if (why) errors.push(why);
    await context.close();
  };
  return { page, context, outside, errors, links: () => readLinks(page), mark, close };
}

/**
 * The longest a page is given to be ready, real seconds: three times the longest ready measured on this card over
 * the tree's addresses on the three sizes, and not under 120 s. MEASURED Dec 7, 2026 on tree 34 at 3ef31b1e, the two
 * cores and the software card: 132 fresh capture pages (the 44 addresses of the compile read's set on Desktop, iPad
 * and iPhone), the longest 2.0 s (iPad, /map?layer=temperature&step=6), the mean 0.8 s; three times that is 6 s, so
 * the limit is the floor. A capture's ready is its type and its data today; when a page meets its doors before it
 * is ready (the frame's list written ahead), ready holds their work and this is to be measured again.
 */
export const READY_LIMIT_SECONDS = 120;

/**
 * What a page that is not ready says of its doors, from `window.drawn.warm()` (src/app/warm.ts, the frame's; its
 * shape as the frame gave it Dec 7, 2026): one read of the list written ahead, `{ listed, done, slices, threw,
 * gaveUp, meeting, ... }`, a slice for each call of a door, in order, `{ part, said: 'done' | 'more' | 'wait' }`.
 * A part is met when its door said done and did not throw. `undefined`: the page has no `warm()`. Any other shape
 * is not guessed at: its own answer is given, cut to 400 characters.
 */
export function warmWords(warm) {
  if (warm === undefined) return 'the page gives no warm()';
  const fits = warm && Array.isArray(warm.listed) && Array.isArray(warm.slices) && warm.slices.every((slice) => slice && typeof slice.part === 'string' && typeof slice.said === 'string');
  if (!fits) return `warm() said ${String(JSON.stringify(warm)).slice(0, 400)}`;
  if (warm.listed.length === 0) return 'no list of doors is written yet (warm().listed is empty)';
  const threw = new Set(Array.isArray(warm.threw) ? warm.threw : []);
  const gaveUp = new Set(Array.isArray(warm.gaveUp) ? warm.gaveUp : []);
  const last = new Map(warm.slices.map((slice) => [slice.part, slice.said]));
  const notMet = warm.listed.filter((part) => last.get(part) !== 'done' || threw.has(part));
  const named = notMet.slice(0, 12).map((part) => `${part}${threw.has(part) ? ' (threw)' : gaveUp.has(part) ? ' (given up)' : ''}`);
  const names = notMet.length === 0 ? 'none' : `${named.join(', ')}${notMet.length > 12 ? ` and ${notMet.length - 12} more` : ''}`;
  // The door: the part whose slice runs now, else the part of the last slice; and how many of its last calls said wait or more.
  const part = typeof warm.meeting === 'string' ? warm.meeting : warm.slices[warm.slices.length - 1]?.part;
  const own = warm.slices.filter((slice) => slice.part === part);
  let calls = 0;
  for (let i = own.length - 1; i >= 0 && own[i].said !== 'done'; i -= 1) calls += 1;
  const door = part === undefined ? 'no door was met' : calls > 0 ? `the door of ${part} said wait or more on its last ${calls} calls` : own.length > 0 ? `the door met last, of ${part}, said done` : `the door of ${part} is being met and has said nothing`;
  return `${door}; ${warm.listed.length - notMet.length} of ${warm.listed.length} listed met; not met: ${names}`;
}

/**
 * Waits for a page's `window.drawn.ready`, `seconds` of the clock on the wall at most (`has`: a call `window.drawn`
 * must carry first, as the film's page's `film`). A page not ready by then ends red by its doors' own words, so a
 * door that waits for ever is named and no capture hangs. A page whose `ready` fails throws the page's own error,
 * as before.
 */
export async function waitReady(page, { seconds = READY_LIMIT_SECONDS, has = null, what = '', errors = [] } = {}) {
  const began = Date.now();
  const left = () => Math.max(1, seconds * 1000 - (Date.now() - began));
  const within = (work, ms, late) => { let timer; return Promise.race([work, new Promise((done) => { timer = setTimeout(() => done(late), ms); })]).finally(() => clearTimeout(timer)); };
  const LATE = Symbol('late');
  const red = (words) => new Error(`the page was not ready in ${seconds} s: ${words}${what ? `. Address: ${what}` : ''}${errors.length > 0 ? `. The page's first error: ${String(errors[0]).slice(0, 300)}` : ''}`);
  const made = await page.waitForFunction((call) => Boolean(window.drawn && window.drawn.ready && (!call || typeof window.drawn[call] === 'function')), has, { timeout: left() }).then(() => true, (error) => (/Timeout/.test(String(error)) ? false : Promise.reject(error)));
  if (!made) throw red(has ? `it made no window.drawn with ${has}()` : 'it made no window.drawn');
  const ready = page.evaluate(() => window.drawn.ready.then(() => true));
  ready.catch(() => undefined);
  if ((await within(ready, left(), LATE)) !== LATE) return;
  const warm = await within(page.evaluate(() => (typeof window.drawn.warm === 'function' ? window.drawn.warm() : undefined)).then((answer) => ({ answer }), (error) => ({ error })), 5000, LATE);
  throw red(warm === LATE ? 'the page did not answer when asked for warm() (its thread is held)' : warm.error ? `warm() threw ${String(warm.error).slice(0, 300)}` : warmWords(warm.answer));
}

/**
 * Runs `work` with a browser and a server, and closes both whatever happens. An error of `work` goes through as
 * it was thrown, with one line added where the browser ended under it (how: tools/lib/browser-ended.mjs) or where
 * a page was closed and the browser still ran.
 */
export async function withApp(work, flags = LAUNCH_FLAGS) {
  const server = await serveDist();
  const { browser, executablePath, version } = await launch(flags);
  try {
    return await work({ browser, origin: server.origin, executablePath, version });
  } catch (error) {
    throw await withEnd(browser, error);
  } finally {
    await browser.close();
    await server.close();
  }
}
