// The lightning's channel as it is seen (kit/03-METHOD.md part 6, the bolt; kit/spec/MOTION.md 3.8; the lead's ruling
// D3 of Dec 6, 2026, 7:35 AM MT: one main channel unbroken from the core to the water, and fine side forks that die
// out, one or two of them large enough to be seen at a glance; their count is D300 of 2:40 PM MT: five or more, by
// the picture).
//
// The path is METHOD's: a line split again and again with smaller sideways steps. Its shape is fixed for a flash and
// new for the next: a formula of the seed and the flash's own start, nothing else. It is drawn as a thin ribbon that
// faces the camera, a near white core with a soft violet glow round it, in the front pass and in the mirror's, so
// the water carries its image, with a glare where it meets the water. Its drawing lights nothing: the light a strike
// gives the scene is in light(), the flash's sources and its foot (./lightning.ts) and the channel's own places
// along its line (channelLights, below).
import * as THREE from 'three';
import { hashSeed, hashToUnit } from '../../core/random';
import { GUARD } from '../shared/glsl';
import type { NearLight } from './bodies';
import { LIGHTNING, lightningLights, type Flash, type FlashBody, type Stroke } from './lightning';

/**
 * The channel's numbers. Starting numbers, by eye on the picture (Showcase Thunderstorm).
 * - `splits`: how many times the line is split (6: 64 pieces, so the line is broken at a small scale as the picture's is); `sway`: the first sideways step, a share of the
 *   channel's length; `rough`: each split's step as a share of the one before; `depth`: the step toward the eye as
 *   a share of the step across.
 * - `forks`: the least and the most side forks; `large`: how many of them are seen at a glance. `rootAt`: where
 *   along the channel a fork may leave it (shares from the core to the water). `largeLength`, `fineLength`: how far a
 *   fork runs out, shares of the channel's length (the picture's longest about a third); `leanDeg`: the angle at
 *   which it leaves, from the way the channel itself goes over the fork's span; `forkClear`: no point of it stands nearer the channel across than
 *   `rise` of its own way from the fork's root (0.5, the sine of the least lean), up to `most` of the channel's
 *   length (the forks hugged the channel and it read as a frayed rope); `forkShort`: a fork that would cross
 *   another ends this many pieces short of the crossing, and keeps this many at the least. `largeShare`, `fineShare`: a large and a hair fine fork's
 *   light, `forkWide`: their cores' widths (large, fine), `forkSheath`, `forkSheathWide`: their sheath's light and,
 *   in the mirror's pass, its width, all shares of the channel's. A fork thins and dims to nothing at its end.
 * - `vary`: the core's width along the way (the lead's b of 2:20 PM MT, Dec 6: the picture's core swells and thins,
 *   with bright knots at the turns; ours was an even tube). `least`: the thinnest a point is by the seed, a share
 *   of the line's width; `knot`: how much wider it stands at a turn of `knotAt` radians or more. `sheathOver`: over
 *   how many pieces each way the sheath takes the core's width (point by point it stood as a fringe of bristles).
 * - `crown`: fine crawlers running out through the cloud from the heart (the lead's f). Written and NOT drawn
 *   (`drawn` false, the lead's ruling of 2:40 PM MT, Dec 6: with no burst of light in the cloud under them they
 *   read as scratches on black glass); no line of it is built while it is off. `count`, `length` (shares of the
 *   channel's), `flat` (their height against their run), `share`, `wide`, `sheath` (shares of the channel's light,
 *   width and sheath), `splits`, `sway` (their own kinks).
 * - `corePx`: the white core's width and `glowPx`: the sheath's whole width, both px at a frame `glowAtPx` high and
 *   scaled with the frame's height (METHOD's 1.5 px core is a CSS px: 3 of the capture's, and the white it burns to in the grade stands wider than the number); `coreSoftPx`: the
 *   least soft edge of the core, px (a hair fine fork is drawn by its cover of the pixel); `glowShare`: the
 *   sheath's light at the core's edge, a share of its own colour; `glowBow`: the power of its fall to the ribbon's
 *   rim and `glowTail`: how fast it falls near the core (the fall is `(1 - a)^glowBow / (1 + glowTail a^2)`: no edge
 *   the eye finds). The sheath's width goes with the core's own along the way. MEASURED
 *   on the picture (Showcase Thunderstorm, 2816 x 1584, mean of the three channels of 255, three rows of the
 *   channel under the cloud): the core 4 to 8 px wide at 250, then 200 at 3 px out, 180 at 6, 150 at 12, 125 at 20,
 *   and 105 at 30 where the sky far from it is 65. So a white core in a violet sheath that falls slowly.
 * - `across`: over how many pieces each way the ribbon's heading is taken (see the drawer's build); `root`: the
 *   share of the channel's length over which its light rises from nothing at the heart, so it has no cut end
 *   standing in the open inside the body (the burst it grows out of in the picture is the vapour's to light).
 * - `core`, `glow`: their linear colours as shown (after the hour's exposure: the pipeline gives them over it): the
 *   picture's near white and its violet (LIGHTNING.rgb's hue).
 * - `growS`: on a strike's first stroke the channel runs to the water over this long (2 frames at 60): half of it on
 *   the first frame.
 * - `foot`: the glare where the channel meets the water (the lead's c of 10:05 AM MT, Dec 6: the picture has a bright
 *   splash at the foot). A soft half disc of light that stands on the water at the foot and falls to nothing at its
 *   rim, so nothing far from the bolt is lit by it. `reach`: its half width, a share of the channel's length; `flat`:
 *   its height as a share of that; `bow`: the power of its fall from the middle; `light`: its linear colour at the
 *   middle as shown; `hot`: how much of the core's white the middle takes. Lit only once the channel has reached the
 *   water (`from` of its run: the run's last step is a hair under 1 by the frame's clock).
 * - `image`: the channel's and the glare's image in the water (the picture has a long image down the water). The
 *   water draws out and dims what stands over it (its column), so a line one px wide left nothing: in the mirror's
 *   pass the ribbon is `glowPx` wide (as the seen one's is given) with a core of `core` of that, and gives `gain`
 *   times the light, with `glow` for the sheath's share (so the image is the violet's more than the core's white), and the glare gives `footGain` times its light at
 *   `footWide` of its width (the water's column spreads it again) and `footTall` times its height: a narrow
 *   column of light over the foot. MEASURED Dec 6: the image the water gives is about 200 px wide of 2816 with
 *   straight sides whatever the source's width (its column reads a blurred copy of the mirror), where the
 *   picture's is a broken streak 70 to 150 px wide: the width is the water's read, not these numbers.
 *   `footWide` 1 and `footGain` 5 (they were 0.3 and 10) are the water's ask of Dec 6, 2026, 2:20 PM MT: once the
 *   water reads the image tight in a box round the foot, its bars need the glare at its own width and tall in the
 *   mirror's pass, at half that gain (STATED by the water's builder from its trial b5; not drawn here).
 * - `light`: the channel's own light in light() (the lead's order of 12:25 PM MT, Dec 6: nothing stood along the
 *   channel between the heart in the cloud and the foot on the water, so the rain beside the bolt at mid height took
 *   almost nothing). `places`: how many falling places of light stand on the main line; `span`: between which
 *   shares of the way from the heart to the water (the heart and the foot have their own, ./lightning.ts);
 *   `radius`: a place's radius, a share of the channel's length (its light falls by the square of the distance
 *   beyond it, so nothing far from the bolt is whitened), no less than half the step between two places so
 *   the eye reads a line of light and not beads; `share`: a place's light, a share of the flash's own
 *   (LIGHTNING.rgb, by the strokes and the hour's exposure as the channel's seen light is). Why two places and
 *   no more: light() carries ten (the sky's NEAR.count) and the week's suns must keep theirs. MEASURED Dec 6 on
 *   Thunderstorm, frame 1321, iPad and iPhone: the ring asks 2, the suns 4, the flash's source and foot 2; with
 *   four places here two suns were dropped for the stroke's length, with two none is.
 */
export const BOLT = {
  splits: 6,
  sway: 0.12,
  rough: 0.6,
  depth: 0.3,
  forks: [5, 8] as const,
  large: [1, 2] as const,
  rootAt: [0.25, 0.9] as const,
  largeLength: [0.26, 0.34] as const,
  fineLength: [0.12, 0.26] as const,
  leanDeg: [30, 50] as const,
  forkClear: { rise: 0.5, most: 0.08 },
  forkKnee: { at: 0.6, keep: 0.75 },
  forkFade: 2.5,
  forkShort: 2,
  fineShare: 0.9,
  largeShare: 1,
  forkWide: [0.85, 0.7] as const,
  forkSheath: 0.35,
  forkSheathWide: 0.5,
  vary: { least: 0.45, knot: 0.7, knotAt: 0.8 },
  crown: { drawn: false as boolean, count: [8, 11] as const, length: [0.1, 0.24] as const, flat: 0.55, share: 0.4, wide: 0.22, sheath: 0.1, splits: 5, sway: 0.32 },
  corePx: 1.3,
  coreSoftPx: 0.75,
  glowPx: 60,
  glowAtPx: 1080,
  glowShare: 0.6,
  glowBow: 2,
  glowTail: 30,
  across: 16,
  sheathOver: 4,
  root: 0.06,
  core: [3.4, 3.3, 3.7] as const,
  glow: [1.25, 0.98, 1.8] as const,
  growS: 2 / 60,
  foot: { reach: 0.06, flat: 1.0, bow: 3, light: [4.0, 3.5, 5.6] as const, hot: 0.8, from: 0.999 },
  image: { glowPx: 78, core: 0.026, gain: 2, glow: 0.3, footGain: 5, footWide: 1, footTall: 8, bow: 3.7 },
  light: { places: 2, span: [0.3, 0.9] as const, radius: 0.15, share: 0.6 },
} as const;

type V3 = [number, number, number];
/** One line of the channel: its points from its root on, each point's share of width and light (1 on the main channel, falling to 0 at a fork's end), and how far along the channel from the core each stands (0 to 1; a fork's points count from its root's share on). */
export interface BoltLine { points: V3[]; share: number[]; along: number[]; /** Each point's share of the core's width (thin between the turns, a knot at a sharp one). */ wide: number[]; /** The sheath's light and its width on this line, shares of the main channel's. */ sheath: number; sheathWide: number; /** The line's own share of the core's width, before the seed's thin and thick (the mirror's pass draws by it). */ whole: number; /** True: the line's light rises from nothing at its root (the main channel at the heart). */ rise: boolean }

/** A line from `a` to `b` split `splits` times, each new point stepped sideways (across, and a share toward the eye) by a seeded step that shrinks by `rough` each time. `step`: the first step, metres. */
function splitLine(a: V3, b: V3, step: number, own: number, key: number, line: number, splits: number = BOLT.splits): V3[] {
  let points: V3[] = [a, b], size = step;
  for (let level = 0; level < splits; level++) {
    const next: V3[] = [];
    for (let i = 0; i + 1 < points.length; i++) {
      const p = points[i], q = points[i + 1], n = line * 4096 + level * 256 + i;
      const dx = (hashToUnit(own, key, n * 2) * 2 - 1) * size, dz = (hashToUnit(own, key, n * 2 + 1) * 2 - 1) * size * BOLT.depth;
      next.push(p, [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 + dz]);
    }
    next.push(points[points.length - 1]);
    points = next; size *= BOLT.rough;
  }
  return points;
}

/** Each point's share of the core's width along a line: thin and thick by the seed, and a knot where the line turns sharply. `whole`: the line's own share. */
function coreWidths(points: V3[], whole: number, own: number, key: number, line: number): number[] {
  const v = BOLT.vary;
  return points.map((p, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const u = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], w = [b[0] - p[0], b[1] - p[1], b[2] - p[2]];
    const lu = Math.hypot(u[0], u[1], u[2]), lw = Math.hypot(w[0], w[1], w[2]);
    const turn = lu > 0 && lw > 0 ? Math.acos(Math.min(1, Math.max(-1, (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (lu * lw)))) : 0;
    return whole * (v.least + (1 - v.least) * hashToUnit(own, key, 700000 + line * 4096 + i)) * (1 + v.knot * Math.min(1, turn / v.knotAt));
  });
}

/** The least a fork's point stands off the channel across, metres: `rise` of how far the point is from the fork's root, never more than `most` of the channel's length. */
export function forkClearM(fromRootM: number, lengthM: number): number {
  return Math.min(BOLT.forkClear.most * lengthM, BOLT.forkClear.rise * fromRootM);
}

/** The first point of `points` whose piece from the point before crosses a fork among `lines` (the main channel, the first line, is not asked: a fork is held to its side of it), as the eye sees them (across and up); `points.length` where none does. */
export function crossingAt(points: readonly V3[], lines: readonly { points: readonly V3[] }[]): number {
  const turn = (a: V3, b: V3, c: V3) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    for (let l = 1; l < lines.length; l++) {
      const other = lines[l].points;
      for (let k = 1; k < other.length; k++) {
        const c = other[k - 1], d = other[k];
        if (turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0) return i;
      }
    }
  }
  return points.length;
}

/** The channel of the strike that starts at `startBars`, from `top` (the flash's place inside the cloud) to `foot` (on the water): the main line first, then its forks. The same seed and start give the same lines. */
export function boltLines(seed: number, startBars: number, top: V3, foot: V3): BoltLine[] {
  const own = hashSeed(seed, 'lightning.bolt'), key = Math.round(startBars * 1024);
  const length = Math.hypot(top[0] - foot[0], top[1] - foot[1], top[2] - foot[2]);
  const main = splitLine(top, foot, BOLT.sway * length, own, key, 0), last = main.length - 1;
  const lines: BoltLine[] = [{ points: main, share: main.map(() => 1), along: main.map((_, i) => i / last), wide: coreWidths(main, 1, own, key, 0), sheath: 1, sheathWide: 1, whole: 1, rise: true }];
  const unit = (n: number) => hashToUnit(own, key, 900000 + n), between = (r: readonly [number, number], t: number) => r[0] + (r[1] - r[0]) * t;
  const forks = BOLT.forks[0] + Math.floor(unit(0) * (BOLT.forks[1] - BOLT.forks[0] + 1));
  const large = Math.min(forks, BOLT.large[0] + Math.floor(unit(1) * (BOLT.large[1] - BOLT.large[0] + 1)));
  for (let f = 0; f < forks; f++) {
    // The roots stand in their own stretches of the channel, in order, so no two forks leave from one point.
    const at = between(BOLT.rootAt, (f + unit(10 + f * 8)) / forks), root = Math.min(last - 1, Math.round(at * last)), from = main[root];
    const big = f < large, reach = between(big ? BOLT.largeLength : BOLT.fineLength, unit(11 + f * 8)) * length;
    const firstSide = (f + (unit(2) < 0.5 ? 0 : 1)) % 2 === 0 ? -1 : 1, lean = between(BOLT.leanDeg, unit(13 + f * 8)) * (Math.PI / 180);
    // Neighbours along the channel leave to opposite sides, the first's side by the seed (two forks that left one side
    // from neighbouring roots ran close and parallel: my own eye, Dec 6, 2026, 4:35 PM MT); one that would cross is still turned.
    // A fork leaves at `lean` from the way the channel itself goes over the fork's own span (from its root to the
    // channel's point a fork's length on), turned to its side across: so it runs off from the channel and not beside it.
    const ahead = main[Math.min(last, root + Math.max(1, Math.round((reach / length) * last)))];
    const way = [ahead[0] - from[0], ahead[1] - from[1]], wayLen = Math.hypot(way[0], way[1]) || 1;
    const whole = big ? BOLT.largeShare : BOLT.fineShare;
    const toSide = (side: number): V3[] => {
      const cos = Math.cos(side * lean), sin = Math.sin(side * lean), wx = way[0] / wayLen, wy = way[1] / wayLen;
      const out = [wx * cos - wy * sin, wy * cos + wx * sin]; // turned toward +x for side 1 while the channel falls
      // A fork has a knee (the lead's eye of Dec 6, 2026, 4:29 PM MT: the picture's forks run well clear of the channel):
      // it leaves at its lean for `at` of its run, then falls on at `keep` of that lean, nearer the channel's own way,
      // so it stands off beside the channel and does not run straight away from it.
      const knee = BOLT.forkKnee, cosOn = Math.cos(side * lean * knee.keep), sinOn = Math.sin(side * lean * knee.keep);
      const on = [wx * cosOn - wy * sinOn, wy * cosOn + wx * sinOn], fall = out[1] * knee.at + on[1] * (1 - knee.at);
      const run = fall < 0 ? Math.min(reach, (from[1] - foot[1]) / -fall) : reach; // a fork never goes under the water
      const deep = (unit(14 + f * 8) * 2 - 1) * run * BOLT.depth, first = run * knee.at, rest = run - first;
      const mid: V3 = [from[0] + out[0] * first, from[1] + out[1] * first, from[2] + deep * knee.at];
      const to: V3 = [mid[0] + on[0] * rest, mid[1] + on[1] * rest, from[2] + deep];
      const points = [...splitLine(from, mid, BOLT.sway * reach * knee.at, own, key, f + 1, BOLT.splits - 1), ...splitLine(mid, to, BOLT.sway * reach * (1 - knee.at), own, key, f + 1 + BOLT.forks[1], BOLT.splits - 1).slice(1)];
      // No point of a fork stays nearer the channel across than a distance that rises with its own run from the root
      // (`rise` of it, the least lean's own sine, so a fork that goes straight is not moved), to `most` of the
      // channel's length (the lead's ruling of Dec 6, 2026, 2:40 PM MT: the forks hugged the channel and it read as
      // a frayed rope; and of 3:29 PM MT: a fixed distance from the first tenth on set one fork out by a level jog).
      // A point nearer is set out to that distance on the fork's own side.
      for (let i = 1; i < points.length; i++) {
        const p = points[i], at = Math.min(1, Math.max(0, (top[1] - p[1]) / Math.max(top[1] - foot[1], 1e-9))) * last, lo = Math.min(last - 1, Math.floor(at)), t = at - lo;
        const mainX = main[lo][0] + (main[lo + 1][0] - main[lo][0]) * t;
        if (side * (p[0] - mainX) >= forkClearM(Math.hypot(p[0] - from[0], p[1] - from[1]), length)) continue;
        // Set out across to the nearest place that is clear: the point's own way from the root grows as it moves, so
        // the place is where the rising distance is met exactly (a square's root), or the most, whichever is nearer.
        const r = BOLT.forkClear.rise, m = side * (mainX - from[0]), dy = p[1] - from[1];
        const met = (m + r * Math.sqrt(m * m + (1 - r * r) * dy * dy)) / (1 - r * r);
        points[i] = [from[0] + side * Math.min(met, m + BOLT.forkClear.most * length), p[1], p[2]];
      }
      return points;
    };
    // No fork crosses a fork made before it (the lead's eye of 3:29 PM MT: two forks crossed): one that would is turned
    // to the channel's other side, and where it would cross there too it ends short of the crossing, on the side where it runs farther.
    let points = toSide(firstSide), stop = crossingAt(points, lines);
    if (stop < points.length) {
      const other = toSide(-firstSide), otherStop = crossingAt(other, lines);
      if (otherStop > stop) { points = other; stop = otherStop; }
    }
    const full = points.length - 1;
    if (stop < points.length) points = points.slice(0, Math.max(BOLT.forkShort, stop - BOLT.forkShort) + 1);
    const end = points.length - 1;
    lines.push({ points, share: points.map((_, i) => whole * (1 - (i / end) ** BOLT.forkFade)), along: points.map((_, i) => root / last + (1 - root / last) * (i / full) * (reach / length)), wide: coreWidths(points, BOLT.forkWide[big ? 0 : 1], own, key, f + 1), sheath: BOLT.forkSheath, sheathWide: BOLT.forkSheathWide, whole: BOLT.forkWide[big ? 0 : 1], rise: false });
  }
  // The crown at the heart: fine crawlers that run out through the cloud from where the channel begins, round the
  // heart by the seed, flatter than they are tall. Lit with the channel's first frame.
  const c = BOLT.crown, crawl = (n: number) => hashToUnit(own, key, 950000 + n);
  const crawlers = c.drawn ? c.count[0] + Math.floor(crawl(0) * (c.count[1] - c.count[0] + 1)) : 0;
  for (let k = 0; k < crawlers; k++) {
    const angle = ((k + crawl(10 + k * 8)) / crawlers) * Math.PI * 2, reach = between(c.length, crawl(11 + k * 8)) * length;
    const to: V3 = [top[0] + Math.cos(angle) * reach, top[1] + Math.sin(angle) * reach * c.flat, top[2] + (crawl(12 + k * 8) * 2 - 1) * reach * BOLT.depth];
    const points = splitLine(top, to, c.sway * reach, own, key, 64 + k, c.splits), end = points.length - 1;
    lines.push({ points, share: points.map((_, i) => c.share * (1 - i / end)), along: points.map(() => 0), wide: coreWidths(points, c.wide, own, key, 64 + k), sheath: c.sheath, sheathWide: BOLT.forkSheathWide, whole: c.wide, rise: false });
  }
  return lines;
}

/**
 * Where a strike's channel meets the water, on the water's own level, or null when no strike is among `flashes`:
 * the place the glare stands on and the channel's image in the water falls from. Across as the heart's own place,
 * as the foot's light in lightningLights (./lightning.ts) is.
 */
export function strikeFoot(flashes: readonly Flash[], body: FlashBody): V3 | null {
  const strike = flashes.find((flash) => flash.name === LIGHTNING.strike), h = LIGHTNING.heart;
  if (!strike) return null;
  return [body.middle[0] + (h.at[0] + h.spread[0] * strike.spot[0]) * body.widthM, body.waterY, body.middle[2] + (h.at[2] + h.spread[2] * strike.spot[2]) * body.widthM];
}

/** The channel's light now, a share of its full light: the strokes alone (no afterglow: the channel is lit no longer than a stroke's fade). */
export function boltShare(strokes: readonly Stroke[], sinceS: number): number {
  let share = 0;
  for (const stroke of strokes) { const d = sinceS - stroke.atS; if (d >= 0 && d < LIGHTNING.fadeS) share = Math.max(share, stroke.share * (1 - d / LIGHTNING.fadeS)); }
  return share;
}
/**
 * The channel's own light as light() takes it: BOLT.light.places falling places on the main line of the strike that
 * starts at `startBars`, each only where the channel has run to (`grown`). `share`: the channel's light now (the
 * strokes' by the hour's exposure). Empty while the channel gives no light.
 */
export function channelLights(seed: number, startBars: number, top: V3, foot: V3, share: number, grown: number): NearLight[] {
  if (share <= 0) return [];
  const main = boltLines(seed, startBars, top, foot)[0], last = main.points.length - 1, c = BOLT.light;
  const length = Math.hypot(top[0] - foot[0], top[1] - foot[1], top[2] - foot[2]), k = share * c.share;
  const lights: NearLight[] = [];
  for (let n = 0; n < c.places; n++) {
    const along = c.span[0] + (c.span[1] - c.span[0]) * ((n + 0.5) / c.places);
    if (along > grown) continue;
    const p = main.points[Math.round(along * last)];
    lights.push({ centreM: [p[0], p[1], p[2]], radiusM: c.radius * length, colour: [LIGHTNING.rgb[0] * k, LIGHTNING.rgb[1] * k, LIGHTNING.rgb[2] * k] });
  }
  return lights;
}
/**
 * A strike's lights in light() for a body that is not the Now cloud (the Storm tower, MOTION 8.3; the lead's order of
 * Dec 6, 2026, 7:08 PM MT, so that vapour marched in such a body has a heart): the heart's, the foot's and the
 * channel's own between them, by the same formulas and the same settings as the Now cloud's (lightningLights and
 * channelLights), on the body's own axis: the flash's seeded place is left out, because such a body draws its channel
 * down its axis. `body`: where the heart's body stands and the level its channel ends on (`waterY`). Empty where no
 * strike gives light.
 */
export function strikeLights(seed: number, flashes: readonly Flash[], body: FlashBody, exposureShare: number): NearLight[] {
  const strike = flashes.find((flash) => flash.name === LIGHTNING.strike);
  if (!strike) return [];
  const onAxis: Flash = { ...strike, spot: [0, 0, 0], sources: 1 };
  const lights = lightningLights([onAxis], body, exposureShare);
  if (lights.length === 0) return [];
  const from = lights[0].centreM;
  lights.push(...channelLights(seed, strike.startBars, [from[0], from[1], from[2]], [from[0], body.waterY, from[2]], boltShare(strike.strokes, strike.sinceS) * exposureShare, boltGrown(strike.sinceS)));
  return lights;
}
/**
 * The line a flash's light lies along, for a body that shows it as one soft light inside it (the vapour's storm heart;
 * the lead's ruling of Dec 7, 2026, 3:52 AM MT): its two ends in the world's own frame and the light whole on it, of
 * the ONE flash that gives the most light now. A strike: the channel's own ends, the heart's place and the level the
 * channel ends on under it, each read from what lights it (the first place of lightningLights, the body's `waterY`).
 * A glow: the two ends of its hidden path, about the same place along the flash's heading. `onAxis`: the flash's
 * seeded place is left out, as a body that draws its channel down its own axis has it (strikeLights). The light whole
 * is the flash's share of the lightning's colour over the hour's exposure, as its heart's ball carries it. Null where
 * no flash gives light.
 */
export function flashLine(flashes: readonly Flash[], body: FlashBody, exposureShare: number, onAxis = false): { ends: [V3, V3]; whole: V3 } | null {
  let most: Flash | null = null;
  for (const flash of flashes) if (flash.share > (most?.share ?? 0)) most = flash;
  const k = (most?.share ?? 0) * exposureShare;
  if (!most || k <= 0) return null;
  const at = lightningLights([{ ...most, share: 1, sources: 1, spot: onAxis ? [0, 0, 0] : most.spot }], body)[0].centreM;
  const half = (LIGHTNING.path.length * body.widthM) / 2, h = most.heading;
  return {
    ends: most.name === LIGHTNING.strike ? [[at[0], at[1], at[2]], [at[0], body.waterY, at[2]]] : [[at[0] - h[0] * half, at[1] - h[1] * half, at[2] - h[2] * half], [at[0] + h[0] * half, at[1] + h[1] * half, at[2] + h[2] * half]],
    whole: [LIGHTNING.rgb[0] * k, LIGHTNING.rgb[1] * k, LIGHTNING.rgb[2] * k],
  };
}
/** How much of the channel has run from the core toward the water, 0 to 1: half on the strike's first frame, all of it `growS` on. */
export const boltGrown = (sinceS: number): number => Math.min(1, Math.max(0, 0.5 + sinceS / BOLT.growS));

const VERT = /* glsl */ `
attribute vec3 aDir;
attribute vec4 aLook; // x: the side of the ribbon (-1, 1), y: this point's share of light, z: how far along the channel, w: its share of width
attribute vec3 aPart; // x: 1 the core's ribbon, 0 the sheath's; y: 1 where the light rises from nothing at the root; z: the width's share where it does not vary (the mirror's pass)
uniform vec2 uRT;
uniform float uHalfPx;
uniform vec4 uBolt;
uniform float uVary; // 1: the width swells and thins along the line and the sheath goes with the core's; 0: even (the image in the water, as it was)
varying vec4 vLook;
varying vec4 vPart; // x, y as aPart; z: the ribbon's half width here, px; w: the core's half width here, px
void main(){
  vec4 a = projectionMatrix * viewMatrix * vec4(position, 1.0);
  vec4 b = projectionMatrix * viewMatrix * vec4(position + aDir, 1.0);
  vec2 d = (b.xy / b.w - a.xy / a.w) * uRT;
  d = d / max(length(d), 1e-6);
  float wide = mix(aPart.z, aLook.w, uVary);
  float coreHalf = uBolt.z * uHalfPx * wide;
  float halfPx = aPart.x > 0.5 ? coreHalf * 1.5 + ${BOLT.coreSoftPx.toFixed(2)} : uHalfPx * wide;
  a.xy += vec2(-d.y, d.x) * (aLook.x * halfPx * 2.0) / uRT * a.w;
  gl_Position = a;
  vLook = aLook;
  // Where the core thins its sheath is nearly gone (the picture's glow is about the core's own width each side).
  if(aPart.x < 0.5) vLook.y *= mix(1.0, min(wide, 1.0), uVary);
  vPart = vec4(aPart.xy, halfPx, coreHalf);
}`;
const FRAG = /* glsl */ `
precision highp float;
${GUARD}uniform vec3 uCore;
uniform vec3 uGlow;
uniform vec4 uBolt; // x: the channel's light now, y: how much of it has run, z: the core's half width as a share of the sheath's, w: the glow's share
uniform vec2 uFall; // the sheath's fall across: x the power of its fall to the rim, y how fast it falls near the core (0: the power alone)
varying vec4 vLook;
varying vec4 vPart;
void main(){
  float across = abs(vLook.x);
  float px = across * vPart.z;
  float soft = max(vPart.w * 0.5, ${BOLT.coreSoftPx.toFixed(2)});
  float core = (1.0 - smoothstep(vPart.w - soft, vPart.w + soft, px)) * min(vPart.w / ${BOLT.coreSoftPx.toFixed(2)}, 1.0);
  float glow = safePow(1.0 - across, uFall.x) / (1.0 + uFall.y * across * across) * uBolt.w;
  float seen = uBolt.x * vLook.y * step(vLook.z, uBolt.y) * mix(1.0, smoothstep(0.0, ${BOLT.root.toFixed(3)}, vLook.z), vPart.y);
  gl_FragColor = vec4(mix(uGlow * glow, uCore * core, vPart.x) * seen, 0.0);
}`;

// The glare at the foot: a quad that faces the camera across and stands on the water.
const FOOT_VERT = /* glsl */ `
attribute vec2 aCorner; // x: -1 to 1 across, y: 0 to 1 up
uniform vec3 uFootAt;
uniform vec2 uFootSize; // half width and height, metres
varying vec2 vCorner;
void main(){
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  right = right / max(length(right.xz), 1e-6); right.y = 0.0;
  gl_Position = projectionMatrix * viewMatrix * vec4(uFootAt + right * (aCorner.x * uFootSize.x) + vec3(0.0, aCorner.y * uFootSize.y, 0.0), 1.0);
  vCorner = aCorner;
}`;
const FOOT_FRAG = /* glsl */ `
precision highp float;
${GUARD}uniform vec3 uCore;
uniform vec3 uFootLight;
uniform vec3 uFootLook; // x: the glare's light now, y: the power of its fall, z: the core's share at the middle
varying vec2 vCorner;
void main(){
  float fall = safePow(max(1.0 - length(vCorner), 0.0), uFootLook.y);
  gl_FragColor = vec4(mix(uFootLight, uCore, uFootLook.z * fall) * (fall * uFootLook.x), 0.0);
}`;

/** The channel's drawer for one pipeline: `set` gives it the strike of the frame (or null: nothing is drawn), `scene` is what the passes render. */
export function createBolt() {
  const geometry = new THREE.BufferGeometry();
  const uniforms = { uRT: { value: new THREE.Vector2(1, 1) }, uHalfPx: { value: 1 }, uCore: { value: new THREE.Vector3() }, uGlow: { value: new THREE.Vector3() }, uBolt: { value: new THREE.Vector4() }, uFall: { value: new THREE.Vector2(BOLT.glowBow, BOLT.glowTail) }, uVary: { value: 1 } };
  const footUniforms = { uCore: uniforms.uCore, uFootAt: { value: new THREE.Vector3() }, uFootSize: { value: new THREE.Vector2(1, 1) }, uFootLight: { value: new THREE.Vector3() }, uFootLook: { value: new THREE.Vector3() } };
  // The light is added, and the target's fourth channel is left as it stands (the mirror's and the scene's are others' marks).
  const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  const footGeometry = new THREE.BufferGeometry();
  footGeometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
  footGeometry.setAttribute('aCorner', new THREE.Float32BufferAttribute([-1, 0, 1, 0, 1, 1, -1, 1], 2));
  footGeometry.setIndex([0, 1, 2, 0, 2, 3]);
  const footMaterial = material.clone();
  footMaterial.vertexShader = FOOT_VERT; footMaterial.fragmentShader = FOOT_FRAG; footMaterial.uniforms = footUniforms;
  const footMesh = new THREE.Mesh(footGeometry, footMaterial);
  footMesh.frustumCulled = false; footMesh.matrixAutoUpdate = false;
  const scene = new THREE.Scene(); scene.add(mesh); scene.add(footMesh);
  let built = '', lit = false;
  // The frame's own numbers, kept so the mirror's pass can ask for its wider, brighter image and give them back.
  const own = { half: 1, scale: 1, share: 0, grown: 0, foot: 0, reach: 1 };
  // The channel's five buffers are made ONCE, at the most a strike can ask (every line whole: two ribbons of two sides
  // to a point, six indices to a piece), so the pipeline can hand them to the card at its making and a strike makes
  // none. Before, each lit frame set five new attributes (the strike's key holds its top, which rides the cloud's
  // hover) and the old ones were never ended (the lead's ruling of Dec 7, 2026, 10:18 PM MT, on the frame's count of
  // 18 buffers at the first strike).
  const most = (1 + BOLT.forks[1] + (BOLT.crown.drawn ? BOLT.crown.count[1] : 0)) * ((1 << BOLT.splits) + 1) * 4;
  for (const [name, size] of [['position', 3], ['aDir', 3], ['aLook', 4], ['aPart', 3]] as const) geometry.setAttribute(name, new THREE.BufferAttribute(new Float32Array(most * size), size));
  geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(most * 3), 1));
  const fill = (to: THREE.BufferAttribute, values: number[]) => { (to.array as Float32Array | Uint16Array).set(values); to.needsUpdate = true; };
  const build = (lines: readonly BoltLine[]) => {
    const position: number[] = [], dir: number[] = [], look: number[] = [], part: number[] = [], index: number[] = [];
    for (const line of lines) {
      const n = line.points.length;
      // Two ribbons to a line. The sheath's is set out across the line's heading over a few pieces each way, not its
      // own kink's: a sheath wider than a piece is long folded over itself at each sharp kink and showed as a star of
      // spikes there. The core's is set out by its own pieces, so its turns stay sharp (the lead's d of Dec 6, 2:20 PM MT).
      for (const core of [0, 1]) {
        const base = position.length / 3, reach = core ? 1 : BOLT.across;
        // The sheath goes with the core's width over a few pieces each way, not point by point: a sheath that
        // swelled and thinned at every point stood as a fringe of bristles along the channel.
        const soft = line.wide.map((_, i) => { let sum = 0, count = 0; for (let j = Math.max(0, i - BOLT.sheathOver); j <= Math.min(n - 1, i + BOLT.sheathOver); j++) { sum += line.wide[j]; count += 1; } return sum / count; });
        for (let i = 0; i < n; i++) {
          const p = line.points[i], before = line.points[Math.max(0, i - reach)], after = line.points[Math.min(n - 1, i + reach)];
          const d = [after[0] - before[0], after[1] - before[1], after[2] - before[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
          for (const side of [-1, 1]) {
            position.push(p[0], p[1], p[2]); dir.push(d[0] / len * 0.01, d[1] / len * 0.01, d[2] / len * 0.01);
            look.push(side, line.share[i] * (core ? 1 : line.sheath), line.along[i], core ? line.wide[i] : soft[i]);
            part.push(core, line.rise ? 1 : 0, core ? line.whole : line.sheathWide);
          }
          if (i + 1 < n) { const v = base + i * 2; index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }
        }
      }
    }
    // Filled in place, and only what this strike wrote is drawn: no buffer is made here (a list longer than `most` throws).
    for (const [name, values] of [['position', position], ['aDir', dir], ['aLook', look], ['aPart', part]] as const) fill(geometry.getAttribute(name) as THREE.BufferAttribute, values);
    fill(geometry.index!, index); geometry.setDrawRange(0, index.length);
  };
  return {
    scene,
    /** True while a strike's channel gives light this frame. */
    get lit() { return lit; },
    /** The frame's strike: the seed, its start, its place and foot, its light now (over the hour's exposure), how much has run, and the drawn size. Null: no channel this frame. */
    set(strike: { seed: number; startBars: number; top: V3; foot: V3; share: number; grown: number; exposure: number; widthPx: number; heightPx: number; wide?: number } | null) {
      lit = strike !== null && strike.share > 0;
      if (!strike || !lit) return;
      const key = `${strike.seed}:${strike.startBars}:${strike.top.join(',')}:${strike.foot.join(',')}`;
      if (key !== built) { build(boltLines(strike.seed, strike.startBars, strike.top, strike.foot)); built = key; }
      const half = (BOLT.glowPx / 2) * (strike.heightPx / BOLT.glowAtPx) * (strike.wide ?? 1), over = 1 / Math.max(strike.exposure, 1e-9);
      uniforms.uRT.value.set(strike.widthPx, strike.heightPx); uniforms.uHalfPx.value = half;
      uniforms.uCore.value.set(BOLT.core[0] * over, BOLT.core[1] * over, BOLT.core[2] * over);
      uniforms.uGlow.value.set(BOLT.glow[0] * over, BOLT.glow[1] * over, BOLT.glow[2] * over);
      uniforms.uBolt.value.set(strike.share, strike.grown, BOLT.corePx / BOLT.glowPx, BOLT.glowShare);
      // The glare at the foot: there only once the channel has run to the water.
      const length = Math.hypot(strike.top[0] - strike.foot[0], strike.top[1] - strike.foot[1], strike.top[2] - strike.foot[2]);
      own.half = half; own.scale = strike.heightPx / BOLT.glowAtPx; own.share = strike.share; own.grown = strike.grown; own.foot = strike.grown >= BOLT.foot.from ? strike.share : 0;
      footUniforms.uFootAt.value.set(strike.foot[0], strike.foot[1], strike.foot[2]);
      own.reach = BOLT.foot.reach * length;
      footUniforms.uFootSize.value.set(own.reach, own.reach * BOLT.foot.flat);
      footUniforms.uFootLight.value.set(BOLT.foot.light[0] * over, BOLT.foot.light[1] * over, BOLT.foot.light[2] * over);
      footUniforms.uFootLook.value.set(own.foot, BOLT.foot.bow, BOLT.foot.hot);
    },
    /** Which pass draws next: the mirror's takes the wider, brighter image (BOLT.image), every other the channel as it is seen. */
    mirrored(on: boolean) {
      uniforms.uHalfPx.value = on ? (BOLT.image.glowPx / 2) * own.scale : own.half;
      uniforms.uBolt.value.set(own.share * (on ? BOLT.image.gain : 1), own.grown, on ? BOLT.image.core : BOLT.corePx / BOLT.glowPx, on ? BOLT.image.glow : BOLT.glowShare);
      uniforms.uFall.value.set(on ? BOLT.image.bow : BOLT.glowBow, on ? 0 : BOLT.glowTail); uniforms.uVary.value = on ? 0 : 1;
      footUniforms.uFootLook.value.x = own.foot * (on ? BOLT.image.footGain : 1);
      footUniforms.uFootSize.value.set(own.reach * (on ? BOLT.image.footWide : 1), own.reach * BOLT.foot.flat * (on ? BOLT.image.footTall : 1));
    },
    dispose() { geometry.dispose(); material.dispose(); footGeometry.dispose(); footMaterial.dispose(); },
  };
}
