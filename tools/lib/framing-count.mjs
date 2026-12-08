// The framing tool's counting of one picture (tools/framing.mjs: HOW IT COUNTS): the horizon's row and the hero's box, from
// the picture's pixels at the reference frame's size. It stands alone, closing over nothing, because the tool hands its
// text to a page (the page draws the picture small) and a test runs it in Node on a picture read from its file
// (tools/lib/png.mjs).
//
//   data            the picture as a canvas gives it: RGBA, a byte each, row by row, `width` by `height` CSS px
//   seed            the config's horizon row, or null where the screen has none
//   box             the config's box of the hero, or null
//   set             the tool's settings (SET below)
//
// It gives `{ horizon: { row, left, right, agree } | null, box: { x0, x1, y0, y1, reach } | null }`, each side
// `{ at, why, lines }`.

/** How far the horizon may lie from the config's row, CSS px. */
const HORIZON_REACH_PX = 40;
/** How far a side may grow past the config's box: a share of the box's width, and at least this many px. */
const EDGE_REACH_SHARE = 0.2;
const EDGE_REACH_LEAST_PX = 24;
/** The blur of a row that stands for its sky and sea: this many px each way, CSS px. */
const BLUR_PX = 12;
/** The lead's rule: a run of at least 12 px, stopped at the first quiet 6 px. */
const RUN_PX = 12;
const QUIET_PX = 6;
/** A colour channel's step (of 255) over the row's sky that counts as loud, and the factor it is tried larger and smaller by. */
const CONTRAST_STEP = 12;
const FIRM_TIMES = 1.5;
/** CSS px: how far a firm side may move between the three steps. */
const FIRM_PX = 2;
const OUTER_SHARE = 0.03;
const LEAST_LINES = 5;
/** A step of the picture is the hero's outline when it is at least this share of the steepest step within the blur's reach of the stretch's end. */
const OUTLINE_SHARE = 1 / 3;

/** The settings the counting is run with; `horizonPx` is the config's tolerance of the horizon (config.framing.horizonPx). */
export const setOf = (horizonPx) => ({ horizonReach: HORIZON_REACH_PX, horizonPx, edgeShare: EDGE_REACH_SHARE, edgeLeast: EDGE_REACH_LEAST_PX, blur: BLUR_PX, run: RUN_PX, quiet: QUIET_PX, contrastStep: CONTRAST_STEP, firmTimes: FIRM_TIMES, firmPx: FIRM_PX, outerShare: OUTER_SHARE, leastLines: LEAST_LINES, outlineShare: OUTLINE_SHARE });

export function countPixels({ data, width, height, seed, box, set }) {
  const at = (x, y) => { const i = (y * width + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
  const light = (x, y) => { const [r, g, b] = at(x, y); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const median = (list) => { const sorted = [...list].sort((a, b) => a - b); return sorted.length ? sorted[Math.floor(sorted.length / 2)] : null; };
  const out = { horizon: null, box: null };

  if (seed !== null) {
    const rows = [];
    for (let x = 0; x < width; x += 2) {
      let best = -1; let bestRow = null;
      for (let y = Math.max(3, Math.round(seed) - set.horizonReach); y <= Math.min(height - 4, Math.round(seed) + set.horizonReach); y += 1) {
        const step = Math.abs(light(x, y) + light(x, y + 1) + light(x, y + 2) - light(x, y - 1) - light(x, y - 2) - light(x, y - 3));
        if (step > best) { best = step; bestRow = y; }
      }
      rows.push({ x, row: bestRow });
    }
    const row = median(rows.map((one) => one.row));
    out.horizon = {
      row,
      left: median(rows.filter((one) => one.x < width / 4).map((one) => one.row)),
      right: median(rows.filter((one) => one.x >= (3 * width) / 4).map((one) => one.row)),
      agree: rows.filter((one) => Math.abs(one.row - row) <= set.horizonPx).length / rows.length,
    };
  }

  if (box) {
    const reach = Math.max(set.edgeLeast, Math.round(set.edgeShare * (box.x1 - box.x0)));
    const bx0 = Math.round(box.x0); const bx1 = Math.round(box.x1); const by0 = Math.round(box.y0); const by1 = Math.round(box.y1);
    const gx0 = Math.max(0, bx0 - reach); const gx1 = Math.min(width, bx1 + reach); const gy0 = Math.max(0, by0 - reach); const gy1 = Math.min(height, by1 + reach);
    const gw = gx1 - gx0; const gh = gy1 - gy0;
    // The local contrast of every pixel of the grown box: its colour against a copy of its own row blurred over set.blur px each way.
    const contrast = new Float32Array(gw * gh);
    const raw = new Float32Array(gw * gh);
    for (let y = gy0; y < gy1; y += 1) {
      const sums = [new Float64Array(width + 1), new Float64Array(width + 1), new Float64Array(width + 1)];
      for (let x = 0; x < width; x += 1) { const p = at(x, y); for (let i = 0; i < 3; i += 1) sums[i][x + 1] = sums[i][x] + p[i]; }
      for (let x = gx0; x < gx1; x += 1) {
        const from = Math.max(0, x - set.blur); const to = Math.min(width, x + set.blur + 1);
        const p = at(x, y);
        let most = 0;
        for (let i = 0; i < 3; i += 1) most = Math.max(most, Math.abs(p[i] - (sums[i][to] - sums[i][from]) / (to - from)));
        contrast[(y - gy0) * gw + (x - gx0)] = most;
        raw[(y - gy0) * gw + (x - gx0)] = light(x, y);
      }
    }
    // One line (a row or a column of the grown box): the stretch of loud pixels that touches the box, [first, one past last], or null.
    // A blur spreads an edge over its own width, so each end is then put on the hero's own outline within set.blur px inside it:
    // counted from the sky, the FIRST place where the picture steps by the loud step or more, and the steepest px of that one
    // climb or fall (a soft foot falls over several px). Not the steepest step of the whole reach: glass has a wall, and the
    // wall's inner edge, a few px inside, is the stronger step of the two. Where nothing steps so far (a soft edge), the
    // steepest place stands, as before.
    const stretch = (read, light1, length, b0, b1, step) => {
      let first = null; let last = null; let start = null; let quiet = 0; let end = null;
      const close = () => { if (start !== null && end - start >= set.run && end > b0 && start < b1) { if (first === null || start < first) first = start; if (last === null || end > last) last = end; } start = null; };
      for (let i = 0; i < length; i += 1) {
        if (read(i) > step) { if (start === null) start = i; end = i + 1; quiet = 0; } else if (start !== null) { quiet += 1; if (quiet >= set.quiet) close(); }
      }
      close();
      if (first === null) return null;
      const lo = 1; const hi = length - 1;
      const delta = (i) => light1(i) - light1(i - 1);
      const steepest = (from, to) => { let best = -1; let where = from; for (let i = Math.max(lo, from); i <= Math.min(hi, to); i += 1) { const d = Math.abs(delta(i)); if (d > best) { best = d; where = i; } } return where; };
      // `way` is 1 where the sky lies before `from` (a left or a top) and -1 where it lies after `to` (a right or a foot).
      const outline = (from, to, way) => {
        const a = Math.max(lo, from); const b = Math.min(hi, to);
        let most = 0;
        for (let i = a; i <= b; i += 1) most = Math.max(most, Math.abs(delta(i)));
        const least = Math.max(step, most * set.outlineShare);
        let found = null;
        for (let i = way > 0 ? a : b; i >= a && i <= b; i += way) if (Math.abs(delta(i)) >= least) { found = i; break; }
        if (found === null) return steepest(from, to);
        const sign = Math.sign(delta(found));
        const goesOn = (i) => i >= lo && i <= hi && Math.sign(delta(i)) === sign && Math.abs(delta(i)) >= step / 4;
        let begin = found; let end = found;
        while (goesOn(begin - 1)) begin -= 1;
        while (goesOn(end + 1)) end += 1;
        return steepest(begin, end);
      };
      return [first === 0 ? 0 : outline(first, first + set.blur, 1), last === length ? length : outline(last - set.blur, last, -1)];
    };
    const skyless = new Uint8Array(gh);
    const measure = (step) => {
      const lefts = []; const rights = []; const tops = []; const bottoms = [];
      for (let y = Math.max(by0, gy0); y < Math.min(by1, gy1); y += 1) {
        if (skyless[y - gy0]) continue;
        const found = stretch((i) => contrast[(y - gy0) * gw + i], (i) => raw[(y - gy0) * gw + i], gw, bx0 - gx0, bx1 - gx0, step);
        if (found) { lefts.push(found[0] + gx0); rights.push(found[1] + gx0); }
      }
      for (let x = Math.max(bx0, gx0); x < Math.min(bx1, gx1); x += 1) {
        const found = stretch((i) => contrast[i * gw + (x - gx0)], (i) => raw[i * gw + (x - gx0)], gh, by0 - gy0, by1 - gy0, step);
        if (found) { tops.push(found[0] + gy0); bottoms.push(found[1] + gy0); }
      }
      const outer = (list, dir) => { if (list.length < set.leastLines) return null; const sorted = [...list].sort((a, b) => (a - b) * dir); return sorted[Math.floor(sorted.length * set.outerShare)]; };
      return { x0: outer(lefts, 1), x1: outer(rights, -1), y0: outer(tops, 1), y1: outer(bottoms, -1), lines: { x0: lefts.length, x1: rights.length, y0: tops.length, y1: bottoms.length } };
    };
    const tries = [measure(set.contrastStep / set.firmTimes), measure(set.contrastStep), measure(set.contrastStep * set.firmTimes)];
    const skylessRows = skyless.reduce((a, b) => a + b, 0);
    const side = (name, limit, frameLimit) => {
      const places = tries.map((one) => one[name]);
      const at2 = places[1];
      const lines = tries[1].lines[name];
      if (at2 === null) return { at: null, why: skylessRows > gh / 2 ? 'weak: no sky beside the hero in its rows' : 'weak: too few lines found a run', lines };
      if (at2 === frameLimit) return { at: at2, why: 'weak: cut by the frame', lines };
      if (at2 === limit) return { at: at2, why: 'weak: did not stop inside the reach', lines };
      const moved = places.some((p) => p === null) ? Infinity : Math.max(...places) - Math.min(...places);
      if (moved > set.firmPx) return { at: at2, why: `weak: moves ${Number.isFinite(moved) ? moved : 'out of sight'} px with the step`, lines };
      return { at: at2, why: 'firm', lines };
    };
    out.box = { x0: side('x0', gx0, 0), x1: side('x1', gx1, width), y0: side('y0', gy0, 0), y1: side('y1', gy1, height), reach };
  }
  return out;
}
