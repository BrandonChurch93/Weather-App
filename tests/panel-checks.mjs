// The canvas's glass panels, checked on the built app in a browser (kit/03-METHOD.md part 15; kit/04-LOOK.md,
// Glass panels; the lead's bars of D214). Run alone with
//   node tests/panel-checks.mjs            (uses dist/; add --build to build first)
// Desktop Now in capture, where the canvas draws the glass and the page lays no fill:
//   - panel-register: at device scale 1 and 2 the glass the canvas drew (its lit line, found in the picture) stands
//     on the control the page drew (its own box) to 1 device px, on the four sides of the tab pill and the search
//     field, and the lit tab's glass on the panel the interface gave;
//   - the colours, at scale 2, read at the same places of the approved Desktop 01 Now and of ours: the field's
//     upper third, the pill beside its lit tab, the lit tab beside its word, and the lit tab's gradient at four
//     rows from under its upper line to its foot, each channel within 10;
//   - the field's upper edge is one bright line about 1 CSS px;
//   - a panel is never a flat box: the field's upper third is lighter than its middle;
//   - where the stand-in drawer draws the picture (`drawer=standins`) the page lays its own fill, the named fallback;
// Desktop and iPad Search with a list:
//   - the screen underneath is cut away under the list's glass (the picture inside the list is the same with that
//     screen hidden), the tab pill's glass is handed once, under the dim, and the field alone stands over the dim.
// The film's size step, iPhone to iPad:
//   - on the move's first frame the search button's glass is handed where the left address alone has it, on the
//     page's own control (the face takes the insets of the address asked, not the store's).
// The record goes to out/work/panel-checks/panel-checks.json with the two stills.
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
const OUT = join(ROOT, 'out', 'work', 'panel-checks');
mkdirSync(OUT, { recursive: true });
const APPROVED = join(ROOT, 'references', 'approved', 'screens', 'desktop', 'Weather App - Desktop 01 Now - 2816x1584.png');
/** MEASURED on the approved picture, device px at scale 2: the boxes of the three panels (left, top, right and bottom, the last two outside). */
// The lit tab's gradient (the lead's reading of the approved picture, 1:08 PM MT Dec 5): the columns 1188 to 1208 of
// the approved, left of the word, at the rows 112, 124, 136 and 160: from about 126, 133, 151 under the upper line
// to about 65, 76, 105 at the foot. Read in both pictures from the lit tab's own left and upper sides, lines
// included (the approved tab's: 1173.5 and 108), so the widths of the words do not move the reading.
const APPROVED_LIT_WHOLE = [1173.5, 108, 1316, 180];
const LIT_ROWS = [112, 124, 136, 160].map((row) => ({ name: `litRow${row}`, what: 'row', from: (1188 - 1173.5) / 2, to: (1208 - 1173.5) / 2, down: (row - 108) / 2 }));
const APPROVED_BOXES = { field: [2116, 100, 2716, 188], pill: [1165, 100, 1652, 188], lit: [1174, 110, 1315, 178] };
/** A channel of ours may stand this far from the approved picture's at the same place (the lead's bar, D214). */
const COLOUR_WITHIN = 10;
/** The glass and the control's own box agree to this many device px. */
const REGISTER_WITHIN = 1;
const failures = [];
const record = { register: {}, colours: {}, line: {}, fallback: {}, list: {} };

/** In the page: a PNG's pixels, then the readings asked of them. Boxes are device px. */
const readPicture = (page, png, asks) =>
  page.evaluate(async ({ data, asks }) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(bitmap, 0, 0);
    const pixels = context.getImageData(0, 0, bitmap.width, bitmap.height).data;
    const W = bitmap.width, H = bitmap.height;
    const at = (x, y) => { const i = (Math.max(0, Math.min(H - 1, Math.round(y))) * W + Math.max(0, Math.min(W - 1, Math.round(x)))) * 4; return [pixels[i], pixels[i + 1], pixels[i + 2]]; };
    const sum = (x, y) => { const c = at(x, y); return c[0] + c[1] + c[2]; };
    const mean = (x0, y0, x1, y1) => {
      const total = [0, 0, 0]; let n = 0;
      for (let y = Math.round(y0); y < Math.round(y1); y += 1) for (let x = Math.round(x0); x < Math.round(x1); x += 1) { const c = at(x, y); total[0] += c[0]; total[1] += c[1]; total[2] += c[2]; n += 1; }
      return total.map((value) => Math.round((value / Math.max(1, n)) * 10) / 10);
    };
    // The first pixel along a walk from outside a box inward that is lit over the ground the walk began on.
    const edge = (x, y, dx, dy, reach, over) => {
      const ground = sum(x, y);
      for (let step = 1; step <= reach; step += 1) if (sum(x + dx * step, y + dy * step) > ground + over) return { x: x + dx * step, y: y + dy * step };
      return null;
    };
    const out = {};
    for (const ask of asks) {
      const [l, t, r, b] = ask.box;
      const k = ask.scale, back = Math.round((ask.back ?? 3) * k) + 1, reach = back * 3 + 2;
      if (ask.what === 'edges') {
        const across = l + (r - l) * ask.acrossAt, down = (t + b) / 2;
        const top = edge(across, Math.round(t) - back, 0, 1, reach, ask.over), bottom = edge(across, Math.round(b) - 1 + back, 0, -1, reach, ask.over);
        const left = edge(Math.round(l) - back, down, 1, 0, reach, ask.over), right = edge(Math.round(r) - 1 + back, down, -1, 0, reach, ask.over);
        out[ask.name] = { left: left && left.x, top: top && top.y, right: right && right.x + 1, bottom: bottom && bottom.y + 1 };
      } else if (ask.what === 'mean') {
        const [fx0, fy0, fx1, fy1] = ask.share, inset = Math.round(1.5 * k);
        out[ask.name] = mean(l + (r - l) * fx0, t + inset + (b - t - 2 * inset) * fy0, l + (r - l) * fx1, t + inset + (b - t - 2 * inset) * fy1);
      } else if (ask.what === 'row') {
        // One row of the box, a run of columns counted from the box's own left and upper sides (CSS px).
        const y = Math.round(t + ask.down * k);
        out[ask.name] = mean(l + ask.from * k, y, l + ask.to * k, y + 1);
      } else if (ask.what === 'line') {
        // Down one column through the upper edge: the rows lit over half the way from the ground to the brightest.
        const x = l + (r - l) * ask.acrossAt, rows = [];
        for (let y = Math.round(t) - back; y < Math.round(t) + back * 2; y += 1) rows.push({ y, rgb: at(x, y), sum: sum(x, y) });
        const ground = rows[0].sum, peak = rows.reduce((best, row) => (row.sum > best.sum ? row : best), rows[0]);
        const lit = rows.filter((row) => row.sum > ground + (peak.sum - ground) / 2);
        const linear = (v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
        out[ask.name] = { rows: lit.length, cssPx: lit.length / k, peak: peak.rgb, luminance: Math.round((0.2126 * linear(peak.rgb[0]) + 0.7152 * linear(peak.rgb[1]) + 0.0722 * linear(peak.rgb[2])) * 1000) / 1000 };
      }
    }
    return out;
  }, { data: png.toString('base64'), asks });

/** The readings of colour, the same of the approved picture and of ours: a share of the box inside its lines. */
const colourAsks = (boxes, scale) => [
  { name: 'fieldUpperThird', what: 'mean', scale, box: boxes.field, share: [0.7, 0, 0.9, 1 / 3] },
  { name: 'fieldMiddle', what: 'mean', scale, box: boxes.field, share: [0.7, 0.4, 0.9, 0.6] },
  // Between the lit tab and the next word: the same share of the pill's width in both pictures, clear of both pictures' letters.
  { name: 'pillBesideLit', what: 'mean', scale, box: boxes.pill, share: [0.343, 0, 0.357, 1] },
  { name: 'litBesideWord', what: 'mean', scale, box: boxes.lit, share: [0.08, 0, 0.2, 1] },
];

await withApp(async ({ browser, origin }) => {
  const desktop = formatFor(config, 'desktop');
  for (const scale of [2, 1]) {
    const app = await openCapture(browser, origin, { ...desktop, scale }, 'data=showcase', '');
    const problems = [];
    app.page.on('console', (message) => { if (message.type() === 'error') problems.push(message.text().slice(0, 300)); });
    const page = await app.page.evaluate(async () => {
      await window.drawn.frame(0);
      const box = (el) => { const rect = el.getBoundingClientRect(); return [rect.left, rect.top, rect.right, rect.bottom]; };
      const panels = {};
      for (const one of window.drawn.interfacePanels().panels) panels[one.id] = { box: [one.rect.x, one.rect.y, one.rect.x + one.rect.width, one.rect.y + one.rect.height], radius: one.radius, state: one.state };
      const root = document.querySelector('[data-interface]');
      const pill = document.querySelector('[data-part="tab-pill"]');
      return {
        by: root.getAttribute('data-panels'),
        ratio: window.devicePixelRatio,
        pill: box(pill),
        field: box(document.querySelector('[data-control="search-field"]')),
        pillFill: getComputedStyle(pill.querySelector('nav')).backgroundColor,
        panels,
        drawn: window.drawn.info().world.pipeline,
      };
    });
    const png = await app.page.screenshot({ type: 'png' });
    writeFileSync(join(OUT, `desktop-now-panels-scale-${scale}.png`), png);
    const k = page.ratio;
    const device = (css) => css.map((value) => value * k);
    const lit = page.panels['tab-pill:now'];
    const boxes = { pill: device(page.pill), field: device(page.field), lit: lit ? device(lit.box) : null };
    const asks = [
      { name: 'pill', what: 'edges', scale: k, box: boxes.pill, acrossAt: 0.8, over: 120 },
      { name: 'field', what: 'edges', scale: k, box: boxes.field, acrossAt: 0.8, over: 120 },
      // The lit tab lies in the pill, 4 CSS px inside its line: the walk begins nearer, on the pill's own glass, and at the tab's middle, clear of its round ends.
      ...(boxes.lit ? [{ name: 'lit', what: 'edges', scale: k, box: boxes.lit, acrossAt: 0.5, over: 70, back: 1 }] : []),
      { name: 'fieldLine', what: 'line', scale: k, box: boxes.field, acrossAt: 0.8 },
      ...(scale === 2 && boxes.lit ? [...colourAsks(boxes, k), ...LIT_ROWS.map((ask) => ({ ...ask, scale: k, box: boxes.lit }))] : []),
    ];
    const seen = await readPicture(app.page, png, asks);
    const mine = { by: page.by, pillFill: page.pillFill, boxes, glass: {}, worstPx: 0 };
    if (page.by !== 'canvas') failures.push(`scale ${scale}: the interface says its glass is the ${page.by}'s`);
    if (!/rgba\(0, 0, 0, 0\)|transparent/.test(page.pillFill)) failures.push(`scale ${scale}: the page still fills the tab pill (${page.pillFill})`);
    if (!lit) failures.push(`scale ${scale}: the interface gave no panel tab-pill:now`);
    // The page's control and the panel the interface gave the canvas are one box.
    for (const [name, id] of [['pill', 'tab-pill'], ['field', 'search-field']]) {
      const given = page.panels[id];
      if (!given) { failures.push(`scale ${scale}: the interface gave no panel ${id}`); continue; }
      const off = Math.max(...given.box.map((value, i) => Math.abs(value - page[name][i])));
      if (off > 0.5) failures.push(`scale ${scale}: the panel ${id} (${given.box.join(', ')}) is not the control's own box (${page[name].join(', ')})`);
    }
    for (const name of ['pill', 'field', 'lit']) {
      if (!boxes[name]) continue;
      const found = seen[name], want = { left: boxes[name][0], top: boxes[name][1], right: boxes[name][2], bottom: boxes[name][3] };
      mine.glass[name] = { found, want };
      for (const side of ['left', 'top', 'right', 'bottom']) {
        if (found[side] === null) { failures.push(`panel-register, scale ${scale}: no glass found on the ${side} of the ${name}`); continue; }
        const off = Math.abs(found[side] - want[side]);
        mine.worstPx = Math.max(mine.worstPx, off);
        if (off > REGISTER_WITHIN) failures.push(`panel-register, scale ${scale}: the ${name}'s glass stands ${off.toFixed(2)} device px off its control on the ${side} (${found[side]} against ${want[side]})`);
      }
    }
    record.register[`scale${scale}`] = mine;
    record.line[`scale${scale}`] = seen.fieldLine;
    if (seen.fieldLine.cssPx < 0.5 || seen.fieldLine.cssPx > 2) failures.push(`scale ${scale}: the field's upper line is ${seen.fieldLine.cssPx} CSS px, wanted about 1`);
    if (scale === 2) {
      if (seen.fieldLine.luminance < 0.35) failures.push(`the field's upper line has a relative luminance of ${seen.fieldLine.luminance}, wanted about 0.5`);
      const approved = await readPicture(app.page, readFileSync(APPROVED), [...colourAsks(APPROVED_BOXES, 2), ...LIT_ROWS.map((ask) => ({ ...ask, scale: 2, box: APPROVED_LIT_WHOLE })), { name: 'fieldLine', what: 'line', scale: 2, box: APPROVED_BOXES.field, acrossAt: 0.8 }]);
      record.line.approved = approved.fieldLine;
      for (const name of ['fieldUpperThird', 'fieldMiddle', 'pillBesideLit', 'litBesideWord', ...LIT_ROWS.map((ask) => ask.name)]) {
        const ours = seen[name], theirs = approved[name];
        if (!ours) continue;
        const off = Math.max(...ours.map((value, i) => Math.abs(value - theirs[i])));
        record.colours[name] = { ours, approved: theirs, worstChannel: Math.round(off * 10) / 10 };
        if (off > COLOUR_WITHIN) failures.push(`${name}: ours ${ours.join(', ')} against the approved ${theirs.join(', ')}, ${off.toFixed(1)} off in a channel (wanted within ${COLOUR_WITHIN})`);
      }
      // Never a flat box: the upper third is lighter than the middle.
      if (seen.fieldUpperThird && seen.fieldMiddle && seen.fieldUpperThird[1] - seen.fieldMiddle[1] < 8) failures.push(`the field is a flat fill: upper third ${seen.fieldUpperThird.join(', ')}, middle ${seen.fieldMiddle.join(', ')}`);
    }
    for (const problem of [...problems, ...app.errors]) failures.push(`scale ${scale}: the page said ${problem}`);
    await app.close();
  }

  // The named fallback: where the stand-in drawer draws the picture it has no pass for panels, and the page lays its own fill.
  {
    const app = await openCapture(browser, origin, { ...desktop, scale: 1 }, 'data=showcase&drawer=standins', '');
    const page = await app.page.evaluate(() => ({
      by: document.querySelector('[data-interface]').getAttribute('data-panels'),
      pillFill: getComputedStyle(document.querySelector('[data-part="tab-pill"] nav')).backgroundColor,
      drawer: window.drawn.info().world?.drawer ?? null,
    }));
    record.fallback = page;
    if (page.by !== 'page') failures.push(`drawer=standins: the interface says its glass is the ${page.by}'s, wanted the page's`);
    if (/rgba\(0, 0, 0, 0\)|transparent/.test(page.pillFill)) failures.push('drawer=standins: the page lays no fill under the tab pill');
    await app.close();
  }

  // Search's list on Desktop and iPad: the canvas's glass lies under the whole page, so the page cuts the screen
  // underneath away where the list stands. Inside the list the picture is the same with that screen drawn and with
  // it hidden; outside it is not. The tab pill is dimmed once, under the dim, and the field alone stands over it.
  for (const size of ['desktop', 'ipad']) {
    const app = await openCapture(browser, origin, { ...formatFor(config, size), scale: 1 }, 'data=showcase&q=Sea', 'search');
    const page = await app.page.evaluate(async () => {
      await window.drawn.frame(0);
      const under = document.querySelector('[data-under]');
      const panels = window.drawn.interfacePanels().panels;
      const list = panels.find((panel) => panel.id === 'search-list') ?? null;
      const style = under ? getComputedStyle(under) : null;
      return { by: document.querySelector('[data-interface]').getAttribute('data-panels'), ids: panels.map((panel) => panel.id), list, cut: under?.getAttribute('data-cut') ?? null, mask: style ? style.maskImage : null, composite: style ? style.maskComposite : null };
    });
    const withUnder = await app.page.screenshot({ type: 'png' });
    await app.page.evaluate(() => { document.querySelector('[data-under]').style.visibility = 'hidden'; });
    const without = await app.page.screenshot({ type: 'png' });
    writeFileSync(join(OUT, `${size}-search-list.png`), withUnder);
    const dim = page.ids.indexOf('search-dim');
    const over = page.ids.slice(dim + 1);
    if (page.by !== 'canvas') failures.push(`${size} Search: the interface says its glass is the ${page.by}'s`);
    if (!page.list) failures.push(`${size} Search: the interface gave no panel search-list`);
    if (page.cut !== 'search-list' || !page.mask || page.mask === 'none' || !String(page.composite).startsWith('subtract')) failures.push(`${size} Search: the screen underneath is not cut under the list (cut ${page.cut}, mask ${String(page.mask).slice(0, 60)}, composite ${String(page.composite).slice(0, 40)})`);
    if (dim < 0 || over.some((id) => id.startsWith('tab-pill')) || !over.includes('search-field')) failures.push(`${size} Search: over the dim the canvas is handed ${over.join(', ')}, wanted the field and the list and no tab pill`);
    if (page.ids.filter((id) => id === 'tab-pill' || id === 'under:tab-pill').length !== 1) failures.push(`${size} Search: the tab pill's glass is handed ${page.ids.filter((id) => id.endsWith('tab-pill')).length} times, wanted once`);
    if (page.list) {
      const differ = await app.page.evaluate(async ({ a, b, rect }) => {
        const read = async (data) => {
          const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
          const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
          const context = canvas.getContext('2d', { willReadFrequently: true });
          context.drawImage(bitmap, 0, 0);
          return { W: bitmap.width, H: bitmap.height, data: context.getImageData(0, 0, bitmap.width, bitmap.height).data };
        };
        const one = await read(a), two = await read(b);
        const k = window.devicePixelRatio;
        // The list's box less 2 CSS px a side, whole px.
        const x0 = Math.ceil((rect.x + 2) * k), y0 = Math.ceil((rect.y + 2) * k), x1 = Math.floor((rect.x + rect.width - 2) * k), y1 = Math.floor((rect.y + rect.height - 2) * k);
        let inside = 0, outside = 0, worst = 0;
        for (let y = 0; y < one.H; y += 1) for (let x = 0; x < one.W; x += 1) {
          const i = (y * one.W + x) * 4;
          const off = Math.max(Math.abs(one.data[i] - two.data[i]), Math.abs(one.data[i + 1] - two.data[i + 1]), Math.abs(one.data[i + 2] - two.data[i + 2]));
          if (off <= 2) continue;
          if (x >= x0 && x < x1 && y >= y0 && y < y1) { inside += 1; worst = Math.max(worst, off); } else outside += 1;
        }
        return { inside, outside, worst };
      }, { a: withUnder.toString('base64'), b: without.toString('base64'), rect: page.list.rect });
      record.list[size] = { ids: page.ids, rect: page.list.rect, ...differ };
      if (differ.inside > 0) failures.push(`${size} Search: ${differ.inside} px inside the list change with the screen underneath (worst ${differ.worst} in a channel): it shows through the glass`);
      if (differ.outside === 0) failures.push(`${size} Search: hiding the screen underneath changes nothing outside the list: the check read no screen`);
    }
    for (const problem of app.errors) failures.push(`${size} Search: the page said ${problem}`);
    await app.close();
  }

  // The film's size step, iPhone to iPad: on the move's first frame the page draws the left address with its own
  // size's insets, and the face handed to the canvas for that frame is the same: the search button's glass stands
  // where the left address alone has it and on the page's own control.
  {
    const step = { from: '/now?size=iphone', to: '/now?size=ipad', startedAtBars: 15, lengthBeats: 2 };
    const app = await openCapture(browser, origin, formatFor(config, 'iphone'), 'data=showcase', '');
    const read = () => {
      const handed = (window.drawn.readout('face')?.panels ?? []).find((panel) => panel.id === 'search-button') ?? null;
      const control = document.querySelector('[data-control="search-button"]')?.getBoundingClientRect() ?? null;
      return { handed: handed ? [handed.rect.x, handed.rect.y, handed.rect.width, handed.rect.height] : null, control: control ? [control.left, control.top, control.width, control.height] : null };
    };
    await app.page.evaluate((from) => window.drawn.setAddress(from, null, 15), step.from);
    const alone = await app.page.evaluate(read);
    await app.page.evaluate((move) => window.drawn.setMove(move, null, move.startedAtBars), step);
    const first = await app.page.evaluate(read);
    record.sizeStep = { alone, first };
    const far = (a, b) => (a && b ? Math.max(...a.map((value, i) => Math.abs(value - b[i]))) : Infinity);
    if (far(alone.handed, alone.control) > 0.5) failures.push(`size step: alone, the search button's glass (${alone.handed}) is not on its control (${alone.control})`);
    if (far(first.handed, alone.handed) > 0.5) failures.push(`size step: on the move's first frame the search button's glass is handed at ${first.handed}, the left address alone has it at ${alone.handed}`);
    if (far(first.handed, first.control) > 0.5) failures.push(`size step: on the move's first frame the search button's glass (${first.handed}) is not on its control (${first.control})`);
    for (const problem of app.errors) failures.push(`size step: the page said ${problem}`);
    await app.close();
  }
});

record.failures = failures;
writeFileSync(join(OUT, 'panel-checks.json'), `${JSON.stringify(record, null, 2)}\n`);
if (failures.length > 0) {
  console.error(`panel-checks: ${failures.length} failures`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
const colours = Object.entries(record.colours).map(([name, one]) => `${name} ${one.ours.join(', ')} against ${one.approved.join(', ')}`).join('; ');
console.log(`panel-checks: glass on its control to ${record.register.scale2.worstPx} device px at scale 2 and ${record.register.scale1.worstPx} at scale 1; ${colours}; the field's upper line ${record.line.scale2.cssPx} CSS px, relative luminance ${record.line.scale2.luminance} (approved ${record.line.approved.luminance})`);
