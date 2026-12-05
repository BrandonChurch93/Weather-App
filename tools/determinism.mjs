// npm run determinism [-- --frames 0,37,500 --sizes desktop,ipad,iphone]
// The repeatability proof. On each size it draws the same frames twice, each
// on a fresh page, and compares the sha256 of the pixels; then it draws frame
// B after frame A on one page and compares it with B on a fresh load. It also
// fails if capture made any call outside the page's own files.
import { join } from 'node:path';
import { formatFor, openCapture, withApp, LAUNCH_FLAGS } from './lib/browser.mjs';
import { readJson } from './lib/facts.mjs';
import { WORK, arg, recordOf, writeJson } from './lib/record.mjs';

const config = readJson('config/showcase.json');
const frames = arg('frames', '0,37,500').split(',').map(Number);
const sizes = arg('sizes', 'desktop,ipad,iphone').split(',');
const [frameA, frameB] = [frames[0], frames[frames.length - 1]];

const result = await withApp(async ({ browser, origin, executablePath, version }) => {
  const out = { ok: true, frames, sizes: {}, outsideCalls: [], pageErrors: [], browser: { executablePath, version, flags: LAUNCH_FLAGS } };
  const drawFresh = async (format, list) => {
    const app = await openCapture(browser, origin, format);
    const hashes = [];
    for (const n of list) {
      await app.page.evaluate((frame) => window.drawn.frame(frame), n);
      hashes.push(await app.page.evaluate(() => window.drawn.pixelHash()));
    }
    const info = await app.page.evaluate(() => window.drawn.info());
    out.outsideCalls.push(...app.outside);
    out.pageErrors.push(...app.errors);
    await app.close();
    return { hashes, info };
  };
  for (const size of sizes) {
    const format = formatFor(config, size);
    const first = {};
    const second = {};
    let info = null;
    for (const n of frames) {
      const one = await drawFresh(format, [n]);
      first[n] = one.hashes[0];
      info = one.info;
    }
    for (const n of frames) second[n] = (await drawFresh(format, [n])).hashes[0];
    const after = (await drawFresh(format, [frameA, frameB])).hashes[1];
    const twiceSame = frames.every((n) => first[n] === second[n]);
    const framesDiffer = new Set(Object.values(first)).size === frames.length;
    const orderFree = after === first[frameB];
    out.sizes[size] = {
      pixels: `${info.format.pixelWidth}x${info.format.pixelHeight}`,
      first, second, twiceSame,
      bAfterA: { a: frameA, b: frameB, afterA: after, fresh: first[frameB], same: orderFree },
      framesDiffer,
      record: recordOf(info),
    };
    if (!twiceSame || !orderFree || !framesDiffer) out.ok = false;
    console.log(`${size} ${out.sizes[size].pixels}: twice-same ${twiceSame ? 'pass' : 'FAIL'}, frame ${frameB} after ${frameA} against fresh ${orderFree ? 'pass' : 'FAIL'}, frames differ ${framesDiffer ? 'pass' : 'FAIL'}`);
    for (const n of frames) console.log(`  frame ${n}: ${first[n]}`);
  }
  if (out.outsideCalls.length > 0 || out.pageErrors.length > 0) out.ok = false;
  console.log(`no-outside: ${out.outsideCalls.length === 0 ? 'pass' : `FAIL ${out.outsideCalls.join(', ')}`}`);
  if (out.pageErrors.length > 0) console.log(`page errors: ${out.pageErrors.join('; ')}`);
  return out;
});
writeJson(join(WORK, 'determinism.json'), result);
console.log(result.ok ? 'determinism: pass' : 'determinism: FAIL');
process.exit(result.ok ? 0 : 1);
