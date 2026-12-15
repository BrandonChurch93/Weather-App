// The small family: the row of plates (part `platforms`) and the icon over each (part `small-icons`), as real glass.
// Every shape is made in code (geometry.ts), moves by a formula of the frame's motion time (motion.ts) and is dressed in
// the one glass (src/world/glass/dress.ts): the plates, the sun, the bolt and the drops as `solid` (the small bodies'
// glass, ruling D80: true radius, a slab for flat faces, a reach of their own), the clouds as `shell`, at the `full` grade on Desktop and iPad and `light` at 48 CSS px and under (ruling D77), in the passes mirror,
// glass-back and glass. Its light is the frame's, through the
// glass. Nothing here keeps anything from one frame to the next but its meshes.
import { Camera, Matrix4 } from 'three';
import type { AppConfig } from '../../core/config';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { cameraConfig } from '../../scenes/camera';
import { HEIGHT_SHARES, ICON_SIDE_SHARE, PITCH_M } from '../../scenes/week/settings';
import { GLASS } from '../glass/settings';
import { dressGlass, GLASS_PASSES, type GlassDress, type GlassDressOptions, type GlassInnerLight } from '../glass/dress';
import type { PartContext, PartDrawer, PartFactory, PartPass } from '../index';
import { setNear, type NearLight } from '../light/bodies';
import { lightOf } from '../light/frame';
import { LIGHTNING } from '../light/lightning';
import { exposureOf } from '../sky/air';
import { createDomeWeatherDrawer } from '../small';
import { coreLevel } from '../smoke';
import { ICE_PLATE } from '../water/ice';
import { barsMesh, heft, blizzardFlakesMesh, curtainMesh, spiralMesh, funnelMesh, iconThermoLiquid, iconThermoMesh, boltMesh, bowBandMesh, bulbTubeMesh, cloudMesh, flakeMesh, fogBarsMesh, hungIciclesMesh, ribbonLine, ribbonsMesh, strandsMesh, windMesh, crystalMesh, iciclesMesh, dropMesh, crescentForm, halfBallMesh, hangingDropMesh, moonMesh, pieced, plateMesh, plateTop, starsMesh, sunBallMesh, sunMesh, triangleCount, type CloudForm, type FamilyMesh, type MoonPhase, type Scale, type SunShape } from './geometry';
import { MOTION } from '../shared/motion';
import { barSlide, measuredLine, ribbonPasses, ribbonRun, strandClimb, curtainPass, armPoint, bowGleam, liquidStretch, thermoTremble, flakeRide, funnelLean, funnelTurn, boltLight, stormGlow, cloudSlide, coreBreath, crystalTurn, cuedDripStart, cuedDrop, cuedDropX, dropAt, dropMiddleY, flakeTurn, hoverLift, icicleDrip, iconIcicleBead, kindFlare, laneRains, loopAt, mercuryLevel, moonGleam, plateMove, raysTurn, spiralTurn, upwindSteps } from './motion';
import { NIGHT_MOON, type NightMoon } from './crescent';
import { ALL_CODES, BEAD, STAND_IN_UNBUILT_CODE_BEAD } from './bead';
import { FLAKE, RIBBON_RUN, type RibbonSet, DRIP_CUE, KIND_BREATH, KIND_FLARE, kindSunBody, kindSunFire, KIND_SUN_NIGHT, kindMoonHere, THERMO_TREMBLE, ARCH_SUN, GLOSS, NIGHT_RIM, nightShare, STORM_GLOW, SMALL_WEIGHT, ARRIVAL, ARRIVAL_PLATE, BLIZZARD, BOLT, BOW, COLD, CURTAIN, SPIRAL, WINDY_CLOUD, DUST, FOG, FREEZE, HAZE, HOT, SMOKE, THERMO, TORNADO, WIND, BUDGET, BURSTS, BUILT_CODES, CARRY, CLOUD, CRYSTAL, ICICLES, DROPS, GLASS_FLOOR_RADIUS_M, GRADE, ICON, MOON, MOON_BALL, NIGHT_CLOUD, NO_ARMS, PAIRS, PLACES, PLATE_CODES, PLATE, PLATE_THIN, RAINS, SMALL_GLASS, STARS, THUNDER_NIGHT, TRIOS, NO_CODE, SUN, SUN_MIRROR, SWIRL_AT, KIND_SUNS, KIND_THERMOMETERS, THERMOMETER, type KindSun, type KindThermometer, type PlateCode, type PlateTurn, ROW_COST, type RowCost } from './settings';

const RAD = Math.PI / 180;
const MICRO = 1e6;
/** Dressed meshes kept between frames; past this, those the frame in hand did not draw are let go (sizes change only inside a move between layouts). */
const KEPT_DRESSES = 48;

export type Tint = 'amber' | 'smoke' | null;
export interface IconPiece {
  name: string; place: 'sun' | 'cloud' | 'bolt' | 'drop' | 'moon' | 'back' | 'bow' | 'bars' | 'wind' | 'flakes' | 'icicles' | 'strands' | 'thermo' | 'funnel' | 'spiral' | 'curtain'; body: 'solid' | 'shell'; tint: Tint; mesh: FamilyMesh; draws: number; lane: number;
  /** A tinted solid with a tint of its own (a band of I16's bow, `BOW.takes`): what it takes of the light across `acrossM`, in place of a named tint's. */
  takes?: readonly [number, number, number];
  /** A tinted solid: the path, metres, its tint is reckoned across (the ball's own middle). */
  acrossM?: number;
  /** Drawn this many metres nearer the eye along the eye's own line to it, and smaller by as much, so it is seen where it stands (the lit part of the Moon screen's ball, `MOON_BALL.screen`). */
  nearerM?: number;
  /** A solid with flat faces: its thickness between them, metres. */
  slabM?: number;
  /** LAB (I17 sitting 14): a clear solid's own take of the light that passes through it, a metre, the same of every colour (the bolt's dark clear body, `BOLT.edge.takesPerM`). */
  takesPerM?: number;
  /** A solid with a light of its own (a moon is a light, D91): its colour, its lights in the body's own space at a share of the fitted amount (given anew for each draw), and the most times that amount it may be given toward dusk. */
  inner?: { own: readonly [number, number, number]; lights: (share: number, gleam?: { at: number; share: number }) => GlassInnerLight[]; most: number };
  /** A bolt's own light (settings: BOLT.pulse): the bell at a place on the bolt (0 its top to 1 its tip; null: its middle, wide) at a level and the hour's share, in the piece's own space. In a dress that has a light within already (I19's crescent) it takes that light's colour. */
  pulse?: { own: readonly [number, number, number]; lights: (at: number | null, level: number, share: number) => GlassInnerLight[]; most: number };
  /** A light that runs inside the body (settings: SMOKE.climb, RIBBON_RUN): its colour where it has one of its own (else the body's sun of light()), its lights in the piece's own space at a share of the loop, at the hour's share of a fitted own amount and by the frame's wind (given anew for each draw), and the most times that amount. */
  climb?: { own?: readonly [number, number, number]; /** LAB (I17 sitting 21): the share by which the body's own vapour hides these lights (the glass's `inner.under`). */ under?: number; lights: (loop: number, reduced: boolean, share: number, windMph?: number | null) => GlassInnerLight[]; most: number };
  /** A solid: how far behind it the leaving ray is landed, metres. */
  reachM?: number;
  /** The glass's `seenWide` (the world's): a ball holds a small upright picture of a wide field. The Moon screen's ball. */
  seenWide?: number;
  /** A mesh of pieces under one dress (geometry.ts, `pieced`; the glass's `pieceLook`): for each piece of the mesh, in its order, the place it stands at (a name of the icon's `PLACES`) and its look,
   * [share of the dress's body (`milk`), share of its absorb colour]. One draw. The piece's own light (`inner`), where it has one, is the first part's. */
  parts?: readonly { place: 'moon' | 'bolt'; look: readonly [number, number] }[];
  /** A solid that lets what is drawn before it show through: the whole body's opacity, under 1 (told to the glass with the body's forming, `GlassDress.arrival`'s third number); left out, whole. */
  opacity?: number;
  /** A solid: the sky's mirror image on its front face, as a share of Fresnel's own (the glass's `sheen`); left out, the glass's. */
  sheen?: number;
  /** `false`: the piece is not drawn in the sea's image (the mirror's pass): the clear ball round a pearl over a plate (`MOON_BALL.plateImage`); left out, it is. */
  imaged?: boolean;
  /** A solid: a glint of its own in place of its size's (the Moon screen's ball, `MOON_BALL.screen.ball`). */
  glint?: { gain: number; tight: number };
  /** The cloud's wall (`CLOUD.wall`): the glass's `rimTint`, `rimFacing` and `rimFar`, handed to the dress as they are. */
  wall?: Pick<GlassDressOptions, 'rimTint' | 'rimFacing' | 'rimFar'>;
  /** A solid with a body: the share of its read that keeps no image, its bright lines' amount, whether it carries the sun's fire (a ball `acrossM` wide about its origin), and the balls of its white body with its brightness. */
  blur?: number; rim?: number; rimThin?: number; tube?: { sunShare?: number; inShare: number; amount: number; wideShare: number; bandShare?: number; widthM?: number; footShare?: number; sideLean?: number; lobes?: { centreTimes: number; radiusTimes: number; joinM: number } }; fire?: boolean; milk?: { masses: readonly (readonly [number, number, number, number])[]; depthAcross: number; tileM: number; noise: number; bright: number; cover: number; sun: number; fill?: readonly [number, number, number]; thinBright?: number; rimSoft?: number; facet?: number; sunEven?: number; near?: number; billow?: number; shade?: number; /** The masses' own colour: what they keep of light()'s red, green and blue (the glass's `milk.tint`; no light of their own). */ tint?: readonly [number, number, number]; /** LAB (I17 sitting 10): the vapour stands in wisps (the glass's `milk.flow` up, held still, and `milk.wisp`). */ wisp?: readonly [number, number, number, number]; /** LAB (I17 sitting 20): which way the wisps are drawn out (the glass's `milk.flow`; left out: up). */ flow?: 'up' | 'out' };
  /** LAB (I17 sitting 20): a solid's own cover at its outline in place of its size's (`SMALL_GLASS.edgeCoverPx`). */
  edgeCoverPx?: number;
}

/** The pieces of one icon, by code: what each is, which body the glass draws it as, how many triangles, and how many draws. For the drawer, the tests and the readout.
 * `drops`: a rain icon's drops as `one` piece (one mesh that names a piece a lane, one draw: what the platforms' drawer draws, the table's 2 draws an object) or `each` its own piece
 * (a draw a drop: what the small icons' drawer in src/world/small/ still takes; its builder's to move).
 * `pearlFine`: the Moon screen's lit part cut this many times finer than I06's, where the drawer names its level's own (`pearlFines`); left out, the whole (`MOON_BALL.screen.pearlFine`), as before.
 * `cloudDetail`: how fine the icon's cloud is cut, where a caller wants its own (the lead's word of Dec 6, 2026, 9:35 AM MT, 4: the hours list's small cloud); left out, the scale's own (`CLOUD.detail`), as before.
 * `sunShape`: the sun's own shape where a caller has one (the drawer hands a shape to an icon that stands over a plate, Now's row, and to no other: `SUN.rowAlone`, its layout's, to the lone sun, and to a sun behind a cloud the row's spike, `SUN.rowBehind`, over `SUN.rowSmall`, the longer rays, where the icon is small; the lead's rules of Dec 8, 2026, 8:18 PM MT and of Dec 10, 2026, 11:05 and 11:38 PM MT, D450 (4) and D452); left out, the icon's, as before. */
export function iconPieces(code: PlateCode, spanM: number, scale: Scale, drops: 'each' | 'one' = 'each', cloudDetail?: number, pearlFine?: number, sunShape?: SunShape): IconPiece[] {
  const piece = (name: string, place: IconPiece['place'], body: IconPiece['body'], tint: Tint, mesh: FamilyMesh, more: Partial<IconPiece> = {}): IconPiece => ({ name, place, body, tint, mesh, draws: 1, lane: 0, ...more });
  // The sun: one body of glass, one draw: a clear ball with clear rays, an amber body with the inner light inside the ball.
  const sun = (share: number): IconPiece[] => [piece('sun', 'sun', 'solid', 'amber', sunMesh(spanM * share, scale, 1, sunShape), { acrossM: 2 * spanM * share * SUN.ballShare, reachM: SUN.rayReachM, blur: SUN.blur, rim: SUN.rim, rimThin: SUN.rayRimThin, fire: true })];
  // The cloud: a solid of clear glass with a white body inside, summed by formula through its own balls (the thunder cloud's is dark).
  // `clear` (I09, `NIGHT_CLOUD.clear`): the cloud as clear glass with a thick rim and next to no white body, less than whole so the moon drawn before it shows through.
  const cloud = (share: number, smoke = false, beside = false, clear?: typeof NIGHT_CLOUD.clear, detail = cloudDetail) => {
    // The cloud before the sun takes the sun's ball as light()'s nearby light (`CLOUD.milk.near`).
    const mesh = cloudMesh(spanM * share, scale, detail, smoke && scale !== 'small' ? labI17().form ?? CLOUD.smokeForm : undefined);
    // Each soft mass of the vapour: drawn in from its lobe's middle, with a soft radius that leaves the clear rim all round.
    const W = spanM * share, M = CLOUD.milk, C = clear ? NIGHT_CLOUD.wall : CLOUD, T = C.tube, vessel = smoke && scale !== 'small' ? CLOUD.vessel : null; // LAB (I17 sitting 9): the dark cloud at the medium scale is a thick clear vessel (`CLOUD.vessel`)
    const drawIn = smoke ? M.smokeDrawIn * (vessel ? vessel.smokeIn : 1) : M.drawIn; // the vessel's smoke is drawn further to the cloud's middle (`CLOUD.vessel.smokeIn`); the wall's line is not (`centreTimes` below)
    const softShare = (smoke ? M.smokeSoftShare : M.softShare) * (vessel ? vessel.smokeShare : 1); // the vessel's smoke stands smaller in its middle (`CLOUD.vessel.smokeShare`); the wall's line keeps the lobes it had (`radiusTimes` below)
    const soft = (lobe: readonly [number, number, number, number]) => softShare * Math.max(lobe[3] - W * M.rimShare, W * M.leastShare);
    return piece('cloud', 'cloud', 'solid', null, mesh, { reachM: SMALL_GLASS.fingerReachM, rim: vessel ? vessel.rim : C.rim, ...(smoke && scale !== 'small' ? { thinWall: CLOUD.tube.smokeThinWall } : {}), rimThin: vessel ? vessel.rimThin : C.rimThin, ...(vessel ? { sheen: vessel.sheen } : {}), ...(!clear ? { glint: vessel ? vessel.glint : CLOUD.glint, wall: vessel ? { ...CLOUD.wall, ...vessel.wall, rimFacing: { share: 1, floor: vessel.facingFloor } } : CLOUD.wall } : scale !== 'small' && { glint: C.glint }), tube: { inShare: T.inShare, amount: (scale === 'small' ? T.smallAmount : smoke ? CLOUD.tube.smokeAmount : T.amount) * (clear ? clear.tube.amountTimes : vessel ? vessel.lineTimes : 1) , wideShare: (smoke && scale !== 'small' ? CLOUD.tube.smokeWideShare : T.wideShare) * (vessel ? vessel.lineWideTimes : 1), bandShare: clear ? clear.tube.bandShare : vessel ? vessel.bandShare : T.bandShare, widthM: W * (scale === 'small' ? T.smallWidthShare : smoke ? CLOUD.tube.smokeWidthShare : T.widthShare) * (clear ? (scale === 'small' ? clear.tube.smallWidthTimes : clear.tube.widthTimes) : vessel ? vessel.wallShare : 1), footShare: vessel ? vessel.footShare : T.footShare, sideLean: T.sideLean, lobes: { centreTimes: 1 / drawIn, radiusTimes: 1 / softShare, joinM: W * T.joinShare * (clear ? clear.tube.joinTimes : vessel ? vessel.joinTimes : 1) } }, milk: { masses: mesh.lobes.map((lobe) => [lobe[0] * drawIn, lobe[1] * drawIn, lobe[2] * drawIn, soft(lobe)] as const), depthAcross: smoke ? M.smokeDepthAcross * (vessel ? vessel.depthTimes : 1) : M.depthAcross, tileM: W * M.tileShare * (vessel ? vessel.wisps.tileTimes : 1), noise: vessel ? vessel.wisps.noise : M.noise, ...(vessel ? { wisp: vessel.wisps.cut, flow: vessel.wisps.flow } : {}), bright: smoke ? M.smokeBright : M.bright, cover: (vessel ? vessel.cover : smoke ? M.smokeCover : M.cover) * (clear ? clear.coverShare : 1), sun: smoke ? M.smokeSun : M.sun, sunEven: 0, near: beside && !smoke ? M.near : 0, fill: smoke ? M.smokeFill : M.fill, thinBright: vessel ? vessel.wisps.thinBright : smoke ? M.smokeThinBright : M.thinBright, rimSoft: M.rimSoft, facet: smoke ? 0 : M.facet, billow: smoke ? M.smokeBillow : M.billow, shade: smoke ? 0 : M.shade }, ...(clear ? { opacity: clear.opacity, sheen: clear.sheen } : {}) });
  };
  if (code === 'I01') return sun(SUN.aloneShare);
  if (code === 'I03') return [...sun(SUN.behindShare), cloud(CLOUD.beforeSunShare, false, true)];
  // I09: I06's moon (moonBody, below), lighter in its mesh and dressed as clear glass (`NIGHT_CLOUD.glass`), drawn first; then I03's cloud with no sun behind it, clear and less than whole
  // (`NIGHT_CLOUD.clear`), so the moon shows through it (the lead's ruling of Dec 6, 2026, 10:14 AM MT).
  if (code === 'I09') return [moonPiece(spanM * NIGHT_CLOUD.moonShare, scale, NIGHT_CLOUD.moon[scale], NIGHT_CLOUD.glass), cloud(NIGHT_CLOUD.cloudShare, false, false, NIGHT_CLOUD.clear)];
  if (MOON_BALL.codes.includes(code) || !isNaN(moonLit(code))) return moonBallPieces(code, spanM, scale, pearlFine);
  // Group 1 (`PAIRS`): the body behind, by the row's place name (the sun; I06's crescent in I09's lighter mesh; or for I05 the white cloud cut less fine and greyer, `back`), drawn first; then the cloud before it, which takes a sun behind it as light()'s nearby light, as I03's does.
  const pair = PAIRS[code], at = PLACES[code];
  // I05's back cloud: the white cloud cut less fine, its vapour returning a share of the light (`CLOUD.backBright`: grey by day, and by night dark as the row's other clouds are, not a hole).
  const dim = (white: IconPiece, share: number): IconPiece => ({ ...white, milk: { ...white.milk!, bright: white.milk!.bright * share } });
  const back = (white: IconPiece): IconPiece => ({ ...dim(white, CLOUD.backBright), name: 'back', place: 'back' });
  if (pair) return ['sun' in at ? sun(pair[0])[0] : 'moon' in at ? moonPiece(spanM * pair[0], scale, NIGHT_CLOUD.moon[scale]) : back(iconPieces('I12', spanM * pair[0], scale, 'one', CLOUD.backDetail[scale])[0]), cloud(pair[1], false, 'sun' in at)];
  // The bolt: a thick solid with bright edges and a pale body of its own, even through its whole depth (one soft mass far wider than the bolt), lit by light() as the cloud's vapour is.
  const paleBody = (boltM: number, at: readonly [number, number, number] = [0, 0, 0]): NonNullable<IconPiece['milk']> => ({ masses: [[at[0], at[1], at[2], boltM * BOLT.body.massShare]], depthAcross: BOLT.body.depthAcross, tileM: boltM, noise: 0, bright: BOLT.body.bright, cover: BOLT.body.cover, sun: BOLT.body.sun, fill: BOLT.body.fill });
  // I12, and group 2's rain family (`RAINS`): I12's cloud (its vapour darker by the row's `bright`) with the row's own lanes under it, drops or round beads (the sun's ball cut half as fine).
  // Group 2's three of three bodies (`TRIOS`): the body behind (the sun; I06's crescent in I09's lighter mesh), drawn first as a pair's is, then I12's cloud and drops or I17's dark cloud and bolt as they
  // stand on their own plates, the cloud at the row's width (and I14's cut less fine). Three draws in the dresses that stand: no dress of its own.
  const rain = RAINS[code], trio = TRIOS[code], sunny = 'sun' in at, wide = trio ? trio[1] : rain?.cloud ?? CLOUD.aloneShare, cut = scale === 'medium' ? trio?.[2] : undefined;
  const behind = !trio ? [] : [sunny ? sun(trio[0])[0] : moonPiece(spanM * trio[0], scale, NIGHT_CLOUD.moon[scale])];
  if (code === 'I12' || rain || (trio && !('bolt' in at))) {
    const lanes = rain?.lanes ?? DROPS.lanes, white = cloud(wide, false, sunny, undefined, cut), over = rain?.bright ? dim(white, rain.bright) : white;
    const drop = (lane: (typeof lanes)[number]): FamilyMesh => { const flake = (lane as { flake?: number }).flake ?? rain?.flake; return flake ? flakeMesh(spanM * flake, scale) : rain?.bead ? sunBallMesh((spanM * rain.bead) / SUN.ballShare, scale, 0.5) : scale === 'small'
      ? dropMesh(spanM * DROPS.heightShare * lane.reach, scale)
      : hangingDropMesh(spanM * DROPS.heightShare * lane.reach, spanM * DROPS.headShare * lane.head, spanM * DROPS.neckShare, scale); };
    const worn = { reachM: SMALL_GLASS.fingerReachM, blur: DROPS.blur, rim: rain ? DROPS.rain.rim : DROPS.rim, ...(rain && { rimThin: DROPS.rain.rimThin, acrossM: spanM * DROPS.rain.across }) }, tint: Tint = rain && !rain.flake && !rain.clear ? 'smoke' : null;
    // I16's bow (`BOW`): its bands behind the cloud, drawn first, each a draw in its own tint.
    // The bow's gleam (settings: BOW.gleam; motion.ts, `bowGleam`): one band of light inside each band of the bow, lying along its arc, from the foot at the water up and over; the medium scale's alone.
    const gleam = (band: number): NonNullable<IconPiece['climb']> => ({ most: 1, lights: (loop): GlassInnerLight[] => {
      const G = BOW.gleam, now = bowGleam(loop), a = ((BOW.toDeg + (BOW.fromDeg - BOW.toDeg) * now.at) * Math.PI) / 180, R = spanM * (BOW.radiusShare - band * BOW.bandShare * BOW.stepShare);
      return now.size > 0 ? [{ at: [BOW.at[0] * spanM + Math.cos(a) * R, BOW.at[1] * spanM + Math.sin(a) * R, 0], radiusM: G.radius * spanM, amount: G.amount * now.size, along: [-Math.sin(a) * G.half * spanM, Math.cos(a) * G.half * spanM, 0] }] : [];
    } });
    const bow = code !== 'I16' ? [] : BOW.takes.map((takes, n) => piece(`bow${n}`, 'bow', 'solid', null, bowBandMesh(spanM, scale, n), { ...(scale === 'medium' ? { climb: gleam(n) } : {}), takes, acrossM: spanM * BOW.bandShare, reachM: SMALL_GLASS.fingerReachM, rim: BOLT.rim, milk: { ...paleBody(spanM * BOW.radiusShare, [BOW.at[0] * spanM, BOW.at[1] * spanM, 0]), cover: BOLT.body.cover * BOW.cover } }));
    if (drops === 'one') return [...bow, ...behind, over, piece('drops', 'drop', 'solid', tint, pieced(lanes.map(drop)), worn)];
    return [...bow, ...behind, over, ...lanes.map((lane, n) => piece(`drop${n}`, 'drop', 'solid', tint, drop(lane), { lane: n, ...worn }))];
  }
  // The bolt's own light (settings: BOLT.pulse; motion.ts, `boltLight`): one bell on the bolt's middle line, in the lightning's colour.
  const glow = (boltM: number): NonNullable<IconPiece['pulse']> => {
    // LAB (D1751, 2): the brightest light runs along the bolt's RIGHT EDGE down to the tip and the middle stays clear. Three thin bands lie just inside the right edge's three sides
    // (top right to the notch, the notch out to the wing, the wing to the tip); the running light is a short band on the same line, by its length. No bell on the middle line.
    const P = BOLT.pulse, rgb = LIGHTNING.rgb, pts = BOLT.edge.path;
    return { own: [rgb[0] * P.rgbTimes, rgb[1] * P.rgbTimes, rgb[2] * P.rgbTimes], most: P.most, lights: (at, level, share) => {
      if (scale === 'small') return [{ at: [P.path[1][0] * boltM, P.path[1][1] * boltM, 0], radiusM: P.wholeRadius * boltM, amount: P.amount * level * share }]; // at row size main's one bell on the middle, swelling (the edge bands are the medium's; D1973 term 5)
      const E = { ...BOLT.edge, ...(labI17().edge ?? {}) } as typeof BOLT.edge, shares = E.legs;
      const legs = [0, 1, 2].map((n) => { const a = pts[n], b = pts[n + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { a: [a[0] + w[1] * E.inset, a[1] - w[0] * E.inset], w, l }; });
      const whole = legs[0].l + legs[1].l + legs[2].l;
      const band = (leg: (typeof legs)[number], from: number, to: number, radius: number, amount: number): GlassInnerLight => ({ at: [(leg.a[0] + leg.w[0] * (from + to) / 2) * boltM, (leg.a[1] + leg.w[1] * (from + to) / 2) * boltM, 0], along: [leg.w[0] * (to - from) / 2 * boltM, leg.w[1] * (to - from) / 2 * boltM, 0], radiusM: radius * boltM, amount });
      const right = legs.map((leg, n) => band(leg, 0, leg.l, E.radius, P.amount * (at === null ? level : P.low * E.rest) * share * (shares[n] ?? 1)));
      // LAB (I17 sitting 20): the left edge's three sides carry the same still bands at a share (`BOLT.edge.leftShare`; `BOLT.edgeLeft`, the outline's own corners), so the bolt has a bright rim all round and the right edge keeps the brightest.
      const lpts = BOLT.edgeLeft, left = E.leftShare > 0 ? [0, 1, 2].map((n) => { const a = lpts[n], b = lpts[n + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return band({ a: [a[0] - w[1] * E.inset, a[1] + w[0] * E.inset], w, l }, 0, l, E.radius, P.amount * (at === null ? level : P.low * E.rest) * share * E.leftShare); }) : [];
      const still = [...right, ...left];
      if (at === null) return still;
      let d = at * whole, n = 0; while (n < 2 && d > legs[n].l) { d -= legs[n].l; n++; }
      return [...still, band(legs[n], Math.max(0, d - E.half), Math.min(legs[n].l, d + E.half), E.runRadius, P.amount * level * share)];
    } };
  };
  // The gloss of a guest's pale body (`GLOSS`): a glint at the medium scale (the small scale keeps its own, lower), the sky's mirror on its face, a soft bright band along its middle, and its own cover and rim.
  const glossOf = (G: (typeof GLOSS)['ribbon' | 'bar']) => ({ ...(scale === 'medium' ? { glint: GLOSS.glint } : {}), sheen: GLOSS.sheen, blur: G.blur, tube: G.tube, rim: G.rim, ...('rimThin' in G ? { rimThin: G.rimThin } : {}) });
  // I27 Fog (`FOG`): the cloud, its vapour dimmer, over three pale bars in one mesh and one draw. I25 Windy (`WIND`): three ribbons of clear glass, one mesh, one draw. First forms.
  if (code === 'I27') return [dim(cloud(FOG.cloudShare), FOG.bright), piece('bars', 'bars', 'solid', null, fogBarsMesh(spanM, scale), { reachM: SMALL_GLASS.fingerReachM, ...glossOf(GLOSS.bar), milk: { ...paleBody(spanM * FOG.bars[1][2], [0, FOG.bars[1][1] * spanM, 0]), cover: BOLT.body.cover * GLOSS.bar.cover } })];
  // The light that runs along a set of ribbons (settings: RIBBON_RUN; motion.ts, `ribbonRun`): one band a ribbon on its middle line (the medium's, whichever scale is drawn), tail to curl.
  const run = (W: RibbonSet, fixed?: number): NonNullable<IconPiece['climb']> => {
    const lines = W.ribbons.map((_, n) => measuredLine(ribbonLine(W, n, W.lineSteps.medium, W.curlSteps.medium)));
    return { most: 1, lights: (loop, reduced, _share, windMph) => lines.flatMap((line, n): GlassInnerLight[] => {
      const R = RIBBON_RUN, now = ribbonRun(line, loop, ribbonPasses(windMph, reduced, fixed), n * R.lag);
      return now.size > 0 ? [{ at: [now.at[0] * spanM, now.at[1] * spanM, 0], radiusM: R.radius * spanM, amount: R.amount * now.size, along: [now.way[0] * R.half * spanM, now.way[1] * R.half * spanM, 0] }] : [];
    }) };
  };
  if (code === 'I25') return [piece('wind', 'wind', 'solid', null, windMesh(spanM, scale), { climb: run(WIND), reachM: SMALL_GLASS.fingerReachM, ...glossOf(GLOSS.ribbon), milk: { ...paleBody(spanM * 0.5), cover: BOLT.body.cover * WIND.cover * GLOSS.ribbon.cover } })];
  // Group 2 of the guests, first forms. I21 Blizzard (`BLIZZARD`): the white cloud, three ribbons from under it and three flakes, three draws. I24 Freezing rain (`FREEZE`): the grey cloud and five icicles
  // of clear glass with a faint pale body, two draws. I28 Haze (`HAZE`): the sun and two pale bars across it. I29 Smoke (`SMOKE`): the sun and three grey strands rising across it.
  // `pale`: at the small scale the guests' pale bodies cover more (`SMALL_WEIGHT`, the lead's term D543), as their bodies are thicker there (geometry.ts, `heft`).
  const small = { reachM: SMALL_GLASS.fingerReachM, rim: BOLT.rim }, pale = BOLT.body.cover * (scale === 'small' ? SMALL_WEIGHT.cover : 1);
  if (code === 'I21') return [cloud(BLIZZARD.cloudShare), piece('wind', 'wind', 'solid', null, ribbonsMesh(spanM, scale, BLIZZARD.ribbons), { ...small, climb: run(BLIZZARD.ribbons, RIBBON_RUN.blizzard), milk: { ...paleBody(spanM * 0.5), cover: pale * BLIZZARD.cover } }), piece('flakes', 'flakes', 'solid', null, blizzardFlakesMesh(spanM, scale), { reachM: SMALL_GLASS.fingerReachM, blur: DROPS.blur, rim: DROPS.rain.rim, rimThin: DROPS.rain.rimThin, acrossM: spanM * DROPS.rain.across })];
  if (code === 'I24') return [dim(cloud(FREEZE.cloudShare), FREEZE.bright), piece('icicles', 'icicles', 'solid', null, hungIciclesMesh(spanM, scale), { ...small, milk: { ...paleBody(spanM * 0.5, [0, -0.15 * spanM, 0]), cover: pale * FREEZE.cover } })];
  if (code === 'I28') return [...sun(HAZE.sunShare), piece('bars', 'bars', 'solid', null, barsMesh(spanM, HAZE.bars, HAZE.thickShare, HAZE.around[scale]), { opacity: HAZE.glass, reachM: SMALL_GLASS.fingerReachM, ...glossOf(GLOSS.bar), milk: { ...paleBody(spanM * HAZE.bars[0][2], [0, HAZE.bars[0][1] * spanM, 0]), cover: pale * HAZE.cover } })];
  // I29's strands hold the light that climbs them (settings: SMOKE.climb; motion.ts, `strandClimb`): one band a strand on its middle line, lying the way the strand runs there.
  const climb: NonNullable<IconPiece['climb']> = { own: SMOKE.climb.rgb, most: SMOKE.climb.most, lights: (loop, reduced, share) => SMOKE.strands.flatMap(([x, y, tall, wave, lean], n): GlassInnerLight[] => {
    const C = SMOKE.climb, waves = scale === 'small' ? SMOKE.small.waves : SMOKE.waves, now = strandClimb(loop, n, reduced), turn = 2 * Math.PI * waves * now.at, way = scale === 'small' && SMOKE.small.oneLean ? 1 : lean, dx = way * wave * 2 * Math.PI * waves * Math.cos(turn), far = Math.hypot(dx, tall) || 1;
    return now.size > 0 ? [{ at: [(x + way * wave * Math.sin(turn)) * spanM, (y + tall * now.at) * spanM, 0], radiusM: C.radius * spanM, amount: C.amount * now.size * share, along: [(dx / far) * C.half * spanM, (tall / far) * C.half * spanM, 0] }] : [];
  }) };
  if (code === 'I29') return [...sun(SMOKE.sunShare), piece('strands', 'strands', 'solid', null, strandsMesh(spanM, scale), { reachM: SMALL_GLASS.fingerReachM, ...(scale === 'small' ? { rim: SMOKE.small.rim, blur: SMOKE.small.blur } : glossOf(GLOSS.bar)), milk: { ...paleBody(spanM * 0.6), bright: BOLT.body.bright * (scale === 'small' ? SMOKE.small.bright : SMOKE.bright), cover: scale === 'small' ? SMOKE.small.cover : pale * SMOKE.cover }, climb })];
  // Group 3 of the guests, first forms. I30 Dust (`DUST`): three thick ribbons of tawny glass, one draw. I31 Hot (`HOT`): the sun, then the thermometer's red liquid and its clear glass over it (`THERMO`).
  // I32 Cold (`COLD`): one large flake, then the thermometer with its blue liquid low. I33 Tornado (`TORNADO`): the funnel of glass, then the dark cloud over its mouth.
  // The liquid takes its light across ITS OWN bulb (the glass's less its wall; Dec 12, 2026: across the glass's, now the cut's stout one, the red and the blue stood paler than they had).
  // The liquid (settings: THERMO.liquid): a white body that fills it, a mass in the bulb and masses up the column, lit by light(); its colour is what the liquid takes of that light across its column
  // (the sculptures' own make, `thermometerPieces`). Until Dec 12, 2026 one thin pale mass stood in it and the colour showed at its rim alone.
  const thermo = (K: { level: number; takes: readonly [number, number, number]; keeps: readonly [number, number, number] }): IconPiece[] => {
    const Q = THERMO.liquid, at = iconThermoLiquid(spanM, scale, K.level), inBulb = (THERMO.bulb - THERMO.wall[scale]) * spanM, column = (THERMO.tube - THERMO.wall[scale]) * spanM;
    const masses: [number, number, number, number][] = [[0, at.foot + inBulb, 0, inBulb]];
    for (let y = at.foot + 2 * inBulb; y < at.top && masses.length < Q.most; y += Q.stepShare * column) masses.push([0, y, 0, column * 2]);
    return [
    piece('liquid', 'thermo', 'solid', null, iconThermoMesh(spanM, scale, true, K.level), { reachM: SMALL_GLASS.fingerReachM, blur: 1, rim: Q.rim, takes: K.takes, acrossM: 2 * column, milk: { masses, depthAcross: Q.depthAcross, tileM: spanM * THERMO.tall, noise: 0, bright: Q.bright, cover: Q.cover, sun: Q.sun, fill: Q.fill, tint: K.keeps } }),
    piece('thermo', 'thermo', 'solid', null, iconThermoMesh(spanM, scale, false), { opacity: THERMO.glass, reachM: SMALL_GLASS.fingerReachM, blur: DROPS.blur, rim: DROPS.rain.rim, rimThin: DROPS.rain.rimThin, acrossM: spanM * DROPS.rain.across }),
    ];
  };
  if (code === 'I30') return [piece('wind', 'wind', 'solid', null, ribbonsMesh(spanM, scale, DUST.ribbons), { ...small, climb: run(DUST.ribbons), takes: DUST.takes, acrossM: spanM * DUST.ribbons.thickShare, milk: { ...paleBody(spanM * 0.5), cover: pale * DUST.cover } })];
  if (code === 'I31') return [...sun(HOT.sunShare), ...thermo(THERMO.hot)];
  // I32's point of light (settings: COLD.point; motion.ts, `armPoint`): one round light inside the flake, out along one arm at a time, in the flake's own space; the medium scale's alone.
  const point: NonNullable<IconPiece['climb']> = { most: 1, lights: (loop, reduced): GlassInnerLight[] => {
    const P = COLD.point, now = armPoint(loop, reduced), t = Math.PI / 2 + (2 * Math.PI * now.arm) / FLAKE.arms, far = (spanM * COLD.flakeShare * now.at) / 2;
    return now.size > 0 ? [{ at: [Math.cos(t) * far, Math.sin(t) * far, 0], radiusM: P.radius * spanM, amount: P.amount * now.size }] : [];
  } };
  if (code === 'I32') return [piece('flakes', 'flakes', 'solid', null, flakeMesh(spanM * COLD.flakeShare, scale, true), { ...small, ...(scale === 'medium' ? { ...glossOf(GLOSS.ribbon), climb: point } : {}), milk: { ...paleBody(spanM * COLD.flakeShare), cover: pale * COLD.cover } }), ...thermo(THERMO.cold)];
  if (code === 'I33') return [piece('funnel', 'funnel', 'solid', null, funnelMesh(spanM, scale), { ...small, milk: { ...paleBody(spanM * TORNADO.tall, [0, (TORNADO.top - TORNADO.tall / 2) * spanM, 0]), bright: BOLT.body.bright * TORNADO.bright, cover: pale * TORNADO.cover } }), cloud(TORNADO.cloudShare, true)];
  // The last six of the guests, first forms. I26 Windy and cloudy (`WINDY_CLOUD`): the white cloud and two ribbons from under it, two draws. I34 Hurricane and I35 Tropical storm (`SPIRAL`): the eye's ring
  // and two arms, one mesh with a pale body, one draw. I36 Northern lights (`CURTAIN`): five folds of glass, violet at the sides and green between, two draws. (I22 and I23 are rows of `RAINS`, above.)
  if (code === 'I26') return [cloud(WINDY_CLOUD.cloudShare), piece('wind', 'wind', 'solid', null, ribbonsMesh(spanM, scale, WINDY_CLOUD.ribbons), { ...small, climb: run(WINDY_CLOUD.ribbons), milk: { ...paleBody(spanM * 0.5, [0.05 * spanM, -0.1 * spanM, 0]), cover: pale * WINDY_CLOUD.cover } })];
  if (code === 'I34' || code === 'I35') return [piece('spiral', 'spiral', 'solid', null, spiralMesh(spanM, scale, code), { ...small, milk: { ...paleBody(spanM * 2 * SPIRAL[code].to), cover: pale * SPIRAL.cover } })];
  // I36's fold of light (settings: CURTAIN.pass; motion.ts, `curtainPass`): one upright band inside the folds, travelling across the curtain; each tint's draw holds it, so it lights the fold it stands in.
  const fold = (tint: number): NonNullable<IconPiece['climb']> => ({ own: CURTAIN.pass.rgb[tint], most: CURTAIN.pass.most, lights: (loop, _reduced, share): GlassInnerLight[] => {
    const P = CURTAIN.pass, F = CURTAIN.folds, now = curtainPass(loop), left = F[0][0] - F[0][1] - P.past, right = F[F.length - 1][0] + F[F.length - 1][1] + P.past;
    return now.size > 0 ? [{ at: [(left + (right - left) * now.at) * spanM, ((CURTAIN.foot + CURTAIN.top) / 2) * spanM, 0], radiusM: P.radius * spanM, amount: P.amount * now.size * share, along: [0, P.half * spanM, 0] }] : [];
  } });
  if (code === 'I36') return CURTAIN.takes.map((takes, n) => piece(`curtain${n}`, 'curtain', 'solid', null, curtainMesh(spanM, scale, n), { ...small, climb: fold(n), takes, acrossM: 2 * spanM * CURTAIN.folds[1][1], milk: { ...paleBody(spanM * (CURTAIN.top - CURTAIN.foot)), cover: BOLT.body.cover * CURTAIN.cover } }));
  // LAB (I17 sitting 9): I19's bolt is I17's own bolt piece, a third draw as I18 has (it was one mesh with the crescent under the crescent's dress, where the lab's rounded bolt stood dark: Now at 10 PM, Desktop, F300;
  // main's one bell put back moved 0 px, so the cause was the mesh in that dress, not the light). The two storm icons now carry one bolt: its clear body, its warm lines and the light along its right edge.
  // AT ROW SIZE (D1973 term 5, seen on iPhone at 10 PM: a pale outline round a dark middle) the bolt keeps main's pale body and line; the clear body is the medium's.
  const bolt = (boltM: number): IconPiece => piece('bolt', 'bolt', 'solid', null, boltMesh(boltM), { reachM: SMALL_GLASS.fingerReachM, blur: BOLT.blur, ...(scale === 'small' ? { rim: BOLT.rim, milk: paleBody(boltM) } : { rim: BOLT.edge.rim, edgeCoverPx: BOLT.edge.coverPx, rimThin: BOLT.edge.rimThin, sheen: BOLT.edge.sheen, takesPerM: BOLT.edge.takesPerM, wall: BOLT.edge.wall, tube: BOLT.edge.tube, milk: { ...paleBody(boltM), cover: BOLT.body.cover * BOLT.edge.bodyShare } }), pulse: glow(boltM) });
  // LAB (I17 sitting 13; settings: STORM_GLOW): the storm cloud's own slow light within (kit/spec/MOTION.md 2.2: "An object whose turn has not come keeps its slow inner light"; the icons' table,
  // I19: "A storm lit from inside at night"), one soft bell in the lightning's own colour that wanders inside the cloud once a loop. The medium scale alone (the small's row: "Bolt glow swells").
  const lit = (body: IconPiece, W: number): IconPiece => {
    if (scale !== 'medium') return body;
    const rgb = LIGHTNING.rgb, T = STORM_GLOW.rgbTimes;
    return { ...body, climb: { own: [rgb[0] * T, rgb[1] * T, rgb[2] * T], under: STORM_GLOW.under, most: STORM_GLOW.most, lights: (loop, reduced, share): GlassInnerLight[] => {
      const G = { ...STORM_GLOW, ...(labI17().storm ?? {}) } as typeof STORM_GLOW, now = stormGlow(loop, reduced); // the lab page's numbers are read at the draw, so a lab cell changes no piece
      if (!(G.ring > 0)) return [{ at: [(G.at[0] + G.sway[0] * now.x) * W, (G.at[1] + G.sway[1] * now.y) * W, 0], radiusM: G.radius * W, amount: G.amount * now.level * share, along: [G.half * W, 0, 0] }];
      // THE LIT WALL: the glass lays a body's own light over its vapour (the glass's text, shaders.ts: "the body's own lights, after its milk"), so a bell in the cloud's middle stood as a pale fog
      // over the smoke. The light lies along the inside of the wall instead, where the glass is clear: a band over the crown of each of the four outer masses and one along the foot, the smoke left
      // dark between them; the brightest place goes round the wall once a loop (`run`).
      const lobes = (body.mesh as { lobes?: readonly (readonly number[])[] }).lobes ?? [], outer = lobes.slice(0, 4), foot = Math.min(...lobes.map((L) => L[1] - L[3])), n = outer.length + 1;
      const level = (k: number): number => G.amount * now.level * share * (1 + (reduced ? 0 : G.run) * Math.cos(2 * Math.PI * (loop - k / n)));
      const bands = outer.map((L, k): GlassInnerLight => { const dx = L[0], dy = L[1] - (foot + G.footUp * W), d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d; return { at: [L[0] + ux * L[3] * G.ring, L[1] + uy * L[3] * G.ring, 0], radiusM: G.radius * W, amount: level(k), along: [-uy * L[3] * G.ringHalf, ux * L[3] * G.ringHalf, 0] }; });
      return [...bands, { at: [0, foot + G.footUp * W, 0], radiusM: G.radius * W, amount: level(outer.length) * G.footShare, along: [G.footHalf * W, 0, 0] }];
    } } };
  };
  if (code === 'I19') return [moonPiece(spanM * THUNDER_NIGHT.moonShare, scale, NIGHT_CLOUD.moon[scale], { ...NIGHT_CLOUD.glass, ...THUNDER_NIGHT.moon }), lit(cloud(THUNDER_NIGHT.cloudShare, true), spanM * THUNDER_NIGHT.cloudShare), bolt(spanM * THUNDER_NIGHT.boltShare)];
  return [...behind, lit(cloud(wide, true, false, undefined, cut), spanM * wide), bolt(spanM * BOLT.heightShare)];
}

/** What the glass is told of a piece: its body, its grade by size (ruling D77), a shell's wall, and for a solid the small bodies' glass (D80): its true radius, its reach, its slab and its tint along the chord. */
/**
 * The share of its fitted light the sun's inner fire shows at a sun height (the lead's seventh order, Dec 6, 2026, item 1: the row's suns burnt to white at night). The fire's
 * light is a number of the kit's own, fit at the showcase's dusk; the picture's exposure is a fixed curve of the sun's height and is 12 times as much at night (the sky's
 * `exposureOf`), so the same fire came out 12 times as bright. Under the fit's height the fire falls as the exposure rises, by the power `SUN.nightFall` (a little over 1, so the core's red stays under the picture's cut at night), so fire times exposure never passes the fit's;
 * at and over it, it is as it was. Drawn in `SUN.lightLevels` steps so the kept dresses stay few. No height told: 1.
 */
export function fireShare(sunDeg: unknown): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return 1;
  return Math.max(1, Math.floor(Math.min(1, exposureOf(SUN.fitSunDeg) / exposureOf(sunDeg)) ** SUN.nightFall * SUN.lightLevels + 1e-9)) / SUN.lightLevels;
}

/**
 * The share of its fitted light the stand-in moon (crescent.ts) shows at a sun height: the moon's light is a number of its own, fit at deep night, and the picture's exposure
 * is a fixed curve of the sun's height, so the light is given so that light times exposure is what it was fit at, never more, and `most` times at the most (the stand-in's `NIGHT_MOON.light.most` where none is told; I06 and I07 tell their own)
 * (toward dusk the exposure falls and the share rises). No height told: 1.
 */
export function moonShare(sunDeg: unknown, most: number = NIGHT_MOON.light.most): number {
  if (typeof sunDeg !== 'number' || !Number.isFinite(sunDeg)) return 1;
  return Math.min(most, exposureOf(NIGHT_MOON.light.fitSunDeg) / exposureOf(sunDeg));
}

/**
 * A share that goes by the sun's height, as the picture has it this frame (Dec 12, 2026). At rest: the share at the frame's own sun. In a move between two skies the pipeline's exposure is the two
 * ends' mixed, but the light a pass is handed is one end's until the suns change hands and the other's after, so a share read from that light alone stepped in one frame there (the vapour's find
 * of 10:33 AM MT: the week row's suns went from dark to lit between two frames of a move from a night to a day; MEASURED on Desktop, cold to clear night, frames 52 and 53 of the move: the row's
 * suns stood blown at 52, the day's fire under the night's rising exposure, and dim at 53). The pipeline hands `bySun`, its own mixing of a number by the two ends' heights by the part of the
 * leaving picture after the exposure (its `byAlt`, by which it already mixes the water's and the glass's numbers), so a light times the exposure is the two ends' exposed lights mixed and no frame
 * steps. Where no `bySun` is handed (a door, a test's bare pass): the handed light's height, as before.
 */
export const bySun = (pass: PartPass, of: (sunDeg: unknown) => number): number => (pass.shared.bySun ? pass.shared.bySun(of) : of(pass.shared.light?.sunAltitudeDeg));

/** `moonShare` to a `most`, as a number by the sun's height (for `bySun`). */
const moonShareTo = (most: number | undefined) => (sunDeg: unknown): number => moonShare(sunDeg, most);

/** LAB (D1751, I17 sitting 7; lands nowhere): a lab page's numbers laid over a piece's dress by the piece's name (`window.__LAB.dress`; `window.__LAB.times`: a number by its path times a share), and over the bolt's edge light (`window.__LAB.edge`; `legs`: the three still bands' shares). */
type LabI17 = { form?: CloudForm; dress?: Record<string, Partial<GlassDressOptions>>; times?: Record<string, Record<string, number>>; edge?: Partial<Record<keyof typeof BOLT.edge, number>> & { legs?: readonly number[] }; storm?: Partial<Record<string, number | readonly number[]>> };
const labI17 = (): LabI17 => (globalThis as { __LAB?: LabI17 }).__LAB ?? {};
const stormDay = (): number => { const day = labI17().storm?.day; return typeof day === 'number' ? day : STORM_GLOW.day; };
const labTag = (): string => { const lab = labI17(); return lab.dress || lab.times || lab.form || lab.storm ? `|lab${JSON.stringify([lab.dress, lab.times, lab.form, lab.storm])}` : ''; };
const labDress = (piece: IconPiece, dress: GlassDressOptions): GlassDressOptions => {
  const over = labI17().dress?.[piece.name] ?? {}, times = labI17().times?.[piece.name];
  if (!labI17().dress?.[piece.name] && !times) return dress;
  const out = { ...dress, ...over } as GlassDressOptions;
  if (over.milk && dress.milk) out.milk = { ...dress.milk, ...over.milk };
  if (over.tube && dress.tube) out.tube = { ...dress.tube, ...over.tube };
  // `times`: a number of the dress by its path (`rim`, `tube.widthM`) times a share, for the lengths the page cannot know.
  for (const [path, by] of Object.entries(times ?? {})) {
    const names = path.split('.'), last = names.pop()!;
    let at = out as unknown as Record<string, unknown>;
    for (const name of names) { at[name] = { ...(at[name] as object) }; at = at[name] as Record<string, unknown>; }
    if (typeof at[last] === 'number') at[last] = (at[last] as number) * by;
  }
  // `times['milk.lobesR']`, `times['milk.lobesIn']` (sitting 12): every mass of the vapour as big by a share, and drawn toward the masses' middle by a share (1: where it stands).
  const big = times?.['milk.lobesR'], inward = times?.['milk.lobesIn'];
  if (out.milk && (big !== undefined || inward !== undefined)) {
    const L = out.milk.lobes, mid = [0, 1, 2].map((k) => L.reduce((sum, lobe) => sum + lobe[k], 0) / L.length);
    out.milk = { ...out.milk, lobes: L.map((lobe) => [mid[0] + (lobe[0] - mid[0]) * (inward ?? 1), mid[1] + (lobe[1] - mid[1]) * (inward ?? 1), mid[2] + (lobe[2] - mid[2]) * (inward ?? 1), lobe[3] * (big ?? 1)] as const) };
  }
  return out;
};
export function dressOf(piece: IconPiece, scale: Scale, fire = 1, mirror = false): GlassDressOptions {
  const led = mirror ? SUN_MIRROR : { glow: 1, glowReach: 1, rayLight: 1, rayLightReach: 1 };
  const across = piece.takes ?? (piece.tint === 'amber' ? SUN.amberAcross : piece.tint === 'smoke' ? CLOUD.smokeAcross : null);
  if (piece.body === 'shell') {
    const wall = ICON.wallShare;
    // A tinted shell: the light crosses its wall twice; the wall is its share of the glass's floor radius, never more than the glass's thickest wall.
    const through = 2 * Math.min(wall * GLASS_FLOOR_RADIUS_M, GLASS.wallM);
    return across ? { body: 'shell', grade: GRADE[scale], wall, absorbPerM: across.map((v) => v / through) as [number, number, number] } : { body: 'shell', grade: GRADE[scale], wall };
  }
  const solid: GlassDressOptions = { body: 'solid', grade: GRADE[scale], floorM: SMALL_GLASS.floorM, edgeCoverPx: piece.edgeCoverPx ?? SMALL_GLASS.edgeCoverPx, glint: piece.glint ?? (scale === 'small' ? SMALL_GLASS.glintSmall : piece.milk ? CLOUD.glint : SMALL_GLASS.glint) };
  // Every small solid may be drawn forming (the glass's `arrival`): the drawer tells each body's own before its draws, (1, 1, 1) where it has none.
  solid.arrival = { ...ARRIVAL };
  if (piece.reachM !== undefined) solid.reachM = piece.reachM;
  if (piece.seenWide !== undefined) solid.seenWide = piece.seenWide;
  if (piece.slabM !== undefined) solid.slabM = piece.slabM;
  // A tinted solid: what the glass takes across the ball's own middle, told as what it takes a metre of the true chord.
  // The sun's amber is told across its body's own middle (the body is `SUN.bodyShare` of the ball).
  if (across && piece.acrossM) solid.absorbPerM = across.map((v) => v / (piece.acrossM! * (piece.fire ? SUN.bodyShare : 1))) as [number, number, number];
  if (piece.takesPerM !== undefined && !solid.absorbPerM) solid.absorbPerM = [piece.takesPerM, piece.takesPerM, piece.takesPerM];
  if (piece.blur !== undefined) solid.blur = piece.blur;
  if (piece.rim !== undefined) solid.rim = piece.rim;
  if (piece.rimThin !== undefined) solid.rimThin = piece.rimThin;
  if (piece.sheen !== undefined) solid.sheen = piece.sheen;
  if (piece.tube !== undefined) solid.tube = piece.tube;
  if (piece.inner !== undefined) solid.inner = { own: piece.inner.own };
  else if (piece.pulse !== undefined) solid.inner = { own: piece.pulse.own };
  else if (piece.climb !== undefined) solid.inner = piece.climb.own ? { own: piece.climb.own, ...(piece.climb.under ? { under: piece.climb.under } : {}) } : {};
  if (piece.parts !== undefined) solid.pieceLook = true;
  if (piece.fire && piece.acrossM) solid.fire = { rgb: [SUN.glow * fire * led.glow, SUN.glow * fire * led.glow, SUN.glow * fire * led.glow], radiusM: piece.acrossM / 2, bodyShare: SUN.bodyShare, skinShare: SUN.skinShare, skinTimes: SUN.skinTimes, low: SUN.glowLow, reach: SUN.glowReach * led.glowReach, root: SUN.rayLight * led.rayLight, rootReach: SUN.rayLightReach * led.rayLightReach, rootPale: SUN.rayPale, rootEdge: SUN.rayEdge, climb: SUN.climb, glint: SUN.glint, glintPower: SUN.glintPower, dome: SUN.dome, ballRim: SUN.ballRim, ballRimThin: SUN.ballRimThin, raySide: SUN.raySide, mirror: SUN.ballMirror, under: SUN.glowUnder, coreReach: SUN.coreReach, coreLeast: SUN.coreLeast, coreAt: SWIRL_AT, arms: NO_ARMS, swirl: SUN.swirl };
  // The ball's seed bubbles: cast in the glass at shares of the ball's radius, drawn by the glass's own `bubbles`.
  if (piece.fire && piece.acrossM) { const r = piece.acrossM / 2; solid.bubbles = { at: SUN.bubbles.at.map((b) => [b[0] * r, b[1] * r, b[2] * r, b[3] * r] as const), gain: SUN.bubbles.gain, fill: SUN.bubbles.fill, rim: SUN.bubbles.rim, tight: SUN.bubbles.tight }; }
  if (piece.milk) solid.milk = { lobes: piece.milk.masses, sigmaPerM: piece.milk.depthAcross / (Math.sqrt(Math.PI) * Math.max(...piece.milk.masses.map((mass) => mass[3]))), tileM: piece.milk.tileM, noise: piece.milk.noise, bright: piece.milk.bright, cover: piece.milk.cover, sun: piece.milk.sun, ...(piece.milk.fill ? { fill: piece.milk.fill } : {}), ...(piece.milk.thinBright ? { thinBright: piece.milk.thinBright } : {}), ...(piece.milk.rimSoft ? { rimSoft: piece.milk.rimSoft } : {}), ...(piece.milk.facet ? { facet: piece.milk.facet } : {}), ...(piece.milk.sunEven ? { sunEven: piece.milk.sunEven } : {}), ...(piece.milk.near ? { near: piece.milk.near } : {}), ...(piece.milk.billow ? { billow: piece.milk.billow } : {}), ...(piece.milk.shade ? { shade: piece.milk.shade } : {}), ...(piece.milk.tint ? { tint: piece.milk.tint } : {}), ...(piece.milk.wisp ? { flow: piece.milk.flow ?? ('up' as const), wisp: piece.milk.wisp } : {}) };
  // The cloud's wall in its own cream (`CLOUD.wall`): the glass's three settings by their own names, no text of its own.
  return labDress(piece, { ...solid, ...piece.wall });
}

/**
 * The dress of a piece the plates' drawer draws: a carried icon (`standOf`) is drawn `grow` times as large, so the glass's two world lengths (the fire's ball, the vapour's masses) go by the model's scale
 * (`sized`; at rest the scale is 1 and the dress is as made, to the bit). A piece drawn nearer the eye (`nearerM`) has a scale of its own at rest and keeps its dress as it was.
 */
const carried = (piece: IconPiece, dress: GlassDressOptions): GlassDressOptions => (piece.nearerM ? dress : { ...dress, sized: true });

/** The week row's sun in its own dress (`SUN.row`, where the numbers and their measure stand): the icon's dress with the row's numbers laid over it. The plates' drawer alone asks it, for a sun over a plate. */
const rowSunDress = (dress: GlassDressOptions): GlassDressOptions => {
  const R = SUN.row, fire = dress.fire!, takes = dress.absorbPerM!;
  return { ...dress, rimTint: R.rimTint, rimThin: R.rayRimThin, bubbles: undefined, absorbPerM: [takes[0], takes[1] * R.green, takes[2]], fire: { ...fire, ...R.fire, rgb: [fire.rgb[0] * R.glow, fire.rgb[1] * R.glow, fire.rgb[2] * R.glow], root: fire.root * R.rayLight } };
};

/** The shape of a sun behind a cloud over a plate (the drawer's `floats`), by the icon's scale: `SUN.rowBehind` over what such a sun had (`SUN.rowSmall` where it is small, else the icon's own shape). */
const ROW_BEHIND = { small: { ...SUN.rowSmall, ...SUN.rowBehind }, medium: SUN.rowBehind } as const;
/** THE GUESTS' LONE SUNS OVER A PLATE (Dec 12, 2026; I28 Haze, I29 Smoke, I31 Hot): no cloud stands before their ball, yet they wore the spike of a sun behind a cloud, whose foot (0.06 of the sun's width)
 * is fatter than the ball is thick where a ray leaves it (0.0597 at `SUN.rayFromShare` 0.294 of a ball of 0.3). SEEN on Desktop's row from the side (TODAY's Haze and Hot): the near rays' roots stood before
 * the ball's edge as pale bites. They wear the lone sun's spike (`SUN.rowAlone`, foot 0.047 or 0.056), its reach the icon's own (the cuts' rays reach 1.67 of the ball's radius: 0.5 over 0.3). */
const LONE_GUESTS: readonly string[] = ['I28', 'I29', 'I31'];
const ROW_GUEST = { desktop: { ...SUN.rowAlone.desktop, rayToShare: SUN.rayToShare }, ipad: { ...SUN.rowAlone.ipad, rayToShare: SUN.rayToShare }, iphone: { ...SUN.rowAlone.iphone, rayToShare: SUN.rayToShare } } as const;

/** The lit share a code names, where the code is the Moon screen's ball's (a number, see `codeOf`); not a number for every other code. */
export const moonLit = (code: string): number => parseFloat(code);
/**
 * The code an icon object shows: its own, or none of the 39 where the stage hands it none (settings: NO_CODE; nothing is drawn over that plate). The Moon screen's ball (the stage's row `moon-ball`) has no code of
 * the icons': its code is the moon's lit share of the stage's values as a number (0 dark to 1 full; under 0, a moon that wanes; 0 with no value), which `moonBallPieces` reads.
 */
export function codeOf(object: WorldObject): string {
  if (object.part === MOON_BALL.screen.row) return `${(object.values.waxing === false ? -1 : 1) * (typeof object.values.lit === 'number' ? object.values.lit : 0)}`;
  return typeof object.values.code === 'string' ? object.values.code : NO_CODE;
}

/**
 * THE ROW WITH NO FORECAST (the data's line of Dec 11, 2026, 7:00 PM MT: with the forecast source down and nothing stored a live page stood "seven empty platforms under 'Forecast unavailable'"): a frame
 * whose row holds icons and not one of them a code has no week to show, and its plates do not stand (a plate is a day's seat; seven seats with nobody on them say nothing). One code in the row and every
 * plate stands, as before; a frame with no icon objects at all (a row of plates alone) stands as before. The showcase, a kind's set and a recorded day always hold the codes: nothing changes there.
 */
export const rowBare = (frame: Pick<WorldFrame, 'objects'>): boolean => {
  let icons = 0;
  for (const object of frame.objects) if (object.part === 'small-icons') { if (codeOf(object) !== NO_CODE) return false; icons += 1; }
  return icons > 0;
};
/** Where a plate floats in a frame: its middle, its tip and the height of its dish's floor. Under the frame's reduced-motion word its rise and tip are at half size (MOTION 2.5). */
export function plateAt(plate: WorldObject, frame: WorldFrame, count: number): { x: number; y: number; z: number; tipDeg: number; widthM: number; thickM: number; topY: number; restTopY: number } {
  const widthM = plate.box[0] * plate.at.scale[0], thickM = plate.box[1] * plate.at.scale[1];
  const index = typeof plate.values.index === 'number' ? plate.values.index : 0;
  const move = plateMove(upwindSteps(index, count, frame.air.windFromDeg, frame.camera.headingDeg), loopAt(frame.motionBars), widthM, frame.reducedMotion, frame.air.windMph);
  const y = plate.at.position[1] - PLATE.draughtShare * thickM + move.liftM;
  return { x: plate.at.position[0], y, z: plate.at.position[2], tipDeg: move.tipDeg, widthM, thickM, topY: y + plateTop(widthM, thickM).dish, restTopY: y - move.liftM + plateTop(widthM, thickM).dish };
}

/** How many times a touched object's rim is brighter (kit/spec/MOTION.md 9.6: 1.15 under a pointer). 1 with no touch; never under 1: a hovered rim never goes darker. */
export function rimOfTouch(object: unknown): number {
  const rim = (object as { touch?: { rimBrightness?: unknown } | null } | null)?.touch?.rimBrightness;
  return typeof rim === 'number' && Number.isFinite(rim) ? Math.max(1, rim) : 1;
}

const unit = (x: number): number => Math.min(1, Math.max(0, x));
/**
 * A body in the week row comes in by parts (the stage's `WorldObject.arrival`; kit/spec/MOTION.md 9.1; the lead's order of Dec 6, 2026, 5:31 AM MT, Q47, fault 100): the vapour gathers into its outline,
 * then the glass clears from its core outward. The glass draws that forming (`GlassDress.arrival`, the world's 703e2857) where the dress names `arrival`.
 * `here`: the body is seen from its first vapour (or, in a fade, its first opacity), not only from its glass's start. No arrival: whole.
 */
export const here = (object: WorldObject): boolean => !object.arrival || object.arrival.opacity * Math.max(object.arrival.vapour, object.arrival.glass) > 0;
/** How far a body's glass is here, 0 to 1: a sun still in vapour does not light its neighbours, and a dress that names no `arrival` is drawn only from here. No arrival: 1. */
export const glassHere = (object: WorldObject): number => (object.arrival ? unit(object.arrival.glass) * unit(object.arrival.opacity) : 1);
/** What the glass's `arrival(glass, vapour, opacity)` takes for a body: its own numbers, or the whole body's (1, 1, 1), which is the draw of a dress that never heard of an arrival. */
export const arrivalOf = (object: WorldObject): readonly [number, number, number] => (object.arrival ? [object.arrival.glass, object.arrival.vapour, object.arrival.opacity] : [1, 1, 1]);

/** The config the family's drawers were made with (`wardrobe`): where a view's rest is read (`restPx`). None in a test that makes a drawer with no config. */
let made: AppConfig | undefined;
/**
 * THE SIZE LINE IS READ AT THE VIEW'S STAGED REST (the lead's ruling (b) of Dec 8, 2026, 6:47 and 6:54 AM MT): how many CSS px wide a body `widthM` wide at (x, z) is drawn with the camera at the rest
 * of the scene that staged the frame, not where this frame's camera stands. A body is small at `BUDGET.smallPx` or under and its dress is kept by that word; read from each live frame's camera, a body near
 * the line (iPhone: /week's seven icons, 47.35 to 48.05 px; Now's plates, 48.56 to 49.35 px) changed its word when the camera moved 12 mm, and the draw made a body and a program after the door. The rest
 * is the scenes' own: the distance of `camera.screens[stagedBy]`, or Now's (`camera.now`: a scene with no screen of its own is staged as Now is), from the rest camera's place, [0, height, distance]. The
 * focal length is the frame's: it is the format's alone (the scenes' `restCamera`) and no live move changes it. The frame's own camera stays where no level rest stands (the Map), in a diagnostic view (the
 * close view: the format asks for it, and its lens does move) and with no config.
 * `home` (Dec 12, 2026): the scene whose rest a body is read at where it is not the frame's own. In a move the frame is staged by the screen arrived at from its first frame (src/capture/drawn.ts,
 * `frameNow`), so a body of the screen left was read at the other screen's rest from where it still stood: on iPhone the row's icons, 34 px wide on Now, were read as 88 to 102 px in the first frame of
 * Now to This Week and changed their word, and with it their meshes and dress, in that one frame; on the way back the week's (47 to 50 px) were read as 37 to 38 px and changed in the first frame too
 * (MEASURED on staged frames, tests/family-rungs.test.ts). A plate and an icon over a plate are Now's (`NOW_REST`: only Now and its kinds stage plates); an icon over a pillar is the week's.
 */
export const NOW_REST = 'now', WEEK_REST = 'week';
export function restPx(frame: WorldFrame, widthM: number, x: number, z: number, home: string = frame.stagedBy): number {
  const { camera, format } = frame, distanceM = made && !format.diagnostic && (cameraConfig(made).screens[home] ?? cameraConfig(made).now)[format.layout].distanceM;
  const [cx, , cz] = distanceM ? [0, 0, distanceM] : camera.position;
  return (widthM * camera.focalPx) / Math.hypot(cx - x, cz - z);
}
const scaleAt = (frame: WorldFrame, widthM: number, x: number, z: number, home?: string): Scale => (restPx(frame, widthM, x, z, home) <= BUDGET.smallPx ? 'small' : 'medium');

function wardrobe(context: PartContext) {
  made = context.config;
  const kept = new Map<string, { dress: GlassDress; triangles: number; drawn: number; arrives: boolean; loose?: boolean; held?: boolean; stays?: boolean }>();
  let makes = 0;
  let frameNo = 0;
  return {
    next() {
      frameNo += 1;
      // Let go: what the frame before did not ask for, where the kept are past their number or the dress was let loose by its seat (`loose`).
      for (const [key, one] of kept) if (!one.held && !one.stays && one.drawn < frameNo - 1 && (one.loose || kept.size > KEPT_DRESSES)) { one.dress.dispose(); kept.delete(key); }
    },
    // `make` is called only for a key not kept: a mesh, with its dress's options beside it (`opts`), or a piece with its dress (a kind's sun, a thermometer's part, the crystal: their makers build the
    // mesh with the options, so asked for the options alone in every pass of every frame they built a mesh each time, 2 to 3 ms a call; the keep, the lead's ruling of Dec 7, 2026, 6:07 PM MT).
    // `stays` (THE RUNGS KEPT, see `createIconsDrawer`): a dress of the week row's icons is not let go, however long it is not asked for, until the row itself changes (`release`).
    get(key: string, make: () => FamilyMesh | { piece: IconPiece; dress: GlassDressOptions }, opts?: GlassDressOptions, stays = false) {
      key += labTag(); // LAB (I17 sitting 7): a lab page's dress is a dress of its own
      let one = kept.get(key);
      if (!one) {
        makes += 1;
        const made = make(), mesh = 'dress' in made ? made.piece.mesh : made, worn = 'dress' in made ? made.dress : opts!;
        one = { dress: dressGlass(context.renderer, mesh, worn), triangles: triangleCount(mesh), drawn: frameNo, arrives: worn.arrival !== undefined };
        kept.set(key, one);
      }
      one.drawn = frameNo;
      one.loose = false;
      if (stays) one.stays = true;
      return one;
    },
    /** A seat that takes a new key (another code, scale or size) lets its old dresses loose, by the head of their keys: each is disposed once a whole frame has not asked for it (another seat may wear it still). */
    loose(head: string) { for (const [key, one] of kept) if (key.startsWith(`${head}|`)) one.loose = true; },
    /** The dress whose meeting at the door raised the renderer's count of programs is held: never let go, so its program is linked once, behind the preloader, and by no frame of a move. */
    hold(dress: GlassDress) { for (const one of kept.values()) if (one.dress === dress) one.held = true; },
    /** The row has changed (another place, kind or size of window): what stayed is let loose, and what the row still asks for stays again from its next asking. */
    release() { for (const one of kept.values()) if (one.stays) { one.stays = false; one.loose = true; } },
    /** How many dresses have been made, ever: the door reads it to end a call after a rung that made one. */
    get makes() { return makes; },
    dispose() { for (const one of kept.values()) one.dress.dispose(); kept.clear(); },
  };
}

const size = (metres: number) => Math.round(metres * MICRO);
/** Where a seat keeps the week's sun of an icon that rides off its plate (the drawer's `over`) and the one made ahead while it rests (THE WEEK'S SUN AHEAD), among its cuts by the Moon's levels (0 and up). */
const WEEK_CUT = -1, WEEK_AHEAD = -2;
/** How far an icon's glass is here (0 to 1) before a code the family has not built is drawn by the small things' make (it does not form; see `createIconsDrawer`). */
export const GUEST_FROM = 0.5;
/** How many stand-in bodies are kept at once (two makes, a size or two each for the layout in use; see crescent.ts and bead.ts). */
const KEPT_STAND_INS = 8;

/** What draws for a code on its plate: the family's own make, a named stand-in, or nothing (never, for I01 to I39: a plate is not left empty). */
export type IconMake = 'built' | 'moon' | 'stars' | 'unbuilt-code-bead';
export function makeOf(code: string): IconMake | null {
  if ((BUILT_CODES as readonly string[]).includes(code) || (PLATE_CODES as readonly string[]).includes(code) || !isNaN(moonLit(code))) return 'built';
  if (MOON.codes.includes(code)) return 'moon';
  if (STARS.codes.includes(code)) return 'stars';
  return STAND_IN_UNBUILT_CODE_BEAD && ALL_CODES.includes(code) ? 'unbuilt-code-bead' : null;
}
/**
 * I06, the family's own make (not a stand-in): the crescent of the picture (geometry.ts, moonMesh), the family's clear small solid with the clear rim's line and the moon's own
 * light within (a moon is a light, D91): the glass's `inner` light in the colour and the bands the stand-in was fit with (`NIGHT_MOON`, crescent.ts), the bands laid along this
 * crescent's own middle line, each as wide as the crescent is there.
 */
export function moonBody(spanM: number, scale: Scale): NightMoon {
  const piece = moonPiece(spanM, scale);
  return { mesh: piece.mesh, dress: dressOf(piece, scale), at: [MOON.at[0] * spanM, MOON.at[1] * spanM, MOON.at[2] * spanM], lights: piece.inner.lights, most: piece.inner.most };
}
/** The moon as a piece (I06 alone on its plate; I09 behind its cloud, with a lighter mesh by `fine`): the crescent's mesh and its own light's bands. */
export function moonPiece(spanM: number, scale: Scale, fine?: { stations: number; around: number }, glass?: { readonly lightShare: number; readonly blur: number; readonly rim: number; readonly sheen: number; readonly tubeAmount: number }, phase?: MoonPhase): IconPiece & { inner: NonNullable<IconPiece['inner']> } {
  const mesh = moonMesh(spanM, scale, fine, phase), look = { ...NIGHT_MOON.light, ...MOON.light };
  // How wide the crescent is at an angle from the hollow's direction, and its middle line's distance from the outer circle's middle there (`crescentForm`, the mesh's own).
  const R = spanM * MOON.radiusShare, { axis, horn, widest, innerAt } = crescentForm(R, phase);
  const join = Math.sqrt(Math.LN2), from = Math.PI - (Math.PI - horn) * look.sweep, to = Math.PI + (Math.PI - horn) * look.sweep;
  // The bands are not even in angle: each is straight and the crescent is not, so where it is thin (the horns) a band is short. A band's share of the sweep goes by the
  // crescent's width there, to the power `MOON.bandsByWidth` (0: even).
  const FINE = 256, sums = [0];
  for (let n = 0; n < FINE; n++) sums.push(sums[n] + Math.pow(Math.max(R - innerAt(from + ((n + 0.5) / FINE) * (to - from)), 0), MOON.bandsByWidth));
  const angleAt = (share: number): number => { const want = share * sums[FINE]; let n = 0; while (n < FINE - 1 && sums[n + 1] < want) n++; return from + ((n + (want - sums[n]) / Math.max(sums[n + 1] - sums[n], 1e-12)) / FINE) * (to - from); };
  const bands = Array.from({ length: look.bands }, (_, k) => {
    const a0 = angleAt(k / look.bands), a1 = angleAt((k + 1) / look.bands), a = (a0 + a1) / 2, x = Math.cos(axis + a), y = Math.sin(axis + a);
    const inner = innerAt(a), mid = (R + inner) / 2;
    // Two bands that meet end to end each end `join` soft radii short of the join, so the two bells sum to one amount there (as crescent.ts).
    const soft = Math.max((R - inner) / 2, (widest / 2) * MOON.bandLeast) * look.radius, reach = Math.max(0, mid * (a1 - a0) * 0.5 - join * soft), off = look.bands > 1 ? Math.abs((k + 0.5) / look.bands - 0.5) * 2 : 0;
    const amount = look.amount * (glass ? glass.lightShare : 1) * (1 - (1 - look.horn) * off);
    // THE STEP AT THE HORNS (faults row 472, the lead's D732, Dec 12, 2026): a band was laid along the tangent of a circle about the ball's middle, and a true phase's middle line is no such circle near
    // its horns (it runs out to the rim: 0.89 R to R over the last 35 degrees at 21 percent), so the last band lay askew, one end in the hollow and the other by the outer rim, and the hollow's edge
    // between the last two bands stood unlit: a dark notch. A true phase's band lies along its own piece of the middle line: from its end to its end, half the bow toward its middle. I06's own
    // crescent (no phase: the plates') keeps the tangent, so no plate's moon moves.
    if (phase) {
      const on = (b: number): [number, number] => { const m = (R + innerAt(b)) / 2; return [Math.cos(axis + b) * m, Math.sin(axis + b) * m]; };
      const p0 = on(a0), p1 = on(a1), dx = (p1[0] - p0[0]) / 2, dy = (p1[1] - p0[1]) / 2, half = Math.hypot(dx, dy), keep = half > 0 ? Math.max(0, half - join * soft) / half : 0;
      return { at: [((p0[0] + p1[0]) / 2 + x * mid) / 2, ((p0[1] + p1[1]) / 2 + y * mid) / 2, 0] as [number, number, number], radiusM: soft, amount, along: [dx * keep, dy * keep, 0] as [number, number, number] };
    }
    return { at: [x * mid, y * mid, 0] as [number, number, number], radiusM: soft, amount, along: [-y * reach, x * reach, 0] as [number, number, number] };
  });
  return { name: 'moon', place: 'moon', body: 'solid', tint: null, mesh, draws: 1, lane: 0, reachM: SMALL_GLASS.fingerReachM, blur: glass ? glass.blur : MOON.blur, rim: glass ? glass.rim : MOON.rim, rimThin: NIGHT_MOON.rimThin, tube: { ...MOON.tube, ...(glass ? { amount: glass.tubeAmount } : {}) }, ...(glass ? { sheen: glass.sheen } : {}), inner: { own: look.rgb, most: look.most,
    // The gleam (MOTION 4.4): the bands under a bell that stands `gleam.at` of the way from horn to horn are brighter by `MOON.gleam.gain` of their own amount, times `gleam.share`.
    lights: (share, gleam) => bands.map((light, k) => ({ ...light, amount: light.amount * share * (gleam ? 1 + MOON.gleam.gain * gleam.share * Math.exp(-((((k + 0.5) / bands.length - gleam.at) / MOON.gleam.width) ** 2)) : 1) })) } };
}
/** The turn about the vertical, radians, that brings a body's front (+z) round to the eye from where it stands on the ground: 0 with the eye straight ahead of it, over 0 with the eye to its right. */
export const towardEye = (eye: readonly [number, number, number], x: number, z: number): number => Math.atan2(eye[0] - x, eye[2] - z);
/**
 * I37, I38, I39, the family's own make (`MOON_BALL`): the whole clear ball, then the pearl (a half ball turned by the code) with the moon's own light within. Two pieces at one place, two draws.
 * The pearl's lights, in the ball's own space: one wide bell at the pearl's middle as the eye has it, and the gleam's upright band (MOTION 4.4) at its place on the way across the pearl.
 */
export function moonBallPieces(code: string, spanM: number, scale: Scale, pearlFine: number = MOON_BALL.screen.pearlFine): IconPiece[] {
  // The Moon screen's ball (`MOON_BALL.screen`): the ball fills its box, cut finer; the lit part by the code's lit share of the BALL's face (so of its own smaller disc a little more:
  // `hollow`, the terminator's half width in the lit part's radii), a little smaller than the ball and drawn nearer the eye.
  const lit = moonLit(code), screen = isNaN(lit) ? null : MOON_BALL.screen, hollow = 1 - 2 * Math.min(1, Math.abs(lit) / MOON_BALL.screen.share ** 2);
  // How much nearer the eye the lit part is drawn, in ball radii: over a plate by `MOON_BALL.nearer`; on the screen a half ball by `nearer`; a crescent, a flat body in the ball's middle plane, by `nearerFlat` and by the ball's own depth at its inner edge.
  const near = !screen ? MOON_BALL.nearer : Math.abs(lit) < screen.half ? screen.nearerFlat + Math.sqrt(1 - hollow * hollow) : screen.nearer;
  const R = spanM * (screen ? 0.5 : MOON_BALL.radiusShare), nearerM = near * R, core = R * (screen ? screen.share : MOON_BALL.coreShare), look = NIGHT_MOON.light;
  // The half ball's turn: the code's own on a plate; on the screen the turn whose lit share of the face is the code's (the half ellipse past the half), its dome to the left for a moon that wanes.
  const toEye = (Math.asin(-hollow) * 180) / Math.PI, turn = MOON_BALL.turnDeg[code] ?? (lit < 0 ? 180 - toEye : toEye), left = -core * Math.sin((turn * Math.PI) / 180);
  // At the small size on a plate, the ring or the list the pearl's own bell and colour (`MOON_BALL.small`); the bell's place is the one it has, and the gleam's band keeps the amount it had
  // (by the brighter bell's it whitened the list's face past the cut's: (238, 233, 233) where the gleam stood).
  const small = !screen && scale === 'small' ? MOON_BALL.small : null, seat = screen ? screen.light : MOON_BALL.light, bell = small ?? seat;
  const whole: GlassInnerLight = { at: [(left + core) / 2 + seat.at[0] * core, seat.at[1] * core, 0], radiusM: bell.radius * core, amount: bell.amount };
  const ball: IconPiece = { name: 'moon-ball', place: 'moon', body: 'solid', tint: null, mesh: sunBallMesh(R / SUN.ballShare, scale, screen ? screen.fine : MOON_BALL.ballFine[scale]), draws: 1, lane: 0, ...MOON_BALL.ball, ...screen?.ball, ...(screen ? {} : { imaged: MOON_BALL.plateImage }) };
  if (screen && Math.abs(lit) < screen.least) return [ball];
  // Under the half: I06's crescent at the phase's own form (`crescentForm`), its hollow to the left for a moon that grows.
  if (screen && Math.abs(lit) < screen.half) return [ball, { ...moonPiece(core / MOON.radiusShare, scale, { stations: MOON.stations[scale] * pearlFine, around: MOON.around[scale] * pearlFine }, screen.glass, { hollow, openDeg: lit < 0 ? 0 : 180 }), name: 'moon-pearl', nearerM, glint: screen.crescent.glint }];
  const pearl: IconPiece = { name: 'moon-pearl', place: 'moon', body: 'solid', tint: null, mesh: halfBallMesh(core, turn, scale), draws: 1, lane: 0, reachM: SMALL_GLASS.fingerReachM, blur: MOON_BALL.pearl.blur, rim: MOON_BALL.pearl.rim, rimThin: MOON_BALL.pearl.rimThin, nearerM,
    inner: { own: small?.rgb ?? look.rgb, most: screen ? screen.light.most : look.most, lights: (share, gleam) => [{ ...whole, amount: whole.amount * share }, ...(gleam ? [{ at: [left + gleam.at * (core - left), 0, 0] as [number, number, number], radiusM: MOON.gleam.width * core, amount: MOON_BALL.light.amount * share * MOON.gleam.gain * gleam.share, along: [0, core * MOON_BALL.light.gleamHalf, 0] as [number, number, number] }] : [])] } };
  return [ball, pearl];
}
/** I07, the family's own make (not a stand-in): the five stars as one body of the family's clear small solid, one draw, lit by light() and by the point of light in each star's middle. */
export function starsBody(spanM: number, scale: Scale): NightMoon {
  const mesh = starsMesh(spanM, scale);
  const piece: IconPiece = { name: 'stars', place: 'cloud', body: 'solid', tint: null, mesh, draws: 1, lane: 0, reachM: SMALL_GLASS.fingerReachM, blur: STARS.blur, rim: STARS.rim, rimThin: STARS.rimThin };
  // The point of light in each star's middle: the glass's own light within (`inner`), one bell a star, five of the eight a dress may carry.
  const points = STARS.at.map((at) => ({ at: [at[0] * spanM, at[1] * spanM, at[2] * spanM] as [number, number, number], radiusM: STARS.point.radius * spanM, amount: STARS.point.amount }));
  return { mesh, dress: { ...dressOf(piece, scale), edgeCoverPx: STARS.edgeCoverPx, sheen: STARS.sheen, inner: { own: STARS.point.rgb } }, at: [0, 0, 0], lights: (share) => points.map((light) => ({ ...light, amount: light.amount * share })), most: STARS.point.most };
}
/** The stand-in bead (bead.ts): the sun's ball mesh with no body in it, dressed as the family's clear small solid. */
export function beadBody(spanM: number, scale: Scale): NightMoon {
  const mesh = sunBallMesh((spanM * BEAD.radiusShare) / SUN.ballShare, scale);
  const piece: IconPiece = { name: 'bead', place: 'cloud', body: 'solid', tint: null, mesh, draws: 1, lane: 0, reachM: SMALL_GLASS.fingerReachM, rim: BEAD.rim, rimThin: BEAD.rimThin };
  return { mesh, dress: dressOf(piece, scale), at: [BEAD.at[0] * spanM, BEAD.at[1] * spanM, BEAD.at[2] * spanM] };
}

/**
 * The group's shear in the ground plane about its own middle (the stager's `values.shear`, the lead's D111): x' = x + shear * z,
 * z measured away from the camera, which at rest looks along -z. The mesh stays round; only the group's matrix leans.
 * Written by the stager (its diff of 6:19 AM, Dec 5); no `shear` on an object is no lean.
 */
const shearAmount = (object: WorldObject): number => (typeof object.values.shear === 'number' ? object.values.shear : 0);
function shearOf(object: WorldObject, into: Matrix4): Matrix4 {
  return into.set(1, 0, -shearAmount(object), 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
}
/**
 * An icon over a leaned plate keeps its own shapes: a ball leaned in the ground plane is no longer a ball (the fire's own
 * reckoning of its round body breaks: one half of it goes pale, seen in a trial at 0.45), and the picture's balls are round.
 * So only each piece's middle follows the lean, by its own depth from the group's middle; the plate alone is leaned whole.
 */
const leanAcross = (object: WorldObject, depthM: number): number => -shearAmount(object) * depthM;

/**
 * Where an icon of the row stands in a frame and how wide it is drawn: one place for the icons' drawer and for the suns' lights (the lead's term of Dec 8, 2026, about 5:19 PM MT: the lone sun's share by
 * layout was carried twice). The icon is sized from its plate, 0.68 of it on every layout (the ruling of Dec 8, 2026, 3:51 PM MT, way (i): iPad's clouds are the picture's width again); with no plate
 * under it, from its own box. The lone sun alone is smaller by layout (`SUN.aloneTimes`: iPad's ball is the picture's 80 px), about its own middle: the icon stands and hovers by the whole span. It stands
 * over its plate's top face as the row's picture has it (`ICON.gapShares`, by layout), not over the staged box: the plate rides lower than staged, by its draught. `y0`: the staged height.
 */
export function standOf(icon: WorldObject, code: string, plates: readonly WorldObject[], frame: WorldFrame, loop: number) {
  const index = typeof icon.values.index === 'number' ? icon.values.index : 0;
  const plate = plates.find((object) => object.id === icon.id.replace(/\.icon$/, ''));
  const floats = plate ? plateAt(plate, frame, plates.length) : null;
  const [x, y0, z] = icon.at.position;
  // THE CARRY (faults 360 and 362; a first form, Dec 11, 2026): an icon the stage carries off its plate (Now to This Week and back: one object all the way, `CARRIED`) goes from the plate's size and height
  // to the stage's box and height by how far it stands from its plate, in plate widths (`carry`, 0 over the plate, 1 from one width away). Before, it rode its sinking plate under the sea and stood whole in
  // one frame where the move's words change hands. Over its plate every number is as it was, to the bit.
  const box = icon.box[0] * icon.at.scale[0], own = floats ? floats.widthM * ICON.spanShare : box, carry = floats ? Math.min(1, Math.hypot(x - floats.x, z - floats.z) / floats.widthM) : 0, drawn = own + (box - own) * carry;
  // On its way (off its plate, or over a pillar still rising from the sea) its meshes are made at the nearest step of a ladder of sizes (`CARRY.ladder`) and drawn `grow` times as large about its middle, so a
  // move makes a mesh a step and not seven a frame. At a rest `grow` is 1 and the mesh is the size's own.
  const pillar = floats ? undefined : frame.objects.find((object) => object.part !== icon.part && object.id === icon.id.replace(/\.icon$/, ''));
  const moving = carry > 0 || (pillar !== undefined && pillar.at.position[1] < (pillar.box[1] * pillar.at.scale[1]) / 2 - CARRY.restM);
  const whole = moving ? CARRY.ladder ** Math.round(Math.log(drawn) / Math.log(CARRY.ladder)) : drawn, grow = drawn / whole, span = code === 'I01' ? whole * SUN.aloneTimes[frame.format.layout] : whole;
  // Its word of size is read at its own screen's rest (`restPx`, `home`): Now's over a plate, the week's over a pillar, the frame's own with neither.
  const scale = scaleAt(frame, span * grow, x, z, floats ? NOW_REST : pillar ? WEEK_REST : undefined);
  const onPlate = floats ? floats.restTopY + floats.widthM * ICON.gapShares[frame.format.layout] + own / 2 : y0, rest = onPlate + (y0 - onPlate) * carry;
  // `step`: the span its meshes are made at in the first frame it leaves its plate (the ladder's step nearest the plate's size), which the drawer makes the week's sun at while the icon still rests (THE WEEK'S SUN AHEAD).
  const step = (floats ? CARRY.ladder ** Math.round(Math.log(own) / Math.log(CARRY.ladder)) : whole) * (code === 'I01' ? SUN.aloneTimes[frame.format.layout] : 1);
  return { floats, carry, moving, grow, span, step, scale, x, y0, y: rest + hoverLift(index, loop, drawn, scale === 'small', frame.reducedMotion), z };
}

/**
 * THE RUNGS AHEAD (SMALL ICONS' count of Dec 12, 2026, 1:08 AM MT, live, iPad, Now to This Week: the row's seven icons made anew in one step and let go in the next, about every half second, 402 KB of
 * buffers a time; FRAME's count D559). What a resting icon of Now's row will be asked for on its way to This Week, told from the rest: each step of the ladder (`CARRY.ladder`) from its plate's size
 * to the week's (the stage's own numbers: the pillars' width times `ICON_SIDE_SHARE`), then the week's rest. `scale`: the word of size the way will ask the step in, reckoned as `standOf` does
 * (`scaleAt`) at both ends of what the step is drawn at (half a step smaller and larger), the icon standing as far along from its plate to its pillar as its size has come from the stage's box to
 * the week's: read at Now's rest, and for the ladder's last step at the week's too (the stage lets the sunk plate go late on the way, and from there the icon is the pillar's); where the readings
 * differ the step is given in both words (iPhone's last step). `row`: the first `CARRY.rowRungs` steps, where the sun may still wear the row's shape.
 * A step the way asks for and this did not tell is made in the move, as all were before.
 */
export function rungsAhead(icon: WorldObject, code: string, plateWidthM: number, frame: WorldFrame): { span: number; scale: Scale; row: boolean }[] {
  if (!made) return [];
  const layout = frame.format.layout, alone = code === 'I01' ? SUN.aloneTimes[layout] : 1;
  const own = plateWidthM * ICON.spanShare, side = cameraConfig(made).heroes.pillars.widthM * ICON_SIDE_SHARE, box = icon.box[0] * icon.at.scale[0];
  const [x0, , z0] = icon.at.position, index = typeof icon.values.index === 'number' ? icon.values.index : 0, xWeek = (index - (HEIGHT_SHARES.length - 1) / 2) * PITCH_M[layout];
  const rungOf = (metres: number) => Math.round(Math.log(metres) / Math.log(CARRY.ladder)), first = rungOf(own), last = rungOf(side), by = last < first ? -1 : 1, half = Math.sqrt(CARRY.ladder);
  const wordAt = (drawn: number, home: string): Scale => { const along = side === box ? 1 : Math.min(1, Math.max(0, (drawn - box) / (side - box))); return scaleAt(frame, drawn * alone, x0 + (xWeek - x0) * along, z0 * (1 - along), home); };
  const rungs: { span: number; scale: Scale; row: boolean }[] = [];
  for (let n = first; n !== last + by; n += by) {
    const whole = CARRY.ladder ** n, least = Math.max(Math.min(own, side), whole / half), most = Math.min(Math.max(own, side), whole * half);
    for (const scale of new Set([wordAt(least, NOW_REST), wordAt(most, NOW_REST), ...(n === last ? [wordAt(least, WEEK_REST), wordAt(most, WEEK_REST)] : [])])) rungs.push({ span: whole * alone, scale, row: Math.abs(n - first) < CARRY.rowRungs });
  }
  rungs.push({ span: side * alone, scale: wordAt(side, WEEK_REST), row: false });
  return rungs;
}

/**
 * The suns of the frame as the scene's small lights (the lead's D127 item 6, D165 item 4, D199 item 5: the bodies take the
 * world's `near`, now in light()): each sun's ball where the icons' drawer stands it, its radius, and its colour at its own
 * surface, which is no number of its own: the inner light (`SUN.glow`) through the amber as the glass leads it out of the
 * ball's middle (`SUN.amberAcross` over `SUN.climb` half way) and through its denser skin (`SUN.skinShare` of the way, `SUN.skinTimes`
 * as dense: the lead's D233 item 4, the light that leaves the ball is the ball's seen colour). A formula of the frame alone, so it is the same in every pass.
 */
export function sunLights(frame: WorldFrame, fire = 1): NearLight[] {
  const loop = loopAt(frame.motionBars), lights: NearLight[] = [];
  const plates = frame.objects.filter((object) => object.part === 'platforms');
  const colour = SUN.amberAcross.map((across) => SUN.glow * fire * Math.exp(((-across * SUN.climb) / 2) * (1 + SUN.skinShare * (SUN.skinTimes - 1)))) as [number, number, number];
  for (const icon of frame.objects) {
    // A sun still in vapour gives no light: its light is times how far its glass is here.
    const lit = glassHere(icon);
    if (icon.part !== 'small-icons' || !here(icon) || lit <= 0) continue;
    const code = codeOf(icon);
    if (makeOf(code) !== 'built') continue;
    const at = (PLACES[code as PlateCode] as Readonly<Record<string, readonly [number, number, number]>>).sun;
    if (!at) continue;
    const { grow, span, scale, x, y, z } = standOf(icon, code, plates, frame, loop), drawn = span * grow;
    const sun = iconPieces(code as PlateCode, span, scale).find((piece) => piece.place === 'sun' && piece.fire && piece.acrossM);
    if (!sun) continue;
    lights.push({ centreM: [x + at[0] * drawn + leanAcross(icon, at[2] * drawn), y + at[1] * drawn, z + at[2] * drawn], radiusM: (sun.acrossM! / 2) * grow, colour: lit === 1 ? colour : (colour.map((c) => c * lit) as [number, number, number]) });
  }
  return lights;
}
/** Writes the frame's suns where light() reads them, where the pipeline hands the place; more suns than the light holds are left out, in the frame's order. */
const writeNear = (pass: PartPass): void => { if (pass.shared.near) setNear(pass.shared.near, sunLights(pass.frame, bySun(pass, fireShare))); };

/** The amount of the wall's warm points (`PLATE.sparkle`) for a plate drawn `widthPx` CSS px wide: where the icon it carries is small (its span 48 CSS px or less: iPhone), `smallAmount`. */
export const plateSparkleAmount = (widthPx: number): number => (widthPx * ICON.spanShare <= BUDGET.smallPx ? PLATE.sparkle.smallAmount : PLATE.sparkle.amount);

/** The cuts of the Moon screen's lit part a frame's format wants (`MOON_BALL.screen.pearlLess`): the level's own, first; then, for the door behind the preloader, every other level's of the layout, so a step of level makes no mesh. A capture: the whole alone. */
export function pearlFines(format: { layout: string; tier: string; capture: boolean }): number[] {
  const whole = MOON_BALL.screen.pearlFine, less = format.capture ? {} : MOON_BALL.screen.pearlLess[format.layout] ?? {};
  return [...new Set([less[format.tier] ?? whole, whole, ...Object.values(less)])];
}
/** The week row's cost at this frame's layout and level (`ROW_COST`), or null where the row is drawn whole: in a capture, and where the table names no row (Desktop). */
export function rowCost(format: { layout: string; tier: string; capture: boolean }): RowCost | null {
  return format.capture || format.tier === 'final' ? null : ROW_COST[format.layout]?.[format.tier] ?? null;
}

/** What a row of plates costs at a frame's format, as its caller says it (`createPlatesDrawer`'s fourth word): the rim's turn (none: the row's whole one; a turn named keeps the row's cap of the roll unless it names
 * its own) and the passes of the glass its plates are drawn in; null: whole, in every pass. The door asks it at the layout's low, medium and high as well. */
export type PlatesCost = (format: WorldFrame['format']) => Pick<RowCost, 'plate' | 'platePasses'> | null;
const LEVELS = ['low', 'medium', 'high'] as const;

/** The plates' drawer. `part`: the row it answers (the Week's `platforms`; the land's `dome-plates` by import, the lead's ruling of Dec 7, 2026, 7:59 and 9:30 PM MT). `placeOf`: where a plate of that row stands (`plateAt`, the Week's, or the row's own
 * of the same words). A row other than the Week's is drawn whole at every level (`ROW_COST` is the Week's row's alone) unless its caller hands `costOf` (`PlatesCost`: the land's dome base, a seam the lead granted Dec 8, 2026, 3:41 and 3:57 AM MT), its plates turned as thin plates are (`PLATE_THIN`: the roll capped by the thickness), and writes no sun: the frame's suns are the Week's drawers' to write. */
export function createPlatesDrawer(context: PartContext, part = 'platforms', placeOf: typeof plateAt = plateAt, costOf: PlatesCost = (format) => (part === 'platforms' ? rowCost(format) : null)): PartDrawer {
  const clothes = wardrobe(context);
  const model = new Matrix4(), turn = new Matrix4(), lean = new Matrix4();
  let last = { plates: 0, trianglesEach: 0, drawsEach: 0 };
  const whole: PlateTurn = part === 'platforms' ? PLATE : PLATE_THIN;
  // One plate's place and dress in a frame, its rim turned as the row's level says (`ROW_COST`): what the draw takes and what the door makes, by the one key.
  const dressed = (plate: WorldObject, frame: WorldFrame, count: number, turned: PlateTurn) => {
    const at = placeOf(plate, frame, count);
    // A plate drawn 48 CSS px wide or less is small and stays at the light grade (ruling D77).
    const px = restPx(frame, at.widthM, at.x, at.z, NOW_REST), scale: Scale = px <= BUDGET.smallPx ? 'small' : 'medium';
    // The wall's warm points go by the size of the plate's ICON, not the plate's own (`plateSparkleAmount`): the iPhone's plate is over 48 CSS px wide and so medium, its icon small.
    const points = plateSparkleAmount(px);
    return { at, one: clothes.get(`plate|${scale}|${points}|${size(at.widthM)}|${size(at.thickM)}|${turned.steps}`, () => plateMesh(at.widthM, at.thickM, { rimMostThickShare: whole.rimMostThickShare, ...turned }), { body: PLATE.body, grade: GRADE[scale], floorM: SMALL_GLASS.floorM, arrival: { ...ARRIVAL_PLATE }, edgeCoverPx: PLATE.edgeCoverPx, glint: PLATE.glint, sheen: PLATE.sheen, slabM: at.thickM, slabMirror: PLATE.topMirror, slabDew: PLATE.topDew, slabNear: PLATE.topNear, reachM: PLATE.roundReachM, rim: PLATE.rim, rimThin: PLATE.rimThin, absorbPerM: [PLATE.tintAcross[0] / at.thickM, PLATE.tintAcross[1] / at.thickM, PLATE.tintAcross[2] / at.thickM], slabEdge: { share: PLATE.edgeLight, footShare: PLATE.edgeFootShare, times: PLATE.edgeTimes, fill: PLATE.edgeFill, band: PLATE.edgeBand }, slabSparkle: { amount: points, sky: PLATE.sparkle.sky, cellM: at.widthM * PLATE.sparkle.cellShare, share: PLATE.sparkle.share, size: PLATE.sparkle.size, depthM: at.thickM * PLATE.sparkle.depthShare, least: PLATE.sparkle.least, tall: PLATE.sparkle.tall, top: PLATE.sparkle.top }, slabRoll: { wet: PLATE.lipWet }, slabLine: PLATE.line, slabRipple: { slope: PLATE.ripple.slope, waveM: at.widthM * PLATE.ripple.waveShare, reachM: at.widthM * PLATE.ripple.reachShare }, slabFill: PLATE.topFill, slabDrops: { ringM: at.widthM * PLATE.drops.ringShare, radiusM: at.widthM * PLATE.drops.radiusShare, slope: PLATE.drops.slope, clear: PLATE.drops.clear } }) };
  };
  return {
    passes: GLASS_PASSES,
    // THE DOOR BEHIND THE PRELOADER (kit/03-METHOD.md part 16, line 304: after the preloader ends the counts of buffers do not rise; the lead's order of Dec 7, 2026, 3:39 AM MT). A step of level turns the plates' rim with
    // fewer steps (`ROW_COST`), which is another mesh: so the plates of the frame that will be drawn are dressed here at the layout's EVERY level, once, and a step makes none; and each dress's programs are linked one a call (the
    // glass's own door), so the first frame links none. The frame is the door's third word (the world's `warmPart`): with none there are no plates to size, and nothing is made. The step is its fourth (the lead's order of
    // Dec 7, 2026, 4:41 AM MT): everything is made at 'empty' (or with no step named) and NOTHING at 'fill', so the door asked a second time makes no geometry again.
    warmBuffers(_renderer, layout, frame, step?: 'empty' | 'fill') {
      if (!frame || step === 'fill') return false;
      const plates = frame.objects.filter((object) => object.part === part);
      const turns = new Set<PlateTurn>([frame.format.tier, ...LEVELS].map((tier) => costOf({ ...frame.format, layout, tier })?.plate ?? whole));
      for (const turned of turns) for (const plate of plates) if (dressed(plate, frame, plates.length, turned).one.dress.warmBuffers()) return true;
      return false;
    },
    draw(pass: PartPass) {
      if (pass.name === GLASS_PASSES[0]) clothes.next();
      if (part === 'platforms') writeNear(pass);
      const cost = costOf(pass.frame.format), turned = cost?.plate ?? whole;
      if (cost && !cost.platePasses.includes(pass.name)) return;
      // The row with no forecast does not stand (`rowBare`): the Week's row alone, whose icons are this family's.
      if (part === 'platforms' && rowBare(pass.frame)) { last = { plates: 0, trianglesEach: 0, drawsEach: 0 }; return; }
      const plates = pass.objects.filter(here);
      for (const plate of plates) {
        const { at, one } = dressed(plate, pass.frame, pass.objects.length, turned);
        model.makeTranslation(at.x, at.y, at.z).multiply(shearOf(plate, lean)).multiply(turn.makeRotationZ(at.tipDeg * RAD));
        // Hover and pressed (kit/spec/MOTION.md 9.6): the runtime hands the touch on the object; its rise is in the pose already (the icon does not ride it: the kit gives the plate its swell, MOTION 2.5, and the icon its own hover, 4.4; the lead's ruling of Dec 8, 2026, 4:35 PM MT, item 4); the rim's brightening is drawn here.
        // The plate's forming, told anew for each plate (one dress may draw several): its own arrival, or whole.
        one.dress.arrival(...arrivalOf(plate));
        one.dress.rimTimes(rimOfTouch(plate));
        one.dress.draw(pass, model);
        one.dress.rimTimes(1);
        last = { plates: plates.length, trianglesEach: one.triangles, drawsEach: 1 };
      }
    },
    info: () => ({ family: part, ...last }),
    dispose: () => clothes.dispose(),
  };
}

/** A piece with no image in the sea (`IconPiece.imaged` false) in the mirror's pass: the draw and the door leave it out alike, so its mirror program is never linked. */
const unseen = (piece: IconPiece, pass: PartPass): boolean => piece.imaged === false && pass.name === 'mirror';
/** The share of a bolt's pulse a pass draws (settings: BOLT.pulse.image): whole on the icon, held in its image in the sea, so the pulse does not lift the ground under the row's day word. */
export const boltImage = (passName: string): number => (passName === 'mirror' ? BOLT.pulse.image : 1);

/** The door's pass holds a camera no dress reads: the door draws nothing. */
const DOOR_CAMERA = new Camera();

/**
 * THE DOOR BEHIND THE PRELOADER (kit/03-METHOD.md part 16; the lead's order of Dec 7, 2026, 8:21 and 8:32 AM MT: the door named `small-icons` answered done while four of its programs still linked in the first frame, for it had no
 * door at all), the one text of it for every drawer of the family (the lead's ruling of Dec 7, 2026, 11:03 PM MT: a kind's sun, a thermometer and the crystal were made and linked in the first frame that drew them).
 * The door walks a frame's bodies by the draw's own text (`walk`), so its dresses are the draw's by the one key, and where the draw would draw a dress (`put`) the door meets the dress's programs instead (the glass's own
 * door, `dress.warmBuffers(pass)`, one material a call, of the pass the walk stands in alone): it goes on until the renderer's count of programs has risen, and answers "more" then (ONE LINK A CALL: what stands long is a link; the world's word of 8:33 AM MT), or until
 * every dress has answered that none is left. In a draw `open` is false. The walk of a door skips nothing for a body that has not come yet (it will), draws nothing and writes no readout.
 */
function doorway(context: PartContext, onLink?: (dress: GlassDress) => void) {
  let door: { programs: number; more: boolean } | null = null;
  const programs = () => context.renderer.info?.programs?.length ?? 0;
  return {
    /** A door walks now, not a draw. */
    get open() { return door !== null; },
    /** The door has linked its one program of this call: the walk makes no more. */
    get more() { return door?.more === true; },
    /** The walk has made enough for one call (a rung of an icon, THE RUNGS AHEAD): the door says "more" and goes on in the next. */
    pause() { if (door) door.more = true; },
    put(dress: GlassDress, pass: PartPass, at: Matrix4, places?: Matrix4[], looks?: Parameters<GlassDress['draw']>[3]): boolean {
      if (!door) return dress.draw(pass, at, places, looks);
      // The dress meets the materials of THIS pass alone (the world's `warmBuffers(pass)`, Dec 7, 2026, 9:26 AM MT: a dress drawn in one pass met two programs no frame draws), two at the most (the glass's and its ring): no more calls
      // than that, so a dress that says "more" for ever (no uniforms published yet) holds the door open and not the page. The call that answers false has made the pass's last link, so the count is read after it too.
      for (let n = 0; n < 2 && !door.more; n += 1) { const left = dress.warmBuffers(pass.name); door.more = programs() > door.programs || (left && n === 1); if (programs() > door.programs) onLink?.(dress); if (!left) break; }
      return false;
    },
    // Nothing with no frame (no bodies to size) and nothing at 'fill' (all is made at 'empty', as the plates' door). The light is the frame's own by the world's one reckoning (`lightOf`), so a sun's dress is the first frame's.
    warm: (part: string, walk: (pass: PartPass) => void): NonNullable<PartDrawer['warmBuffers']> => (_renderer, _layout, frame, step) => {
      if (!frame || step === 'fill') return false;
      const objects = frame.objects.filter((object) => object.part === part), shared = { behind: null, mirror: null, light: lightOf(frame) };
      door = { programs: programs(), more: false };
      try { for (const name of GLASS_PASSES) if (!door.more) walk({ name, mirrored: name === 'mirror', shared, frame, objects, camera: DOOR_CAMERA }); return door.more; } finally { door = null; }
    },
  };
}

export function createIconsDrawer(context: PartContext, part = 'small-icons'): PartDrawer {
  const clothes = wardrobe(context);
  // The door's other wears (see the walk): the pieces cut for them and the first dress met of each shape, for one door.
  const wears = new Map<string, IconPiece[]>(), shapes = new Map<string, string>();
  const model = new Matrix4(), turn = new Matrix4(), lanePlaces = Array.from({ length: Math.max(DROPS.lanes.length, ...Object.values(RAINS).map((row) => row.lanes.length)) }, () => new Matrix4()), partPlaces = [new Matrix4(), new Matrix4()], barPlaces = Array.from({ length: Math.max(FOG.bars.length, HAZE.bars.length) }, () => new Matrix4()), beadPlaces = FREEZE.icicles.map(() => new Matrix4()), flakePlaces = BLIZZARD.flakes.map(() => new Matrix4());
  const moons = new Map<string, NightMoon>(), seats = new Map<string, { key: string; cuts: Map<number, IconPiece[]>; ahead?: string; rest?: string }>();
  // THE RUNGS KEPT (the week row alone; see the walk): the pieces cut for each key a seat of the row has worn or will wear, and which of the door's rungs each pass has met.
  const keeps = part === 'small-icons', rungs = new Map<string, Map<number, IconPiece[]>>(), met = new Set<string>();
  let last: { id: string; code: string; scale: Scale | null; triangles: number; draws: number }[] = [];
  // The door behind the preloader (`doorway`): `way.open` in the door's walk, never in a draw.
  const way = doorway(context, part === 'small-icons' ? (dress) => clothes.hold(dress) : undefined), put = way.put;
  // A code the family has not built (I16, I20 to I36), over a plate or a pillar: the small things' own make of that code at the icon's place and span, as an hour of the ring is drawn (src/world/small/,
  // `createDomeWeatherDrawer`, the drawer of the icons inside the jars of Places), in place of the stand-in's clear bead (bead.ts). A FIRST FORM (Brandon's order of Dec 11, 2026: the missing parts first): the
  // right icon for the weather, at a small thing's detail and not yet a platform sculpture; it stands whole from `GUEST_FROM` of the icon's glass on (it does not form with its plate), and its programs are
  // made at its first draw, not behind the preloader. Made when the first such code is met, so a page with none pays nothing.
  let guest: PartDrawer | null = null;
  const guests: WorldObject[] = [];
  const walk = (pass: PartPass): void => {
      // The frame's suns are written by the week row's drawer alone: the pipeline hands a row of no group (the Moon screen's ball) the real places of every group, and a write there falls on the ring's and the bolt's lights.
      if (!way.open) { if (pass.name === GLASS_PASSES[0]) clothes.next(); if (part === 'small-icons') writeNear(pass); if (wears.size) { wears.clear(); shapes.clear(); } }
      const frame = pass.frame, loop = loopAt(frame.motionBars), readout: typeof last = [];
      // A pass the row's icons are not drawn in at this layout and level (`ROW_COST`): nothing of them, and the readout of the glass pass stands.
      if (part === 'small-icons' && rowCost(frame.format)?.iconPasses.includes(pass.name) === false) return;
      // The Moon screen's ball is not drawn in the glass's back pass (the lead's ruling of Dec 7, 2026, 6:39 PM MT): MEASURED, the screen is equal by hash with and without it on the three sizes (frame 240),
      // and the pass was a third of the ball's and its pearl's triangles in every frame.
      if (part !== 'small-icons' && pass.name === GLASS_PASSES[1]) return;
      const plates = frame.objects.filter((object) => object.part === 'platforms');
      for (const icon of pass.objects) {
        // A door that has linked its one program makes no more this call: the next icon's dresses are the next call's.
        if (way.more) return;
        if (!here(icon)) continue;
        const code = codeOf(icon);
        const make = makeOf(code);
        if (make === null) { readout.push({ id: icon.id, code, scale: null, triangles: 0, draws: 0 }); continue; }
        const { floats, carry, moving, grow, span, step, scale, x, y0, y, z } = standOf(icon, code, plates, frame, loop);
        // The Moon in a kind's place by night (settings: `kindMoonHere`): the stage says how far it is here (`values.show`); with none of it here nothing of it is drawn, and the door still makes its dresses.
        const moon = icon.part === MOON_BALL.screen.row ? kindMoonHere(frame.air.kind, icon.values.show) : 1;
        if (moon <= 0 && !way.open) { readout.push({ id: icon.id, code, scale, triangles: 0, draws: 0 }); continue; }
        // A carried icon (`standOf`): what is put is `grow` times as large about the icon's middle.
        const grown = (at: Matrix4): Matrix4 => (grow === 1 ? at : at.premultiply(turn.makeScale(grow, grow, grow).setPosition(x * (1 - grow), y * (1 - grow), z * (1 - grow))));
        if (make === 'unbuilt-code-bead' && part === 'small-icons') {
          // The small things' make of the code, drawn after the family's own icons of this pass (below); nothing of it in the door's walk.
          if (!way.open && glassHere(icon) >= GUEST_FROM) guests.push({ ...icon, box: [span * grow, span * grow, span * grow], at: { ...icon.at, position: [x, y, z], scale: [1, 1, 1] } });
          readout.push({ id: icon.id, code, scale, triangles: 0, draws: way.open || glassHere(icon) < GUEST_FROM ? 0 : 1 });
          continue;
        }
        if (make !== 'built') {
          // One body, one draw, kept by its scale and size: the stars (I07, built), or the stand-in (`unbuilt-code-bead`, bead.ts).
          const key = `${make}|${scale}|${size(span)}`;
          let made = moons.get(key);
          if (!made) { if (moons.size >= KEPT_STAND_INS) moons.clear(); made = make === 'moon' ? moonBody(span, scale) : make === 'stars' ? starsBody(span, scale) : beadBody(span, scale); moons.set(key, made); }
          const body = made, one = clothes.get(`stand-in|${key}`, () => body.mesh, body.dress);
          if (one.arrives) one.dress.arrival(...arrivalOf(icon)); else if (!way.open && glassHere(icon) <= 0) { readout.push({ id: icon.id, code, scale, triangles: one.triangles, draws: 0 }); continue; }
          // The moon's own light (crescent.ts), given anew for each draw at the share the hour's exposure leaves it.
          if (body.lights) one.dress.inner(body.lights(bySun(pass, moonShareTo(body.most))));
          model.makeTranslation(x, 0, z).multiply(turn.makeTranslation(body.at[0] + leanAcross(icon, body.at[2]), y + body.at[1], body.at[2]));
          readout.push({ id: icon.id, code, scale, triangles: one.triangles, draws: put(one.dress, pass, grown(model)) ? 1 : 0 });
          continue;
        }
        // The Moon screen's lit part is cut by the frame's level (`pearlFines`): the draw takes its level's pieces, the door those of every level of the layout, each dress by its own key (the mesh's count of points).
        // THE KEEP (the lead's ruling of Dec 7, 2026, 6:07 PM MT): `iconPieces` builds an icon's meshes anew on every call, and the walk asked it for every icon in every pass of every frame (the Moon
        // screen's crescent 16.5 ms a call, three calls a frame; a row's icon 0.1 to 0.4 ms), though a dress, once made, never reads its mesh again. An icon's seat keeps its pieces by the dress's own
        // key (code, scale, size), each cut of the layout's levels once: a new key lets the seat's old pieces go and its old dresses loose (`wardrobe`: disposed once no seat asks for them), so the list is one entry a seat.
        // THE ROW'S SUN (the lead's D450 (4) and D452, Dec 10, 2026, 11:05 and 11:38 PM MT): a sun over a plate of Now's row wears the row's shape: the lone sun its layout's (`SUN.rowAlone`), a sun behind a
        // cloud the row's spike (`SUN.rowBehind`) over the shape it had (`SUN.rowSmall`'s far end where it is small, else the icon's own). An icon over a pillar of This Week does not ride: the week's suns stay
        // as they were, ball, rays and size (the lab's K1, the same sun on both screens, was ruled OUT: it brought the week's rays nearer their picture and took the week's ball further from it).
        // THE SUN'S CARRY (the lead's queue of Dec 11, 2026, 4:04 PM MT: the week sun's dress cut in one frame, live 179 to 180 of Now to This Week, where the stage lets the sunk plate go): the row's sun was
        // the row's for as long as a plate of its name was staged, however far off it stood. Now it `rides` only while it is nearer its plate than one plate width (`carry` under 1), and on that way the
        // week's sun comes over it by the carry (`worn`, below): one plate width away the sun is the week's alone, key, shape and dress, so the frame that lets the plate go changes nothing.
        const rides = floats !== null && carry < 1, weekKey = `${code}|${scale}|${size(span)}`;
        const fines = isNaN(moonLit(code)) ? [0] : pearlFines(frame.format), rowSun = !rides ? undefined : code === 'I01' ? SUN.rowAlone[frame.format.layout] : LONE_GUESTS.includes(code) ? ROW_GUEST[frame.format.layout] : scale === 'small' ? ROW_BEHIND.small : ROW_BEHIND.medium, key = `${weekKey}${rides ? '|row' : ''}`;
        let seat = seats.get(icon.id);
        // THE RUNGS KEPT (SMALL ICONS' count of Dec 12, 2026, 1:08 AM MT; FRAME's D559): a seat of the week row that took a new key (each step of the ladder on the way to This Week and back, and each
        // rest) let its old dresses loose and cut its pieces anew, so every step of every such move made the row's seven icons again and let seven go. Now a seat of the row lets nothing loose on its
        // way: its pieces are kept by their key (`rungs`) and its dresses stay in the wardrobe (`stays`), so the way back and every later move find them. They are let go when the row itself changes:
        // a seat AT REST that takes another key than its last rest's (another place, kind or size of window) releases all, and what the row still wears stays again from its next asking.
        if (seat?.key !== key) {
          if (seat && !keeps) { clothes.loose(seat.key); clothes.loose(seat.key.replace(/\|row$/, '')); if (seat.ahead) clothes.loose(seat.ahead); }
          if (keeps && !moving && seat?.rest !== undefined && seat.rest !== key) { clothes.release(); rungs.clear(); met.clear(); }
          seats.set(icon.id, (seat = { key, cuts: keeps ? rungs.get(key) ?? rungs.set(key, new Map()).get(key)! : new Map(), rest: moving ? seat?.rest : key }));
        }
        const cuts = seat.cuts, pieces = (way.open ? fines : fines.slice(0, 1)).flatMap((fine) => cuts.get(fine) ?? cuts.set(fine, withBeads(code, span, scale, iconPieces(code as PlateCode, span, scale, 'one', undefined, fine || undefined, rowSun))).get(fine)!);
        // THE DOOR'S OTHER WEARS (the lead's order of Dec 10, 2026, 3:18 AM MT; fault: programs of the row's icons linked inside the move Now to This Week). A move asks of a row's icon wears its rest
        // does not: the other word of size, and for a fire the other dress (`rowSunDress`, on a plate). Each is met here, behind the preloader, where it can be a program the rest has not: a piece with
        // no fire in the other word alone (it wears one dress a word), a fire in its three other wears; and of dresses of one piece and one shape (the options' names and words and which numbers are 0;
        // the numbers themselves are uniforms) the first alone. The dress whose meeting links a program is held by the wardrobe (`hold`); the others are let go.
        if (way.open && part === 'small-icons') {
          const burns = pieces.some((piece) => piece.fire === true);
          for (const s of ['small', 'medium'] as const) for (const row of [true, false]) {
            const plain = s !== scale && row === rides;
            // The week's wear of a resting sun at its own word of size is met below, at the size the move asks it at (THE WEEK'S SUN AHEAD), and not here at the rest's.
            if ((s === scale && row === rides) || (!burns && !plain) || (s === scale && !row && rides && carry === 0)) continue;
            const sun2 = !row ? undefined : code === 'I01' ? SUN.rowAlone[frame.format.layout] : LONE_GUESTS.includes(code) ? ROW_GUEST[frame.format.layout] : s === 'small' ? SUN.rowSmall : undefined, key2 = `${code}|${s}|${size(span)}${row ? '|row' : ''}`;
            const cut = wears.get(key2) ?? wears.set(key2, fines.flatMap((fine) => iconPieces(code as PlateCode, span, s, 'one', undefined, fine || undefined, sun2))).get(key2)!;
            for (const piece of cut) {
              if ((piece.fire !== true && !plain) || unseen(piece, pass)) continue;
              const led = piece.fire === true && pass.name === 'mirror', worn = carried(piece, row && piece.fire ? rowSunDress(dressOf(piece, s, 1, led)) : dressOf(piece, s, 1, led)), keyed = `${key2}|${piece.name}|${piece.mesh.positions.length}${led ? '|mirror' : ''}`;
              const shape = `${piece.name}|${led}|${piece.mesh.piece ? 1 : 0}|${JSON.stringify(worn, (_, v) => (typeof v === 'number' ? (v === 0 ? 0 : 1) : v))}`, first = shapes.get(shape);
              if (first !== undefined && first !== keyed) continue;
              shapes.set(shape, keyed);
              put(clothes.get(keyed, () => piece.mesh, worn).dress, pass, model);
              if (way.more) return;
            }
          }
        }
        const fire = bySun(pass, fireShare);
        // The glass's own line by night (settings: NIGHT_RIM), for a body with no light of its own; exactly 1 from the horizon up.
        const nightLine = 1 + (NIGHT_RIM[scale] - 1) * bySun(pass, nightShare);
        const places: Readonly<Record<string, readonly [number, number, number]>> = PLACES[code as PlateCode] ?? MOON_BALL.screen.places; // no code of its own: the Moon screen's ball, at its box's middle
        let triangles = 0, draws = 0;
        const cloud = pieces.find((piece) => piece.name === 'cloud')?.mesh as (FamilyMesh & { heightM: number }) | undefined;
        // What is drawn: each piece whole, in the row's wear where the icon rides. A riding sun off its plate (`carry` over 0) is drawn twice: the row's, whole until `CARRY.rowWhole` of the way and gone at its
        // end, and over it the week's (cut once a seat, kept at `WEEK_CUT`; its dress is the week's own, by the week's key), as far here as the carry. Both are whole glass bodies; only how far each is here moves.
        const over = rides && carry > 0 ? (cuts.get(WEEK_CUT) ?? cuts.set(WEEK_CUT, iconPieces(code as PlateCode, span, scale, 'one').filter((piece) => piece.fire === true)).get(WEEK_CUT)!) : [];
        // THE WEEK'S SUN AHEAD (FRAME's count of buffers made inside a move, D559): the week's sun is first drawn in the first frame the icon leaves its plate, at the ladder's first step (`step`). So a sun that
        // rests over its plate has it made already: met at the door, behind the preloader, and asked for in every frame of the rest (asked, not drawn), so the wardrobe keeps it. MEASURED, Desktop, Now to
        // This Week, the move's first 52 frames at every fourth: 163 buffers and 103 vertex arrays made late without this, 127 and 90 before the sun's carry.
        if (rides && carry === 0 && pieces.some((piece) => piece.fire === true)) {
          const led = pass.name === 'mirror';
          seat.ahead = `${code}|${scale}|${size(step)}`;
          for (const piece of cuts.get(WEEK_AHEAD) ?? cuts.set(WEEK_AHEAD, iconPieces(code as PlateCode, step, scale, 'one').filter((piece) => piece.fire === true)).get(WEEK_AHEAD)!) {
            const ahead = clothes.get(`${seat.ahead}|${piece.name}|${piece.mesh.positions.length}${led ? '|mirror' : ''}`, () => piece.mesh, carried(piece, dressOf(piece, scale, 1, led)), keeps);
            if (way.open) { put(ahead.dress, pass, model); if (way.more) return; }
          }
        }
        // THE RUNGS AHEAD (`rungsAhead`): at the door a resting icon of Now's row is cut and dressed at every step its way to This Week will ask for, and at the week's rest, so the first move makes
        // none of them either. The pieces go where the walk will look for them (`rungs`, by the seat's key), the dresses stay. One rung of one icon a call: a call that made a dress ends there
        // (`pause`) and the door goes on in the next. Only the frame's own cut of the Moon's levels (the first of `fines`): another level's is made on the way.
        if (way.open && keeps && floats && rides && carry === 0) {
          for (const rung of rungsAhead(icon, code, floats.widthM, frame)) {
            const head = `${code}|${rung.scale}|${size(rung.span)}`, before = clothes.makes, fine = fines[0]!;
            const cutOf = (at: string, shape?: SunShape) => { const cut = rungs.get(at) ?? rungs.set(at, new Map()).get(at)!; return cut.get(fine) ?? cut.set(fine, iconPieces(code as PlateCode, rung.span, rung.scale, 'one', undefined, fine || undefined, shape)).get(fine)!; };
            const plain = cutOf(head), wears: [IconPiece, string, boolean][] = plain.map((piece) => [piece, head, false]);
            if (rung.row && plain.some((piece) => piece.fire === true)) {
              const rowPieces = cutOf(`${head}|row`, code === 'I01' ? SUN.rowAlone[frame.format.layout] : LONE_GUESTS.includes(code) ? ROW_GUEST[frame.format.layout] : rung.scale === 'small' ? ROW_BEHIND.small : ROW_BEHIND.medium), rowCut = rungs.get(`${head}|row`)!;
              if (!rowCut.has(WEEK_CUT)) rowCut.set(WEEK_CUT, plain.filter((piece) => piece.fire === true));
              for (const piece of rowPieces) if (piece.fire === true) wears.push([piece, `${head}|row`, true]);
            }
            for (const [piece, at, row] of wears) {
              if (unseen(piece, pass)) continue;
              const led = piece.fire === true && pass.name === 'mirror', tag = `${at}|${piece.name}|${piece.mesh.positions.length}${led ? '|mirror' : ''}`;
              const one = clothes.get(tag, () => piece.mesh, carried(piece, row ? rowSunDress(dressOf(piece, rung.scale, 1, led)) : dressOf(piece, rung.scale, 1, led)), true);
              if (met.has(`${tag}|${pass.name}`)) continue;
              put(one.dress, pass, model);
              if (way.more) return;
              met.add(`${tag}|${pass.name}`);
            }
            if (clothes.makes > before) { way.pause(); return; }
          }
        }
        // The week's is drawn a little nearer the eye (`CARRY.overNearer` of the span, its outline where it was): at the row's own depth its rays stood behind the row's and were not drawn at all
        // (SEEN, Desktop, live 46 of Now to This Week: the row's spikes at 0.08 and no ray of the week's, which then stood whole at 47).
        const worn = pieces.flatMap((piece): [IconPiece, boolean, number, number][] => (piece.fire === true && over.length ? [[piece, true, Math.min(1, (1 - carry) / (1 - CARRY.rowWhole)), piece.nearerM ?? 0], ...over.filter((to) => to.name === piece.name).map((to): [IconPiece, boolean, number, number] => [to, false, carry, (to.nearerM ?? 0) + CARRY.overNearer * span])] : [[piece, rides, 1, piece.nearerM ?? 0]]));
        for (const [piece, row, share, nearerM] of worn) {
          // A piece that has no image in the sea (`imaged`: a plate's ball moon's clear ball) is not drawn, dressed or met in the mirror's pass.
          if (unseen(piece, pass)) continue;
          // The sun's piece wears its second dress in the mirror pass alone (`SUN_MIRROR`; the lead's ruling of Dec 6, 2026, 1:59 PM MT).
          const led = piece.fire === true && pass.name === 'mirror';
          // A sun's fire is dressed whole and its level told for each draw (the glass's `fireLight`): the level is no part of the key, so a step of it makes no dress (the lead's ruling of Dec 7, 2026, 10:18 PM MT).
          // Only a fire wears another shape and dress on the row (`rowSun`, `rowSunDress`): every other piece is keyed as the week's, so the frame the sun becomes the week's alone makes no dress.
          const one = clothes.get(`${row && piece.fire ? key : weekKey}|${piece.name}|${piece.mesh.positions.length}${led ? '|mirror' : ''}`, () => piece.mesh, carried(piece, row && piece.fire ? rowSunDress(dressOf(piece, scale, 1, led)) : dressOf(piece, scale, 1, led)), keeps);
          // The fire comes with the glass (the lead's yes of Dec 8, 2026, 7:52 PM MT, (3)): the level told is times how far the icon's glass is here, as `sunLights` gives a forming sun's light. Told whole, the
          // fire stood at its full light from the arrival's first frame while the ball was still vapour (MEASURED in the lab, Desktop, FRI's core against glass 0: 81 levels at glass 0.083; with this 14).
          if (piece.fire) one.dress.fireLight(fire * glassHere(icon));
          // Told anew for each draw (one dress may draw several): a sun, a moon and a bolt keep their own line.
          one.dress.rimTimes(piece.fire || piece.inner || piece.pulse ? 1 : nightLine);
          triangles += one.triangles;
          // The piece's forming, told anew for each icon (one dress may draw several); a dress that names no `arrival` (a shell) waits for the glass.
          // A piece that is less than whole (`opacity`: I09's clear cloud) is told so with its forming: the glass's own third number, times the piece's.
          if (one.arrives) { const [glass, vapour, opacity] = arrivalOf(icon); one.dress.arrival(glass, vapour, opacity * (piece.opacity ?? 1) * share * moon); } else if (!way.open && glassHere(icon) <= 0) continue;
          if (piece.place === 'drop') {
            // All the drops of the icon are one mesh and one draw: a place for each lane in the icon's own space (the glass's `draw(pass, model, places)`); a lane whose drop is not out is hidden by a scale of 0.
            if (!cloud) continue;
            let out = 0;
            const rain = RAINS[code], lanes = rain?.lanes ?? DROPS.lanes, bursts = BURSTS.codes.includes(code) && !frame.reducedMotion;
            // One lane's drop put in its place (the lane's number, the lane whose drop it is, where across the span it falls, how far it has come).
            const lay = (n: number, lane: (typeof lanes)[number], across: number, state: { fall: number; size: number }) => {
              const dx = across * span, cloudFoot = y + (places.cloud[1] + (rain?.bead ? DROPS.beadInto : DROPS.intoCloudShare)) * span - cloud.heightM / 2;
              // A carried icon's drops end ever nearer where a pillar's icon's do as it leaves its plate; the end is told in the icon's own size (the put grows it).
              const off = y0 - span * grow, onPlate = floats ? floats.topY + dx * grow * Math.tan(floats.tipDeg * RAD) : off, top = y + (onPlate + (off - onPlate) * carry - y) / grow;
              // A bead is as tall as it is wide; a leaning drop (`leanDeg`) is turned about its own middle.
              lanePlaces[n].makeTranslation(dx, dropMiddleY(state, cloudFoot, top, span * (rain?.flake ?? (rain?.bead ? 2 * rain.bead : DROPS.heightShare * lane.reach))), 0).multiply(turn.makeRotationZ((rain?.leanDeg ?? 0) * -RAD)).multiply(turn.makeScale(state.size, state.size, state.size));
            };
            lanes.forEach((lane, n) => {
              const state = dropAt(n, loop, lanes);
              // A showers icon between its bursts: one lane rains (settings: BURSTS).
              if (state.size <= 0 || (bursts && !laneRains(n, frame.motionBars, lanes))) { lanePlaces[n].makeScale(0, 0, 0); return; }
              lay(n, lane, lane.x, state);
              out += 1;
            });
            if (out > 0 || way.open) { model.makeTranslation(x, 0, z); if (put(one.dress, pass, grown(model), lanePlaces)) draws += 1; }
            // THE FILM'S DRIP ON THIS WEEK (settings: DRIP_CUE): under the cue a rainy day's icon lets one drop more go at the cue's start and the second two beats on, beside its own drops, which go on.
            // Each is the first lane's drop drawn once more, every other lane hidden: no mesh and no program is made for it. Never in a door's walk (the door has met the dress above).
            const cueBars = way.open || !DRIP_CUE.codes.includes(code) ? null : cuedDripStart(frame.events);
            if (cueBars !== null) for (let drop = 0; drop < DRIP_CUE.drops; drop += 1) {
              const state = cuedDrop((frame.motionBars - cueBars) * MOTION.beatsPerBar - drop * DRIP_CUE.everyBeats);
              if (!state || state.size <= 0) continue;
              lanes.forEach((_, n) => lanePlaces[n].makeScale(0, 0, 0));
              lay(0, lanes[0], cuedDropX(lanes, drop), state);
              model.makeTranslation(x, 0, z);
              if (put(one.dress, pass, grown(model), lanePlaces)) draws += 1;
            }
            continue;
          }
          if (piece.parts) {
            // A mesh of pieces under one dress (I19's crescent and bolt): the model is the icon's middle, each piece stands at its own place in the icon's space, and each is told its look; one draw.
            // The piece's own light is the first part's: its lights go where that part stands.
            const stood = piece.parts.map((part, n) => { const at = places[part.place]; return partPlaces[n].makeTranslation(at[0] * span + leanAcross(icon, at[2] * span), at[1] * span, at[2] * span); });
            if (piece.inner) {
              const e = stood[0].elements, list = piece.inner.lights(bySun(pass, moonShareTo(piece.inner.most)), { at: moonGleam(loop), share: frame.reducedMotion ? MOON.gleam.reducedShare : 1 }).map((light) => ({ ...light, at: [light.at[0] + e[12], light.at[1] + e[13], light.at[2] + e[14]] as [number, number, number] }));
              // The bolt's own light, where the second part stands, while the dress has room for it (the glass's most).
              if (piece.pulse && stood[1]) { const b = stood[1].elements, now = boltLight(loop, scale !== 'medium', frame.reducedMotion); for (const light of piece.pulse.lights(now.at, now.level, bySun(pass, moonShareTo(piece.pulse.most)) * boltImage(pass.name))) if (list.length < GLASS.innerMost) list.push({ ...light, at: [light.at[0] + b[12], light.at[1] + b[13], light.at[2] + b[14]] }); }
              one.dress.inner(list);
            }
            model.makeTranslation(x, y, z);
            if (put(one.dress, pass, grown(model), stood, piece.parts.map((part) => part.look))) draws += 1;
            continue;
          }
          const p = places[piece.place];
          // A bolt's own light (BOLT.pulse), given anew for each draw: where it stands on the bolt at this share of the loop, at the share the hour's exposure leaves it.
          // I29's climbing light (SMOKE.climb), given anew for each draw, at the share the hour's exposure leaves it (as the bolt's).
          if (piece.climb) one.dress.inner(piece.climb.lights(loop, frame.reducedMotion, bySun(pass, moonShareTo(piece.climb.most)) * (piece.place === 'cloud' ? boltImage(pass.name) * (stormDay() + (1 - stormDay()) * bySun(pass, nightShare)) : 1), frame.air.windMph)); // the storm cloud's light (STORM_GLOW): the bolt's share in the image in the sea (D1388), and by day its `day` share alone
          if (piece.pulse && !piece.inner) { const now = boltLight(loop, scale !== 'medium', frame.reducedMotion); one.dress.inner(piece.pulse.lights(now.at, now.level, bySun(pass, moonShareTo(piece.pulse.most)) * boltImage(pass.name))); }
          // The piece's own light (a moon's), given anew for each draw at the share the hour's exposure leaves it.
          if (piece.inner) one.dress.inner(piece.inner.lights(bySun(pass, moonShareTo(piece.inner.most)), { at: moonGleam(loop), share: frame.reducedMotion ? MOON.gleam.reducedShare : 1 }));
          const slide = scale !== 'medium' ? 0 : piece.place === 'back' ? CLOUD.backSlide * cloudSlide(loop) : (code === 'I03' || code === 'I09' || code === 'I02' || code === 'I08') && piece.name === 'cloud' ? cloudSlide(loop) : 0;
          model.makeTranslation(x, 0, z).multiply(turn.makeTranslation((p[0] + slide) * span + leanAcross(icon, p[2] * span), y + p[1] * span, p[2] * span));
          if (piece.place === 'sun') model.multiply(turn.makeRotationZ(raysTurn(loop)));
          // THE GUESTS' RIGID MOVES (settings: GUEST_MOVES): I32's large flake and the spiral of I34 and I35 turn about their own middles, facing the eye.
          if (piece.place === 'flakes' && code === 'I32') model.multiply(turn.makeRotationZ(flakeTurn(loop, frame.reducedMotion)));
          if (piece.place === 'spiral') model.multiply(turn.makeRotationZ(spiralTurn(loop, frame.reducedMotion)));
          // I33's funnel (settings: GUEST_MOVES.funnel): leaned about its mouth, its point to the left, and turned about its own line; the mesh stands upright.
          if (piece.place === 'funnel') { const top = TORNADO.top * span; model.multiply(turn.makeTranslation(0, top, 0)).multiply(turn.makeRotationZ(funnelLean(loop, frame.reducedMotion))).multiply(turn.makeRotationY(funnelTurn(loop, frame.reducedMotion))).multiply(turn.makeTranslation(0, -top, 0)); }
          // The liquid of I31 and I32 (settings: THERMO_TREMBLE): its top trembles, the body drawn taller or shorter about its own foot; still at the small size and under reduced motion.
          if (piece.name === 'liquid') { const L = iconThermoLiquid(span, scale, THERMO[code === 'I31' ? 'hot' : 'cold'].level), tall = liquidStretch(L.foot, L.top, L.tube, thermoTremble(loop, THERMO_TREMBLE.icon, scale !== 'medium' || frame.reducedMotion)); if (tall !== 1) model.multiply(turn.makeTranslation(0, L.foot * (1 - tall), 0)).multiply(turn.makeScale(1, tall, 1)); }
          // A ball moon's pearl looks at the eye from wherever its plate stands in the row, so the half is a half on every plate.
          if (piece.name === 'moon-pearl') model.multiply(turn.makeRotationY(towardEye(frame.camera.position, x, z)));
          // A piece drawn nearer the eye (`nearerM`): the whole of it drawn in toward the eye by one share, so its outline on the screen is where it was.
          if (nearerM) { const [ex, ey, ez] = frame.camera.position, s = 1 - nearerM / Math.hypot(ex - x, ey - y, ez - z); model.premultiply(turn.makeScale(s, s, s).setPosition(ex * (1 - s), ey * (1 - s), ez * (1 - s))); }
          // THE MOON SCREEN'S BALL AND ITS IMAGE IN THE WATER (`MOON_BALL.screen.imageNear`): in the mirror's pass alone the ball is drawn lower by that share of its foot's height over the resting water, so its
          // image begins that much nearer under its foot. The ball itself stands where the stage seats it.
          if (pass.mirrored && icon.part === MOON_BALL.screen.row) model.premultiply(turn.makeTranslation(0, -MOON_BALL.screen.imageNear * Math.max(0, y - span / 2), 0));
          if (piece.name === 'beads') {
            // I24's beads (settings: FREEZE.bead): a place for each icicle's bead in the icicles' own space, on the icicle's near face; an icicle with no bead out is hidden by a scale of 0. One draw.
            const F = FREEZE, B = F.bead, small = scale !== 'medium';
            F.icicles.forEach(([ix, long, root], n) => {
              const state = iconIcicleBead(n, F.icicles.length, loop, small, frame.reducedMotion);
              if (!state || state.size <= 0) { beadPlaces[n].makeScale(0, 0, 0); return; }
              const near = span * root * heft(scale) * Math.max(F.tipShare, Math.pow(1 - state.down, F.taper));
              beadPlaces[n].makeTranslation(ix * span, (F.top - long * state.down - B.fall * state.fall) * span, near).multiply(turn.makeScale(state.size, state.size, state.size));
            });
            if (put(one.dress, pass, grown(model), beadPlaces)) draws += 1;
            continue;
          }
          // The bars of I27 and I28 slide, each opposite to its neighbour: a shift for each bar of the one mesh (`barsMesh` names them), one draw as before.
          const slid = piece.place === 'bars' && piece.mesh.piece ? barPlaces : undefined;
          if (slid) for (let n = 0; n < slid.length; n += 1) slid[n].makeTranslation(barSlide(n, loop, frame.reducedMotion) * span, 0, 0);
          // I21's flakes ride their ribbons (settings: BLIZZARD.ride): a place for each flake of the one mesh (`blizzardFlakesMesh` names them, each where the picture has it), one draw as before.
          const ridden = code === 'I21' && piece.place === 'flakes' && piece.mesh.piece ? flakePlaces : undefined;
          if (ridden) BLIZZARD.flakes.forEach(([px, py], n) => {
            const at = flakeRide(n, loop, scale !== 'medium', frame.reducedMotion);
            if (at.size <= 0) { ridden[n].makeScale(0, 0, 0); return; }
            ridden[n].makeTranslation(at.x * span, at.y * span, 0).multiply(turn.makeRotationZ(at.turn)).multiply(turn.makeScale(at.size, at.size, at.size)).multiply(turn.makeTranslation(-px * span, -py * span, 0));
          });
          if (put(one.dress, pass, grown(model), slid ?? ridden)) draws += 1;
        }
        readout.push({ id: icon.id, code, scale, triangles, draws });
      }
      if (guests.length > 0) { guest ??= createDomeWeatherDrawer(context, part); guest.draw({ ...pass, objects: guests.splice(0) }); }
      if (pass.name === 'glass' && !way.open) last = readout;
  };
  return {
    passes: GLASS_PASSES,
    warmBuffers: way.warm(part, walk),
    draw: walk,
    info: () => ({ family: part, icons: last }),
    dispose: () => { moons.clear(); seats.clear(); clothes.dispose(); guest?.dispose(); },
  };
}

/** The dress of a kind's sun at the sculpture's size: the icon's own dress (`dressOf`) with the kind's settings laid over it (`KIND_SUNS`). `mirror`: the dress of the mirror pass (`SUN_MIRROR`). */
export function kindSunDress(kind: keyof typeof KIND_SUNS, widthM: number, fire = 1, mirror = false): { piece: IconPiece; dress: GlassDressOptions } {
  const K: KindSun = KIND_SUNS[kind], tint = typeof K.tint === 'number' ? [K.tint, K.tint, K.tint] : K.tint;
  const piece: IconPiece = { name: 'sun', place: 'sun', body: 'solid', tint: 'amber', mesh: sunMesh(widthM, 'medium', K.fine, { rays: SUN.kindRays, rayBelly: 0, ...K.shape }), draws: 1, lane: 0, acrossM: 2 * widthM * (K.shape.ballShare ?? SUN.ballShare), reachM: SUN.rayReachM * K.reachTimes, blur: K.look.blur, rim: K.look.rim, rimThin: K.look.rayRimThin ?? SUN.rayRimThin, fire: true };
  const dress = dressOf(piece, 'medium', fire, mirror), own: NonNullable<KindSun['fire']> & { raySide?: number; ballRimThin?: number } = { coreAt: SUN.coreAt, arms: SUN.arms, swirl: undefined, ...(K.fire ?? {}) };
  // The icon's names a kind sets its own: which edge of a ray takes the bright line, how thin the ball's own line is, and the seed bubbles' size, fill and rim.
  if (K.look.raySide !== undefined) own.raySide = K.look.raySide;
  if (K.look.ballRimThin !== undefined) own.ballRimThin = K.look.ballRimThin;
  if (K.look.bubbles && dress.bubbles) { const b = K.look.bubbles; dress.bubbles = { ...dress.bubbles, at: dress.bubbles.at.map((p) => [p[0], p[1], p[2], p[3] * b.size] as const), fill: b.fill, rim: b.rim }; }
  // The kind's own reach of the light is led down in the mirror's pass as the icon's is.
  if (mirror && own.reach !== undefined) own.reach *= SUN_MIRROR.glowReach;
  // The bright lines of the rim and the rays in the kind's own colour (the glass's `rimTint`): the picture's glass is warm where light()'s lines are white.
  if (K.look.rimTint) dress.rimTint = K.look.rimTint;
  // The sun of light() mirrored down a ray's ridge and on the ball's face, the kind's own amount (the glass's `glint`): a ray with a bright ridge reads as a body of glass, not as an outline.
  if (K.look.glint) dress.glint = K.look.glint;
  dress.absorbPerM = SUN.amberAcross.map((across, c) => (across * tint[c]) / (piece.acrossM! * K.bodyShare)) as [number, number, number];
  dress.fire = { ...dress.fire!, rgb: dress.fire!.rgb.map((v) => v * K.glow) as [number, number, number], bodyShare: K.bodyShare, skinTimes: K.look.skinTimes, ballRim: K.look.ballRim, root: mirror ? 0 : K.look.rayLight, ...own };
  return { piece, dress };
}

/**
 * A kind's sun at the sculpture's size (the lead's D300): the family's one built sun, drawn where the stage puts the kind's sculpture and as wide as its box (`KIND_SUNS`).
 * `draws`: the kind's first row draws the one body; its other rows are in that draw and draw nothing of their own (a ball with fire in it and a ring of rays is one body of glass, one draw).
 */
export function createKindSunDrawer(kind: keyof typeof KIND_SUNS, draws: boolean, own?: { readonly row: string; readonly widthShare: number; readonly at: readonly [number, number, number]; readonly waterCut?: { readonly levelM: number; readonly softPx: number } }): PartFactory {
  return (context) => {
    if (!draws) return { passes: [], draw() {}, info: () => ({ family: 'kind-sun', kind, inTheDrawOf: KIND_SUNS[kind].rows[0] }), dispose() {} };
    const clothes = wardrobe(context), way = doorway(context), model = new Matrix4(), turn = new Matrix4();
    // `own`: the kind's sun on a row of another page (the Sun page's sun on its arch, `ARCH_SUN`): the kind's body and look, the row's own name, width and place.
    const K: KindSun = own ? { ...KIND_SUNS[kind], rows: [own.row], widthShare: own.widthShare, at: own.at } : KIND_SUNS[kind];
    const K_FLARE = KIND_FLARE.kinds[kind];
    const K_BREATH = KIND_BREATH[kind];
    let last = { triangles: 0, draws: 0, widthM: 0 };
    const walk = (pass: PartPass): void => {
        if (!way.open && pass.name === GLASS_PASSES[0]) clothes.next();
        const fire = bySun(pass, fireShare), loop = loopAt(pass.frame.motionBars), led = pass.name === 'mirror';
        // A kind's sun by night (settings: KIND_SUN_NIGHT): where its sun leaves (showers) the body's opacity goes with the true sun's height, and nothing is drawn with it gone; where the sun is the
        // sculpture (haze, smoke) the body stands and its fire goes out with the true sun (`lit`), but for the share a coal keeps (`kindSunFire`: Smoke's ember). The door makes the dress at any hour.
        const day = way.open || own ? 1 : bySun(pass, (deg) => kindSunBody(kind, deg)), lit = way.open || own || KIND_SUN_NIGHT.gone.includes(kind) ? 1 : bySun(pass, (deg) => kindSunFire(kind, deg));
        if (day <= 0) { if (pass.name === 'glass') last = { ...last, draws: 0 }; return; }
        for (const object of pass.objects) {
          if (!here(object)) continue;
          const box = object.box[0] * object.at.scale[0], widthM = box * K.widthShare;
          // The stage's line (Dec 12, 2026): a row that names `waterCut` (the Sun page's sun, `ARCH_SUN`) wears the kind's dress cut at the water; every other row's dress is as before.
          const one = clothes.get(`${kind}|${size(widthM)}${led ? '|mirror' : ''}`, () => { const made = kindSunDress(kind, widthM, 1, led); return own?.waterCut ? { ...made, dress: { ...made.dress, waterCut: { ...own.waterCut } } } : made; });
          // Sunny's core breathes (MOTION 3.1, Ambient): the fire's level 4% either way, one cycle a loop, no dress made by it; none under reduced motion. Hot's glare the same way, 6% (MOTION 3.17; settings: KIND_BREATH).
          // Smoke's core by its events (MOTION 3.14): brighter in a `flare`, a dull coal in a `gust` (`coreLevel`, src/world/smoke).
          // A kind sun's `flare` (settings: KIND_FLARE): the fire's level up and down again by the event, so the core and the rays' light brighten and fade; no dress made by it.
          const flare = kindFlare(kind, pass.frame.events, pass.frame.reducedMotion);
          one.dress.fireLight((K_BREATH && !pass.frame.reducedMotion ? fire * coreBreath(loop, K_BREATH) : kind === 'smoke' ? fire * coreLevel(pass.frame.events) : fire) * (1 + (K_FLARE?.more ?? 0) * flare) * lit);
          // The rays' bright lines with it (the glass's `rimTimes`: the lit lines' amount): all the rays are lit at the flare's height.
          one.dress.rimTimes(1 + (K_FLARE?.rays ?? 0) * flare);
          if (one.arrives) { const [glass, vapour, opacity] = arrivalOf(object); one.dress.arrival(glass, vapour, opacity * day); } else if (!way.open && glassHere(object) <= 0) continue;
          const [x, y, z] = object.at.position;
          // The ring of rays turns as one rigid piece about the ball's middle, one ray spacing a loop (kit/spec/MOTION.md 3.1); the ball is round, so the one body turns.
          model.makeTranslation(x + K.at[0] * box, y + K.at[1] * box, z + K.at[2] * box).multiply(turn.makeRotationZ(raysTurn(loop, SUN.kindRays)));
          const drawn = way.put(one.dress, pass, model) ? 1 : 0;
          if (pass.name === 'glass' && !way.open) last = { triangles: one.triangles, draws: drawn, widthM };
        }
    };
    return {
      passes: GLASS_PASSES,
      warmBuffers: way.warm(K.rows[0], walk),
      draw: walk,
      info: () => ({ family: 'kind-sun', kind, ...last }),
      dispose: () => clothes.dispose(),
    };
  };
}

/** How high the liquid stands, 0 the bulb's top to 1 the tube's top: the stage's own (`values.levelShare`), a half where it gives none. */
export const thermometerLevel = (object: WorldObject): number => (typeof object.values.levelShare === 'number' && Number.isFinite(object.values.levelShare) ? Math.min(1, Math.max(0, object.values.levelShare)) : 0.5);

/** A level as a kind's thermometer keeps its liquid: to the thousandth of the tube. */
export const heldLevel = (level: number): number => Math.round(level * 1000) / 1000;

/** A kind's thermometer's measures in its box, m, about the box's middle: the glass's and the liquid's radii and feet, the liquid's top at `level` (`levelY`), and the length of the tube the level is counted on (`tubeM`). */
export function thermometerSpan(widthM: number, heightM: number, level: number) {
  const T = THERMOMETER, bulb = widthM * T.bulbShare, tube = widthM * T.tubeShare, wall = tube * T.wallShare, foot = -heightM / 2, top = heightM / 2;
  const inBulb = bulb * T.bulbLiquidShare, column = (tube - wall) * T.columnShare, inFoot = foot + bulb - inBulb;
  // The liquid's top: from the bulb's top (level 0) to the tube's inner top (level 1).
  const low = inFoot + inBulb * (1 + Math.sin(Math.acos(Math.min(1, column / inBulb)))), high = top - wall, levelY = low + (high - low) * level;
  return { bulb, tube, wall, foot, top, inBulb, column, inFoot, levelY, tubeM: high - low };
}

/**
 * A kind's thermometer in a box `widthM` wide and `heightM` tall, its liquid at `level`: the glass and the liquid, each a piece with its dress (`THERMOMETER`, `KIND_THERMOMETERS`).
 * Both are the one shape (`bulbTubeMesh`) about the box's middle; the liquid is the glass drawn in by its wall, its column narrower, its top at the level.
 */
export function thermometerPieces(kind: keyof typeof KIND_THERMOMETERS, widthM: number, heightM: number, level: number): { glass: { piece: IconPiece; dress: GlassDressOptions }; liquid: { piece: IconPiece; dress: GlassDressOptions } } {
  const T = THERMOMETER, K: KindThermometer = KIND_THERMOMETERS[kind];
  const { bulb, tube, foot, top, inBulb, column, inFoot, levelY } = thermometerSpan(widthM, heightM, level);
  const glass: IconPiece = { name: 'thermometer', place: 'sun', body: 'solid', tint: null, mesh: bulbTubeMesh(foot, top, bulb, tube, T.steps, T.rings), draws: 1, lane: 0, reachM: T.glass.reachM, blur: K.blur, rim: K.glass?.rim ?? T.glass.rim, rimThin: K.glass?.rimThin ?? T.glass.rimThin, opacity: K.glass?.opacity ?? T.glass.opacity };
  // The liquid's white body: a mass in the bulb and masses up the column, lit by light(); its colour is what the liquid takes of it.
  const masses: [number, number, number, number][] = [[0, inFoot + inBulb, 0, inBulb]];
  for (let y = inFoot + 2 * inBulb; y < levelY; y += column) masses.push([0, y, 0, column * 2]);
  const liquid: IconPiece = { name: 'thermometer-liquid', place: 'sun', body: 'solid', tint: null, mesh: bulbTubeMesh(inFoot, levelY, inBulb, column, T.steps, T.rings), draws: 1, lane: 0, reachM: T.glass.reachM, blur: 1, rim: T.liquid.rim,
    milk: { masses, depthAcross: T.liquid.depthAcross, tileM: heightM, noise: 0, bright: T.liquid.bright, cover: T.liquid.cover, sun: T.liquid.sun, fill: T.liquid.fill } };
  // Frosted glass (a kind's own): a thin white body in the glass itself, a mass in the bulb and masses up the tube.
  if (K.frost) { const frost: [number, number, number, number][] = [[0, foot + bulb, 0, bulb]]; for (let y = foot + 2 * bulb; y < top; y += tube) frost.push([0, y, 0, tube * 2]); glass.milk = { masses: frost, depthAcross: T.liquid.depthAcross, tileM: widthM, noise: K.frost.noise, bright: K.frost.bright, cover: K.frost.cover, sun: T.liquid.sun, fill: T.liquid.fill }; }
  const glassDress = dressOf(glass, 'medium'), liquidDress = dressOf(liquid, 'medium');
  glassDress.glint = THERMOMETER.glass.glint;
  if (K.rimTint) glassDress.rimTint = K.rimTint;
  liquidDress.absorbPerM = K.across.map((across) => across / (2 * column)) as [number, number, number];
  return { glass: { piece: glass, dress: glassDress }, liquid: { piece: liquid, dress: liquidDress } };
}

/**
 * A kind's thermometer (the lead's D300, item 3): drawn where the stage puts it and as large as its box, the liquid at the stage's level. Two draws a pass: the liquid, then the glass round it.
 */
export function createThermometerDrawer(kind: keyof typeof KIND_THERMOMETERS): PartFactory {
  return (context) => {
    const clothes = wardrobe(context), way = doorway(context), model = new Matrix4(), stretch = new Matrix4();
    let last = { triangles: 0, draws: 0, level: 0 };
    const walk = (pass: PartPass): void => {
        if (!way.open && pass.name === GLASS_PASSES[0]) clothes.next();
        for (const object of pass.objects) {
          if (!here(object)) continue;
          const widthM = object.box[0] * object.at.scale[0], heightM = object.box[1] * object.at.scale[1];
          // The liquid's level, under the event `mercury.set` while it runs (MOTION 3.17 and 3.18; `mercuryLevel`): the liquid alone is made anew for a new level, the glass round it is kept.
          // The level is held to the thousandth its liquid is kept under (`heldLevel`), so the liquid is made from the level that names it: a frame is a function of its number, whatever was drawn
          // before it (the film's find of Dec 12, 2026, 10:31 AM MT: made from the level itself, two levels of one thousandth shared the liquid of whichever was drawn first).
          const level = heldLevel(mercuryLevel(thermometerLevel(object), pass.frame.events));
          const body = `${kind}|${size(widthM)}|${size(heightM)}`, key = `${body}|${Math.round(level * 1000)}`;
          const [x, y, z] = object.at.position;
          // The liquid's top trembles (settings: THERMO_TREMBLE; MOTION 3.17): the liquid's one body drawn taller or shorter about its own foot, no mesh made by it; still under reduced motion.
          const S = thermometerSpan(widthM, heightM, level), tall = liquidStretch(S.inFoot, S.levelY, S.tubeM, thermoTremble(loopAt(pass.frame.motionBars), THERMO_TREMBLE.kind, pass.frame.reducedMotion));
          let triangles = 0, drawn = 0;
          for (const part of ['liquid', 'glass'] as const) {
            // A door that has linked its one program makes no more this call.
            if (way.more) return;
            model.makeTranslation(x, y, z);
            if (part === 'liquid' && tall !== 1) model.multiply(stretch.makeTranslation(0, S.inFoot * (1 - tall), 0)).multiply(stretch.makeScale(1, tall, 1));
            const one = clothes.get(`${part === 'glass' ? body : key}|${part}`, () => thermometerPieces(kind, widthM, heightM, level)[part]);
            const [glass, vapour, opacity] = arrivalOf(object);
            if (one.arrives) one.dress.arrival(glass, vapour, opacity * (part === 'glass' ? KIND_THERMOMETERS[kind].glass?.opacity ?? THERMOMETER.glass.opacity : 1)); else if (!way.open && glassHere(object) <= 0) continue;
            triangles += one.triangles; drawn += way.put(one.dress, pass, model) ? 1 : 0;
          }
          if (pass.name === 'glass' && !way.open) last = { triangles, draws: drawn, level };
        }
    };
    return {
      passes: GLASS_PASSES,
      warmBuffers: way.warm(KIND_THERMOMETERS[kind].row, walk),
      draw: walk,
      info: () => ({ family: 'kind-thermometer', kind, ...last }),
      dispose: () => clothes.dispose(),
    };
  };
}

/** `cold`'s crystal for a box `heightM` tall: the one body (`crystalMesh`) and its dress, clear glass with nothing in it and no light of its own (`CRYSTAL.glass`). */
export function crystalDress(heightM: number): { piece: IconPiece; dress: GlassDressOptions } {
  const G = CRYSTAL.glass;
  const piece: IconPiece = { name: 'crystal', place: 'sun', body: 'solid', tint: null, mesh: crystalMesh(heightM), draws: 1, lane: 0, reachM: G.reachM, blur: G.blur, rim: G.rim, rimThin: G.rimThin, opacity: G.opacity };
  const dress = dressOf(piece, 'medium');
  dress.glint = G.glint;
  return { piece, dress };
}

/**
 * `cold`'s crystal (the lead's D300, item 3): drawn where the stage puts the kind's sculpture and as tall as its box, turning in its own plane one arm spacing a loop. One draw a pass.
 */
export function createCrystalDrawer(): PartFactory {
  return (context) => {
    const clothes = wardrobe(context), way = doorway(context), model = new Matrix4(), turn = new Matrix4();
    let last = { triangles: 0, draws: 0, heightM: 0 };
    const walk = (pass: PartPass): void => {
        if (!way.open && pass.name === GLASS_PASSES[0]) clothes.next();
        const loop = loopAt(pass.frame.motionBars);
        for (const object of pass.objects) {
          if (!here(object)) continue;
          const heightM = object.box[1] * object.at.scale[1];
          const one = clothes.get(`crystal|${size(heightM)}`, () => crystalDress(heightM));
          const [glass, vapour, opacity] = arrivalOf(object);
          if (one.arrives) one.dress.arrival(glass, vapour, opacity * CRYSTAL.glass.opacity); else if (!way.open && glassHere(object) <= 0) continue;
          const [x, y, z] = object.at.position;
          model.makeTranslation(x, y, z).multiply(turn.makeRotationZ(crystalTurn(loop)));
          const drawn = way.put(one.dress, pass, model) ? 1 : 0;
          if (pass.name === 'glass' && !way.open) last = { triangles: one.triangles, draws: drawn, heightM };
        }
    };
    return {
      passes: GLASS_PASSES,
      warmBuffers: way.warm(CRYSTAL.row, walk),
      draw: walk,
      info: () => ({ family: 'kind-crystal', kind: 'cold', ...last }),
      dispose: () => clothes.dispose(),
    };
  };
}

/** `ice`'s icicles for the stage's box: the one body (`iciclesMesh`) and its dress, clear glass with nothing in it and no light of its own (`ICICLES.glass`). */
export function iciclesDress(widthM: number, heightM: number, depthM: number): { piece: IconPiece; dress: GlassDressOptions } {
  const G = ICICLES.glass;
  const piece: IconPiece = { name: 'icicles', place: 'cloud', body: 'solid', tint: null, mesh: iciclesMesh(widthM, heightM, depthM), draws: 1, lane: 0, reachM: G.reachM, blur: G.blur, rim: G.rim, rimThin: G.rimThin, opacity: G.opacity };
  const dress = dressOf(piece, 'medium');
  dress.glint = G.glint;
  return { piece, dress };
}

/**
 * I24's beads (`FREEZE.bead`): five balls, a piece each, one mesh; it wears what I12's drops wear (the drops' clear glass: no dress of another make), and stands where the icicles do. The icons'
 * drawer adds it after the icon's own pieces (`iconPieces` is read by the small icons too, which have a bead of their own).
 */
export function icicleBeadsPiece(spanM: number, scale: Scale): IconPiece {
  return { name: 'beads', place: 'icicles', body: 'solid', tint: null, mesh: pieced(FREEZE.icicles.map(() => sunBallMesh((spanM * FREEZE.bead.across[scale]) / 2 / SUN.ballShare, scale, 0.5))), draws: 1, lane: 0, reachM: SMALL_GLASS.fingerReachM, blur: DROPS.blur, rim: DROPS.rim };
}
/** With I24's beads after the icon's own pieces. */
const withBeads = (code: string, spanM: number, scale: Scale, pieces: IconPiece[]): IconPiece[] => (code === 'I24' ? [...pieces, icicleBeadsPiece(spanM, scale)] : pieces);

/** `ice`'s big bead (`ICICLES.drip`): a ball `acrossM` wide in clear glass of its own numbers (`ICICLES.drip.glass`: a quiet thin edge and a long reach, so it is filled by what is behind it), nothing in it and no light of its own. */
export function icicleBeadDress(acrossM: number): { piece: IconPiece; dress: GlassDressOptions } {
  const G = ICICLES.drip.glass;
  const piece: IconPiece = { name: 'icicle-bead', place: 'cloud', body: 'solid', tint: null, mesh: sunBallMesh(acrossM / 2 / SUN.ballShare, 'medium', 0.5), draws: 1, lane: 0, reachM: G.reachM, blur: G.blur, rim: G.rim, rimThin: G.rimThin, opacity: G.opacity };
  const dress = dressOf(piece, 'medium');
  dress.glint = G.glint;
  return { piece, dress };
}
/** The state the door meets the bead in (whole, hung): the walk of a door draws nothing. */
const BEAD_HUNG = { fall: 0, size: 1 } as const;

/**
 * `ice`'s icicles (`ICICLES`): drawn where the stage puts `now.icicles`, hung from its box's top. One draw a pass, still (the film of water down each is not built yet); under the event `drip` one draw
 * more, the big bead at the longest icicle's point (`ICICLES.drip`, motion.ts `icicleDrip`). The bead's dress is met at the door, so no frame of an event makes it.
 */
export function createIciclesDrawer(): PartFactory {
  return (context) => {
    const clothes = wardrobe(context), way = doorway(context), model = new Matrix4(), turn = new Matrix4();
    let last = { triangles: 0, draws: 0, widthM: 0 };
    const walk = (pass: PartPass): void => {
        if (!way.open && pass.name === GLASS_PASSES[0]) clothes.next();
        for (const object of pass.objects) {
          if (!here(object)) continue;
          const widthM = object.box[0] * object.at.scale[0], heightM = object.box[1] * object.at.scale[1], depthM = object.box[2] * object.at.scale[2];
          const one = clothes.get(`icicles|${size(widthM)}|${size(heightM)}|${size(depthM)}`, () => iciclesDress(widthM, heightM, depthM));
          const [glass, vapour, opacity] = arrivalOf(object);
          if (one.arrives) one.dress.arrival(glass, vapour, opacity * ICICLES.glass.opacity); else if (!way.open && glassHere(object) <= 0) continue;
          const [x, y, z] = object.at.position;
          model.makeTranslation(x, y, z);
          let drawn = way.put(one.dress, pass, model) ? 1 : 0, triangles = one.triangles;
          // THE DRIP: the bead swells at the longest icicle's point, lets go, falls to the plate of ice and sinks into it. It forms with the icicles (the same arrival).
          const state = way.open ? BEAD_HUNG : icicleDrip(pass.frame.events);
          if (state && state.size > 0) {
            const D = ICICLES.drip, [across, long, root, deep] = ICICLES.list[D.icicle], acrossM = D.acrossShare * widthM;
            const bead = clothes.get(`icicle-bead|${size(acrossM)}`, () => icicleBeadDress(acrossM));
            if (bead.arrives) bead.dress.arrival(glass, vapour, opacity * ICICLES.glass.opacity);
            // The plate's top as the sea's pass and the sleet read it (the water's own named thickness of its radius; src/world/weather/parts.ts, `icePlateOf`).
            const plate = pass.frame.objects.find((other) => other.part === D.onto), plateTop = plate ? ICE_PLATE.thick * 0.5 * plate.box[0] * plate.at.scale[0] : 0;
            const point = y + heightM / 2 - long * widthM - root * widthM * ICICLES.tipShare;
            model.makeTranslation(x + across * widthM, dropMiddleY(state, point + D.intoTip * acrossM, plateTop, acrossM), z + deep * depthM).multiply(turn.makeScale(state.size, state.size, state.size));
            if (way.put(bead.dress, pass, model)) { drawn += 1; triangles += bead.triangles; }
          }
          if (pass.name === 'glass' && !way.open) last = { triangles, draws: drawn, widthM };
        }
    };
    return {
      passes: GLASS_PASSES,
      warmBuffers: way.warm(ICICLES.row, walk),
      draw: walk,
      info: () => ({ family: 'kind-icicles', kind: 'ice', ...last }),
      dispose: () => clothes.dispose(),
    };
  };
}

/** Gives the registry the family's drawers. Called once, inside `registerWorldParts` (src/world/pipeline.ts). */
export function registerFamilyParts(register: (name: string, factory: PartFactory) => void): void {
  register('platforms', createPlatesDrawer);
  register('small-icons', createIconsDrawer);
  // The Moon screen's ball (the stage's row; a seam the lead granted Dec 7, 2026, 11:22 AM MT): the icons' own drawer and door, asked by the row's name.
  register(MOON_BALL.screen.row, (context) => createIconsDrawer(context, MOON_BALL.screen.row));
  // The kinds' suns at the sculpture's size (the lead's D300): each kind's rows, the first drawing the one body.
  for (const kind of Object.keys(KIND_SUNS) as (keyof typeof KIND_SUNS)[]) KIND_SUNS[kind].rows.forEach((row, n) => register(row, createKindSunDrawer(kind, n === 0)));
  // The kinds' thermometers (the lead's D300, item 3).
  for (const kind of Object.keys(KIND_THERMOMETERS) as (keyof typeof KIND_THERMOMETERS)[]) register(KIND_THERMOMETERS[kind].row, createThermometerDrawer(kind));
  // `cold`'s crystal (the lead's D300, item 3).
  register(CRYSTAL.row, createCrystalDrawer());
  // `ice`'s icicles (a first form in place of the stand-in's box).
  register(ICICLES.row, createIciclesDrawer());
  // The Sun page's sun on its arch (a first form in place of the stand-in's flat ball): Sunny's sun at the stage's box.
  register(ARCH_SUN.row, createKindSunDrawer(ARCH_SUN.kind, true, ARCH_SUN));
}
