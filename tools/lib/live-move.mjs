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
