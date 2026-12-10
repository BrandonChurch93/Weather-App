// The size-walk case of the repeatability proof: npm run determinism -- --walk [--kind rain] [--prove]
// (the lead's order of Dec 10, 2026, 1:09 AM MT). A frame reached by `setMove` through a size walk is the same picture
// as that frame drawn first on a fresh page: what a page drew at other sizes leaves nothing in it. `tools/determinism.mjs`
// by itself proves "B after A" only by `frame(n)` on one size; this case walks the size.
//
// THE CASE: iPad to iPhone, the nine steps of tests/frame-checks.mjs (the device bars in a move): the page stands at
// rest on iPhone, then the move's shares 0.5 to 1 in sixteenths of a move half a bar long; step 9 is share 1, the
// page's tenth draw. The pages are opened as that test opens them: capture, size=ipad, a window of 1440 by 900 at
// scale 1. Compared at step 9: the world's pixels (`drawn.pixelHash`), the page's whole picture (a screenshot, which
// holds the type too) and the type alone (the same with the canvases hidden).
//
// GREEN: the three are the same on the two pages, with no page error and no call outside the page's own files.
// RED: the difference is placed (tools/lib/png-diff.mjs: the count, the box, a grid of tiles), and two more pages are
// drawn to split it: at rest and then step 9 (does ONE earlier draw at the same size do it), and step 8 and then step
// 9 (does one earlier draw at another size do it). No retry: a red stays red.
// --prove: the proof that a difference is seen and placed. Step 9 is compared with step 8, each the first draw of a
// fresh page; the run must say DIFFERENT and place it. Its record goes to out/work/determinism-walk-proof.json.
//
// THE SECOND CASE, --leg (the lead's order of Dec 10, 2026, 1:20 AM MT; the rain's leg): the same move at iPad's
// widths, where the hour ring travels. Capture opened at size=ipad with ui=0, route now, a window of 1194 by 852 at
// scale 1; the move begins at bar 33 and is 2 beats long, 12 steps a beat; step 9 (share 0.375, the layout still
// iPad's) as a fresh page's first draw against step 9 drawn after step 8. Two pages; its record goes to
// out/work/determinism-walk-leg.json. RED on tree 36 (MEASURED Dec 10, 2026: 4,598 px on the ring's top and bottom
// arcs): the ring's lit core keeps the tube's width in px of the first draw that asked for it. It stays red until
// its owner mends that; the tool does not retry it and does not excuse it.
// THE LEG'S TWO WORDS (the lead's GO of Dec 10, 2026, 2:15 AM MT): --sizes <from>,<to> walks another pair of sizes, in
// a window as wide as the wider and as tall as the taller (iPad to iPhone: 1194 by 852, the first leg's own);
// --steps a,b,...,n names the steps of the 24 drawn in order on the walked page, the last one judged against a fresh
// page's first draw of it. With neither word the leg is the first leg to the byte. A leg with a word writes
// out/work/determinism-walk-leg-<from>-<to>.json and its folder, so the first leg's record is not written over.
//
// THE THIRD CASE, --links (the lead's order of Dec 10, 2026, 1:35 AM MT): the programs a page links AFTER it is
// ready, inside a walked move, by part. A program linked inside a move is a hitch in the film and a wait on a live
// page; the doors are there so that none is. One capture page at size=ipad, route now, a window of 1408 by 852 at
// scale 1; the move Now to This Week, begun at bar 2.05, 120 frames long (frame n at bars 2.05 + n / 120); the frames
// asked in order on the one page (--frames, by default frame 1 and every fifth to 120). After each frame it reads
// the link hook's count (tools/lib/links.mjs) and `info().world.pipeline.madeByPart`, whose first number is the
// programs a part's draws made. GREEN: no program linked after ready. RED: each is counted at the frame it was
// linked by and laid to the part whose count rose there (a link no part's count answers for is said so). A walk
// cannot be taken up again on a new page (the new page would link afresh), so --budget (150 s) ends it: the frames
// not asked are said and the word is RED. Its record goes to out/work/determinism-walk-links.json.
// RED on tree 36 (MEASURED Dec 10, 2026): 7, pillar-wisp 1, pillars 1, pillar-bubbles 1, small-icons 4.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { openCapture, withApp } from './browser.mjs';
import { mustBeWhole } from './build-mark.mjs';
import { readJson } from './facts.mjs';
import { diffWords, pngDiff } from './png-diff.mjs';
import { WORK, recordOf, writeJson } from './record.mjs';

const MOVE_BARS = 0.5;
const SHARES = [0.5, 0.5625, 0.625, 0.6875, 0.75, 0.8125, 0.875, 0.9375, 1];
const FORMAT = { name: 'capture, size=ipad, a window of 1440x900 at scale 1', query: 'size=ipad', viewport: { width: 1440, height: 900 }, scale: 1 };
const LEG = { format: { name: 'capture, size=ipad, a window of 1194x852 at scale 1', query: 'size=ipad', viewport: { width: 1194, height: 852 }, scale: 1 }, route: 'now', startedAtBars: 33, stepsABar: 48, before: 8, step: 9 };
const LINKS = { format: { name: 'capture, size=ipad, a window of 1408x852 at scale 1', query: 'size=ipad', viewport: { width: 1408, height: 852 }, scale: 1 }, route: 'now', startedAtBars: 2.05, framesABar: 120, frames: [1, ...Array.from({ length: 24 }, (_, n) => (n + 1) * 5)] };

/** Runs the third case (--links) and gives the exit code: 0 no program linked after ready, 1 red. */
export async function linksCase({ kind = 'rain', frames = LINKS.frames, budgetS = 150 } = {}) {
  const word = kind === 'none' ? '' : `kind=${kind}&`;
  const from = `/now?${word}size=ipad`, to = `/week?${word}size=ipad`;
  const began = Date.now();
  const result = await withApp(async ({ browser, origin, version }) => {
    const out = { ok: true, case: 'programs linked after ready inside ipad now to this week', kind, from, to, links: LINKS, asked: frames, format: LINKS.format, browser: version, rows: [], notAsked: [] };
    const app = await openCapture(browser, origin, LINKS.format, word.slice(0, -1), LINKS.route);
    const read = () => app.page.evaluate(() => { const info = window.drawn.info(), by = info.world?.pipeline?.madeByPart ?? {}; return { links: window.__links ? window.__links.programs : null, held: info.world?.pipeline?.held ?? null, share: info.move ? info.move.share : null, parts: Object.fromEntries(Object.entries(by).map(([part, row]) => [part, row[0]])) }; });
    let was = await read();
    out.ready = was;
    console.log(`  ready: ${was.links} programs linked; ${((Date.now() - began) / 1000).toFixed(0)} s`);
    for (const frame of frames) {
      if (Date.now() - began > budgetS * 1000) { out.notAsked.push(frame); continue; }
      await app.page.evaluate(async ({ from, to, at, bars }) => { window.drawn.setCues?.([]); await window.drawn.setMove({ from, to, startedAtBars: at }, null, bars); await window.drawn.pixelHash(); }, { from, to, at: LINKS.startedAtBars, bars: LINKS.startedAtBars + frame / LINKS.framesABar });
      const now = await read();
      const linked = now.links - was.links, parts = Object.entries(now.parts).map(([part, n]) => [part, n - (was.parts[part] ?? 0)]).filter(([, n]) => n > 0), named = parts.reduce((n, [, m]) => n + m, 0);
      out.rows.push({ frame, share: now.share, linked, parts: Object.fromEntries(parts), unnamed: Math.max(0, linked - named), held: now.held });
      if (linked > 0) console.log(`  frame ${frame} (share ${now.share === null ? 'none' : now.share.toFixed(3)}): ${linked} linked: ${[...parts.map(([part, n]) => `${part} ${n}`), ...(linked > named ? [`no part's count answers for ${linked - named}`] : [])].join(', ')}`);
      was = now;
    }
    const info = await app.page.evaluate(() => window.drawn.info());
    out.build = mustBeWhole(await app.mark(info));
    out.pageErrors = [...app.errors]; out.outsideCalls = [...app.outside];
    await app.close();
    return out;
  });
  result.seconds = (Date.now() - began) / 1000;
  const total = result.rows.reduce((n, row) => n + row.linked, 0), by = new Map();
  for (const row of result.rows) { for (const [part, n] of Object.entries(row.parts)) by.set(part, (by.get(part) ?? 0) + Math.min(n, row.linked)); if (row.unnamed > 0) by.set('no part', (by.get('no part') ?? 0) + row.unnamed); }
  const faults = result.pageErrors.length + result.outsideCalls.length;
  result.linkedAfterReady = total; result.byPart = Object.fromEntries(by);
  result.ok = total === 0 && result.notAsked.length === 0 && faults === 0;
  for (const fault of [...result.pageErrors, ...result.outsideCalls]) console.log(`  ${fault}`);
  if (result.notAsked.length > 0) console.log(`  NOT ASKED (the budget of ${budgetS} s ended first): frames ${result.notAsked.join(' ')}`);
  writeJson(join(WORK, 'determinism-walk-links.json'), result);
  console.log(`determinism --walk --links ${kind}: 1 page, ${result.rows.length} of ${frames.length} frames asked, ${result.notAsked.length} not asked; ${result.ready.links} programs linked before ready, ${total} after it inside the move${total > 0 ? ` (${[...by].map(([part, n]) => `${part} ${n}`).join(', ')})` : ''}; page errors and outside calls ${faults}; ${result.seconds.toFixed(0)} s`);
  console.log(result.ok ? 'determinism --walk --links: pass' : 'determinism --walk --links: FAIL');
  return result.ok ? 0 : 1;
}

/** Runs the case and gives the exit code: 0 green (with --prove: the proof holds), 1 red. */
/** The leg of a pair of sizes and a list of steps; with neither word, the first leg itself. */
function legOf(sizes, steps) {
  if (!sizes && !steps) return { ...LEG, sizes: ['ipad', 'iphone'], own: '' };
  const [from, to] = sizes ?? ['ipad', 'iphone'], all = readJson('config/showcase.json').sizes, a = all[from], b = all[to], list = steps ?? [LEG.before, LEG.step];
  if (!a || !b || from === to || list.length === 0 || list.some((step) => !Number.isInteger(step) || step < 0)) throw new Error(`determinism --walk --leg: --sizes is two different sizes of config/showcase.json and --steps is whole steps; got ${sizes} and ${steps}`);
  const viewport = { width: Math.max(a.width, b.width), height: Math.max(a.height, b.height) };
  return { ...LEG, format: { name: `capture, size=${from}, a window of ${viewport.width}x${viewport.height} at scale 1`, query: `size=${from}`, viewport, scale: 1 }, before: list.slice(0, -1), step: list.at(-1), sizes: [from, to], own: `-${from}-${to}` };
}

export async function walkCase({ kind = 'rain', prove = false, leg = false, sizes = null, steps = null } = {}) {
  if (leg && prove) { console.log('determinism --walk: --prove is the first case\'s proof; it is not run with --leg'); return 2; }
  if (!leg && (sizes || steps)) { console.log('determinism --walk: --sizes and --steps are the leg\'s words; say --leg with them'); return 2; }
  const LEG_RUN = legOf(sizes, steps), [legFrom, legTo] = LEG_RUN.sizes, legBefore = [LEG_RUN.before].flat();
  const word = kind === 'none' ? '' : `&kind=${kind}`;
  const from = leg ? `/now?size=${legFrom}${word}&ui=0` : `/?size=ipad&chrome=1${word}`, to = leg ? `/now?size=${legTo}${word}&ui=0` : `/?size=iphone&chrome=1${word}`;
  // A step's bars and the move's start: the first case's steps are shares of a move half a bar long from bar 0; the leg's are whole steps, 48 a bar, from bar 33.
  const startedAtBars = leg ? LEG_RUN.startedAtBars : 0, barsOf = (step) => (leg ? LEG_RUN.startedAtBars + step / LEG_RUN.stepsABar : step * MOVE_BARS);
  const folder = join(WORK, leg ? `determinism-walk-leg${LEG_RUN.own}` : prove ? 'determinism-walk-proof' : 'determinism-walk');
  mkdirSync(folder, { recursive: true });
  const began = Date.now();
  const result = await withApp(async ({ browser, origin, version }) => {
    const out = leg
      ? { ok: true, case: LEG_RUN.own ? `${legFrom} to ${legTo} in a window of ${LEG_RUN.format.viewport.width}x${LEG_RUN.format.viewport.height} (the leg), step ${LEG_RUN.step} first against step ${LEG_RUN.step} after steps ${legBefore.join(', ')}` : 'ipad to iphone at iPad\'s widths (the leg), step 9 first against step 9 after step 8', kind, from, to, leg: LEG_RUN.own ? LEG_RUN : LEG, format: LEG_RUN.format, browser: version, pages: {}, against: [] }
      : { ok: true, case: 'ipad to iphone, nine steps, step 9', kind, from, to, moveBars: MOVE_BARS, shares: SHARES, format: FORMAT, browser: version, pages: {}, against: [] };
    /** One fresh page: the draws of `before` ('rest' or a share), then `last` (a share), read and pictured. */
    const draw = async (name, what, before, last = leg ? LEG_RUN.step : 1) => {
      const app = leg ? await openCapture(browser, origin, LEG_RUN.format, `${kind === 'none' ? '' : `kind=${kind}&`}ui=0`, LEG_RUN.route) : await openCapture(browser, origin, FORMAT);
      const one = async (step) => {
        const t = Date.now();
        if (step === 'rest') await app.page.evaluate((address) => window.drawn.setAddress(address, null, 0), to);
        else await app.page.evaluate(({ from, to, at, bars }) => window.drawn.setMove({ from, to, startedAtBars: at }, null, bars), { from, to, at: startedAtBars, bars: barsOf(step) });
        const seen = await app.page.evaluate(async () => {
          const info = window.drawn.info();
          return { pixels: await window.drawn.pixelHash(), width: info.format.width, height: info.format.height, layout: info.format.layout, move: info.move ? info.move.share : null };
        });
        return { step, seconds: (Date.now() - t) / 1000, ...seen };
      };
      const draws = [];
      for (const step of before) draws.push(await one(step));
      const end = await one(last);
      const info = await app.page.evaluate(() => window.drawn.info());
      const build = mustBeWhole(await app.mark(info));
      const picture = join(folder, `${name}.png`), type = join(folder, `${name}-type.png`);
      await app.page.screenshot({ path: picture, type: 'png' });
      // The type alone: the canvases are hidden after every read, and the page is closed next.
      await app.page.evaluate(() => { for (const canvas of document.querySelectorAll('canvas')) canvas.style.visibility = 'hidden'; });
      await app.page.screenshot({ path: type, type: 'png' });
      const page = { what, draws, end, picture, type, pageErrors: [...app.errors], outsideCalls: [...app.outside], pipeline: info.world?.pipeline ? { targetsResized: info.world.pipeline.targetsResized ?? null, programs: info.world.pipeline.programs ?? null, held: info.world.pipeline.held ?? null } : null, record: recordOf(info, { build }) };
      await app.close();
      out.pages[name] = page;
      if (page.pageErrors.length > 0 || page.outsideCalls.length > 0) out.ok = false;
      console.log(`  ${name}: ${what}: pixels ${end.pixels.slice(0, 12)} at ${end.width}x${end.height} ${end.layout}; ${draws.length} draws before it${draws.length > 0 ? ` (${draws.map((d) => `${d.step} ${d.width}x${d.height} ${d.layout}`).join(', ')})` : ''}; page errors ${page.pageErrors.length}, outside calls ${page.outsideCalls.length}; ${((Date.now() - began) / 1000).toFixed(0)} s`);
      return page;
    };
    /** Two pages' last draws against each other: the world's pixels, the page's picture, the type alone. */
    const against = async (one, other) => {
      const a = out.pages[one], b = out.pages[other];
      const picture = await pngDiff(browser, a.picture, b.picture), type = await pngDiff(browser, a.type, b.type);
      const same = a.end.pixels === b.end.pixels && picture.differ === 0 && type.differ === 0;
      out.against.push({ one, other, same, pixels: [a.end.pixels, b.end.pixels], picture, type });
      console.log(`${one} against ${other}: ${same ? 'SAME' : 'DIFFERENT'}: the world's pixels ${a.end.pixels === b.end.pixels ? `the same (${a.end.pixels.slice(0, 12)})` : `${a.end.pixels.slice(0, 12)} against ${b.end.pixels.slice(0, 12)}`}; the page's picture ${diffWords(picture)}; the type alone ${diffWords(type)}`);
      return same;
    };
    await draw('fresh', `step ${leg ? LEG_RUN.step : 9} as the first draw of a fresh page`, []);
    if (leg) {
      const walked = LEG_RUN.own ? 'walked' : 'after-8';
      await draw(walked, LEG_RUN.own ? `steps ${legBefore.join(', ')}, then step ${LEG_RUN.step}` : 'step 8, then step 9: step 9 is the second draw', legBefore);
      if (!(await against(walked, 'fresh'))) out.ok = false;
      return out;
    }
    if (prove) {
      await draw('step-8', 'step 8 (share 0.9375) as the first draw of a fresh page', [], 0.9375);
      const same = await against('step-8', 'fresh');
      out.proof = { seen: !same, placed: !same && out.against[0].picture.differ > 0 && out.against[0].picture.box !== null };
      return out;
    }
    await draw('walk', 'at rest on iPhone, then the nine steps; step 9 is the tenth draw', ['rest', ...SHARES.slice(0, -1)]);
    if (!(await against('walk', 'fresh'))) {
      out.ok = false;
      await draw('rest-then-9', 'at rest on iPhone, then step 9', ['rest']);
      await against('rest-then-9', 'fresh');
      await draw('8-then-9', 'step 8 (share 0.9375), then step 9', [0.9375]);
      await against('8-then-9', 'fresh');
    }
    return out;
  });
  result.seconds = (Date.now() - began) / 1000;
  const pages = Object.values(result.pages), faults = pages.reduce((n, page) => n + page.pageErrors.length + page.outsideCalls.length, 0);
  const counts = `${pages.length} pages drawn, ${result.against.length} against fresh, ${result.against.filter((row) => row.same).length} the same, ${result.against.filter((row) => !row.same).length} different; page errors and outside calls ${faults}; ${result.seconds.toFixed(0)} s`;
  for (const page of pages) for (const fault of [...page.pageErrors, ...page.outsideCalls]) console.log(`  ${fault}`);
  if (prove) {
    const holds = result.proof.seen && result.proof.placed && faults === 0;
    writeJson(join(WORK, 'determinism-walk-proof.json'), result);
    console.log(`determinism --walk --prove ${kind}: ${counts}`);
    console.log(holds ? 'determinism --walk --prove: the proof holds (step 8 against step 9 was said DIFFERENT and placed)' : 'determinism --walk --prove: THE PROOF FAILED (two instants of the move were not told apart, or not placed)');
    return holds ? 0 : 1;
  }
  writeJson(join(WORK, leg ? `determinism-walk-leg${LEG_RUN.own}.json` : 'determinism-walk.json'), result);
  console.log(`determinism --walk${leg ? ' --leg' : ''}${leg && LEG_RUN.own ? ` ${legFrom} to ${legTo}, steps ${[...legBefore, LEG_RUN.step].join(',')}` : ''} ${kind}: ${counts}`);
  console.log(result.ok ? `determinism --walk${leg ? ' --leg' : ''}: pass` : `determinism --walk${leg ? ' --leg' : ''}: FAIL`);
  return result.ok ? 0 : 1;
}
