// The kit's recorded sweep at the film's rate (kit/spec/SCREENS.md line 66: "a recorded sweep from 393 x 852 to
// 1408 x 792 px over 8 beats, in two size steps as in the film's part `sizes` (iPhone to iPad at 1194 x 834 px, then
// iPad to Desktop), has no frame in which a text block jumps more than 40 px from the frame before"; line 65, R05:
// the tab pill, each of the four readings, each hour "keeps one identity across the layouts and travels to its new
// place"; the lead's ruling of Dec 9, 2026, 3:31 AM MT: the sweep is judged at 60 frames a second, the page's clock
// stepped 1/60 s a frame as a recording steps it).
// READ on the built app, a live page (`level=high`, sunny at noon): the window is resized every frame in whole px
// along the sweep (240 frames a size step: 4 beats), the page's one live clock (src/core/liveClock.ts, which reads
// `performance.now`) is stepped 1/60 s a frame, one frame is drawn a size, and every [data-part] is read by name.
// Only the frames round the two flips are drawn (WINDOWS): each window on a page of its own, at rest on the size of
// the frame before it, begun far enough under the boundary that the 24 px of give (R04) is the sweep's own.
// ASSERTED:
//   - each window sees one flip (iPhone to iPad, then iPad to Desktop) and ends at rest;
//   - NO PART SEEN IN TWO FRAMES RUNNING STANDS MORE THAN 40 px FROM WHERE THE FRAME BEFORE HAD IT (line 66);
//   - THE TAB PILL AND EACH OF THE FOUR READINGS ARE SEEN AT THE FLIP'S OWN FRAME (R05: they travel; a part that
//     stood at its new place or came in late would be out of the line above), by their own name or as the part drawn
//     in the form it left (`was:<name>`, src/ui/frame/slide.ts);
//   - A PART DRAWN IN THE FORM IT LEFT begins where the part of its name stood the frame before, within 40 px.
// LOGGED, not asserted: the largest step of each of the 16 parts that step most, and how many frames the pill, the
// readings and the parts in the form they left lie on another part's box (type on type), weighed by how much is seen.
// Not part of `npm run test`. Run alone:  node tests/size-sweep.mjs   (uses dist/, or the build WEATHER_DIST names;
// about 10 minutes). Stills and the readout go to out/work/size-sweep/, or the folder SIZE_SWEEP_OUT names.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../tools/lib/facts.mjs';
import { withApp } from '../tools/lib/browser.mjs';

const OUT = process.env.SIZE_SWEEP_OUT ?? join(ROOT, 'out', 'work', 'size-sweep');
const ADDRESS = 'index.html?level=high#/now?kind=sunny&time=12:00';
/** The sweep's three sizes; frames a size step (4 beats at 60 a second); frames after the last size. */
const STOPS = [[393, 852], [1194, 834], [1408, 792]];
const N = 240, TAIL = 130, TICK = 1000 / 60;
/** The frames drawn: round each flip, from under the boundary's give to past the move's 2 beats. */
const WINDOWS = [{ from: 150, to: 318, was: 'iphone', is: 'ipad' }, { from: 336, to: 520, was: 'ipad', is: 'desktop' }];
/** Stills: the frames after a flip kept. */
const AFTER = [0, 6, 12, 24, 36, 48, 60, 72, 90, 120];
const TRAVEL = ['tab-pill', 'reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun'];
const WAIT_MS = 600000;
mkdirSync(OUT, { recursive: true });
const park = () => {
  // The page's one live clock reads performance.now (src/core/liveClock.ts): it runs until `__freeze()`, then goes on only by `__tick(ms)`.
  const real = performance.now.bind(performance);
  let stood = null;
  performance.now = () => (stood === null ? real() : stood);
  window.__freeze = () => { stood = real(); };
  window.__tick = (ms) => { if (stood !== null) stood += ms; };
  const own = window.requestAnimationFrame.bind(window);
  const kept = [];
  window.__park = false; window.__until = Infinity;
  const frames = () => (window.drawn && window.drawn.info ? window.drawn.info().framesDrawn : 0);
  const ended = () => Boolean(window.drawn && window.drawn.warm && window.drawn.warm().ended);
  window.requestAnimationFrame = (step) => own((at) => {
    if (window.__park && ended() && frames() >= window.__until) { kept.push(step); return; }
    step(at);
  });
  window.__go = (n) => { window.__until = frames() + n; for (const step of kept.splice(0)) own(step); };
};
const read = () => {
  const info = window.drawn.info();
  const round = (n) => Math.round(n * 10) / 10;
  const parts = {};
  for (const element of document.querySelectorAll('[data-part]')) {
    const box = element.getBoundingClientRect();
    let opacity = 1;
    for (let one = element; one && one !== document.body; one = one.parentElement) opacity *= Number(getComputedStyle(one).opacity);
    parts[element.getAttribute('data-part')] = { x: round(box.left), y: round(box.top), w: round(box.width), h: round(box.height), opacity: Math.round(opacity * 1000) / 1000 };
  }
  const move = info.move ?? null;
  const c = document.querySelector('canvas');
  return { frames: info.framesDrawn, layout: info.format ? info.format.layout : null, move: move ? { name: move.name, share: Math.round(move.share * 1000) / 1000 } : null, opening: (info.opening ?? null) !== null, ended: window.drawn.warm().ended, gone: document.getElementById('pre') === null, canvas: c ? [c.width, c.height] : null, parts };
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const sizeAt = (k) => {
  if (k >= 2 * N) return STOPS[2];
  const leg = k < N ? 0 : 1, i = k - leg * N;
  const [aw, ah] = STOPS[leg], [bw, bh] = STOPS[leg + 1];
  return [Math.round(aw + (bw - aw) * i / N), Math.round(ah + (bh - ah) * i / N)];
};
const failures = [];
const say = (ok, text) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`);
  if (!ok) failures.push(text);
};
const runs = [];
const began = Date.now();
for (const the of WINDOWS) {
  const record = [];
  runs.push(record);
  try {
    await withApp(async ({ browser, origin }) => {
      const [w0, h0] = sizeAt(the.from - 1);
      const page = await (await browser.newContext({ viewport: { width: w0, height: h0 }, deviceScaleFactor: 1 })).newPage();
      await page.addInitScript(park);
      page.on('pageerror', (error) => { failures.push(`the page threw: ${error}`); console.log(`FAIL the page threw: ${error}`); });
      const wait = async (done, what) => {
        const from = Date.now();
        for (;;) {
          const now = await page.evaluate(read);
          if (await done(now)) return now;
          if (Date.now() - from > WAIT_MS) throw new Error(`waited for ${what}; frames ${now.frames}`);
          await sleep(40);
        }
      };
      await page.goto(`${origin}/${ADDRESS}`, { waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.drawn && window.drawn.ready && window.drawn.warm && window.drawn.info), null, { timeout: WAIT_MS });
      let rested = null, keyed = false;
      await wait(async (now) => {
        if (!(now.gone && now.ended && now.frames >= 1)) return false;
        if (!keyed) { await page.keyboard.press('Shift'); keyed = true; }
        const again = await page.evaluate(read);
        if (rested === null && !again.opening && again.move === null) rested = again.frames;
        return rested !== null && again.frames >= rested + 2;
      }, 'two frames at rest');
      await page.evaluate(() => { window.__park = true; window.__until = 0; window.__freeze(); return null; });
      let last = await page.evaluate(read);
      record.push({ k: the.from - 1, size: [w0, h0], walked: 0, ...last });
      let flipped = null;
      for (let k = the.from; k <= the.to; k += 1) {
        const [W, H] = sizeAt(k);
        const was = last.canvas.join('x'), framesWas = last.frames;
        let walk = null;
        if (`${W}x${H}` !== `${page.viewportSize().width}x${page.viewportSize().height}`) {
          await page.setViewportSize({ width: W, height: H });
          walk = await wait((now) => now.ended && now.canvas !== null && now.canvas.join('x') !== was, `the size ${W} x ${H}`);
        } else walk = await page.evaluate(read);
        const want = walk.frames + 1;
        await page.evaluate((tick) => { window.__tick(tick); window.__go(1); }, TICK);
        const now = await wait((r) => r.frames >= want, `frame ${k}`);
        if (now.layout !== last.layout && flipped === null) {
          flipped = k;
          writeFileSync(join(OUT, `k${String(k).padStart(3, '0')}-walk.png`), await page.screenshot({ type: 'png' }));
        }
        if (k === the.from || (flipped !== null && AFTER.includes(k - flipped))) writeFileSync(join(OUT, `k${String(k).padStart(3, '0')}.png`), await page.screenshot({ type: 'png' }));
        record.push({ k, size: [W, H], walked: walk.frames - framesWas, ...now });
        last = now;
      }
      await page.context().close();
    });
  } catch (error) {
    failures.push(`frames ${the.from} to ${the.to}: the run threw: ${error}`);
    console.log(`FAIL frames ${the.from} to ${the.to}: the run threw at frame ${record.length ? record[record.length - 1].k : 'none'}: ${String(error).slice(0, 300)}`);
  }
}
writeFileSync(join(OUT, 'size-sweep.json'), JSON.stringify(runs));

const seen = (part) => Boolean(part) && part.opacity >= 0.05;
const far = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const flips = [];
runs.forEach((record, w) => {
  const the = WINDOWS[w];
  const here = [];
  for (let i = 1; i < record.length; i += 1) if (record[i].layout !== record[i - 1].layout) here.push({ k: record[i].k, before: record[i - 1], at: record[i], next: record[i + 1] ?? null });
  flips.push(...here);
  const end = record[record.length - 1];
  say(record.length === the.to - the.from + 2 && record[0].layout === the.was && here.length === 1 && here[0].at.layout === the.is, `frames ${the.from} to ${the.to}: the page rests on ${the.was} and flips once, to ${the.is} (${record.length - 1} frames drawn; ${record.length ? record[0].layout : 'none'}; flips ${here.map((f) => `${f.k}: ${f.before.layout} to ${f.at.layout} at ${f.at.size.join(' x ')}, ${f.at.walked} frames drawn in its walk, move ${JSON.stringify(f.at.move)} then ${JSON.stringify(f.next ? f.next.move : null)}`).join('; ')})`);
  say(Boolean(end) && end.move === null && end.layout === the.is, `frames ${the.from} to ${the.to}: the last frame is at rest on ${the.is} (${end ? `${JSON.stringify(end.move)}, ${end.layout}` : 'none'})`);
});
console.log(`size-sweep: ${runs.reduce((n, record) => n + Math.max(0, record.length - 1), 0)} frames drawn of the sweep's ${2 * N + TAIL}, the clock stepped ${TICK.toFixed(3)} ms a frame, in ${Math.round((Date.now() - began) / 1000)} s`);
const atFlip = (k) => flips.some((f) => f.k === k);
const names = [...new Set(runs.flatMap((record) => record.flatMap((r) => Object.keys(r.parts))))];
const rows = [];
for (const name of names) {
  let most = 0, at = 0;
  for (const record of runs) for (let i = 1; i < record.length; i += 1) {
    const a = record[i - 1].parts[name], b = record[i].parts[name];
    if (!seen(a) || !seen(b)) continue;
    const by = far(a, b);
    if (by > most) { most = by; at = record[i].k; }
  }
  rows.push({ name, most, at });
}
rows.sort((a, b) => b.most - a.most);
for (const r of rows.slice(0, 16)) console.log(`size-sweep: "${r.name}": its largest step ${r.most.toFixed(1)} px, into frame ${r.at}${atFlip(r.at) ? ' (a flip)' : ''}`);
const over = rows.filter((r) => r.most > 40);
say(rows.length > 0 && over.length === 0, `no part seen in two frames running stands more than 40 px from where the frame before had it (SCREENS.md line 66, at 60 frames a second) (${over.length} of ${rows.length} parts over: ${over.slice(0, 6).map((r) => `"${r.name}" ${r.most.toFixed(1)} px into frame ${r.at}`).join('; ')}; the most ${rows.length ? `${rows[0].most.toFixed(1)} px, "${rows[0].name}"` : 'none'})`);
// The tab pill is not held to the 40 px in tests/size-slide.mjs where the layout left is iPhone (a frame there is 4.9 film frames): it is held here.
const pill = rows.find((r) => r.name === 'tab-pill');
say(Boolean(pill) && pill.most > 0 && pill.most <= 40, `the tab pill travels and no step of it is over 40 px at 60 frames a second (its largest step ${pill ? `${pill.most.toFixed(1)} px, into frame ${pill.at}` : 'not read'})`);
for (const flip of flips) {
  for (const name of TRAVEL) {
    const before = flip.before.parts[name], own = flip.at.parts[name], left = flip.at.parts[`was:${name}`];
    if (!seen(before)) { say(false, `frame ${flip.k}: "${name}" stood seen the frame before the flip`); continue; }
    const now = seen(own) ? own : seen(left) ? left : null;
    say(now !== null && far(before, now) <= 40, `frame ${flip.k} (${flip.before.layout} to ${flip.at.layout}): "${name}" is seen at the flip's own frame within 40 px of where it stood (R05: it travels) (${now === null ? 'not seen' : `${far(before, now).toFixed(1)} px${now === left ? ', in the form it left' : ''}`})`);
  }
  for (const name of Object.keys(flip.at.parts).filter((one) => one.startsWith('was:'))) {
    const before = flip.before.parts[name.slice(4)], now = flip.at.parts[name];
    if (TRAVEL.includes(name.slice(4)) || !seen(now)) continue;
    say(seen(before) && far(before, now) <= 40, `frame ${flip.k}: "${name}" begins where "${name.slice(4)}" stood the frame before (${seen(before) ? `${far(before, now).toFixed(1)} px` : 'it was not seen'})`);
  }
}
// LOGGED: type on type. The most the box of the pill, a reading or a part in the form it left lies on another part's, weighed by how much of each is seen.
const lie = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)) * Math.min(a.opacity, b.opacity);
const kind = (name) => (name.startsWith('was:') ? name.split(':').slice(0, 2).join(':') : name.split(':')[0]);
const moving = (name) => /^(tab-pill$|reading:|was:)/.test(name);
const pairs = new Map();
for (const record of runs) for (const r of record) {
  const boxes = Object.keys(r.parts).filter((n) => seen(r.parts[n]) && r.parts[n].w * r.parts[n].h > 0 && !n.startsWith('own:'));
  for (const a of boxes.filter(moving)) for (const b of boxes) {
    if (a === b || (moving(b) && b < a) || b === a.replace(/^was:/, '') || a === b.replace(/^was:/, '')) continue;
    const by = lie(r.parts[a], r.parts[b]);
    if (by < 50) continue;
    const key = `${kind(a)} on ${kind(b)}`;
    const one = pairs.get(key) ?? { frames: new Set(), most: 0, at: 0, which: '' };
    one.frames.add(r.k);
    if (by > one.most) { one.most = by; one.at = r.k; one.which = `${a} on ${b}`; }
    pairs.set(key, one);
  }
}
for (const [key, one] of [...pairs].sort((a, b) => b[1].frames.size - a[1].frames.size)) console.log(`size-sweep: type on type, ${key}: ${one.frames.size} frames (${Math.min(...one.frames)} to ${Math.max(...one.frames)}); the most ${Math.round(one.most)} px2 at frame ${one.at} (${one.which})`);
console.log(failures.length === 0 ? 'size-sweep: all of it holds' : `size-sweep: ${failures.length} FAILED`);
process.exit(failures.length === 0 ? 0 : 1);
