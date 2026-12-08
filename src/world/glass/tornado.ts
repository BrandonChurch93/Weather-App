// The two bodies of Tornado (MOTION 3.19): the dark funnel under the cloud (the row `tornado-funnel`) and the spiral
// of light arms about a bright heart, before the cloud (the row `tornado-spiral`). Each is masses by formula (`milk`)
// seen through a card of clear glass, through the glass's own dress (./dress.ts), lit by the one sun and the sky of
// light() like every other body: no lamp. The arms keep a share of that light by colour (`tint`), and add none.
// First makings, plain: the funnel turns whole turns a loop about its own leaning axis and the spiral half a turn
// (its two arms are alike, so half a turn closes), and nothing more (no sway, no wander of the foot, no band that
// runs faster at the waist, no wisp). The heart is the arms' own masses, close: no light of its own.
import type { GlassDressOptions, GlassMesh } from './dress';

export const TORNADO = {
  // The funnel, in its box (the cloud's low point over the water): its radius at the foot, the waist and the top, shares
  // of the box's width; where the waist stands, a share of the height from the water; its whole turns a loop; the
  // masses up it, a mass's soft radius and its distance off the axis, shares of the funnel's radius where it stands,
  // and the turns the masses wind round the axis from the water to the cloud; how far the top stands to the side of the
  // foot, a share of the height (the draw leans the masses, not the card); its card's width and height, shares of the
  // box's (wider and higher than the masses, so none is cut at its edge; the cloud hides what stands over the box).
  funnel: { foot: 0.225, waist: 0.23, top: 0.29, waistAt: 0.35, turns: 2, masses: 32, soft: 0.6, off: 0.35, wind: 1.5, lean: 0.27, card: [2.8, 1.2] },
  // The spiral: its radius, a share of the cloud's height, and how many times as wide as high it lies; two arms of
  // masses: a mass's step of turn in radians, the first one's distance from the middle and the step of it, its soft
  // radius and the step of that, shares of the radius; the heart's masses at the middle, how many and their soft radius
  // from the least to the most, shares of the radius. Its card is the draw's (two heights of the cloud, behind it).
  spiral: { radius: 0.4, wide: 2, masses: 24, turn: 0.215, from: 0.12, out: 0.025, soft: 0.06, softer: 0.004, heart: [12, 0.02, 0.1] },
  // What a metre of a mass takes of the light, the noise's tile and its depth, the most a mass covers, its brightness,
  // the sun's share and the fill's shares of the zenith's, the horizon's and the sea's light (as ./back.ts names them).
  // The spiral's masses carry no noise: it turns half a turn a loop, and only its two like arms close that. `tint` is
  // what the arms keep of the light by colour; `thinBright` under nought darkens a thin mass, so the arms end soft.
  air: { sigmaPerM: 160, tileM: 0.02, noise: 0.6, cover: 0.97, bright: 0.018, sun: 0.2, fill: [0.5, 3, 0], thinBright: 0 },
  arms: { sigmaPerM: 22, tileM: 0.03, noise: 0, cover: 0.97, bright: 30, sun: 0.1, sunEven: 1, fill: [3, 0, 0], thinBright: -0.95, tint: [1, 0.6, 0.68] },
} as const;

/**
 * A card of clear glass `wideM` by `highM` that faces the camera, about its middle: the masses of a dress are seen
 * through it, and it shows nothing of its own (the sight goes straight through a face that looks at the eye). It is
 * one piece, so a draw may turn the masses and leave the card facing the eye. Its dress writes no depth (`noDepth`).
 */
export function card(wideM: number, highM: number): GlassMesh {
  const w = wideM / 2, h = highM / 2;
  return { positions: new Float32Array([-w, -h, 0, w, -h, 0, w, h, 0, -w, h, 0]), normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), indices: new Uint16Array([0, 1, 2, 0, 2, 3]), radius: 0.001, piece: new Float32Array(4) };
}

const shares = (n: number): number[] => Array.from({ length: n }, (_, k) => k / (n - 1));

/** How the funnel is dressed in a box `widthM` wide and `heightM` high: masses that wind round its axis from the water to the cloud, narrow at the waist. */
export function funnelDress(widthM: number, heightM: number): GlassDressOptions {
  const f = TORNADO.funnel;
  return { body: 'solid', grade: 'full', rim: 0, blur: 0, reachM: 0, absorbPerM: [0, 0, 0], noDepth: true, milk: { lobes: shares(f.masses).map((t) => {
    const up = t > f.waistAt, s = up ? (t - f.waistAt) / (1 - f.waistAt) : (f.waistAt - t) / f.waistAt, r = widthM * (f.waist + ((up ? f.top : f.foot) - f.waist) * s * s), a = 2 * Math.PI * f.wind * t;
    return [r * f.off * Math.cos(a), heightM * (t - 0.5), r * f.off * Math.sin(a), r * f.soft] as const;
  }), ...TORNADO.air } };
}

/** How the spiral is dressed for a cloud `heightM` high: the masses of its two arms, half a turn apart, each arm winding out from the middle clockwise as the eye sees it (the picture's winding). */
export function spiralDress(heightM: number): GlassDressOptions {
  const s = TORNADO.spiral, R = s.radius * heightM;
  return { body: 'solid', grade: 'full', rim: 0, blur: 0, reachM: 0, absorbPerM: [0, 0, 0], noDepth: true, inside: true, milk: { lobes: [...shares(s.heart[0]).map((t) => [0, 0, 0, R * (s.heart[1] + (s.heart[2] - s.heart[1]) * t)] as const), ...[0, Math.PI].flatMap((arm) => shares(s.masses).map((_, k) => [R * (s.from + s.out * k) * Math.cos(arm - s.turn * k), R * (s.from + s.out * k) * Math.sin(arm - s.turn * k), 0, R * (s.soft + s.softer * k)] as const))], ...TORNADO.arms } };
}
