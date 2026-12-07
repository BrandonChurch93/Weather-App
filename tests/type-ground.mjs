// SCREENS.md 8, "Legibility over any sky", judged run by run inside the tight box of each run's glyphs (the lead's
// rulings of 11:40 AM MT, Dec 6, 2026). Not part of `npm run test`. Run alone with
//   node tests/type-ground.mjs                      (uses dist/, or the build WEATHER_DIST names)
//   node tests/type-ground.mjs --route=now --kinds=fog,sunny --layouts=iphone --part=own:now-mark
//   node tests/type-ground.mjs --route=map --query=time=12:00 --text=Phoenix
// Each case is drawn in capture at frame 600. The page hands its runs of type (`window.drawn.typeRuns()`: the tight
// box, the ink, the limit of the ink's row, and the glass panel a run stands on). Then the type is hidden
// (`window.drawn.typeHidden(true)`: the glyphs gone, their shadow kept, every panel still drawn) and the second
// still is the ground. For each run it reads:
//   - the 95th percentile of the ground's relative luminance inside the tight box (R45);
//   - whether that is at most the limit of the run's ink (4.5 to 1);
//   - how far the ink found between the two stills lies from the tight box's four edges (`--prove`), so the box
//     handed is shown to be the glyphs' and no wider.
// It exits 0 when every run judged stands within its limit and no page logged an error, 1 otherwise.
// Stills go to out/work/type-ground/ with a record, type-ground.json.
//
// Defaults: Now on each of the 25 kinds at the three frames (the 75 frames of the spec's test).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { ROOT, readJson } from '../tools/lib/facts.mjs';

const config = readJson('config/showcase.json');
const OUT = join(ROOT, 'out', 'work', 'type-ground');
mkdirSync(OUT, { recursive: true });

const arg = (name) => process.argv.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const FRAME = Number(arg('frame') ?? 600);
const PERCENTILE = 0.95;
/** A pixel is ink where the two stills differ by more than this, of 255, in any channel. */
const INK_STEP = 24;
const route = arg('route') ?? 'now';
const kinds = arg('kinds') === 'none' ? [null] : (arg('kinds')?.split(',') ?? (route === 'now' ? Object.keys(config.kinds) : [null]));
const layouts = arg('layouts')?.split(',') ?? ['desktop', 'ipad', 'iphone'];
const extra = arg('query');
const onlyPart = arg('part');
const onlyText = arg('text');
const prove = process.argv.includes('--prove');
const quiet = process.argv.includes('--failing');
/** A style sheet laid over the page before the stills, for a look at a variant (`--css=<file>`); none by default. */
const cssFile = arg('css');
const css = cssFile ? readFileSync(cssFile, 'utf8') : null;
const tag = arg('tag');
/** The ratio of an ink over a ground, both relative luminance: an ink of a share of white is mixed with its ground first. */
const ratioOf = (share, ground) => (share + (1 - share) * ground + 0.05) / (ground + 0.05);

/** In a blank page: per box, the percentile of the ground's luminance, and the box of the ink between the two stills. */
const read = async ({ ground, type, boxes, scale, percentile, step }) => {
  const open = async (png) => {
    const bytes = Uint8Array.from(atob(png), (c) => c.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(bitmap, 0, 0);
    return { context, width: bitmap.width, height: bitmap.height };
  };
  const under = await open(ground);
  const over = await open(type);
  const linear = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return boxes.map((box) => {
    // The tight box in the still's own pixels: every pixel whose middle lies inside it.
    const x0 = Math.max(0, Math.round(box.rect.x * scale)), y0 = Math.max(0, Math.round(box.rect.y * scale));
    const x1 = Math.min(under.width, Math.max(x0 + 1, Math.round((box.rect.x + box.rect.width) * scale)));
    const y1 = Math.min(under.height, Math.max(y0 + 1, Math.round((box.rect.y + box.rect.height) * scale)));
    if (x1 <= x0 || y1 <= y0) return { ground: null, mean: null, ink: null };
    const data = under.context.getImageData(x0, y0, x1 - x0, y1 - y0).data;
    const light = new Float64Array((x1 - x0) * (y1 - y0));
    let sum = 0;
    for (let i = 0; i < light.length; i += 1) { light[i] = 0.2126 * linear(data[i * 4]) + 0.7152 * linear(data[i * 4 + 1]) + 0.0722 * linear(data[i * 4 + 2]); sum += light[i]; }
    light.sort();
    const found = light[Math.min(light.length - 1, Math.floor(percentile * (light.length - 1) + 0.5))];
    // The ink: where the two stills differ inside the line's box grown by 3 px of the frame each way.
    const grow = Math.ceil(3 * scale);
    const lx0 = Math.max(0, Math.floor(box.line.x * scale) - grow), ly0 = Math.max(0, Math.floor(box.line.y * scale) - grow);
    const lx1 = Math.min(under.width, Math.ceil((box.line.x + box.line.width) * scale) + grow), ly1 = Math.min(under.height, Math.ceil((box.line.y + box.line.height) * scale) + grow);
    let ink = null;
    if (lx1 > lx0 && ly1 > ly0) {
      const a = under.context.getImageData(lx0, ly0, lx1 - lx0, ly1 - ly0).data;
      const b = over.context.getImageData(lx0, ly0, lx1 - lx0, ly1 - ly0).data;
      let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
      for (let y = 0; y < ly1 - ly0; y += 1) for (let x = 0; x < lx1 - lx0; x += 1) {
        const i = (y * (lx1 - lx0) + x) * 4;
        if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > step) {
          if (x < left) left = x; if (x > right) right = x; if (y < top) top = y; if (y > bottom) bottom = y;
        }
      }
      if (right >= left) ink = { x: (lx0 + left) / scale, y: (ly0 + top) / scale, width: (right - left + 1) / scale, height: (bottom - top + 1) / scale };
    }
    return { ground: found, mean: sum / light.length, ink };
  });
};

const rows = [];
const faults = [];
let judged = 0;
await withApp(async ({ browser, origin }) => {
  const bench = await browser.newPage();
  for (const layout of layouts) {
    const format = formatFor(config, layout);
    for (const kind of kinds) {
      const query = [kind ? `kind=${kind}` : null, extra].filter(Boolean).join('&');
      const name = `${layout} ${route}${kind ? ` ${kind}` : ''}${extra ? ` ${extra}` : ''}`;
      const file = `${layout}-${route}${kind ? `-${kind}` : ''}${extra ? `-${extra.replace(/[^a-z0-9]+/gi, '_')}` : ''}${tag ? `-${tag}` : ''}`;
      const app = await openCapture(browser, origin, format, query, route);
      try {
        if (css) await app.page.addStyleTag({ content: css });
        await app.page.evaluate((k) => window.drawn.frame(k), FRAME);
        const all = await app.page.evaluate(() => window.drawn.typeRuns());
        const type = await app.page.screenshot({ path: join(OUT, `${file}-type.png`) });
        await app.page.evaluate(() => window.drawn.typeHidden(true));
        const ground = await app.page.screenshot({ path: join(OUT, `${file}-ground.png`) });
        const runs = all.filter((run) => (onlyPart === null || run.part === onlyPart) && (onlyText === null || run.text.includes(onlyText)));
        if (runs.length === 0) faults.push(`${name}: no run of type is drawn${onlyPart ? ` in ${onlyPart}` : ''}${onlyText ? ` with "${onlyText}"` : ''}`);
        const found = await bench.evaluate(read, { ground: ground.toString('base64'), type: type.toString('base64'), boxes: runs.map((run) => ({ rect: run.rect, line: run.line })), scale: format.scale, percentile: PERCENTILE, step: INK_STEP });
        runs.forEach((run, index) => {
          const { ground: light, mean, ink } = found[index];
          if (light === null) return;
          judged += 1;
          const within = light <= run.limit;
          // How far the ink found lies outside the tight box (over 0: the box is too small) and inside it (the box is too wide), CSS px, the largest of the four edges.
          const edges = ink === null ? null : [run.rect.x - ink.x, run.rect.y - ink.y, ink.x + ink.width - (run.rect.x + run.rect.width), ink.y + ink.height - (run.rect.y + run.rect.height)];
          const outside = edges === null ? null : Math.max(...edges);
          const inside = edges === null ? null : Math.max(...edges.map((edge) => -edge));
          rows.push({ layout, route, kind, query: extra, part: run.part, text: run.text, ink: run.ink, share: run.share, limit: run.limit, on: run.ground, panel: run.panel, rect: run.rect, line: run.line, ground: light, mean, within, inkBox: ink, outside, inside });
          const said = `${name.padEnd(26)} ${(run.part ?? '-').slice(0, 18).padEnd(18)} ${run.text.slice(0, 22).padEnd(22)} ink ${String(typeof run.ink === 'number' ? run.ink.toFixed(2) : run.ink).padEnd(7)} on ${run.ground.padEnd(5)} ground ${light.toFixed(3)} of ${run.limit.toFixed(3)}${within ? '' : '  OVER'}  ${typeof run.ink === 'number' ? `${ratioOf(run.ink * run.share, light).toFixed(2)} to 1` : ''}${prove && edges ? `  box out ${outside.toFixed(1)} in ${inside.toFixed(1)}` : ''}`;
          if (!quiet || !within) console.log(said);
          if (!within) faults.push(`${name}: "${run.text}" (${run.part ?? 'no part'}, on ${run.ground}${run.panel ? ` ${run.panel}` : ''}) stands on ${light.toFixed(3)}, over its ink's ${run.limit}`);
        });
        for (const error of app.errors) faults.push(`${name}: the page logged ${error}`);
      } finally {
        await app.close();
      }
    }
  }
  await bench.close();
});

writeFileSync(join(OUT, 'type-ground.json'), `${JSON.stringify({ frame: FRAME, percentile: PERCENTILE, inkStep: INK_STEP, route, rows, faults }, null, 1)}\n`);
if (faults.length > 0) {
  console.error(`type-ground: ${faults.length} fault(s) in ${judged} runs`);
  for (const fault of faults.slice(0, 400)) console.error(`  ${fault}`);
  process.exit(1);
}
console.log(`type-ground: ${judged} runs stand within the limit of their ink`);
