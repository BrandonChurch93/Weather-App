// npm run determinism [-- --frames 0,37,500 --sizes desktop,ipad,iphone]
// The repeatability proof. On each size it draws the same frames twice, each
// on a fresh page, and compares the sha256 of the pixels; then it draws frame
// B after frame A on one page and compares it with B on a fresh load. It also
// fails if capture made any call outside the page's own files, and if a read
// of the pixels gave no bytes (it then says which was empty, and why if it can).
//   --lose-context   the proof of that last check: the first page's graphics context is lost on purpose before its
//                    read, so the run must print EMPTY READ, name the lost context and fail. Its record goes to
//                    out/work/determinism-proof.json, never over the real one.
// THE PARTS (the lead's order of Dec 9, 2026, 5:23 PM MT): whole, the run holds a machine with no graphics card for six
// and a half minutes (MEASURED by the rain's turn of that day), and a gate that runs in turns asks for it by layout.
//   --part desktop | ipad | iphone   that layout alone, exactly as the whole run draws it (the whole run's loop with one
//                    size in its list); its record goes to out/work/determinism.part-<layout>.json, never over the whole's.
//                    Where the whole run's record of the same build and the same frames is at hand, the part holds its
//                    result for the layout against it, value by value, and fails where one differs.
//   --part <layout>:<n>   one PAGE of that layout alone. A layout is seven fresh pages with the frames as given (each
//                    frame once, each frame once more, then the last frame after the first on one page), and on a machine
//                    with no graphics card a layout alone is over a turn of 172 s (MEASURED Dec 9, 2026: cut at 169 s
//                    with 4 or 5 of its 7 pages drawn, each layout). Page n is drawn exactly as the layout's loop draws
//                    it; its record goes to out/work/determinism.part-<layout>-<n>.json. When every page of the layout is
//                    on record, of one build and the same frames, the layout's result is made from them by the loop's own
//                    function, and held against the layout's own record and the whole run's where one is at hand.
//                    MEASURED Dec 9, 2026, on that machine, at the default frames, one page a run: 39 to 45 s for pages 1
//                    to 6 and 50 to 61 s for page 7, each layout (21 pages, every one a pass).
//   --parts          prints the parts and the proof that they are the whole run's list of sizes and pages, each once, and runs nothing.
//   --join           no browser: reads the three layouts' records (a layout's own, or else its pages'), which must be of
//                    one build and the same frames, and writes the whole's record from them (marked `joinedFrom`),
//                    printing the whole run's lines.
// With none of these words the run is the whole one, exactly as before.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp, LAUNCH_FLAGS } from './lib/browser.mjs';
import { mustBeWhole } from './lib/build-mark.mjs';
import { readJson } from './lib/facts.mjs';
import { WORK, arg, flag, recordOf, writeJson } from './lib/record.mjs';

const config = readJson('config/showcase.json');
const frames = arg('frames', '0,37,500').split(',').map(Number);
/** The whole run's sizes, in its order: each is one part. */
const WHOLE_SIZES = ['desktop', 'ipad', 'iphone'];
const PARTS = Object.fromEntries(WHOLE_SIZES.map((size) => [size, [size]]));
const [frameA, frameB] = [frames[0], frames[frames.length - 1]];
/** The fresh pages of one layout, in the order the run opens them, each with the frames it draws. */
const PAGES = [...frames.map((n) => [n]), ...frames.map((n) => [n]), [frameA, frameB]];
const PART_ASKED = arg('part');
/** `<layout>` or `<layout>:<n>`: the layout, and the page of it asked for alone (1 is the first), or null for every page. */
const PART = PART_ASKED === null ? null : PART_ASKED.split(':')[0];
const PAGE = PART_ASKED !== null && PART_ASKED.includes(':') ? Number(PART_ASKED.split(':')[1]) : null;
const partFile = (part) => join(WORK, `determinism.part-${part}.json`);
const pageFile = (size, n) => join(WORK, `determinism.part-${size}-${n}.json`);
/**
 * One layout's result from its pages, in the order of PAGES: the one function the whole run, a layout alone and the
 * pages' join all make it by. A page is `{ hashes, pixels, record }`.
 */
const layoutResult = (pages) => {
  const first = Object.fromEntries(frames.map((n, i) => [n, pages[i].hashes[0]]));
  const second = Object.fromEntries(frames.map((n, i) => [n, pages[frames.length + i].hashes[0]]));
  const after = pages[2 * frames.length].hashes[1];
  // The record and the pixels' size are those of the last page of the first pass, as before.
  const last = pages[frames.length - 1];
  return {
    pixels: last.pixels,
    first, second, twiceSame: frames.every((n) => first[n] === second[n]),
    bAfterA: { a: frameA, b: frameB, afterA: after, fresh: first[frameB], same: after === first[frameB] },
    framesDiffer: new Set(Object.values(first)).size === frames.length,
    record: last.record,
  };
};
/** A layout's pages from their records, or null where one is missing or they are not of one build and these frames. */
const pagesOnRecord = (size) => {
  if (!PAGES.every((_, i) => existsSync(pageFile(size, i + 1)))) return null;
  const read = PAGES.map((_, i) => JSON.parse(readFileSync(pageFile(size, i + 1), 'utf8')));
  const one = read.every((part, i) => JSON.stringify(part.frames) === JSON.stringify(frames) && part.page?.size === size && part.page?.n === i + 1
    && JSON.stringify(part.page.list) === JSON.stringify(PAGES[i]) && part.page.build === read[0].page.build);
  return one ? read : null;
};
/** A layout as a part's record holds it: made from its pages where all of them are on record, else its own run's record; null where neither is. */
const layoutOnRecord = (size) => {
  const pages = pagesOnRecord(size);
  if (pages !== null) {
    const one = layoutResult(pages.map((part) => part.page));
    return {
      ok: pages.every((part) => part.ok) && one.twiceSame && one.bAfterA.same && one.framesDiffer, frames, sizes: { [size]: one },
      outsideCalls: pages.flatMap((part) => part.outsideCalls), pageErrors: pages.flatMap((part) => part.pageErrors), emptyReads: pages.flatMap((part) => part.emptyReads),
      browser: pages[0].browser, from: PAGES.map((_, i) => `determinism.part-${size}-${i + 1}.json`),
    };
  }
  if (!existsSync(partFile(size))) return null;
  return { ...JSON.parse(readFileSync(partFile(size), 'utf8')), from: [`determinism.part-${size}.json`] };
};
/** What a run says of one layout, as the comparison of a part with the whole reads it: the pixels' size and every hash. */
const resultOf = (one) => JSON.stringify([one.pixels, one.first, one.second, one.twiceSame, one.bAfterA, one.framesDiffer]);
const buildOf = (one) => JSON.stringify([one.record.codeHash, one.record.configHash, one.record.build?.index ?? null]);
{
  // The proof that the parts together are the whole list, none twice and none missing: made on every run before a browser is opened.
  const shared = Object.values(PARTS).flat();
  // The pages too: a layout's pages by their numbers are 1 to the count of PAGES, each once, and PAGES is what the loop below walks.
  const numbers = PAGES.map((_, i) => i + 1);
  const holds = shared.length === WHOLE_SIZES.length && WHOLE_SIZES.every((size, i) => shared[i] === size) && new Set(shared).size === shared.length
    && new Set(numbers).size === PAGES.length && PAGES.length === 2 * frames.length + 1;
  if (!holds) {
    console.error(`determinism: the parts (${shared.join(', ')}) are not the whole run's sizes (${WHOLE_SIZES.join(', ')})`);
    process.exit(1);
  }
  if (flag('parts')) {
    for (const [name, list] of Object.entries(PARTS)) console.log(`determinism: part ${name}: ${list.join(', ')}`);
    for (const name of Object.keys(PARTS)) PAGES.forEach((list, i) => console.log(`determinism: part ${name}:${i + 1}: page ${i + 1} of ${PAGES.length}, a fresh page with frame ${list.join(' then frame ')}`));
    console.log(`determinism: ${Object.keys(PARTS).length} parts hold ${shared.length} sizes, the whole run's ${WHOLE_SIZES.length}, none twice and none missing`);
    console.log(`determinism: ${Object.keys(PARTS).length * PAGES.length} page parts hold the ${PAGES.length} pages of each of the ${WHOLE_SIZES.length} sizes, the whole run's ${WHOLE_SIZES.length * PAGES.length} pages, none twice and none missing`);
    process.exit(0);
  }
  if (PART !== null && (!Object.hasOwn(PARTS, PART) || (PAGE !== null && !(Number.isInteger(PAGE) && PAGE >= 1 && PAGE <= PAGES.length)))) {
    console.error(`determinism: no part named "${PART_ASKED}"; the parts are ${Object.keys(PARTS).join(', ')}, and each one's pages <layout>:1 to <layout>:${PAGES.length}`);
    process.exit(1);
  }
  if (flag('join')) {
    const parts = WHOLE_SIZES.map((size) => layoutOnRecord(size));
    const missing = WHOLE_SIZES.filter((_, i) => parts[i] === null);
    if (missing.length > 0) {
      console.error(`determinism --join: no record of the part ${missing.join(', ')} (out/work/determinism.part-<layout>.json, or its ${PAGES.length} pages' determinism.part-<layout>-<n>.json of one build and these frames)`);
      process.exit(1);
    }
    const oneRun = parts.every((part, i) => part.sizes[WHOLE_SIZES[i]] && Object.keys(part.sizes).length === 1 && JSON.stringify(part.frames) === JSON.stringify(parts[0].frames)
      && buildOf(part.sizes[WHOLE_SIZES[i]]) === buildOf(parts[0].sizes[WHOLE_SIZES[0]]));
    if (!oneRun) {
      console.error('determinism --join: the three parts are not of one build and the same frames, or a record holds another layout than its own; nothing is written');
      process.exit(1);
    }
    const whole = {
      ok: parts.every((part) => part.ok), frames: parts[0].frames,
      sizes: Object.fromEntries(WHOLE_SIZES.map((size, i) => [size, parts[i].sizes[size]])),
      outsideCalls: parts.flatMap((part) => part.outsideCalls), pageErrors: parts.flatMap((part) => part.pageErrors), emptyReads: parts.flatMap((part) => part.emptyReads),
      browser: parts[0].browser, joinedFrom: parts.flatMap((part) => part.from),
    };
    for (const size of WHOLE_SIZES) {
      const one = whole.sizes[size];
      console.log(`${size} ${one.pixels}: twice-same ${one.twiceSame ? 'pass' : 'FAIL'}, frame ${one.bAfterA.b} after ${one.bAfterA.a} against fresh ${one.bAfterA.same ? 'pass' : 'FAIL'}, frames differ ${one.framesDiffer ? 'pass' : 'FAIL'}`);
      for (const n of whole.frames) console.log(`  frame ${n}: ${one.first[n]}`);
    }
    console.log(`no-outside: ${whole.outsideCalls.length === 0 ? 'pass' : `FAIL ${whole.outsideCalls.join(', ')}`}`);
    writeJson(join(WORK, 'determinism.json'), whole);
    console.log(whole.ok ? `determinism: pass (joined from its three parts: ${whole.joinedFrom.length} records)` : `determinism: FAIL (joined from its three parts: ${whole.joinedFrom.length} records)`);
    process.exit(whole.ok ? 0 : 1);
  }
  if (PART !== null) console.log(PAGE === null ? `determinism: part ${PART} runs ${PARTS[PART].join(', ')}` : `determinism: part ${PART}:${PAGE} runs page ${PAGE} of ${PAGES.length} of ${PART}: a fresh page with frame ${PAGES[PAGE - 1].join(' then frame ')}`);
}
const sizes = PART !== null ? PARTS[PART] : arg('sizes', 'desktop,ipad,iphone').split(',');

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
  const out = { ok: true, frames, sizes: {}, outsideCalls: [], pageErrors: [], emptyReads: [], browser: { executablePath, version, flags: LAUNCH_FLAGS } };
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
    return { hashes, pixels: `${info.format.pixelWidth}x${info.format.pixelHeight}`, record: recordOf(info, { build }) };
  };
  for (const size of sizes) {
    const format = formatFor(config, size);
    // The layout's pages in their order: every one, or the one page asked for alone.
    const pages = [];
    for (let i = 0; i < PAGES.length; i += 1) if (PAGE === null || PAGE === i + 1) pages.push(await drawFresh(format, PAGES[i]));
    if (PAGE !== null) {
      out.page = { size, n: PAGE, list: PAGES[PAGE - 1], ...pages[0], build: buildOf(pages[0]) };
      console.log(`${size} ${pages[0].pixels}: page ${PAGE} of ${PAGES.length}: ${PAGES[PAGE - 1].map((n, i) => `frame ${n}: ${pages[0].hashes[i]}`).join(', ')}`);
      continue;
    }
    out.sizes[size] = layoutResult(pages);
    const { first, twiceSame, framesDiffer } = out.sizes[size];
    const orderFree = out.sizes[size].bAfterA.same;
    if (!twiceSame || !orderFree || !framesDiffer) out.ok = false;
    console.log(`${size} ${out.sizes[size].pixels}: twice-same ${twiceSame ? 'pass' : 'FAIL'}, frame ${frameB} after ${frameA} against fresh ${orderFree ? 'pass' : 'FAIL'}, frames differ ${framesDiffer ? 'pass' : 'FAIL'}`);
    for (const n of frames) console.log(`  frame ${n}: ${first[n]}`);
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
if (PART !== null && PAGE !== null) {
  // One page: its record; then, where this was the layout's last page still owed, the layout made from its pages and held against the records at hand.
  writeJson(pageFile(PART, PAGE), result);
  const made = layoutOnRecord(PART);
  const fromPages = made !== null && made.from.length === PAGES.length ? made.sizes[PART] : null;
  if (fromPages === null) console.log(`determinism: part ${PART}:${PAGE}: the layout's ${PAGES.length} pages are not all on record of this build and these frames yet`);
  else {
    console.log(`${PART} ${fromPages.pixels} from its ${PAGES.length} pages: twice-same ${fromPages.twiceSame ? 'pass' : 'FAIL'}, frame ${frameB} after ${frameA} against fresh ${fromPages.bAfterA.same ? 'pass' : 'FAIL'}, frames differ ${fromPages.framesDiffer ? 'pass' : 'FAIL'}`);
    if (!made.ok) result.ok = false;
    const read = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null);
    const same = (one) => one && JSON.stringify(one.frames) === JSON.stringify(frames) && one.sizes?.[PART] && buildOf(one.sizes[PART]) === buildOf(fromPages) ? one.sizes[PART] : null;
    const whole = read(join(WORK, 'determinism.json'));
    for (const [name, theirs] of [['the layout\'s own run', same(read(partFile(PART)))], ['the whole run', whole && !whole.joinedFrom ? same(whole) : null]]) {
      if (theirs === null) console.log(`determinism: part ${PART} from its pages: no record of ${name} of this build and these frames to hold it against`);
      else if (resultOf(theirs) === resultOf(fromPages)) console.log(`determinism: part ${PART} from its pages: its result is that of ${name}, value by value (${frames.length} frames twice, and frame ${frameB} after ${frameA})`);
      else {
        console.log(`determinism: part ${PART} from its pages: FAIL, its result is not that of ${name} (pages ${resultOf(fromPages)}; ${name} ${resultOf(theirs)})`);
        result.ok = false;
      }
    }
  }
  console.log(result.ok ? `determinism: part ${PART}:${PAGE}: pass` : `determinism: part ${PART}:${PAGE}: FAIL`);
  process.exit(result.ok ? 0 : 1);
}
if (PART !== null) {
  // A part holds its layout's result against the whole run's record, where one of the same build and frames is at hand (not one joined from parts).
  const wholeFile = join(WORK, 'determinism.json');
  const whole = existsSync(wholeFile) ? JSON.parse(readFileSync(wholeFile, 'utf8')) : null;
  const mine = result.sizes[PART];
  const theirs = whole && !whole.joinedFrom && JSON.stringify(whole.frames) === JSON.stringify(result.frames) && whole.sizes?.[PART] && buildOf(whole.sizes[PART]) === buildOf(mine) ? whole.sizes[PART] : null;
  if (theirs === null) console.log(`determinism: part ${PART}: no whole run of this build and these frames is on record to hold it against`);
  else if (resultOf(theirs) === resultOf(mine)) console.log(`determinism: part ${PART}: its result is the whole run's for this layout, value by value (${Object.keys(mine.first).length} frames twice, and frame ${mine.bAfterA.b} after ${mine.bAfterA.a})`);
  else {
    console.log(`determinism: part ${PART}: FAIL, its result is not the whole run's for this layout (part ${resultOf(mine)}; whole ${resultOf(theirs)})`);
    result.ok = false;
  }
  result.againstWhole = theirs === null ? null : resultOf(theirs) === resultOf(mine);
  writeJson(partFile(PART), result);
  console.log(result.ok ? `determinism: part ${PART}: pass` : `determinism: part ${PART}: FAIL`);
  process.exit(result.ok ? 0 : 1);
}
writeJson(join(WORK, 'determinism.json'), result);
console.log(result.ok ? 'determinism: pass' : 'determinism: FAIL');
process.exit(result.ok ? 0 : 1);
