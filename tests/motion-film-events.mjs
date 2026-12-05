// node tests/motion-film-events.mjs [--real]
// The film's fast run (kit/spec/FILM.md, bar 40: four shots on the four beats, smoke, ice, dust, heavy_rain) on the
// film page itself, with the film's own cues handed to the runtime: `info().eventsDrawn`, what the frame's drawers
// are handed, holds an event only on the kind it names. A cue of one shot still running when the cut brings the
// next kind stays in `info().events` and reaches no drawer.
// The film page is built by the film's own tool (`npm run film -- --build-only --standins`: the events are the
// runtime's and do not depend on who draws; `--real` builds it through the world's pipeline instead).
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { launch } from '../tools/lib/browser.mjs';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { steps } from './motion-steps.mjs';

/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 10;
const { failures, check, lap } = steps(LIMIT_MINUTES);
const real = process.argv.includes('--real');
const FILM_BUILD = join(ROOT, 'out', 'work', 'film-build');
/** The film page's own size (tools/film.mjs, SIZE): 1920 x 1080 CSS px drawn at half scale. */
const PAGE = { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5 };
/** The frames looked at in each shot of the run: its first, three inside it, its last. */
const SHARES = [0, 0.25, 0.5, 0.75];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };

execFileSync('node', ['tools/film.mjs', '--build-only', ...(real ? [] : ['--standins'])], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
lap(`the film page built (${real ? "through the world's pipeline" : 'stand-in drawer'})`);
const server = createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
  let file = join(FILM_BUILD, path);
  if (!file.startsWith(FILM_BUILD) || !existsSync(file) || statSync(file).isDirectory()) file = join(FILM_BUILD, 'film.html');
  response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(file).pipe(response);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const { browser } = await launch();
try {
  const context = await browser.newContext(PAGE);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${origin}/film.html?mode=capture&size=desktop`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.drawn && typeof window.drawn.film === 'function'), null, { timeout: 180000 });
  await page.evaluate(() => window.drawn.ready);
  const film = await page.evaluate(() => window.drawn.film());
  lap('the film page ready');
  check(film.events.handedToTheApp.cues === true, `the film hands its cues to the runtime (${film.events.cues.length} cues)`);
  const cutList = readJson('cut/CUTLIST.json');
  const run = cutList.shots.filter((shot) => /^closeups:run\d?$/.test(shot.starts_on));
  check(run.length === 4 && run.every((shot) => shot.beats === 1), `the fast run is four shots of one beat: ${run.map((shot) => `${shot.kind} ${shot.from_frame}`).join(', ')}`);

  const seen = [];
  for (const shot of run) {
    const frames = [...SHARES.map((share) => shot.from_frame + Math.floor(share * shot.frames)), shot.to_frame - 1];
    for (const n of frames) {
      const at = await page.evaluate(async (frame) => {
        await window.drawn.frame(frame);
        const info = window.drawn.info();
        return { address: window.drawn.filmState(frame).address, events: info.events ?? null, eventsDrawn: info.eventsDrawn ?? null };
      }, n);
      seen.push({ shot, n, ...at });
    }
    lap(`shot ${shot.shot} (${shot.kind}): ${frames.length} frames`);
  }
  check(seen.every((one) => Array.isArray(one.events) && Array.isArray(one.eventsDrawn)), "every frame of the run: info() carries `events` and `eventsDrawn`");
  check(seen.every((one) => typeof one.address === 'string' && one.address.includes(`kind=${one.shot.kind}`)), 'every frame of the run shows the app on the kind its shot names');
  const same = (a, b) => a.name === b.name && a.on === b.on && a.startBars === b.startBars && a.by === b.by;
  check(seen.every((one) => one.eventsDrawn.every((drawn) => one.events.some((event) => same(drawn, event)))), '`eventsDrawn` holds nothing that is not in `events`');
  check(seen.every((one) => one.eventsDrawn.every((drawn) => drawn.on === null || drawn.on === one.shot.kind)), 'every event handed to the drawers is on the kind the frame draws, or names none');
  check(seen.every((one) => one.events.filter((event) => event.on === null || event.on === one.shot.kind).every((event) => one.eventsDrawn.some((drawn) => same(drawn, event)))), 'and every event on the kind drawn is handed to them');
  check(seen.every((one) => one.events.every((event) => event.by !== 'schedule')), "the natural schedule is held off through the run: no event is the schedule's");
  // Each shot's own cue reaches its drawer on the shot's first frame.
  for (const shot of run) {
    const cue = film.events.cues.find((one) => one.cue === shot.starts_on);
    const first = seen.find((one) => one.shot === shot);
    const told = first.eventsDrawn.map((one) => `${one.name} on ${one.on}`).join(', ') || 'nothing';
    check(Boolean(cue) && first.eventsDrawn.some((one) => one.name === cue.name && one.by === 'cue' && one.on === shot.kind), `${shot.starts_on}: ${cue ? cue.name : 'no cue'} on ${shot.kind} reaches the drawers on the cut's own frame (${told})`);
  }
  // The case the rule is for: an event of an earlier shot still running after the cut, kept from the drawers.
  const kept = seen.filter((one) => one.events.some((event) => event.on !== null && event.on !== one.shot.kind && !event.waiting));
  for (const one of kept.filter((frame, i) => i === 0 || frame.shot !== kept[i - 1].shot)) {
    const others = one.events.filter((event) => event.on !== null && event.on !== one.shot.kind && !event.waiting);
    console.log(`frame ${one.n} (${one.shot.kind}): still running ${others.map((event) => `${event.name} on ${event.on} at share ${event.share.toFixed(3)}`).join(', ')}; handed to the drawers: ${one.eventsDrawn.map((event) => `${event.name} on ${event.on}`).join(', ') || 'nothing'}`);
  }
  check(kept.length > 0, `the case exists on the run: ${kept.length} of ${seen.length} frames hold an event of another kind in \`events\``);
  check(kept.every((one) => one.eventsDrawn.every((drawn) => drawn.on === null || drawn.on === one.shot.kind)), 'and on none of them does it reach a drawer');
  check(errors.length === 0, `no page error (${errors.length})`);
  await context.close();
} finally {
  await browser.close();
  await new Promise((done) => server.close(done));
}
console.log(failures.length === 0 ? 'motion-film-events: pass' : `motion-film-events: ${failures.length} FAIL`);
process.exit(failures.length === 0 ? 0 : 1);
