// The glass drop of Humidity (MOTION 6.2; the row `drop`): a drop of clear glass, round below and drawn to a point
// above, with a small bead hanging at its foot, ONE closed body turned about the vertical and one draw a pass. The
// bead is of the same profile: the foot draws in to a thin neck and swells again, so nothing crosses and nothing is
// drawn twice. The glass is rigid: it hovers and turns as every sculpture does.
// First make (the order of Dec 11, 2026: a part that is missing is built first): the glass alone. It lacks what the
// picture and MOTION 6.2 have inside and about it: the water to the humidity mark with its rocking top, the gauge
// marks on the glass, the mist over the water and off to the right, the bubbles, and the bead that grows and falls
// (`drip`); the wall is not hollow (the body is solid glass).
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
  dress: { name: 'drop', body: 'solid', grade: 'full', absorbPerM: [0.12, 0.06, 0.04], reachM: 0.3, rimLit: 0.6, arrival: {} } as GlassDressOptions,
} as const;

/** The drop and its bead as one closed mesh for a box `widthM` wide and `heightM` tall, its middle the origin, cut for a level. */
export function dropGlassMesh(widthM: number, heightM: number, level: keyof typeof DROP.cut): GlassMesh {
  const D = DROP, [rings, beadRings, tipRings, steps] = D.cut[level], half = widthM / 2, foot = -heightM / 2, top = heightM / 2;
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
  return lathe(profile, steps);
}
