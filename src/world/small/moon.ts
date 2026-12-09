// The crescent's one make, and the dresses of this folder's own bodies that it needs. This file imports nothing from the
// family's drawer (src/world/family/index.ts), only its geometry and settings, so another drawer may import it with no
// cycle: `crescentMake` is what a drawer outside this folder asks for (the lead's order, Dec 6, 2026, 12:20 AM MT:
// TODAY's plate asks I06 at night and the crescent is made only here).
import type { GlassDressOptions } from '../glass/dress';
import type { FamilyMesh, Scale } from '../family/geometry';
import { GRADE, SMALL_GLASS } from '../family/settings';
import { crescentArc, crescentHalf, crescentMesh, crescentMiddle, mirrorMesh, pointOn, type MoonShape, type Point } from './geometry';
import { CLEAR, EDGE_PX, EDGE_RING_PX, FROST, MOON, MOON_SHAPES, RIM_LIGHT } from './settings';

const ROOT_PI = Math.sqrt(Math.PI);

/** The dresses of this folder's own bodies. Each fades into what is behind it over this folder's `EDGE_PX` at its outline (the stair-steps; the world's builder's word, Dec 5, 2026, 7:38 AM MT, and D174 item 2). */
export function clearDress(scale: Scale, acrossM?: number): GlassDressOptions {
  const clear: GlassDressOptions = { body: 'solid', grade: GRADE[scale], floorM: SMALL_GLASS.floorM, edgeCoverPx: EDGE_PX, reachM: SMALL_GLASS.fingerReachM, blur: CLEAR.blur, rim: CLEAR.rim, rimThin: CLEAR.rimThin };
  return acrossM === undefined ? clear : { ...clear, milk: milky(acrossM * FROST.massTimes, FROST) };
}
export const milky = (massM: number, look: { depthAcross: number; bright: number; cover: number; sun: number; fill?: readonly [number, number, number]; facet?: number; /** The share of the sun the body takes evenly, not by the side light()'s sun stands on (the glass's `sunEven`). */ sunEven?: number }, at: readonly Point[] = [[0, 0]]) => ({ lobes: at.map((p) => [p[0], p[1], 0, massM] as const), sigmaPerM: look.depthAcross / (ROOT_PI * massM), tileM: massM, noise: 0, bright: look.bright, cover: look.cover, sun: look.sun, ...(look.fill ? { fill: look.fill } : {}), ...(look.facet ? { facet: look.facet } : {}), ...(look.sunEven ? { sunEven: look.sunEven } : {}) });
export type PearlLook = { massTimes: number; depthAcross: number; bright: number; cover: number; sun: number; blur: number; rim: number; rimThin: number; fill?: readonly [number, number, number]; facet?: number };
export type RimLook = { inset: number; mass: number; depthAcross: number; bright: number; cover: number; sun: number; fill: readonly [number, number, number]; blur: number; rim: number; rimThin: number; facet?: number; sunEven?: number };
/** A body lit by a row of small masses (the lit rim all round, `RIM_LIGHT`): `at` their middles, `massM` their soft radius. */
export function rimDress(scale: Scale, massM: number, look: RimLook, at: readonly Point[], ring = false): GlassDressOptions {
  const tint = (look as { tint?: readonly [number, number, number] }).tint; // a look may name the bright lines' tint (the glass's `rimTint`)
  return { ...clearDress(scale), blur: look.blur, rim: look.rim, rimThin: look.rimThin, ...(tint ? { rimTint: tint } : {}), ...(ring ? { edgeRingPx: EDGE_RING_PX.moon } : {}), milk: milky(massM, look, at) };
}
/** A mirrored body's masses change sides with it. */
export const mirrorDress = (dress: GlassDressOptions): GlassDressOptions => (dress.milk ? { ...dress, milk: { ...dress.milk, lobes: dress.milk.lobes.map((lobe) => [-lobe[0], lobe[1], lobe[2], lobe[3]] as const) } } : dress);

/** Where a moon is drawn: in an icon box, on the hour ring, or as the Moon page's title glyph. */
export type MoonWhere = 'box' | 'ring' | 'title';
/** The crescent's shape by where it is drawn and at what scale (settings: MOON_SHAPES). */
export const moonShape = (scale: Scale, where: MoonWhere) => (where === 'title' ? MOON_SHAPES.title : where === 'box' ? MOON_SHAPES.box : scale === 'medium' ? MOON_SHAPES.ringMedium : MOON_SHAPES.ringSmall);

/**
 * The crescent's one make: a clear crescent with a pale rim all round, a row of small masses just inside the outer
 * outline and one just inside the inner (settings: RIM_LIGHT), `share` of the span high, about its own origin.
 * `shape`: where given, a shape of its own in place of the one its place and scale name (the showers' moon).
 */
export function crescentBody(spanM: number, scale: Scale, where: MoonWhere, share: number, shape: MoonShape = moonShape(scale, where)): { mesh: () => FamilyMesh; dress: GlassDressOptions } {
  const look = where === 'title' ? RIM_LIGHT.title : where === 'box' ? RIM_LIGHT.list : scale === 'small' ? RIM_LIGHT.silver : RIM_LIGHT.pearl, middle = crescentMiddle(shape), at: Point[] = [];
  for (const [count, side] of [[look.outer, 1], [look.inner, -1]] as const) for (let k = 0; k < count; k++) {
    const u = (k + 0.5) / count, p = pointOn(middle, u), arc = crescentArc(u, shape), far = (arc + side * look.inset * crescentHalf(u, shape)) / arc;
    at.push([p[0] * far * spanM * share, p[1] * far * spanM * share]);
  }
  const size = look.mass * crescentHalf(0.5, shape) * spanM * share, made = rimDress(scale, size, look, at, EDGE_RING_PX.moon > 0 && where !== 'title'), // the list's and the ring's moons ask the grown ring (settings: EDGE_RING_PX)
     wider = (look as { innerTimes?: number }).innerTimes;
  // Where a look names `noise`, its masses are mottled by the glass's own noise, a tile `tile` of the crescent's height. Where it names `outerTimes`, the outer row's masses are that many times their size.
  // Where it names `second`, a second row stands inside the inner limb: `count` masses from `from` to `to` of the way horn to horn, `at` of the half width from the middle line, `mass` times the rows' size and thinning to both ends of the row.
  const more = look as { noise?: number; tile?: number; outerTimes?: number; second?: { count: number; at: number; from: number; to: number; mass: number } }, row = more.second;
  const dress: GlassDressOptions = more.noise && made.milk ? { ...made, milk: { ...made.milk, noise: more.noise, tileM: (more.tile ?? 1) * spanM * share } } : made;
  const second = row ? Array.from({ length: row.count }, (_, k) => { const u = row.from + ((k + 0.5) / row.count) * (row.to - row.from), p = pointOn(middle, u), arc = crescentArc(u, shape), far = (arc + row.at * crescentHalf(u, shape)) / arc; return [p[0] * far * spanM * share, p[1] * far * spanM * share, 0, size * row.mass * Math.sqrt(Math.sin((Math.PI * (k + 0.5)) / row.count))] as const; }) : [];
  // Where a look names `innerTimes`, the masses along the inner outline are that many times the outer ones' size (a wider glow inside the crescent's hollow).
  // Where it names `swell` too, the inner row's masses grow toward one place of the inner limb (a bell: where along, how wide, how much more at its peak).
  const swell = (look as { swell?: readonly [number, number, number] }).swell;
  if (wider && dress.milk) return { mesh: () => crescentMesh(spanM * share, shape), dress: { ...dress, milk: { ...dress.milk, lobes: [...dress.milk.lobes.map((lobe, k) => (k < look.outer ? ([lobe[0], lobe[1], lobe[2], lobe[3] * (more.outerTimes ?? 1)] as const) : ([lobe[0], lobe[1], lobe[2], lobe[3] * wider * (swell ? 1 + swell[2] * Math.exp(-((((k - look.outer + 0.5) / look.inner - swell[0]) / swell[1]) ** 2)) : 1)] as const))), ...second] } } };
  // Where a look names `core`, the body itself is a row of larger masses on the crescent's middle line (`count` of them, `mass` of the half width, `at` that share of the half width outward of the middle line), inside the two rows at the outlines: a pale face inside a bright line all round, with a darker line of clear glass between.
  const core = (look as { core?: { count: number; mass: number; at: number } }).core;
  if (core && dress.milk) return { mesh: () => crescentMesh(spanM * share, shape), dress: { ...dress, milk: { ...dress.milk, lobes: [...dress.milk.lobes, ...Array.from({ length: core.count }, (_, k) => { const u = (k + 0.5) / core.count, p = pointOn(middle, u), arc = crescentArc(u, shape), far = (arc + core.at * crescentHalf(u, shape)) / arc; return [p[0] * far * spanM * share, p[1] * far * spanM * share, 0, core.mass * crescentHalf(0.5, shape) * spanM * share] as const; })] } } };
  return { mesh: () => crescentMesh(spanM * share, shape), dress };
}

/**
 * The crescent (I06) for a drawer outside this folder, at a size handed in: the Moon page's title make as it is
 * (`MOON_SHAPES.title`, `RIM_LIGHT.title`), no look of its own, no inner light, no motion. `mesh`: about its own
 * origin, at its own share of the span. `dress`: the options for `dressGlass`; it carries this folder's small-body
 * grade, floor and edge cover, which the asking drawer may spread its own over. `at`: where its middle stands, shares
 * of the span from the icon's middle. `mirrored`: false is the list's hand, true the title glyph's (mesh and dress).
 */
export function crescentMake(spanM: number, scale: Scale, mirrored = false): { mesh: FamilyMesh; dress: GlassDressOptions; at: readonly [number, number, number] } {
  const made = crescentBody(spanM, scale, 'title', MOON_SHAPES.title.size), mesh = made.mesh();
  return { mesh: mirrored ? mirrorMesh(mesh) : mesh, dress: mirrored ? mirrorDress(made.dress) : made.dress, at: [mirrored ? -MOON.at[0] : MOON.at[0], MOON.at[1], MOON.at[2]] };
}
