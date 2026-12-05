// SCREENS.md 8, "Legibility over any sky", on the brightest sky (`fog` at noon), for the type whose share of white
// the approved pictures set under the table's (`LINE_WHITE` and its like in src/ui/type/settings.ts). Not part of
// `npm run test`. Run alone with
//   node tests/screens-fog-contrast.mjs            (uses dist/; add --build to build first)
// Each case is drawn in capture at frame 600 on the three frames, then again with every letter hidden, so the second
// still is the ground alone. For each block of type it reads:
//   - the block's box and the share of white it is drawn with (the alpha of its computed colour);
//   - the 95th percentile of the ground's relative luminance inside that box;
//   - the contrast of white at that share over that ground, which must reach the floor (CONTRAST_FLOOR).
// It exits 0 when every block reaches the floor and no page logged an error, 1 otherwise.
// Stills go to out/work/fog-contrast/ with a record, fog-contrast.json.
//
// The storm's pages have no storm in the fog set, so they are read at noon on the showcase day instead.
// Rerun it when the world's fog is on main: the sky drawn before that is a stand-in.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { ROOT, readJson } from '../tools/lib/facts.mjs';

if (process.argv.includes('--build')) {
  const build = spawnSync(process.execPath, ['tools/build.mjs'], { cwd: ROOT, stdio: 'inherit' });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const config = readJson('config/showcase.json');
const OUT = join(ROOT, 'out', 'work', 'fog-contrast');
mkdirSync(OUT, { recursive: true });

// The floor is the type's own setting, read from its file so the number lives in one place.
const settings = readFileSync(join(ROOT, 'src/ui/type/settings.ts'), 'utf8');
const FLOOR = Number(/export const CONTRAST_FLOOR = ([0-9.]+);/.exec(settings)?.[1]);
if (!(FLOOR > 1)) throw new Error('CONTRAST_FLOOR was not found in src/ui/type/settings.ts');

const FRAME = 600;
const PERCENTILE = 0.95;
const FOG_AT_NOON = 'kind=fog&time=12:00';
const SHOWCASE_AT_NOON = 'time=12:00';
const LINE = '[data-reading-line]';
const END_LINE = '[data-heading-end]';
const CASES = [
  { route: 'wind', query: FOG_AT_NOON, block: LINE },
  { route: 'humidity', query: FOG_AT_NOON, block: LINE },
  { route: 'pressure', query: FOG_AT_NOON, block: LINE },
  { route: 'sun', query: FOG_AT_NOON, block: LINE },
  { route: 'moon', query: FOG_AT_NOON, block: LINE },
  { route: 'storm', query: SHOWCASE_AT_NOON, block: END_LINE },
  { route: 'warning', query: SHOWCASE_AT_NOON, block: END_LINE },
];

// The arithmetic of src/ui/type/legibility.ts, kept in step with it by hand: the contrast formula of the Web
// Content Accessibility Guidelines 2.1 for white at a share over a grey ground.
const toLinear = (channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
const fromLinear = (light) => (light <= 0.0031308 ? light * 12.92 : 1.055 * light ** (1 / 2.4) - 0.055);
const contrastOfWhiteShare = (share, ground) => (toLinear(share + (1 - share) * fromLinear(ground)) + 0.05) / (ground + 0.05);

/** In the page: each block's box and the colour it is drawn with. */
const readBlocks = (selector) =>
  [...document.querySelectorAll(selector)]
    .map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const box = range.getBoundingClientRect();
      const style = getComputedStyle(el);
      return { text: el.textContent.trim().slice(0, 48), x: box.left, y: box.top, w: box.width, h: box.height, colour: style.color, weight: style.fontWeight };
    })
    .filter((block) => block.w > 2 && block.h > 2);

/** In the page: no letter is drawn, so the next still is the ground alone. */
const hideLetters = () => {
  const style = document.createElement('style');
  style.textContent = '* { color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important; }';
  document.head.appendChild(style);
};

/** In a blank page: the given percentile of the relative luminance inside each box of a PNG still. */
const groundOf = async ({ png, boxes, scale, percentile }) => {
  const bytes = Uint8Array.from(atob(png), (c) => c.charCodeAt(0));
  const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(bitmap, 0, 0);
  const linear = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return boxes.map((box) => {
    const x = Math.max(0, Math.floor(box.x * scale));
    const y = Math.max(0, Math.floor(box.y * scale));
    const w = Math.max(1, Math.min(bitmap.width - x, Math.ceil(box.w * scale) + 1));
    const h = Math.max(1, Math.min(bitmap.height - y, Math.ceil(box.h * scale) + 1));
    const data = context.getImageData(x, y, w, h).data;
    const light = new Float64Array(w * h);
    for (let i = 0; i < light.length; i += 1) light[i] = 0.2126 * linear(data[i * 4]) + 0.7152 * linear(data[i * 4 + 1]) + 0.0722 * linear(data[i * 4 + 2]);
    light.sort();
    return light[Math.min(light.length - 1, Math.floor(percentile * (light.length - 1) + 0.5))];
  });
};

/** The share of white of a computed colour: its alpha, when the colour is white. */
function shareOf(colour) {
  const parts = colour.match(/[0-9.]+/g)?.map(Number) ?? [];
  if (parts.length < 3 || parts[0] !== 255 || parts[1] !== 255 || parts[2] !== 255) return null;
  return parts.length > 3 ? parts[3] : 1;
}

const rows = [];
const faults = [];
await withApp(async ({ browser, origin }) => {
  const bench = await browser.newPage();
  for (const layout of ['desktop', 'ipad', 'iphone']) {
    const format = formatFor(config, layout);
    for (const one of CASES) {
      const name = `${layout} ${one.route}`;
      const app = await openCapture(browser, origin, format, one.query, one.route);
      try {
        await app.page.evaluate((k) => window.drawn.frame(k), FRAME);
        const blocks = await app.page.evaluate(readBlocks, one.block);
        await app.page.screenshot({ path: join(OUT, `${layout}-${one.route}-type.png`) });
        await app.page.evaluate(hideLetters);
        await app.page.evaluate((k) => window.drawn.frame(k), FRAME);
        const still = await app.page.screenshot({ path: join(OUT, `${layout}-${one.route}-ground.png`) });
        const grounds = await bench.evaluate(groundOf, { png: still.toString('base64'), boxes: blocks, scale: format.scale, percentile: PERCENTILE });
        if (blocks.length === 0) faults.push(`${name}: no block ${one.block} is drawn`);
        blocks.forEach((block, index) => {
          const share = shareOf(block.colour);
          const ground = grounds[index];
          const contrast = share === null ? null : contrastOfWhiteShare(share, ground);
          rows.push({ layout, route: one.route, query: one.query, text: block.text, colour: block.colour, weight: block.weight, share, ground, contrast, floor: FLOOR });
          const said = `${name.padEnd(17)} ${block.text.slice(0, 30).padEnd(30)} white ${share === null ? block.colour : share.toFixed(2)}  ground ${ground.toFixed(4)}  contrast ${contrast === null ? 'not read' : contrast.toFixed(2)}`;
          console.log(said);
          if (contrast === null) faults.push(`${name}: "${block.text}" is not a share of white (${block.colour})`);
          else if (contrast < FLOOR) faults.push(`${name}: "${block.text}" at ${share} of white has contrast ${contrast.toFixed(2)} over a ground of ${ground.toFixed(4)}, under ${FLOOR}`);
        });
        for (const error of app.errors) faults.push(`${name}: the page logged ${error}`);
      } finally {
        await app.close();
      }
    }
  }
  await bench.close();
});

writeFileSync(join(OUT, 'fog-contrast.json'), `${JSON.stringify({ floor: FLOOR, frame: FRAME, percentile: PERCENTILE, rows, faults }, null, 2)}\n`);
if (faults.length > 0) {
  console.error(`screens-fog-contrast: ${faults.length} fault(s)`);
  for (const fault of faults) console.error(`  ${fault}`);
  process.exit(1);
}
console.log(`screens-fog-contrast: ${rows.length} blocks on ${CASES.length} pages and three frames reach ${FLOOR}`);
