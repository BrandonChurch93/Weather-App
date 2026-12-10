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
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { openCapture, withApp } from './browser.mjs';
import { mustBeWhole } from './build-mark.mjs';
import { diffWords, pngDiff } from './png-diff.mjs';
import { WORK, recordOf, writeJson } from './record.mjs';

const MOVE_BARS = 0.5;
const SHARES = [0.5, 0.5625, 0.625, 0.6875, 0.75, 0.8125, 0.875, 0.9375, 1];
const FORMAT = { name: 'capture, size=ipad, a window of 1440x900 at scale 1', query: 'size=ipad', viewport: { width: 1440, height: 900 }, scale: 1 };

/** Runs the case and gives the exit code: 0 green (with --prove: the proof holds), 1 red. */
export async function walkCase({ kind = 'rain', prove = false } = {}) {
  const word = kind === 'none' ? '' : `&kind=${kind}`;
  const from = `/?size=ipad&chrome=1${word}`, to = `/?size=iphone&chrome=1${word}`;
  const folder = join(WORK, prove ? 'determinism-walk-proof' : 'determinism-walk');
  mkdirSync(folder, { recursive: true });
  const began = Date.now();
  const result = await withApp(async ({ browser, origin, version }) => {
    const out = { ok: true, case: 'ipad to iphone, nine steps, step 9', kind, from, to, moveBars: MOVE_BARS, shares: SHARES, format: FORMAT, browser: version, pages: {}, against: [] };
    /** One fresh page: the draws of `before` ('rest' or a share), then `last` (a share), read and pictured. */
    const draw = async (name, what, before, last = 1) => {
      const app = await openCapture(browser, origin, FORMAT);
      const one = async (step) => {
        const t = Date.now();
        if (step === 'rest') await app.page.evaluate((address) => window.drawn.setAddress(address, null, 0), to);
        else await app.page.evaluate(({ from, to, bars }) => window.drawn.setMove({ from, to, startedAtBars: 0 }, null, bars), { from, to, bars: step * MOVE_BARS });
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
    await draw('fresh', 'step 9 as the first draw of a fresh page', []);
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
  writeJson(join(WORK, 'determinism-walk.json'), result);
  console.log(`determinism --walk ${kind}: ${counts}`);
  console.log(result.ok ? 'determinism --walk: pass' : 'determinism --walk: FAIL');
  return result.ok ? 0 : 1;
}
