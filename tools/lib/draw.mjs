// Draws a list of frames of the built app in capture, each to a PNG with its
// record beside it (npm run unit, npm run seq). A frame whose record still
// matches is left; the run stops cleanly at its limit so it can be run again.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, relative } from 'node:path';
import { formatFor, launch, openCapture, waitReady, withApp, LAUNCH_FLAGS, READY_LIMIT_SECONDS } from './browser.mjs';
import { ROOT, sha256 } from './facts.mjs';
import { recordOf, writeJson } from './record.mjs';
import { mustBeWhole } from './build-mark.mjs';
import { mustBeDrawn } from './drawn-whole.mjs';
import { FILM_ADDRESS, FILM_BUILD, builtHashOf, filmHash, partOf, reusable, reuseKey, stepAt } from './judged.mjs';

/** Exit code of a run that stopped at its limit with frames still owed. */
export const MORE_TO_DO = 75;

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };

/** Serves the film's page from out/work/film-build/ (D28: the film's own build, never dist/). */
function serveFilm() {
  filmHash();
  const server = createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
    let file = join(FILM_BUILD, path);
    if (!file.startsWith(FILM_BUILD) || !existsSync(file) || statSync(file).isDirectory()) file = join(FILM_BUILD, 'film.html');
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(response);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ origin: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((done) => server.close(done)) }));
  });
}

/** A fresh page on the film's page in capture, at one of its three frames. */
async function openFilm(browser, origin, format) {
  const context = await browser.newContext({ viewport: format.viewport, deviceScaleFactor: format.scale });
  const page = await context.newPage();
  const outside = [];
  const errors = [];
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(origin) && !url.startsWith('data:') && !url.startsWith('blob:')) outside.push(url);
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${origin}${FILM_ADDRESS}`, { waitUntil: 'load' });
  // The film's page was given 180 s to make its `film`; it keeps them where the limit of a page's ready is shorter.
  await waitReady(page, { seconds: Math.max(READY_LIMIT_SECONDS, 180), has: 'film', what: `${FILM_ADDRESS} at ${format.name ?? `${format.viewport.width}x${format.viewport.height}`}`, errors });
  return { page, context, outside, errors, close: () => context.close() };
}

/** A step of `before` on the page: a call on `window.drawn`, a dotted name walked (`touch.hover`). Answers the page's own word where the call is not there. */
const callBefore = (page, step) => page.evaluate(async ({ call, args }) => {
  const names = call.split('.');
  let holder = window.drawn;
  for (const name of names.slice(0, -1)) holder = holder?.[name];
  if (typeof holder?.[names[names.length - 1]] !== 'function') return `window.drawn.${call} is ${typeof holder?.[names[names.length - 1]]} on this page`;
  await holder[names[names.length - 1]](...args);
  return null;
}, step);

/**
 * jobs: [{ what, draw: { size, scale, route, query, before, page?, count?, move?, steps?, notDrawable? }, frame, png, record, ownPage, extra }].
 * `ownPage` frames get a fresh page each (a still); the others share one page a run, in order (a run of frames).
 * A frame is drawn by its number (`frame(n)`); a row with a `move` by `setMove(move, null, bars)` and a part with
 * `steps` by `setAddress(address, null, bars)`, with the bars the runtime itself gives that frame; a row of the
 * film's page by `frame(n)` or, with `count: "prompt"`, `promptFrame(n)` there.
 * Returns { asked, kept, drawn, owed, notDrawable, stopped, seconds }: `notDrawable` holds the rows the page cannot
 * draw as asked, each with the words for it; they are not drawn and not owed.
 */
export async function drawFrames(config, jobs, { minutes, fresh = false, say = console.log }) {
  const notDrawable = [];
  const refused = new Map();
  const refuse = (job, words) => {
    if (!notDrawable.some((one) => one.what === job.what)) notDrawable.push({ what: job.what, words });
    say(`  ${job.what}: NOT DRAWABLE: ${words}`);
  };
  // A row its own words mark as not drawable is not asked of the page.
  const asked = jobs.filter((job) => {
    if (job.draw.notDrawable) refuse(job, `the row says: ${job.draw.notDrawable}`);
    return !job.draw.notDrawable;
  });
  for (const job of asked) job.key = reuseKey(job.draw, job.frame);
  const owed = asked.filter((job) => fresh || !reusable(job.png, job.record, job.key));
  const began = process.hrtime.bigint();
  const since = () => Number(process.hrtime.bigint() - began) / 1e9;
  const builds = [...new Set(asked.map((job) => (job.draw.page === 'film' ? 'film page' : 'built app')))];
  say(`  ${builds.map((name) => `${name} ${builtHashOf({ page: name === 'film page' ? 'film' : 'app' }).slice(0, 12)}`).join(', ')}; ${jobs.length} frames asked, ${asked.length - owed.length} kept, ${owed.length} to draw${notDrawable.length ? `, ${jobs.length - asked.length} not drawable by their rows` : ''}; limit ${minutes} min`);
  let drawn = 0;
  let stopped = false;
  // The bars of a frame are the runtime's own: `frame(n)` sets them and `info().motionTime` gives them. Read once a frame number.
  const barsOf = new Map();
  const run = async ({ browser, origin, executablePath, version }, list, film) => {
    const open = async (draw) => {
      if (film) return openFilm(browser, origin, formatFor(config, draw.size));
      const app = await openCapture(browser, origin, { ...formatFor(config, draw.size), scale: draw.scale }, draw.query, draw.route);
      for (const step of draw.before ?? []) {
        const missing = await callBefore(app.page, step);
        if (missing) app.cannot = `a "before" step cannot be made: ${missing}`;
      }
      return app;
    };
    // Does the page know the row's `diag`? It echoes any word in `info().diagnostic`, so the tool asks the pixels:
    // a view the page does not know is drawn exactly as no view at all.
    const knows = async (app, job) => {
      if (app.cannot) return app.cannot;
      if (app.asked !== undefined) return app.asked;
      app.asked = null;
      const diag = /(?:^|&)diag=([^&]*)/.exec(job.draw.query ?? '')?.[1];
      if (film || !diag) return null;
      const read = async (name) => page.evaluate(async ({ name, n }) => {
        await window.drawn.setDiagnostic(name);
        await window.drawn.frame(n);
        return { hash: await window.drawn.pixelHash(), view: window.drawn.info().world?.view ?? null, diagnostic: window.drawn.info().diagnostic };
      }, { name, n: job.frame });
      const { page } = app;
      const without = await read(null);
      const withIt = await read(diag);
      if (without.hash === withIt.hash) {
        app.asked = `the page does not know diag=${diag}: info().diagnostic echoes ${JSON.stringify(withIt.diagnostic)}, info().world.view is ${JSON.stringify(withIt.view)}, and frame ${job.frame} is drawn pixel for pixel as with no diag (${withIt.hash.slice(0, 12)})`;
      }
      return app.asked;
    };
    const write = async (app, job) => {
      const started = process.hrtime.bigint();
      const { page } = app;
      const words = await knows(app, job);
      if (words) {
        refused.set(job, words);
        refuse(job, words);
        return;
      }
      let bars = null;
      let how;
      if (film && job.draw.count === 'prompt') {
        await page.evaluate((n) => window.drawn.promptFrame(n), job.frame);
        how = `promptFrame(${job.frame})`;
      } else if (film || (!job.draw.move && !job.draw.steps)) {
        await page.evaluate((n) => window.drawn.frame(n), job.frame);
        how = `frame(${job.frame})`;
      } else {
        if (!barsOf.has(job.frame)) barsOf.set(job.frame, await page.evaluate(async (n) => { await window.drawn.frame(n); return window.drawn.info().motionTime; }, job.frame));
        bars = barsOf.get(job.frame);
        if (job.draw.move) {
          await page.evaluate(({ move, at }) => window.drawn.setMove(move, null, at), { move: job.draw.move, at: bars });
          how = `setMove(${JSON.stringify(job.draw.move)}, null, ${bars})`;
        } else {
          const part = partOf(job.clip, job.frame);
          // The row's own address (its size among its words, as the page was opened) with the stepped word added.
          const query = [formatFor(config, job.draw.size).query, job.draw.query, `${job.draw.steps.word}=${stepAt(part, job.frame)}`].filter(Boolean).join('&');
          const address = `/${job.draw.route}?${query}`;
          await page.evaluate(({ to, at }) => window.drawn.setAddress(to, null, at), { to: address, at: bars });
          how = `setAddress(${JSON.stringify(address)}, null, ${bars})`;
        }
      }
      const info = await page.evaluate(() => window.drawn.info());
      const pixelSha256 = film ? null : await page.evaluate(() => window.drawn.pixelHash());
      await page.screenshot({ path: job.png, type: 'png' });
      if (app.errors.length > 0) throw new Error(`The page threw at ${job.what}: ${app.errors.join('; ')}`);
      if (app.outside.length > 0) throw new Error(`An outside call at ${job.what}: ${app.outside.join(', ')}`);
      // A still with no world fails (./drawn-whole.mjs): the run ends here, the still named, and no record is written, so the
      // frame is owed again and never kept. The film's page is not the app's world and gives no pixel hash: it is not asked.
      if (!film) mustBeDrawn(relative(ROOT, job.png), info, pixelSha256);
      const seconds = Number(process.hrtime.bigint() - started) / 1e9;
      const fileSha256 = sha256(readFileSync(job.png));
      const asks = { size: job.draw.size, scale: job.draw.scale, route: job.draw.route, query: job.draw.query, before: job.draw.before ?? [], frame: job.frame };
      // The mark of the build the page was served (./build-mark.mjs): in the record, and the run ends by one that is not whole.
      // The film's page is another build with its own mark (`filmBuild`); it has no `mark()`.
      const build = app.mark ? await app.mark(info) : null;
      // The record holds nothing that differs between two runs of the same input: the seconds go to the log.
      writeJson(job.record, recordOf(info, {
        what: job.what, file: relative(ROOT, job.png), fileSha256, pixelSha256, reuseKey: job.key, distHash: builtHashOf(job.draw),
        asked: film || job.draw.move || job.draw.steps ? { ...asks, page: film ? 'film' : 'app', count: job.draw.count ?? 'film', move: job.draw.move ?? null, steps: job.draw.steps ?? null, part: job.draw.part ?? null } : asks,
        ...(film ? { screenshotSha256: fileSha256, film: info.film ?? null, filmBuild: filmHash() } : {}),
        ...(how.startsWith('frame(') && !film ? {} : { drawnBy: how, bars, address: info.address ?? null, move: info.move ?? null }),
        // The events running in the frame and those its drawers were handed: the proof that a cued event (a `before` step) played.
        events: info.events ?? [], eventsDrawn: info.eventsDrawn ?? [],
        ...job.extra, browser: { executablePath, version, flags: LAUNCH_FLAGS }, outsideCalls: app.outside.length, pageErrors: app.errors.length,
        ...(build ? { build } : {}),
      }));
      if (build) mustBeWhole(build);
      drawn += 1;
      const filmWords = film ? `, info().film ${JSON.stringify(info.film)}, screenshot ${fileSha256.slice(0, 12)}` : `, pixels ${pixelSha256.slice(0, 12)}`;
      const format = formatFor(config, job.draw.size);
      const sizeWords = film ? `${Math.round(format.viewport.width * format.scale)}x${Math.round(format.viewport.height * format.scale)} film page` : `${info.format.pixelWidth}x${info.format.pixelHeight} ${info.tier}`;
      say(`  ${job.what}: ${sizeWords}, ${how.length > 90 ? `${how.slice(0, 90)}...` : how}, ${seconds.toFixed(1)} s${filmWords}, stand-ins ${info.standIns}`);
    };
    let shared = null;
    let sharedOf = null;
    try {
      for (const job of list) {
        if (since() > minutes * 60) {
          stopped = true;
          break;
        }
        if (job.ownPage) {
          const app = await open(job.draw);
          try {
            await write(app, job);
          } finally {
            await app.close();
          }
        } else {
          if (shared && sharedOf !== job.draw) {
            await shared.close();
            shared = null;
          }
          if (!shared) {
            shared = await open(job.draw);
            sharedOf = job.draw;
          }
          await write(shared, job);
        }
      }
    } finally {
      if (shared) await shared.close();
    }
  };
  const appJobs = owed.filter((job) => job.draw.page !== 'film');
  const filmJobs = owed.filter((job) => job.draw.page === 'film');
  if (appJobs.length > 0) await withApp((app) => run(app, appJobs, false));
  if (filmJobs.length > 0 && !stopped) {
    // One browser at a time: the film's page is opened after the app's is closed.
    const server = await serveFilm();
    const { browser, executablePath, version } = await launch();
    try {
      await run({ browser, origin: server.origin, executablePath, version }, filmJobs, true);
    } finally {
      await browser.close();
      await server.close();
    }
  }
  const left = asked.filter((job) => !refused.has(job) && !reusable(job.png, job.record, job.key));
  return { asked: jobs.length, kept: asked.length - owed.length, drawn, owed: left, notDrawable, stopped, seconds: since() };
}
