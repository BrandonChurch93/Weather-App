// npm run determinism [-- --frames 0,37,500 --sizes desktop,ipad,iphone]
// The repeatability proof. On each size it draws the same frames twice, each
// on a fresh page, and compares the sha256 of the pixels; then it draws frame
// B after frame A on one page and compares it with B on a fresh load. It also
// fails if capture made any call outside the page's own files, and if a read
// of the pixels gave no bytes (it then says which was empty, and why if it can).
//   --part twice|after   ONE PART of the proof, for a run that must end inside one lock turn (the lead's row of
//                    Dec 12, 2026, 5:28 PM MT: the whole small case is five pages and no longer ends inside a turn).
//                    `twice`: each frame drawn twice, each on a fresh page, and compared; no frame after another.
//                    `after`: the last frame drawn fresh, then the first and the last on ONE page; the last after the
//                    first is compared with the fresh one, and the two frames must differ. What a part does not draw
//                    it records as null, never as passed, and its record goes to out/work/determinism-<part>-<frames>.json,
//                    never over the whole run's out/work/determinism.json.
//   --lose-context   the proof of that last check: the first page's graphics context is lost on purpose before its
//                    read, so the run must print EMPTY READ, name the lost context and fail. Its record goes to
//                    out/work/determinism-proof.json, never over the real one.
import { join } from 'node:path';
import { formatFor, openCapture, withApp, LAUNCH_FLAGS } from './lib/browser.mjs';
import { mustBeWhole } from './lib/build-mark.mjs';
import { readJson } from './lib/facts.mjs';
import { WORK, arg, flag, recordOf, writeJson } from './lib/record.mjs';

const config = readJson('config/showcase.json');
const frames = arg('frames', '0,37,500').split(',').map(Number);
const sizes = arg('sizes', 'desktop,ipad,iphone').split(',');
const [frameA, frameB] = [frames[0], frames[frames.length - 1]];
const part = arg('part', 'whole');
if (!['whole', 'twice', 'after'].includes(part)) {
  console.error(`determinism: --part is twice or after (or left out for the whole proof), not "${part}"`);
  process.exit(2);
}
if (part === 'after' && frameA === frameB) {
  console.error('determinism: --part after needs two frames that are not the same (--frames 0,37)');
  process.exit(2);
}

/** The sha256 of no bytes: what `drawn.pixelHash()` gives when the canvas's read gave nothing (seen once, Dec 5, 2026, beside O23). */
const NO_BYTES = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

/**
 * A read that gave no bytes says nothing of the picture, so it is looked into on the spot and named: which was empty,
 * the canvas's pixels (its drawing buffer had no size, as it has when the graphics context is lost) or the page's
 * screenshot too, and whether a second read on the same page gives bytes. It changes nothing in the page.
 */
async function emptyRead(page, format, frame) {
  const canvases = await page.evaluate(() => Array.from(document.querySelectorAll('canvas'), (canvas) => {
    // Asking a canvas for the kind of context it already has gives that same context; another kind gives null.
    let gl = null;
    try { gl = canvas.getContext('webgl2'); } catch { gl = null; }
    return {
      width: canvas.width, height: canvas.height,
      webgl2: Boolean(gl),
      buffer: gl ? `${gl.drawingBufferWidth}x${gl.drawingBufferHeight}` : null,
      contextLost: gl ? gl.isContextLost() : null,
    };
  })).catch((error) => [{ error: String(error) }]);
  const again = await page.evaluate(() => window.drawn.pixelHash()).catch((error) => `threw: ${String(error)}`);
  let screenshotBytes = 0;
  let screenshotError = null;
  try { screenshotBytes = (await page.screenshot({ type: 'png' })).length; } catch (error) { screenshotError = String(error).split('\n')[0]; }
  const drawing = canvases.find((canvas) => canvas.webgl2) ?? null;
  const which = !drawing ? 'the page has no WebGL2 canvas to read'
    : drawing.contextLost ? 'the canvas\'s pixels: its graphics context was lost'
      : drawing.buffer === '0x0' || /^0x|x0$/.test(drawing.buffer) ? 'the canvas\'s pixels: its drawing buffer had no size, with the context not lost'
        : 'the canvas\'s pixels, with a context that is not lost and a buffer that has a size (a read that gave nothing: not explained)';
  const read = {
    size: format.name, frame, which, canvases,
    secondRead: again === NO_BYTES ? 'no bytes again' : again.startsWith('threw') ? again : 'bytes',
    screenshot: screenshotError ? `failed: ${screenshotError}` : screenshotBytes === 0 ? 'empty' : `${screenshotBytes} bytes of PNG, not empty`,
  };
  console.log(`  EMPTY READ ${format.name} frame ${frame}: the hash is that of no bytes. Empty was ${which}. `
    + `Canvas ${drawing ? `${drawing.width}x${drawing.height}, drawing buffer ${drawing.buffer}, context lost ${drawing.contextLost}` : 'none'}; `
    + `a second read on the same page gave ${read.secondRead}; the page's screenshot: ${read.screenshot}.`);
  return read;
}

let loseOnce = flag('lose-context');
const PROOF = loseOnce;

const result = await withApp(async ({ browser, origin, executablePath, version }) => {
  const out = { ok: true, part, frames, sizes: {}, outsideCalls: [], pageErrors: [], emptyReads: [], browser: { executablePath, version, flags: LAUNCH_FLAGS } };
  const drawFresh = async (format, list) => {
    const app = await openCapture(browser, origin, format);
    const hashes = [];
    for (const n of list) {
      await app.page.evaluate((frame) => window.drawn.frame(frame), n);
      if (loseOnce) {
        loseOnce = false;
        await app.page.evaluate(() => {
          for (const canvas of document.querySelectorAll('canvas')) {
            let gl = null;
            try { gl = canvas.getContext('webgl2'); } catch { gl = null; }
            if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext();
          }
        });
      }
      const hash = await app.page.evaluate(() => window.drawn.pixelHash());
      hashes.push(hash);
      if (hash === NO_BYTES) out.emptyReads.push(await emptyRead(app.page, format, n));
    }
    const info = await app.page.evaluate(() => window.drawn.info());
    out.outsideCalls.push(...app.outside);
    out.pageErrors.push(...app.errors);
    // The mark of the build the page was served (tools/lib/build-mark.mjs): two pages of one run on two builds prove
    // nothing of either, so the run ends by a mark that is not whole.
    const build = mustBeWhole(await app.mark(info));
    await app.close();
    return { hashes, info, build };
  };
  for (const size of sizes) {
    const format = formatFor(config, size);
    const first = {};
    const second = {};
    let info = null;
    let build = null;
    let twiceSame = null;
    let after = null;
    let orderFree = null;
    if (part !== 'after') {
      for (const n of frames) {
        const one = await drawFresh(format, [n]);
        first[n] = one.hashes[0];
        info = one.info;
        build = one.build;
      }
      for (const n of frames) second[n] = (await drawFresh(format, [n])).hashes[0];
      twiceSame = frames.every((n) => first[n] === second[n]);
    } else {
      const one = await drawFresh(format, [frameB]);
      first[frameB] = one.hashes[0];
      info = one.info;
      build = one.build;
    }
    if (part !== 'twice') {
      const both = await drawFresh(format, [frameA, frameB]);
      after = both.hashes[1];
      // In the part `after` the first frame's fresh hash is the one this page drew first: it is a fresh page too.
      if (part === 'after') first[frameA] = both.hashes[0];
      orderFree = after === first[frameB];
    }
    // One frame alone cannot differ from another: null, not passed.
    const drawnFresh = Object.values(first);
    const framesDiffer = drawnFresh.length > 1 ? new Set(drawnFresh).size === drawnFresh.length : null;
    out.sizes[size] = {
      pixels: `${info.format.pixelWidth}x${info.format.pixelHeight}`,
      first, second, twiceSame,
      bAfterA: orderFree === null ? null : { a: frameA, b: frameB, afterA: after, fresh: first[frameB], same: orderFree },
      framesDiffer,
      record: recordOf(info, { build }),
    };
    if (twiceSame === false || orderFree === false || framesDiffer === false) out.ok = false;
    const word = (value) => (value === null ? 'not drawn in this part' : value ? 'pass' : 'FAIL');
    console.log(`${size} ${out.sizes[size].pixels}: twice-same ${word(twiceSame)}, frame ${frameB} after ${frameA} against fresh ${word(orderFree)}, frames differ ${word(framesDiffer)}`);
    for (const n of frames) if (first[n] !== undefined) console.log(`  frame ${n}: ${first[n]}`);
  }
  // A read of no bytes is a failure of its own: two empty reads would agree and prove nothing.
  if (out.outsideCalls.length > 0 || out.pageErrors.length > 0 || out.emptyReads.length > 0) out.ok = false;
  if (out.emptyReads.length > 0) console.log(`empty reads: FAIL ${out.emptyReads.length} (${out.emptyReads.map((read) => `${read.size} frame ${read.frame}`).join(', ')}); each is named above and in the run's record, emptyReads`);
  console.log(`no-outside: ${out.outsideCalls.length === 0 ? 'pass' : `FAIL ${out.outsideCalls.join(', ')}`}`);
  if (out.pageErrors.length > 0) console.log(`page errors: ${out.pageErrors.join('; ')}`);
  return out;
});
if (PROOF) {
  // The proof run: it holds when the lost context was seen and named, and so the run failed.
  const named = result.emptyReads.length > 0 && /context was lost/.test(result.emptyReads[0].which);
  writeJson(join(WORK, 'determinism-proof.json'), { ...result, proof: { named } });
  console.log(named ? 'determinism --lose-context: the proof holds (the empty read was seen and named, and the run failed for it)' : 'determinism --lose-context: THE PROOF FAILED (a context lost on purpose was not named)');
  process.exit(named && !result.ok ? 0 : 1);
}
// A part's record never stands where the whole proof's does.
writeJson(join(WORK, part === 'whole' ? 'determinism.json' : `determinism-${part}-${frames.join('-')}.json`), result);
console.log(`determinism${part === 'whole' ? '' : ` --part ${part}`}: ${result.ok ? 'pass' : 'FAIL'}`);
process.exit(result.ok ? 0 : 1);
