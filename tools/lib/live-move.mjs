// The pure part of tools/live-move.mjs: the light of a still, and whether the middle of a move stands outside its two ends.
// kit/spec/MOTION.md, the table of moves, kind to kind: "the sky crosses over and no travel of the sun or moon ... is
// drawn". A cross of two pictures is never lighter than the lighter of the two nor darker than the darker; a sky that
// glides through the days between two addresses is (Dec 8, 2026, 7:59 AM MT, partly_cloudy_night to full_moon: between two
// nights a day sky of 0.217 over ends of 0.033 and 0.057).

/** The mean relative luminance of a picture's pixels (RGBA bytes, sRGB): each pixel made linear first, then the mean. */
export function meanLuminance(rgba) {
  const linear = (byte) => { const v = byte / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  let sum = 0;
  for (let i = 0; i < rgba.length; i += 4) sum += 0.2126 * linear(rgba[i]) + 0.7152 * linear(rgba[i + 1]) + 0.0722 * linear(rgba[i + 2]);
  return rgba.length === 0 ? 0 : sum / (rgba.length / 4);
}

/**
 * The steps of one move read against its ends. `rows`: every step in order, `{ step, moving, luminance, worldTime }`,
 * the first row at rest before the move. The ends are the last row at rest before the first moving row and the first
 * row at rest after the last moving one. A moving row is `outside` when its luminance is over the lighter end by more
 * than `over`, or under the darker end by more than `over`.
 * `worldTimes`: how many different world times the moving rows hold (a sky that glides holds one a step; a cross that
 * draws no travel holds few), and `worldDays`, from the earliest to the latest world time of the move and its two ends,
 * in days; both are said, neither is judged. Null where a row's time is missing.
 * Null where the list holds no move or no rest on either side of it.
 */
export function readMove(rows, over) {
  const first = rows.findIndex((row) => row.moving);
  if (first <= 0) return null;
  let last = first;
  for (let i = first; i < rows.length; i += 1) if (rows[i].moving) last = i;
  if (last + 1 >= rows.length) return null;
  const before = rows[first - 1], after = rows[last + 1];
  const low = Math.min(before.luminance, after.luminance), high = Math.max(before.luminance, after.luminance);
  const moving = rows.slice(first, last + 1).filter((row) => row.moving);
  const by = (row) => (row.luminance > high ? row.luminance - high : row.luminance < low ? row.luminance - low : 0);
  const outside = moving.filter((row) => Math.abs(by(row)) > over).map((row) => ({ step: row.step, luminance: row.luminance, by: by(row) }));
  const worst = moving.reduce((a, row) => (a === null || Math.abs(by(row)) > Math.abs(by(a)) ? row : a), null);
  const ms = (row) => (typeof row.worldTime === 'string' && !Number.isNaN(Date.parse(row.worldTime)) ? Date.parse(row.worldTime) : null);
  const times = [before, ...moving, after].map(ms);
  const timed = !times.includes(null);
  return { before: { step: before.step, luminance: before.luminance }, after: { step: after.step, luminance: after.luminance }, low, high, steps: moving.length, outside, worst: worst === null ? null : { step: worst.step, luminance: worst.luminance, by: by(worst) }, worldTimes: timed ? new Set(moving.map(ms)).size : null, worldDays: timed ? (Math.max(...times) - Math.min(...times)) / 86400000 : null };
}

/** A still is read in this many tiles across and down. */
export const TILES = 8;

/** A tile by its place: counted from the top left, from 1. */
export const tileName = (index, n = TILES) => `tile ${(index % n) + 1} across, ${Math.floor(index / n) + 1} down`;

/**
 * The mean relative luminance of each tile of a picture (RGBA bytes, sRGB, `width` by `height`): `n` by `n` tiles, row by
 * row from the top left, every pixel in one tile. It closes over nothing, so the tool hands its text to a page.
 */
export function tileLuminance(rgba, width, height, n = 8) {
  const linear = new Float64Array(256);
  for (let i = 0; i < 256; i += 1) { const v = i / 255; linear[i] = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }
  const sums = new Float64Array(n * n);
  const counts = new Float64Array(n * n);
  const across = new Int32Array(width);
  for (let x = 0; x < width; x += 1) across[x] = Math.min(n - 1, Math.floor((x * n) / width));
  for (let y = 0; y < height; y += 1) {
    const down = Math.min(n - 1, Math.floor((y * n) / height)) * n;
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      sums[down + across[x]] += 0.2126 * linear[rgba[i]] + 0.7152 * linear[rgba[i + 1]] + 0.0722 * linear[rgba[i + 2]];
      counts[down + across[x]] += 1;
    }
  }
  return Array.from(sums, (sum, i) => (counts[i] ? sum / counts[i] : 0));
}

/** The share of a step's tiles that pop at once for the step to be named a cut of the picture. */
export const CUT_SHARE = 0.5;

/**
 * The steps of one move read tile by tile. `rows` as `readMove` takes them, each with `tiles` (tileLuminance) and, where
 * it moves, `share` (the page's own word of how far the move has come, 0 to 1). The ends are `readMove`'s.
 *
 * - `outside`: a tile of a moving step whose light is over the lighter of ITS OWN two ends by more than `over`, or under
 *   the darker. `count` of such tiles over all steps, the `steps` that hold one, and the `worst` by step and tile.
 * - `pops`: from each step to the next (the rest before, the moving steps, the rest after), a tile's `change` of light
 *   against its `due`: the share of the move between the two steps, times the distance between the tile's two ends. A
 *   cross moves each tile by its due. A tile is a pop where its change is over its due by more than `popLine`: `pop`
 *   over the largest change of any tile between two steps AT REST BEFORE the move on this same page (`restMost.before`;
 *   decision D534: smoke at rest moves a tile by 0.058 a step, so a change of 0.086 in its move is its own drift and no
 *   pop; a page that stands still at rest keeps the line at `pop`). `count`, the
 *   `steps` at which one lands, and the `worst` by step (and the step it came `from`) and tile. The worst is given even
 *   when no tile is over, with its `by`. `byStep`: each step at which a tile pops, `{ step, from, share, tiles }`, with
 *   how many tiles pop there; `cuts`: those of them where CUT_SHARE of the tiles or more pop at once: the picture is cut
 *   there, not crossed (several in a row is a flicker).
 * - `restMost`: the largest change of any tile between two steps at rest, before the move and after it: what the picture
 *   does with no move in it (a cloud, a twinkle, a wave), to weigh `over` and `pop` against. Said, not judged.
 * Null where the list holds no move, no rest on either side of it, or a row without its tiles.
 */
export function readTiles(rows, { over, pop }) {
  const first = rows.findIndex((row) => row.moving);
  if (first <= 0) return null;
  let last = first;
  for (let i = first; i < rows.length; i += 1) if (rows[i].moving) last = i;
  if (last + 1 >= rows.length) return null;
  if (rows.some((row) => !Array.isArray(row.tiles) || row.tiles.length !== rows[0].tiles.length)) return null;
  const before = rows[first - 1], after = rows[last + 1];
  const moving = rows.slice(first, last + 1).filter((row) => row.moving);
  const count = before.tiles.length;
  const outside = { count: 0, steps: [], worst: null };
  for (const row of moving) {
    let any = false;
    for (let tile = 0; tile < count; tile += 1) {
      const low = Math.min(before.tiles[tile], after.tiles[tile]), high = Math.max(before.tiles[tile], after.tiles[tile]);
      const light = row.tiles[tile];
      const by = light > high ? light - high : light < low ? light - low : 0;
      if (Math.abs(by) > over) { outside.count += 1; any = true; }
      if (by !== 0 && (outside.worst === null || Math.abs(by) > Math.abs(outside.worst.by))) outside.worst = { step: row.step, tile, luminance: light, low, high, by };
    }
    if (any) outside.steps.push(row.step);
  }
  const most = (list) => { let top = 0; for (let k = 1; k < list.length; k += 1) for (let tile = 0; tile < count; tile += 1) top = Math.max(top, Math.abs(list[k].tiles[tile] - list[k - 1].tiles[tile])); return top; };
  const restMost = { before: most(rows.slice(0, first)), after: most(rows.slice(last + 1)) };
  const popLine = pop + restMost.before;
  const chain = [{ row: before, share: 0 }, ...moving.map((row) => ({ row, share: row.share ?? 0 })), { row: after, share: 1 }];
  const pops = { count: 0, steps: [], worst: null, byStep: [], cuts: [] };
  for (let k = 1; k < chain.length; k += 1) {
    let any = 0;
    for (let tile = 0; tile < count; tile += 1) {
      const change = Math.abs(chain[k].row.tiles[tile] - chain[k - 1].row.tiles[tile]);
      const due = Math.abs(chain[k].share - chain[k - 1].share) * Math.abs(after.tiles[tile] - before.tiles[tile]);
      const by = change - due;
      if (by > popLine) { pops.count += 1; any += 1; }
      if (pops.worst === null || by > pops.worst.by) pops.worst = { step: chain[k].row.step, from: chain[k - 1].row.step, tile, change, due, by };
    }
    if (any > 0) {
      pops.steps.push(chain[k].row.step);
      const at = { step: chain[k].row.step, from: chain[k - 1].row.step, share: chain[k].share, tiles: any };
      pops.byStep.push(at);
      if (any >= CUT_SHARE * count) pops.cuts.push(at);
    }
  }
  return { tiles: Math.round(Math.sqrt(count)), over, pop, popLine, steps: moving.length, outside, pops, restMost };
}
