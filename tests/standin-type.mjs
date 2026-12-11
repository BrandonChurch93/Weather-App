// The type against what lies behind it (fault 85, request Q48): on Now, in each kind, by day and by night (a night kind by night
// alone), on the three layouts,
// no word of the interface stands on a stand-in so that it cannot be read.
//
// The measure: for each run of type the page shows, its ink (the computed colour times the opacity it is shown at) against each
// pixel of the GROUND inside the type's own box, as the contrast of the two luminances (the larger plus 0.05 over the smaller plus
// 0.05, 1 to 21). The box's lower quarter is read (`LOW_SHARE`): a word fails when a quarter of its box stands under
// `READ_FLOOR` to 1.
//
// The ground is the page as it is drawn with the type's ink off: the renderer's canvas (the world, its stand-ins and the glass
// panels) AND every plate of the interface that lies between the canvas and the type (a chip's pill, a bar), as the browser
// composes them. The lead's ruling of Dec 6, 2026, 11:40 AM MT: "type on a glass panel is judged against the panel as drawn
// (SCREENS 8: 'the same 4.5 to 1 holds for the type on them'); the panel stays in the ground pass." Until then the canvas alone
// was read, so a chip's white name was judged against the lit land under its dark pill (the Map by day, 22 runs of 48 on Desktop).
// `GROUND_STYLE` takes the ink off for one picture of the page; the type's colours are read before it.
//
// Whose it is: a case with a failing word is drawn again in the stand-ins' flagged view (`diag=standins` in the address, every stand-in in one
// flag colour). A pixel that changes by more than `FLAG_STEP` levels between the two draws is a stand-in's; a failing word is ON A
// STAND-IN when more than `LOW_SHARE` of its box is. EVERY word under the floor fails its case (the lead's ruling D433, Dec 10,
// 2026: until then a word not on a stand-in was named on a line that began `ok` and the run ended PASSED, exit 0). The two kinds
// stay named apart: a word lost on the sky, the water or a built part is printed as "not on a stand-in" and is its owner's.
//
// Run alone, after a build:  npm run -s build && node tests/standin-type.mjs
// One page a layout, 141 cases (25 kinds by day and by night on three layouts, less the three night kinds by day on each,
// `NIGHT_ALONE`) and one more draw for each case with a word under the floor. MEASURED Dec 6, 2026, 12:57 PM MT, the ground
// read as a picture of the page: 1735.0 s for the 141 cases, none lost on a stand-in (11 cases with a word under 3 that is not
// on a stand-in), on a machine that draws in software and with other work beside it for some minutes; 672.8 s for the ten
// routes' 60 cases (`TYPE_ROUTES=all`). While the canvas alone was read: 798 s. Limit 40 minutes.
// Exit 0: no word under the floor is named; 1: one is, on a stand-in or not (the last line counts the cases of each kind).
// TYPE_OUT names a folder: the words of every case as `words.json`, and a picture of each failing case.
// TYPE_KINDS and TYPE_SIZES narrow the run (comma lists); TYPE_CASES narrows it to named cases (`ipad fog night;iphone ice day`).
// A word that does not read carries its two colours in `words.json`: `ink` (red, green, blue, alpha) and `behind` (the ground's mean
// colour in its box). Whose a failing word is, is still read on the canvas alone (the flagged view is the renderer's).
// TYPE_ROUTES (a comma list of routes, `week,tonight,wind`; `all` for every screen but Now) reads the other screens on the showcase
// day, by day and by night, in place of Now's kinds: 10 routes, 60 cases.
import { mkdirSync, writeFileSync } from 'node:fs';
import { formatFor, openCapture, withApp } from '../tools/lib/browser.mjs';
import { readJson } from '../tools/lib/facts.mjs';
import { caseLine, caseVerdict, lastLine, tally } from '../tools/lib/type-verdict.mjs';

const LIMIT_MINUTES = 40;
/** The least contrast a word is read at: the floor the web's own guideline gives large type and marks. */
const READ_FLOOR = 3;
/** The share of a word's box that may stand under the floor before the word fails. */
const LOW_SHARE = 0.25;
/** The bar drawn: the screen at rest. */
const BAR_READ = 25;
/**
 * The three times a case can name. `day` and `night` are the address's `time`, 12:00 and 23:00: the kind at noon and late, not
 * the page as the showcase shows it. `own` is the kind at its own hour (no `time` in the address, so the kind's `testTime` of
 * config/showcase.json stands: rainbow's Now page at 7:42 PM). `own` is read only for a case that names it in TYPE_CASES
 * (`ipad rainbow own`), so the whole run keeps its 141 cases and its limit.
 */
const TIMES = { day: '12:00', night: '23:00', own: '' };
/**
 * The kinds the data hands by night alone (DATA 4.3: the night column of `skc`, `few`, `sct` and `bkn`; 4.7 for `stars`). They are
 * read by night only (the lead's ruling E, Dec 6, 2026): a night kind at noon is a state no place can be in.
 */
const NIGHT_ALONE = ['clear_night', 'partly_cloudy_night', 'stars'];
const JPEG_QUALITY = 85;
/** The least change of a channel, in levels of 255, by which a pixel is a stand-in's in the flagged view. */
const FLAG_STEP = 8;
/** The stand-ins' flagged view, as the capture names it. */
const FLAG_VIEW = 'standins';
/**
 * The id of the style that takes the type's ink off for the ground's picture, and the style: the glyphs' fill alone goes (with its
 * stroke and its underline), at once. The shadow stays: it is ground the reader sees behind a word, and the frame's own judge keeps
 * it (tests/type-ground.mjs line 8). The `color` is left, so a border or a mark drawn in the current colour stays.
 */
const GROUND_STYLE_ID = 'type-proof-ground';
const GROUND_STYLE = '*, *::before, *::after { -webkit-text-fill-color: transparent !important; -webkit-text-stroke-color: transparent !important; text-decoration-color: transparent !important; transition: none !important; }';

/**
 * Left, named: a word that stands on a kind's own sculpture, which is the screen's figure and is not thinned, would be named here
 * and printed on a line of its own; since D433 it fails its case as every word under the floor does. None is left: the ring's NOW label on the thunderstorm's box (iPad, 10 PM) and at the foot
 * of the ice's icicles (iPhone) was lost while the night's light turned a pale box white; a stand-in's body is now held to a grey
 * at night (`BODY_LIFT`, src/world/standin/settings.ts), and both read (MEASURED Dec 6, 2026).
 */
const LEFT = {};

const config = readJson('config/showcase.json');
const only = (name, all) => (process.env[name] ? process.env[name].split(',') : all);
const kinds = only('TYPE_KINDS', Array.isArray(config.kinds) ? config.kinds : Object.keys(config.kinds));
const sizes = only('TYPE_SIZES', ['desktop', 'ipad', 'iphone']);
/** Every screen but Now, by its route. */
const ROUTES = ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'storm', 'places'];
const routes = process.env.TYPE_ROUTES ? (process.env.TYPE_ROUTES === 'all' ? ROUTES : process.env.TYPE_ROUTES.split(',')) : null;
/** The cases of a layout: a name and its address at a time and a size. */
const cases = routes
  ? routes.map((route) => ({ name: route, address: (time, size) => `/${route}?time=${time}&size=${size}` }))
  : kinds.map((kind) => ({ name: kind, address: (time, size) => `/now?kind=${kind}${time ? `&time=${time}` : ''}&size=${size}` }));
const named = process.env.TYPE_CASES ? process.env.TYPE_CASES.split(';') : null;
const OUT = process.env.TYPE_OUT ?? null;
if (OUT) mkdirSync(OUT, { recursive: true });
const began = Date.now();
const since = () => `${((Date.now() - began) / 1000).toFixed(1)} s`;
const limit = setTimeout(() => { console.log(`OVER THE LIMIT of ${LIMIT_MINUTES} minutes`); process.exit(3); }, LIMIT_MINUTES * 60 * 1000);

/** In the page, first: draws the address and finds every run of type with its ink and its boxes. The page holds them for `readType`. */
const findType = async ([address, bars]) => {
  await window.drawn.setAddress(address, null, bars);
  await window.drawn.pixelHash();
  const found = [];
  const unread = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.textContent.trim();
    const element = node.parentElement;
    if (!text || !element) continue;
    const style = getComputedStyle(element);
    if (style.visibility === 'hidden') continue;
    let opacity = 1; let shown = true;
    for (let e = element; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none') { shown = false; break; } opacity *= parseFloat(cs.opacity); }
    if (!shown || opacity <= 0) continue;
    const ink = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(style.color);
    if (!ink) { unread.push(`${text.slice(0, 24)}: ${style.color}`); continue; }
    const range = document.createRange(); range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter((rect) => rect.width >= 2 && rect.height >= 2).map((rect) => [rect.left, rect.top, rect.right, rect.bottom]);
    found.push({ text, rgb: [Number(ink[1]), Number(ink[2]), Number(ink[3])], alpha: (ink[4] === undefined ? 1 : Number(ink[4])) * opacity, rects });
  }
  window.typeProof = { found, unread };
  return found.length;
};

/** In the page, second: reads every run of type found against the ground (a picture of the page with the ink off, as base64 PNG). */
const readType = async ([address, bars, floor, lowShare, flagStep, flagView, groundPng]) => {
  const canvas = document.querySelector('canvas');
  const gl = canvas.getContext('webgl2');
  const [W, H] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
  // The flagged view is named in the address (every address here has its words): an address names its view or has the page's own (fault 112).
  const drawn = async (flag) => {
    await window.drawn.setAddress(flag ? `${address}&diag=${flag}` : address, null, bars);
    await window.drawn.pixelHash();
    const read = new Uint8Array(W * H * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, read);
    return read;
  };
  const bytes = await drawn(null);
  const frame = canvas.getBoundingClientRect();
  const [sx, sy] = [W / frame.width, H / frame.height];
  // The ground: the page's picture, its rows from the top, its scale the picture's width over the window's.
  const picture = await createImageBitmap(new Blob([Uint8Array.from(atob(groundPng), (c) => c.charCodeAt(0))], { type: 'image/png' }));
  const [GW, GH] = [picture.width, picture.height];
  const board = new OffscreenCanvas(GW, GH).getContext('2d', { willReadFrequently: true });
  board.drawImage(picture, 0, 0);
  const ground = board.getImageData(0, 0, GW, GH).data;
  const [gx, gy] = [GW / window.innerWidth, GH / window.innerHeight];
  const linear = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const light = (r, g, b) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  const words = [];
  const { found, unread } = window.typeProof;
  for (const { text, rgb: [r, g, b], alpha, rects } of found) {
    const all = [];
    const cuts = [];
    const sum = [0, 0, 0];
    let box = null;
    for (const [left, top, right, bottom] of rects) {
      // The word's box on the canvas (for whose it is) and on the ground's picture (for how it reads).
      const [x0, x1] = [Math.max(0, Math.floor((left - frame.left) * sx)), Math.min(W, Math.ceil((right - frame.left) * sx))];
      const [y0, y1] = [Math.max(0, Math.floor((top - frame.top) * sy)), Math.min(H, Math.ceil((bottom - frame.top) * sy))];
      if (x1 <= x0 || y1 <= y0) continue;
      cuts.push([x0, x1, y0, y1]);
      box = box ? [Math.min(box[0], left), Math.min(box[1], top), Math.max(box[2], right), Math.max(box[3], bottom)] : [left, top, right, bottom];
      const [u0, u1] = [Math.max(0, Math.floor(left * gx)), Math.min(GW, Math.ceil(right * gx))];
      const [v0, v1] = [Math.max(0, Math.floor(top * gy)), Math.min(GH, Math.ceil(bottom * gy))];
      for (let y = v0; y < v1; y += 1) {
        for (let x = u0; x < u1; x += 1) {
          const p = (y * GW + x) * 4;
          const behind = light(ground[p], ground[p + 1], ground[p + 2]);
          sum[0] += ground[p]; sum[1] += ground[p + 1]; sum[2] += ground[p + 2];
          const seen = light(r * alpha + ground[p] * (1 - alpha), g * alpha + ground[p + 1] * (1 - alpha), b * alpha + ground[p + 2] * (1 - alpha));
          all.push((Math.max(seen, behind) + 0.05) / (Math.min(seen, behind) + 0.05));
        }
      }
    }
    if (!box || all.length === 0) continue;
    all.sort((a, c) => a - c);
    const low = all[Math.floor(all.length * lowShare)];
    words.push({ text: text.slice(0, 32), low: Number(low.toFixed(2)), mid: Number(all[Math.floor(all.length / 2)].toFixed(2)), box: box.map((v) => Math.round(v)), reads: low >= floor, cuts, ink: [r, g, b, Number(alpha.toFixed(2))], behind: sum.map((v) => Math.round(v / all.length)) });
  }
  // Whose: the same address in the stand-ins' flagged view; a pixel that changes is a stand-in's.
  if (words.some((one) => !one.reads)) {
    const flagged = await drawn(flagView);
    for (const one of words) {
      if (one.reads) continue;
      let count = 0; let theirs = 0;
      for (const [x0, x1, y0, y1] of one.cuts) {
        for (let y = y0; y < y1; y += 1) {
          const row = (H - 1 - y) * W;
          for (let x = x0; x < x1; x += 1) {
            const p = (row + x) * 4;
            count += 1;
            if (Math.max(Math.abs(bytes[p] - flagged[p]), Math.abs(bytes[p + 1] - flagged[p + 1]), Math.abs(bytes[p + 2] - flagged[p + 2])) > flagStep) theirs += 1;
          }
        }
      }
      one.standIn = Number((theirs / count).toFixed(2));
    }
    await drawn(null);
  }
  // The two colours are kept for a word that does not read: its ink (with its alpha) and the ground's mean colour in its box.
  for (const one of words) { delete one.cuts; if (one.reads) { delete one.ink; delete one.behind; } }
  return { words, unread };
};

const verdicts = [];
const all = {};
await withApp(async ({ browser, origin }) => {
  for (const size of sizes) {
    const app = await openCapture(browser, origin, formatFor(config, size));
    for (const { name: kind, address: addressOf } of cases) {
      for (const [when, time] of Object.entries(TIMES)) {
        if (!routes && when === 'day' && NIGHT_ALONE.includes(kind)) continue;
        if (when === 'own' ? Boolean(routes) || !named?.includes(`${size} ${kind} own`) : named && !named.includes(`${size} ${kind} ${when}`)) continue;
        const address = addressOf(time, size);
        await app.page.evaluate(findType, [address, BAR_READ]);
        // The ground: one picture of the page with the type's ink off, the style taken away again before anything else is read.
        await app.page.addStyleTag({ content: GROUND_STYLE }).then((tag) => tag.evaluate((element, id) => { element.id = id; }, GROUND_STYLE_ID));
        const ground = await app.page.screenshot({ type: 'png' });
        await app.page.evaluate((id) => document.getElementById(id)?.remove(), GROUND_STYLE_ID);
        const read = await app.page.evaluate(readType, [address, BAR_READ, READ_FLOOR, LOW_SHARE, FLAG_STEP, FLAG_VIEW, ground.toString('base64')]);
        const onOne = read.words.filter((one) => !one.reads && one.standIn > LOW_SHARE);
        const left = onOne.filter((one) => (LEFT[`${size} ${kind} ${when}`] ?? []).includes(one.text));
        const lost = onOne.filter((one) => !left.includes(one));
        if (left.length) console.log(`left ${size} ${kind} ${when}: ${left.map((one) => `"${one.text}" ${one.low}`).join('; ')} on the kind's own sculpture`);
        const others = read.words.filter((one) => !one.reads && !(one.standIn > LOW_SHARE));
        all[`${size} ${kind} ${when}`] = read;
        // A case fails where ANY word is under the floor, on a stand-in or not (the lead's ruling D433, Dec 10, 2026; tools/lib/type-verdict.mjs).
        verdicts.push(caseVerdict({ lost, left, others }));
        console.log(caseLine({ size, kind, when, runs: read.words.length, lost, left, others, unread: read.unread, pageErrors: app.errors.length, since: since(), floor: READ_FLOOR }));
        if (OUT && (lost.length || others.length)) await app.page.screenshot({ path: `${OUT}/${size}-${kind}-${when}.jpg`, type: 'jpeg', quality: JPEG_QUALITY });
      }
    }
    await app.close();
  }
});
if (OUT) writeFileSync(`${OUT}/words.json`, JSON.stringify(all));
clearTimeout(limit);
const end = lastLine(tally(verdicts), READ_FLOOR, since());
console.log(end.line);
process.exit(end.exit);
