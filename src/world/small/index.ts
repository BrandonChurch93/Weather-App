// The small things as real glass: the icon boxes of the interface (`WorldFrame.icons`: the hours list's icons and the
// readings' glyphs, drawn by the canvas at the place the interface gives) and the hour sculptures of the hour ring
// (part `hour-ring`, staged objects that carry `values.code`). The sun, the cloud, the bolt and the drops are the
// family's meshes (src/world/family/); the moon, the stars and the glyphs' shapes are made here (geometry.ts). Every
// piece is dressed in the one glass (src/world/glass/dress.ts), `light` at 48 CSS px and under (ruling D77), and moves
// by a formula of the frame's motion time from its own seeded start (motion.ts). Nothing is kept between frames but meshes.
import { Camera, Matrix4, Vector3, type DataTexture, type Vector4 } from 'three';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { dressGlass, glassOfFrame, GLASS_OVER_PASS, GLASS_PASSES, type GlassDress, type GlassDressOptions, type GlassInnerLight } from '../glass/dress';
import type { PartContext, PartDrawer, PartFactory, PartPass, PassName } from '../index';
import type { Layout } from '../../core/config';
import type { NearLight, NearUniforms } from '../light/bodies';
import { dressOf, iconPieces, moonShare } from '../family';
import { dropMesh, merge, pieced, ringMesh, triangleCount, type FamilyMesh, type Scale } from '../family/geometry';
import { dropAt, raysTurn } from '../family/motion';
import { MOTION } from '../shared/motion';
import { LAB_FIELD, fieldOf, fieldTexture, labFieldQuad, type FieldQuad } from './field';
import { BUILT_CODES, DROPS, MOON as BALL_MOON, PLACES, SMALL_GLASS, SUN, type BuiltCode } from '../family/settings';
import { besideOf, markBeside } from './beside';
import { byNight, markLevel, ownLightLevel, ownShareOf } from './ownlight';
import { clearDress, crescentBody, milky, mirrorDress, moonShape, type PearlLook } from './moon';
import { against, joinMeshes, lightIn } from './join';
import { createNightDrawer, NIGHT_PARTS } from './night';
import { createIceDrawer } from './ice';
import { createTubeBubblesDrawer, tubeOf } from './tube';
import { createWindBubblesDrawer, figureOf } from './windbubbles';
import { doorPass, FILL, holderMesh, programName, type Wear } from './door';
import { compassNeedleMesh, eyeMesh, glyphBoltMesh, hailBallMesh, handMesh, layerMesh, leafMesh, leafPlateMesh, liquidBallMesh, liquidColumnMesh, thermoPlateMesh, thermoRimMesh, type Thermo, markMesh, rimMesh, shieldMesh, signMesh, snowMesh, star5Mesh, starPlateMesh, plateOf, boltPlateMesh, shieldPlateMesh, gaugePlateMesh, layerPlateMesh, eyePlateMesh, canopyPlateMesh, lensPlateMesh, thermometerMesh, umbrellaMesh } from './glyphs';
import { WHOLE, arrivalDress, gradeKey, gradeOf, isWhole, sharesOf, type Grade } from './arrival';
import { arcTubeMesh, arrowMesh, ball, moonBarMesh, pinMesh, pinOutline, searchMesh, bandRingMesh, edgeRingMesh, fogBarMesh, dropBodyMesh, crescentArc, crescentHalf, crescentMesh, crescentMiddle, domeMesh, plateMesh, tearMesh, tube, taperTube, gaugeMesh, mirrorMesh, needleMesh, pointOn, ribbonPath, ringTicksMesh, ringGlintsMesh, starMesh, sunsetFrameMesh, windMesh, type Point, mistMesh } from './geometry';
import { tonightGlint, tonightCuedGlint, tonightHover, swingDeg, turnOf, waveOf, arrowSink, bandAcross, barSlide, boltGlow, crossing, fadeAtFoot, floored, lanePeriods, loopOf, markSwell, onceALoop, needleDeg, ribbonPasses, runnerTurn, starSwell, startOf, tearAt } from './motion';
import { WIND_BUBBLES, TUBE_BUBBLES, TONIGHT_CUE, TONIGHT_NOW, BOX_FADE, RING_ARC, RING_FORM, RING_SMOOTH, RING_MARK, RING_SUN_RAYS, MOON_LINE, NIGHT_HOUR, RING_NIGHT, LIST_NIGHT, RIM_LIGHT, STORM_BOLT, ARRIVAL, BOX_DISTANCE_M, CLOUDY, FLAKE, UNDER, NIGHT_LINE, RING_PASSES, EDGE_RING_PX, ICE, OWN_LIGHT, FOG, BOX_FILL, DRAWN_CODES, DROP, FALL_SHARE, FINEST_PX, KEPT_PX_STEP, GLEAM, DROP_LIGHT, FROST, GAUGE, GLYPH, HELD_GLYPH_PLACES, GLYPH_LAB, GLYPH_LAB_VIEW, GLYPH_NAMES, MOONRISE, ONE_DRAW, PIN, SEARCH, ICON_BOX_PART, ICON_CODE, LAB_BOXES, LAB_VIEW, COLD, ICICLES, BLIZZARD, WIND_CLOUD, HAZE, DUST, SMOKE, HURRICANE, TROPICAL, BALL_MOONS, BOW, SHOWER_MOON, HOT, SUN_BEHIND, AURORA, TORNADO, ON_SIGHT, LIST_CLOUD, CLEAR_CLOUD, MIRRORED, OFF_VIEW, DOOR, MOON, MOON_SHAPES, RING_SHARE, RING_JOIN, RING_LOW, RING_STAR_SMALL, RING_STAR_SMALL_LOOK, RING_SUN, type RingSunLook, NIGHT_CLOUD, PEARL, RING, REDUCED, RING_PART_NAME, TONIGHT_HOURS_PART, TONIGHT_HOURS_SHARE, TONIGHT_GLINT, SMALL_PX, STARS, SUNSET, THIN_EDGE_PX, TEAR, TITLE_GLYPH, WIND } from './settings';

const RAD = Math.PI / 180, MICRO = 1e6;
const KEPT_DRESSES = 96;
/** The width in px a kept thing is made with (settings: KEPT_PX_STEP). */
export const heldPx = (px: number): number => Math.round(px / KEPT_PX_STEP) * KEPT_PX_STEP;
/** A dress in a move is made with its width in px (./arrival.ts), so that width stands in its key; at rest the dress does not read it and the key is the one it always had. */
const movePx = (grade: Grade, px: number): string => (isWhole(grade) ? '' : `|p${px}`);

/** Where a piece stands in its icon: shares of the span from the icon's middle, a turn about the line of sight (radians) and its size against rest. */
export interface Pose { x: number; y: number; z: number; turn: number; size: number }
/** What a piece's place is a formula of. */
/** `reduced`: the frame's reduced-motion word (M10); absent is false. */
export interface Moment { loop: number; /** Where the lanes' cycles stand (settings: TEAR.still): `loop`, turned about the icon's own place at the fixed still; unset: `loop`. */ lane?: number; px: number; windMph: number | null; reduced?: boolean; /** The events at half rate (settings: TONIGHT_NOW; MOTION 7.3: an hour of Tonight that is not the hour now): the falling things' lane period doubles, the bolt's glow swells half as often. */ half?: boolean; /** The share of a fitted own light shown at this hour (./ownlight.ts); unset: all of it. */ ownShare?: number; /** The sun's height at this hour, degrees, as the frame's light tells it (the family's `moonShare` reads it for I39's pearl); unset: not told. */ sunDeg?: unknown }
/**
 * One draw of an icon. `lights`: the lights the body holds for this instant (the glass's `inner` lights), in the body's
 * own space, metres. `lanes`: for a mesh that names pieces (drops, bars): where each piece stands, by its number, in the
 * icon's own space; a piece that is not out is null. With `lanes` the body itself stands at the icon's middle.
 */
export interface Piece { key: string; mesh: () => FamilyMesh; dress: GlassDressOptions; pose: (moment: Moment) => Pose | null; lights?: (moment: Moment) => GlassInnerLight[]; /** Turned to the eye about the upright, on the sight line (settings: ON_SIGHT); a piece alone only. */ faced?: boolean; /** How much of the body stands before what is behind it (the glass's `arrival`'s opacity; the dress must name `arrival`): under 1 the body is mixed over what is drawn before it, so what is behind is seen through it. None: whole. */ seeThrough?: number; lanes?: (moment: Moment) => (Pose | null)[]; /** One of the pieces of ONE draw (./join.ts): the one dress they wear, this piece's share of its pale mass and of its colour, and whether this is the piece the dress was made for (its middle is the joined body's). A thing's pieces are joined all or none. */ join?: Join }
/** `look`: the piece's share of the dress's pale mass and of its colour (the glass's `pieceLook`). */
export interface Join { dress: GlassDressOptions; look: readonly [number, number]; anchor: boolean }

/** How many draws these pieces are: the joined ones are one together (./join.ts), every other piece is one. */
export const drawsOf = (pieces: readonly Piece[]): number => pieces.filter((piece) => !piece.join).length + (pieces.some((piece) => piece.join) ? 1 : 0);
/** Whether this folder draws something for a code: a make of its own, not held out of the app's boxes. */
export const draws = (code: string): boolean => (DRAWN_CODES as readonly string[]).includes(code) && !HELD_GLYPH_PLACES.includes(code);
const still = (x = 0, y = 0, z = 0): Piece['pose'] => () => ({ x, y, z, turn: 0, size: 1 });

export { clearDress, rimDress, crescentMake } from './moon';
export function pearlDress(scale: Scale, acrossM: number, look: PearlLook = PEARL, at?: readonly Point[]): GlassDressOptions {
  return { ...clearDress(scale), blur: look.blur, rim: look.rim, rimThin: look.rimThin, milk: milky(acrossM * look.massTimes, look, at) };
}
function amberDress(scale: Scale, acrossM: number, across: readonly [number, number, number]): GlassDressOptions {
  return { ...clearDress(scale), absorbPerM: [across[0] / acrossM, across[1] / acrossM, across[2] / acrossM] };
}

/** A whole sun's fire held to the hour (./ownlight.ts; the lead's order of Dec 6, 2026, 2:46 AM MT: no body of the ring burns at night): the family's fire, read, times the hour's share. The half sun takes its share where it is made (`piecesOf`). */
export const heldFire = (dress: GlassDressOptions, code: string, share: number): GlassDressOptions =>
  share !== 1 && dress.fire && code !== 'sunset' && code !== 'sunrise' ? { ...dress, fire: { ...dress.fire, rgb: [dress.fire.rgb[0] * share, dress.fire.rgb[1] * share, dress.fire.rgb[2] * share] } } : dress;
/** A body that holds lights of its own (a gleam, a sliding light, a swelling core): the glass's `inner` lights, given anew for each draw. `own`: the light's own colour, where the kit says the body glows (the bolt). */
const lit = (piece: Piece, lights: NonNullable<Piece['lights']>, own?: readonly [number, number, number]): Piece => ({ ...piece, dress: { ...piece.dress, inner: own ? { own } : {} }, lights });
type Glint = { amount: number; radius: number; half?: number; /** A still light's own floor, CSS px (settings: STILL_PIN_PX); unset: FINEST_PX. */ fine?: number };
/** One light inside a body: its middle (shares of the span, in the body's own space), how much of it is there, and the way a band lies. Never under 1.5 CSS px wide (Law M9), but a still pin that names its own floor (`fine`; the lead's ruling of Dec 8, 2026, 3:29 PM MT: the law binds what moves). */
const glint = (spanM: number, px: number, look: Glint, x: number, y: number, size: number, way?: Point): GlassInnerLight => ({
  at: [x * spanM, y * spanM, 0], radiusM: Math.max(look.radius, (look.fine ?? FINEST_PX) / 2 / px) * spanM, amount: look.amount * size,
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
  return c.size > 0 ? [glint(spanM, px, { ...GLEAM.cloud, amount: GLEAM.cloud.amount * (1 + (NIGHT_CLOUD.night - 1) * byNight(moment.sunDeg)) }, c.at[0], c.at[1], c.size, c.way)] : []; // by night at its named share (settings: NIGHT_CLOUD.night)
};

/** The list's cloud holds still lights low in its glass (settings: GLEAM.listCloudGlow), lights of the gleam's own path in a colour of their own, held to the hour; `slide`: the cloud's sliding light with them, in the same colour. */
type StillLight = { at: readonly [number, number]; amount: number; radius: number; half?: number; up?: boolean; /** The share of it that stands by night (settings: NIGHT_LINE's ramp); unset: all of it. */ night?: number; /** Its own floor, CSS px (settings: STILL_PIN_PX): a still pin's alone. */ fine?: number };
function listCloudLit(piece: Piece, mesh: FamilyMesh, spanM: number, px: number, slide = false, table: readonly StillLight[] = GLEAM.listCloudGlow.lights): Piece {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < mesh.positions.length; i += 3) { x0 = Math.min(x0, mesh.positions[i]); x1 = Math.max(x1, mesh.positions[i]); y0 = Math.min(y0, mesh.positions[i + 1]); y1 = Math.max(y1, mesh.positions[i + 1]); }
  const wide = (x1 - x0) / spanM, cx = (x0 + x1) / 2 / spanM, cy = (y0 + y1) / 2 / spanM, sliding = cloudLight(spanM, px);
  return lit(piece, (moment) => {
    const share = moment.ownShare ?? 1;
    return [...table.map((light) => glint(spanM, px, { amount: light.amount * (1 + ((light.night ?? 1) - 1) * byNight(moment.sunDeg)), radius: light.radius * wide, ...(light.fine ? { fine: light.fine } : {}), ...(light.half !== undefined ? { half: light.half * wide } : {}) }, cx + light.at[0] * wide, cy + light.at[1] * wide, share, light.up ? [0, 1] : [1, 0])),
      ...(slide ? sliding(moment).map((light) => ({ ...light, amount: light.amount * share })) : [])];
  }, GLEAM.listMoon.own);
}

const lowest = (mesh: FamilyMesh): number => { let y = Infinity; for (let i = 1; i < mesh.positions.length; i += 3) y = Math.min(y, mesh.positions[i]); return y; };
/** The list's cloud as this folder's own plate (settings: LIST_CLOUD.outline): the union of the picture's forms with a rolled rim, as wide as the family's cloud and on its place (its top on the family's top). Its round forms go with it as `lobes`, as the family's cloud carries its balls, for the glass's line. */
const listClouds = new WeakMap<FamilyMesh, FamilyMesh>();
export function listCloudOf(family: FamilyMesh): FamilyMesh {
  const kept = listClouds.get(family);
  if (kept) return kept;
  const o = LIST_CLOUD.outline;
  let x0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < family.positions.length; i += 3) { x0 = Math.min(x0, family.positions[i]); x1 = Math.max(x1, family.positions[i]); y1 = Math.max(y1, family.positions[i + 1]); }
  const wide = x1 - x0, cx = (x0 + x1) / 2, cy = y1 - Math.max(...o.of.map((f) => f[1] + f[3])) * wide;
  const made: FamilyMesh & { lobes?: readonly (readonly [number, number, number, number])[] } = plateMesh(o.of.map((f) => [cx + f[0] * wide, cy + f[1] * wide, (f[2] + o.grow) * wide, (f[3] + o.grow) * wide]), [cx + o.centre[0] * wide, cy + o.centre[1] * wide], o.steps, o.roll * wide, o.thick * wide, o.fit * wide);
  made.lobes = o.of.filter((f) => f[4] > 0).map((f) => [cx + f[0] * wide, cy + f[1] * wide, 0, Math.min(f[2], f[3]) * wide] as const);
  listClouds.set(family, made);
  return made;
}

/** The list-size cloud's own pale glass (D164 item 1; the lead's eye, D238 and Dec 5, 2026, 1:19 PM MT: it reads as lobes with a darker base): the family's cloud body with three soft masses, placed by the body's own width. */
export function listCloudDress(mesh: FamilyMesh, scale: Scale): GlassDressOptions {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < mesh.positions.length; i += 3) { x0 = Math.min(x0, mesh.positions[i]); x1 = Math.max(x1, mesh.positions[i]); y0 = Math.min(y0, mesh.positions[i + 1]); y1 = Math.max(y1, mesh.positions[i + 1]); }
  const wide = x1 - x0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  // The cloud's forms (settings: LIST_CLOUD.forms): the round forms the mesh is made of, read from the mesh (`lobes`); the body's masses stand in them and the glass's tube draws its inner line in from them, a pale line round each form. A mesh that names no forms is one mass as wide as itself.
  const clear = CLEAR_CLOUD.list;
  const forms: ListCloudForms = LIST_CLOUD.forms, balls = (mesh as FamilyMesh & { lobes?: readonly (readonly [number, number, number, number])[] }).lobes ?? [[cx, cy, 0, wide / 2]];
  const masses = balls.map((b) => [b[0] * forms.drawIn, b[1] * forms.drawIn, b[2] * forms.drawIn, Math.max(b[3], wide * forms.least) * forms.soft] as const);
  return {
    ...clearDress(scale), arrival: { plain: true }, blur: LIST_CLOUD.blur, rim: LIST_CLOUD.rim, rimThin: LIST_CLOUD.rimThin, rimTint: LIST_CLOUD.tint, rimFar: LIST_CLOUD.far, absorbPerM: [LIST_CLOUD.absorb[0] / wide, LIST_CLOUD.absorb[1] / wide, LIST_CLOUD.absorb[2] / wide], ...(EDGE_RING_PX.listCloud > 0 ? { edgeRingPx: EDGE_RING_PX.listCloud } : {}),
    milk: { ...milky(Math.max(...masses.map((m) => m[3])), LIST_CLOUD), cover: clear.cover, lobes: masses, ...(forms.rimSoft ? { rimSoft: forms.rimSoft } : {}), ...(forms.billow ? { billow: forms.billow } : {}) },
    // `inShare` 0: the glass does not read it while a width is named. `sunShare` 0 (the lead's rulings of Dec 7, 2026, 4:42, 5:03 and 5:46 PM MT; picked of 0.15 and 0 beside the picture): the inner line takes none of the sun's part, which stood a yellow block on the cloud's left end where the picture's is grey.
    tube: { sunShare: 0, inShare: 0, amount: clear.line, wideShare: clear.soft, bandShare: clear.band, widthM: wide * clear.wide, footShare: forms.foot, sideLean: forms.lean, lobes: { centreTimes: 1 / forms.drawIn, radiusTimes: 1 / forms.soft, joinM: wide * clear.join } },
  };
}
/** The ring's cloud as clear glass (settings: CLEAR_CLOUD; the lead's ruling of Dec 6, 2026, 3:00 PM MT, 2): the family's mesh and the family's dress for it, with this folder's own body over it: a breath of vapour, the outline's line and the line at each fold. */
export function clearCloudDress(family: GlassDressOptions, spanM: number): GlassDressOptions {
  const look = CLEAR_CLOUD.ring;
  return { ...family, reachM: look.reachM, blur: look.blur, rim: look.rim, rimThin: look.rimThin, rimTint: look.tint, rimFar: look.far, absorbPerM: (family.grade === 'light' ? look.absorbLight : look.absorb).map((part) => part / spanM) as unknown as readonly [number, number, number], ...(family.milk ? { milk: { ...family.milk, lobes: family.milk.lobes.map((m) => [m[0], m[1], m[2], m[3] * look.shrink] as const), cover: family.grade === 'light' ? look.coverLight : look.cover, bright: look.bright, fill: family.grade === 'light' ? look.fillLight : look.fill, sun: family.grade === 'light' ? look.sunLight : look.sun, billow: look.billow, shade: look.shade, thinBright: look.thinBright } } : {}), ...(family.tube ? { tube: { ...family.tube, amount: look.line, bandShare: look.band, wideShare: look.soft, ...(family.tube.widthM ? { widthM: family.tube.widthM * look.wide } : {}), ...(family.tube.lobes ? { lobes: { ...family.tube.lobes, radiusTimes: family.tube.lobes.radiusTimes / look.shrink, joinM: family.tube.lobes.joinM * look.join } } : {}) } } : {}) };
}
type ListCloudForms = { drawIn: number; soft: number; least: number; rim: number; rimSoft: number; billow: number; amount: number; wideShare: number; band: number; foot: number; lean: number; join: number };
/** The frosted glass of thin pieces that move inside one draw (drops, bars): one even mass as wide as the icon, as dense as the mass each piece `acrossM` wide would carry alone, so a piece is the same wherever it stands. */
const frostWide = (scale: Scale, spanM: number, acrossM: number, look: Omit<PearlLook, 'blur' | 'rim' | 'rimThin'> = FROST): GlassDressOptions => ({ ...clearDress(scale), milk: milky(spanM * look.massTimes, { ...look, depthAcross: (look.depthAcross * spanM) / acrossM }) });

/** The fog's bars in an icon box (settings: FOG.list): each bar is lit by a row of masses of its own size standing low in it, so a bar is darker above and brighter below as the picture's are; the rows reach as far as the bars slide. */
const fogBarsList = (scale: Scale, spanM: number): GlassDressOptions => {
  const look = FOG.list, at: [number, number][] = [];
  for (const bar of FOG.bars) for (let x = bar.x - bar.half - FOG.slide; x <= bar.x + bar.half + FOG.slide; x += FOG.tube * look.massTimes) at.push([x * spanM, (bar.y - look.low * bar.tube) * spanM]);
  return { ...clearDress(scale), rim: look.rim, rimThin: look.rimThin, milk: milky(spanM * FOG.tube * look.massTimes, { ...FROST, ...look }, at) };
};
/** The ring's whole sun's dress (settings: RING_SUN): the family's, with the amber's depth, the inner light, the seed beads' amount, the ball's own line and the rays' lines by the ring's table, and the body's skin where the table names it. The glass's text for it is the family's own: no option is added or dropped, so no program is. */
function ringSunDress(dress: GlassDressOptions, look: RingSunLook): GlassDressOptions {
  const fire = dress.fire, amber = dress.absorbPerM, beads = dress.bubbles;
  return { ...dress, ...(amber ? { absorbPerM: [amber[0] * look.amber[0], amber[1] * look.amber[1], amber[2] * look.amber[2]] } : {}), rim: look.rim, rimThin: look.rimThin, rimTint: look.tint,
    ...(beads ? { bubbles: { ...beads, gain: beads.gain * look.beads } } : {}),
    ...(fire ? { fire: { ...fire, rgb: [fire.rgb[0] * look.glow, fire.rgb[1] * look.glow, fire.rgb[2] * look.glow], ...(look.skinTimes ? { skinTimes: look.skinTimes } : {}), ...(look.rayLine ? { rayLine: look.rayLine } : {}), ballRim: look.ballRim, ballRimThin: look.ballRimThin } } : {}) };
}
/** The family's four codes at this size: its own pieces and dresses, placed as its row places them, with the one small motion (MOTION 4.5). All the drops of a rain icon are one mesh and one draw (the family's one-mesh form: a piece a lane). */
function familyPieces(code: BuiltCode, spanM: number, scale: Scale, px: number, where: Where, joined = false, slides = code === 'I03', rays = 1): Piece[] {
  const places = PLACES[code] as Readonly<Record<string, readonly [number, number, number]>>;
  // The ring's whole sun (settings: RING_SUN): the family's sun at the picture's size for the ring, in a dress fitted to the ring's picture.
  // Its rays are the twelve of its pictures (approved iPhone 01 and iPad 01: twelve on each of the ring's suns, counted Dec 8, 2026; the lead's ruling of 10:59 PM MT), the family's own count for a kind's sun (`SUN.kindRays`, read), and it turns by the same count so the loop closes.
  const ringSun = where === 'ring' && code === 'I01' ? RING_SUN[scale === 'small' ? 'small' : 'medium'] : null;
  const pieces = iconPieces(code, spanM * (ringSun?.size ?? 1), scale, 'one', joined && RING_LOW.cloudOf.includes(code) ? RING_LOW.cloudDetail : undefined, undefined, ringSun ? { rays: SUN.kindRays, ...(rays !== 1 ? { rayToShare: SUN.rayToShare * rays } : {}) } : undefined);
  const cloud = pieces.find((piece) => piece.name === 'cloud')?.mesh as (FamilyMesh & { heightM: number }) | undefined;
  // At the small scale a drop is the family's plain tear, fat enough to read at 30 px (the picture's three drops under the 8 PM cloud).
  const tear = scale === 'small', pale = tear && where === 'box';
  const made = pieces.map((piece): Piece => {
    if (piece.place === 'drop') {
      // Drops fall and fade: no bead, no ring, no plate (MOTION 4.1, 4.2). At the small scale a drop falls and fades with no hanging bead (MOTION 4.4), by this folder's own formula; at the ring's larger size it is the family's.
      const own = pale || where === 'ring', kind = pale ? TEAR.list : TEAR.ring, frost = pale ? TEAR.frost : TEAR.ring.frost, light = pale ? TEAR.light : TEAR.ring.light;
      const tall = (n: number): number => (pale ? TEAR.list.height * TEAR.list.reach[n] : where === 'ring' ? TEAR.ring.height[tear ? 'small' : 'medium'] * TEAR.ring.reach[n] : tear ? TEAR.height : DROPS.heightShare * DROPS.lanes[n].reach);
      const lanes = (moment: Moment): (Pose | null)[] => DROPS.lanes.map((lane, n) => {
        const slow = moment.reduced === true || moment.half === true, state = tear ? tearAt(n, moment.lane ?? moment.loop, slow, pale ? TEAR.list : TEAR) : dropAt(n, moment.loop * (lanePeriods(slow) / DROPS.cycles)), size = floored(state.size * fadeAtFoot(state.fall), tear ? tall(n) * kind.shape.widest * px : Infinity);
        if (size <= 0 || !cloud) return null;
        const under = places.cloud[1] + (pale ? lowest(listCloudOf(cloud)) / spanM : -cloud.heightM / spanM / 2); // the list's cloud is this folder's own: the drops hang from its own foot
        const h = tall(n), foot = tear ? under - (pale ? TEAR.list.gap : TEAR.gap) : under + DROPS.intoCloudShare;
        return { x: lane.x, y: foot - (h * size) / 2 - FALL_SHARE * state.fall, z: places.cloud[2], turn: where === 'ring' ? TEAR.ring.lean : 0, size };
      });
      // The list's drops and the ring's are this folder's own tears in one clear glass (settings: TEAR.list.shape, TEAR.frost), each at its own size; the family's drop is left for any other place.
      const tallestM = spanM * Math.max(...DROPS.lanes.map((_, n) => tall(n)));
      const glass: GlassDressOptions = { ...frostWide(scale, spanM, tallestM / 2, frost), edgeCoverPx: frost.edgePx, ...(frost.ringPx > 0 ? { edgeRingPx: frost.ringPx } : {}), rim: frost.rim, rimThin: frost.rimThin, rimTint: frost.tint, rimFar: frost.far, absorbPerM: [frost.absorb[0] / tallestM, frost.absorb[1] / tallestM, frost.absorb[2] / tallestM] };
      const drops: Piece = {
        key: 'drops', mesh: () => (own ? pieced(DROPS.lanes.map((_, n) => tearMesh(spanM * tall(n), joined ? { ...kind.shape, ...RING_LOW.tear } : kind.shape))) : tear ? pieced(DROPS.lanes.map((_, n) => dropMesh(spanM * tall(n), 'small'))) : piece.mesh), dress: own ? glass : tear ? frostWide(scale, spanM, (spanM * TEAR.height) / 2, FROST) : dressOf(piece, scale), pose: still(), lanes,
      };
      // The list's drops each hold a white point low on the right with a soft foot (settings: TEAR.light): still lights that go with the drop, in the list's own colour, held to the hour.
      return !own ? drops : lit(drops, (moment) => lanes(moment).flatMap((pose, n) => {
        if (!pose) return [];
        const h = tall(n) * pose.size, x = pose.x + light.at[0] * h, y = pose.y + light.at[1] * h, share = (moment.ownShare ?? 1) * pose.size;
        return [glint(spanM, px, { amount: light.point.amount, radius: light.point.radius * h }, x, y, share), ...(joined ? [] : [glint(spanM, px, { amount: light.foot.amount, radius: light.foot.radius * h }, x, y, share)])]; // joined, a drop holds one light: with its pale foot a rain cloud's body would hold nine, one over the glass's most
      }), light.own);
    }
    const p = places[piece.place];
    const listMesh = pale && piece.name === 'cloud' ? listCloudOf(piece.mesh) : piece.mesh;
    const one: Piece = { ...(pale && piece.name === 'cloud' ? { seeThrough: CLEAR_CLOUD.list.stands } : {}), key: piece.name, mesh: () => listMesh, dress: pale && piece.name === 'cloud' ? listCloudDress(listMesh, scale) : where === 'ring' && piece.name === 'cloud' ? clearCloudDress(dressOf(piece, scale), spanM) : ringSun ? ringSunDress(dressOf(piece, scale), ringSun) : dressOf(piece, scale), pose: (moment) => ({ x: p[0], y: p[1], z: p[2], turn: piece.place === 'sun' && !moment.reduced ? raysTurn(moment.loop, ringSun ? SUN.kindRays : undefined) : 0, size: 1 }) };
    // The cloud's sliding light (I03) and the bolt's swelling glow (I17; the kit says the bolt glows, so the light is its own colour): lights inside the bodies.
    if (pale && piece.name === 'cloud') return listCloudLit(one, listMesh, spanM, px, slides);
    // The ring's cloud holds the list's still lights (settings: CLEAR_CLOUD.ring.glints; the lead's ruling of Dec 6, 2026, 4:14 PM MT, 3c: glints as the list's); I03's keeps its sliding light with them.
    if (where === 'ring' && piece.name === 'cloud' && CLEAR_CLOUD.ring.glints.length) return listCloudLit(one, listMesh, spanM, px, slides, CLEAR_CLOUD.ring.glints);
    if (slides && piece.name === 'cloud') return lit(one, cloudLight(spanM, px));
    if (code === 'I17' && piece.name === 'bolt') return lit(one, (moment) => [glint(spanM, px, GLEAM.bolt, 0, 0, boltGlow(moment.loop, moment.reduced, moment.half))], GLEAM.bolt.own);
    return one;
  });
  return joined ? withCloud(made, spanM, scale) : made;
}
/** A piece made at `times` the span, set in a wider icon: `x`, `y`, `z` (shares of that icon's span) from where its own icon had it, turned `turnDeg` more about its own middle. It stands as at its loop's start: the icon's one motion is another piece's; `live`, it keeps its own motion, which is the icon's. */
const set = (piece: Piece, times: number, x: number, y: number, z: number, live = false, turnDeg = 0): Piece => {
  const rest = (moment: Moment): Moment => (live ? moment : { ...moment, loop: 0 }), { lights } = piece;
  return { ...piece, pose: (moment) => { const q = piece.pose(rest(moment)); return q && { ...q, x: q.x * times + x, y: q.y * times + y, z: q.z * times + z, turn: q.turn + turnDeg * RAD }; }, ...(lights ? { lights: (moment) => lights(rest(moment)) } : {}) };
};
/** The family's rain cloud alone at this size (hail's, the cloudy hour's): its own piece in its own dress, `times` the span and `up` shares of the span higher. `whole`: the cloud is the whole icon, so `up` is from the icon's middle, not from the rain hour's place, and the light slides in it (MOTION 4.5, I05) unless `slides` says no (the icon's one motion is another piece's). */
const cloudAlone = (spanM: number, scale: Scale, px: number, where: Where, times: number, up: number, whole = false, x = 0, slides = whole): Piece[] => familyPieces('I12', spanM * times, scale, px, where, false, slides).filter((piece) => piece.key === 'cloud').map((piece): Piece => ({ ...piece, pose: (moment) => { const q = piece.pose(moment); return q && { ...q, x: q.x * times + x, y: (whole ? 0 : q.y * times) + up }; } }));
/**
 * The ring's cloud and its weather as ONE draw (kit/FAULTS.md 163; the lead's order of Dec 7, 2026, 2:05 AM MT, 3c; ./join.ts): drops, a bolt or bars wear the
 * cloud's glass, each by its share of the cloud's pale mass and of its colour (settings: RING_JOIN), and their lights are the body's, in the cloud's lights' colour.
 * A thing whose other piece is not named there (a moon: the lead's ruling of Dec 7, 2026, 3:19 AM MT) stays as it was. Joined only where the level asks (`joinedAt`).
 */
function withCloud(pieces: Piece[], spanM: number, scale: Scale, ownMass?: number): Piece[] {
  const sun = pieces.findIndex((piece) => piece.key === 'sun');
  if (sun >= 0) return sunWithCloud(pieces, sun, spanM, scale);
  const at = pieces.findIndex((piece) => piece.key === 'cloud'), looks = RING_JOIN.looks, mass = RING_JOIN.mass;
  if (at < 0 || pieces.length < 2 || pieces.some((piece, n) => n !== at && !looks[piece.key])) return pieces;
  // A pale piece keeps its pale glass by a mass of its own at its place (settings: RING_JOIN.mass), as the snow's balls do (SNOW.ballMass): the cloud's masses stand in the cloud alone. `ownMass`: a code's own radius for it in place of the table's (settings: WIND_CLOUD.mass).
  const rest: Moment = { loop: 0, px: 0, windMph: null }, cloud = pieces[at].pose(rest), milk = pieces[at].dress.milk;
  const more = pieces.flatMap((piece, n) => (n === at || !mass[piece.key] ? [] : (piece.lanes ? piece.lanes(rest) : [piece.pose(rest)]).flatMap((pose) => (pose && cloud ? [[(pose.x - cloud.x) * spanM, (pose.y - cloud.y) * spanM, (pose.z - cloud.z) * spanM, (ownMass ?? mass[piece.key]) * spanM] as const] : []))));
  const dress: GlassDressOptions = { ...pieces[at].dress, inner: pieces[at].dress.inner ?? {}, ...(milk && more.length ? { milk: { ...milk, lobes: [...milk.lobes, ...more] } } : {}) };
  return pieces.map((piece, n): Piece => ({ ...piece, join: { dress, look: n === at ? ONE_DRAW.whole : looks[piece.key], anchor: n === at } }));
}

/**
 * The ring's sun and its cloud as ONE draw: the sun's fire is read from the joined body's middle, so the body is the sun's and the cloud wears the sun's glass,
 * with what is the cloud's alone handed over: its pale masses at its own place, the line at its folds, its lines' tint and its lights (settings: RING_JOIN.sun).
 */
function sunWithCloud(pieces: Piece[], sun: number, spanM: number, scale: Scale): Piece[] {
  const J = RING_JOIN.sun, lines = J[scale], at = pieces.findIndex((piece) => piece.key === 'cloud');
  if (at < 0) return pieces;
  const rest: Moment = { loop: 0, px: 0, windMph: null }, a = pieces[sun].pose(rest), c = pieces[at].pose(rest), own = pieces[sun].dress, cloud = pieces[at].dress;
  if (!a || !c) return pieces;
  const move = [(c.x - a.x) * spanM, (c.y - a.y) * spanM, (c.z - a.z) * spanM] as const;
  const dress: GlassDressOptions = {
    ...own, rim: lines.rim, rimThin: lines.rimThin, inner: cloud.inner ?? {}, ...(lines.reach && cloud.reachM !== undefined ? { reachM: cloud.reachM } : {}),
    ...(cloud.rimTint ? { rimTint: cloud.rimTint } : {}), ...(cloud.rimFar ? { rimFar: cloud.rimFar } : {}), ...(cloud.tube ? { tube: cloud.tube } : {}),
    ...(cloud.milk ? { milk: { ...cloud.milk, lobes: [...cloud.milk.lobes, ...lines.foot.map((lobe) => [lobe[0] * spanM, lobe[1] * spanM, 0, lobe[2] * spanM] as const)].map((lobe) => [lobe[0] + move[0], lobe[1] + move[1], lobe[2] + move[2], lobe[3]] as const) } } : {}),
  };
  return pieces.map((piece, n): Piece => ({ ...piece, join: { dress, look: n === sun ? J.sunLook : J.cloudLook, anchor: n === sun } }));
}

/** Where a small thing is drawn: in an icon box of the interface, or on the hour ring (whose moons are pearl and whose stars are long sparkles, as iPad 01 and iPhone 01 show them). */
export type Where = 'box' | 'ring' | 'title';

/** The heart of a list star at a share of the night (settings: LIST_NIGHT.star): by day GLEAM.star as it stands; by night stronger and wider, so the star is a lit body on the dark list. Pure. */
export const listStarHeart = (night: number): { amount: number; radius: number } => ({ amount: GLEAM.star.amount * (1 + (LIST_NIGHT.star.amount - 1) * night), radius: GLEAM.star.radius * (1 + (LIST_NIGHT.star.radius - 1) * night) });
/** The heart of a ring star at a share of the night (settings: RING_NIGHT.star): by day the ring's heart as it stands (GLEAM.ringStar; on the small ring RING_STAR_SMALL_LOOK.gleam); by night stronger and wider, so the star is a lit body on the dark ring. Pure. */
export const ringStarHeart = (night: number, small: boolean): { amount: number; radius: number } => { const base = small ? RING_STAR_SMALL_LOOK.gleam : GLEAM.ringStar, lift = small ? RING_NIGHT.star.small : RING_NIGHT.star.medium; return { amount: base.amount * (1 + (lift.amount - 1) * night), radius: base.radius * (1 + (lift.radius - 1) * night) }; };
/** The share the ring moon's still glows are lit at (settings: RING_NIGHT.moon): none by day and at dusk, `glows` by night, held to the hour as every light of the body's own colour is. Pure. */
export const ringMoonGlowShare = (night: number, ownShare = 1): number => RING_NIGHT.moon.glows * night * ownShare;
/** The list moon's still glows at a share of the night (settings: LIST_NIGHT.moon): each times `glows`, the wide band along the crescent's middle (the glow at `bandAt`) times `band` as well; by day as they stand. Pure. */
export const listNightGlows = <L extends { amount: number }>(glows: readonly L[], night: number, bandAt: number = LIST_NIGHT.moon.bandAt): L[] => glows.map((light, n) => ({ ...light, amount: light.amount * (1 + (LIST_NIGHT.moon.glows - 1) * night) * (n === bandAt ? 1 + (LIST_NIGHT.moon.band - 1) * night : 1) }));
/** Where the wide band stands among the glows the list's moon behind its cloud holds (those up to NIGHT_HOUR.glowUpTo along the crescent); -1: it holds none. */
export const BEHIND_BAND_AT = GLEAM.listMoonGlow.filter((glow) => glow.along <= NIGHT_HOUR.glowUpTo).indexOf(GLEAM.listMoonGlow[LIST_NIGHT.moon.bandAt]!);
/** The line of one draw of the moon and cloud hour by night (settings: NIGHT_HOUR): the moon's draws by MOON_LINE's number of the place, the cloud's by NIGHT_HOUR's, any other 1; exactly 1 from the horizon up. */
export function nightHourLine(key: string, where: Where, sunDeg?: number): number {
  const most = key.startsWith('moon') ? (where === 'ring' ? MOON_LINE.ring : MOON_LINE.list) : key === 'cloud' && where !== 'title' ? NIGHT_HOUR.cloud[where] : 1;
  return 1 + (most - 1) * byNight(sunDeg);
}
/** How many times the glass's own line stands for a code at a height of the sun (settings: NIGHT_LINE for the thin glyphs, MOON_LINE for the night moon on the ring and in the list and for the crescent behind a cloud, whose row names its one draw); 0: the line is left alone. */
export function nightLine(code: string, where: Where, sunDeg?: number): number {
  const most = (NIGHT_LINE.of as readonly string[]).includes(code) ? NIGHT_LINE.times : code in MOON_LINE.behind ? MOON_LINE.list : code === 'I06' && where !== 'title' ? (where === 'ring' ? MOON_LINE.ring : MOON_LINE.list) : 0;
  return most && 1 + (most - 1) * byNight(sunDeg);
}

/** The pieces of one small thing, by its code or its glyph's name; null where this piece draws none. `px`: its span in CSS px. */
export function piecesOf(code: string, spanM: number, scale: Scale, px: number, where: Where = 'box', ownLight = 1, joined = false, rays = 1): Piece[] | null {
  const pieces = piecesMade(code, spanM, scale, px, where, ownLight, joined && where === 'ring', rays);
  // A glyph whose body glows amber keeps its lights to the hour (./ownlight.ts; settings: GLYPH.hourHeld): each light times the hour's share, given with the moment.
  if (!pieces || !(GLYPH.hourHeld as readonly string[]).includes(code)) return pieces;
  return pieces.map(heldToHour);
}
/** A piece whose lights are held to the hour (./ownlight.ts): each light times the hour's share, given with the moment. */
const heldToHour = (piece: Piece): Piece => { const lights = piece.lights; return lights ? { ...piece, lights: (moment) => lights(moment).map((light) => ({ ...light, amount: light.amount * (moment.ownShare ?? 1) })) } : piece; };
function piecesMade(code: string, spanM: number, scale: Scale, px: number, where: Where, ownLight: number, ringJoined: boolean, rays = 1): Piece[] | null {
  // The glyphs' own bodies are clear glass with the lit rim (piece 2: the pale body made them flat shapes), with the glyphs' own blur and line (settings: GLYPH.blur, GLYPH.rim).
  const pale: GlassDressOptions = { ...clearDress(scale, spanM), edgeCoverPx: THIN_EDGE_PX, blur: GLYPH.blur, rim: GLYPH.rim, rimThin: GLYPH.rimThin };
  /** Pieces as ONE draw (./join.ts; settings: ONE_DRAW): the one dress they wear (given, or made from the pieces: a piece's own dress with the pale mass of a line added), each piece's look, and the piece the dress was made for, whose middle is the joined body's. */
  const J = ONE_DRAW, joined = (dress: GlassDressOptions | ((pieces: readonly Piece[]) => GlassDressOptions), pieces: readonly Piece[], looks: readonly (readonly [number, number])[], anchor = -1): Piece[] => { const worn = typeof dress === 'function' ? dress(pieces) : dress; return pieces.map((piece, n): Piece => ({ ...piece, join: { dress: worn, look: looks[n], anchor: n === anchor } })); };
  if ((BUILT_CODES as readonly string[]).includes(code)) return familyPieces(code as BuiltCode, spanM, scale, px, where, ringJoined, undefined, rays);
  // Cloudy (Free cloud): the rain hour's cloud as the whole icon, at the middle as the cut has it (settings: CLOUDY), and the light slides in it (MOTION 4.5).
  if (code === 'I05') return cloudAlone(spanM, scale, px, where, CLOUDY.cloud, CLOUDY.cloudUp, true);
  const shape = moonShape(scale, where);
  // One form for every moon (D215 item 2), made in one place (./moon.ts) for this drawer's three uses and for a drawer that asks for it.
  const moon = (share: number, x: number, y: number, z: number): Piece => ({ key: `moon${share}`, ...crescentBody(spanM, scale, where, share), pose: still(x, y, z) });
  // The list's moon's still glows (settings: GLEAM.listMoonGlow), lights of the gleam's own path and colour, for a crescent of `size` of the span, those up to `upTo` along it: the night moon's own, and by night the moon behind the cloud of I09 (settings: NIGHT_HOUR); `onRing`: the ring's moon asks for them by night (settings: RING_NIGHT.moon).
  const listMoonGlows = (share: number, size: number, upTo = 1, onRing = false): GlassInnerLight[] => (where === 'box' || onRing ? GLEAM.listMoonGlow.filter((glow) => glow.along <= upTo).map((glow) => {
    const middle = crescentMiddle(shape), p = pointOn(middle, glow.along), a = pointOn(middle, glow.along - 0.02), b = pointOn(middle, glow.along + 0.02), run = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, arc = crescentArc(glow.along, shape), out = (arc + glow.rim * crescentHalf(glow.along, shape)) / arc;
    return glint(spanM * size, px, glow, p[0] * out, p[1] * out, share, [(b[0] - a[0]) / run, (b[1] - a[1]) / run]);
  }) : []);
  if (code === 'I06' || code === 'clear-night') {
    // iPad 01's ring moon has no sliding gleam (D164, item 2); it holds one still glint on its outer rim line (the lead's order, Dec 5, 2026, 11:33 PM MT; settings: GLEAM.ringMoon), a light of the body's sun of light().
    if (where === 'ring' && scale === 'medium') {
      const look = GLEAM.ringMoon, middle = crescentMiddle(shape), p = pointOn(middle, look.along), a = pointOn(middle, look.along - look.step), b = pointOn(middle, look.along + look.step), far = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, arc = crescentArc(look.along, shape), out = (arc + look.rim * crescentHalf(look.along, shape)) / arc;
      // By night the ring's moon is lit by a light of its own (settings: RING_NIGHT.moon): the glint in the list moon's cream (GLEAM.listMoon.own), held to the hour, and the list moon's still glows by the night's share, so the crescent is not a dark body on the dark ring.
      return [lit(moon(shape.size, ...MOON.at), (moment) => { const night = byNight(moment.sunDeg), share = moment.ownShare ?? 1; return [glint(spanM * shape.size, px, look, p[0] * out, p[1] * out, share, [(b[0] - a[0]) / far, (b[1] - a[1]) / far]), ...listNightGlows(listMoonGlows(ringMoonGlowShare(night, share), shape.size, 1, true), night)]; }, GLEAM.listMoon.own)];
    }
    // The gleam (MOTION 4.4; the lead's D206): a soft band of light inside the crescent that slides along its outer rim line once a loop, no round dot.
    const middle = crescentMiddle(shape), gleam = where === 'box' ? GLEAM.listMoon : GLEAM.moon; // the list's moon has a line one pixel wide: its gleam rides that line (settings: GLEAM.listMoon)
    // The list's moon's gleam has a colour of its own (the lead's ruling 5 of Dec 6, 2026, 2:22 AM MT: no orange patch at dusk, the gleam stays; settings: GLEAM.listMoon.own), held to the hour as the half sun's light is (./ownlight.ts).
    const onRing = where === 'ring', own = where === 'box' || onRing ? GLEAM.listMoon.own : undefined; // the small ring's moon takes the same cream by night (settings: RING_NIGHT.moon)
    const moonAt: readonly [number, number, number] = where === 'box' ? MOON_SHAPES.box.at : MOON.at; // the list's moon stands in the middle of its box (settings: MOON_SHAPES.box.at)
    // The list's moon holds three still glows inside its glass (settings: GLEAM.listMoonGlow), lights of the gleam's own path and colour.
    const glows = (share: number): GlassInnerLight[] => listMoonGlows(share, shape.size);
    return [lit(moon(shape.size, ...moonAt), (moment) => {
      const c = crossingOn(middle, moment.loop, MOON.passes), along = crossing(moment.loop, MOON.passes).along, arc = crescentArc(along, shape), far = (arc + gleam.rim * crescentHalf(along, shape)) / arc, still = onRing ? listNightGlows(listMoonGlows(ringMoonGlowShare(byNight(moment.sunDeg), moment.ownShare ?? 1), shape.size, 1, true), byNight(moment.sunDeg)) : listNightGlows(glows(own ? moment.ownShare ?? 1 : 1), own ? byNight(moment.sunDeg) : 0);
      return c.size > 0 ? [...still, glint(spanM * shape.size, px, gleam, c.at[0] * far, c.at[1] * far, c.size * (moment.reduced ? REDUCED.gleamShare : 1) * (own ? moment.ownShare ?? 1 : 1), c.way)] : still;
    }, own)];
  }
  if (code === 'I07') {
    // The stars are one still body of glass, all of a size; the light at each one's heart rises and falls in its turn (MOTION 4.4 `stars`: the core rises and falls).
    const ring = where === 'ring', small = ring && scale === 'small';
    const shape = ring ? (small ? RING_STAR_SMALL : STARS.ring) : STARS.list, spots = ring ? STARS.ringAt : STARS.at, look = ring ? (small ? { ...RING.sparkle, ...RING_STAR_SMALL_LOOK.sparkle } : RING.sparkle) : PEARL;
    const body = (): FamilyMesh => merge(spots.map((at) => { const one = starMesh(spanM, shape); for (let i = 0; i < one.positions.length; i += 3) { one.positions[i] += at[0] * spanM; one.positions[i + 1] += at[1] * spanM; } return one; }));
    // The ring star's heart has a colour of its own (the lead's order of Dec 7, 2026, 2:05 AM MT: the heart white, not peach; settings: GLEAM.ringStar.own), held to the hour as the list's moon's gleam is.
    return [lit({ key: 'star', mesh: body, dress: { ...pearlDress(scale, spanM * shape.waist * 2, look, spots.map((at): Point => [at[0] * spanM, at[1] * spanM])), edgeCoverPx: small ? RING_STAR_SMALL_LOOK.edgePx : STARS.edgePx, ...(small ? { rimTint: RING_STAR_SMALL_LOOK.tint } : {}) }, pose: still() },
      (moment) => { const night = byNight(moment.sunDeg), heart = ring ? ringStarHeart(night, small) : listStarHeart(night); return spots.map((at, index) => glint(spanM, px, heart, at[0], at[1], starSwell(index, moment.loop) * (moment.ownShare ?? 1))); }, ring ? GLEAM.ringStar.own : LIST_NIGHT.star.own)];
  }
  if (code === 'I09') {
    // The list's moon behind its cloud is this folder's own crescent cut coarser (settings: MOON_SHAPES.box.behindCut; the lead's ruling of Dec 6, 2026, 12:17 PM MT), so the cloud before it can be cut finer.
    const behindList = (): Piece => {
      const own = moon(MOON_SHAPES.box.behind, ...MOON_SHAPES.box.behindAt), cut = MOON_SHAPES.box.behindCut;
      return { ...own, key: `moonCut${cut.steps}x${cut.sides}`, mesh: () => crescentMesh(spanM * MOON_SHAPES.box.behind, shape, cut) };
    };
    const cloudPiece = iconPieces('I03', spanM * NIGHT_CLOUD.cloudSpan, scale, 'each').find((piece) => piece.name === 'cloud')!;
    return [
      where === 'box' ? lit(behindList(), (moment) => listNightGlows(listMoonGlows((moment.ownShare ?? 1) * NIGHT_HOUR.listGlow * byNight(moment.sunDeg), MOON_SHAPES.box.behind, NIGHT_HOUR.glowUpTo), byNight(moment.sunDeg), BEHIND_BAND_AT), GLEAM.listMoon.own) /* the list's moon behind its cloud was not seen by night (dark navy on the dark sky): it holds the list moon's own still glows (settings: NIGHT_HOUR) */
        // The ring's moon behind its cloud stood dark navy by night beside the ring's lit moon: by night it holds the glows the ring's moon holds, all of them, for on the ring its lower horn stands out past the cloud (settings: RING_NIGHT.moon; a trial with the list's NIGHT_HOUR.glowUpTo left that horn dark slate); none by day and at dusk.
        : lit(moon(MOON.behindShare, ...NIGHT_CLOUD.moonAt), (moment) => { const night = byNight(moment.sunDeg); return listNightGlows(listMoonGlows(ringMoonGlowShare(night, moment.ownShare ?? 1), MOON.behindShare, 1, true), night); }, GLEAM.listMoon.own), // the list's moon behind its cloud has its own share and place (settings: MOON_SHAPES.box)
      scale === 'small' && where === 'box' ? listCloudLit({ seeThrough: CLEAR_CLOUD.list.stands, key: 'cloud', mesh: () => listCloudOf(cloudPiece.mesh), dress: listCloudDress(listCloudOf(cloudPiece.mesh), scale), pose: still(...NIGHT_CLOUD.cloudAt) }, listCloudOf(cloudPiece.mesh), spanM, px, true)
        : lit({ key: 'cloud', mesh: () => cloudPiece.mesh, dress: dressOf(cloudPiece, scale), pose: still(...NIGHT_CLOUD.cloudAt) }, cloudLight(spanM, px)),
    ];
  }
  if (code === 'I27') {
    // Fog (Free fog): the cloud over three frosted bars; each bar slides opposite to its neighbour, once a loop (MOTION 4.4 `bars`).
    const cloudPiece = iconPieces('I03', spanM * FOG.cloudSpan, scale, 'each').find((piece) => piece.name === 'cloud')!;
    const fog: Piece[] = [
      scale === 'small' && where === 'box' ? listCloudLit({ seeThrough: CLEAR_CLOUD.list.stands, key: 'cloud', mesh: () => listCloudOf(cloudPiece.mesh), dress: listCloudDress(listCloudOf(cloudPiece.mesh), scale), pose: still(...FOG.list.cloudAt) }, listCloudOf(cloudPiece.mesh), spanM, px)
        : { key: 'cloud', mesh: () => cloudPiece.mesh, dress: where === 'ring' ? clearCloudDress(dressOf(cloudPiece, scale), spanM) : dressOf(cloudPiece, scale), pose: still(...FOG.cloudAt) },
      // The three bars are one mesh and one draw: a piece a bar, each at its own place.
      { key: 'bars', mesh: () => pieced(FOG.bars.map((bar) => fogBarMesh(spanM, bar.half, bar.tube))), dress: where === 'box' ? fogBarsList(scale, spanM) : frostWide(scale, spanM, spanM * FOG.tube * 2, FROST), pose: still(), lanes: (moment) => FOG.bars.map((bar, index) => ({ x: bar.x + barSlide(index, moment.loop, moment.reduced), y: bar.y, z: 0, turn: 0, size: 1 })) },
    ];
    return ringJoined ? withCloud(fog, spanM, scale) : fog;
  }
  // The light that runs along each ribbon (MOTION 4.4 `ribbons`): a short band inside the glass, a ribbon a light, `passes` times a loop. `low`: where the ribbons' piece stands under the icon's middle (the lights are in the piece's own space).
  const runs = (paths: readonly Point[][], passes: (moment: Moment) => number, low = 0) => (moment: Moment): GlassInnerLight[] => paths.map((path, index) => {
    const c = crossingOn(path, moment.loop, moment.reduced ? REDUCED.ribbonPasses : passes(moment), index * WIND.lag);
    return glint(spanM, px, GLEAM.wind, c.at[0], c.at[1] - low, c.size, c.way);
  });
  if (code === 'wind' || code === 'I25') return [lit({ key: 'ribbons', mesh: () => windMesh(spanM), dress: pale, pose: still() }, runs(WIND.ribbons.map((_, index) => ribbonPath(index)), (moment) => ribbonPasses(moment.windMph)))];
  if (code === 'drop') {
    return [lit({ key: 'drop', mesh: () => dropBodyMesh(spanM), dress: pearlDress(scale, spanM * DROP.widest, DROP_LIGHT, [[DROP_LIGHT.at[0] * spanM, DROP_LIGHT.at[1] * spanM]]), pose: still() }, (moment) => {
      const c = crossingOn([DROP.from, DROP.to], moment.loop, DROP.passes);
      return c.size > 0 ? [glint(spanM, px, GLEAM.drop, c.at[0], c.at[1], c.size, c.way)] : [];
    })];
  }
  if (code === 'gauge') {
    return joined({ ...pale, absorbPerM: amberDress(scale, 2 * spanM * GAUGE.needleFoot, GAUGE.amberAcross).absorbPerM, inner: { own: GAUGE.own } }, [
      { key: 'gauge', mesh: () => gaugeMesh(spanM), dress: pale, pose: still() },
      lit({ key: 'needle', mesh: () => needleMesh(spanM), dress: amberDress(scale, 2 * spanM * GAUGE.needleFoot, GAUGE.amberAcross), pose: (moment) => ({ x: GAUGE.hub[0], y: GAUGE.hub[1], z: GAUGE.hubR, turn: (GAUGE.restDeg + needleDeg(moment.loop, moment.px, moment.reduced)) * RAD, size: 1 }) },
        // The needle is an ember (the lead's ruling of Dec 6, 2026, 8:55 PM MT: the picture's needle is amber): ONE steady light along it at plain motion, so the glyph keeps one motion, the needle's own. With the reduced-motion word the needle is steady and that one light swells once per loop (MOTION 4.5), by no more than a light may (MOTION 5; GLYPH.change).
        (moment) => [glint(spanM, px, GAUGE.ember, 0, GAUGE.ember.at, moment.reduced ? 1 - GLYPH.change * (1 - onceALoop(moment.loop)) : 1, [0, 1])]),
      // The band and the hub are clear plates inside their edge lines (./glyphs.ts: gaugePlateMesh), in the gauge's one draw.
      { key: 'gauge-plate', mesh: () => gaugePlateMesh(spanM), dress: pale, pose: still(0, 0, -GLYPH.plate.back) },
    ], [GAUGE.lineLook, J.amber, GAUGE.plateLook]);
  }
  if (code === 'sunset' || code === 'sunrise') {
    // `sunrise` is the sunset's own bodies with the arrow turned to point up: it lifts and returns (MOTION 4.5) where the sunset's sinks.
    const up = code === 'sunrise', way = up ? -1 : 1;
    // `ownLight`: the share of the half sun's fitted light at this hour (./ownlight.ts), so its glow stays in its box at night as at dusk.
    // The half sun wears the family sun's own glass: its amber body and inner light, told for a ball of the dome's radius.
    const domeM = spanM * SUNSET.dome, sun = iconPieces('I01', domeM / (SUN.aloneShare * SUN.ballShare), scale)[0], worn = dressOf(sun, scale);
    const amber = worn.absorbPerM ? { absorbPerM: [worn.absorbPerM[0] * SUNSET.absorbTimes[0], worn.absorbPerM[1] * SUNSET.absorbTimes[1], worn.absorbPerM[2] * SUNSET.absorbTimes[2]] as const } : {};
    const glow: GlassDressOptions = worn.fire ? { ...worn, ...amber, fire: { ...worn.fire, low: SUNSET.lightLow, rgb: [worn.fire.rgb[0] * SUNSET.lightTimes[0] * ownLight, worn.fire.rgb[1] * SUNSET.lightTimes[1] * ownLight, worn.fire.rgb[2] * SUNSET.lightTimes[2] * ownLight] } } : worn;
    return joined((pieces) => ({ ...pieces[1].dress, milk: pale.milk }), [
      // The frame and the arrow are one mesh and one draw (the same pale glass): the frame still, the arrow sinking.
      { key: 'frame', mesh: () => pieced([sunsetFrameMesh(spanM), arrowMesh(spanM)]), dress: pale, pose: still(), lanes: (moment) => [{ x: 0, y: 0, z: 0, turn: 0, size: 1 }, { x: SUNSET.arrowAt[0], y: SUNSET.arrowAt[1] + way * arrowSink(moment.loop, moment.px, moment.reduced), z: 0, turn: up ? Math.PI : 0, size: 1 }] },
      // With the reduced-motion word the arrow is still and the half sun glows once per loop (MOTION 4.5, as `sunrise`).
      lit({ key: 'dome', mesh: () => domeMesh(domeM), dress: glow, pose: still(0, SUNSET.baseY, 0) }, (moment) => (moment.reduced ? [glint(spanM, px, REDUCED.dome, 0, SUNSET.dome / 2, onceALoop(moment.loop))] : [])),
    ], [J.line, J.amber], 1);
  }
  const G = GLYPH, TURN = 2 * Math.PI;
  /** A light's rise and fall about 1, once per `per` beats; once a loop with the reduced-motion word. From its lowest to its highest it changes by `GLYPH.change` of its brightest part (MOTION 5: 10%, and never more than 15% of its brightest part). */
  const swell = (moment: Moment, per: number = G.beats): number => 1 + (G.change / (2 - G.change)) * (moment.reduced ? Math.sin(TURN * moment.loop) : waveOf(moment.loop, per));
  /** A gleam that circles a round rim once a loop, clockwise from the top: a short band that lies along the rim (MOTION 5: `search`, `clock`). */
  const circling = (look: Glint, at: readonly [number, number], radius: number): NonNullable<Piece['lights']> => (moment) => {
    const t = Math.PI / 2 - TURN * (((moment.loop % 1) + 1) % 1), c = Math.cos(t), q = Math.sin(t);
    return [glint(spanM, px, look, at[0] + radius * c, at[1] + radius * q, 1, [q, -c])];
  };
  /** A gleam that crosses from one point to another once a loop. */
  const crosses = (look: Glint, path: readonly Point[], passes = 1): NonNullable<Piece['lights']> => (moment) => { const c = crossingOn(path, moment.loop, passes); return c.size > 0 ? [glint(spanM, px, look, c.at[0], c.at[1], c.size, c.way)] : []; };
  /** Amber glass for a body `across` of the span thick (settings: GLYPH.amberAcross), as the gauge's needle wears. */
  const amber = (across: number): GlassDressOptions => amberDress(scale, 2 * spanM * across, G.amberAcross);
  /** The standing amber light of an amber body, about a point of its own space (settings: GLYPH.ember). */
  const ember = (x = 0, y = 0, size = 1): GlassInnerLight => glint(spanM, px, G.ember, x, y, size);
  const at = (x: number, y: number, z: number, turnDeg = 0): Pose => ({ x, y, z, turn: turnDeg * RAD, size: 1 });
  /** The body inside a rim: a clear plate that stands a little behind the rim and goes with it (./glyphs.ts: plateOf; settings: GLYPH.plate). `pose`: the rim's own. */
  const plate = (key: string, mesh: () => FamilyMesh, pose: Piece['pose'] = still()): Piece => ({ key, mesh, dress: pale, pose: (moment) => { const p = pose(moment); return p && { ...p, z: p.z - G.plate.back }; } });
  // `search` and `pin` are held (settings: HELD_GLYPH_PLACES) and drawn in the lab view alone, with their plates. FOUND Dec 6, 2026, 9:20 PM MT with neither held: on a panel a clear plate shows a dark scrap of the scene (the glass lands a leaving ray far behind the body), so a glyph that is one day drawn on a panel wants no plate.
  if (code === 'search') return joined({ ...pale, inner: {} }, [lit({ key: 'search', mesh: () => searchMesh(spanM), dress: pale, pose: still() }, circling(SEARCH.gleam, SEARCH.at, SEARCH.ring)), plate('search-plate', () => lensPlateMesh(spanM, SEARCH.at, SEARCH.ring, SEARCH.steps))], [J.line, G.plate.look]);
  if (code === 'pin') {
    // The light at the pin's hole rises and falls by a tenth, once per 4 beats; once a loop with the reduced-motion word (MOTION 5).
    return joined({ ...pale, inner: {} }, [lit({ key: 'pin', mesh: () => pinMesh(spanM), dress: pale, pose: still() }, (moment) => [glint(spanM, px, PIN.light, PIN.headAt[0], PIN.headAt[1], swell(moment, PIN.beatsPerSwell))]), plate('pin-plate', () => plateOf(spanM, pinOutline()))], [J.line, G.plate.look]);
  }
  if (code === 'moonrise' || code === 'moonset') {
    // The moon's own crescent on a bar, and the sunset's arrow beside it: up and lifting for `moonrise`, down and sinking for `moonset` (MOTION 5).
    const up = code === 'moonrise', way = up ? -1 : 1, place = MOONRISE.moon.at;
    return joined({ ...pale, inner: {} }, [
      // With the reduced-motion word the arrow is still and the crescent glows once per loop.
      lit(moon(MOONRISE.moon.share, place[0], place[1], place[2]), (moment) => (moment.reduced ? [glint(spanM, px, MOONRISE.glow, 0, 0, onceALoop(moment.loop))] : [])),
      { key: 'frame', mesh: () => pieced([moonBarMesh(spanM), arrowMesh(spanM)]), dress: pale, pose: still(), lanes: (moment) => [at(0, 0, 0), at(MOONRISE.arrowAt[0], MOONRISE.arrowAt[1] + way * arrowSink(moment.loop, moment.px, moment.reduced), 0, up ? 180 : 0)] },
    ], [MOONRISE.moon.look, J.line]);
  }
  // The core rises and falls (MOTION 5): the star's own amber light at its heart.
  if (code === 'star') return joined({ ...pale, inner: { own: G.amber } }, [lit({ key: 'star5', mesh: () => star5Mesh(spanM), dress: pale, pose: still(G.star.at[0], G.star.at[1]) }, (moment) => [glint(spanM, px, G.star.core, 0, 0, swell(moment))], G.amber), plate('star-plate', () => starPlateMesh(spanM), still(G.star.at[0], G.star.at[1]))], [J.line, G.plate.look]);
  if (code === 'bolt') {
    // A low light crawls from the bolt's top to its tip once per 2 beats, never a strike; with the reduced-motion word a glow once per loop (MOTION 5).
    const crawl = crosses(G.bolt.light, [G.bolt.from, G.bolt.mid, G.bolt.to], (MOTION.loopBars * MOTION.beatsPerBar) / G.bolt.beats);
    return joined({ ...pale, inner: {} }, [lit({ key: 'glyph-bolt', mesh: () => glyphBoltMesh(spanM), dress: pale, pose: still() }, (moment) => (moment.reduced ? [glint(spanM, px, G.bolt.glow, 0, 0, onceALoop(moment.loop))] : crawl(moment))), plate('bolt-plate', () => boltPlateMesh(spanM))], [J.line, G.plate.look]);
  }
  // The crystal turns as one piece, 60 degrees a loop: six arms alike, so the loop closes. With the reduced-motion word it is still and a gleam runs out along the arms once per loop (MOTION 5). `share`, `x`, `y`, `sides`: its share of the span, its middle and its arms' sides, where it is a part of an icon (Cold); left out, the glyph.
  const crystal = (share = 1, x = 0, y = 0, sides: number = G.crystal.sides): Piece => {
    const C = G.crystal, sM = spanM * share;
    return lit({ key: 'crystal', mesh: () => snowMesh(sM, { ...C, sides }), dress: pale, pose: (moment) => at(x, y, 0, moment.reduced ? 0 : moment.loop * C.turnDeg) }, (moment) => {
      if (!moment.reduced) return [];
      const c = crossing(moment.loop, 1);
      return Array.from({ length: C.arms }, (_, k) => { const t = Math.PI / 2 + (TURN * k) / C.arms; return glint(sM, px * share, C.gleam, Math.cos(t) * C.reach * c.along, Math.sin(t) * C.reach * c.along, c.size); });
    });
  };
  if (code === 'crystal') return [crystal()];
  if (code === 'compass') {
    // The needle swings about its heading once a loop; with the reduced-motion word it is steady and its tip glows once per loop (MOTION 5). No wind direction reaches a glyph: the heading is the picture's (settings: GLYPH).
    const C = G.compass;
    return joined({ ...pale, absorbPerM: amber(C.waist).absorbPerM, inner: { own: G.amber } }, [
      { key: 'rim', mesh: () => rimMesh(spanM), dress: pale, pose: still() },
      lit({ key: 'compass-needle', mesh: () => compassNeedleMesh(spanM), dress: amber(C.waist), pose: (moment) => at(0, 0, G.ring.tube, C.restDeg + (moment.reduced ? 0 : swingDeg(C.swingDeg, C.needle, moment.px) * Math.sin(TURN * moment.loop))) }, (moment) => (moment.reduced ? [ember(), glint(spanM, px, C.tip, 0, C.needle * 0.8, onceALoop(moment.loop))] : [ember()]), G.amber),
    ], [J.line, J.amber]);
  }
  if (code === 'clock') {
    // A gleam circles the rim once a loop (MOTION 5). No time reaches a glyph: the amber hands stand at the picture's hour (settings: GLYPH).
    const C = G.clock;
    return joined({ ...pale, absorbPerM: amber(C.hand).absorbPerM, inner: { own: G.amber } }, [
      lit({ key: 'rim', mesh: () => rimMesh(spanM), dress: pale, pose: still() }, circling(G.ring.gleam, [0, 0], G.ring.radius)),
      lit({ key: 'hands', mesh: () => pieced([handMesh(spanM, C.hour), handMesh(spanM, C.minute)]), dress: amber(C.hand), pose: still(), lanes: () => [at(0, 0, G.ring.tube, C.hourDeg), at(0, 0, G.ring.tube, C.minuteDeg)] }, () => [ember()], G.amber),
    ], [J.line, J.amber]);
  }
  if (code === 'warning') {
    // The light in the sign's mark rises and falls on beats 1 and 3 of each bar and never goes out; once a loop with the reduced-motion word (MOTION 5).
    const W = G.warning;
    return joined({ ...pale, absorbPerM: amber(W.barTube).absorbPerM, inner: { own: G.amber } }, [
      { key: 'sign', mesh: () => signMesh(spanM), dress: pale, pose: still() },
      lit({ key: 'mark', mesh: () => markMesh(spanM), dress: amber(W.barTube), pose: still(0, 0, W.tube) }, (moment) => [glint(spanM, px, W.light, 0, (W.bar[0] + W.dotY) / 2, swell(moment, W.beats))], G.amber),
    ], [J.line, J.amber]);
  }
  // A thermometer's liquid, the ball and the column over it, `x` from the icon's middle and `z` before the glass. `glyph`: the top of the amber liquid rises and falls 1.5 px once per 4 beats; with the reduced-motion word it is still and glows once per loop (MOTION 5). No temperature reaches a glyph: the level is the picture's. `light`: the liquid's standing light.
  const liquid = (T: Thermo, x: number, z: number, worn: GlassDressOptions, light: Glint, glyph: boolean): Piece => {
    const bulbY = T.foot + T.bulb;
    return lit({ key: 'liquid', mesh: () => pieced([liquidBallMesh(spanM, T), liquidColumnMesh(spanM, T)]), dress: worn, pose: still(), lanes: (moment) => [at(x, bulbY, z), at(x, bulbY + (!glyph || moment.reduced ? 0 : (G.liftPx / moment.px / 2) * waveOf(moment.loop, G.beats)), z)] }, (moment) => [glint(spanM, px, light, x, bulbY, 1), glint(spanM, px, light, x, (bulbY + T.level) / 2, 1), ...(glyph && moment.reduced ? [glint(spanM, px, G.thermometer.glow, x, bulbY, onceALoop(moment.loop))] : [])], G.amber);
  };
  // The thermometer of Cold and of Hot: its rim, the clear body inside it and its liquid, each at the row's place; three pieces of a joined draw.
  const thermo = (K: typeof COLD | typeof HOT, worn: GlassDressOptions): Piece[] => { const T = K.thermo; return [{ key: 'thermometer', mesh: () => thermoRimMesh(spanM, T, K.rim), dress: pale, pose: still(T.x) }, plate('thermometer-plate', () => thermoPlateMesh(spanM, T, K.rim), still(T.x)), liquid(T, T.x, 0, worn, K.ember, false)]; };
  if (code === 'thermometer') { const T = G.thermometer; return joined({ ...pale, absorbPerM: amber(T.liquidBulb).absorbPerM, inner: { own: G.amber } }, [{ key: 'thermometer', mesh: () => thermometerMesh(spanM), dress: pale, pose: still() }, liquid(T, 0, T.bulb, amber(T.liquidBulb), G.ember, true)], [J.line, J.amber]); }
  // Cold (settings: COLD; MOTION 4.5, I32, small: the crystal turns): the crystal beside a thermometer, a clear body inside a rim, whose liquid is blue and stands low. ONE draw.
  if (code === 'I32') {
    const K = COLD, T = K.thermo, blue = amberDress(scale, 2 * spanM * T.liquidBulb, K.liquid);
    return joined({ ...pale, absorbPerM: blue.absorbPerM, inner: { own: K.own } }, [crystal(K.crystal.share, K.crystal.at[0], K.crystal.at[1], K.crystal.sides), ...thermo(K, blue)], [J.line, J.line, G.plate.look, J.amber]);
  }
  if (code === 'I31') {
    // Hot (settings: HOT; MOTION 4.5, I31, small: rays turn): the family's own sun, its rays turning as its own code's do, and beside it Cold's thermometer with its liquid high, clear with a red light of its own. ONE draw.
    const H = HOT;
    return joined((pieces) => ({ ...pieces[0].dress, inner: { own: H.own } }), [
      ...familyPieces('I01', spanM * H.sun, scale, px, where).map((piece): Piece => ({ ...piece, pose: (moment) => { const q = piece.pose(moment); return q && { ...q, x: H.sunAt[0], y: H.sunAt[1] }; } })),
      ...thermo(H, pale),
    ], [J.amber, J.line, G.plate.look, J.amber], 0);
  }
  if (code === 'I28') {
    // Haze (settings: HAZE; MOTION 4.5, I28, small: bars slide): the family's own sun, still, its fire at half strength, and before it two frosted bars that slide, each opposite to the other. ONE draw.
    const H = HAZE;
    return joined((pieces) => { const worn = pieces[0].dress, fire = worn.fire; return { ...worn, ...(fire ? { fire: { ...fire, rgb: [fire.rgb[0] * H.core, fire.rgb[1] * H.core, fire.rgb[2] * H.core] } } : {}), milk: frostWide(scale, spanM, spanM * H.bars[0].tube * 2).milk }; }, [
      ...familyPieces('I01', spanM * H.sun, scale, px, where).map((piece): Piece => ({ ...piece, pose: still(...H.sunAt) })),
      { key: 'bars', mesh: () => pieced(H.bars.map((bar) => fogBarMesh(spanM, bar.half, bar.tube))), dress: pale, pose: still(), lanes: (moment) => H.bars.map((bar, index) => ({ x: bar.x + barSlide(index, moment.loop, moment.reduced), y: bar.y, z: H.before, turn: 0, size: 1 })) },
    ], [J.amber, J.line], 0);
  }
  if (code === 'I29') {
    // Smoke (settings: SMOKE; MOTION 4.5, I29, small: light climbs the strands): the family's own sun, still, and before it three frosted strands as one mesh; a light climbs each. ONE draw.
    const S = SMOKE, paths = S.strands.map(([x, foot, top, , from]): Point[] => Array.from({ length: S.steps + 1 }, (_, k): Point => { const y = foot + ((top - foot) * k) / S.steps; return [x + S.wave * Math.sin((TURN * (y - from)) / S.long), y]; }));
    return joined((pieces) => ({ ...pieces[0].dress, inner: {}, milk: frostWide(scale, spanM, spanM * S.strands[0][3] * 2, { ...FROST, bright: S.bright }).milk }), [
      ...familyPieces('I01', spanM * S.sun, scale, px, where).map((piece): Piece => ({ ...piece, pose: still(...S.sunAt) })),
      lit({ key: 'strands', mesh: () => merge(paths.map((path, n) => taperTube(path.map((p): Point => [p[0] * spanM, p[1] * spanM]), (u) => spanM * S.strands[n][3] * Math.sin(Math.PI * u) ** 0.5, S.sides, 1))), dress: pale, pose: still(0, 0, S.before) }, runs(paths, () => S.climbs)),
    ], [J.amber, S.look], 0);
  }
  if (code === 'I39' || code === 'I37' || code === 'I38') {
    // Full moon (settings: FULL_MOON; MOTION 4.5, I39, small: gleam crosses): a ball of clear glass and, before it, the family's pearl, smaller than the ball, so the ball's wall is seen round it as the cut has it, lit as the family lights it. ONE draw.
    // Half moon and Gibbous (I37, I38; MOTION 4.5, small: gleam crosses) are the same making with the family's own pearl for the code, a part of a ball turned by the code, at the cut's size and place (settings: BALL_MOONS).
    const M = BALL_MOONS[code], [clear, pearl] = iconPieces(code, spanM * M.size, scale, 'one'), inner = pearl.inner!;
    const wall: Piece = { key: 'moon-wall', mesh: () => ball(spanM * M.wall, M.steps, M.rings), dress: pale, pose: still(...M.at) };
    const lights = (moment: Moment): GlassInnerLight[] => inner.lights(moonShare(moment.sunDeg, inner.most), { at: bandAcross(moment.loop, M.bandOff), share: moment.reduced ? BALL_MOON.gleam.reducedShare : 1 }).map((light, n) => (n ? { ...light, radiusM: light.radiusM * M.bandWide } : light));
    const body: Piece = { key: pearl.name, mesh: () => pearl.mesh, dress: pale, pose: still(...M.at, M.before) };
    // A part moon is TWO draws (settings: BALL_MOONS, `two`): joined, the pearl's lights light the wall too (one dress holds one set of lights) and the dark part of the ball stood as pale as the lit; so the wall wears the family's clear ball's dress alone and the pearl its own with its lights.
    if ('two' in M) return [{ ...wall, dress: dressOf(clear, scale) }, lit({ ...body, dress: dressOf(pearl, scale), faced: true }, lights, inner.own)];
    return joined({ ...dressOf(clear, scale), inner: { own: inner.own } }, [wall, lit(body, lights)], [M.look, J.whole]);
  }
  if (code === 'I34' || code === 'I35') {
    // Hurricane (settings: HURRICANE; MOTION 4.5, I34, small: spiral turns): two arms that wind out from beside a clear eye, one mesh of frosted glass, turning half a turn a loop; still with the reduced-motion word. ONE draw.
    const H = code === 'I34' ? HURRICANE : TROPICAL, out = (u: number): number => H.r[0] + (H.r[1] - H.r[0]) * u ** H.out;
    return [{ key: 'spiral', mesh: () => merge([0, 180].map((half) => taperTube(Array.from({ length: H.steps + 1 }, (_, k): Point => { const u = k / H.steps, a = (H.from - H.sweep * u + half) * RAD; return [spanM * out(u) * Math.cos(a), spanM * out(u) * Math.sin(a)]; }), (u) => spanM * Math.min(H.wide * (1 - u ** H.thin[0]) ** H.thin[1], out(u) - H.eye), H.sides, H.flat))), dress: { ...frostWide(scale, spanM, spanM * H.wide * 2, { ...FROST, bright: H.bright, cover: H.cover }), ...H.glass }, pose: (moment) => at(H.at[0], H.at[1], 0, moment.reduced ? 0 : 180 * moment.loop) }];
  }
  if (code === 'I30') {
    // Dust (settings: DUST; MOTION 4.5, I30, small: light runs along the ribbons): four ribbons of amber glass, thin at the tail, as ONE mesh and ONE draw; a light runs along each, the wind's passes.
    const D = DUST, paths: Point[][] = [...D.ribbons.map((r) => [...r.lead, ...ribbonPath(0, r)]), [...D.short]];
    return [lit({ key: 'ribbons', mesh: () => merge(paths.map((path) => taperTube(path.map((p): Point => [p[0] * spanM, p[1] * spanM]), (u) => spanM * (D.thin + (D.tube - D.thin) * Math.min(1, u * D.grow)), D.sides, 1))), dress: { ...pale, absorbPerM: amberDress(scale, 2 * spanM * D.tube, D.amber).absorbPerM }, pose: still() }, (moment) => [...runs(paths, () => ribbonPasses(moment.windMph))(moment), ...D.embers.map((at) => ember(...at))].map((light) => ({ ...light, amount: light.amount * (1 - byNight(moment.sunDeg) * (1 - D.night)) })) /* by night a share more than the hour's holding (settings: DUST.night; fault row 578 (c)); by day times 1, the same lights */, G.amber)];
  }
  if (code === 'I36') {
    // Northern lights (settings: AURORA; MOTION 4.5, I36, small: light slides along the curtain): the curtain's panels as ONE mesh and ONE draw in one green glass; a light slides up each.
    const A = AURORA, paths = A.panels.map((p): Point[] => [[p[0], p[3]], [p[0], p[3] + A.end], [p[1], 0], [p[2], A.top - A.end], [p[2], A.top]]);
    return [lit({ key: 'curtain', mesh: () => merge(paths.map((path, n) => taperTube(path.map((p): Point => [p[0] * spanM, p[1] * spanM]), (u) => spanM * (u % 1 ? A.wide[0] + (A.wide[1] - A.wide[0]) * u : A.end), A.sides, A.flat[n % 2]))), dress: { ...pale, absorbPerM: amberDress(scale, 2 * spanM * A.wide[1], A.green).absorbPerM }, pose: still() }, runs(paths, () => A.passes), A.own)];
  }
  if (code === 'umbrella') {
    // The umbrella tips about its handle once a loop; with the reduced-motion word it is still and a gleam crosses the canopy once per loop (MOTION 5).
    const U = G.umbrella, gleam = crosses(U.gleam, [[-U.canopy * 0.7, U.canopyY * 0.8], [0, U.canopyY], [U.canopy * 0.7, U.canopyY * 0.8]]);
    const tips = (moment: Moment): Pose => at(U.pivot[0], U.pivot[1], 0, moment.reduced ? 0 : swingDeg(U.swingDeg, U.canopyY, moment.px) * Math.sin(TURN * moment.loop));
    return joined({ ...pale, inner: {} }, [lit({ key: 'umbrella', mesh: () => umbrellaMesh(spanM), dress: pale, pose: tips }, (moment) => (moment.reduced ? gleam(moment) : [])), plate('canopy-plate', () => canopyPlateMesh(spanM), tips)], [J.line, G.plate.look]);
  }
  if (code === 'uv') {
    // The family's own sun, small and still, with a shield before it: the light in the sun's core rises and falls (MOTION 5; kept with the reduced-motion word).
    const U = G.uv;
    return joined((pieces) => ({ ...pieces[0].dress, milk: pale.milk }), [
      ...familyPieces('I01', spanM * U.sun, scale, px, where).map((piece): Piece => lit({ ...piece, pose: () => at(U.sunAt[0], U.sunAt[1], 0) }, (moment) => [glint(spanM, px, U.core, 0, 0, swell(moment))], G.amber)),
      { key: 'shield', mesh: () => shieldMesh(spanM), dress: pale, pose: still(U.shieldAt[0], U.shieldAt[1], U.sun / 2) },
      plate('shield-plate', () => shieldPlateMesh(spanM), still(U.shieldAt[0], U.shieldAt[1], U.sun / 2)),
    ], [J.amber, J.line, G.plate.look], 0);
  }
  // A gleam crosses the pupil once a loop; the eye does not blink (MOTION 5; kept with the reduced-motion word).
  if (code === 'eye') return joined({ ...pale, inner: {} }, [lit({ key: 'eye', mesh: () => eyeMesh(spanM), dress: pale, pose: still() }, crosses(G.eye.gleam, [G.eye.from, G.eye.to])), plate('eye-plate', () => eyePlateMesh(spanM))], [J.line, G.plate.look]);
  if (code === 'leaf') {
    // The leaf sways about its stem once a loop; with the reduced-motion word it is still and a gleam runs along the midrib once per loop (MOTION 5).
    const L = G.leaf, gleam = crosses(L.gleam, [[0, L.stem], [0, L.long]]);
    const sways = (moment: Moment): Pose => at(L.pivot[0], L.pivot[1], 0, L.restDeg + (moment.reduced ? 0 : swingDeg(L.swingDeg, L.long, moment.px) * Math.sin(TURN * moment.loop)));
    // The blade is a clear plate inside its rim, in the leaf's one draw (./glyphs.ts: plateOf).
    return joined({ ...pale, inner: {} }, [lit({ key: 'leaf', mesh: () => leafMesh(spanM), dress: pale, pose: sways }, (moment) => (moment.reduced ? gleam(moment) : [])), plate('leaf-plate', () => leafPlateMesh(spanM), sways)], [J.line, G.plate.look]);
  }
  if (code === 'hail') {
    // The list's own cloud, and three balls under it that fall in turn: one a beat, a fall 0.43 of the beat long, then back to its place; one per 2 beats with the reduced-motion word (MOTION 5).
    const H = G.hail;
    const balled = (pieces: readonly Piece[]): GlassDressOptions => {
      const worn = pieces[0].dress, cloudAt = pieces[0].pose({ loop: 0, px, windMph: 0 });
      return worn.milk && cloudAt ? { ...worn, milk: { ...worn.milk, lobes: [...worn.milk.lobes, ...H.balls.map(([x, y]) => [(x - cloudAt.x) * spanM, (y - cloudAt.y) * spanM, 0, H.ballMass * spanM] as const)] } } : worn;
    };
    return joined(balled, [
      ...cloudAlone(spanM, scale, px, where, H.cloud, H.cloudUp),
      { key: 'hail', mesh: () => pieced(H.balls.map(() => hailBallMesh(spanM))), dress: pale, pose: still(), lanes: (moment) => {
        const turn = turnOf(moment.loop, H.balls.length, moment.reduced === true), fallen = turn.along < H.fallBeats ? (turn.along / H.fallBeats) ** 2 : 0.5 + 0.5 * Math.cos((Math.PI * (turn.along - H.fallBeats)) / (1 - H.fallBeats));
        return H.balls.map(([x, y], n) => at(x, y - (turn.index === n ? H.fall * fallen : 0), 0));
      } },
    ], [J.whole, H.ballLook], 0);
  }
  /** Another code's first piece set behind this icon's cloud, a draw of its own, at rest or `live` (a row's `first`: code, times, x, y, z and, where the cut's leans otherwise, degrees of turn). */
  const behind = (F: readonly [string, number, number, number, number, number?], live = false): Piece => set(piecesMade(F[0], spanM * F[1], scale, px, where, ownLight, false)![0], F[1], F[2], F[3], F[4], live, F[5]);
  // Mostly cloudy and Mostly sunny (settings: SUN_BEHIND): the sun of the sun and cloud hour behind the cloudy hour's cloud, each at the cut's size and place; the light slides in the cloud.
  // The night's two and the two storms are rows of the same table: a row's `live` first piece keeps its own motion (Mostly clear night: the moon's gleam crosses) and its `bolt` is the thunder hour's own bolt
  // (times, x, y) with its swelling glow under the cloud; in either the cloud's light stands still, the icon's one motion being the other piece's.
  const B = (SUN_BEHIND as Readonly<Record<string, { first: readonly [string, number, number, number, number, number?]; cloud: number; up: number; x: number; live?: boolean; bolt?: readonly [number, number, number]; frost?: number; look?: readonly [number, number]; list?: readonly [number, number, number] }>>)[code];
  if (B) {
    const bolt = B.bolt, L = where === 'box' ? B.list : undefined, first = behind(L ? [B.first[0], ...L, B.first[4], B.first[5]] : B.first, B.live), cloud = cloudAlone(spanM, scale, px, where, B.cloud, B.up, true, B.x, !B.live && !bolt);
    // A storm's bolt wears the glass of the body behind its cloud (ONE draw of the two, after the cloud's), a line of that glass with the bolt's own light.
    return bolt ? [...cloud, ...joined({ ...first.dress, inner: { own: GLEAM.bolt.own }, milk: frostWide(scale, spanM, spanM * B.frost!).milk }, [first, ...familyPieces('I17', spanM * bolt[0], scale, px, where).filter((piece) => piece.key === 'bolt').map((piece): Piece => heldToHour({ ...piece, pose: still(bolt[1], bolt[2]) }))], [B.look ?? J.amber, where === 'box' ? STORM_BOLT.box : STORM_BOLT.ring], 0)] : [first, ...cloud];
  }
  const U = (UNDER as Readonly<Record<string, { cloud: number; up: number; x?: number; first?: readonly [string, number, number, number, number]; size: number; from?: number; at: readonly (readonly [number, number, (string | number)?])[]; flake?: boolean; drop?: { tall?: number; lean: number; widest?: number; tip?: number; rings?: number; steps?: number; rod?: number; sides?: number; beat?: number } }>>)[code];
  if (U) {
    // A cloud with small things falling under it (settings: UNDER; MOTION 4.4 `flakes`, `pellets`, `beads` at the small size), made as the fog is: the rain hour's cloud at the cut's size and height with the light sliding in it, and the cut's things as one mesh in the frosted glass of thin pieces; on the ring the two are ONE draw, the things in the cloud's own glass, pale by a mass of their own where the cut has them (`withCloud`, settings: RING_JOIN). Each thing is a lane: it comes in at the highest thing's height and falls the kit's fall from there, fading at its foot, begun so far into its period that once a period all stand as the cut has them. A ball falls ever faster, as a drop; a flake at a steady speed, with the sway and a sixth of a turn. A row whose `drop` names `beat` runs its lanes at that period (MOTION 4.5: heavy rain's half beat), not the family's; a `rod` there is a capsule (`tube`), not a tear. A tear's third number is its size, in times the row's (the cut's three drops are of three sizes).
    const top = Math.max(...U.at.map((p) => p[1])), flake = U.flake ? FLAKE.tube / G.crystal.reach : 1, D = U.drop, isDrop = (p: readonly [number, number, (string | number)?]): boolean => D !== undefined && (!U.flake || p[2] !== undefined), per = D?.beat ? (MOTION.loopBars * MOTION.beatsPerBar) / (D.beat * DROPS.cycles * TEAR.times) : 0;
    const made: Piece[] = [
      ...cloudAlone(spanM, scale, px, where, U.cloud, U.up, true, U.x),
      { key: 'under', mesh: () => pieced(U.at.map((p) => (D && isDrop(p) ? (D.rod ? tube([[0, spanM * (D.rod - (p[2] as number) / 2)], [0, spanM * ((p[2] as number) / 2 - D.rod)]], spanM * D.rod, D.sides!) : tearMesh(spanM * D.tall!, { ...TEAR.list.shape, ...D })) : U.flake ? snowMesh((spanM * U.size) / G.crystal.reach, { ...G.crystal, tube: FLAKE.tube, twigs: [] }) : ball(U.size * spanM, 8, 6)))), dress: frostWide(scale, spanM, 2 * U.size * flake * spanM), pose: still(), lanes: (moment) => U.at.map((p) => {
        const [x, y] = p, f = U.flake === true && !isDrop(p), from = per ? TEAR.appear : f ? FLAKE.from : U.from ?? TEAR.from, gone = (top - y) / FALL_SHARE, rest = f ? gone : Math.sqrt(gone), state = tearAt(0, per ? moment.loop * per : moment.lane ?? moment.loop, moment.reduced === true || moment.half === true, { apart: 0, from, phase: from + (1 - from) * rest, rest: per ? 0 : rest }), fall = f ? Math.sqrt(state.fall) : state.fall, size = floored(state.size * fadeAtFoot(fall), per ? Infinity : (D && isDrop(p) ? D.tall! * D.widest! : 2 * U.size) * px) * (D && !D.rod && typeof p[2] === 'number' ? p[2] : 1);
        return size > 0 ? { x: x + (f ? FLAKE.sway * Math.sin(TURN * fall) : D && isDrop(p) ? FALL_SHARE * fall * Math.tan(D.lean) : 0), y: top - FALL_SHARE * fall, z: 0, turn: f ? (TURN / 6) * fall : D && isDrop(p) ? D.lean : 0, size } : null;
      }) },
    ];
    const both = where === 'ring' ? withCloud(made, spanM, scale) : made, F = U.first;
    // A row that names `first` (showers: the sun of the sun and cloud hour) has that code's first piece behind its cloud, a draw of its own, at rest.
    return F ? [behind(F), ...both] : both;
  }
  if (code === 'I24') {
    // Freezing rain (settings: ICICLES; MOTION 4.5, I24, small: one bead runs down the icicles in turn): the cloud, and under it five icicles and the bead as one mesh; on the ring ONE draw with the cloud.
    const I = ICICLES, made: Piece[] = [
      ...cloudAlone(spanM, scale, px, where, I.cloud, I.up, true),
      { key: 'under', mesh: () => pieced([...I.at.map((p) => tearMesh(spanM * p[2], I.shape)), ball(spanM * I.bead, 8, 6)]), dress: frostWide(scale, spanM, I.at[0][2] * I.shape.widest * spanM), pose: still(), lanes: (moment) => {
        const turn = turnOf(moment.loop, I.at.length, moment.reduced === true), p = I.at[turn.index], size = Math.min(1, turn.along / TEAR.appear) * fadeAtFoot(turn.along);
        return [...I.at.map(([x, y, tall]) => at(x, y - tall / 2, 0, 180)), p && size > 0 ? { ...at(p[0], p[1] - p[2] * turn.along, I.before), size } : null];
      } },
    ];
    return where === 'ring' ? withCloud(made, spanM, scale) : made;
  }
  // The showers' moon (settings: SHOWER_MOON): the cut's crescent, the list's clear glass with its lit rim at every place, its bright line wider and warm (settings: RIM_LIGHT.behind).
  if (code === 'crescent') {
    const made = crescentBody(spanM, scale, 'box', SHOWER_MOON.size, SHOWER_MOON);
    return [{ key: 'moon', mesh: made.mesh, dress: { ...made.dress, rimThin: RIM_LIGHT.behind.rimThin, rimTint: RIM_LIGHT.behind.tint }, pose: still() }];
  }
  if (code === 'bow') {
    // The bow of Rain and rainbow (settings: BOW; the showers' row names it its `first`): arcs side by side as one mesh in one warm glass.
    const B = BOW;
    return [{ key: 'bow', mesh: () => merge(Array.from({ length: B.arcs }, (_, n) => tube(Array.from({ length: B.steps + 1 }, (_, k): Point => { const a = (B.from + ((B.to - B.from) * k) / B.steps) * RAD, r = spanM * (B.r - 2 * n * B.tube); return [spanM * B.at[0] + r * Math.cos(a), spanM * B.at[1] + r * Math.sin(a)]; }), spanM * B.tube, B.sides))), dress: { ...pale, absorbPerM: amberDress(scale, 2 * spanM * B.tube, B.across).absorbPerM }, pose: still() }];
  }
  if (code === 'I21' || code === 'I26') {
    // Blizzard (settings: BLIZZARD; MOTION 4.5, I21, small: light runs along the ribbons): the cloud, and under it the three ribbons and the three flakes, a flake three tubes across one another, merged as one mesh (a mesh of pieces holds eight at most); on the ring ONE draw with the cloud (settings: RING_JOIN.looks), pale by one mass of its own at the piece's place, `low` under the icon's middle, so the mass stands under the cloud and not in it.
    // Wind and cloud (settings: WIND_CLOUD; MOTION 4.5, I26, small: light runs along the ribbons) is the same making with its own row: two ribbons, no flake, its passes by the wind as the windy hour's.
    const B: { readonly cloud: number; readonly up: number; readonly x: number; readonly low: number; readonly tube: number; readonly sides: number; readonly passes: number; readonly flakeTube: number; readonly mass?: number; readonly ribbons: readonly NonNullable<Parameters<typeof ribbonPath>[1]>[]; readonly flakes: readonly (readonly number[])[] } = code === 'I21' ? BLIZZARD : WIND_CLOUD, paths = B.ribbons.map((r) => ribbonPath(0, r));
    const made: Piece[] = [
      ...cloudAlone(spanM, scale, px, where, B.cloud, B.up, true, B.x),
      lit({ key: 'ribbons', mesh: () => merge([...paths, ...B.flakes.flatMap((f) => [30, 90, 150].map((deg): Point[] => [-1, 1].map((way): Point => [f[0] + way * f[2] * Math.cos(deg * RAD), f[1] + way * f[2] * Math.sin(deg * RAD)])))].map((path, n) => tube(path.map((p): Point => [p[0] * spanM, (p[1] - B.low) * spanM]), spanM * (n < paths.length ? B.tube : B.flakeTube), B.sides))), dress: pale, pose: still(0, B.low) }, runs(paths, (moment) => B.passes || ribbonPasses(moment.windMph), B.low)),
    ];
    return where === 'ring' ? withCloud(made, spanM, scale, B.mass) : made;
  }
  if (code === 'I33') {
    // Tornado (settings: TORNADO; MOTION 4.5, I33, small: funnel turns): the cloud, and under it the funnel and its rings as one mesh; a light crosses each ring in turn, the funnel's turning; on the ring ONE draw with the cloud, as the blizzard's ribbons are.
    const T = TORNADO, rings = T.rings.map((r): Point[] => [[r[0] - r[2], r[1]], [r[0] + r[2], r[1]]]), under = (path: readonly (readonly number[])[]): Point[] => path.map((p): Point => [p[0] * spanM, (p[1] - T.low) * spanM]);
    const made: Piece[] = [
      ...cloudAlone(spanM, scale, px, where, T.cloud, T.up, true, T.x),
      lit({ key: 'bars', mesh: () => merge([taperTube(under(T.funnel), (u) => spanM * (T.wide[1] + (T.wide[0] - T.wide[1]) * (1 - u) ** 2), T.sides, T.flat), ...rings.map((ring) => tube(under(ring), spanM * T.tube, T.ringSides))]), dress: pale, pose: still(0, T.low, T.behind) }, runs(rings, () => T.turns, T.low)),
    ];
    return where === 'ring' ? withCloud(made, spanM, scale) : made;
  }
  if (code === 'layers') {
    // The three plates lift 1.5 px and settle one after another, bottom to top, the wave once a loop; with the reduced-motion word they are still and a gleam crosses the top plate once per loop (MOTION 5).
    const L = G.layers, top = L.y[L.y.length - 1], gleam = crosses(L.gleam, [[-L.half * 0.7, top], [L.half * 0.7, top]]);
    const lifted = (moment: Moment, back = 0): Pose[] => L.y.map((y, n) => {
      const u = ((((moment.loop - n * L.apart) % 1) + 1) % 1) / L.window, up = moment.reduced || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2;
      return at(0, y + (up * G.liftPx) / moment.px, n * L.tube - back);
    });
    return joined({ ...pale, inner: {} }, [
      lit({ key: 'layers', mesh: () => pieced(L.y.map(() => layerMesh(spanM))), dress: pale, pose: still(), lanes: (moment) => lifted(moment) }, (moment) => (moment.reduced ? gleam(moment) : [])),
      { key: 'layers-plates', mesh: () => pieced(L.y.map(() => layerPlateMesh(spanM))), dress: pale, pose: still(), lanes: (moment) => lifted(moment, G.plate.back) },
    ], [J.line, G.plate.look]);
  }
  return null;
}

/** Where an icon box's middle lies in stage space and how wide its span is there, metres: on the line of sight through the box's middle, `BOX_DISTANCE_M` in front of the camera. */
export function boxInView(frame: WorldFrame, rect: { x: number; y: number; width: number; height: number }, code = ''): { view: [number, number, number]; spanM: number; px: number } {
  const c = frame.camera, d = BOX_DISTANCE_M, px = Math.min(rect.width, rect.height) * (/^I\d\d$/.test(code) ? BOX_FILL.icon : BOX_FILL.glyph);
  const horizonY = c.horizonY ?? frame.format.height / 2;
  return { view: [((rect.x + rect.width / 2 - c.axisX) * d) / c.focalPx, ((horizonY - rect.y - rect.height / 2) * d) / c.focalPx, -d], spanM: (px * d) / c.focalPx, px };
}

/**
 * How far a piece of a code named in ON_SIGHT (settings) leans, metres across and up for each share of the span it stands before its icon's middle: what carries its depth along the line of sight
 * through that middle and not along the camera's own axis, so a bar set before a ball is seen before it wherever the box lies in the frame. `base`, `eye`: the icon's matrix and the camera's. Any other code: none.
 */
export function sightLean(code: string, base: ArrayLike<number>, eye: ArrayLike<number>, spanM: number): [number, number] {
  const toEye = (k: number): number => (eye[12] - base[12]) * base[k] + (eye[13] - base[13]) * base[k + 1] + (eye[14] - base[14]) * base[k + 2];
  const lean = (ON_SIGHT as readonly string[]).includes(code) ? spanM / toEye(8) : 0;
  return [lean * toEye(0), lean * toEye(4)];
}

/** `glass` and `here`: the grades it was drawn at, as shares (1 and 1 at rest; less while it arrives or leaves in a move). */
interface Readout { id: string; code: string; drawn: boolean; scale: Scale | null; px: number; triangles: number; draws: number; glass: number; here: number }

/** A dress for a mirrored mesh: its body's masses change sides with it. */
/** The mirrored glyph is the Moon page's title glyph: its masses change sides with it. Its own fuller shape and silver white light are `MOON_SHAPES.title` and `RIM_LIGHT.title`. */

/** What one thing wears, piece by piece: the mesh and the dress of each of its draws, made when asked. The drawer's own make and the door's (./door.ts) are this one. */
interface Worn { key: string; mesh: () => FamilyMesh; dress: () => GlassDressOptions; /** Its mesh names pieces (the glass's `GlassMesh.piece`): a joined body's does, and a mesh of lanes. */ pieced: boolean }
function wornBy(pieces: readonly Piece[], code: string, ownShare: number, mirrored: boolean, grade: Grade, spanM: number, held: number, forms?: GlassDressOptions['arrival'], fades = false): Worn[] {
  // LAB, road (ii): with `forms` the dress is the one at rest and names the glass's own forming; it is not clouded or thinned here.
  // `fades` (an icon box in a move, settings: BOX_FADE): the dress at rest with the glass's forming named (its own where it names one), so the whole body can be mixed over what is behind it by one share.
  const fit = (worn: GlassDressOptions): GlassDressOptions => (fades ? fadingDress(mirrored ? mirrorDress(worn) : worn) : forms ? { ...(mirrored ? mirrorDress(worn) : worn), arrival: forms } : arrivalDress(mirrored ? mirrorDress(worn) : worn, grade, spanM, held));
  const group = pieces.filter((piece) => piece.join), joint = group[0]?.join;
  // Each piece that stands alone is a draw of its own, in its order; then ONE DRAW of all the pieces that are joined (./join.ts): one mesh, one dress.
  const worn = pieces.filter((piece) => !piece.join).map((piece): Worn => ({ key: piece.key, mesh: () => (mirrored ? mirrorMesh(piece.mesh()) : piece.mesh()), dress: () => fit(heldFire(piece.dress, code, ownShare)), pieced: piece.lanes !== undefined }));
  return joint ? [...worn, { key: 'joined', mesh: () => { const whole = joinMeshes(group.map((piece) => piece.mesh())).mesh; return mirrored ? mirrorMesh(whole) : whole; }, dress: () => fit(heldFire({ ...joint.dress, pieceLook: true }, code, ownShare)), pieced: true }] : worn;
}
/** An icon box at the share the interface hands it (settings: BOX_FADE.cloud; kit/spec/MOTION.md 9.1 at the boxes' size): how far its glass is clear, how far its vapour stands in its outline, and its opacity. At rest all 1. Its opacity IS the share (the words beside it go by the same share, so icon and words go together); over the share's first part, 1 down to `split`, its glass clouds over into the vapour, which stands whole in its outline all the way; coming, the same back. */
export const boxForm = (phase: number): readonly [number, number, number] => { const split = BOX_FADE.cloud.split, p = Math.min(1, Math.max(0, phase)); return [p >= 1 ? 1 : Math.max(0, (p - split) / (1 - split)), 1, p]; };
/** The dress a box wears, at rest and in a move: the dress at rest with the boxes' own forming named (BOX_FADE.cloud.vapour) in place of any it names itself, so every box clouds over alike and thins with its words (a family's own vapour is lit for the ring's size and stays near white on the screen until the share is almost spent). At rest the forming draws nothing: the pixels are the dress's own. */
export const fadingDress = (worn: GlassDressOptions): GlassDressOptions => ({ ...worn, arrival: BOX_FADE.cloud.vapour });
/** Every dress a code can wear at a size, as the door needs them (./door.ts): the recipe at the door's own width for that size, whole or clouded over. Null: a code this folder draws nothing for. */
export function wearOf(code: string, scale: Scale, where: Where, mirrored: boolean, grade: Grade, joined = false): Wear[] | null {
  const px = scale === 'small' ? DOOR.smallPx : DOOR.mediumPx, spanM = px * DOOR.metresAPx;
  const pieces = piecesOf(code, spanM, scale, px, where, 1, joined);
  return pieces && wornBy(pieces, code, 1, mirrored, grade, spanM, px).map((one) => ({ opts: one.dress(), pieced: one.pieced }));
}
/** A thing in the middle of its arrival, clouded over: the grade the door asks the ring's bodies' programs at (any grade whose glass is not clear names the same options). */
export const CLOUDED: Grade = { glass: 0, here: ARRIVAL.levels };

/** How far the door is with a dress's programs (workshop: `warmOne`): its own door's, a pass of those asked at a time (`own` and the numbers after it), then the two a body that is not whole is drawn by. */
const WARM = { own: 0, glass: 3, mirror: 4, done: 5 } as const;
/** The door's draws at a size of nothing: a place that is no place, and a camera none of whose numbers reaches a pixel. */
const nothing = new Matrix4().makeScale(0, 0, 0), nowhere = new Camera();
const labScale = new Matrix4(); // LAB (D1781): the puff's size
/** LAB (D1804 (6)): the puff cell's numbers. `least`: the body's size at its smallest, as a share of the SMALLER of the two hours' rest sizes; `mix`: the share of the way, about its half, in which no glass stands; `cross`: the share of the way, about its half, in which the one vapour's outline goes from the leaving hour's to the arriving one's (0.133 of a way of 60 frames is 8 frames: 2 in which the leaving body and the one vapour stand as one, 4 in which the outline goes over, 2 in which the vapour and the arriving body stand as one); `edge`: the share of the cross at each end in which the body and the one vapour stand together. */
const PUFF_CELL = { least: 0.65, mix: 0.34, cross: 0.133, edge: 0.25 } as const;
/** LAB (D1846 (2)): the rim cell, the puff cell's next form: the leaving icon keeps its glass rim while its body clouds, and no flat shape is drawn. `clear`: the least share of clear glass a body is clouded to (its rim and lines stand at that share; 0 was the puff cell, a body of vapour alone); `least`: the body's size at its smallest, as a share of the smaller of the two rest sizes; `mix` and `cross` as PUFF_CELL's: through `cross` of the way about its half the arriving body is mixed over the leaving one (the first half of it) and the leaving one is let go under it (the second half), each a whole body of clouded glass with its rim, so the seat holds a whole body at every frame. */
const RIM_CELL = { clear: 0.5, least: 0.8, mix: 0.34, cross: 0.133 } as const;
/** LAB (D1804 (6)): the size a puffed hour is drawn at: 1 at rest, and at `labPuff` 1 the size at which its body is `labLeast` of the smaller of the two bodies (its own, `labMe`, and the other's, `labOther`: the seats their unseen draws keep). */
function puffSize(values: Record<string, unknown>): number {
  if (typeof values.labPuff !== 'number') return 1;
  const me = labFields.get(labSeats.get(String(values.labMe))?.key ?? ''), other = labFields.get(labSeats.get(String(values.labOther))?.key ?? ''), least = typeof values.labLeast === 'number' ? values.labLeast : PUFF_CELL.least;
  return 1 - (1 - least * (me && other ? Math.min(1, other.boxM / me.boxM) : 1)) * values.labPuff;
}

function workshop(context: PartContext) {
  // `held`: the door made it or found it for the frame at rest, and it is kept whatever else is made, until the door is met anew. `warm`: the door has had all its programs made.
  const kept = new Map<string, { dress: GlassDress; triangles: number; drawn: number; held: boolean; warm: number; name: string; forms: boolean; /** LAB (way B): the mesh's own box across, least and most x then y. */ box: readonly [number, number, number, number] }>();
  const recipes = new Map<string, Piece[] | null>();
  const model = new Matrix4(), local = new Matrix4(), turn = new Matrix4(), lanes = new Map<number, Matrix4[]>();
  let frameNo = 0;
  // THE DOOR (./door.ts). `dry`: the drawer's own draw of the frame at rest is being walked for the door, and nothing is drawn: a thing it needs is made, `room` of them a walk, and held.
  let dry: { room: number } | null = null, shut = false, next = 0;
  // A program's holder: a dress of one face that is never drawn, kept for as long as the drawer, so a program made behind the preloader is never let go and made again.
  const holders = new Map<string, { dress: GlassDress; warm: number; forms: boolean }>();
  /**
   * ONE PROGRAM of a dress made, the next it lacks; false when it lacks none. First the dress's own door, a program a
   * call (the glass's `warmBuffers`). Then, for a dress that names `arrival`: the glass draws such a body mixed over
   * what is behind it while it is not whole, and three.js keeps a program of its own for a material that blends; the
   * dress's own door makes the whole body's alone. So the door draws it once not whole in `glass` and once in
   * `mirror`, at a size of nothing (no pixel is touched, nothing cleared), and hands it back whole.
   * THE PASSES ASKED (`asked`; the lead's ruling of Dec 7, 2026, 11:23 AM MT): the glass is asked only for the passes a
   * frame of the part can draw it in (the glass's `warmBuffers(pass)`; settings: RING_PASSES); a program no page can
   * draw is not made at all.
   */
  let asked: readonly string[] = GLASS_PASSES;
  const warmOne = (one: { dress: GlassDress; warm: number; forms: boolean }): boolean => {
    if (one.warm === WARM.done) return false;
    if (one.warm < WARM.glass) { if (!one.dress.warmBuffers(asked[one.warm])) one.warm = one.warm + 1 < asked.length ? one.warm + 1 : one.forms ? WARM.glass : WARM.done; return true; }
    const keep = context.renderer.autoClear;
    context.renderer.autoClear = false;
    try { one.dress.arrival(0, 1, DOOR.through); /* its glass not begun: the grown ring reaches nothing there, so the door stays one draw a call (fault 374) */ one.dress.draw({ name: one.warm === WARM.glass ? 'glass' : 'mirror', camera: nowhere }, nothing); one.dress.arrival(1, 1, 1); } finally { context.renderer.autoClear = keep; }
    one.warm = one.warm === WARM.glass && asked.includes('mirror') ? WARM.mirror : WARM.done;
    return true;
  };
  /** The dress of `key`, made where there is none. In a walk for the door: null where the walk's room is spent, and nothing is to be drawn. */
  const wear = (key: string, mesh: () => FamilyMesh, dress: () => GlassDressOptions) => {
    let one = kept.get(key);
    if (!one) {
      if (dry) { if (dry.room === 0) return null; dry.room -= 1; }
      const made = mesh(), opts = dress(), box: [number, number, number, number] = [Infinity, -Infinity, Infinity, -Infinity];
      { const lab = globalThis as { __labMade?: string[] }; if (lab.__labMade) lab.__labMade.push(key); } // LAB: what is made in a frame, by key
      for (let v = 0; v < made.positions.length; v += 3) { box[0] = Math.min(box[0], made.positions[v]!); box[1] = Math.max(box[1], made.positions[v]!); box[2] = Math.min(box[2], made.positions[v + 1]!); box[3] = Math.max(box[3], made.positions[v + 1]!); }
      one = { dress: dressGlass(context.renderer, made, opts), triangles: triangleCount(made), drawn: frameNo, held: false, warm: WARM.own, name: programName({ opts, pieced: made.piece !== undefined }), forms: opts.arrival !== undefined, box };
      kept.set(key, one);
    }
    if (dry) one.held = true; else one.drawn = frameNo;
    return dry ? null : one;
  };
  return {
    next() {
      frameNo += 1;
      if (kept.size <= KEPT_DRESSES) return;
      for (const [key, one] of kept) if (!one.held && one.drawn < frameNo - 1) { one.dress.dispose(); kept.delete(key); }
      recipes.clear();
    },
    /** True while the drawer's draw is walked for the door: the drawer writes nothing down and enters no light. */
    get dry() { return dry !== null; },
    /**
     * ONE PIECE OF THE DOOR'S WORK, by count and by no clock; true while a piece is left. In this order: a dress the
     * frame at rest needs (`walk`: the drawer's own draw of that frame, walked dry; none where no frame has been
     * handed yet); a program of one of those dresses, with its mesh's buffers (the dress's own door); one of `all`,
     * the dresses this drawer can ever wear, looked at, and a holder made where its programs have none yet; a
     * program of a holder. A piece is one dress made, one program made, or one of `all` looked at.
     */
    door(walk: (() => void) | null, all: readonly (() => readonly Wear[] | null)[], passes: readonly string[] = GLASS_PASSES): boolean {
      asked = passes;
      // Met again after it said no more (the world meets every part again after a change of layout): what was held for the old frame is let go.
      if (shut) { shut = false; next = 0; for (const one of kept.values()) one.held = false; }
      if (walk) {
        const walked = { room: 1 };
        dry = walked;
        try { walk(); } finally { dry = null; }
        if (walked.room === 0) return true;
        for (const one of kept.values()) if (one.held && warmOne(one)) return true;
      }
      const known = new Set<string>(holders.keys());
      for (const one of kept.values()) if (one.held) known.add(one.name);
      // At most DOOR.looks of `all` are looked at in a call, so a call is short where nothing is left to make.
      for (let looked = 0; next < all.length; next += 1, looked += 1) {
        if (looked === DOOR.looks) return true;
        for (const wear of all[next]!() ?? []) {
          const name = programName(wear);
          if (known.has(name)) continue;
          holders.set(name, { dress: dressGlass(context.renderer, holderMesh(wear.pieced), wear.opts), warm: WARM.own, forms: wear.opts.arrival !== undefined });
          return true;
        }
      }
      for (const one of holders.values()) if (warmOne(one)) return true;
      shut = true;
      return false;
    },
    /** What the door holds: the dresses kept for the frame at rest, and the programs' holders. */
    doorInfo: () => ({ held: [...kept.values()].filter((one) => one.held).length, holders: holders.size, shut }),
    /** LAB (D1325): the one vapour between two hours of a seat (their ids), `t` of the way from the first's outline to the second's, at `opacity`. */
    pillow(pass: PartPass, from: string, to: string, t: number, opacity: number, sa = 1, sb = 1, swell: number = LAB_FIELD.swell): boolean {
      const a = labSeats.get(from), b = labSeats.get(to), oa = a && labOutlines.get(a.key), ob = b && labOutlines.get(b.key);
      if (!a || !b || !oa || !ob || opacity <= 0) return false;
      if ((globalThis as { __labField?: boolean }).__labField) { // LAB (D1343, third): the level line of the two hours' soft fields, one quad
        const fa0 = labFields.get(a.key), fb0 = labFields.get(b.key), frame = glassOfFrame(context.renderer);
        if (!fa0 || !fb0 || !frame || pass.name === 'glass-back') return false; // once a frame before the eye, once in the mirror
        const fa = { data: fa0.data, boxM: fa0.boxM * sa, ox: fa0.ox * sa, oy: fa0.oy * sa }, fb = { data: fb0.data, boxM: fb0.boxM * sb, ox: fb0.ox * sb, oy: fb0.oy * sb }; // LAB (D1804 (6)): each hour's field at the size its body is drawn at
        const quad = (fieldQuad ??= labFieldQuad()), tex = (key: string, data: Uint8Array): DataTexture => { let one = fieldTex.get(key); if (!one) { one = fieldTexture(data); fieldTex.set(key, one); } return one; };
        if (quad.held !== frame) { Object.assign(quad.material.uniforms, frame); quad.material.needsUpdate = true; quad.held = frame; }
        const w = Math.min(1, Math.max(0, t)), e = w * w * (3 - 2 * w), side = 2 * Math.max(Math.abs(fa.ox) + fa.boxM / 2, Math.abs(fa.oy) + fa.boxM / 2, Math.abs(fb.ox) + fb.boxM / 2, Math.abs(fb.oy) + fb.boxM / 2), u = quad.material.uniforms;
        u.uVapourNight = (frame as unknown as Record<string, { value: unknown }>).uVapourNight!; // LAB (the night vapour cell, the lead's D1646): the frame's own night line, the very object WORLD's frame keeps (src/world/pipeline.ts), so the quad's vapour pales by night as the bodies' does
        u.uA!.value = tex(a.key, fa.data); u.uB!.value = tex(b.key, fb.data);
        (u.uMix!.value as Vector4).set(e, 0.5 - swell * 4 * e * (1 - e), LAB_FIELD.edge, opacity);
        (u.uBox!.value as Vector4).set(1 / fa.boxM, 1 / fb.boxM, Math.min(fa.boxM, fb.boxM) / LAB_FIELD.cells, LAB_FIELD.dome); (u.uOff!.value as Vector4).set(fa.ox, fa.oy, fb.ox, fb.oy);
        (u.uVap!.value as Vector4).set(FAMILY_ARRIVAL.fill[0] * LAB_FIELD.level, FAMILY_ARRIVAL.sun * LAB_FIELD.level, LAB_FIELD.shade, side);
        const fx = pass.frame.camera.position[0] - a.at[0], fy = pass.frame.camera.position[1] - a.at[1], fz = pass.frame.camera.position[2] - a.at[2], lift = (LAB_FIELD.lift * a.spanM) / (Math.hypot(fx, fy, fz) || 1);
        quad.mesh.position.set(a.at[0] + (b.at[0] - a.at[0]) * e + fx * lift, a.at[1] + (b.at[1] - a.at[1]) * e + fy * lift, a.at[2] + (b.at[2] - a.at[2]) * e + fz * lift);
        context.renderer.render(quad.scene, pass.camera);
        return true;
      }
      const step = Math.round(Math.min(1, Math.max(0, t)) * LAB_OUTLINE.steps), u = step / LAB_OUTLINE.steps, e = u * u * (3 - 2 * u), span = a.spanM + (b.spanM - a.spanM) * e;
      const one = wear(`pillow|${a.key}|${b.key}|${step}`, () => { const r = new Float32Array(oa.r.length); for (let i = 0; i < r.length; i++) r[i] = oa.r[i]! + (ob.r[i]! - oa.r[i]!) * e; return pillowMesh(r, LAB_OUTLINE.thick * span, LAB_OUTLINE.rings); }, () => ({ ...a.dress(), ...mistDress(a.spanM / 2) }));
      if (!one) return false;
      one.dress.arrival(0, 1, opacity);
      const dx = pass.frame.camera.position[0] - a.at[0], dy = pass.frame.camera.position[1] - a.at[1], dz = pass.frame.camera.position[2] - a.at[2], near = (LAB_OUTLINE.lift * span) / (Math.hypot(dx, dy, dz) || 1);
      model.makeTranslation(a.at[0] + (b.at[0] - a.at[0]) * e + oa.cx + (ob.cx - oa.cx) * e + dx * near, a.at[1] + (b.at[1] - a.at[1]) * e + oa.cy + (ob.cy - oa.cy) * e + dy * near, a.at[2] + (b.at[2] - a.at[2]) * e + dz * near);
      return one.dress.draw(pass, model);
    },
    /** Draws one small thing whose middle and facing are `base`. */
    draw(pass: PartPass, base: Matrix4, id: string, code: string, boxM: number, px: number, where: Where = 'box', mirrored = false, grade: Grade = WHOLE, joined = false, rays = 1, form?: readonly [number, number, number], boxForms?: readonly [number, number, number], half = false): Readout {
      const spanM = mirrored ? boxM * TITLE_GLYPH.share : boxM;
      const scale: Scale = px <= SMALL_PX ? 'small' : 'medium';
      // The half sun's own light is held to the hour (./ownlight.ts): under the sun height it was fit at it is drawn in levels, each its own recipe and dress; at that height and over, the key is the one it always had.
      const own = Math.round(((OWN_LIGHT.codes as readonly string[]).includes(code) ? ownLightLevel(pass.shared.light?.sunAltitudeDeg) : OWN_LIGHT.levels) * labLift); // LAB: `labLift`, 1 but for a ring's hour the NOW mark passes under
      // What is kept is made with the stepped width, which stands in its key (settings: KEPT_PX_STEP).
      const held = heldPx(px);
      const sized = `${code}|${scale}|${where}|${mirrored ? 'm' : ''}|${Math.round(spanM * MICRO)}|p${held}${own !== OWN_LIGHT.levels ? `|o${own}` : ''}${joined ? '|j' : ''}${rays !== 1 ? `|r${rays}` : ''}`, side = mirrored ? -1 : 1;
      if (!recipes.has(sized)) recipes.set(sized, piecesOf(code, spanM, scale, held, mirrored && (code === 'clear-night' || code === 'I06') ? 'title' : where, own / OWN_LIGHT.levels, joined, rays));
      const pieces = recipes.get(sized);
      // AN ICON BOX IN A MOVE (settings: BOX_FADE): `boxForms` is its glass, vapour and opacity, unstepped (boxForm); it is drawn in its one dress, which clouds over and thins by them (the glass's forming).
      // ONE DRESS AT REST AND IN A MOVE (fault 440's programs; the lead's word of Dec 11, 2026, 4:41 PM MT: 105 programs behind the preloader against 94): a thing handed its fade (an icon box) wears the fading dress always, told a share of 1 at rest, so a box has one program a dress and not three (at rest, clouded, fading).
      const fading = boxForms !== undefined, shares = boxForms ? { glass: boxForms[0], here: boxForms[1] } : sharesOf(grade);
      if (!pieces) return { id, code, drawn: false, scale: null, px, triangles: 0, draws: 0, ...shares };
      // A thing in a move wears its dress at the grade it is handed (./arrival.ts); at rest the key and the dress are the ones it always had.
      // WAY B (LAB): `form` is the hour's glass, vapour and opacity as the stage hands them, unstepped; its dresses are the ones at rest with the glass's own forming named (`mistDress`), set before each draw.
      const forms = form ? mistDress(spanM / 2).arrival : undefined, worn = wornBy(pieces, code, own / OWN_LIGHT.levels, mirrored, form || fading ? WHOLE : grade, spanM, held, forms, fading), dressed = worn.map((one) => wear(`${sized}|${one.key}${fading ? '|fd' : form ? '|f' : gradeKey(grade)}`, one.mesh, one.dress));
      if (dry) return { id, code, drawn: false, scale, px, triangles: 0, draws: 0, ...shares };
      // The line by night (settings: NIGHT_LINE, MOON_LINE): the glass's own line times a number of the sun's height, exactly 1 from the horizon up.
      const times = nightLine(code, mirrored ? 'title' : where, pass.shared.light?.sunAltitudeDeg as number); if (times) dressed.forEach((one, n) => { if ((MOON_LINE.behind[code] ?? worn[n].key) === worn[n].key) one?.dress.rimTimes(times); });
      // The moon and cloud hour by night (settings: NIGHT_HOUR): its moon by the night moon's number, its cloud by its own, each draw by its key.
      if (code === NIGHT_HOUR.code && !mirrored) dressed.forEach((one, n) => one?.dress.rimTimes(nightHourLine(worn[n].key, where, pass.shared.light?.sunAltitudeDeg as number)));
      const start = startOf(context.seed, id), loop = loopOf(pass.frame.motionBars, start), fixed = loopOf(TEAR.still, start);
      const moment: Moment = { loop, lane: loop - fixed + fixed / TEAR.times, px, windMph: pass.frame.air.windMph, reduced: pass.frame.reducedMotion, ...(half ? { half } : {}), ownShare: ownShareOf(pass.shared.light?.sunAltitudeDeg), sunDeg: pass.shared.light?.sunAltitudeDeg };
      let triangles = 0, draws = 0;
      const shift = mirrored ? TITLE_GLYPH.left * boxM : 0;
      const lean = sightLean(code, base.elements, pass.camera.matrixWorld.elements, spanM);
      const stand = (into: Matrix4, pose: Pose, shifted = true): Matrix4 => into.makeTranslation(side * pose.x * spanM - (shifted ? shift : 0) + lean[0] * pose.z, pose.y * spanM + lean[1] * pose.z, pose.z * spanM).multiply(turn.makeRotationZ(side * pose.turn)).multiply(turn.makeScale(pose.size, pose.size, pose.size));
      const sided = (lights: GlassInnerLight[]): GlassInnerLight[] => (mirrored ? lights.map((light) => ({ ...light, at: [-light.at[0], light.at[1], light.at[2]] as const, ...(light.along ? { along: [-light.along[0], light.along[1], light.along[2]] as const } : {}) })) : lights);
      const alone = pieces.filter((piece) => !piece.join), joint = pieces.find((piece) => piece.join)?.join;
      if (where === 'ring' && ((globalThis as { __labSwap?: { pillow?: boolean; puff?: boolean } }).__labSwap?.pillow || (globalThis as { __labSwap?: { puff?: boolean } }).__labSwap?.puff || (globalThis as { __labSwap?: { rim?: boolean } }).__labSwap?.rim)) { // LAB (D1325): the hour's outline and its place, kept for the one vapour
        if (!labOutlines.has(sized)) {
          const pts: number[] = [];
          const tris: number[] = [];
          const take = (mesh: FamilyMesh, place: (v: number) => Matrix4 | null): void => { const seen: ([number, number] | null)[] = []; for (let v = 0; v < mesh.positions.length; v += 3) { const m = place(v / 3); if (!m) { seen.push(null); continue; } const e = m.elements, a0 = mesh.positions[v]!, b0 = mesh.positions[v + 1]!, c0 = mesh.positions[v + 2]!, x = e[0]! * a0 + e[4]! * b0 + e[8]! * c0 + e[12]!, y = e[1]! * a0 + e[5]! * b0 + e[9]! * c0 + e[13]!; pts.push(x, y); seen.push([x, y]); } for (let i = 0; i < mesh.indices.length; i += 3) { const p0 = seen[mesh.indices[i]!], p1 = seen[mesh.indices[i + 1]!], p2 = seen[mesh.indices[i + 2]!]; if (p0 && p1 && p2) tris.push(p0[0], p0[1], p1[0], p1[1], p2[0], p2[1]); } };
          alone.forEach((piece, n) => { const pose = piece.lanes ? null : piece.pose(moment); if (!pose || !(pose.size > 0)) return; const m = stand(new Matrix4(), pose); take(worn[n]!.mesh(), () => m); });
          if (joint) {
            const anchor = pieces.find((piece) => piece.join?.anchor)?.pose(moment) ?? null, list: (Matrix4 | null)[] = [];
            for (const piece of pieces) if (piece.join) { const own = piece.lanes ? piece.lanes(moment) : [piece.pose(moment)]; for (const pose of own) { const p = against(pose, anchor); list.push(piece.lanes || !p || !(p.size > 0) ? null : stand(new Matrix4(), p, !anchor)); } }
            if (anchor) { const lead = stand(new Matrix4(), { ...anchor, turn: 0, size: 1 }); list.forEach((m) => m?.premultiply(lead)); }
            const mesh = worn[alone.length]!.mesh(); take(mesh, (v) => list[Math.round(mesh.piece?.[v] ?? 0)] ?? null);
          }
          let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
          for (let k = 0; k < pts.length; k += 2) { x0 = Math.min(x0, pts[k]!); x1 = Math.max(x1, pts[k]!); y0 = Math.min(y0, pts[k + 1]!); y1 = Math.max(y1, pts[k + 1]!); }
          let sx = 0, sy = 0; for (let k = 0; k < pts.length; k += 2) { sx += pts[k]!; sy += pts[k + 1]!; }
          const N = LAB_OUTLINE.bins, r = new Float32Array(N), cx = pts.length ? sx / (pts.length / 2) : 0, cy = pts.length ? sy / (pts.length / 2) : 0; void x0; void x1; void y0; void y1;
          for (let k = 0; k < pts.length; k += 2) { const dx = pts[k]! - cx, dy = pts[k + 1]! - cy, bin = ((Math.round((Math.atan2(dy, dx) / (2 * Math.PI)) * N) % N) + N) % N; r[bin] = Math.max(r[bin]!, Math.hypot(dx, dy)); }
          { /* a bin no point fell in takes its reach from the nearest bins that hold one, by the angle between them; then the reach is evened over `even` bins a side (no spike a bin wide) */ const held = r.map((v) => (v > 0 ? 1 : 0)), was = r.slice(); if (held.some((h) => h > 0)) for (let i = 0; i < N; i++) if (!held[i]) { let lo = 1, hi = 1; while (!held[(i + N - lo) % N]) lo++; while (!held[(i + hi) % N]) hi++; r[i] = (was[(i + N - lo) % N]! * hi + was[(i + hi) % N]! * lo) / (lo + hi); } const full = r.slice(), E = LAB_OUTLINE.even; for (let i = 0; i < N; i++) { let sum = 0; for (let k = -E; k <= E; k++) sum += full[(i + N + k) % N]!; r[i] = sum / (2 * E + 1); } }
          labOutlines.set(sized, { r, cx, cy });
          { const side = Math.max(x1 - x0, y1 - y0, spanM * LAB_FIELD.least) * LAB_FIELD.box, ox = (x0 + x1) / 2, oy = (y0 + y1) / 2; labFields.set(sized, { data: fieldOf(tris, side, ox, oy), boxM: side, ox, oy }); }
        }
        labSeats.set(id, { key: sized, at: [base.elements[12]!, base.elements[13]!, base.elements[14]!], spanM, dress: worn[0]!.dress });
        if (labOutlineOnly) return { id, code, drawn: false, scale, px, triangles: 0, draws: 0, ...shares };
      }
      // WAY B (LAB; the lead's order of Dec 9, 2026, 3:40 PM MT, 3, and cell 2 of 4:34 PM MT): the vapour an hour forms from is a body of its own, ONE soft ball over the hour's own standing bodies (the box of their meshes where they stand; the falling things left out; the hour's box where every piece is joined), drawn before them and mixed over what stands behind it (the tube, whole). It covers from its first frame and comes by growing from a point (`grow`: whole at 1 / grow of the vapour's share), so the tube's lines are under its cover wherever it is; it stays whole until the hour's glass is `stay` of the way and goes over the rest, drawing in to `ends` of its size as it thins, so the lines are not bared between a thinning ball and a thin body. The hour's bodies inside it come by their glass alone (BODY_FORMS).
      // The key's way for the mist's lit side, in steps of an eighth a part (a mesh a step, as the ring's core has one a step of the sun's way).
      const sunWay3 = pass.shared.light?.sunDirection, keyWay: readonly [number, number, number] | null = form && sunWay3 ? [Math.round(sunWay3[0] * 8), Math.round(sunWay3[1] * 8), Math.round(sunWay3[2] * 8)] : null;
      // THE RING IN A MOVE, UNSTEPPED (settings: RING_SMOOTH): an hour forms inside its own outline, by its own dresses with the forming named (their programs are the door's: no program in a move), handed the stage's glass and vapour as they are. The mist of its own (a mesh more and a program more) stands for the lab alone (`__labRoad` 'B').
      const misted = LAB_ROAD() === 'B';
      let mistOf: { mx: number; my: number; size: number; left: number; over: number; least: number; shadeTo: number; litFrom: number } | null = null;
      if (form) {
        const look = { ...RING_FORM, ...LAB_PUFF() }, to = [Infinity, -Infinity, Infinity, -Infinity];
        alone.forEach((piece, n) => { const box = dressed[n]?.box, pose = piece.lanes ? null : piece.pose(moment); if (box && pose) for (let k = 0; k < 4; k++) to[k] = (k % 2 ? Math.max : Math.min)(to[k]!, (k < 2 ? pose.x : pose.y) * spanM + box[k]! * pose.size); });
        if (to[0]! > to[1]!) { to[0] = to[2] = -spanM / 2; to[1] = to[3] = spanM / 2; }
        // CELL 3 (the lead's ruling of Dec 9, 2026, 5:26 PM MT): the mist takes the hour's own outline, not a ball: each standing body's own mesh once more, a little larger about the hour's middle (`over`), wearing the body's own dress with the cover alone (so it has the body's lit side and shaded side, and its outline is soft by the face's turn), drawn before the bodies and writing no depth. It covers whole from its first frame, growing from the hour's middle, and has gone by `gone` of the hour's glass.
        const mx = (to[0]! + to[1]!) / 2, my = (to[2]! + to[3]!) / 2, g = Math.min(1, form[1] * look.grow), grown = g * g * (3 - 2 * g), gone = Math.min(1, Math.max(0, (form[0] - look.stay) / (look.gone - look.stay))), left = 1 - gone * gone * (3 - 2 * gone), size = grown * (look.ends + (1 - look.ends) * left);
        if (misted && grown > 0 && form[0] < look.gone) mistOf = { mx, my, size, left, over: look.over, least: look.least, shadeTo: look.shadeTo, litFrom: look.litFrom };
        if (misted && grown > 0 && form[0] < look.gone) alone.forEach((piece, n) => {
          const pose = piece.lanes ? null : piece.pose(moment), mist = pose && wear(`mist|${sized}|${worn[n]!.key}|${keyWay}|${JSON.stringify(LAB_PUFF() ?? 0)}`, () => mistMesh(worn[n]!.mesh(), look.over * spanM, keyWay, look.least, look.shadeTo, look.litFrom), () => ({ ...worn[n]!.dress(), ...mistDress(spanM / 2) }));
          if (!pose || !mist) return;
          stand(local, pose);
          mist.dress.arrival(0, 1, form[2] * left);
          model.multiplyMatrices(base, turn.makeTranslation(mx * (1 - size), my * (1 - size), 0)).multiply(turn.makeScale(size, size, size)).multiply(local);
          if (piece.faced) model.multiply(turn.makeRotationY(Math.atan(lean[0] / spanM)));
          if (mist.dress.draw(pass, model)) draws += 1;
        });
      }
      alone.forEach((piece, n) => {
        const one = dressed[n]!;
        // The body's own lights for this draw, in its own space (a mirrored body's change sides with it).
        // In a move they go with the glass alone: a body that only thins keeps them, for without them the glass stands darker than the sky behind it.
        if (form) one.dress.arrival(form[0], !misted ? form[1] : Math.min(1, form[0] * RING_FORM.inside) /* way B: inside its own outline the body's own cover takes the mist's place as the glass comes, so the tube's lines stay under a whole cover there */, form[2] * (piece.seeThrough ?? 1)); else if (boxForms) one.dress.arrival(boxForms[0], boxForms[1], boxForms[2] * (piece.seeThrough ?? 1)); else if (piece.seeThrough !== undefined && piece.dress.arrival) one.dress.arrival(1, 1, piece.seeThrough);
        if (piece.lights) { const lights = isWhole(grade) || form || fading /* way B: the body comes by its glass alone, mixed over the ball, so its lights are not thinned a second time (it stood darker than the ball) */ ? piece.lights(moment) : piece.lights(moment).map((light) => ({ ...light, amount: light.amount * shares.glass })); one.dress.inner(sided(lights)); }
        if (piece.lanes) {
          // A mesh of pieces: one draw, a place a piece; a piece that is not out is hidden by a scale of 0.
          const poses = piece.lanes(moment);
          let places = lanes.get(poses.length), out = 0;
          if (!places) { places = poses.map(() => new Matrix4()); lanes.set(poses.length, places); }
          poses.forEach((pose, n) => { if (pose && pose.size > 0) { stand(places![n], pose); out += 1; } else places![n].makeScale(0, 0, 0); });
          if (out === 0) return;
          triangles += one.triangles;
          if (one.dress.draw(pass, base, places)) draws += 1;
          return;
        }
        const pose = piece.pose(moment);
        if (!pose) return;
        model.multiplyMatrices(base, stand(local, pose));
        // A part moon's pearl is turned to the eye about the upright (as the family's drawer turns its own, `towardEye`): unturned, the list's half read as a crescent from where its box stands.
        if (piece.faced) model.multiply(turn.makeRotationY(Math.atan(lean[0] / spanM)));
        triangles += one.triangles;
        if (one.dress.draw(pass, model)) draws += 1;
      });
      if (joint) {
        // ONE DRAW of all the pieces that are joined (./join.ts), after those that stand alone: one mesh, one dress, a place and a look for each piece; the lights of every piece are the body's.
        const one = dressed[alone.length]!;
        const anchor = pieces.find((piece) => piece.join?.anchor)?.pose(moment) ?? null, poses: (Pose | null)[] = [], looks: (readonly [number, number])[] = [], lights: GlassInnerLight[] = [];
        for (const piece of pieces) if (piece.join) {
          const own = piece.lanes ? piece.lanes(moment) : [piece.pose(moment)];
          for (const pose of own) { poses.push(against(pose, anchor)); looks.push(piece.join?.look ?? joint.look); }
          if (form) one.dress.arrival(form[0], !misted ? form[1] : Math.min(1, form[0] * RING_FORM.inside), form[2] * (piece.seeThrough ?? 1)); else if (boxForms) one.dress.arrival(boxForms[0], boxForms[1], boxForms[2] * (piece.seeThrough ?? 1)); else if (piece.seeThrough !== undefined && joint.dress.arrival) one.dress.arrival(1, 1, piece.seeThrough);
          if (piece.lights && (piece.lanes || own[0])) for (const light of piece.lights(moment)) lights.push(lightIn(light, piece.lanes ? null : against(own[0], anchor), anchor, spanM));
        }
        if (joint.dress.inner) one.dress.inner(sided(isWhole(grade) || form || fading ? lights : lights.map((light) => ({ ...light, amount: light.amount * shares.glass }))));
        let places = lanes.get(poses.length), out = 0;
        if (!places) { places = poses.map(() => new Matrix4()); lanes.set(poses.length, places); }
        poses.forEach((pose, n) => { if (pose && pose.size > 0) { stand(places![n], pose, !anchor); out += 1; } else places![n].makeScale(0, 0, 0); });
        // WAY B (LAB, cell 3; the lead's bar of Dec 9, 2026, 5:58 PM MT): bodies that are one draw have ONE mist round the group: the joined mesh once more as its mist, the falling pieces left out (a place of no size), drawn before the group.
        if (form && out > 0 && mistOf && mistOf.size > 0) {
          const mist = wear(`mist|${sized}|${worn[alone.length]!.key}|${keyWay}|${JSON.stringify(LAB_PUFF() ?? 0)}`, () => mistMesh(worn[alone.length]!.mesh(), mistOf.over * spanM, keyWay, mistOf.least, mistOf.shadeTo, mistOf.litFrom), () => ({ ...worn[alone.length]!.dress(), ...mistDress(spanM / 2) }));
          if (mist) {
            let at = 0; const still = places.map((place) => place.clone());
            for (const piece of pieces) if (piece.join) { const count = piece.lanes ? piece.lanes(moment).length : 1; if (piece.lanes) for (let k = 0; k < count; k++) still[at + k]!.makeScale(0, 0, 0); at += count; }
            mist.dress.arrival(0, 1, form[2] * mistOf.left);
            model.multiplyMatrices(base, turn.makeTranslation(mistOf.mx * (1 - mistOf.size), mistOf.my * (1 - mistOf.size), 0)).multiply(turn.makeScale(mistOf.size, mistOf.size, mistOf.size));
            if (anchor) model.multiply(stand(local, { ...anchor, turn: 0, size: 1 }));
            if (mist.dress.draw(pass, model, still, looks)) draws += 1;
          }
        }
        if (out > 0) { triangles += one.triangles; if (one.dress.draw(pass, anchor ? model.multiplyMatrices(base, stand(local, { ...anchor, turn: 0, size: 1 })) : base, places, looks)) draws += 1; }
      }
      return { id, code, drawn: true, scale, px, triangles, draws, ...shares };
    },
    plain(pass: PartPass, key: string, make: () => FamilyMesh, dress: GlassDressOptions, at: Matrix4, forming?: readonly [number, number, number], lights?: readonly GlassInnerLight[]): void {
      const one = wear(key, make, () => dress);
      if (one && forming) one.dress.arrival(...forming);
      if (one && lights) one.dress.inner(lights);
      one?.dress.draw(pass, at);
    },
    dispose() { for (const one of kept.values()) one.dress.dispose(); for (const one of holders.values()) one.dress.dispose(); kept.clear(); holders.clear(); recipes.clear(); },
  };
}

/** The icon boxes the frame gives; in the lab view of capture (`diag=small-lab`), with none of them given, the ten of Desktop Now at their measured places. `over`: the box stands on a panel of the interface (the interface's own word, `WorldIcon.panel`), so it is drawn in the pass after the panels (`over-glass`), where the glass behind it is the panel's. */
export function boxesOf(frame: WorldFrame, atRest = false): { id: string; code: string; rect: { x: number; y: number; width: number; height: number }; phase: number; mirrored: boolean; over?: boolean }[] {
  // `atRest` (the door, ./door.ts): every box the frame gives as it will stand when it has arrived, the ones not yet there too.
  const given = frame.icons.filter((icon) => draws(icon.code) && (atRest || icon.phase > 0));
  // The lab view of the 22 glyphs (settings: GLYPH_LAB_VIEW): its own grid, whatever the frame gives.
  if (frame.format.diagnostic === GLYPH_LAB_VIEW) return GLYPH_NAMES.filter((name) => (DRAWN_CODES as readonly string[]).includes(name)).map((name) => { const n = GLYPH_NAMES.indexOf(name); return { id: `lab:${name}:glyph`, code: name, rect: { x: GLYPH_LAB.x + (n % GLYPH_LAB.columns) * GLYPH_LAB.across, y: GLYPH_LAB.y + Math.floor(n / GLYPH_LAB.columns) * GLYPH_LAB.down, width: GLYPH_LAB.size, height: GLYPH_LAB.size }, phase: 1, mirrored: false }; });
  if (frame.format.diagnostic !== LAB_VIEW || given.length > 0) return given.map((icon) => ({ id: icon.id, code: icon.code, rect: icon.rect, phase: atRest ? 1 : icon.phase, mirrored: icon.state === MIRRORED, over: icon.panel != null }));
  return LAB_BOXES.map((box) => ({ id: box.id, code: box.code, rect: { x: box.x, y: box.y, width: box.size, height: box.size }, phase: 1, mirrored: false }));
}

/** The interface's icon boxes: over the scene, facing the camera, with no image in the water. */

const GLASS_ALONE: readonly PassName[] = ['glass'], WITH_PANELS: readonly PassName[] = ['glass', GLASS_OVER_PASS];
/** The passes the icon boxes' drawer is in for a frame's boxes: `glass`, and the pass after the panels only when a box stands on a panel. */
export const boxPasses = (boxes: readonly { over?: boolean }[]): readonly PassName[] => (boxes.some((box) => box.over === true) ? WITH_PANELS : GLASS_ALONE);

const SIZES: readonly Scale[] = ['small', 'medium'];
/** Every dress an icon box can ever wear, one code, size, side and grade at a time (./door.ts): each code of this folder, small and medium, as it is and mirrored (the Moon page's title glyph has a shape of its own), in the one dress a box wears at rest and in a move (BOX_FADE). */
export function everyBoxWear(): (() => readonly Wear[] | null)[] {
  const codes = DRAWN_CODES as readonly string[];
  return SIZES.flatMap((scale) => codes.flatMap((code) => [false, true].map((mirrored) => () => wearOf(code, scale, mirrored && (DOOR.titleCodes as readonly string[]).includes(code) ? 'title' : 'box', mirrored, WHOLE)?.map((wear) => ({ ...wear, opts: fadingDress(wear.opts) })) ?? null /* a box, at rest and in a move: the dress at rest with the forming named (BOX_FADE); a box wears no other */)));
}
/** Every dress a body of the hour ring can ever wear but the ring's own (./door.ts): each icon code and the clear night's bodies, at both sizes, whole and clouded over as it arrives. */
function everyRingWear(grades: readonly Grade[] = [WHOLE, CLOUDED], only: (code: string) => boolean = () => true): (() => readonly Wear[] | null)[] {
  const codes = (DRAWN_CODES as readonly string[]).filter((code) => (ICON_CODE.test(code) || (RING.nightOut.codes as readonly string[]).includes(code)) && only(code));
  return SIZES.flatMap((scale) => codes.flatMap((code) => (code in RING_JOIN.upTo ? [false, true] : [false]).flatMap((joined) => grades.map((grade) => () => wearOf(code, scale, 'ring', false, grade, joined)))));
}

export function createIconBoxDrawer(context: PartContext): PartDrawer {
  const shop = workshop(context), base = new Matrix4(), at = new Vector3(), grown = new Vector3();
  let last: Readout[] = [], undrawn: string[] = [], passes = boxPasses([]);
  // A BOX IN A LIVE MOVE KEEPS THE METRES IT STOOD AT (STAGE's read of Dec 11, 2026, 10:12 PM MT: in Now to Storm the boxes made 2 bodies anew in every frame of the move's first half, 74 in all, none let go).
  // A box's width in metres is its pixels over the eye's lens (boxInView), and the lens changes through a move: so the width did in every frame, and with it the key of the box's dresses.
  // Live, while any box of the frame is part-way or the lens is not last frame's, a box wears what a box of its pixels wore when the page last stood (what it is first seen at where none stood), and its matrix carries the rest: its size on the screen is the frame's own.
  // At rest it is made by the frame's own width, as ever. A capture draws each frame from the frame alone.
  const rested = new Map<number, number>();
  let lens = 0;
  // THE DOOR (./door.ts): the last frame this drawer was handed, and every dress an icon box can ever wear: each code this folder draws, at both sizes, and the Moon page's title glyphs mirrored.
  let handed: PartPass | null = null;
  const all = everyBoxWear();
  return {
    // The pipeline reads this at each pass of a frame, and `glass` comes before the pass after the panels: so the drawer is in that later pass only in a frame
    // whose `glass` pass found a box on a panel, and a frame with none pays no copy of the scene (boxPasses).
    get passes() { return passes; },
    draw(pass: PartPass) {
      // Two passes, one frame (the lead's rulings of Dec 6, 2026, 7:58 and 9:58 PM MT): the boxes on no panel in `glass`, those on a panel in the pass after the panels. The second goes on with the first's readout.
      const over = pass.name === GLASS_OVER_PASS;
      if (!over) { shop.next(); passes = boxPasses([]); }
      const readout: Readout[] = over ? [...last] : [];
      if (pass.frame.format.diagnostic === OFF_VIEW) { last = []; return; }
      const boxes = boxesOf(pass.frame);
      if (!over) { passes = boxPasses(boxes); handed = { ...pass }; }
      const focal = pass.frame.camera.focalPx, moving = !pass.frame.format.capture && (boxes.some((box) => box.phase < 1) || (lens !== 0 && focal !== lens));
      for (const box of boxes) {
        if ((box.over === true) !== over) continue;
        const seen = boxInView(pass.frame, box.rect, box.code), held = heldPx(seen.px), stood = moving ? rested.get(held) : undefined;
        if (!pass.frame.format.capture && stood === undefined) rested.set(held, seen.spanM);
        if (stood !== undefined) { const times = seen.spanM / stood; seen.spanM = stood; grown.set(times, times, times); }
        at.set(...seen.view).applyMatrix4(pass.camera.matrixWorld);
        base.copy(pass.camera.matrixWorld).setPosition(at);
        if (stood !== undefined) base.scale(grown);
        // An icon part-way in a move is drawn at its full size, at the grade its share hands (./arrival.ts): clouded over and thinned, never smaller.
        // THE BOX IN A MOVE (settings: BOX_FADE): the box's share as the interface hands it, unstepped, is how far it has clouded over and thinned (boxForm); under `least` of its opacity nothing of it is drawn.
        const forms = boxForm(box.phase);
        if (forms[2] >= BOX_FADE.least) readout.push(shop.draw(pass, base, box.id, box.code, seen.spanM, seen.px, 'box', box.mirrored, WHOLE, false, 1, undefined, forms));
      }
      if (over || !passes.includes(GLASS_OVER_PASS)) lens = focal; // the frame's last pass of the boxes: the lens the next frame is held against
      last = readout;
      undrawn = pass.frame.icons.filter((icon) => !draws(icon.code)).map((icon) => icon.code);
    },
    info: () => ({ small: ICON_BOX_PART, passes: [...passes], icons: last, notDrawn: undrawn, door: shop.doorInfo() }),
    // The door behind the preloader (./door.ts): every box of the frame that will be drawn (the door by name) or of the frame last handed, as it stands at rest; then every program a box can ever be drawn by. One piece a call.
    // The glass is asked for `glass` alone (the lead's ruling of Dec 7, 2026, 12:47 PM MT, 8): a box is drawn in that pass or in the pass after the panels, which the glass draws by the same program (boxPasses).
    warmBuffers(_renderer, layout: Layout, frame, step) {
      if (step === FILL) return false;
      const given = frame ? doorPass(frame, ICON_BOX_PART) : handed, pass = given && given.frame.format.layout === layout && given.frame.format.diagnostic !== OFF_VIEW ? given : null;
      return shop.door(pass && (() => { for (const box of boxesOf(pass.frame, true)) { const seen = boxInView(pass.frame, box.rect, box.code); shop.draw(pass, base, box.id, box.code, seen.spanM, seen.px, 'box', box.mirrored, WHOLE, false, 1, undefined, STANDS); } }), all, GLASS_ALONE);
    },
    dispose: () => shop.dispose(),
  };
}

/** The NOW mark's dress: a clear ball that holds the glass's own inner light (`RING.mark`), `glow` its light at this instant. */
export function markDress(radiusM: number, glow: number): GlassDressOptions {
  const lab = (globalThis as { __labBead?: Partial<typeof RING.mark> & { edgePx?: number; tint?: readonly [number, number, number]; skinTimes?: number } }).__labBead, m = { ...RING.mark, ...lab } as { -readonly [K in keyof typeof RING.mark]: number }; // LAB: the bead's trial numbers
  if (lab) { const g = (glow * m.glow) / RING.mark.glow, made = markDress0(radiusM, g, m), t = lab.tint ?? [1, 1, 1], more = { ...made, fire: { ...made.fire!, rgb: [g * t[0], g * t[1], g * t[2]] as const, skinTimes: lab.skinTimes ?? 1 } }; return lab.edgePx === undefined ? more : { ...more, edgeCoverPx: lab.edgePx }; }
  return markDress0(radiusM, glow, m);
}
function markDress0(radiusM: number, glow: number, m: { -readonly [K in keyof typeof RING.mark]: number }): GlassDressOptions {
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


/** The hour ring: its twelve hour sculptures by their codes, its own tube with the ticks (solid glass in the one dress, `full` on iPad and `light` on iPhone, METHOD part 11) and its mark, the point of light labelled NOW (a light of the scene, `RING.mark`). */
/** The side of the tube its lit core leans to: away from the sun of light() in the ring's own plane, turned by `RING.core.turnDeg` (the picture's side), stepped to `RING.core.turns` of a turn so the mesh is one per step. */
export function coreSide(sun: readonly [number, number, number]): { x: number; y: number; step: number } {
  const step = Math.round(((Math.atan2(-sun[1], -sun[0]) + (RING.core.turnDeg * Math.PI) / 180) / (2 * Math.PI)) * RING.core.turns), turn = (step / RING.core.turns) * 2 * Math.PI;
  return { x: Math.cos(turn), y: Math.sin(turn), step };
}
/** How far outside the tube's line the body at this place of the ring stands, in tube radii: the table's entry for its hour of the clock face (`RING.nightOut`, fitted to the pictures), 0 where the table has none. */
export function nightOut(x: number, y: number, table: Readonly<Record<number, number>>): number {
  const hours = RING.ticks.count / RING.ticks.every, hour = ((Math.round((Math.atan2(x, y) / (2 * Math.PI)) * hours) % hours) + hours) % hours;
  return table[hour] ?? 0;
}
/** The way to the sun of light() in the ring's own plane, stepped as `coreSide` is, so a dress that follows it is one per step. */
export function sunWay(sun: readonly [number, number, number]): { x: number; y: number; step: number } {
  const step = Math.round((Math.atan2(sun[1], sun[0]) / (2 * Math.PI)) * RING.core.turns), turn = (step / RING.core.turns) * 2 * Math.PI;
  return { x: Math.cos(turn), y: Math.sin(turn), step };
}
type Sunny = { x: number; y: number; step: number };
const LEVELS = ['high', 'medium', 'low'] as const;
/** Whether a code's cloud and its weather are one draw at a level (settings: RING_JOIN.upTo: the highest level that joins; `final`, capture's own, is over them all). */
export const joinedAt = (code: string, tier: 'final' | 'high' | 'medium' | 'low'): boolean => { const upTo = RING_JOIN.upTo[code]; return upTo !== undefined && RING_JOIN.order.indexOf(tier) <= RING_JOIN.order.indexOf(upTo); };
/** The ring's share of the frame at its layout and level (settings: RING_SHARE); a layout with no ring of its own is as iPad. */
const shareOf = (frame: WorldFrame) => RING_SHARE[frame.format.layout === 'iphone' ? 'iphone' : 'ipad'][frame.format.tier];
/** The dress of the ring's tube and ticks (settings: RING.tube, RING.tubeBody): the wall's body is the mass toward the sun and one wide mass about the ring's middle, so the tube is a pale glass all the way round (RING.tubeBody.evenTimes). The drawer's and the door's (./door.ts) are this one. */
export function tubeDress(radius: number, grade: 'light' | 'full', sunny: Sunny, at: Grade, tubePx: number): GlassDressOptions {
  const wall = milky(radius * RING.tubeBody.massTimes, RING.tubeBody, [[sunny.x * radius * RING.tubeBody.at, sunny.y * radius * RING.tubeBody.at]]);
  return arrivalDress({ ...clearDress('medium'), ...RING.tube, arrival: RING_SMOOTH.tube, grade, floorM: Math.min(SMALL_GLASS.floorM, radius * (LAB_TICKS()?.tube ?? RING.ticks.tube)), milk: { ...wall, lobes: [...wall.lobes, [0, 0, 0, radius * RING.tubeBody.evenTimes] as const], sunEven: RING.tubeBody.sunEven, shade: RING.tubeBody.shade } }, at, 2 * radius * RING.tubeShare, tubePx);
}
/** The dress of the tube's lit core (settings: RING.core): two soft masses, toward the sun and away from it, and the two that stand off the arcs they light (RING.core.body.along). The drawer's and the door's are this one. */
export function coreDress(radius: number, grade: 'light' | 'full', sunny: Sunny, at: Grade, tubePx: number): GlassDressOptions {
  const front = radius * RING.core.body.at, back = radius * RING.core.body.back;
  const thread = milky(radius * RING.core.body.massTimes, RING.core.body, [[sunny.x * front, sunny.y * front], [-sunny.x * back, -sunny.y * back]]);
  const along = RING.core.body.along, alongLobes = [1, -1].map((up) => [sunny.x * radius * along.at - sunny.y * radius * along.up * up, sunny.y * radius * along.at + sunny.x * radius * along.up * up, 0, radius * along.times] as const); // and the body's own shade (the glass's `shade`) takes the sun from the side of a mass away from it
  return arrivalDress({ ...clearDress('medium'), arrival: RING_SMOOTH.tube, blur: RING.core.blur, rim: RING.core.rim, rimThin: 1, edgeCoverPx: RING.core.fade * tubePx, grade, floorM: Math.min(SMALL_GLASS.floorM, radius * (LAB_TICKS()?.tube ?? RING.ticks.tube)), milk: { ...thread, shade: RING.core.body.shade, lobes: [...thread.lobes, ...alongLobes] } }, at, 2 * radius * RING.tubeShare, tubePx);
}
/** The dress of the NOW mark at a level of its swell (settings: RING.mark). It names the glass's `arrival`, so the grades of a move reach it as smooth numbers and no dress is made for a move (LAB cell of Dec 9, 2026, on the lead's order of 6:26 PM MT: in 8 levels with its outline thinned it was seen at levels 5 to 8 alone, and popped in and out). */
/** LAB (the bead of the picture, the lead's ruling of Dec 9, 2026, 7:16 PM MT): the paler ring round the white core, the ball once more at its whole radius with a faint warm light of its own, soft at its outline. */
type Shell = { glow: number; coreReach: number; coreLeast: number; back: number; edgePx: number; tint: readonly [number, number, number]; mirror?: number; rim?: number; size?: number; /** LAB (D1226): its depth as a share of its width (a lens, so it sits close behind the core and clear of the tube), and whether it too is left out of the world's glow. */ flat?: number; glowOut?: boolean };
const LAB_BEAD = (): { core?: number; lit?: number; fine?: number; shell?: Shell; glowOut?: boolean } | undefined => (globalThis as { __labBead?: { core?: number; lit?: number; fine?: number; shell?: Shell; glowOut?: boolean } }).__labBead;
const shellWear = (r: number, s0: Shell, share: number = 1): GlassDressOptions => { const s = { ...s0, glow: s0.glow * share }; /* LAB (D1199, 1): the ring takes the mark's share of the hour, as its core does */ const made = markDress0(r, s.glow, { ...RING.mark, coreReach: s.coreReach, coreLeast: s.coreLeast, mirror: s.mirror ?? RING.mark.mirror, rim: s.rim ?? RING.mark.rim }); return { ...made, fire: { ...made.fire!, rgb: [s.glow * s.tint[0], s.glow * s.tint[1], s.glow * s.tint[2]] }, edgeCoverPx: s.edgePx, arrival: {}, ...(s.glowOut ? { glowOut: true as const } : {}) }; };
const markWear = (r: number, level: number, own: number = RING_MARK.steps): GlassDressOptions => ({ ...markDress(r, (RING.mark.glow * (1 + (RING.mark.swell * level) / RING.mark.levels) * own) / RING_MARK.steps), arrival: {}, ...(LAB_BEAD()?.glowOut ? { glowOut: true as const } : {}) /* LAB (D1226): the core left out of the world's glow (WORLD's lab, src/world/glass/dress.ts `glowOut`) */ });
/**
 * LAB (D1179, 2a): a ring's sun draws its rays in as the NOW mark nears, so their tips stay `gap` of the hour's span clear of the ball's edge
 * (`half`: where the tips stand at a rays share of 1, in spans; `least`: the shortest share; `steps`: the shares it is drawn in, each its own mesh).
 * The whole sun, not the near rays alone: the rays turn (raysTurn), so which ray points at the mark changes by the frame.
 */
function raysGiven(full: number, hour: { at: { position: readonly number[]; scale: readonly number[] }; box: readonly number[] }, mark: { at: { position: readonly number[] } } | undefined, tubeM: number): number {
  const give = LAB_NOW()?.give; if (!give || !mark) return full;
  const span = hour.box[0]! * hour.at.scale[0]!, d = Math.hypot(mark.at.position[0]! - hour.at.position[0]!, mark.at.position[1]! - hour.at.position[1]!) / span, r = (tubeM * RING.markTubes) / span;
  const to = Math.max(give.least, Math.min(full, (d - r - give.gap) / give.half));
  return to >= full ? full : Math.floor(to * give.steps) / give.steps;
}
type Seated = { at: { position: readonly number[]; scale: readonly number[] }; box: readonly number[]; values?: Record<string, unknown> };
const nearOf = (hour: Seated, at: readonly number[], within: number): number => { const u = Math.max(0, 1 - Math.hypot(at[0]! - hour.at.position[0]!, at[1]! - hour.at.position[1]!) / (hour.box[0]! * hour.at.scale[0]! * within)); return u * u * (3 - 2 * u); };
/** LAB (D1199, 2): the hour's own light as the NOW mark passes under its ball: `times` it at the seat's middle, falling to 1 at `within` hour spans, drawn in `steps`. Only the codes that hold a light of their own (OWN_LIGHT.codes). */
let labLift = 1;
function liftGiven(hour: Seated, mark: { at: { position: readonly number[] } } | undefined, code: string): number {
  const lift = LAB_NOW()?.lift; if (!lift || !mark || !(OWN_LIGHT.codes as readonly string[]).includes(code)) return 1;
  return 1 + ((lift.times - 1) * Math.round(nearOf(hour, mark.at.position, lift.within) * lift.steps)) / lift.steps;
}
/** LAB (D1199, 2; D1132): by a moon the mark sinks toward the tube (`front` of its usual stand at the seat's middle), so the crescent's face is drawn before it. */
function underGiven(seat: Seated | undefined, at: readonly number[]): number {
  const under = LAB_NOW()?.under, code = seat?.values?.code; if (!under || !seat || typeof code !== 'string' || !under.codes.includes(code)) return 1;
  return 1 - (1 - under.front) * nearOf(seat, at, under.within);
}
/** LAB (D1199): the bead's pale ring goes out as the bead sinks by a moon (all of it away from one, none at the seat's middle), so the tube and the crescent's edge cut no arcs out of it. */
function ringSeen(seat: Seated | undefined, at: readonly number[]): number { const under = LAB_NOW()?.under; return under && under.front < 1 ? Math.max(0, (underGiven(seat, at) - under.front) / (1 - under.front)) : 1; }
/** LAB: the mark's night share and its path's numbers, tried on the page (globalThis.__labNow = { night, clear, power, tube, front, give }); absent: the settings'. */
const LAB_NOW = (): { night?: number; clear?: number; power?: number; tube?: boolean; front?: number; give?: { half: number; gap: number; least: number; steps: number }; lift?: { times: number; within: number; steps: number }; under?: { codes: readonly string[]; front: number; within: number }; peak?: boolean; before?: boolean } | undefined => (globalThis as { __labNow?: { night?: number; clear?: number; power?: number; tube?: boolean; front?: number; give?: { half: number; gap: number; least: number; steps: number }; lift?: { times: number; within: number; steps: number }; under?: { codes: readonly string[]; front: number; within: number }; peak?: boolean; before?: boolean } }).__labNow;
// The NOW mark's place by an hour's seat is ./beside.ts (pure, so the word NOW's seat reads the same rule without a draw).
export { besideOf, markBeside, markInward, markInwardAt } from './beside';
/** The glass's opacity for the mark at a seen share `o` (settings: RING_MARK.even): the peak rises evenly to the knee, then the glow comes in. */
const markSeen = (o: number, q0?: number): number => {
  const lab = LAB_MARK(), e = RING_MARK.even, q = q0 ?? lab?.[2] ?? e.q, power = lab?.[3] ?? e.power, knee = lab?.[4] ?? e.knee, top = lab?.[5] ?? e.top, fit = (u: number): number => (q * u ** power) / (1 + q - u), low = fit(top), t = (o - knee) / (1 - knee);
  // LAB: with the bead's brighter core the glass's opacity runs as a power of a base `r` instead (each tenth of the share about the same times the last: even steps of the peak low down, the glow coming in with the ball's size); 0 or none: the fit above.
  const r = (LAB_BEAD() as { r?: number } | undefined)?.r ?? 0;
  if (o >= 1) return 1;
  // LAB: the opacity by a table of [share, opacity] knots, read between two knots as even steps of times (a light many times its ground climbs in level by the times its light grows, not by the sum); under the first knot a straight line from nothing.
  const map = q0 === undefined ? (LAB_BEAD() as { map?: readonly (readonly [number, number])[] } | undefined)?.map : undefined;
  if (map?.length) { const k = map.findIndex((knot) => knot[0] >= o); if (k === 0) return (map[0]![1] * o) / map[0]![0]; if (k < 0) return map[map.length - 1]![1]; const [o0, a0] = map[k - 1]!, [o1, a1] = map[k]!; return a0 * (a1 / a0) ** ((o - o0) / (o1 - o0)); }
  return r > 1 ? (r ** o - 1) / (r - 1) : o < knee ? fit((o * top) / knee) : low + (1 - low) * t * t;
};
/** LAB: the mark's opacity and its radius' share in place of the stage's, [opacity, radius], and the fit's four numbers after them, [.., q, power, knee, top]. */
const LAB_MARK = (): readonly number[] | undefined => (globalThis as { __labMark?: readonly number[] }).__labMark;
/** Every dress the ring's own bodies can ever wear (./door.ts): the tube and its core at both grades of glass (METHOD part 11: `full` on iPad, `light` on iPhone; a program is made whatever the layout in hand, the lead's ruling of Dec 7, 2026, 12:22 AM MT) and the mark, whole and clouded over. No text of theirs reads the ring's radius while the tube's bend is over the glass's floor (DOOR.ringM is, and the stage's ring is: tests/small-door.test.ts). */
function everyRingBody(): (() => readonly Wear[] | null)[] {
  const sunny = sunWay(RING.core.sunWhenNone), px = DOOR.mediumPx, r = DOOR.ringM * RING.tubeShare * RING.markTubes;
  return [WHOLE, CLOUDED].flatMap((at) => [
    ...(['full', 'light'] as const).flatMap((grade) => [() => [{ opts: tubeDress(DOOR.ringM, grade, sunny, at, px), pieced: false }], () => [{ opts: coreDress(DOOR.ringM, grade, sunny, at, px), pieced: false }]]),
  ]).concat([() => [{ opts: markWear(r, 0), pieced: false }]]);
}
/** The shares of a body that stands whole: handed to the tube's and the core's one dress at rest, after a move left its own on it. */
const STANDS: readonly [number, number, number] = [1, 1, 1];
/** How much of the tube's lit core and edge lines is seen at the ring's three shares: they belong to clear glass and go with it (as the eighths' dress took the rim and the line with the glass), times how much of the ring stands. */
export const coreSeen = (form: readonly [number, number, number]): number => Math.pow(Math.min(1, Math.max(0, form[0])), RING_SMOOTH.corePower) * Math.min(1, Math.max(0, form[1])) * Math.min(1, Math.max(0, form[2]));

import { ARRIVAL as FAMILY_ARRIVAL } from '../family/settings';
/** LAB (the arc's own stills, not for a tree): a page may name the share of the ring that is drawn, so a still of the arc needs no move. */
const LAB_DRAWN = (): number | undefined => (globalThis as { __labDrawn?: number }).__labDrawn;
/**
 * LAB (D1325; kit/spec/MOTION.md line 1129, "the same vapour moves into the new outline"): ONE vapour whose outline travels from the leaving hour's to the arriving one's.
 * An hour's outline is its standing bodies' reach from their box's middle, by the angle (`bins` of the turn); the vapour is a low dome over that outline (`thick` of the hour's span high,
 * `lift` of it toward the eye), made anew at each of `steps` of the way; `edge` of the way at each end it comes over the leaving body and goes from the arriving one. Not for a tree: a mesh a step, made in the move.
 */
const labFields = new Map<string, { data: Uint8Array; boxM: number; ox: number; oy: number }>(), fieldTex = new Map<string, DataTexture>();
let fieldQuad: FieldQuad | null = null;
const LAB_OUTLINE = { bins: 96, rings: 8, thick: 0.16, lift: 0.5, steps: 24, edge: 0.15, even: 1 } as const;
const labOutlines = new Map<string, { r: Float32Array; cx: number; cy: number }>();
const labSeats = new Map<string, { key: string; at: [number, number, number]; spanM: number; dress: () => GlassDressOptions }>();
let labOutlineOnly = false;
function pillowMesh(r: Float32Array, thickM: number, rings: number): FamilyMesh {
  const N = r.length, P: number[] = [0, 0, thickM], Nn: number[] = [0, 0, 1], I: number[] = [];
  for (let k = 1; k <= rings; k++) { const u = k / rings, h = Math.sqrt(Math.max(0, 1 - u * u)), up = Math.max(0.05, h), l = Math.hypot(u, up); for (let i = 0; i < N; i++) { const t = (2 * Math.PI * i) / N, c = Math.cos(t), q = Math.sin(t); P.push(u * r[i]! * c, u * r[i]! * q, thickM * h); Nn.push((u * c) / l, (u * q) / l, up / l); } }
  for (let i = 0; i < N; i++) I.push(0, 1 + i, 1 + ((i + 1) % N));
  for (let k = 1; k < rings; k++) for (let i = 0; i < N; i++) { const a = 1 + (k - 1) * N + i, b = 1 + (k - 1) * N + ((i + 1) % N); I.push(a, a + N, b, b, a + N, b + N); }
  return { positions: new Float32Array(P), normals: new Float32Array(Nn), indices: new Uint32Array(I), radius: new Float32Array(P.length / 3).fill(thickM), along: new Float32Array(P.length / 3) };
}
/** LAB (D1296): the ring's ticks at rest, tried on the page (globalThis.__labTicks = { off, noGlint, tube, from, to, hourTo, leanDeg, glint }); absent: the settings'. */
const LAB_TICKS = (): { off?: boolean; noGlint?: boolean; tube?: number; from?: number; to?: number; hourTo?: number; leanDeg?: number; glint?: number } | undefined => (globalThis as { __labTicks?: { off?: boolean; noGlint?: boolean; tube?: number; from?: number; to?: number; hourTo?: number; leanDeg?: number; glint?: number } }).__labTicks;
/** LAB (the same stills, not for a tree): the tip's length and the ticks' wave, degrees, from the page. */
const LAB_TIP = (): { deg?: number; wave?: number } | undefined => (globalThis as { __labTip?: { deg?: number; wave?: number } }).__labTip;
/** LAB (the seats' stills, not for a tree): an hour's arrival by hand, by its place in the staged row: [glass, vapour], each 0 to 1. */
const LAB_FORM = (): Readonly<Record<number, readonly [number, number]>> | undefined => (globalThis as { __labForm?: Readonly<Record<number, readonly [number, number]>> }).__labForm;
/** LAB (the stills, not for a tree): 'B': a forming hour of the ring comes by way B (its mist and its glass, unstepped). Unset or 'none': the tree's road. */
/**
 * The hours that still form by the stage's eighths, in their dresses at rest and clouded: NONE (DECIDED BY the small icons' builder, Dec 12, 2026, 12:10 AM MT, the lead on hold; the lead's D544 names
 * "stars I07 by eighths" a fault, and its ruling of Dec 9, 2026, 6:22 PM MT had kept them). MEASURED on main f51c0441 in capture, iPad window 1408 by 852, clear night, Now to This Week at 120
 * frames a bar, the px over luma 70 in a box of 140 px round the 3 AM stars, frames 20 to 56: by eighths 677 then 373 in ONE frame (frame 31 to 32), then 334 to 191 (35 to 36); unstepped the
 * largest fall in a frame is 56, at the move's start, and 20 after it. The frame at rest is the same bytes (88004ca9e4). The stars now form inside their own outline as every other hour does.
 */
const STEPPED_HOUR = (_code: string): boolean => false;
const LAB_ROAD = (): 'B' | 'none' | undefined => (globalThis as { __labRoad?: 'B' | 'none' }).__labRoad;
/** WAY B (LAB; settings: RING_FORM): the dress of the ball of vapour an hour forms from: nothing of the ball's own glass is ever drawn (its glass's share is 0 in every draw), only the glass's cover of light()'s colours (and it writes no depth, so the hour's bodies inside it are drawn after it and over it), soft from its middle to its outline and broken into lumps (`grain`); lit by the family's own numbers for a small body's vapour (its `ARRIVAL`, by import). `r`: the ball's radius, metres. */
/** LAB (way B's stills, not for a tree): other numbers for the ball of vapour, by name, over RING_FORM's. */
const LAB_PUFF = (): Partial<Record<keyof typeof RING_FORM | 'sun' | 'fill', number>> | undefined => (globalThis as { __labPuff?: Partial<Record<keyof typeof RING_FORM | 'sun' | 'fill', number>> }).__labPuff;
const mistDress = (r: number): Pick<GlassDressOptions, 'noDepth' | 'arrival'> => { const look = { sun: 1, fill: 1, ...RING_FORM, ...LAB_PUFF() }; return { noDepth: true, arrival: { cover: look.cover, sun: FAMILY_ARRIVAL.sun * look.sun, fill: [FAMILY_ARRIVAL.fill[0] * look.fill, FAMILY_ARRIVAL.fill[1] * look.fill, FAMILY_ARRIVAL.fill[2] * look.fill], spread: 0, grain: [look.lumps / r, look.eat, look.lead, look.soft] } }; };
/** WAY B (LAB), the door's step: every dress a forming hour's body wears (the ones at rest with the glass's forming named) and the ball of vapour's, so their programs are made behind the preloader and none in the first forming frame. */
function everyRingForm(): (() => readonly Wear[] | null)[] {
  return [...everyRingWear([WHOLE], (code) => !STEPPED_HOUR(code)).map((wears) => () => wears()?.map((wear) => ({ ...wear, opts: { ...wear.opts, arrival: mistDress(1).arrival } })) ?? null)]; // the mist's dresses are the bodies' own with the cover named: the same programs
}
/** LAB (the cap's stills, not for a tree; the lead's order of Dec 10, 2026, 9:10 AM MT, the stage's cell under row 353): the share of the first bead, from the page, in place of the stage's `values.cap`. */
const LAB_CAP = (): number | undefined => (globalThis as { __labCap?: number }).__labCap;
/** LAB (the same stills, not for a tree): no hour is drawn, as in the move, where the hours arrive only after the ring is whole. */
const LAB_NO_HOURS = (): boolean => (globalThis as { __labNoHours?: boolean }).__labNoHours === true;
/**
 * The ring's arc at a step of its drawing (settings: RING_ARC): `from` the angle it starts at (the NOW mark's), and from there round the way the clock
 * runs (toward smaller angles: the ring faces the eye, x to the right and y up). The head runs one soft length PAST home (the lead's ruling of Dec 9,
 * 2026, 1:30 PM MT), so at the start the vapour comes first and at the close the soft lengths run out into the NOW seat and the last step before the
 * whole ring is all but whole. `body`: how far the whole glass reaches. `lengths(n)`: the soft length's n short lengths, hindmost first, each the part
 * of it that lies on the circle (from, to, as lengths of the circle from the NOW seat), `null` where none of it does. `grown`: how much of a tick at the
 * angle `t` stands, nothing where the head is and whole where the whole glass begins; `shown`: the share of a bright line's width there, whole well
 * behind the whole glass's end and narrowing to nothing a share of the soft length past it.
 */
/** THE HEAD'S PLACE AS A REAL NUMBER (LAB, row 353, cell C; the lead's ruling of Dec 10, 2026, 1:37 PM MT): the step the handed share `drawn` stands at, of RING_ARC.steps, to a `fine`th of a step (a sixteenth: 0.32 px of the circle on iPad), so the tube's end stands where the stage's clock puts it and not on the nearest of 240 places (which made the run-up three paces); the fine step is the meshes' key. Before: a whole step. */
export const arcStepOf = (drawn: number): number => Math.round(Math.min(1, Math.max(0, drawn)) * RING_ARC.steps * RING_ARC.fine) / RING_ARC.fine;
export function arcAt(from: number, step: number): { from: number; body: number; cap: number; closes: number; joined: boolean; meet: number | undefined; rows: { core: number[]; edge: number[] }; grown: (t: number) => number; shown: (t: number) => number; lined: (t: number) => number } {
  // THE END OF A GLASS ROD (the lead's ruling of Dec 9, 2026, 3:40 PM MT): the tube keeps its full width to its end and ends in a round cap, a half ball of the tube's own radius and never longer than what is drawn (a round bead at the NOW seat first, which lengthens). `body`: how far the tube runs; `cap`: the cap's length past it, as an angle; `closes`: the share of the cap's lines that stands, falling to nothing as the cap runs into the tube's own start at home.
  const lab = LAB_TIP(), TURN = 2 * Math.PI, rad = Math.PI / 180, most = RING.tubeShare, wave = (lab?.wave ?? RING_ARC.waveDeg) * rad, head = ((TURN + 3 * most + wave) * step) / RING_ARC.steps, cap = Math.max(Math.min(most, head), 1e-9), end = head - cap;
  const NEAR = 1e-6, along = (t: number): number => ((((from - t + NEAR) % TURN) + TURN) % TURN) - NEAR, share = (x: number): number => Math.min(1, Math.max(0, x)), swell = (x: number): number => x * x * (3 - 2 * x);
  return {
    from, body: share(end / TURN) * TURN, cap: end < TURN ? cap : 0, closes: share((TURN - end) / cap),
    // THE CLOSE: THE TWO ROUND ENDS RUN ON INTO ONE ANOTHER (LAB, row 353, D442: the lead's ruling of Dec 10, 2026, 9:53 PM MT; before, cell A: once the two ends were within a cap's length of one another the tube was the ring's own in one frame, a gap of half the tube's width closed at once, the stage's film frames 119 to 120). The head's round end travels on, reaches into the round end at the seat and comes down on it; the two are drawn as ONE body, their union (./geometry.ts arcTubeMesh, `meet`: half the angle between the two ends' middles, from where the two half balls first touch), so no face lies over a face and no light is summed. `joined`: the two ends' middles are one place, and the body is then the ring's own: no gap is closed by it, the closed tube being what two ends at one place already are.
    joined: end >= TURN, meet: end < TURN && TURN - end < 2 * Math.asin(most) ? (TURN - end) / 2 : undefined,
    // THE LINES KEEP THE RING'S OWN ROWS (the same rulings): while the arc runs, the core and the two edge lines stand on the closed ring's own steps, with rows of their own only at the arc's two ends (`rows`, angles: the core's round start within a quarter cap of the seat and its round end a quarter cap about the tube's end; the edge lines' start at the seat, their end being an exact ring already). At 12 times the ring's steps (before) every lit line was cut anew at the close: 1,366 px of the tube's band changed by over 12 levels in one film frame, 125 to 126, where the frames beside it change 259 to 309.
    rows: { core: [0, 0.25, 0.5, 0.75, 1].map((u) => from - (u * cap) / 4).concat([-1, -0.5, 0, 0.5, 0.8, 1].map((v) => from - end - (v * cap) / 8)), edge: [from] },
    // A tick starts a tube's width behind the cap's foot, so no stub and no point of light stands at the cap.
    // NO TICK BEFORE THE ARC IS A SHARE OF THE TURN LONG (the lead's ruling of Dec 9, 2026, 4:26 PM MT; settings: RING_ARC.ticks): the ticks' front then runs out from the seat and catches the tube's end, and rides behind it; each tick comes in as the front passes, so none pops.
    grown: (t) => swell(share(((end - 2 * most) * swell(share((step / RING_ARC.steps - RING_ARC.ticks.from) / RING_ARC.ticks.catch)) - along(t)) / wave)),
    // The lit core ends inside the cap, round, as one small glint: full an eighth of the cap's length behind the tube's end, nothing an eighth of the way into the cap (its own half width: a round end, not a point), and it begins round the same way at the seat, which stands bare until the mark comes.
    // A SHORT CAPSULE'S CORE IS A THIN LINE (the lead's point of 4:34 PM MT: at step 3 a blue point stood inside the capsule): the core takes its width as the tube lengthens, whole at three tubes' widths of tube.
    // THROUGH THE JOIN (D442): where the two ends are one body the core runs on between them as wide as the body's waist leaves room for it (the waist, of the tube's radius: the root of 1 less the square of the ends' distance over the tube's width; the core stands `RING.core.off` off the middle and is `RING.core.radius` to a side), so its two round ends fill as the waist does and at the close the core is the ring's own. Ends apart, or a waist under the core's lean: as before.
    shown: (t) => { const a = along(t), near = share((TURN - end) / (2 * most)), fits = share((Math.sqrt(1 - near * near) - RING.core.off) / RING.core.radius), dent = 1 - fits * fits; return swell(share(end / (3 * most))) * Math.sqrt((1 - dent * share(((a - end) * 4) / cap + 0.5) ** 2) * (1 - dent * share(1 - (a * 4) / cap) ** 2)); },
    lined: (t) => (along(t) <= end ? 1 : 0),
  };
}

export function createHourRingDrawer(context: PartContext): PartDrawer {
  const shop = workshop(context), base = new Matrix4(), seat = new Matrix4(), nearer = new Vector3(), held = new Map<number, string>();
  let last: Readout[] = [];
  // THE DOOR (./door.ts): the last frame handed that staged an hour, and every dress an hour's body can ever wear.
  let handed: PartPass | null = null;
  // THE RING MAKES NOTHING IN A MOVE (FRAME's count D559 on the walk; MEASURED Dec 11, 2026, iPad, Now to This Week: the eye nears the ring, an hour grows from 50 to 61 px, and at each half px its four dresses were made anew, the core's mesh at each step of the eye): on a live page, while any hour is partly here, the tube's width, the eye's step and each hour's width stand as they stood when the ring last was whole (none yet: as the move's first frame finds them). A capture draws each frame from the frame alone, as before.
  const stood = new Map<string, unknown>(); let stoodAt = '';
  // ONE DRESS AN HOUR (the lead's D565: why iPad and iPhone stood at 114 programs): an hour wears its forming dress at rest and in a move, so the door makes that one alone (the stars too, since Dec 12, 2026: STEPPED_HOUR).
  const all = [...everyRingBody(), ...everyRingWear([WHOLE, CLOUDED], STEPPED_HOUR), ...everyRingForm()];
  /** Draws the ring in one pass. `rest` (the door's walk, in which nothing is drawn): every staged thing as it stands when it has arrived, the mark at every level of its swell, and no light entered. */
  const walk = (pass: PartPass, rest: boolean): void => {
      const frame = pass.frame, readout: Readout[] = [], lights: NearLight[] = [];
      if (frame.format.diagnostic === OFF_VIEW) { if (rest) return; last = []; if (pass.shared.near) enterNear(pass.shared.near, [], held); return; }
      const gradeOfIt = (object: WorldObject): Grade | null => (rest ? WHOLE : gradeOf(object.arrival, true));
      const unit = (v: number): number => Math.min(1, Math.max(0, v)), smooth = !rest && LAB_ROAD() !== 'none', partly = (a: NonNullable<WorldObject['arrival']>): boolean => a.glass < 1 || a.vapour < 1 || a.opacity < 1;
      const live = !rest && !frame.format.capture && LAB_ROAD() !== 'none', moving = live && pass.objects.some((object) => typeof object.values.hour === 'number' && object.arrival !== undefined && partly(object.arrival)), stamp = `${frame.format.layout}|${frame.format.width}|${frame.format.height}|${frame.format.tier}`;
      if (live && stamp !== stoodAt) { stood.clear(); stoodAt = stamp; }
      const hold = <T,>(key: string, now: T): T => { if (!live) return now; if (moving && stood.has(key)) return stood.get(key) as T; stood.set(key, now); return now; };
      // The ring's share of the frame (settings: RING_SHARE): which passes its bodies are in at this layout and level. The door's walk makes every body, whatever the pass.
      const share = shareOf(frame), ownHere = rest || share.own.includes(pass.name), hoursHere = rest || share.hours.includes(pass.name);
      // Every hour the frame stages gives the ring its place; each is drawn at the grade its arrival hands (./arrival.ts), and not at all while nothing of it stands.
      // LAB (D1271): the swap of an hour with BOTH icons in its seat. `pairs`: by the hour, the leaving and the arriving code; `way`: how far the swap is (0 the leaving one whole, 1 the arriving one). Each stands by its own share, its glass clear. The lab's tool plays the stage here: in a head the stage hands both things with their arrivals and this draw takes them as they come.
      const swap = rest ? undefined : (globalThis as { __labSwap?: { pairs: Record<string, readonly [string, string]>; way: number; one?: boolean; pillow?: boolean; mix?: number; puff?: boolean; least?: number; cross?: number; rim?: boolean; clear?: number } }).__labSwap, staged0 = pass.objects.filter((object) => typeof object.values.hour === 'number');
      { const lab = globalThis as { __labHoursRead?: unknown }; if ('__labHoursRead' in lab) lab.__labHoursRead = staged0.map((object) => [object.values.hour, object.values.code, object.at.position]); }
      const staged = !swap ? staged0 : staged0.flatMap((object) => { const pair = swap.pairs[String(object.values.hour)]; if (!pair) return [object]; const one = (code: string, share: number, tag: string): WorldObject => ({ ...object, id: object.id + tag, values: { ...object.values, code }, arrival: { way: 'form', share, glass: 1, vapour: 1, opacity: share, weatherBorn: false } }); /* LAB (D1305; kit/spec/MOTION.md line 1129, kind to kind): ONE body a seat. The leaving glass clouds over in place (way 0 to the mix's start), its vapour gives way to the arriving one's (the mix, `mix` of the way about its half; 0: in one frame), the arriving glass clears on it. No glass of the two stands together. */ if (swap.pillow) { const w = unit(swap.way), m = Math.min(0.9, Math.max(0.05, swap.mix ?? 0.4)), a = 0.5 - m / 2, z = 0.5 + m / 2, t = unit((w - a) / m), edge = LAB_OUTLINE.edge, soft = (v: number): number => { const k = unit(v); return k * k * (3 - 2 * k); }, body = (code: string, way: 'form' | 'unform', glass: number, tag: string, more: Record<string, unknown>): WorldObject => ({ ...object, id: object.id + tag, values: { ...object.values, code, ...more } as WorldObject['values'], arrival: { way, share: w, glass, vapour: 1, opacity: 1, weatherBorn: false } }); if (w < a) return [body(pair[0], 'unform', unit(1 - w / a), '|leaving', {})]; if (w > z) return [body(pair[1], 'form', unit((w - z) / (1 - z)), '', {})]; return [body(pair[1], 'form', 0, '', { labHidden: t < 1 - edge }), body(pair[0], 'unform', 0, '|leaving', { labHidden: t > edge, labPillowWay: unit((t - edge) / (1 - 2 * edge)), labPillowShare: Math.min(soft(t / edge), soft((1 - t) / edge)), labPillowTo: object.id })]; } /* LAB (D1325): ONE vapour whose outline travels (LAB_OUTLINE). The leaving glass clouds over in place (to the mix's start); through the mix (`mix` of the way about its half) neither body is drawn but the one vapour, its outline going from the leaving hour's to the arriving one's; then the arriving glass clears on it. */ if (swap.pillow) { const w = unit(swap.way), m = Math.min(0.9, Math.max(0.05, swap.mix ?? 1 / 3)), a = 0.5 - m / 2, z = 0.5 + m / 2, t = unit((w - a) / m), E = LAB_OUTLINE.edge, body = (code: string, way: 'form' | 'unform', glass: number, tag: string, more: Record<string, string | number | boolean> = {}): WorldObject => ({ ...object, id: object.id + tag, values: { ...object.values, code, ...more }, arrival: { way, share: w, glass, vapour: 1, opacity: 1, weatherBorn: false } }); if (w <= a) return [body(pair[0], 'unform', unit(1 - w / a), '|leaving')]; if (w >= z) return [body(pair[1], 'form', unit((w - z) / (1 - z)), '')]; return [body(pair[1], 'form', 0, '', { labHidden: t < 1 - E }), body(pair[0], 'unform', 0, '|leaving', { labHidden: t > E, labPillowTo: object.id, labPillowWay: t, labPillowShare: Math.min(1, t / E, (1 - t) / E) })]; } /* LAB (D1781, next form D1804 (6)): ONE body a seat at every frame, whole to the eye (no body is thinned, so the ring's line is not seen through one). The leaving glass clouds over in place (to the mix's start); its vapour draws in until it is `least` of the SMALLER of the two bodies' rest sizes (PUFF_CELL; never under it); about the half the one vapour's outline goes from the leaving hour's to the arriving one's at that size, over `cross` of the way (6 to 8 frames, not one); it swells into the arriving outline; the arriving glass clears on it. */ /* LAB (D1846 (2)): the rim cell (RIM_CELL). The leaving glass clouds to `clear` of itself and no further, so its rim and lines stand; it draws in to `least` of the smaller rest size; about the half the arriving body, clouded as far and as small, is mixed over it and it is let go under that; the arriving body swells and clears. No field, no flat shape. */ if (swap.rim) { const w = unit(swap.way), m = Math.min(0.9, Math.max(0.05, swap.mix ?? RIM_CELL.mix)), a = 0.5 - m / 2, z = 0.5 + m / 2, least = Math.min(1, Math.max(0.05, swap.least ?? RIM_CELL.least)), g = Math.min(1, Math.max(0, swap.clear ?? RIM_CELL.clear)), c = Math.min(m * 0.8, Math.max(0.01, swap.cross ?? RIM_CELL.cross)), c0 = 0.5 - c / 2, c1 = 0.5 + c / 2, soft = (v: number): number => { const k = unit(v); return k * k * (3 - 2 * k); }, pa = object.id + '|leaving', pb = object.id, body = (code: string, way: 'form' | 'unform', glass: number, opacity: number, tag: string, more: Record<string, unknown>): WorldObject => ({ ...object, id: object.id + tag, values: { ...object.values, code, ...more } as WorldObject['values'], arrival: { way, share: w, glass, vapour: 1, opacity, weatherBorn: false } }), probes = [body(pair[0], 'unform', 0, 1, '|leaving', { labHidden: true }), body(pair[1], 'form', 0, 1, '', { labHidden: true })], small = (me: string, other: string, by: number) => ({ labPuff: by, labLeast: least, labMe: me, labOther: other }); if (w <= a) return [body(pair[0], 'unform', g + (1 - g) * unit(1 - w / a), 1, '|leaving', {})]; if (w >= z) return [body(pair[1], 'form', g + (1 - g) * unit((w - z) / (1 - z)), 1, '', {})]; if (w < c0) return [...probes, body(pair[0], 'unform', g, 1, '|leaving', small(pa, pb, soft((w - a) / (c0 - a))))]; if (w > c1) return [...probes, body(pair[1], 'form', g, 1, '', small(pb, pa, soft((z - w) / (z - c1))))]; const t = unit((w - c0) / c), leaves = unit(2 * (1 - t)), comes = unit(2 * t); return [...probes, ...(leaves > 0 ? [body(pair[0], 'unform', g, leaves, '|leaving', small(pa, pb, 1))] : []), ...(comes > 0 ? [body(pair[1], 'form', g, comes, '', small(pb, pa, 1))] : [])]; } if (swap.puff) { const w = unit(swap.way), m = Math.min(0.9, Math.max(0.05, swap.mix ?? PUFF_CELL.mix)), a = 0.5 - m / 2, z = 0.5 + m / 2, least = Math.min(1, Math.max(0.05, swap.least ?? PUFF_CELL.least)), c = Math.min(m * 0.8, Math.max(0.01, swap.cross ?? PUFF_CELL.cross)), c0 = 0.5 - c / 2, c1 = 0.5 + c / 2, edge = PUFF_CELL.edge, soft = (v: number): number => { const k = unit(v); return k * k * (3 - 2 * k); }, pa = object.id + '|leaving', pb = object.id, body = (code: string, way: 'form' | 'unform', glass: number, tag: string, more: Record<string, unknown>): WorldObject => ({ ...object, id: object.id + tag, values: { ...object.values, code, ...more } as WorldObject['values'], arrival: { way, share: w, glass, vapour: 1, opacity: 1, weatherBorn: false } }), probes = [body(pair[0], 'unform', 0, '|leaving', { labHidden: true }), body(pair[1], 'form', 0, '', { labHidden: true })] /* unseen draws under the bodies' own ids (an hour's turn is by its id, so each outline kept is the body's own at its own turn): both sizes are known before either body is placed */, small = (me: string, other: string, by: number) => ({ labPuff: by, labLeast: least, labMe: me, labOther: other }); if (w <= a) return [body(pair[0], 'unform', unit(1 - w / a), '|leaving', {})]; if (w >= z) return [body(pair[1], 'form', unit((w - z) / (1 - z)), '', {})]; if (w < c0) return [...probes, body(pair[0], 'unform', 0, '|leaving', small(pa, pb, soft((w - a) / (c0 - a))))]; if (w > c1) return [...probes, body(pair[1], 'form', 0, '', small(pb, pa, soft((z - w) / (z - c1))))]; const t = unit((w - c0) / c); return [...probes, body(pair[1], 'form', 0, '', { ...small(pb, pa, 1), labHidden: t < 1 - edge }), body(pair[0], 'unform', 0, '|leaving', { ...small(pa, pb, 1), labHidden: t > edge, labPillowWay: unit((t - edge) / (1 - 2 * edge)), labPillowShare: Math.min(soft(t / edge), soft((1 - t) / edge)), labPillowTo: object.id, labPillowOther: pb })]; } if (swap.one) { const w = unit(swap.way), m = Math.min(0.9, Math.max(0, swap.mix ?? 0)), a = 0.5 - m / 2, z = 0.5 + m / 2, body = (code: string, way: 'form' | 'unform', glass: number, opacity: number, tag: string): WorldObject => ({ ...object, id: object.id + tag, values: { ...object.values, code }, arrival: { way, share: w, glass, vapour: 1, opacity, weatherBorn: false } }); const leaving = m > 0 ? unit((z - w) / m) : w < 0.5 ? 1 : 0, arriving = m > 0 ? unit((w - a) / m) : w < 0.5 ? 0 : 1; return [...(arriving > 0 ? [body(pair[1], 'form', unit((w - z) / (1 - z)), arriving, '')] : []), ...(leaving > 0 ? [body(pair[0], 'unform', unit(1 - w / a), leaving, '|leaving')] : [])]; } return [one(pair[1], swap.way, ''), one(pair[0], 1 - swap.way, '|leaving')]; }), graded = staged.map((object, k) => { const form = rest ? undefined : LAB_FORM()?.[k], arrival = form ? { way: 'form' as const, share: 0, glass: form[0], vapour: form[1], opacity: 1, weatherBorn: false } : rest ? undefined : object.arrival; return { object, grade: form ? gradeOf(arrival) : gradeOfIt(object), arrival }; });
      if (!rest && staged.length > 0 && pass.name === 'glass') handed = { ...pass };
      { const lab = globalThis as { __labSun?: unknown }; if ('__labSun' in lab) lab.__labSun = [pass.shared.light?.sunDirection, frame.camera.position]; } // LAB: the key's way and the eye's place, read by a still's tool
      const hours = staged0 /* the ring's place is the stage's own hours': a lab swap's second body in a seat does not move it */, shown = (LAB_NO_HOURS() ? [] : graded).filter((one): one is { object: WorldObject; grade: Grade; arrival: WorldObject['arrival'] } => one.grade !== null);
      // The ring's own tube is here as far as its fullest hour is: it clouds over and thins with them.
      const byHours: Grade | null = shown.length ? { glass: Math.max(...shown.map((one) => one.grade.glass)), here: Math.max(...shown.map((one) => one.grade.here)) } : null;
      // THE RING DRAWN ROUND ITS CIRCLE (settings: RING_ARC; Brandon's words of Dec 9, 2026, 12:41 PM MT): where the frame hands `values.drawn` on a thing of the ring (the stage: on the NOW mark), the tube stands by that share alone, whole glass as far as it is drawn, and no longer by its hours. None handed: by its hours, as before.
      const arcOf = rest ? undefined : pass.objects.find((object) => typeof object.values.drawn === 'number') ?? (LAB_DRAWN() === undefined ? undefined : pass.objects.find((object) => object.values.mark === true)), arcStep = arcOf ? arcStepOf(LAB_DRAWN() ?? (arcOf.values.drawn as number)) : RING_ARC.steps;
      // THE FIRST BEAD GROWS FROM NOTHING (LAB; the lead's order of Dec 10, 2026, 9:10 AM MT): at the arc's first step the bead (0.73 of the cap at the tube's full width) stood whole in one frame. Where the frame hands `values.cap` on the
      // thing that carries `drawn` (the stage: 0 nothing, 1 the whole bead; none handed: 1), the first step's bead is drawn at that share of its size, its length and its width alike, about its seat on the circle; its lines with it. No step after the first reads it.
      const capShare = arcOf && arcStep <= 1 ? Math.min(1, Math.max(0, LAB_CAP() ?? (typeof arcOf.values.cap === 'number' ? arcOf.values.cap : 1))) : 1;
      const ringGrade: Grade | null = arcOf ? (arcStep > 0 && capShare > 0 ? WHOLE : null) : byHours;
      // THE RING IN A MOVE, UNSTEPPED (settings: RING_SMOOTH; fault 417's eighths, the lead's order of Dec 11, 2026, 4:04 PM MT): the tube and its core go and come by the fullest of their hours' three shares as the stage hands them, by the glass's own forming (one dress, its programs made at the door), and no longer in eighths. Not where the arc is drawn (the tube is whole glass there).
      const ringForm: readonly [number, number, number] | null = smooth && !arcOf && shown.length ? [0, 1, 2].map((k) => Math.max(...shown.map((one) => (one.arrival ? unit([one.arrival.glass, one.arrival.vapour, one.arrival.opacity][k]!) : 1)))) as [number, number, number] : null, ringMoves = ringForm !== null && ringForm.some((share) => share < 1), /* the grade the tube and the core wear: whole in a smooth move (their one dress at rest, handed its shares) */ ringWorn: Grade = ringMoves ? WHOLE : ringGrade ?? WHOLE;
      // THE MARK IN A MOVE (settings: RING_MARK): its three grades as the frame hands them, smooth (no levels), and its radius' share where the frame hands `values.radius` on it (the stage; none: 1). Nothing of it stands at opacity 0 or radius 0.
      const marks = pass.objects.filter((object) => object.values.mark === true).map((object) => { const a = rest ? undefined : object.arrival, lab = rest ? undefined : LAB_MARK(), radius = lab ? lab[1]! : rest || typeof object.values.radius !== 'number' ? 1 : unit(object.values.radius); return { object, glass: a ? unit(a.glass) : 1, vapour: a ? unit(a.vapour) : 1, opacity: lab ? lab[0]! : a ? unit(a.opacity) : 1, radius }; }).filter((one) => one.opacity * one.vapour > 0 && one.radius > 0 && (globalThis as { __labNoMark?: boolean }).__labNoMark !== true);
      // The ring's place is its hours', whether or not any glass of it is drawn yet: the NOW mark is one size at one place from its first frame (the stage's finding of 5:05 PM MT, Dec 9, 2026: with no tube it took its box's size and no lift to the eye, and changed with the first step of glass).
      const n = hours.length, cx = n ? hours.reduce((s, o) => s + o.at.position[0], 0) / n : 0, cy = n ? hours.reduce((s, o) => s + o.at.position[1], 0) / n : 0, cz = n ? hours[0].at.position[2] : 0;
      const radius = n ? Math.hypot(hours[0].at.position[0] - cx, hours[0].at.position[1] - cy) : 0;
      const tubeM = n > 1 ? radius * RING.tubeShare : 0, middle: readonly [number, number] | null = n > 1 ? [cx, cy] : null;
      if (n > 1 && ringGrade) {
        // The ring's own tube and ticks: one rigid body of solid glass through the hours' middles, drawn first so the sculptures stand on it.
        // METHOD part 11: `full glass` on iPad, `light glass` on iPhone; bent by the tube's own radius, under the glass's floor (the world's builder's word, Dec 5, 2026, 7:38 AM MT).
        const grade = frame.format.layout === 'iphone' ? 'light' : 'full';
        // The ring's lights go into light() before anything of the ring is drawn, so its own tube receives them: the NOW mark and the light that runs round the ticks.
        const swell = LAB_NOW()?.peak ? 1 + RING.mark.swell : markSwell(frame.motionBars, frame.reducedMotion);
        // A mark in a move lights the ring as far as its own light is there: its glass's clear share times how much of it stands.
        for (const { object: mark, glass, vapour, opacity, radius } of marks) { const lit = (RING.mark.near * swell * glass * vapour * opacity * markLevel(pass.shared.light?.sunAltitudeDeg, LAB_NOW()?.night)) / RING_MARK.steps; lights.push({ centreM: [mark.at.position[0], mark.at.position[1], mark.at.position[2]], radiusM: tubeM * RING.markTubes * radius, colour: [lit, lit, lit] }); }
        const turn = runnerTurn(frame.motionBars) * 2 * Math.PI;
        lights.push({ centreM: [cx + Math.sin(turn) * radius * RING.runner.at, cy + Math.cos(turn) * radius * RING.runner.at, cz], radiusM: tubeM * RING.runner.radius, colour: [RING.runner.near, RING.runner.near, RING.runner.near] });
        if (!rest && pass.shared.near) enterNear(pass.shared.near, lights, held);
        const tubePx = hold('tube', heldPx((2 * tubeM * frame.camera.focalPx) / (Math.hypot(frame.camera.position[0] - cx, frame.camera.position[2] - cz) || 1)));
        // The tube takes the sun by where it faces (settings: RING.tubeBody, RING.core.body): its body is one soft mass toward the sun, so the arc that looks to the sun is cream and the arcs that run along the light are clear; the ticks are of the wall's own glass.
        const lightWay = pass.shared.light?.sunDirection ?? RING.core.sunWhenNone, sunny = sunWay(lightWay);
        // The arc (settings: RING_ARC): from the place of the thing that carries `drawn` round the way the clock runs; the tube behind the head whole glass with its ticks, the soft length before it in short lengths that each stand at a grade of the forming (./arrival.ts), the foremost closed by a half ball; the lit core and the two edge lines as far as the whole glass, narrowing to nothing at its end.
        const arc = arcStep < RING_ARC.steps && arcOf ? arcAt(Math.atan2(arcOf.at.position[1] - cy, arcOf.at.position[0] - cx), arcStep) : null;
        // The bead's share about its seat (capShare): a place x goes to the seat + share * (x - seat).
        const grows = arc && capShare < 1 ? seat.makeTranslation((cx + radius * Math.cos(arc.from)) * (1 - capShare), (cy + radius * Math.sin(arc.from)) * (1 - capShare), cz * (1 - capShare)).scale(nearer.set(capShare, capShare, capShare)) : null, grown = (m: Matrix4): Matrix4 => (grows ? m.premultiply(grows) : m);
        if (arc && ownHere) {
          const arcKey = `|${grade}|${Math.round(radius * MICRO)}|${sunny.step}|${Math.round(arc.from * MICRO)}|${arcStep}|${JSON.stringify(LAB_TIP() ?? '')}`;
          // ONE BODY in the tube's own dress: the tube, thinning to nothing at its head (`wide`), with the ticks: each tick grows from the tube behind the whole glass's end, its point of light with it, a wave of them (`grown`).
          shop.plain(pass, `arc${arcKey}`, () => merge([arc.joined ? ringMesh(radius, tubeM, RING.steps, RING.sides) : arcTubeMesh(radius, tubeM, RING.steps, RING.sides, arc.from, -Math.max(arc.body, 1e-6), [true, arc.cap > 0], RING_ARC.capRings, arc.meet), ringTicksMesh(radius, RING.ticks, arc.grown), ringGlintsMesh(radius, RING.ticks, radius * RING.glint.size, RING.glint.steps, RING.glint.rings, { x: sunny.x, y: sunny.y, toEye: RING.glint.toEye }, arc.grown)]), tubeDress(radius, grade, sunny, WHOLE, tubePx), grown(base.makeTranslation(cx, cy, cz)));
        }
        if (ownHere && !arc) shop.plain(pass, `ring|${grade}|${Math.round(radius * MICRO)}|${sunny.step}${gradeKey(ringWorn) + movePx(ringWorn, tubePx)}${LAB_TICKS() ? JSON.stringify(LAB_TICKS()) : ''}`, () => { const lt = LAB_TICKS(), ticks = { ...RING.ticks, ...(lt?.tube !== undefined ? { tube: lt.tube } : {}), ...(lt?.from !== undefined ? { from: lt.from } : {}), ...(lt?.to !== undefined ? { to: lt.to } : {}), ...(lt?.hourTo !== undefined ? { hourTo: lt.hourTo } : {}), ...(lt?.leanDeg !== undefined ? { leanDeg: lt.leanDeg } : {}) }; return merge([ringMesh(radius, tubeM, RING.steps, RING.sides), ...(lt?.off ? [] : [ringTicksMesh(radius, ticks)]), ...(lt?.off || lt?.noGlint ? [] : [ringGlintsMesh(radius, ticks, radius * (lt?.glint ?? RING.glint.size), RING.glint.steps, RING.glint.rings, { x: sunny.x, y: sunny.y, toEye: RING.glint.toEye })])]); }, tubeDress(radius, grade, sunny, ringWorn, tubePx), base.makeTranslation(cx, cy, cz), ringMoves ? ringForm! : STANDS);
        // The tube's lit core, one draw over the tube (settings: RING.core): the core leans to the tube's side away from the light all round the ring (inner side on the arcs toward the light, outer side on the far arcs), as a rod of glass gathers its light there, and it is there as far as the tube runs across the light: two soft masses, toward the sun and away from it, none where the tube runs along the light.
        const side = coreSide(lightWay);
        const near = (tubeM * RING.core.frontTubes) / (Math.hypot(frame.camera.position[0] - cx, frame.camera.position[1] - cy, frame.camera.position[2] - cz) || 1);
        // The split of the one light (the lead's ruling 2 of Dec 6, 2026, 5:59 AM MT; settings: RING.core.body.along): the glass gives a milk the sun on the side of its masses the sun stands on and the sky's fill everywhere. So each mass stands off the arc it lights: the two above toward the ring's middle and past the far arc, so both arcs across the light lie on their masses' sunward side and take the sun's cream; and one mass by each arc that runs along the light, set toward the sun from it, so that arc lies on its mass's side away from the sun and keeps the zenith's blue alone. No draw, no light added.
        // Where the eye stands before the ring, across its plane, in steps of the ring's radius (settings: RING.core.eyeSteps): the band's faces lean square to the sight, and the mesh is one per step.
        const eyeStep = hold('eye', { x: Math.round(((frame.camera.position[0] - cx) / radius) * RING.core.eyeSteps), y: Math.round(((frame.camera.position[1] - cy) / radius) * RING.core.eyeSteps) });
        const run = arc && !arc.joined ? arc : null; // the arc while it still has its two round ends (arcAt, `joined`); after, the lines are the ring's own
        if (ownHere) shop.plain(pass, `core|${grade}|${Math.round(radius * MICRO)}|${side.step}|${sunny.step}|${eyeStep.x}|${eyeStep.y}${gradeKey(ringWorn)}|p${tubePx}${run ? `|${Math.round(run.from * MICRO)}|${arcStep}` : ''}` /* fault 373: the core's dress reads the tube's px at rest too (its edge's cover, coreDress), so that px stands in its key always, not in a move alone: a ring come whole from another size no longer wears that size's edge */, () => { const eye = { x: (eyeStep.x * radius) / RING.core.eyeSteps, y: (eyeStep.y * radius) / RING.core.eyeSteps }, /* the arc's lines end between the ring's own steps: finer steps while it is drawn, and each edge line round the cap (./geometry.ts) */ lineSteps = RING.core.steps * (run ? RING_ARC.lineSteps : 1), TURN = 2 * Math.PI, round = run && run.cap > 0 ? { at: (((run.from - run.body) % TURN) + TURN) % TURN, part: run.closes, rings: RING_ARC.capRings, /* D442: as far round the cap as the cap itself stands (./geometry.ts arcTubeMesh, `meet`) */ ...(run.meet === undefined ? {} : { top: Math.asin(Math.min(1, Math.sin(run.meet) / RING.tubeShare)) }) } : undefined; return merge([bandRingMesh(radius, tubeM * RING.core.radius, tubeM * RING.core.off, side, RING.core.sharp, lineSteps, RING.core.thin, sunny, RING.core.covers, 2 * tubeM * RING.core.fade, RING.core.facing.low, RING.core.facing.high, eye, run?.shown, run?.rows.core), /* the tube's two edge lines (settings: RING.edge, RING.edgeFar) */ edgeRingMesh(radius, tubeM, RING.edge, sunny, false, lineSteps, 2 * tubeM * RING.core.fade, RING.edge.low, RING.core.facing.high, eye, run?.lined, round, run?.rows.edge), edgeRingMesh(radius, tubeM, RING.edgeFar, sunny, true, lineSteps, 2 * tubeM * RING.core.fade, RING.edgeFar.low, RING.core.facing.high, eye, run?.lined, round, run?.rows.edge)]); }, coreDress(radius, grade, sunny, ringWorn, tubePx), grown(base.makeTranslation(cx + (frame.camera.position[0] - cx) * near, cy + (frame.camera.position[1] - cy) * near, cz + (frame.camera.position[2] - cz) * near).scale(nearer.set(1 - near, 1 - near, 1 - near))), ringMoves ? [1, 1, coreSeen(ringForm!)] : STANDS); // brought toward the eye along each place's own sight (smaller by the same share), so the band lies where it was built on the tube: brought nearer whole it stood larger than the tube by that share, short of the inner line on the arc toward the sun and over the outer line on the arc away from it
      }
      for (const { object: hour, grade: at, arrival: arrives } of hoursHere ? shown : []) {
        const [x, y, z] = hour.at.position, spanM = hour.box[0] * hour.at.scale[0];
        const dx = frame.camera.position[0] - x, dy = frame.camera.position[1] - y, dz = frame.camera.position[2] - z, far = Math.hypot(dx, dz), all = Math.hypot(dx, dy, dz) || 1, front = (tubeM * RING.frontTubes) / all;
        // A clear night's body (the moon alone, the stars) stands outside the tube's line, as both pictures have it (settings: RING.nightOut, a table fitted to the pictures).
        const code = typeof hour.values.code === 'string' ? hour.values.code : '', away = middle && (RING.nightOut.codes as readonly string[]).includes(code) ? (tubeM * nightOut(x - middle[0], y - middle[1], frame.format.layout === 'iphone' ? RING.nightOut.small : RING.nightOut.medium)) / (Math.hypot(x - middle[0], y - middle[1]) || 1) : 0;
        base.makeTranslation(x + dx * front + (middle ? (x - middle[0]) * away : 0), y + dy * front + (middle ? (y - middle[1]) * away : 0), z + dz * front);
        const puffed = puffSize(hour.values); if (puffed !== 1) base.multiply(labScale.makeScale(puffed, puffed, puffed)); // LAB (D1781, D1804 (6)): the puff's size, about the hour's own middle
        const px = hold(`hour|${hour.id}|${code}`, (spanM * frame.camera.focalPx) / far);
        labLift = liftGiven(hour, marks[0]?.object, code);
        labOutlineOnly = hour.values.labHidden === true;
        readout.push(shop.draw(pass, base, hour.id, code, spanM, share.small ? Math.min(px, SMALL_PX) : px, 'ring', false, at, joinedAt(code, frame.format.tier), code === 'I01' && frame.format.layout !== 'desktop' ? raysGiven(RING_SUN_RAYS[frame.format.layout], hour, marks[0]?.object, tubeM) : 1, LAB_ROAD() !== 'none' && !STEPPED_HOUR(code) ? (smooth && arrives && partly(arrives) ? [arrives.glass, arrives.vapour, arrives.opacity] : STANDS /* ONE DRESS AT REST AND IN A MOVE: the hour wears its forming dress always, whole at rest, so the door makes it and the ring's first frame in the opening or in a move makes no dress */) : undefined));
        if (labOutlineOnly) { readout.pop(); labOutlineOnly = false; }
        if (typeof hour.values.labPillowWay === 'number') shop.pillow(pass, hour.id, String(hour.values.labPillowTo), hour.values.labPillowWay, hour.values.labPillowShare as number, puffed, typeof hour.values.labPillowOther === 'string' ? puffSize({ ...hour.values, labMe: hour.values.labPillowOther, labOther: hour.values.labMe }) : 1, typeof hour.values.labPuff === 'number' ? 0 : LAB_FIELD.swell);
      }
      labLift = 1;
      for (const { object: mark, glass, vapour, opacity, radius } of ownHere ? marks : []) {
        const r = tubeM > 0 ? tubeM * RING.markTubes : (mark.box[0] * mark.at.scale[0] * RING.markShare) / 2;
        const labAt = (globalThis as { __labMarkAt?: number }).__labMarkAt, at0 = labAt === undefined || !hours[labAt] ? mark.at.position : hours[labAt].at.position /* LAB: the mark staged at an hour's seat */, seat = hours.reduce<(typeof hours)[number] | undefined>((least, hour) => (!least || Math.hypot(hour.at.position[0] - at0[0], hour.at.position[1] - at0[1]) < Math.hypot(least.at.position[0] - at0[0], least.at.position[1] - at0[1]) ? hour : least), undefined), [x, y, z] = seat && middle && !LAB_NOW()?.tube ? markBeside(at0, seat.at.position, middle, seat.box[0] * seat.at.scale[0], r, { ...besideOf(typeof seat.values.code === 'string' ? seat.values.code : null), ...LAB_NOW() }) : at0, dx = frame.camera.position[0] - x, dy = frame.camera.position[1] - y, dz = frame.camera.position[2] - z, all = Math.hypot(dx, dy, dz) || 1, front0 = (tubeM * RING.frontTubes * (LAB_NOW()?.front ?? 1) * underGiven(seat, at0)) / all;
        // A mark in a move stands before an hour that forms at its seat (the stage's finding of Dec 9, 2026, 7:10 PM MT: the hour's bodies hid it in one frame): nearer the eye along the sight by `before` of an hour's span, and smaller by as much, so its place and size in the picture are the same.
        const before = (globalThis as { __labMarkBefore?: number }).__labMarkBefore ?? RING_MARK.before, front = (LAB_NOW()?.before /* LAB (D1252): at rest as in a move, so no body of the ring hides it */ || (!rest && (opacity < 1 || radius < 1))) && hours[0] ? front0 + (before * hours[0].box[0] * hours[0].at.scale[0]) / all : front0, held0 = (1 - front) / (1 - front0);
        // Its light swells on beat 1 of every bar (MOTION 7.1); the dress takes its light when it is made, so the swell is drawn in `levels` steps, each its own dress.
        const now = LAB_NOW()?.peak ? RING.mark.levels : Math.round(((markSwell(frame.motionBars, frame.reducedMotion) - 1) / RING.mark.swell) * RING.mark.levels);
        const far = Math.hypot(dx, dz) || 1;
        // Its ball by its radius' share, never narrower than `leastPx` while it is seen: round on every frame.
        const markPx = (2 * r * frame.camera.focalPx) / far, from = LAB_MARK()?.[6] ?? (LAB_BEAD() as { from?: number } | undefined)?.from ?? 0 /* LAB: the share of its size the ball has at its first light (a glow that comes, not a dot that grows) */, size = Math.max(from + (1 - from) * radius, Math.min(1, RING_MARK.leastPx / markPx)) * held0;
        // The door's walk asks every level of the swell, so the bar's first beat makes nothing (the lead's ruling of Dec 7, 2026, 12:22 AM MT, (c)).
        const bead = LAB_BEAD(), rc = r * (bead?.core ?? 1);
        // The paler ring: behind the core along the sight (so the core covers it) and larger by as much, drawn before it, so the core's soft outline lies over it.
        if (bead?.shell) { const f2 = front - (bead.shell.back * r) / all, s2 = ((bead.shell.size ?? 1) * size * (1 - f2)) / (1 - front); shop.plain(pass, `markshell|${Math.round(r * MICRO)}|${markLevel(pass.shared.light?.sunAltitudeDeg, LAB_NOW()?.night)}|${JSON.stringify(bead.shell)}`, () => ball(r, 16, 8), shellWear(r, bead.shell, markLevel(pass.shared.light?.sunAltitudeDeg, LAB_NOW()?.night) / RING_MARK.steps), base.makeScale(s2, s2, s2 * (bead.shell.flat ?? 1)).setPosition(x + dx * f2, y + dy * f2, z + dz * f2), [glass, vapour, ((bead.shell as { power?: number }).power ? opacity ** (bead.shell as { power?: number }).power! : markSeen(opacity, (bead.shell as { q?: number }).q)) * ((bead.shell as { seen?: number }).seen ?? 1) * ringSeen(seat, at0) /* LAB: the paler ring see-through by its own opacity, so the tube's line shows in it */]); }
        for (const level of rest ? Array.from({ length: RING.mark.levels + 1 }, (_, n) => n) : [now]) shop.plain(pass, `mark|${Math.round(r * MICRO)}|${level}|${markLevel(pass.shared.light?.sunAltitudeDeg, LAB_NOW()?.night)}${JSON.stringify((globalThis as { __labBead?: unknown }).__labBead ?? '')}`, () => ball(rc, bead?.fine ?? 16, (bead?.fine ?? 16) / 2) /* LAB: a finer ball: on the 16 by 8 ball the outline's faces carry normals turned from the eye, where the glass reckons no way through the body and so no light (src/world/glass/shaders.ts line 56, read) */, markWear(rc * (bead?.lit ?? 1) /* LAB: the ball of light larger than the core's mesh by `lit`, so no pixel of the mesh lies in the ball's clear rim (there the glass shows the scene behind WITHOUT the shell, which is glass of the same pass: single dark pixels on the core's outline, MEASURED Dec 9, 2026, 8:24 PM MT) */, level, markLevel(pass.shared.light?.sunAltitudeDeg, LAB_NOW()?.night)), base.makeScale(size, size, size).setPosition(x + dx * front, y + dy * front, z + dz * front), [glass, vapour, markSeen(opacity)]);
      }
      if (!rest && pass.name === 'glass') last = readout;
  };
  return {
    passes: GLASS_PASSES,
    draw(pass: PartPass) {
      if (pass.name === GLASS_PASSES[0]) shop.next();
      walk(pass, false);
    },
    info: () => ({ small: RING_PART_NAME, hours: last, notDrawn: last.filter((one) => !one.drawn).map((one) => one.code), door: shop.doorInfo() }),
    // The door behind the preloader (./door.ts): the ring of the frame that will be drawn (the door by name), or of the frame last handed with its hours, as it stands at rest, the mark at every level; then every program the ring can ever be drawn by. One piece a call.
    warmBuffers(_renderer, layout: Layout, frame, step) {
      if (step === FILL) return false;
      const given = frame ? doorPass(frame, RING_PART_NAME) : handed, pass = given && given.frame.format.layout === layout ? given : null;
      // At rest at every level (in capture, at its own alone), so a step of the level makes nothing either.
      const tiers = pass ? (pass.frame.format.tier === 'final' ? (['final'] as const) : LEVELS) : [];
      return shop.door(pass && (() => { for (const tier of tiers) walk({ ...pass, frame: { ...pass.frame, format: { ...pass.frame.format, tier } } }, true); }), all, RING_PASSES);
    },
    dispose: () => shop.dispose(),
  };
}

/**
 * The icon inside a jar of Places (the land's part, src/world/land/dome-inside.ts; MOTION 7.5: "the matching icon ... at medium size"): the icon of each
 * object's code at its box's width, as an hour of the ring is drawn. `part`: the name the land asks it by.
 */
export function createDomeWeatherDrawer(context: PartContext, part: string, arrives = false, share = 1): PartDrawer {
  const shop = workshop(context), base = new Matrix4(), glintAt = new Matrix4(), glintSize = new Matrix4();
  let last: Readout[] = [];
  // `arrives` (Tonight's hours, settings: TONIGHT_HOURS_PART): each is drawn at the grade its arrival hands (./arrival.ts), as an hour of the ring, and not at all while nothing of it stands. `share`: the icon's width as a share of the box's (settings: TONIGHT_HOURS_SHARE).
  const walk = (pass: PartPass): Readout[] => pass.objects.flatMap((body) => {
    const [x, y, z] = body.at.position, spanM = body.box[0] * body.at.scale[0] * share, grade = arrives ? gradeOf(body.arrival) : WHOLE;
    if (grade === null) return [];
    const px = (spanM * pass.frame.camera.focalPx) / (Math.hypot(pass.frame.camera.position[0] - x, pass.frame.camera.position[2] - z) || 1);
    // THE HOUR NOW (settings: TONIGHT_NOW; MOTION 7.3): Tonight's hours hover, a wave along the row, the hour now whole and the others at half, with their events at half rate.
    const now = Number(body.values.index) === TONIGHT_NOW.index, lift = arrives && typeof body.values.phase === 'number' ? tonightHover(pass.frame.motionBars, body.values.phase, spanM, now, TONIGHT_NOW.others, px <= SMALL_PX, pass.frame.reducedMotion) : 0;
    const readout = shop.draw(pass, base.makeTranslation(x, y + lift, z), body.id, String(body.values.code), spanM, px, 'ring', false, grade, false, 1, undefined, undefined, arrives && !now);
    // THE GLINT (settings: TONIGHT_GLINT; MOTION 7.3): a small star of light at the hour's foot as the tube's light passes under it, once a loop; only an hour that stands whole catches it.
    if (arrives && readout.drawn && isWhole(grade) && typeof body.values.phase === 'number') {
      // Under the film's cue (settings: TONIGHT_CUE) the stars go by the cue, one hour each half beat from now, and the loop's own glint is off.
      const cued = (pass.frame.events ?? []).find((event) => event.name === TONIGHT_CUE.name && event.by === 'cue' && (event as { on?: unknown }).on === TONIGHT_CUE.on && !event.waiting); // `on`: the runtime's own field (RunningEvent, src/motion/events.ts), not yet in WorldEvent.
      const on = cued
        ? tonightCuedGlint(pass.frame.motionBars, cued.startBars, Number(body.values.index), TONIGHT_CUE.everyBeats, TONIGHT_GLINT.riseBeats, TONIGHT_GLINT.fadeBeats) * cued.strength
        : tonightGlint(pass.frame.motionBars, body.values.phase, TONIGHT_GLINT.riseBeats, TONIGHT_GLINT.fadeBeats, pass.frame.reducedMotion);
      if (on > 0) {
        const starM = spanM * TONIGHT_GLINT.span, starPx = px * TONIGHT_GLINT.span;
        shop.plain(pass, `tonight-glint|${Math.round(starM * MICRO)}`, () => starMesh(starM, STARS.ring), { ...pearlDress('medium', starM * STARS.ring.waist * 2, RING.sparkle, [[0, 0]]), edgeCoverPx: STARS.edgePx, inner: { own: GLEAM.ringStar.own } },
          glintAt.makeTranslation(x, y - spanM * TONIGHT_GLINT.foot, z).multiply(glintSize.makeScale(on, on, on)), undefined,
          [{ at: [0, 0, 0], radiusM: Math.max(TONIGHT_GLINT.radius, FINEST_PX / 2 / Math.max(starPx, 1e-6)) * starM, amount: TONIGHT_GLINT.amount * on }]);
      }
    }
    return [readout];
  });
  return {
    passes: GLASS_PASSES,
    draw(pass: PartPass) {
      if (pass.name === GLASS_PASSES[0]) shop.next();
      const readout = walk(pass);
      if (pass.name === 'glass') last = readout;
    },
    info: () => ({ small: part, icons: last, door: shop.doorInfo() }),
    // The door behind the preloader (./door.ts): the icons of the frame that will be drawn where the door is asked by name, and no program besides theirs (a jar's code is its place's, and stays). One piece a call.
    warmBuffers(_renderer, layout: Layout, frame, step) {
      if (step === FILL) return false;
      const pass = frame && frame.format.layout === layout ? doorPass(frame, part) : null;
      return shop.door(pass && (() => { walk(pass); }), []);
    },
    dispose: () => shop.dispose(),
  };
}

/** Gives the registry this folder's drawers. */
/** The glint's small star of light (Tonight's, settings: TONIGHT_GLINT; the night bodies', NIGHT_EVENTS.glint): a star of the ring's make with a light of its own at its heart. */
export const glintWear = (starM: number): GlassDressOptions => ({ ...pearlDress('medium', starM * STARS.ring.waist * 2, RING.sparkle, [[0, 0]]), edgeCoverPx: STARS.edgePx, inner: { own: GLEAM.ringStar.own } });

export function registerSmallParts(register: (name: string, factory: PartFactory, without?: (frame: WorldFrame) => boolean) => void): void {
  // The icons' boxes are no object of a frame: the third word says whether this frame has one to draw, so the door by name (the world's `partsOf`) meets the part before the frame is drawn. A frame that carries no list of icons has none.
  register(ICON_BOX_PART, createIconBoxDrawer, (frame) => frame.format.diagnostic !== OFF_VIEW && Array.isArray(frame.icons) && boxesOf(frame, true).length > 0);
  register(RING_PART_NAME, createHourRingDrawer);
  // The night bodies at the sculpture's size (./night.ts; the lead's plan of the seats, D300): a drawer a part, in place of the stage's box.
  for (const part of NIGHT_PARTS) register(part, createNightDrawer(part, glintWear));
  // The ice crystals on the northern lights' crescent (./ice.ts), in place of the stage's box: after the crescent, so they are drawn over it.
  register(ICE.part, createIceDrawer);
  // Tonight's hour sculptures (settings: TONIGHT_HOURS_PART), in place of the stage's box: the icon of each hour's code, as an hour of the ring is drawn.
  register(TONIGHT_HOURS_PART, (context) => createDomeWeatherDrawer(context, TONIGHT_HOURS_PART, true, TONIGHT_HOURS_SHARE));
  // The fine bubbles inside Tonight's tube (./tube.ts): no object of a frame, so the third word says whether this frame holds a tube; after the hours, in its own pass after the glass.
  register(TUBE_BUBBLES.part, createTubeBubblesDrawer, (frame) => tubeOf(frame) !== null);
  // The fine bubbles in Wind's streams (./windbubbles.ts): no object of a frame, so the third word says whether this frame holds the figure; in its own pass after the glass.
  register(WIND_BUBBLES.part, createWindBubblesDrawer, (frame) => figureOf(frame) !== null);
}
