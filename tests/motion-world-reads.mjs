// node tests/motion-world-reads.mjs [label]
// What the world's pipeline reads of the mover, each proved on the built app in capture at a small size (D93):
//   1. `arrival`: the middle of a kind change shows the form move (kit/spec/MOTION.md, 9.3 Kind to kind): as beat 1
//      ends the old glass has clouded over into vapour, so the sculpture's place on the frame has lost its hard edge;
//      and where both kinds hold the same sculpture the glass stays (9.3, its last sentence): no arrival, the hard edge kept;
//   2. `touch`: a hovered plate's rim brightens, and the sculpture's (9.6: the rim 15% brighter);
//   3. `horizonY`: the horizon follows a scroll (9.7: the frame behind the panels shifts by 30% of the scroll).
// Every measure is of one build's own pixels. With a label the numbers are kept under out/work/motion/, and a run
// labelled `after` prints them beside the run labelled `before`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { openCapture, withApp } from '../tools/lib/browser.mjs';
import { steps } from './motion-steps.mjs';

/** The limit of this script in minutes; the time is printed by step (tests/motion-steps.mjs). */
const LIMIT_MINUTES = 8;
const WIDE = 704;
const HIGH = 396;
const format = { name: `${WIDE}x${HIGH}`, query: '', viewport: { width: WIDE, height: HIGH }, scale: 1 };
const { failures, check, lap } = steps(LIMIT_MINUTES);
const label = process.argv[2] ?? 'run';
const work = 'out/work/motion';
mkdirSync(work, { recursive: true });
const FROM = '/now?kind=rainbow';
/** The kind change between two sculptures (9.3, Kind to kind): rainbow's is the part `glass`, sunny's the part `sunny-rays`. */
const TO = '/now?kind=sunny';
/** The kind change with one sculpture at both ends (9.3's last sentence: the glass stays): thunderstorm's is the part `glass` too. */
const TO_SAME = '/now?kind=thunderstorm';
const STARTED_AT_BARS = 3;
const BEAT = 0.25;
/** The scroll of the proof, CSS px, and the share of it the frame behind moves (9.7). */
const SCROLL_PX = -100;
const SCENE_SHARE = 0.3;
const PLATE = 'now.plate.3';
/** Vapour has lost its hard edge when less than this share of the glass's is left. */
const HALF = 0.5;
/** A rim counts as brighter on the frame from this ratio of its brightest twentieth, hovered to rest (the kit's is 1.15 on the rim alone). */
const BRIGHTER = 1.02;
/** A pixel has moved when its brightness differs by more than this many codes of 255. */
const CODE = 1;
/** A pixel has room to show a rim 15% brighter when it stands between these at rest. */
const ROOM = [40, 200];
/** The shares of the ring's one beat (9.6) at which the press is drawn. */
const RING_SHARES = [0.25, 0.75];
const luma = (row, x) => 0.2126 * row[x * 4] + 0.7152 * row[x * 4 + 1] + 0.0722 * row[x * 4 + 2];

await withApp(async ({ browser, origin }) => {
  const app = await openCapture(browser, origin, format);
  /** Draws and gives the canvas back as rows from the top, with what was handed to the world. */
  const picture = (how, bars) => app.page.evaluate(async ([h, t]) => {
    if (h.move) await window.drawn.setMove(h.move, null, t);
    else await window.drawn.setAddress(h.address, null, t);
    const gl = document.querySelector('canvas').getContext('webgl2');
    const [w, hgt] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    const out = new Uint8Array(w * hgt * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(0, 0, w, hgt, gl.RGBA, gl.UNSIGNED_BYTE, out);
    const rows = [];
    for (let y = hgt - 1; y >= 0; y -= 1) rows.push(Array.from(out.subarray(y * w * 4, (y + 1) * w * 4)));
    return { w, h: hgt, rows, hash: await window.drawn.pixelHash(), objects: window.drawn.readout('objects', t) };
  }, [how, bars]);
  const shot = (name) => app.page.screenshot({ path: join(work, `world-reads-${label}-${name}.png`) });
  const record = { label };

  // ---- 1. `arrival`: the middle of a kind change.
  /** The sculpture's place on the frame: the pixels the pointer finds it under, at rest on the left address. */
  await picture({ address: FROM }, STARTED_AT_BARS);
  const place = await app.page.evaluate(([w, h]) => {
    const box = { x0: w, x1: 0, y0: h, y1: 0 };
    for (let y = 1; y < h; y += 2) for (let x = 1; x < w; x += 2) {
      if (window.drawn.touch.under(x, y) === 'now.sculpture') { box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x); box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y); }
    }
    return box;
  }, [WIDE, HIGH]);
  /** How hard the edges are inside a box: the mean step of brightness from a pixel to the next, across and down, of 255. */
  const edges = (one, box) => {
    let sum = 0;
    let n = 0;
    for (let y = box.y0; y < box.y1; y += 1) for (let x = box.x0; x < box.x1; x += 1) {
      sum += Math.abs(luma(one.rows[y], x) - luma(one.rows[y], x + 1)) + Math.abs(luma(one.rows[y], x) - luma(one.rows[y + 1], x));
      n += 2;
    }
    return sum / n;
  };
  /** A kind change from the left address, drawn at six instants: what the world is handed and how hard the edges are in the sculpture's place. */
  const kindChange = async (to, name) => {
    const move = { from: FROM, to, startedAtBars: STARTED_AT_BARS };
    const runs = [];
    // The start; the middle and the end of beat 1 (the old glass half clouded, then all vapour); the middle of beat 2 and of beat 3; the end.
    for (const beats of [0, 0.5, 1, 1.5, 2.5, 4]) {
      const one = await picture({ move }, STARTED_AT_BARS + beats * BEAT);
      await shot(`${name}-${beats}`);
      const arriving = one.objects.filter((o) => o.arrival !== null);
      const sculpture = one.objects.find((o) => o.id === 'now.sculpture') ?? null;
      runs.push({ beats, hash: one.hash, edges: edges(one, place), arriving: arriving.length, clouds: arriving.filter((o) => o.arrival.way === 'cloud').length, part: sculpture?.part ?? null, arrival: sculpture?.arrival ?? null, glass: arriving.map((o) => `${o.id} as ${o.part}: ${o.arrival.way}, vapour ${o.arrival.vapour.toFixed(2)}, glass ${o.arrival.glass.toFixed(2)}`) });
    }
    for (const one of runs) console.log(`     kind change to ${to} at ${one.beats} beats: edges in the sculpture's place ${one.edges.toFixed(3)} of 255; ${one.arriving} objects carry an arrival${one.glass.length ? ` (${one.glass.join('; ')})` : ''}; pixels ${one.hash.slice(0, 12)}`);
    return runs;
  };
  const moveRuns = await kindChange(TO, 'move');
  const [start, half, vapour, , , end] = moveRuns;
  const whole = (one) => one.arrival === null || (one.arrival.glass === 1 && one.arrival.vapour === 1 && one.arrival.opacity === 1);
  lap(`the sculpture's place on the frame: columns ${place.x0} to ${place.x1}, rows ${place.y0} to ${place.y1}`);
  check(whole(start) && whole(end) && half.part === start.part && vapour.part === start.part && half.arrival?.glass === 0.5 && vapour.arrival?.glass === 0 && vapour.arrival?.vapour === 1, `the kind change hands the world the old sculpture (${start.part}) whole at its start, its glass half clouded in the middle of beat 1 and all vapour as beat 1 ends`);
  check(vapour.edges < HALF * start.edges && half.edges < start.edges, `the form move is on the frame: as beat 1 ends the sculpture's place holds less than half the hard edge of the start (${vapour.edges.toFixed(3)} against ${start.edges.toFixed(3)}; the middle of beat 1 ${half.edges.toFixed(3)})`);
  record.move = moveRuns;
  // One sculpture at both ends (9.3, Kind to kind, its last sentence): the glass stays, and only the weather, the light and the water change.
  const sameRuns = await kindChange(TO_SAME, 'same');
  const [sameStart, , sameVapour] = sameRuns;
  check(sameRuns.every((one) => one.part === sameStart.part && one.arrival === null && one.clouds === 0), `with one sculpture at both ends (${TO_SAME}) the glass stays: now.sculpture is the part ${sameStart.part} with no arrival at each of the ${sameRuns.length} instants, and no object clouds over`);
  check(sameVapour.edges > HALF * sameStart.edges, `and the glass is on the frame: as beat 1 ends the sculpture's place holds more than half the hard edge of the start (${sameVapour.edges.toFixed(3)} against ${sameStart.edges.toFixed(3)})`);
  record.same = sameRuns;

  // ---- 2. `touch`: a hovered thing's rim. The plate is the family's drawer, the sculpture the glass pipeline's.
  /** The brightest of a box: the mean brightness of its brightest twentieth, its brightest pixel and its mean. The box is grown by the rise, so the risen thing is whole inside it. */
  const GROW = 8;
  const brightest = (one, box) => {
    const all = [];
    for (let y = Math.max(0, box.y0 - GROW); y <= Math.min(one.h - 1, box.y1 + GROW); y += 1) for (let x = box.x0; x <= box.x1; x += 1) all.push(luma(one.rows[y], x));
    all.sort((a, b) => b - a);
    const top = all.slice(0, Math.max(1, Math.floor(all.length / 20)));
    return { top: top.reduce((sum, v) => sum + v, 0) / top.length, max: all[0], mean: all.reduce((sum, v) => sum + v, 0) / all.length };
  };
  /** Pixel by pixel in a box, a second picture against a first: how many are brighter or darker by over a code, and the middle ratio where there was room. */
  const changed = (first, second, box) => {
    let [all, brighter, darker, outside] = [0, 0, 0, 0];
    const ratios = [];
    for (let y = 0; y < first.h; y += 1) for (let x = 0; x < first.w; x += 1) {
      const [a, b] = [luma(first.rows[y], x), luma(second.rows[y], x)];
      const inside = x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1;
      if (!inside) { if (Math.abs(b - a) > CODE) outside += 1; continue; }
      all += 1;
      if (b - a > CODE) { brighter += 1; if (a >= ROOM[0] && a <= ROOM[1]) ratios.push(b / a); }
      else if (a - b > CODE) darker += 1;
    }
    ratios.sort((p, q) => p - q);
    return { all, brighter, darker, outside, withRoom: ratios.length, ratio: ratios.length ? ratios[Math.floor(ratios.length / 2)] : 0 };
  };
  /** Where a press is brighter than the hover alone: how many pixels, and how far from the point pressed. */
  const ringOf = (alone, pressed, at) => {
    const far = [];
    for (let y = 0; y < alone.h; y += 1) for (let x = 0; x < alone.w; x += 1) if (luma(pressed.rows[y], x) - luma(alone.rows[y], x) > CODE) far.push(Math.hypot(x - at[0], y - at[1]));
    far.sort((p, q) => p - q);
    const of = (share) => (far.length ? far[Math.min(far.length - 1, Math.floor(far.length * share))] : 0);
    return { count: far.length, middle: of(0.5), near: of(0.1), far: of(0.9) };
  };
  const rest = await picture({ address: FROM }, 2 + BEAT / 2);
  record.hover = {};
  for (const id of [PLATE, 'now.sculpture']) {
    await picture({ address: FROM }, 2 + BEAT / 2);
    const box = await app.page.evaluate(([w, h, name]) => {
      const found = { x0: w, x1: 0, y0: h, y1: 0 };
      for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
        if (window.drawn.touch.under(x, y) === name) { found.x0 = Math.min(found.x0, x); found.x1 = Math.max(found.x1, x); found.y0 = Math.min(found.y0, y); found.y1 = Math.max(found.y1, y); }
      }
      return found;
    }, [WIDE, HIGH, id]);
    await app.page.evaluate(([name]) => window.drawn.touch.hover(name, 2), [id]);
    const hovered = await picture({ address: FROM }, 2 + BEAT / 2);
    await shot(`hovered-${id}`);
    const handed = hovered.objects.find((o) => o.id === id)?.touch ?? null;
    await app.page.evaluate(() => window.drawn.touch.hover(null, 2));
    const [bRest, bHover] = [brightest(rest, box), brightest(hovered, box)];
    console.log(`     ${id} in columns ${box.x0} to ${box.x1}, rows ${box.y0} to ${box.y1}: at rest its brightest twentieth ${bRest.top.toFixed(2)}, brightest pixel ${bRest.max.toFixed(1)}, mean ${bRest.mean.toFixed(2)}; hovered ${bHover.top.toFixed(2)}, ${bHover.max.toFixed(1)}, ${bHover.mean.toFixed(2)} (of 255)`);
    // The plate is medium and rises 3%; the screen's one large sculpture brightens only (src/motion/touch.ts, `touchScaleOf`).
    check(handed !== null && Math.abs(handed.rimBrightness - 1.15) < 1e-9 && Math.abs(handed.rise - (id === PLATE ? 0.03 : 0)) < 1e-9, `half a beat into the hover ${id} is handed touch.rimBrightness ${handed ? handed.rimBrightness.toFixed(3) : 'nothing'} and rise ${handed ? handed.rise.toFixed(3) : 'nothing'}`);
    // The sculpture's brightest twentieth stands at the top of the scale at rest, so its rim is read pixel by pixel below.
    if (id === PLATE) {
      // The plate rises 3%, under a pixel on this frame, and carries a small icon whose foot is the brightest of the box and is
      // not the rim: the brightest twentieth of the box is that icon's (the family's builder, Dec 5, 2026, 12:04 PM MT). So the
      // plate is read pixel by pixel in its grown box, as the sculpture is below; the twentieth is printed, not checked.
      const grown = { x0: box.x0, x1: box.x1, y0: Math.max(0, box.y0 - GROW), y1: Math.min(rest.h - 1, box.y1 + GROW) };
      const lit = changed(rest, hovered, grown);
      console.log(`     ${id} hovered: its brightest twentieth is ${(100 * (bHover.top / bRest.top - 1)).toFixed(1)}% brighter than at rest, its mean ${(100 * (bHover.mean / bRest.mean - 1)).toFixed(1)}%; pixel by pixel in its grown box (${lit.all} pixels): ${lit.brighter} brighter by over ${CODE} of 255, ${lit.darker} darker; of the brighter with room (${ROOM[0]} to ${ROOM[1]} at rest, ${lit.withRoom} pixels) the middle ratio is ${lit.ratio.toFixed(3)}; outside the box ${lit.outside} pixels changed`);
      check(lit.brighter > lit.darker && lit.withRoom > 0 && lit.ratio >= BRIGHTER, `the hovered plate brightens on the frame: more of its pixels brighten than darken (${lit.brighter} to ${lit.darker}) and where there is room the brighter are brighter by the rim's ratio or more (middle ratio ${lit.ratio.toFixed(3)})`);
      record.hover[id] = { rest: bRest, hovered: bHover, restHash: rest.hash, hoveredHash: hovered.hash, byPixel: lit };
      continue;
    }
    record.hover[id] = { rest: bRest, hovered: bHover, restHash: rest.hash, hoveredHash: hovered.hash };
    if (id !== 'now.sculpture') continue;
    // The large sculpture does not rise, so the same pixel is the same place: the change is read pixel by pixel. Its brightest
    // twentieth is at the top of the scale already, so the rim's 15% is looked for where there is room for it.
    const lit = changed(rest, hovered, box);
    console.log(`     now.sculpture hovered, pixel by pixel in its box (${lit.all} pixels): ${lit.brighter} brighter by over ${CODE} of 255, ${lit.darker} darker; of the brighter with room to brighten (${ROOM[0]} to ${ROOM[1]} at rest, ${lit.withRoom} pixels) the middle ratio is ${lit.ratio.toFixed(3)}; outside the box ${lit.outside} pixels moved`);
    check(lit.brighter > 0 && lit.darker === 0, `the hovered sculpture's own pixels brighten and none darkens (${lit.brighter} brighter, ${lit.darker} darker)`);
    // The kit's 15% (9.6) is handed in light; what the display shows of it after the last pass is measured here, not fixed.
    check(lit.withRoom > 0 && lit.ratio >= BRIGHTER, `where its bright lines have room, they are brighter on the display by the rim's ratio or more (middle ratio ${lit.ratio.toFixed(3)} over ${lit.withRoom} pixels; handed 1.15 in light, kit 9.6)`);
    record.hover[id].byPixel = lit;
    // A press: the ring of light spreads from the point pressed. Told apart from the rim by drawing the hover alone at the same instants.
    const at = [Math.round((box.x0 + box.x1) / 2), Math.round((box.y0 + box.y1) / 2)];
    record.press = { at, rings: [] };
    for (const share of RING_SHARES) {
      const bars = 2 + share * BEAT;
      await app.page.evaluate(([name]) => window.drawn.touch.hover(name, 2), [id]);
      const alone = await picture({ address: FROM }, bars);
      await app.page.evaluate(([name, x, y]) => window.drawn.touch.press(name, x, y, 2), [id, at[0], at[1]]);
      const pressed = await picture({ address: FROM }, bars);
      await shot(`pressed-${share}`);
      const handedNow = pressed.objects.find((o) => o.id === id)?.touch ?? null;
      await app.page.evaluate(() => { window.drawn.touch.release(2); window.drawn.touch.hover(null, 2); });
      const ring = ringOf(alone, pressed, at);
      console.log(`     pressed at ${at.join(', ')}, ${share} of the ring's beat: handed ringOfLight ${handedNow && handedNow.ringOfLight !== null ? handedNow.ringOfLight.toFixed(3) : 'none'}, atPx ${handedNow && handedNow.atPx ? handedNow.atPx.join(', ') : 'none'}; ${ring.count} pixels brighter than the hover alone by over ${CODE}, at a middle distance of ${ring.middle.toFixed(1)} px from the point (nearest tenth ${ring.near.toFixed(1)}, farthest tenth ${ring.far.toFixed(1)})`);
      record.press.rings.push({ share, handed: handedNow, ...ring });
    }
    const [early, late] = [record.press.rings[0], record.press.rings[record.press.rings.length - 1]];
    check(record.press.rings.every((one) => one.handed && one.handed.ringOfLight !== null && Math.abs(one.handed.ringOfLight - one.share) < 1e-6 && one.handed.atPx && one.handed.atPx[0] === at[0] && one.handed.atPx[1] === at[1]), `the press hands the sculpture ringOfLight as the share of its beat and atPx as the point pressed, in CSS px of the frame from its top left`);
    check(early.count > 0 && late.count > 0, `the ring of light is on the frame (${early.count} and ${late.count} pixels brighter than the hover alone)`);
    check(late.middle > early.middle, `and it spreads from the point pressed: its middle distance grows from ${early.middle.toFixed(1)} to ${late.middle.toFixed(1)} px between ${early.share} and ${late.share} of its beat`);
  }

  // ---- 3. `horizonY`: the horizon under a scroll.
  /**
   * The sea's line: the row where the sky ends and the sea begins, across the frame. The strongest edge of one column is not it: a
   * cloud's rim, a plate or the sculpture's reflection steps harder than the hazed line does. So the step from the rows above to the
   * rows below is taken in every column of a comb across the frame, and a row is scored by the middle one of them (the median): what
   * stands in some columns does not carry a row; only a line that crosses the frame does.
   */
  const LINE_COMB_PX = 8;
  /** Rows on each side of a row that its step is read over. */
  const LINE_BAND_ROWS = 3;
  /** A column is on the line when its own strongest step, looked for this near the line, is within a px of it. */
  const LINE_NEAR_ROWS = 6;
  const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
  const stepAt = (one, x, y) => {
    let [above, below] = [0, 0];
    for (let k = 1; k <= LINE_BAND_ROWS; k += 1) { above += luma(one.rows[y - k], x); below += luma(one.rows[y + k], x); }
    return (above - below) / LINE_BAND_ROWS;
  };
  const COMB = Array.from({ length: Math.floor(WIDE / LINE_COMB_PX) }, (_, i) => i * LINE_COMB_PX + LINE_COMB_PX / 2);
  /** How many columns of the comb have their own strongest step, near a row, within a px of it. */
  const columnsOn = (one, row) => {
    let on = 0;
    for (const x of COMB) {
      let [most, at] = [0, row];
      for (let y = Math.max(LINE_BAND_ROWS, row - LINE_NEAR_ROWS); y <= Math.min(one.h - 1 - LINE_BAND_ROWS, row + LINE_NEAR_ROWS); y += 1) { const step = Math.abs(stepAt(one, x, y)); if (step > most) { most = step; at = y; } }
      if (Math.abs(at - row) <= 1) on += 1;
    }
    return on;
  };
  /** The line on a frame at rest: the strongest such row of the frame's middle half, where the horizon stands and the plates' row does not. */
  const seaLine = (one) => {
    let [best, row] = [0, 0];
    for (let y = Math.floor(one.h / 4); y < Math.floor((3 * one.h) / 4); y += 1) {
      const score = Math.abs(median(COMB.map((x) => stepAt(one, x, y))));
      if (score > best) { best = score; row = y; }
    }
    return { row, step: best, on: columnsOn(one, row) };
  };
  /** Rows on each side of the line that say which line it is: the sky that stands over it and the sea under it. */
  const LINE_SAME_ROWS = 6;
  /**
   * The same line found again on another frame, anywhere in its height: the row whose rows about it are most like the rows about
   * the line at rest, column by column of the comb. Not the strongest row of a window that stands still on the frame: under a
   * scroll the frame moves and the window does not, and the plates' row, a harder step than the hazed line, comes into it
   * (MEASURED Dec 5, 2026, 1:00 PM MT on main `86b7b1c`: at rest rows 318 to 327, scrolled 288 and 295, steps 28 against the line's 21).
   */
  const sameLine = (one, rest, restRow) => {
    let [least, row] = [Infinity, 0];
    for (let y = LINE_SAME_ROWS; y < one.h - LINE_SAME_ROWS; y += 1) {
      let sum = 0;
      for (const x of COMB) for (let k = -LINE_SAME_ROWS; k <= LINE_SAME_ROWS; k += 1) sum += Math.abs(luma(one.rows[y + k], x) - luma(rest.rows[restRow + k], x));
      const off = sum / (COMB.length * (2 * LINE_SAME_ROWS + 1));
      if (off < least) { least = off; row = y; }
    }
    const inside = row >= LINE_BAND_ROWS && row < one.h - LINE_BAND_ROWS;
    return { row, step: inside ? Math.abs(median(COMB.map((x) => stepAt(one, x, row)))) : 0, on: inside ? columnsOn(one, row) : 0, off: least };
  };
  const flat = await picture({ address: FROM }, 5);
  const camera = await app.page.evaluate(() => window.drawn.info().world.camera ?? null);
  await app.page.evaluate(([px]) => window.drawn.scroll.drag(px, 3 * px, 0), [SCROLL_PX]);
  const scrolled = await picture({ address: FROM }, 5);
  await shot('scrolled');
  const state = await app.page.evaluate(() => window.drawn.scroll.read());
  const cameraScrolled = await app.page.evaluate(() => window.drawn.info().world.camera ?? null);
  await app.page.evaluate(() => window.drawn.scroll.drag(0, -300, 0));
  const lineRest = seaLine(flat);
  const lineScrolled = sameLine(scrolled, flat, lineRest.row);
  const moved = lineScrolled.row - lineRest.row;
  console.log(`     the sea's line (the middle step of ${COMB.length} columns, ${LINE_COMB_PX} px apart): at rest row ${lineRest.row} (step ${lineRest.step.toFixed(2)} of 255, ${lineRest.on} columns on it); scrolled the same line is found at row ${lineScrolled.row} (step ${lineScrolled.step.toFixed(2)}, ${lineScrolled.on} columns on it; the ${2 * LINE_SAME_ROWS + 1} rows about it differ from those at rest by ${lineScrolled.off.toFixed(2)} of 255 a pixel); the camera's horizonY ${camera ? camera.horizonY : 'not in info'} then ${cameraScrolled ? cameraScrolled.horizonY : 'not in info'}`);
  check(state.panel === SCROLL_PX && state.scene === SCROLL_PX * SCENE_SHARE, `a scroll of ${-SCROLL_PX} px: the panels at ${state.panel}, the frame behind at ${state.scene}`);
  check(Math.abs(moved - SCROLL_PX * SCENE_SHARE) <= 1, `the horizon follows the scroll: the sea's line moves by ${moved} px on the frame for a shift of ${SCROLL_PX * SCENE_SHARE} px (within 1)`);
  check(lineScrolled.on >= COMB.length / 2 && lineRest.on >= COMB.length / 2, `and it is one level line across the frame, at rest and scrolled (${lineRest.on} and ${lineScrolled.on} of ${COMB.length} columns have their own step within 1 px of it)`);
  record.scroll = { lineRest, lineScrolled, moved, restHash: flat.hash, scrolledHash: scrolled.hash };

  check(app.errors.length === 0, `no page error (${app.errors.join('; ')})`);
  await app.close();
  writeFileSync(join(work, `world-reads-${label}.json`), `${JSON.stringify(record, null, 1)}\n`);
  const beforeFile = join(work, 'world-reads-before.json');
  if (label === 'after' && existsSync(beforeFile)) {
    const before = JSON.parse(readFileSync(beforeFile, 'utf8'));
    console.log('     beside the run labelled before:');
    for (const [i, one] of record.move.entries()) console.log(`     kind change at ${one.beats} beats: edges ${before.move[i].edges.toFixed(3)} before, ${one.edges.toFixed(3)} after; the pixels are ${before.move[i].hash === one.hash ? 'the same' : 'not the same'}`);
    for (const [id, one] of Object.entries(record.hover)) console.log(`     ${id} hovered, its brightest twentieth: ${before.hover[id].hovered.top.toFixed(2)} before, ${one.hovered.top.toFixed(2)} after (at rest ${before.hover[id].rest.top.toFixed(2)} and ${one.rest.top.toFixed(2)})`);
    console.log(`     the horizon moved by ${before.scroll.moved} px before, ${record.scroll.moved} px after`);
  }
});
console.log(failures.length === 0 ? `motion-world-reads (${label}): pass` : `motion-world-reads (${label}): ${failures.length} FAIL`);
process.exit(failures.length === 0 ? 0 : 1);
