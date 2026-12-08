// The preloader on the page (fault 154; src/app/preloader.ts, src/app/ground.ts, index.html's cover; the lead's
// rulings of Dec 6, 2026, 10:48 PM MT). The unit tests are tests/frame-preloader.test.ts. Not part of `npm run test`
// (a browser). On each of the three layouts, two launches of a visitor's page of Now on fixed data:
//   an opening   a fresh device: the ground is the opening's blue, and the cover goes at once at the first frame shown.
//   none         the same device again inside 30 minutes: the ground is the hour's sky the first visit kept, and the
//                first frame comes over it by a fade.
// Each launch is watched from the first paint: a still and a read of the page, over and over, until one beat after
// the cover has gone. Five stills are kept (the first paint, the bar nearest its middle, the last of the preloader,
// the first frame, one beat on) and written to out/work/preloader/, with every file the page took before its first
// frame and the bytes of each (kit/03-METHOD.md line 365). ASSERTED: the first paint has the cover in the ruled
// ground, twice over (the lead's ruling of Dec 8, 2026, 8:31 AM MT): by the page's word, at the first read made at
// or after the page's own first-paint entry (a read before it can come before the page's one inline line has set
// the ground: it is printed with its time and not judged); and by the picture, the still taken at the first read of
// all, at `GROUND_POINTS`, so a first paint in another ground cannot pass; the bar's fill never moves back and stood full when the cover went (its end is its list met, not a
// clock: the lead's ruling of Dec 7, 2026, 3:38 AM MT); the first frame's draw asked the card for no program (fault
// 169: every program it needs is made behind the cover, a slice at a time); the cover goes, and the page is not
// shown under it before; no error and no call outside. The steps of colour between the stills are worked out of the stills by
// `python3 tests/preloader-steps.py` and are a measure, not a pass. Every address names its view; each device is fresh.
import { mkdirSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { join } from 'node:path';
import { ROOT, readJson } from '../tools/lib/facts.mjs';
import { withApp } from '../tools/lib/browser.mjs';

const OUT = join(ROOT, 'out', 'work', 'preloader');
mkdirSync(OUT, { recursive: true });
const config = readJson('config/showcase.json');
const SIZES = (process.env.PRELOADER_SIZES ?? 'desktop,ipad,iphone').split(',');
const BEAT_MS = config.motion.liveBeatSeconds * 1000;
const WAIT_MS = 300000;
const OPENING_BLUE = 'rgb(11, 31, 74)';
/** Where the first still's ground is judged, shares of the frame: left of the hairline, near the top, above the middle, near the foot. */
const GROUND_POINTS = [[0.25, 0.05], [0.25, 0.3], [0.25, 0.9]];
/** How far a channel of the still may stand from the ground's own, of 255. */
const GROUND_NEAR = 3;
const failures = [];
const record = { flags: 'tools/lib/browser.mjs LAUNCH_FLAGS', beatMs: BEAT_MS, launches: {} };
const check = (ok, text) => {
  if (!ok) failures.push(text);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
};

/**
 * Before any script of the page: the programs the card is asked for are counted. `__programsAfterList`: those asked
 * for once the warm-up's first list was over and outside any slice of the second; `__programsInFirstFrame`: those of
 * them asked for before a frame had been drawn (fault 169: the first frame's draw should ask for none).
 */
function countPrograms() {
  window.__programs = 0;
  window.__programsAfterList = 0;
  window.__programsInFirstFrame = 0;
  const own = WebGL2RenderingContext.prototype.createProgram;
  WebGL2RenderingContext.prototype.createProgram = function (...args) {
    window.__programs += 1;
    try {
      const warm = window.drawn && window.drawn.warm ? window.drawn.warm() : null;
      if (warm && warm.ended && warm.listed.length > 0 && warm.meeting === null && warm.after.meeting === null) {
        window.__programsAfterList += 1;
        if (window.drawn.info().framesDrawn === 0) window.__programsInFirstFrame += 1;
      }
    } catch { /* counted above */ }
    return own.apply(this, args);
  };
}

/** A still's pixels: a PNG of 8 bits a channel, RGB or RGBA, not interlaced (what the browser's screenshot is). */
function pixelsOf(png) {
  let at = 8, width = 0, height = 0, channels = 0;
  const parts = [];
  while (at < png.length) {
    const length = png.readUInt32BE(at), type = png.toString('latin1', at + 4, at + 8), data = png.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0); height = data.readUInt32BE(4); channels = data[9] === 6 ? 4 : data[9] === 2 ? 3 : 0;
      if (data[8] !== 8 || channels === 0 || data[12] !== 0) throw new Error('a still of a kind this check does not read');
    }
    if (type === 'IDAT') parts.push(data);
    at += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(parts)), row = width * channels, out = Buffer.alloc(row * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (row + 1)], from = y * (row + 1) + 1, to = y * row;
    for (let i = 0; i < row; i++) {
      const left = i >= channels ? out[to + i - channels] : 0, up = y > 0 ? out[to + i - row] : 0, corner = i >= channels && y > 0 ? out[to + i - row - channels] : 0;
      const near = Math.abs(up - corner) <= Math.abs(left - corner) && Math.abs(up - corner) <= Math.abs(left + up - 2 * corner) ? left : Math.abs(left - corner) <= Math.abs(left + up - 2 * corner) ? up : corner;
      out[to + i] = (raw[from + i] + [0, left, up, (left + up) >> 1, near][filter]) & 255;
    }
  }
  return { width, height, at: (x, y) => [0, 1, 2].map((c) => out[(y * width + x) * channels + c]) };
}

/** The ground's own colour at a share of the frame's height: one colour, or the line of a `linear-gradient(a, b P%)` down the frame. */
function groundAt(ground, share) {
  const parts = /^linear-gradient\(rgb\((\d+), (\d+), (\d+)\), rgb\((\d+), (\d+), (\d+)\) (\d+)%\)$/.exec(ground) ?? /^rgb\((\d+), (\d+), (\d+)\)$/.exec(ground);
  if (!parts) return null;
  const n = parts.slice(1).map(Number);
  if (n.length === 3) return n;
  const t = Math.min(1, share / (n[6] / 100));
  return [0, 1, 2].map((c) => n[c] + (n[c + 3] - n[c]) * t);
}

/** What the page says of its cover and its preloader, at any moment from the first paint on. */
const readPage = () => {
  const cover = document.getElementById('pre');
  const bar = cover ? cover.querySelector('b') : null;
  const root = document.getElementById('root');
  let pre = null;
  let frames = null;
  try { pre = window.drawn && window.drawn.preloader ? window.drawn.preloader() : null; } catch { pre = null; }
  try { frames = window.drawn && window.drawn.info ? window.drawn.info().framesDrawn : null; } catch { frames = null; }
  const paint = performance.getEntriesByType('paint').find((entry) => entry.name === 'first-paint');
  return {
    at: performance.now(),
    cover: cover !== null,
    ground: cover ? getComputedStyle(cover).backgroundImage !== 'none' ? getComputedStyle(cover).backgroundImage : getComputedStyle(cover).backgroundColor : null,
    left: cover ? Number(getComputedStyle(cover).opacity) : 0,
    barFill: bar ? Number((/scaleX\(([\d.]+)\)/.exec(bar.style.transform) ?? [0, 0])[1]) : null,
    rootShown: root ? root.style.visibility !== 'hidden' : null,
    fill: pre ? pre.fill : null,
    met: pre ? pre.met.length : null,
    listed: pre ? pre.listed.length : null,
    frames,
    programs: window.__programs ?? null,
    programsAfterList: window.__programsAfterList ?? null,
    programsInFirstFrame: window.__programsInFirstFrame ?? null,
    firstPaintMs: paint ? paint.startTime : null,
    kept: (() => { try { return { visited: localStorage.getItem('visited'), ground: localStorage.getItem('ground') }; } catch { return null; } })(),
  };
};

await withApp(async ({ browser, origin, version }) => {
  record.browser = await version;
  for (const size of SIZES) {
    const preset = config.sizes[size];
    const context = await browser.newContext({ viewport: { width: preset.width, height: preset.height }, deviceScaleFactor: 1 });
    const address = '/index.html?data=showcase#/now';
    for (const launch of ['opening', 'none']) {
      const where = `${size}, ${launch === 'opening' ? 'a launch with an opening' : 'a launch with none'} ${address}`;
      const page = await context.newPage();
      await page.addInitScript(countPrograms);
      const problems = [];
      const files = [];
      page.on('console', (message) => { if (message.type() === 'error') problems.push(`console: ${message.text()}`); });
      page.on('pageerror', (error) => problems.push(`page: ${error}`));
      page.on('request', (request) => {
        const target = request.url();
        if (!target.startsWith(origin) && !target.startsWith('data:') && !target.startsWith('blob:')) problems.push(`outside call: ${target}`);
      });
      // Each file's bytes as the host sent them, with the page's own time it had ended.
      const session = await context.newCDPSession(page);
      await session.send('Network.enable');
      const asked = new Map();
      session.on('Network.requestWillBeSent', (event) => asked.set(event.requestId, event.request.url));
      session.on('Network.loadingFinished', (event) => {
        const url = asked.get(event.requestId) ?? '?';
        if (url.startsWith(origin)) files.push({ file: url.slice(origin.length), bytes: event.encodedDataLength, endedWall: Date.now() });
      });
      const wallFrom = Date.now();
      await page.goto(`${origin}${address}`, { waitUntil: 'commit' });
      const reads = [];
      let goneAt = null;
      for (;;) {
        let before;
        try { before = await page.evaluate(readPage); } catch { continue; }
        const shot = await page.screenshot({ type: 'png' });
        const after = await page.evaluate(readPage);
        reads.push({ before, after, shot, wall: Date.now() - wallFrom });
        if (goneAt === null && !before.cover) goneAt = before.at;
        if (goneAt !== null && before.at - goneAt >= BEAT_MS * 1.25) break;
        if (Date.now() - wallFrom > WAIT_MS) break;
      }
      const stood = (one) => one.before.cover && one.after.cover && one.before.left === 1 && one.after.left === 1;
      const standing = reads.filter(stood);
      const gone = reads.filter((one) => !one.before.cover);
      const first = reads[0];
      check(goneAt !== null, `${where}: the cover went (${reads.length} reads in ${reads.at(-1).wall} ms)`);
      // The page's word: the first read made at or after the page's own first-paint entry. A read before it is printed, not judged.
      const painted = reads.find((one) => one.before.firstPaintMs !== null && one.before.at >= one.before.firstPaintMs) ?? null;
      if (painted !== first) console.log(`     LOGGED: the first read of all came ${first.before.at.toFixed(0)} ms into the page, before the page held its first-paint entry (the paint at ${painted ? `${painted.before.firstPaintMs.toFixed(0)} ms` : 'no read'}), and found the ground ${first.before.ground}`);
      const kept = first.before.kept;
      const wanted = launch === 'opening' ? OPENING_BLUE : kept && /^linear-gradient\(rgb\(\d+, \d+, \d+\), rgb\(\d+, \d+, \d+\) \d+%\)$/.test(kept.ground ?? '') ? kept.ground : null;
      check(painted !== null && painted.before.cover && painted.before.left === 1 && wanted !== null && painted.before.ground === wanted, `${where}: the first read at or after the first paint finds the cover whole, in the ruled ground (${painted ? `${painted.before.ground}, read ${painted.before.at.toFixed(0)} ms into the page, the paint at ${painted.before.firstPaintMs.toFixed(0)} ms` : 'no read after a first paint'})`);
      if (launch === 'none') check(kept !== null && painted !== null && kept.ground === painted.before.ground, `${where}: that ground is the sky the first visit kept (${kept ? kept.ground : 'nothing kept'})`);
      // The picture: the still taken at the first read of all holds that ground, so a first paint in another cannot pass.
      const still = pixelsOf(first.shot);
      const seen = GROUND_POINTS.map(([u, v]) => { const y = Math.floor(v * still.height); return { is: still.at(Math.floor(u * still.width), y), ruled: wanted === null ? null : groundAt(wanted, (y + 0.5) / still.height) }; });
      check(seen.every((one) => one.ruled !== null && one.is.every((value, c) => Math.abs(value - one.ruled[c]) <= GROUND_NEAR)), `${where}: the still taken at the first read of all holds the ruled ground at ${GROUND_POINTS.length} points (${seen.map((one) => `${one.is.join(' ')} for ${one.ruled ? one.ruled.map((value) => value.toFixed(0)).join(' ') : 'no ground'}`).join('; ')}; within ${GROUND_NEAR})`);
      const fills = reads.map((one) => one.before.barFill).filter((fill) => fill !== null);
      check(fills.every((fill, i) => i === 0 || fill >= fills[i - 1]), `${where}: of ${fills.length} reads with the bar the fill never moved back (${[...new Set(fills)].join(', ')})`);
      const under = reads.filter((one) => one.before.cover && one.before.left === 1 && one.before.rootShown === true && (one.before.frames ?? 0) > 0 && one.after.cover && one.after.left === 1 && one.after.rootShown === true);
      check(under.length <= 1, `${where}: the page is not shown under a whole cover for longer than the turn its first frame is shown in (${under.length} reads found it so)`);
      const fading = reads.filter((one) => one.before.cover && one.before.left < 1);
      if (launch === 'none' && gone.length > 0 && standing.length > 0) {
        const fadeMs = gone[0].before.at - standing.at(-1).after.at;
        console.log(`     LOGGED: ${fading.length} reads found the cover fading; from the last whole cover to the first read with none ${fadeMs.toFixed(0)} ms (the fade is ${(0.5 * BEAT_MS).toFixed(0)} ms, carried by the frames)`);
      }
      check(problems.length === 0, `${where}: no error and no call outside (${problems[0] ?? 'none'})`);
      // The five stills.
      const middle = standing.filter((one) => one.before.barFill !== null && one.before.barFill > 0 && one.before.barFill < 1).sort((a, b) => Math.abs(a.before.barFill - 0.5) - Math.abs(b.before.barFill - 0.5))[0] ?? standing[Math.floor(standing.length / 2)] ?? first;
      const last = standing.at(-1) ?? first;
      const firstFrame = gone[0] ?? reads.at(-1);
      const beatOn = gone.find((one) => one.before.at - goneAt >= BEAT_MS) ?? reads.at(-1);
      const stills = { '1-first-paint': first, '2-bar-middle': middle, '3-last-preloader': last, '4-first-frame': firstFrame, '5-one-beat-on': beatOn };
      const told = {};
      for (const [name, one] of Object.entries(stills)) {
        writeFileSync(join(OUT, `${size}-${launch}-${name}.png`), one.shot);
        told[name] = { pageMs: Math.round(one.before.at), barFill: one.before.barFill, cover: one.before.cover, left: one.before.left, frames: one.before.frames, met: one.before.met, listed: one.before.listed };
      }
      // The files, against line 365: before the first paint, and by the preloader's end.
      const end = await page.evaluate(readPage);
      const paintWall = wallFrom + (end.firstPaintMs ?? 0);
      const goneWall = wallFrom + (gone[0] ? gone[0].wall : reads.at(-1).wall);
      const sum = (list) => list.reduce((bytes, one) => bytes + one.bytes, 0);
      const byPaint = files.filter((one) => one.endedWall <= paintWall + 50);
      const byEnd = files.filter((one) => one.endedWall <= goneWall);
      const pre = await page.evaluate(() => window.drawn.preloader());
      const warm = await page.evaluate(() => { const now = window.drawn.warm(); return { done: now.done, listed: now.listed.length, slices: now.slices.length, waits: now.slices.filter((slice) => slice.said === 'wait').length, seconds: now.seconds, longest: now.longest, heard: now.heard, gaveUp: now.gaveUp, leftAtEnd: now.leftAtEnd, after: { done: now.after.done, listed: now.after.listed.length, slices: now.after.slices.length }, frames: now.frames }; });
      console.log(`     LOGGED: first paint ${end.firstPaintMs === null ? '?' : end.firstPaintMs.toFixed(0)} ms; the preloader stood ${pre.stoodSeconds.toFixed(2)} s of the program's clock, fill ${pre.fill}, ${pre.met.length} of ${pre.listed.length} met, unmet ${pre.unmet.length}, past its 8 s ${pre.late}, fade ${pre.fadeSeconds} s, coverMet ${pre.coverMet}`);
      // The cover's end is its list met: the bar stood full by its own count when the cover went.
      check(pre.ended && pre.unmet.length === 0 && pre.coverMet === true, `${where}: the bar stood full when the cover went: every part of its list was met, and the world says so (unmet: ${pre.unmet.join(', ') || 'none'}; coverMet ${pre.coverMet})`);
      // Fault 169: every program the first frame needs is made behind the cover, a slice at a time. Its draw asks for none.
      const framePrograms = end.programsInFirstFrame;
      check(framePrograms === 0, `${where}: the first frame's draw asked the card for no program (${framePrograms}; ${end.programsAfterList} asked for after the first list in all, outside any slice; ${end.programs} when the watch ended)`);
      console.log(`     LOGGED, not asserted (line 308): the first frame's draw held the page ${pre.firstDrawSeconds === null ? '?' : (pre.firstDrawSeconds * 1000).toFixed(0)} ms`);
      console.log(`     LOGGED: the bar stood at ${told['3-last-preloader'].barFill}; reads by fill: ${JSON.stringify(reads.reduce((by, one) => { const key = String(one.before.barFill); (by[key] ??= []).push(Math.round(one.before.at)); return by; }, {})).slice(0, 600)}`);
      console.log(`     LOGGED: warm-up ${warm.done} of ${warm.listed} in ${warm.slices} slices (${warm.waits} said "wait"), ${(warm.seconds * 1000).toFixed(0)} ms; longest ${warm.longest ? `${(warm.longest.seconds * 1000).toFixed(0)} ms (${warm.longest.part})` : 'none'}; heard ${warm.heard.length}${warm.heard.length ? `: ${warm.heard[0]}` : ''}; after the first frame ${warm.after.done} of ${warm.after.listed} filled in ${warm.after.slices} slices, ${warm.frames.room} of ${warm.frames.drawn} frames left room`);
      console.log(`     FILES: ${byPaint.length} files, ${sum(byPaint)} B ended by the first paint; ${byEnd.length} files, ${sum(byEnd)} B by the preloader's end; ${files.length} files, ${sum(files)} B when the watch ended`);
      record.launches[`${size}-${launch}`] = { address, reads: reads.length, stills: told, firstPaintMs: end.firstPaintMs, preloader: pre, warm, framePrograms, programsAfterList: end.programsAfterList, programsAtEnd: end.programs, ground: first.before.ground, kept, byPaint: { files: byPaint.length, bytes: sum(byPaint), list: byPaint.map((one) => [one.file, one.bytes]) }, byEnd: { files: byEnd.length, bytes: sum(byEnd), list: byEnd.map((one) => [one.file, one.bytes]) }, problems };
      // The device is left as a visitor leaves it: the page is closed, and what it kept is read by the launch after.
      await page.close({ runBeforeUnload: true });
    }
    await context.close();
  }
});
writeFileSync(join(OUT, 'record.json'), `${JSON.stringify(record, null, 1)}\n`);
console.log(failures.length === 0 ? `preloader-page: all hold (out/work/preloader/record.json)` : `preloader-page: ${failures.length} FAILED\n${failures.join('\n')}`);
process.exit(failures.length === 0 ? 0 : 1);
