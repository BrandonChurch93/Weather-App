// The glass drop of Humidity (MOTION 6.2; the row `drop`): a drop of clear glass, round below and drawn to a point
// above, with a small bead hanging at its foot, ONE closed body turned about the vertical and one draw a pass. The
// bead is of the same profile: the foot draws in to a thin neck and swells again, so nothing crosses and nothing is
// drawn twice. The glass is rigid: it hovers and turns as every sculpture does.
// First make (the order of Dec 11, 2026: a part that is missing is built first): the glass alone. It lacks what the
// picture and MOTION 6.2 have inside and about it: the water to the humidity mark with its rocking top, the gauge
// marks on the glass, the mist over the water and off to the right, the bubbles, and the bead that grows and falls
// (`drip`); the wall is not hollow (the body is solid glass).
// Second make (Dec 12, 2026): THE WATER, kit/spec/MOTION.md 6.2's leading part. The glass reads the body as a vessel
// (./dress.ts, `level`; shaders.ts, SMALL_LEVEL): water under a flat top at the height the staged drop carries (its
// value `level`, src/scenes/humidity/index.ts: the humidity in percent of the marked height), air over it; the top
// rocks by the loop's place alone and stands steady under reduced motion.
// Third make (Dec 12, 2026): THE GAUGE MARKS on the glass (./dress.ts, `marks`; shaders.ts, SMALL_MARKS), etched on the
// wall at the left as the picture has them: one stroke each 2.5% of the marked height from 10% to 100%, a long one each
// 10%. Still lacking: the mist, the bubbles and the bead that grows and falls.
import type { GlassDressOptions, GlassMesh } from './dress';
import { lathe } from '../family/geometry';

export const DROP = {
  // Read on picture Desktop 05 Humidity at 1056 by 594: the body from its tip (y 125) to its foot (y 518), widest
  // (222 px) at y 400, the tip round with a radius near 11 px, the bead under the foot 15 px across. In shares of the
  // whole height, bead and all (407 px).
  // The body's outline: sin(t) times cos(t/2) to this power, t from the foot to the tip (the family's drop is the
  // same curve at 1.3): at 1.5 the whole, bead and all, is widest 0.33 of the way up at the high cut, where the
  // picture's is 0.32 (132 of 407 px).
  power: 1.5,
  // The tip's round end, the bead's radius, the neck's (between the bead and the foot) and the neck's length.
  tip: 0.027, bead: 0.019, neck: 0.007, neckLong: 0.006,
  // The rings of the body, of the bead and of the tip's round end, and the steps round, at high, medium and low.
  cut: { high: [56, 10, 8, 72], medium: [36, 8, 6, 48], low: [22, 6, 4, 28] },
  // The dress: clear solid glass that takes next to nothing of the light on its way through, what is behind it read
  // close behind it, a broad light on the side turned to the sun, its forming named (the wind sculpture's own).
  // The water (kit/spec/MOTION.md 6.2). `rockDeg` and `rockPerLoop`: the top tilts by this much, this many times a loop
  // (once per 4 beats: a loop is 2 bars of 4 beats); `swayDeg`: the slower sway laid over it, once a loop. `noLevel`: the
  // top's height, a share of the box's height from its lowest point, where the staged drop carries none. The look is the
  // dress's `level` below (starting numbers, set by eye on Desktop 05 beside the picture: the air over the water keeps a
  // quarter of the solid's lens, the top mirrors the sky by its own Fresnel share, the line where the top meets the
  // wall is 1.6% of the top's radius either way and takes three quarters of the picture).
  water: { rockDeg: 1.5, rockPerLoop: 2, swayDeg: 0.5, noLevel: 0.5 },
  // The gauge marks (the dress's `marks` below). `from` and `to`: 10% and 100% of the marked height the stage reads the
  // humidity on (src/scenes/instruments.settings.ts, LAB_DROP_WATER: 0% at 0.044 of the box's height, 100% at 0.713),
  // 36 gaps of 2.5% between them, every fourth stroke (each 10%) long. Read on picture Desktop 05 at 2816 wide: a stroke
  // begins about 8 px inside the left outline where the body is near 230 px in radius (75 degrees round from the
  // front), a short one runs 25 px (16 degrees), a long one 55 px (28 degrees). Its look: starting numbers by eye.
  marks: { from: 0.1109, to: 0.713, gaps: 36, every: 4, startDeg: -60, shortDeg: 9, longDeg: 18, width: 0.09, share: 0.9, pale: 0.35 },
  dress: { name: 'drop', body: 'solid', grade: 'full', absorbPerM: [0.12, 0.06, 0.04], reachM: 0.3, rimLit: 0.6, arrival: {}, level: { lens: 0.25, top: 1, line: 0.016, dark: 0.75 }, marks: { from: 0.1109, to: 0.713, gaps: 36, every: 4, startDeg: -60, shortDeg: 9, longDeg: 18, width: 0.09, share: 0.9, pale: 0.35 } } as GlassDressOptions,
} as const;

/** The drop's outline for a box `widthM` wide and `heightM` tall, its middle the origin: [radius, height, the lathe's third] from the bead's foot up to the tip. */
export function dropProfile(widthM: number, heightM: number, level: keyof typeof DROP.cut): [number, number, number][] {
  const D = DROP, [rings, beadRings, tipRings] = D.cut[level], half = widthM / 2, foot = -heightM / 2, top = heightM / 2;
  const bead = heightM * D.bead, neck = heightM * D.neck, tip = heightM * D.tip;
  const profile: [number, number, number][] = [[0, foot, bead]];
  // The bead: a ball from its foot up to where it is as thin as the neck.
  const beadY = foot + bead, beadTo = Math.acos(neck / bead);
  for (let k = 1; k <= beadRings; k++) { const a = -Math.PI / 2 + (Math.PI / 2 + beadTo) * (k / beadRings); profile.push([bead * Math.cos(a), beadY + bead * Math.sin(a), bead]); }
  // The body: from where it is as thin as the neck, a neck's length over the bead, up to where the round tip takes over.
  const shape = (t: number) => Math.sin(t) * Math.cos(t / 2) ** D.power;
  let peak = 0;
  for (let k = 1; k < 256; k++) peak = Math.max(peak, shape((Math.PI * k) / 256));
  const radius = (t: number) => (half * shape(t)) / peak;
  let from = 0;
  while (radius(from) < neck) from += 0.001;
  let to = Math.PI;
  while (radius(to) < tip) to -= 0.001;
  // The body's own height is what is left between the neck and the tip's round end.
  const bodyFoot = beadY + bead * Math.sin(beadTo) + heightM * D.neckLong, tipY = top - tip;
  const share = (t: number) => (1 - Math.cos(t)) / 2, tall = (tipY - bodyFoot) / (share(to) - share(from));
  for (let k = 0; k <= rings; k++) { const t = from + (to - from) * (k / rings); profile.push([radius(t), bodyFoot + tall * (share(t) - share(from)), half]); }
  // The tip's round end, a half ball on the body's last ring.
  for (let k = 1; k < tipRings; k++) { const a = (Math.PI / 2) * (k / tipRings); profile.push([tip * Math.cos(a), tipY + tip * Math.sin(a), tip]); }
  profile.push([0, top, tip]);
  return profile;
}

/** The drop and its bead as one closed mesh for a box `widthM` wide and `heightM` tall, its middle the origin, cut for a level. */
export function dropGlassMesh(widthM: number, heightM: number, level: keyof typeof DROP.cut): GlassMesh {
  return lathe(dropProfile(widthM, heightM, level), DROP.cut[level][3]);
}

/** The body's radius at a height of the mesh's own frame (the high cut's outline, straight between its rings); 0 under the foot and over the tip. */
export function dropRadiusAt(widthM: number, heightM: number, y: number): number {
  const p = dropProfile(widthM, heightM, 'high');
  for (let k = 1; k < p.length; k++) {
    const a = p[k - 1]!, b = p[k]!;
    if (y >= a[1] && y <= b[1]) return b[1] > a[1] ? a[0] + (b[0] - a[0]) * ((y - a[1]) / (b[1] - a[1])) : Math.max(a[0], b[0]);
  }
  return 0;
}

/**
 * The water's top for `GlassDress.level`, in the frame of a mesh made `widthM` wide and `heightM` tall: its height (the
 * share `level` of the box's height from its lowest point), the lean of its normal along x (the tangent of the tilt:
 * `rockDeg` at `rockPerLoop` turns a loop and `swayDeg` at one, by the loop's place `loop`, 0 to 1, alone; none where
 * `still`, law M10), none along z, and the body's radius at that height.
 */
export function dropWater(widthM: number, heightM: number, level: number, loop: number, still: boolean): [number, number, number, number] {
  const W = DROP.water, y = -heightM / 2 + Math.min(1, Math.max(0, level)) * heightM, turn = 2 * Math.PI * loop;
  const deg = still ? 0 : W.rockDeg * Math.sin(W.rockPerLoop * turn) + W.swayDeg * Math.sin(turn);
  return [y, Math.tan((deg * Math.PI) / 180), 0, dropRadiusAt(widthM, heightM, y)];
}
