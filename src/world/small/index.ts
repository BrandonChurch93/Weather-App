// The small things as real glass: the icon boxes of the interface (`WorldFrame.icons`: the hours list's icons and the
// readings' glyphs, drawn by the canvas at the place the interface gives) and the hour sculptures of the hour ring
// (part `hour-ring`, staged objects that carry `values.code`). The sun, the cloud, the bolt and the drops are the
// family's meshes (src/world/family/); the moon, the stars and the glyphs' shapes are made here (geometry.ts). Every
// piece is dressed in the one glass (src/world/glass/dress.ts), `light` at 48 CSS px and under (ruling D77), and moves
// by a formula of the frame's motion time from its own seeded start (motion.ts). Nothing is kept between frames but meshes.
import { Matrix4, Vector3 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { dressGlass, GLASS_PASSES, type GlassDress, type GlassDressOptions, type GlassInnerLight } from '../glass/dress';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import type { NearLight, NearUniforms } from '../light/bodies';
import { dressOf, iconPieces } from '../family';
import { dropMesh, merge, pieced, ringMesh, triangleCount, type FamilyMesh, type Scale } from '../family/geometry';
import { dropAt, raysTurn } from '../family/motion';
import { BUILT_CODES, DROPS, GRADE, PLACES, SMALL_GLASS, SUN, type BuiltCode } from '../family/settings';
import { arrowMesh, ball, fogBarMesh, dropBodyMesh, crescentHalf, crescentMesh, crescentMiddle, domeMesh, gaugeMesh, mirrorMesh, needleMesh, pointOn, ribbonPath, ringTicksMesh, starMesh, sunsetFrameMesh, windMesh, type Point } from './geometry';
import { arrowSink, barSlide, boltGlow, crossing, fadeAtFoot, loopOf, markSwell, needleDeg, ribbonPasses, runnerTurn, starSwell, startOf, tearAt } from './motion';
import { BOX_DISTANCE_M, FOG, BOX_FILL, CLEAR, DRAWN_CODES, DROP, FALL_SHARE, FINEST_PX, GLEAM, DROP_LIGHT, EDGE_PX, FROST, GAUGE, ICON_BOX_PART, LAB_BOXES, LAB_VIEW, LIST_CLOUD, MIRRORED, OFF_VIEW, MOON, MOON_SHAPES, NIGHT_CLOUD, PEARL, RING, RING_PART_NAME, SMALL_PX, STARS, SUNSET, RIM_LIGHT, THIN_EDGE_PX, TEAR, TITLE_GLYPH, WIND } from './settings';

const RAD = Math.PI / 180, MICRO = 1e6, ROOT_PI = Math.sqrt(Math.PI);
const KEPT_DRESSES = 96;

/** Where a piece stands in its icon: shares of the span from the icon's middle, a turn about the line of sight (radians) and its size against rest. */
export interface Pose { x: number; y: number; z: number; turn: number; size: number }
/** What a piece's place is a formula of. */
export interface Moment { loop: number; px: number; windMph: number | null }
/**
 * One draw of an icon. `lights`: the lights the body holds for this instant (the glass's `inner` lights), in the body's
 * own space, metres. `lanes`: for a mesh that names pieces (drops, bars): where each piece stands, by its number, in the
 * icon's own space; a piece that is not out is null. With `lanes` the body itself stands at the icon's middle.
 */
export interface Piece { key: string; mesh: () => FamilyMesh; dress: GlassDressOptions; pose: (moment: Moment) => Pose | null; lights?: (moment: Moment) => GlassInnerLight[]; lanes?: (moment: Moment) => (Pose | null)[] }

const still = (x = 0, y = 0, z = 0): Piece['pose'] => () => ({ x, y, z, turn: 0, size: 1 });

/** The dresses of this folder's own bodies. Each fades into what is behind it over this folder's `EDGE_PX` at its outline (the stair-steps; the world's builder's word, Dec 5, 2026, 7:38 AM MT, and D174 item 2). */
export function clearDress(scale: Scale, acrossM?: number): GlassDressOptions {
  const clear: GlassDressOptions = { body: 'solid', grade: GRADE[scale], floorM: SMALL_GLASS.floorM, edgeCoverPx: EDGE_PX, reachM: SMALL_GLASS.fingerReachM, blur: CLEAR.blur, rim: CLEAR.rim, rimThin: CLEAR.rimThin };
  return acrossM === undefined ? clear : { ...clear, milk: milky(acrossM * FROST.massTimes, FROST) };
}
const milky = (massM: number, look: { depthAcross: number; bright: number; cover: number; sun: number; fill?: readonly [number, number, number]; facet?: number }, at: readonly Point[] = [[0, 0]]) => ({ lobes: at.map((p) => [p[0], p[1], 0, massM] as const), sigmaPerM: look.depthAcross / (ROOT_PI * massM), tileM: massM, noise: 0, bright: look.bright, cover: look.cover, sun: look.sun, ...(look.fill ? { fill: look.fill } : {}), ...(look.facet ? { facet: look.facet } : {}) });
type PearlLook = { massTimes: number; depthAcross: number; bright: number; cover: number; sun: number; blur: number; rim: number; rimThin: number; fill?: readonly [number, number, number]; facet?: number };
type RimLook = { inset: number; mass: number; depthAcross: number; bright: number; cover: number; sun: number; fill: readonly [number, number, number]; blur: number; rim: number; rimThin: number };
/** A body lit by a row of small masses (the lit rim all round, `RIM_LIGHT`): `at` their middles, `massM` their soft radius. */
export function rimDress(scale: Scale, massM: number, look: RimLook, at: readonly Point[]): GlassDressOptions {
  return { ...clearDress(scale), blur: look.blur, rim: look.rim, rimThin: look.rimThin, milk: milky(massM, look, at) };
}
/** The row for a body read from its mesh: round its middle, in `bins` turns, the farthest of its points, drawn in by `inset` of its width. */
export function rimOfMesh(mesh: FamilyMesh, scale: Scale, look: RimLook & { bins: number; body?: { step: number; thinBright: number; sunEven: number; lean: readonly [number, number, number]; band?: { at: readonly (readonly [number, number])[]; radius: number } } }): GlassDressOptions {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < mesh.positions.length; i += 3) { x0 = Math.min(x0, mesh.positions[i]); x1 = Math.max(x1, mesh.positions[i]); y0 = Math.min(y0, mesh.positions[i + 1]); y1 = Math.max(y1, mesh.positions[i + 1]); }
  const wide = x1 - x0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, far = new Float64Array(look.bins);
  for (let i = 0; i < mesh.positions.length; i += 3) {
    const dx = mesh.positions[i] - cx, dy = mesh.positions[i + 1] - cy, bin = Math.floor(((Math.atan2(dy, dx) / (2 * Math.PI) + 1) % 1) * look.bins) % look.bins;
    far[bin] = Math.max(far[bin], Math.hypot(dx, dy));
  }
  // A turn that holds none of the outline's own points (only ones on the body's face) takes its neighbours' reach.
  const at: Point[] = [];
  for (let k = 0; k < look.bins; k++) {
    const reach = Math.max(far[(k + look.bins - 1) % look.bins], far[k], far[(k + 1) % look.bins]);
    if (reach <= 0) continue;
    const t = ((k + 0.5) / look.bins) * 2 * Math.PI, r = Math.max(0, reach - look.inset * wide);
    at.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
  }
  const body = look.body;
  if (!body) return rimDress(scale, look.mass * wide, look, at);
  // A filled body (the list's cloud, D232): no row; the masses stand in an even field inside the body's own outline, close enough to be one body, each at least `inset` of the width from the outline
  // (read off the mesh's own triangles as the eye sees them, so the rim is as thin all round); lit evenly, and the brighter where it is thin (the glass's own `thinBright`), so the middle is pale and the rim brighter.
  // The masses are a little smaller toward `lean` (a direction, and how much across the body's width), so the body is thinner and paler there and thicker, a soft darker band, on the far side.
  const P = mesh.positions, I = mesh.indices;
  const within = (x: number, y: number): boolean => {
    for (let t = 0; t < I.length; t += 3) {
      const ax = P[I[t] * 3], ay = P[I[t] * 3 + 1], bx = P[I[t + 1] * 3], by = P[I[t + 1] * 3 + 1], qx = P[I[t + 2] * 3], qy = P[I[t + 2] * 3 + 1];
      const d1 = (x - bx) * (ay - by) - (ax - bx) * (y - by), d2 = (x - qx) * (by - qy) - (bx - qx) * (y - qy), d3 = (x - ax) * (qy - ay) - (qx - ax) * (y - ay);
      if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) return true;
    }
    return false;
  };
  const step = body.step * wide, clear = look.inset * wide, inner: Point[] = [], radii: number[] = [];
  for (let row = Math.ceil((y0 - cy) / (step * 0.866)); row * step * 0.866 <= y1 - cy; row++) {
    for (let col = Math.ceil((x0 - cx) / step) - 1; col * step <= x1 - cx; col++) {
      const dx = (col + (row & 1 ? 0.5 : 0)) * step, dy = row * step * 0.866;
      let deep = within(cx + dx, cy + dy);
      for (let k = 0; deep && k < 8; k++) deep = within(cx + dx + clear * Math.cos((k * Math.PI) / 4), cy + dy + clear * Math.sin((k * Math.PI) / 4));
      if (deep) { inner.push([cx + dx, cy + dy]); radii.push(look.mass * wide * (1 - body.lean[2] * (dx * body.lean[0] + dy * body.lean[1]) / wide)); }
    }
  }
  // The soft darker band low in the body (the picture's): a few wide masses there make the body thick, and a thick body shows none of `thinBright`.
  for (const p of body.band?.at ?? []) { inner.push([cx + p[0] * wide, cy + p[1] * wide]); radii.push(body.band!.radius * wide); }
  const dress = rimDress(scale, look.mass * wide, look, inner);
  return { ...dress, milk: { ...dress.milk!, thinBright: body.thinBright, sunEven: body.sunEven, lobes: inner.map((p, k) => [p[0], p[1], 0, radii[k]] as const) } };
}
export function pearlDress(scale: Scale, acrossM: number, look: PearlLook = PEARL, at?: readonly Point[]): GlassDressOptions {
  return { ...clearDress(scale), blur: look.blur, rim: look.rim, rimThin: look.rimThin, milk: milky(acrossM * look.massTimes, look, at) };
}
function amberDress(scale: Scale, acrossM: number, across: readonly [number, number, number]): GlassDressOptions {
  return { ...clearDress(scale), absorbPerM: [across[0] / acrossM, across[1] / acrossM, across[2] / acrossM] };
}

/** A body that holds lights of its own (a gleam, a sliding light, a swelling core): the glass's `inner` lights, given anew for each draw. `own`: the light's own colour, where the kit says the body glows (the bolt). */
const lit = (piece: Piece, lights: NonNullable<Piece['lights']>, own?: readonly [number, number, number]): Piece => ({ ...piece, dress: { ...piece.dress, inner: own ? { own } : {} }, lights });
type Glint = { amount: number; radius: number; half?: number };
/** One light inside a body: its middle (shares of the span, in the body's own space), how much of it is there, and the way a band lies. Never under 1.5 CSS px wide. */
const glint = (spanM: number, px: number, look: Glint, x: number, y: number, size: number, way?: Point): GlassInnerLight => ({
  at: [x * spanM, y * spanM, 0], radiusM: Math.max(look.radius, FINEST_PX / 2 / px) * spanM, amount: look.amount * size,
  ...(way && look.half ? { along: [way[0] * look.half * spanM, way[1] * look.half * spanM, 0] as const } : {}),
});
/** A light that crosses a path `passes` times a loop: where it is, how much of it is there, and the way the path runs there. */
const crossingOn = (path: readonly Point[], loop: number, passes: number, lag = 0): { at: Point; size: number; way: Point } => {
  const c = crossing(loop, passes, lag), p = pointOn(path, c.along), a = pointOn(path, Math.max(0, c.along - 0.02)), b = pointOn(path, Math.min(1, c.along + 0.02)), far = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return { at: p, size: c.size, way: [(b[0] - a[0]) / far, (b[1] - a[1]) / far] };
};
/** The cloud's sliding light (MOTION 4.4): a soft light inside the cloud that crosses it once a loop. */
const cloudLight = (spanM: number, px: number) => (moment: Moment): GlassInnerLight[] => {
  const c = crossingOn([[-NIGHT_CLOUD.slide, 0], [NIGHT_CLOUD.slide, 0]], moment.loop, NIGHT_CLOUD.passes);
  return c.size > 0 ? [glint(spanM, px, GLEAM.cloud, c.at[0], c.at[1], c.size, c.way)] : [];
};

/** The list-size cloud's own pale glass (D164 item 1; the lead's eye, D238 and Dec 5, 2026, 1:19 PM MT: it reads as lobes with a darker base): the family's cloud body with three soft masses, placed by the body's own width. */
export function listCloudDress(mesh: FamilyMesh, scale: Scale): GlassDressOptions {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < mesh.positions.length; i += 3) { x0 = Math.min(x0, mesh.positions[i]); x1 = Math.max(x1, mesh.positions[i]); y0 = Math.min(y0, mesh.positions[i + 1]); y1 = Math.max(y1, mesh.positions[i + 1]); }
  const wide = x1 - x0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return pearlDress(scale, wide, LIST_CLOUD, LIST_CLOUD.at.map((p): Point => [cx + p[0] * wide, cy + p[1] * wide]));
}
/** The frosted glass of thin pieces that move inside one draw (drops, bars): one even mass as wide as the icon, as dense as the mass each piece `acrossM` wide would carry alone, so a piece is the same wherever it stands. */
const frostWide = (scale: Scale, spanM: number, acrossM: number): GlassDressOptions => ({ ...clearDress(scale), milk: milky(spanM * FROST.massTimes, { ...FROST, depthAcross: (FROST.depthAcross * spanM) / acrossM }) });

/** The family's four codes at this size: its own pieces and dresses, placed as its row places them, with the one small motion (MOTION 4.5). All the drops of a rain icon are one mesh and one draw (the family's one-mesh form: a piece a lane). */
function familyPieces(code: BuiltCode, spanM: number, scale: Scale, px: number, where: Where): Piece[] {
  const places = PLACES[code] as Readonly<Record<string, readonly [number, number, number]>>;
  const pieces = iconPieces(code, spanM, scale, 'one');
  const cloud = pieces.find((piece) => piece.name === 'cloud')?.mesh as (FamilyMesh & { heightM: number }) | undefined;
  // At the small scale a drop is the family's plain tear, fat enough to read at 30 px (the picture's three drops under the 8 PM cloud).
  const tear = scale === 'small', pale = tear && where === 'box';
  return pieces.map((piece): Piece => {
    if (piece.place === 'drop') return {
      key: 'drops', mesh: () => (tear ? pieced(DROPS.lanes.map(() => dropMesh(spanM * TEAR.height, 'small'))) : piece.mesh), dress: tear ? frostWide(scale, spanM, (spanM * TEAR.height) / 2) : dressOf(piece, scale), pose: still(),
      // Drops fall and fade: no bead, no ring, no plate (MOTION 4.1, 4.2). At the small scale a drop falls and fades with no hanging bead (MOTION 4.4), by this folder's own formula; at the ring's larger size it is the family's.
      lanes: (moment) => DROPS.lanes.map((lane, n) => {
        const state = tear ? tearAt(n, moment.loop) : dropAt(n, moment.loop), size = state.size * fadeAtFoot(state.fall);
        if (size <= 0 || !cloud) return null;
        const under = places.cloud[1] - cloud.heightM / spanM / 2;
        const h = tear ? TEAR.height : DROPS.heightShare * lane.reach, foot = tear ? under - TEAR.gap : under + DROPS.intoCloudShare;
        return { x: lane.x, y: foot - (h * size) / 2 - FALL_SHARE * state.fall, z: places.cloud[2], turn: 0, size };
      }),
    };
    const p = places[piece.place];
    const one: Piece = { key: piece.name, mesh: () => piece.mesh, dress: pale && piece.name === 'cloud' ? listCloudDress(piece.mesh, scale) : dressOf(piece, scale), pose: (moment) => ({ x: p[0], y: p[1], z: p[2], turn: piece.place === 'sun' ? raysTurn(moment.loop) : 0, size: 1 }) };
    // The cloud's sliding light (I03) and the bolt's swelling glow (I17; the kit says the bolt glows, so the light is its own colour): lights inside the bodies.
    if (code === 'I03' && piece.name === 'cloud') return lit(one, cloudLight(spanM, px));
    if (code === 'I17' && piece.name === 'bolt') return lit(one, (moment) => [glint(spanM, px, GLEAM.bolt, 0, 0, boltGlow(moment.loop))], GLEAM.bolt.own);
    return one;
  });
}

/** Where a small thing is drawn: in an icon box of the interface, or on the hour ring (whose moons are pearl and whose stars are long sparkles, as iPad 01 and iPhone 01 show them). */
export type Where = 'box' | 'ring' | 'title';

/** The pieces of one small thing, by its code or its glyph's name; null where this piece draws none. `px`: its span in CSS px. */
export function piecesOf(code: string, spanM: number, scale: Scale, px: number, where: Where = 'box'): Piece[] | null {
  // The glyphs' own bodies are clear glass with the lit rim (piece 2: the pale body made them flat shapes).
  const pale: GlassDressOptions = { ...clearDress(scale, spanM), edgeCoverPx: THIN_EDGE_PX };
  if ((BUILT_CODES as readonly string[]).includes(code)) return familyPieces(code as BuiltCode, spanM, scale, px, where);
  const shape = where === 'title' ? MOON_SHAPES.title : where === 'box' ? MOON_SHAPES.box : scale === 'medium' ? MOON_SHAPES.ringMedium : MOON_SHAPES.ringSmall;
  const moon = (share: number, x: number, y: number, z: number): Piece => {
    // One form for every moon (D215 item 2): a clear crescent with a pale rim all round: a row of small masses just inside the outer outline and one just inside the inner.
    const look = where === 'title' ? RIM_LIGHT.title : where === 'ring' && scale === 'medium' ? RIM_LIGHT.pearl : RIM_LIGHT.moon, middle = crescentMiddle(shape), at: Point[] = [];
    for (const [count, side] of [[look.outer, 1], [look.inner, -1]] as const) for (let k = 0; k < count; k++) {
      const u = (k + 0.5) / count, p = pointOn(middle, u), far = (MOON.arc + side * look.inset * crescentHalf(u, shape)) / MOON.arc;
      at.push([p[0] * far * spanM * share, p[1] * far * spanM * share]);
    }
    return { key: `moon${share}`, mesh: () => crescentMesh(spanM * share, shape), dress: rimDress(scale, look.mass * shape.thick * spanM * share, look, at), pose: still(x, y, z) };
  };
  if (code === 'I06' || code === 'clear-night') {
    // iPad 01's ring moon has no gleam (D164, item 2).
    if (where === 'ring' && scale === 'medium') return [moon(shape.size, ...MOON.at)];
    // The gleam (MOTION 4.4; the lead's D206): a soft band of light inside the crescent that slides along its outer rim line once a loop, no round dot.
    const middle = crescentMiddle(shape);
    return [lit(moon(shape.size, ...MOON.at), (moment) => {
      const c = crossingOn(middle, moment.loop, MOON.passes), far = (MOON.arc + GLEAM.moon.rim * crescentHalf(crossing(moment.loop, MOON.passes).along, shape)) / MOON.arc;
      return c.size > 0 ? [glint(spanM * shape.size, px, GLEAM.moon, c.at[0] * far, c.at[1] * far, c.size, c.way)] : [];
    })];
  }
  if (code === 'I07') {
    // The stars are one still body of glass, all of a size; the light at each one's heart rises and falls in its turn (MOTION 4.4 `stars`: the core rises and falls).
    const shape = where === 'ring' ? STARS.ring : STARS.list, spots = where === 'ring' ? STARS.ringAt : STARS.at, look = where === 'ring' ? RING.sparkle : PEARL;
    const body = (): FamilyMesh => merge(spots.map((at) => { const one = starMesh(spanM, shape); for (let i = 0; i < one.positions.length; i += 3) { one.positions[i] += at[0] * spanM; one.positions[i + 1] += at[1] * spanM; } return one; }));
    return [lit({ key: 'star', mesh: body, dress: { ...pearlDress(scale, spanM * shape.waist * 2, look, spots.map((at): Point => [at[0] * spanM, at[1] * spanM])), edgeCoverPx: STARS.edgePx }, pose: still() },
      (moment) => spots.map((at, index) => glint(spanM, px, GLEAM.star, at[0], at[1], starSwell(index, moment.loop))))];
  }
  if (code === 'I09') {
    const cloudPiece = iconPieces('I03', spanM * NIGHT_CLOUD.cloudSpan, scale).find((piece) => piece.name === 'cloud')!;
    return [
      moon(MOON.behindShare, ...NIGHT_CLOUD.moonAt),
      lit({ key: 'cloud', mesh: () => cloudPiece.mesh, dress: scale === 'small' && where === 'box' ? listCloudDress(cloudPiece.mesh, scale) : dressOf(cloudPiece, scale), pose: still(...NIGHT_CLOUD.cloudAt) }, cloudLight(spanM, px)),
    ];
  }
  if (code === 'I27') {
    // Fog (Free fog): the cloud over three frosted bars; each bar slides opposite to its neighbour, once a loop (MOTION 4.4 `bars`).
    const cloudPiece = iconPieces('I03', spanM * FOG.cloudSpan, scale).find((piece) => piece.name === 'cloud')!;
    return [
      { key: 'cloud', mesh: () => cloudPiece.mesh, dress: scale === 'small' && where === 'box' ? listCloudDress(cloudPiece.mesh, scale) : dressOf(cloudPiece, scale), pose: still(...FOG.cloudAt) },
      // The three bars are one mesh and one draw: a piece a bar, each at its own place.
      { key: 'bars', mesh: () => pieced(FOG.bars.map((bar) => fogBarMesh(spanM, bar.half))), dress: frostWide(scale, spanM, spanM * FOG.tube * 2), pose: still(), lanes: (moment) => FOG.bars.map((bar, index) => ({ x: bar.x + barSlide(index, moment.loop), y: bar.y, z: 0, turn: 0, size: 1 })) },
    ];
  }
  if (code === 'wind' || code === 'I25') {
    // The light that runs along each ribbon (MOTION 4.4 `ribbons`): a short band inside the glass, a ribbon a light.
    const paths = WIND.ribbons.map((_, index) => ribbonPath(index));
    return [lit({ key: 'ribbons', mesh: () => windMesh(spanM), dress: pale, pose: still() }, (moment) => paths.map((path, index) => {
      const c = crossingOn(path, moment.loop, ribbonPasses(moment.windMph), index * WIND.lag);
      return glint(spanM, px, GLEAM.wind, c.at[0], c.at[1], c.size, c.way);
    }))];
  }
  if (code === 'drop') {
    return [lit({ key: 'drop', mesh: () => dropBodyMesh(spanM), dress: pearlDress(scale, spanM * DROP.widest, DROP_LIGHT, [[DROP_LIGHT.at[0] * spanM, DROP_LIGHT.at[1] * spanM]]), pose: still() }, (moment) => {
      const c = crossingOn([DROP.from, DROP.to], moment.loop, DROP.passes);
      return c.size > 0 ? [glint(spanM, px, GLEAM.drop, c.at[0], c.at[1], c.size, c.way)] : [];
    })];
  }
  if (code === 'gauge') {
    return [
      { key: 'gauge', mesh: () => gaugeMesh(spanM), dress: pale, pose: still() },
      { key: 'needle', mesh: () => needleMesh(spanM), dress: amberDress(scale, 2 * spanM * GAUGE.needleFoot, GAUGE.amberAcross), pose: (moment) => ({ x: GAUGE.hub[0], y: GAUGE.hub[1], z: GAUGE.hubR, turn: (GAUGE.restDeg + needleDeg(moment.loop, moment.px)) * RAD, size: 1 }) },
    ];
  }
  if (code === 'sunset') {
    // The half sun wears the family sun's own glass: its amber body and inner light, told for a ball of the dome's radius.
    const domeM = spanM * SUNSET.dome, sun = iconPieces('I01', domeM / (SUN.aloneShare * SUN.ballShare), scale)[0], worn = dressOf(sun, scale);
    const amber = worn.absorbPerM ? { absorbPerM: [worn.absorbPerM[0] * SUNSET.absorbTimes[0], worn.absorbPerM[1] * SUNSET.absorbTimes[1], worn.absorbPerM[2] * SUNSET.absorbTimes[2]] as const } : {};
    const glow: GlassDressOptions = worn.fire ? { ...worn, ...amber, fire: { ...worn.fire, low: SUNSET.lightLow, rgb: [worn.fire.rgb[0] * SUNSET.lightTimes[0], worn.fire.rgb[1] * SUNSET.lightTimes[1], worn.fire.rgb[2] * SUNSET.lightTimes[2]] } } : worn;
    return [
      // The frame and the arrow are one mesh and one draw (the same pale glass): the frame still, the arrow sinking.
      { key: 'frame', mesh: () => pieced([sunsetFrameMesh(spanM), arrowMesh(spanM)]), dress: pale, pose: still(), lanes: (moment) => [{ x: 0, y: 0, z: 0, turn: 0, size: 1 }, { x: SUNSET.arrowAt[0], y: SUNSET.arrowAt[1] + arrowSink(moment.loop, moment.px), z: 0, turn: 0, size: 1 }] },
      { key: 'dome', mesh: () => domeMesh(domeM), dress: glow, pose: still(0, SUNSET.baseY, 0) },
    ];
  }
  return null;
}

/** Where an icon box's middle lies in stage space and how wide its span is there, metres: on the line of sight through the box's middle, `BOX_DISTANCE_M` in front of the camera. */
export function boxInView(frame: WorldFrame, rect: { x: number; y: number; width: number; height: number }, code = ''): { view: [number, number, number]; spanM: number; px: number } {
  const c = frame.camera, d = BOX_DISTANCE_M, px = Math.min(rect.width, rect.height) * (/^I\d\d$/.test(code) ? BOX_FILL.icon : BOX_FILL.glyph);
  const horizonY = c.horizonY ?? frame.format.height / 2;
  return { view: [((rect.x + rect.width / 2 - c.axisX) * d) / c.focalPx, ((horizonY - rect.y - rect.height / 2) * d) / c.focalPx, -d], spanM: (px * d) / c.focalPx, px };
}

interface Readout { id: string; code: string; drawn: boolean; scale: Scale | null; px: number; triangles: number; draws: number }

/** A dress for a mirrored mesh: its body's masses change sides with it. */
/** The mirrored glyph is the Moon page's title glyph: its masses change sides with it. Its own fuller shape and silver white light are `MOON_SHAPES.title` and `RIM_LIGHT.title`. */
const mirrorDress = (dress: GlassDressOptions): GlassDressOptions => (dress.milk ? { ...dress, milk: { ...dress.milk, lobes: dress.milk.lobes.map((lobe) => [-lobe[0], lobe[1], lobe[2], lobe[3]] as const) } } : dress);

function workshop(context: PartContext) {
  const kept = new Map<string, { dress: GlassDress; triangles: number; drawn: number }>();
  const recipes = new Map<string, Piece[] | null>();
  const model = new Matrix4(), local = new Matrix4(), turn = new Matrix4(), lanes = new Map<number, Matrix4[]>();
  let frameNo = 0;
  return {
    next() {
      frameNo += 1;
      if (kept.size <= KEPT_DRESSES) return;
      for (const [key, one] of kept) if (one.drawn < frameNo - 1) { one.dress.dispose(); kept.delete(key); }
      recipes.clear();
    },
    /** Draws one small thing whose middle and facing are `base`. */
    draw(pass: PartPass, base: Matrix4, id: string, code: string, boxM: number, px: number, where: Where = 'box', mirrored = false): Readout {
      const spanM = mirrored ? boxM * TITLE_GLYPH.share : boxM;
      const scale: Scale = px <= SMALL_PX ? 'small' : 'medium';
      const sized = `${code}|${scale}|${where}|${mirrored ? 'm' : ''}|${Math.round(spanM * MICRO)}`, side = mirrored ? -1 : 1;
      if (!recipes.has(sized)) recipes.set(sized, piecesOf(code, spanM, scale, px, mirrored && (code === 'clear-night' || code === 'I06') ? 'title' : where));
      const pieces = recipes.get(sized);
      if (!pieces) return { id, code, drawn: false, scale: null, px, triangles: 0, draws: 0 };
      const moment: Moment = { loop: loopOf(pass.frame.motionBars, startOf(context.seed, id)), px, windMph: pass.frame.air.windMph };
      let triangles = 0, draws = 0;
      for (const piece of pieces) {
        const key = `${sized}|${piece.key}`;
        let one = kept.get(key);
        if (!one) { const mesh = mirrored ? mirrorMesh(piece.mesh()) : piece.mesh(); one = { dress: dressGlass(context.renderer, mesh, mirrored ? mirrorDress(piece.dress) : piece.dress), triangles: triangleCount(mesh), drawn: frameNo }; kept.set(key, one); }
        one.drawn = frameNo;
        const shift = mirrored ? TITLE_GLYPH.left * boxM : 0;
        const stand = (into: Matrix4, pose: Pose): Matrix4 => into.makeTranslation(side * pose.x * spanM - shift, pose.y * spanM, pose.z * spanM).multiply(turn.makeRotationZ(side * pose.turn)).multiply(turn.makeScale(pose.size, pose.size, pose.size));
        // The body's own lights for this draw, in its own space (a mirrored body's change sides with it).
        if (piece.lights) { const lights = piece.lights(moment); one.dress.inner(mirrored ? lights.map((light) => ({ ...light, at: [-light.at[0], light.at[1], light.at[2]] as const, ...(light.along ? { along: [-light.along[0], light.along[1], light.along[2]] as const } : {}) })) : lights); }
        if (piece.lanes) {
          // A mesh of pieces: one draw, a place a piece; a piece that is not out is hidden by a scale of 0.
          const poses = piece.lanes(moment);
          let places = lanes.get(poses.length), out = 0;
          if (!places) { places = poses.map(() => new Matrix4()); lanes.set(poses.length, places); }
          poses.forEach((pose, n) => { if (pose && pose.size > 0) { stand(places![n], pose); out += 1; } else places![n].makeScale(0, 0, 0); });
          if (out === 0) continue;
          triangles += one.triangles;
          if (one.dress.draw(pass, base, places)) draws += 1;
          continue;
        }
        const pose = piece.pose(moment);
        if (!pose) continue;
        model.multiplyMatrices(base, stand(local, pose));
        triangles += one.triangles;
        if (one.dress.draw(pass, model)) draws += 1;
      }
      return { id, code, drawn: true, scale, px, triangles, draws };
    },
    plain(pass: PartPass, key: string, make: () => FamilyMesh, dress: GlassDressOptions, at: Matrix4): void {
      let one = kept.get(key);
      if (!one) { const mesh = make(); one = { dress: dressGlass(context.renderer, mesh, dress), triangles: triangleCount(mesh), drawn: frameNo }; kept.set(key, one); }
      one.drawn = frameNo;
      one.dress.draw(pass, at);
    },
    dispose() { for (const one of kept.values()) one.dress.dispose(); kept.clear(); recipes.clear(); },
  };
}

/** The icon boxes the frame gives; in the lab view of capture (`diag=small-lab`), with none of them given, the ten of Desktop Now at their measured places. */
export function boxesOf(frame: WorldFrame): { id: string; code: string; rect: { x: number; y: number; width: number; height: number }; phase: number; mirrored: boolean }[] {
  const given = frame.icons.filter((icon) => (DRAWN_CODES as readonly string[]).includes(icon.code) && icon.phase > 0);
  if (frame.format.diagnostic !== LAB_VIEW || given.length > 0) return given.map((icon) => ({ id: icon.id, code: icon.code, rect: icon.rect, phase: icon.phase, mirrored: icon.state === MIRRORED }));
  return LAB_BOXES.map((box) => ({ id: box.id, code: box.code, rect: { x: box.x, y: box.y, width: box.size, height: box.size }, phase: 1, mirrored: false }));
}

/** The interface's icon boxes: over the scene, facing the camera, with no image in the water. */
// A measuring page may ask for a drawer's readout of the frame just drawn (the world's own info() does not carry a part's info() yet): it names a function `smallReadout` on the page and is told. Nothing drawn reads it; without that function nothing happens.
const tell = (part: string, rows: readonly Readout[]) => (globalThis as { smallReadout?: (part: string, rows: readonly Readout[]) => void }).smallReadout?.(part, rows);

export function createIconBoxDrawer(context: PartContext): PartDrawer {
  const shop = workshop(context), base = new Matrix4(), put = new Matrix4(), at = new Vector3();
  let last: Readout[] = [], undrawn: string[] = [];
  return {
    passes: ['glass'],
    draw(pass: PartPass) {
      shop.next();
      const readout: Readout[] = [];
      if (pass.frame.format.diagnostic === OFF_VIEW) { last = []; return; }
      for (const box of boxesOf(pass.frame)) {
        const seen = boxInView(pass.frame, box.rect, box.code);
        at.set(...seen.view).applyMatrix4(pass.camera.matrixWorld);
        base.copy(pass.camera.matrixWorld).setPosition(at);
        if (box.phase < 1) base.multiply(put.makeScale(box.phase, box.phase, box.phase));
        readout.push(shop.draw(pass, base, box.id, box.code, seen.spanM, seen.px, 'box', box.mirrored));
      }
      last = readout; tell(ICON_BOX_PART, readout);
      undrawn = pass.frame.icons.filter((icon) => !(DRAWN_CODES as readonly string[]).includes(icon.code)).map((icon) => icon.code);
    },
    info: () => ({ small: ICON_BOX_PART, icons: last, notDrawn: undrawn }),
    dispose: () => shop.dispose(),
  };
}

/** The NOW mark's dress: a clear ball that holds the glass's own inner light (`RING.mark`), `glow` its light at this instant. */
export function markDress(radiusM: number, glow: number): GlassDressOptions {
  const m = RING.mark;
  return { ...clearDress('small'), blur: m.blur, rim: m.rim, rimThin: m.rimThin, fire: { rgb: [glow, glow, glow], radiusM, bodyShare: m.bodyShare, skinShare: m.skinShare, skinTimes: 1, low: 0, reach: m.reach, root: 0, rootReach: 1, climb: 0, glint: 0, glintPower: 1, dome: 0, ballRim: m.rim, ballRimThin: m.rimThin, coreReach: m.coreReach, coreLeast: m.coreLeast, mirror: m.mirror } };
}

/**
 * Enters this drawer's lights where light() reads the scene's small lights (the pipeline's `near`), beside whatever
 * another drawer wrote there. The places it wrote last are cleared while they still hold what it wrote; then each light
 * takes the first dark place, and a light with no dark place left is left out. `held` is this drawer's own note of its
 * places (place to what it wrote); nothing of it reaches a pixel but through the lights, which are formulas of the frame.
 */
export function enterNear(u: NearUniforms, lights: readonly NearLight[], held: Map<number, string>): void {
  const at = u.uGlowAt.value, col = u.uGlowCol.value, places = Math.floor(at.length / 4);
  const sign = (i: number) => [at[i * 4], at[i * 4 + 1], at[i * 4 + 2], at[i * 4 + 3], col[i * 3], col[i * 3 + 1], col[i * 3 + 2]].join(',');
  for (const [i, wrote] of held) if (i < places && sign(i) === wrote) { for (let k = 0; k < 4; k++) at[i * 4 + k] = 0; for (let k = 0; k < 3; k++) col[i * 3 + k] = 0; }
  held.clear();
  for (const light of lights) {
    let i = 0;
    while (i < places && (at[i * 4 + 3] !== 0 || col[i * 3] !== 0 || col[i * 3 + 1] !== 0 || col[i * 3 + 2] !== 0)) i += 1;
    if (i === places) return;
    for (let k = 0; k < 3; k++) { at[i * 4 + k] = light.centreM[k]; col[i * 3 + k] = light.colour[k]; }
    at[i * 4 + 3] = light.radiusM;
    held.set(i, sign(i));
  }
}

const here = (object: WorldObject): boolean => !object.arrival || object.arrival.opacity * object.arrival.glass > 0;

/** The hour ring: its twelve hour sculptures by their codes, its own tube with the ticks (solid glass in the one dress, `full` on iPad and `light` on iPhone, METHOD part 11) and its mark, the point of light labelled NOW (a light of the scene, `RING.mark`). */
export function createHourRingDrawer(context: PartContext): PartDrawer {
  const shop = workshop(context), base = new Matrix4(), held = new Map<number, string>();
  let last: Readout[] = [];
  return {
    passes: GLASS_PASSES,
    draw(pass: PartPass) {
      if (pass.name === GLASS_PASSES[0]) shop.next();
      const frame = pass.frame, readout: Readout[] = [], lights: NearLight[] = [];
      if (frame.format.diagnostic === OFF_VIEW) { last = []; if (pass.shared.near) enterNear(pass.shared.near, [], held); return; }
      const hours = pass.objects.filter((object) => typeof object.values.hour === 'number' && here(object));
      let tubeM = 0;
      if (hours.length > 1) {
        // The ring's own tube and ticks: one rigid body of solid glass through the hours' middles, drawn first so the sculptures stand on it.
        const n = hours.length, cx = hours.reduce((s, o) => s + o.at.position[0], 0) / n, cy = hours.reduce((s, o) => s + o.at.position[1], 0) / n, cz = hours[0].at.position[2];
        const radius = Math.hypot(hours[0].at.position[0] - cx, hours[0].at.position[1] - cy);
        // METHOD part 11: `full glass` on iPad, `light glass` on iPhone; bent by the tube's own radius, under the glass's floor (the world's builder's word, Dec 5, 2026, 7:38 AM MT).
        const grade = frame.format.layout === 'iphone' ? 'light' : 'full';
        tubeM = radius * RING.tubeShare;
        // The ring's lights go into light() before anything of the ring is drawn, so its own tube receives them: the NOW mark and the light that runs round the ticks.
        const swell = markSwell(frame.motionBars);
        for (const mark of pass.objects.filter((object) => object.values.mark === true && here(object))) lights.push({ centreM: [mark.at.position[0], mark.at.position[1], mark.at.position[2]], radiusM: tubeM * RING.markTubes, colour: [RING.mark.near * swell, RING.mark.near * swell, RING.mark.near * swell] });
        const turn = runnerTurn(frame.motionBars) * 2 * Math.PI;
        lights.push({ centreM: [cx + Math.sin(turn) * radius * RING.runner.at, cy + Math.cos(turn) * radius * RING.runner.at, cz], radiusM: tubeM * RING.runner.radius, colour: [RING.runner.near, RING.runner.near, RING.runner.near] });
        if (pass.shared.near) enterNear(pass.shared.near, lights, held);
        shop.plain(pass, `ring|${grade}|${Math.round(radius * MICRO)}`, () => merge([ringMesh(radius, tubeM, RING.steps, RING.sides), ringTicksMesh(radius, RING.ticks)]), { ...clearDress('medium'), ...RING.tube, grade, floorM: Math.min(SMALL_GLASS.floorM, radius * RING.ticks.tube), milk: milky(radius * RING.tubeBody.massTimes, RING.tubeBody) }, base.makeTranslation(cx, cy, cz));
      }
      for (const hour of hours) {
        const [x, y, z] = hour.at.position, spanM = hour.box[0] * hour.at.scale[0];
        const dx = frame.camera.position[0] - x, dy = frame.camera.position[1] - y, dz = frame.camera.position[2] - z, far = Math.hypot(dx, dz), all = Math.hypot(dx, dy, dz) || 1, front = (tubeM * RING.frontTubes) / all;
        base.makeTranslation(x + dx * front, y + dy * front, z + dz * front);
        readout.push(shop.draw(pass, base, hour.id, typeof hour.values.code === 'string' ? hour.values.code : '', spanM, (spanM * frame.camera.focalPx) / far, 'ring'));
      }
      for (const mark of pass.objects.filter((object) => object.values.mark === true && here(object))) {
        const r = tubeM > 0 ? tubeM * RING.markTubes : (mark.box[0] * mark.at.scale[0] * RING.markShare) / 2;
        const [x, y, z] = mark.at.position, dx = frame.camera.position[0] - x, dy = frame.camera.position[1] - y, dz = frame.camera.position[2] - z, front = (tubeM * RING.frontTubes) / (Math.hypot(dx, dy, dz) || 1);
        // Its light swells on beat 1 of every bar (MOTION 7.1); the dress takes its light when it is made, so the swell is drawn in `levels` steps, each its own dress.
        const level = Math.round(((markSwell(frame.motionBars) - 1) / RING.mark.swell) * RING.mark.levels);
        shop.plain(pass, `mark|${Math.round(r * MICRO)}|${level}`, () => ball(r, 16, 8), markDress(r, RING.mark.glow * (1 + (RING.mark.swell * level) / RING.mark.levels)), base.makeTranslation(x + dx * front, y + dy * front, z + dz * front));
      }
      if (pass.name === 'glass') { last = readout; tell(RING_PART_NAME, readout); }
    },
    info: () => ({ small: RING_PART_NAME, hours: last, notDrawn: last.filter((one) => !one.drawn).map((one) => one.code) }),
    dispose: () => shop.dispose(),
  };
}

/** Gives the registry this folder's drawers. */
export function registerSmallParts(register: (name: string, factory: PartFactory) => void): void {
  register(ICON_BOX_PART, createIconBoxDrawer);
  register(RING_PART_NAME, createHourRingDrawer);
}
