// The crest lines of a height picture: a ridge's own line, found by the height's curvature (where the ground bends down most
// across one direction and stands highest along that direction), so a long crest can be drawn as a narrow lip. Pure sums over
// the picture: the same picture gives the same lines.

const whole = <T>(steps: Generator<void, T, void>): T => { for (;;) { const step = steps.next(); if (step.done) return step.value; } };

/**
 * The crests of `values` (a picture `width` by `height`, row by row): at each texel 0, or on a crest's line how strongly the
 * ground bends there, from 0 at `least` to 1 at `full` (the height's fall per texel per texel across the crest). A texel is on
 * the line where none of its two neighbours across the crest stands higher. `share`, where given: at each texel the part of
 * `least` and `full` that holds there (1 the whole), so a low country's crests are judged against the ground near them.
 */
export function crestLines(values: Float32Array, width: number, height: number, least: number, full: number, share?: Float32Array): Float32Array { return whole(crestLinesSteps(values, width, height, least, full, share, height)); }
/** The same in slices of `rows` rows (./baked.ts, WORK IN SLICES). */
export function* crestLinesSteps(values: Float32Array, width: number, height: number, least: number, full: number, share: Float32Array | undefined, rows: number): Generator<void, Float32Array, void> {
  const out = new Float32Array(values.length);
  const at = (x: number, y: number): number => {
    const x0 = Math.min(width - 2, Math.max(0, Math.floor(x))), y0 = Math.min(height - 2, Math.max(0, Math.floor(y)));
    const fx = x - x0, fy = y - y0, i = y0 * width + x0;
    return (values[i]! * (1 - fx) + values[i + 1]! * fx) * (1 - fy) + (values[i + width]! * (1 - fx) + values[i + width + 1]! * fx) * fy;
  };
  for (let y = 1; y < height - 1; y++) { if (y % rows === 0) yield; for (let x = 1; x < width - 1; x++) {
    const i = y * width + x, here = values[i]!;
    const xx = values[i + 1]! - 2 * here + values[i - 1]!, yy = values[i + width]! - 2 * here + values[i - width]!;
    const xy = (values[i + width + 1]! - values[i + width - 1]! - values[i - width + 1]! + values[i - width - 1]!) / 4;
    const mean = (xx + yy) / 2, spread = Math.hypot((xx - yy) / 2, xy), bend = spread - mean;   // the most the ground bends down
    const part = share ? share[i]! : 1;
    if (!(bend > least * part)) continue;
    // The direction it bends down most in: across the crest.
    const low = mean - spread;
    let ax = xy, ay = low - xx;
    if (Math.abs(low - yy) > Math.abs(ay)) { ax = low - yy; ay = xy; }
    const long = Math.hypot(ax, ay);
    if (!(long > 0)) continue;
    ax /= long; ay /= long;
    if (at(x + ax, y + ay) > here || at(x - ax, y - ay) >= here) continue;
    const t = Math.min(1, (bend - least * part) / ((full - least) * part));
    out[i] = t * t * (3 - 2 * t);
  } }
  return out;
}

/**
 * The same lines without every piece (texels that touch, corners too) of fewer than `texels` texels (a line a texel wide is about
 * as long as its count), and without every piece that is nowhere as strong as `strong` (0 to 1): a long crest keeps its faint
 * parts, a faint crest goes whole.
 */
export function withoutShort(lines: Float32Array, width: number, height: number, texels: number, strong = 0): Float32Array { return whole(withoutShortSteps(lines, width, height, texels, strong, height)); }
/** The same in slices of `rows` rows of starts. */
export function* withoutShortSteps(lines: Float32Array, width: number, height: number, texels: number, strong: number, rows: number): Generator<void, Float32Array, void> {
  const out = new Float32Array(lines);
  const seen = new Uint8Array(lines.length), stack = new Int32Array(lines.length);
  const slice = rows * width;
  for (let start = 0; start < lines.length; start++) {
    if (start > 0 && start % slice === 0) yield;
    if (seen[start] || !(lines[start]! > 0)) continue;
    let top = 0, most = 0;
    stack[top++] = start; seen[start] = 1;
    const piece: number[] = [];
    while (top > 0) {
      const i = stack[--top]!, x = i % width, y = (i - x) / width;
      piece.push(i);
      if (lines[i]! > most) most = lines[i]!;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
        const u = x + a, v = y + b;
        if (u < 0 || v < 0 || u >= width || v >= height) continue;
        const j = v * width + u;
        if (seen[j] || !(lines[j]! > 0)) continue;
        seen[j] = 1; stack[top++] = j;
      }
    }
    if (piece.length < texels || most < strong) for (const i of piece) out[i] = 0;
  }
  return out;
}
