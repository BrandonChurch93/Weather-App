// The world's passes in one place, in order (kit/03-METHOD.md part 1, the order of drawing).
// A pure port of the glass lab's heavy scene: one glass cloud with vapour inside it, its rain with
// rings and crowns, the sea with its mirrored draw, the sky and the bow. Each group's shaders, settings
// and builders live in its own folder; this file builds the passes and runs them.
// Every moving thing is a formula of motion time and the seed. No clock, no random call, and nothing
// that reaches a pixel is carried from one frame to the next.
import * as THREE from 'three';
import { parseInstant } from '../core/time';
import { FULLSCREEN_VERT, COPY_FRAG } from './shared/glsl';
import { MOTION } from './shared/motion';
import { buildNoise } from './shared/noise';
import { STAND_INS, NOT_BUILT } from './shared/standins';
import { GLASS, CLOUD_LOBES } from './glass/settings';
import { VAPOUR, vapourUniforms, updateVapourUniforms, setVapourProgram } from './vapour';
import { horizonRowShare } from './shared/horizon';
import { fitCloud, cloudGeometryOf, makeSdf, type CloudFitInput, type Lobe } from './glass/shape';
import { GLASS_VERT, BACK_FRAG, glassFrag } from './glass/shaders';
import { GLASS_OVER_PASS, GLOW_BED, dressGlass, publishGlass, rimLitOf, type GlassDress } from './glass/dress';
import { CAP, capMesh } from './glass/cap';
import { backDress, backMesh } from './glass/back';
import { TORNADO, card, funnelDress, spiralDress } from './glass/tornado';
import { STREAMS, streamsMesh } from './glass/streams';
import { HURRICANE, hurricaneMesh } from './glass/hurricane';
import { DROP, DROP_BEAD_DRESS, dropBeadMesh, dropBubbles, dropDrip, dropGlassMesh, dropMist, dropWater } from './glass/drop';
import { sculptureSize, sizeCamera, sizeNear, toFrame } from './glass/size';
import { touchUniforms } from './glass/lines';
import { VAPOUR_FRAG } from './glass/vapour';
import { RAIN } from './weather/settings';
import { bornMidM, buildSlots, type Slot } from './weather/slots';
import { markTriangles, partInFlight, type FlightPart } from './weather/flight';
import { picksOf, type PickAsk, type PickKeep } from './weather/picks';
import { RAIN_VERT, RAIN_FRAG, VEIL_VERT, VEIL_FRAG } from './weather/shaders';
import { rainCoats, rainDress, rainTurn, rainTurnAt, rainTurnSaid, rainUniforms, relevelRain, updateRainUniforms, updateRainWeather } from './weather/setup';
import { BIRTHS_WHOLE, slotBorn, type RainBirths } from './weather/births';
import { RINGS, CROWN, HOLLOW, WATER } from './water/settings';
import { ringSizePx, ringStamps, ringStampsMost, ringStampShape, RING_STRIDE } from './water/rings';
import { landings, type Landing } from './weather/hits';
import { lostByLevel, waveTrains } from './water/trains';
import { reflowUp, reflowWeight, relayPlace, relayWave, tapFold } from './water/reflow';
import { glassHere, plateDiscs, plateShares, slushLies, standDepths } from './water/stand';
import { standTight } from './water/stand'; // the small things' line, apart so the line above stays the water's whole
import { slabEdge, standFoot, standSlab, standWeek, weekQuietBand } from './water/stand'; // the water's line (Dec 12, 2026), apart so the lines above stay as they were
import { footRings } from './water/feet';
import { fallSeen, rainField } from './water/field';
import { seaShore } from './water/shore';
import { plateTops } from './water/plateTop';
import { mirrorGrid } from './water/mirrorGrid';
import { deepShare } from './water/deepLight';
import { farLiftRise } from './water/farLift';
import { farPatchAxes } from './water/farPatch';
import { acrossKinds, closeOf, curtainsAcross, curtainsRead, swellLow } from './water/curtains';
import { seaNightTimes, seaOwnAtNight, warmDuskShare, warmNightShare } from './water/dusk';
import { seaStormLook, seaStormMud, stormBodyShare, stormCloseSwell } from './water/storm';
import { pawNow, pawShare } from './water/paw';
import { seaCalm } from './water/reduced';
import { TUBE, tubeLine } from './water/tube';
import { crownsAt, crownsByLevel, seaLight, SEA_COST } from './water/cost';
import { glitterRead, glitterSpots, roadShare, sunRoad, seaCloseTimes, seaDeepAfterDark, seaDeepFarTimes, seaDeepTimes, seaOwnAtDusk, GLITTER_FRAG, GLITTER_VERT, SUNNY_GLITTER } from './water/sunny';
import { backgroundFrag, seaTileFrag, RING_VERT, RING_FRAG, CROWN_VERT, CROWN_FRAG } from './water/shaders';
// After the sea's shaders, which bring the slush's file first: the page keeps that file's place in its order (this line
// two lines after `./water/stand` moved it and cost 297 B as sent, MEASURED Dec 8, 2026 on tree 34 at e7133835).
import { slushSizes, slushWhole } from './water/slush';
import { BOW, GRADE } from './light/settings';
import { COLD_HALO, HALO_VERT, HALO_FRAG, haloShare } from './light/halo';
import { BOW_VERT, BOW_FRAG, bowRun, bowRunOfClip, bowEdge, bowFootOf, standsBefore, type BowRun } from './light/bow';
import { DIM_FRAG, lightOfShown, POST_FRAG, POST_SOFT_FRAG, RAW_FRAG, RAW_VIEW, SOFT } from './light/post';
import { BLOOM, bloomWidth, BLOOM_CUT_FRAG, BLOOM_BLUR_FRAG, NO_GLOW_VIEW } from './light/bloom';
import { moonInStage, nearUniforms, setNear, type NearLight, type StageMoon } from './light/bodies';
import { lightOf, type FrameLight } from './light/frame';
import { nearBook, ringLightsAsked } from './light/near';
import { jarLightsAsked } from './land/dome-inside';
import { flashesOf, lightningLights, closeCut, lightningShare, LIGHTNING, type Flash, type FlashBody } from './light/lightning';
import { BOLT, boltGrown, boltShare, channelLights, createBolt, strikeFoot, strikeLights } from './light/bolt';
import { SHOWCASE_PLACE, SUN_LOWEST_DEG } from './light/settings';
import type { Place } from '../data/astro';
import { mToMiles } from '../data/units';
import type { PartContext, PartDrawer, PartFactory, PartPass, PassName } from './index';
import type { WorldFrame, WorldObject, WorldSkyEnd } from '../core/frame';
import { exposureOf, registerSkyParts, setSky, setSkyCross, setSkyShade, skyGive, skyRestDeg, skyUniforms, type SkyCross } from './sky';
import { createPanorama, mixBy, PANORAMA_DOOR_SCENES } from './sky/panorama';
import { dropShare, farVisibilityKm } from './sky/air'; // the sky's measures of the air: the far visibility of a kind and its share of fog's drops (the clear blue in fog)
import { REFLOW_TURN } from './sky/constants'; // the share at which the layout of the instant changes its name, the sky's measure
import { fireShare, registerFamilyParts, rowBare, sunLights } from './family';
import { kindSunBody, kindSunDay } from './family/settings';
import { KIND_SUNS, SUN } from './family/settings'; // the shoulder suns' shape, read for `vapourFrame.sunBall` alone
import { sunBallOf } from './light/sun-ball';
import { towerPieces } from './stage/tower';
import { rideM } from './land';
import { OVER_BOX_KEY, UNDER_SEA_M } from '../motion/settings';
import { SLAB_PART } from '../scenes/map/settings';
import { worldShownMs } from '../scenes/map/shown';

export type Layout = 'desktop' | 'ipad' | 'iphone';
export type Level = 'high' | 'medium' | 'low';

/** What the passes read of config/showcase.json. */
export interface PipelineConfig {
  seed: number;
  sizes: Record<Layout, { width: number; height: number; pixelRatio: number }>;
  tiers: { budgets: Record<Layout, Record<Level, { pixelRatioCap: number }>> };
  kinds: { rainbow: { testTime: string; windFromDeg: number; headingDeg: number } };
  camera: { now: Record<Layout, { box: { x0: number; x1: number; y0: number; y1: number }; axisX: number; horizonY: number; heightM: number; distanceM: number }>; focalPx: Record<Layout, number>; minDrawPx: number; plates?: Record<Layout, { distanceM: number }> };
  world: { sculptureWidthM: number; sculptureLowM: number };
  motion: { liveBeatSeconds: number };
  look: { grain: { sd: number }; dither: { steps: number }; bloom?: { threshold: number; strength: number; radiusShare: number } };
}

export interface PipelineOptions {
  renderer: THREE.WebGLRenderer;
  config: PipelineConfig;
  seed?: number;
  /** CSS px. */
  width: number;
  height: number;
  pixelRatio: number;
  layout?: Layout;
  level?: Level;
  /** The height the cloud's fit to the seen box starts from, metres; the layout's seen box's where none is given. Never a frame's. */
  heightM?: number;
  /** The place whose sky this is; the Showcase place where none is given. */
  place?: Place;
  /** 'full' | 'single' | 'light' | 'none' (the lab's baseline). */
  glassRoute?: string;
  /** Capture draws at the full pixel ratio and step count. */
  capture?: boolean;
  /** The buffers and targets are met by `meet()`, called by the holder, and not in the making (see `meet`). */
  meetLater?: boolean;
}

/** One drawer and the frame's objects of its part, as the world's entry hands them to `run`. */
export interface PipelineDrawer {
  /** True for the one drawer of every part that has no built drawer. */
  standIn: boolean;
  part: string | null;
  drawer: PartDrawer;
  objects: readonly WorldObject[];
}

export interface FramePipeline {
  /** Draws one frame: every pass in its one order, then the last pass into the target that was bound at the call. */
  run(frame: WorldFrame, camera: THREE.Camera, drawers: readonly PipelineDrawer[]): void;
  /**
   * The pipeline's own door behind the preloader (../index.ts, `warmPart`): the pipeline of the frame's format is made
   * as `run` would make it, with no frame drawn, and ONE of its own programs is linked a call (`Pipeline.warm`).
   * Answers whether more is left.
   */
  warm(frame: WorldFrame): boolean;
  /**
   * The target a part's door is met with (../index.ts, `warmPart`): one of the pipeline's own, as a frame draws the
   * part into. The card's key of a program holds the output's colour space: a program linked with the canvas bound is
   * another than the frame's, and the frame links its own again. Absent on a pipeline handed by a test.
   */
  doorTarget?(frame: WorldFrame): THREE.WebGLRenderTarget | null;
  info(): object;
  dispose(): void;
}

export interface Pipeline {
  /** `worldTimeMinutes` is minutes from the Unix epoch. */
  render(motionTimeBars: number, worldTimeMinutes?: number): void;
  /** The same passes, drawn from a `WorldFrame` through the registered drawers. */
  runFrame(frame: WorldFrame, camera: THREE.Camera, drawers: readonly PipelineDrawer[]): void;
  /** Draws one built part's share of the pass whose target is bound. */
  drawPart(part: BuiltPart, pass: PartPass): void;
  /** Hands the card the pipeline's buffers and targets, once (a page's alone; nothing in a capture). Made with `meetLater`, the holder calls it before each frame until it returns without a throw. */
  meet(): void;
  /** The same pipeline at a new frame size (same layout, pixel ratio and tier): targets resized, nothing made anew. */
  resize(width: number, height: number): void;
  /** The same pipeline at another level or pixel ratio: what they name set again on what stands, nothing made anew. */
  relevel(level: Level, pixelRatio: number): void;
  /**
   * The door: the glass's uniforms are handed to the dresses (their own doors need them), and the next of the pipeline's
   * own materials is drawn with no triangle into the rings' stamp, where nothing is seen, so the card links its program
   * now and not in the first frame. Answers whether more is left; absent on a pipeline handed by a test.
   */
  warm?(kind?: string): boolean;
  /** The rings' stamp, where nothing is seen: the target the parts' doors are met with (FramePipeline.doorTarget). */
  doorTarget?: THREE.WebGLRenderTarget;
  /** Lets everything go. `false`: the targets and the publish alone, the first of two steps; `true`: the rest, the last. */
  dispose(last?: boolean): void;
  info(): Record<string, unknown>;
  slotList(): Slot[];
}

const rad = (d: number) => (d * Math.PI) / 180;
// The seed bubbles cast in the large cloud's glass (GLASS.seeds): points of the body's own frame, set once from the
// lobes by a fixed scatter (a hash of the count, no chance in it), on the half of each named lobe turned to the eye.
function seedsOf(lobes: Lobe[]): THREE.Vector4[] {
  const S = GLASS.seeds; const out: THREE.Vector4[] = []; const part = (k: number, j: number) => { let x = Math.imul(k * 4 + j, 0x9e3779b1); x ^= x >>> 15; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; return (x >>> 0) / 4294967296; };
  for (const [lobe, many] of S.in) for (let n = 0; n < many && out.length < S.count; n++) {
    const L = lobes[lobe]; const k = out.length + 1; const u = part(k, 0), v = part(k, 1), w = part(k, 2);
    // A share of them leans to one side of the lobe (GLASS.seeds.lean): a fan about a named turn, out near the rim.
    const leaned = part(k, 3) < S.lean.share; const out01 = leaned ? S.lean.reach[0] + (S.lean.reach[1] - S.lean.reach[0]) * u : Math.sqrt(u);
    const reach = L[3] * (S.depth[0] + (S.depth[1] - S.depth[0]) * w) * out01; const turn = leaned ? rad(S.lean.turnDeg + (2 * v - 1) * S.lean.spreadDeg) : 2 * Math.PI * v;
    out.push(new THREE.Vector4(L[0] + reach * Math.cos(turn), L[1] + reach * Math.sin(turn), L[2] + L[3] * Math.sqrt(Math.max(0, 1 - out01 * out01)), L[3] * (S.bigR[k - 1] ?? S.sizeR[0] + (S.sizeR[1] - S.sizeR[0]) * w * w * w)));
  }
  while (out.length < S.count) out.push(new THREE.Vector4(0, 0, 0, 0)); // radius 0: none (a bare Vector4 has w 1, a seed a metre wide: it stood as a pale veil over the whole body)
  return out;
}
/**
 * The pass after `over`. The registry's PASSES (src/world/index.ts, the stage's) does not name it yet: its line is
 * sent to the stage, and until it lands the word is read here as a pass name by this one conversion.
 */
const OVER_GLASS = GLASS_OVER_PASS as string as PassName;

/** The parts this pipeline draws, in the order they are registered, and the passes each draws in. */
export const BUILT_PARTS = {
  sky: ['behind'], // the sky and the sea are one draw: the sea mirrors the sky by the one light
  light: [], // draws nothing of its own: it is the light of the frame, worked out once
  rainbow: ['mirror', 'behind'],
  glass: ['mirror', 'glass-back', 'glass'], // with its vapour (the part glass-cloud), marched inside the glass pass
  water: ['stamp', 'mirror', 'front'], // rings, crowns; the sea's surface is drawn with the sky
  rain: ['mirror', 'behind', 'front'],
  // Lightning (METHOD part 6). The light inside the cloud draws nothing of its own: it is entered in light() (light/lightning.ts).
  // The channel is seen light: a ribbon in front, and in the mirror for its image in the water (light/bolt.ts).
  'thunderstorm-lightning': [],
  'thunderstorm-bolt': ['mirror', 'front'],
  'ice-plate': [], // seam (pipeline): the plate of ice is drawn by the sea's own pass (water/ice.ts); it draws nothing of its own
  // The cap of snow on the cloud (glass/cap.ts): a solid body through the glass's own dress, after the cloud in each of its passes.
  'snow-cap': ['mirror', 'glass-back', 'glass'],
  // The second glass cloud of Cloudy (glass/back.ts): the cloud's own mesh through the glass's own dress, a body with slate masses.
  'cloudy-back-cloud': ['mirror', 'glass-back', 'glass'],
  // The two bodies of Tornado (glass/tornado.ts): the funnel under the cloud and the spiral before it, through the glass's own dress.
  'tornado-spiral': ['glass'], // a card that faces the eye has no back wall, and the sea shows no image of it
  'tornado-funnel': ['mirror', 'glass-back', 'glass'],
  // The wind sculpture of Windy and of Dust (glass/streams.ts): three streams of glass, one mesh, through the glass's own dress.
  'windy-streams': ['mirror', 'glass-back', 'glass'],
  'dust-streams': ['mirror', 'glass-back', 'glass'],
  // The glass of Hurricane (glass/hurricane.ts): its two arms and the eye's ring, one mesh, through the glass's own dress.
  'hurricane-spiral': ['mirror', 'glass-back', 'glass'],
  'hurricane-eye': [], // the ring is drawn with the arms (one mesh): this part draws nothing of its own
  // The ring of light of Cold (light/halo.ts): light only, on a plane behind the crystal, as the bow is.
  'cold-halo': ['behind'],
  // The glass drop of Humidity (glass/drop.ts): the drop and the bead at its tip, one mesh, through the glass's own dress.
  drop: ['mirror', 'glass-back', 'glass'],
} as const satisfies Record<string, readonly PassName[]>;
export type BuiltPart = keyof typeof BUILT_PARTS;
/**
 * The layers drawn alone (kit/04-LOOK.md, 9. Diagnostic views; kit/03-METHOD.md, the readouts of MOTION's tests):
 * `diag=<name>` in capture draws these parts only, in their own passes, same camera and same size, every other
 * part left out, on black, put out as the view `raw` is. `layer-weather` is the falling weather (the part `rain`:
 * the drops and their veil, both states' in a move, as the frame draws them); the rings and the crowns are the
 * part `water` and are not in it. `layer-glass` is the sculpture's glass with its vapour. The sky and the sea are
 * one draw, so `layer-sky` and `layer-water` are not here yet.
 */
export const LAYER_VIEWS: ReadonlyMap<string, readonly BuiltPart[]> = new Map<string, readonly BuiltPart[]>([
  ['layer-weather', ['rain']],
  ['layer-glass', ['glass']],
]);
/** In `behind` the stand-ins are drawn after these, so the sky does not cover them. */
const BEFORE_STAND_INS: readonly string[] = ['sky', 'light'];
/** The Storm tower's part: the stage's drawer stands under this name (./stage/index.ts). */
const TOWER_PART = 'storm-sculpture';
// The suns that stand beside a cloud (the family's KIND_SUNS entries), as ./light/sun-ball.ts reads them.
const SHOULDER_SUNS = [KIND_SUNS.partly_cloudy, KIND_SUNS.showers].map((K) => ({ rows: K.rows, widthShare: K.widthShare, at: K.at, ballShare: K.shape.ballShare ?? SUN.ballShare }));
/**
 * The lights of the Storm tower's strike as light() takes them (./light/bolt.ts, strikeLights), from the tower's own
 * boxes as the frame stages them (the stage's reading of them, by import): the anvil is the cloud the heart stands in,
 * the column's under side the level the channel ends on, the first object's place the axis. Empty with no tower, with a
 * tower that lacks one of the two, and with no strike giving light.
 */
export function towerLights(objects: readonly WorldObject[], flashes: readonly Flash[], seed: number, exposureShare: number): NearLight[] {
  const body = towerBody(objects);
  return body ? strikeLights(seed, flashes, body, exposureShare) : [];
}
/** The Storm tower as a flash's body (towerLights' own reading): the anvil the cloud, the column's under side the level its channel ends on. Null with no tower or one that lacks either. */
export function towerBody(objects: readonly WorldObject[]): FlashBody | null {
  const pieces = towerPieces(objects), anvil = pieces.find((piece) => piece.name === 'top'), column = pieces.find((piece) => piece.name === 'tower'), at = objects[0]?.at.position;
  return anvil && column && at ? { middle: [at[0], anvil.lowM + anvil.tallM / 2, at[2]], widthM: anvil.wideM, heightM: anvil.tallM, waterY: column.lowM } : null;
}
const v3 = (a: number[]) => new THREE.Vector3(a[0], a[1], a[2]);
// The tiling noise is its seed's alone (shared/noise.ts) and took 206 to 236 ms a pipeline to make (MEASURED Dec 14,
// 2026). The first pipeline of a seed makes it; a later one takes a twin that reads the same numbers and is its own to
// dispose.
const noiseFirst = new Map<number, THREE.Data3DTexture>();

/** The least side of a pass's picture, in pixels: a target is never made with nothing in it. */
export const PASS_LEAST_PX = 2;

/**
 * Where the hands change in a cross-over of two skies (O27; read in `createPipeline`, at the one sun): `at`, the share of the
 * leaving sky at which the one sun turns from the leaving end's to the arriving end's; `wide`, the share to either side over
 * which the direct light goes through nothing; `apartDeg`, how far apart the two suns must stand for that. Exported so a part
 * that follows the change (the land) reads the world's numbers and holds no copy.
 */
// `least`: the least the direct light falls to at the change (D1820, Dec 14, 2026). At nothing, whatever reads the direct light's LEVEL through a gate
// answers the last step alone: the lines' hue goes out under GLASS.lineHue.dark of light() (the glass's text, `uLineHueDark`), so the week row's plates
// turned to the sky's own blue for the one frame that landed on the hand (MEASURED iPad at 0.5, Denver to Nampa, px over 24 of 255 into that frame and
// out of it: 2,340 and 1,924 with 234 and 264 beside; PROVEN by knock-out, the sun's colour alone and that gate alone). So the light stops at a
// thousandth, and that gate's level falls with the hand (below, `hand`): the lines keep their hue through the change and nothing is lit that was dark.
export const SUN_HANDS = { at: 0.59, wide: 0.09, apartDeg: 1, least: 0.001 } as const;

/** What `passSizePx` needs of a frame: its layout, level and whether it is a capture, its size in CSS pixels and the page's pixel ratio. */
export interface PassSizeOf { layout: Layout; level: Level; capture: boolean; width: number; height: number; pixelRatio: number }

/** The pixel ratio in force: the page's own in a capture, else no more than the level's cap for the layout (config tiers.budgets). */
export function passRatio(of: Pick<PassSizeOf, 'layout' | 'level' | 'capture' | 'pixelRatio'>, config: PipelineConfig): number {
  return of.capture ? of.pixelRatio : Math.min(of.pixelRatio, config.tiers.budgets[of.layout][of.level].pixelRatioCap);
}

/**
 * THE SIZE OF A PASS'S PICTURE, in pixels: the pipeline's ONE rule, a pure function (the vapour's ask by the lead's
 * word of Dec 6, 2026, 10:48 PM MT, so a drawer's door sizes what it holds as the pipeline sizes its passes and
 * nothing is re-sized at a first draw). `behind` is the size of the picture behind, the scene and the back target:
 * the frame's size times the pixel ratio in force, rounded, no side under `PASS_LEAST_PX`. `mirror` is that size
 * times the layout's `WATER.mirrorScale`, rounded. The pipeline itself sizes its targets by this, when it is made and
 * in `resize`. A frame's tier `final` is the level `high` here, as where the pipeline is made.
 */
export function passSizePx(pass: 'mirror' | 'behind', of: PassSizeOf, config: PipelineConfig): [number, number] {
  const ratio = passRatio(of, config);
  const w = Math.max(PASS_LEAST_PX, Math.round(of.width * ratio)), h = Math.max(PASS_LEAST_PX, Math.round(of.height * ratio));
  if (pass === 'behind') return [w, h];
  const scale = WATER.mirrorScale[of.layout];
  return [Math.round(w * scale), Math.round(h * scale)];
}

/** The rungs of the cloud's mesh a pipeline holds: a page keeps every rung its layout names from the start, a capture its level's one. */
const cloudRungsHeld = (layout: PipelineOptions['layout'] & string, capture: boolean, level: Level): number[] => {
  const levelsHeld: readonly Level[] = capture ? [level] : ['high', 'medium', 'low'];
  const rungsAt = (at: Level): readonly [number, number, number] => (capture ? (at === 'low' ? [1, 1, 1] : [0, 0, 0]) : GLASS.meshBy[layout][at]);
  return [...new Set(levelsHeld.flatMap((at) => [...rungsAt(at)]))].sort((a, b) => a - b);
};
/**
 * What each list of the rain's slots a pipeline holds is made from but the fitted lobes (./weather/slots.ts,
 * `buildSlots`), for a layout: the pipeline's own counts, and what makes the lists ahead of it (./prebuild.ts).
 */
export function slotCountsHeld(config: PipelineConfig, layout: NonNullable<PipelineOptions['layout']>, capture: boolean, level: Level): number[] {
  const loopSec = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds;
  const levelsHeld: readonly Level[] = capture ? [level] : ['high', 'medium', 'low'];
  return [...new Set(levelsHeld.map((at) => Math.round(RAIN.bornPerShownSecond * loopSec * Math.max(1, RAIN.layoutCount[layout] * RAIN.levelCount[at]))))];
}
/** The numbers of a list of slots but its count and lobes, as `buildSlots` takes them. */
export const SLOT_REST = { k: GLASS.smoothK, rain: { crownShare: RAIN.crownShare, areaM: RAIN.areaM, areaMidM: (RAIN as { areaMidM?: number[] }).areaMidM }, g: MOTION.g, S: RAIN.S, poolMmH: RAIN.rate.poolMmH };
/** The rain's mirror on the sea holds the heavier drops only; the crowns' lists the drops that raise a crown (CROWN_VERT's own test on `aSlot.w`). */
const keepMirror = (): PickKeep => ({ sizeMm: RAIN.mirror.fromMm }), keepCrown = (): PickKeep => ({ w: Math.fround(Number(CROWN.fromMm.toFixed(3))) });
/** The rain's one mark and the crown's (a capture's and Desktop's; a live iPad or iPhone draws the crown as the rain's card scaled, ./water/cost.ts). */
const rainCard = (): THREE.PlaneGeometry => new THREE.PlaneGeometry(1, 1), crownTube = (): THREE.CylinderGeometry => new THREE.CylinderGeometry(1, 1, 1, 16, 2, true);
/**
 * The runs a pipeline cuts its lists of slots into at its making (./weather/picks.ts), for a layout: the strokes',
 * the mirror's strokes' and the crowns' of each count in use among the levels held, as `inst` below asks for them.
 * What makes them ahead of it (./prebuild.ts) asks by this; an asking the pipeline does not make is never taken.
 */
export function flightPickAsks(config: PipelineConfig, layout: NonNullable<PipelineOptions['layout']>, capture: boolean, level: Level): PickAsk[] {
  const loopSec = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds;
  const levelsHeld: readonly Level[] = capture ? [level] : ['high', 'medium', 'low'];
  const born = (k: number): number => Math.round(RAIN.bornPerShownSecond * loopSec * k);
  const listOf = new Map(levelsHeld.map((at) => { const k = RAIN.layoutCount[layout] * RAIN.levelCount[at]; return [born(k), born(Math.max(1, k))]; }));
  const cards = seaLight(layout, capture), card = markTriangles(rainCard()), crown = cards ? card : markTriangles(crownTube());
  return [...listOf].flatMap(([inUse, count]): PickAsk[] => [
    { inUse, count, keep: null, parts: RAIN.flight.parts, triangles: card },
    { inUse, count, keep: keepMirror(), parts: RAIN.flight.parts, triangles: card },
    { inUse, count, keep: keepCrown(), parts: cards ? SEA_COST.crownRuns : RAIN.flight.parts, triangles: crown },
  ]);
}
/**
 * What the large cloud's fit is made from (./glass/shape.ts, `fitCloud`), for a layout: the pipeline's own ask, and
 * the ask of whoever makes the fit ahead of it (./prebuild.ts). `heightM`: the height the fit starts from (`fitStartHeightM` on a page).
 */
export function cloudFitInput(config: PipelineConfig, layout: NonNullable<PipelineOptions['layout']>, capture: boolean, level: Level, heightM?: number): CloudFitInput {
  const camCfg = config.camera.now[layout], seen = camCfg.box;
  const W = config.world.sculptureWidthM, LOW = config.world.sculptureLowM;
  return {
    lobes: CLOUD_LOBES as Lobe[], smoothK: GLASS.smoothK, widthM: W, lowM: LOW, heightM: heightM ?? ((seen.y1 - seen.y0) / (seen.x1 - seen.x0)) * W,
    details: cloudRungsHeld(layout, capture, level).map((rung) => Math.round(GLASS.meshDetail * GLASS.meshRungs[rung])),
    boxTop: seen.y0, boxLow: seen.y1, horizonY: camCfg.horizonY, camHeightM: camCfg.heightM, distanceM: camCfg.distanceM, focalPx: config.camera.focalPx[layout],
    passes: GLASS.fitPasses, toleranceM: GLASS.fitToleranceM,
  };
}

/**
 * The layout whose reference frame is nearest in shape to a frame of this width and height: what a pipeline made with no
 * layout named takes, and what the world's door behind the preloader takes while no frame was drawn and none is named.
 */
export function layoutByShape(config: { sizes: Record<Layout, { width: number; height: number }> }, width: number, height: number): Layout {
  return pickLayout(config as PipelineConfig, width, height);
}

function pickLayout(config: PipelineConfig, width: number, height: number): Layout {
  let best: Layout = 'desktop', bd = 1e9;
  for (const k of Object.keys(config.sizes) as Layout[]) {
    const s = config.sizes[k];
    const d = Math.abs(Math.log((width / height) / (s.width / s.height)));
    if (d < bd) { bd = d; best = k; }
  }
  return best;
}

export function createPipeline(opts: PipelineOptions): Pipeline {
  const { renderer, config } = opts;
  let pixelRatio = opts.pixelRatio; // the page's own, as the frame hands it: changed in place by `relevel`, the pipeline kept
  let width = opts.width, height = opts.height; // the frame's size: changed in place by resize, the pipeline kept
  const seed = opts.seed ?? config.seed;
  const layout = opts.layout || pickLayout(config, width, height);
  let level = opts.level || 'high'; // changed in place by `relevel`, the pipeline kept
  const capture = !!opts.capture;
  const route = opts.glassRoute || GLASS.chosen;
  const size = config.sizes[layout];
  const kFrame = width / size.width; // the reference frame scaled to this frame
  let pr = passRatio({ layout, level, capture, pixelRatio }, config);
  // The frame's size in hand, as `passSizePx` takes it: read anew at each ask, since resize changes it in place.
  const sizeInHand = () => ({ layout, level, capture, width, height, pixelRatio });
  let [rtW, rtH] = passSizePx('behind', sizeInHand(), config);
  const rtSize = new THREE.Vector2(rtW, rtH); // the one size every glass material reads (uRT), kept in step by resize
  const kind = config.kinds.rainbow;
  const camCfg = config.camera.now[layout];
  const focal = config.camera.focalPx[layout] * kFrame;
  const axisX = camCfg.axisX * kFrame, horizonY = camCfg.horizonY * kFrame;
  const W = config.world.sculptureWidthM, LOW = config.world.sculptureLowM;
  const loopSec = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds;
  const floatOk = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');

  // Cameras: level, the horizon put at its row by shifting the frame (MOTION 12.1).
  // The nearest and the farthest the two cameras draw, metres: named because the water reads the mirror's depth by them.
  const CAMERA_NEAR_M = 0.05, CAMERA_FAR_M = 400;
  const mkCam = (y: number, flip: number) => {
    const c = new THREE.Camera();
    const n = CAMERA_NEAR_M, f = CAMERA_FAR_M;
    const ox = (2 * axisX) / width - 1, oy = 1 - (2 * horizonY) / height;
    c.projectionMatrix.set((2 * focal) / width, 0, -ox, 0, 0, (flip * 2 * focal) / height, -oy, 0, 0, 0, (f + n) / (n - f), (2 * f * n) / (n - f), 0, 0, -1, 0);
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.position.set(0, y, camCfg.distanceM); c.updateMatrixWorld(true);
    c.matrixWorldInverse.copy(c.matrixWorld).invert();
    // The two cameras are written whole from the frame's camera each frame (any pitch, any yaw): the renderer must not
    // rebuild them from a place and a turn it does not hold.
    c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false;
    return c;
  };
  const cam = mkCam(camCfg.heightM, 1), camMirror = mkCam(-camCfg.heightM, -1);
  const viewProj = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  const overWater = new THREE.Matrix4().makeScale(1, -1, 1); // the world turned over at the resting water (y = 0)

  // Targets.
  const mkRT = (w: number, h: number, depth: boolean, filter: THREE.MagnificationTextureFilter = THREE.LinearFilter) => new THREE.WebGLRenderTarget(w, h, { type: floatOk ? THREE.HalfFloatType : THREE.UnsignedByteType, format: THREE.RGBAFormat, depthBuffer: depth, minFilter: filter, magFilter: filter, colorSpace: THREE.NoColorSpace });
  const rtBehind = mkRT(rtW, rtH, false), rtScene = mkRT(rtW, rtH, true), rtBack = mkRT(rtW, rtH, true, THREE.NearestFilter);
  const rtMirror = mkRT(...passSizePx('mirror', sizeInHand(), config), true);
  // The sea reads the mirror's smaller copies for the soft columns (METHOD 3: a blurred level, read four times).
  // They are built once a frame, after the mirror's last draw (`mirrorCopies`), never after each draw into it: the
  // target is made with its levels, then three.js is told not to rebuild them on its own.
  rtMirror.texture.generateMipmaps = true; rtMirror.texture.minFilter = THREE.LinearMipmapLinearFilter;
  // The mirror's depth, for the water (uMirrorDepth): the mirrored camera's own depth of what was drawn into the
  // mirror, the mirror's size, read to the nearest texel with no small copies, 0 near to 1 far and 1 where nothing
  // was drawn. In metres along the view: near * far / (far - d * (far - near)), with uMirrorNearFar. The target keeps
  // the one texture through a change of size (the renderer makes it again at the target's new size).
  const mirrorDepth = new THREE.DepthTexture(rtMirror.width, rtMirror.height);
  mirrorDepth.minFilter = THREE.NearestFilter; mirrorDepth.magFilter = THREE.NearestFilter; mirrorDepth.generateMipmaps = false;
  rtMirror.depthTexture = mirrorDepth;
  // The water's: the rest row of the mirror's grid, the horizon's row of an unscrolled frame at the frame's PRESENT
  // width (fault 99). `horizonY` above is fixed when the pipeline is made, and a change of pane keeps the
  // pipeline (resize): with it the mirror was snapped against the first pane's row, and the sea drawn by a size
  // move differed from the same frame drawn alone (the film's size step, tree 31). `width` is the one resize keeps.
  const mirrorRestRow = (): number => camCfg.horizonY * (width / size.width);
  renderer.initRenderTarget(rtMirror); rtMirror.texture.generateMipmaps = false;
  const sNone = new THREE.Scene();
  const mirrorCopies = () => { rtMirror.texture.generateMipmaps = true; renderer.setRenderTarget(rtMirror); renderer.render(sNone, cam); rtMirror.texture.generateMipmaps = false; };
  let ringPx = ringSizePx(layout, level, rtW); // follows the drawn width (D183), kept in step by resize
  const rtRings = mkRT(ringPx, ringPx, false);

  // The cloud.
  const seen = camCfg.box;
  const heightM = opts.heightM ?? ((seen.y1 - seen.y0) / (seen.x1 - seen.x0)) * W; // MOTION 12.2: the box the sculpture is seen in
  // The mesh by level and by draw (`GLASS.meshBy`, fault 163): the glass's own draw sets the outline and takes the
  // first rung named; the mirror the second; the vapour's half-size pair and the back wall the third. A page
  // keeps every rung its layout names from the start (`relevel`: a step of level builds none): the fit to the box is
  // the finest's, and a coarser one is the same lobes built again. A capture holds its level's one mesh for all five.
  const levelsHeld: readonly Level[] = capture ? [level] : ['high', 'medium', 'low'];
  const rungsAt = (at: Level): readonly [number, number, number] => (capture ? (at === 'low' ? [1, 1, 1] : [0, 0, 0]) : GLASS.meshBy[layout][at]);
  const rungsHeld = [...new Set(levelsHeld.flatMap((at) => [...rungsAt(at)]))].sort((a, b) => a - b);
  // The fit to the seen box and the meshes, as numbers (./glass/shape.ts, `fitCloud`): made here, or taken where
  // they were made off the page's thread for exactly this input (./prebuild.ts).
  const fitOf = cloudFitInput(config, layout, capture, level, heightM), fit = fitCloud(fitOf);
  const lobes = fit.lobes;
  const cloudBy = new Map(rungsHeld.map((rung, n) => [rung, cloudGeometryOf(fit.clouds[n])]));
  const cloud = cloudBy.get(rungsHeld[0])!;
  const cloudH = cloud.yMax - cloud.yMin, cloudCy = (cloud.yMax + cloud.yMin) / 2;
  // The mesh as the rest camera sees it: its top and low rows (the fit's own measure, for the readout).
  // Read once a mesh and kept: the readout asks at each reading, and a mesh's points never move (MEASURED Dec 28, 2026, dev build: 172 ms of a first page's 12 s went here).
  const rowsSeen = new WeakMap<THREE.BufferGeometry, number[]>();
  const seenRows = (g: THREE.BufferGeometry): number[] => {
    const held = rowsSeen.get(g);
    if (held) return [...held];
    const at = g.getAttribute('position'); let top = 1e9, low = -1e9;
    for (let n = 0; n < at.count; n++) { const row = fitOf.horizonY - (fitOf.focalPx * (at.getY(n) - fitOf.camHeightM)) / (fitOf.distanceM - at.getZ(n)); top = Math.min(top, row); low = Math.max(low, row); }
    rowsSeen.set(g, [top, low]);
    return [top, low];
  };
  const meshAt = (at: Level) => ({ outline: cloudBy.get(rungsAt(at)[0])!, mirror: cloudBy.get(rungsAt(at)[1])!, others: cloudBy.get(rungsAt(at)[2])! });
  let meshNow = meshAt(level);
  const noiseMade = noiseFirst.get(seed);
  const noise = noiseMade ? noiseMade.clone() : buildNoise(seed);
  if (!noiseMade) noiseFirst.set(seed, noise);

  // Slots.
  // The count at a level: how many slots the list holds for it, and how many of them are in use. A drop's birth and
  // its being in use are told by its list's own length, so a level's drops are its own list's and no other's: a page
  // holds one list for each length its three levels name (one on Desktop, two with the phone's curtain), all from the
  // start, and a step of level hands over the list in hand with the count in use (`relevel`); it builds none.
  const countAt = (level: Level) => {
    const countK = RAIN.layoutCount[layout] * RAIN.levelCount[level];
    return { list: Math.round(RAIN.bornPerShownSecond * loopSec * Math.max(1, countK)), inUse: Math.round(RAIN.bornPerShownSecond * loopSec * countK) }; // a layout may hold more than the table's (the phone's curtain)
  };
  const slotsBy = new Map([...new Set(levelsHeld.map((at) => countAt(at).list))].map((count) => [count, buildSlots(seed, count, lobes, GLASS.smoothK, RAIN, MOTION.g, RAIN.S, RAIN.rate.poolMmH)]));
  type Slots = ReturnType<typeof buildSlots>;
  let slotCount = countAt(level).list, slots: Slots = slotsBy.get(slotCount)!;
  let slotsInUse = countAt(level).inUse;
  // The list a count in use is of (a count in use names its list: both are the table's count times the level's share).
  const listOf = new Map(levelsHeld.map((at) => [countAt(at).inUse, countAt(at).list]));
  // One of a thing for each count in use among the levels held (two on a page: `high` and `medium` share theirs).
  const inUseHeld = [...new Set(levelsHeld.map((at) => countAt(at).inUse))];
  const byInUse = <T>(make: (inUse: number) => T) => new Map(inUseHeld.map((inUse) => [inUse, make(inUse)]));

  // The light: the sky's own holders (the sun's colour after the air and the three fills), written once a frame by
  // `setSky` after the sun is placed; beside them this pipeline's own sun direction, loop share, noise and deep water.
  const sunDir = new THREE.Vector3();
  const skyU = skyUniforms();
  const nearU = nearUniforms(); // the sky's: the small lights of the scene that light() reads, one object for every material, dark until written
  const nearDesks = nearBook(nearU); // the stated order of entry of those lights (./light/near.ts, Q45): each drawer writes its own group's share
  // The sky's panorama: drawn once a frame, read by the glass, the vapour, the rain and the crowns as one texture read.
  // The far sky and the sea's own mirror keep the sky by formula, per ray.
  const pano = createPanorama({ halfFloat: floatOk });
  const envU = { uSunDir: { value: sunDir }, uDeep: { value: v3(WATER.deep) }, uLoop: { value: 0 }, uVLoop: { value: 0 }, uNoise: { value: noise }, ...skyU, ...nearU, ...pano.uniforms };
  // The vapour's steps at a level: a capture's are its own at every level and every pixel ratio (one rule, read where the pipeline is made and at `relevel`).
  const stepsAt = (at: Level): number => (capture ? VAPOUR.steps.capture : VAPOUR.steps[layout] * VAPOUR.levelSteps[at]);
  let baseSteps = stepsAt(level);
  const model = new THREE.Matrix4();
  const invModel = new THREE.Matrix4();
  // The vapour's own uniforms come from its builder's call (src/world/vapour): its noise from the seed, its kind, its
  // numbers. The shape's (the lobes, the model, the union's roundness) stay here.
  const vapOwn = vapourUniforms({ seed, widthM: W, lowM: cloud.yMin, heightM: cloudH, kind: 'rainbow' });
  // With fault 152: the vapour's seeded textures (its noise, its blue tile) go to the card with the pipeline, not with
  // the first frame that draws a cloud's vapour.
  for (const held of Object.values(vapOwn)) if (held.value instanceof THREE.Texture) renderer.initTexture(held.value);
  const vapU = {
    uLobe: { value: lobes.map((L) => new THREE.Vector4(L[0], L[1], L[2], L[3])) }, uInvModel: { value: invModel }, uLobeK: { value: GLASS.smoothK },
    ...vapOwn,
  };
  const hover = new THREE.Vector3(cloudH * MOTION.hoverShare, 0.13, 0);
  // How the cloud stands off its staged place at a share of the loop: the rise and the turn `state` writes into its model (the same two lines), for a reader that needs them before `state` runs (`vapourFrame.sunBall`).
  const cloudStood = (loop: number) => ({ liftM: hover.x * Math.sin(2 * Math.PI * (loop + hover.y)), turnRad: rad(MOTION.turnDeg) * Math.sin(2 * Math.PI * (loop + hover.y - 0.25)) });
  const ringRect = new THREE.Vector3(0, 0, RINGS.squareM);
  // The stamps are made about the sculpture's axis; the water reads them where the rain stands (ringRect's x and z,
  // set each frame from the rain object's place), so the rings land under the rain with no stamp made again.
  const ringStampRect = new THREE.Vector3(0, 0, RINGS.squareM);
  const slotU = {
    uLoopSec: { value: loopSec }, uS: { value: RAIN.S }, uHang: { value: RAIN.hangShownS }, uG: { value: MOTION.g },
    uLeanK: { value: new THREE.Vector2() }, uCount: { value: slotsInUse }, uHover: { value: hover },
  };
  const ownMats: THREE.ShaderMaterial[] = []; // every material the pipeline itself makes, in the order made: the door's list (`warm`)
  const mat = (o: THREE.ShaderMaterialParameters) => { const m = new THREE.ShaderMaterial(o); m.toneMapped = false; ownMats.push(m); return m; };
  const PREMUL_FACTORS = { blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
  const PREMUL = { blending: THREE.CustomBlending, ...PREMUL_FACTORS, transparent: true };
  const quad = new THREE.PlaneGeometry(2, 2);
  const unit = rainCard();
  const single = (mesh: THREE.Mesh) => { const s = new THREE.Scene(); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; s.add(mesh); return s; };

  // Sky and sea.
  const windTo = rad(kind.windFromDeg + 180 - kind.headingDeg);
  const crestSide = Math.sin(windTo) * Math.cos(windTo) < 0 ? -1 : 1; // the water's: the side the short crests turn to is the waves' own, the side on which a face's turn across the view adds to its turn along it (./water/settings.ts, crestAcross)
  const trainsOf = (l: Layout) => waveTrains(windTo, loopSec, seed, MOTION.g, MOTION.S, WATER.slopeFall[l], [WATER.swellM[l], ...WATER.longestM.slice(1)]), trains = trainsOf(layout);
  // The open sea's slope: both sets of waves summed each frame into one tiling texture with its smaller copies.
  const seaLevels = Math.round(Math.log2(WATER.tilePx)) + 1, perSet = Math.floor(WATER.trains / WATER.tileM.length);
  const rtSea = new THREE.WebGLRenderTarget(WATER.tilePx, WATER.tilePx, { type: floatOk ? THREE.HalfFloatType : THREE.UnsignedByteType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, colorSpace: THREE.NoColorSpace });
  // Row 340: the sea's waves are a layout's own list. Each layout's list is made once, when a change of size first asks for it, with the slope each of its sets loses at each level; at rest the list drawn is this layout's own.
  const seaLists = new Map<Layout, { a: THREE.Vector4[]; pa: number[]; b: THREE.Vector4[]; pb: number[]; lostA: number[]; lostB: number[] }>();
  const seaList = (l: Layout) => { let own = seaLists.get(l); if (!own) { const of = l === layout ? trains : trainsOf(l), set = (n: number) => of.filter((t) => t.set === n); own = { a: set(0).map((t) => new THREE.Vector4(t.m, t.n, t.slope, t.turns)), pa: set(0).map((t) => t.phase), b: set(1).map((t) => new THREE.Vector4(t.m, t.n, t.slope, t.turns)), pb: set(1).map((t) => t.phase), lostA: lostByLevel(of, 0, seaLevels), lostB: lostByLevel(of, 1, seaLevels) }; seaLists.set(l, own); } return own; };
  const seaOwn = seaList(layout);
  const relayA = Array.from({ length: perSet }, () => new THREE.Vector4()), relayPh = new Array<number>(perSet).fill(0); // the long set as the relay hands it over (./water/reflow.ts)
  const seaMat = mat({
    vertexShader: FULLSCREEN_VERT, fragmentShader: seaTileFrag(perSet), depthTest: false, depthWrite: false,
    uniforms: { uSeaLoop: envU.uLoop, uSeaA: { value: seaOwn.a }, uSeaPhA: { value: seaOwn.pa }, uSeaB: { value: seaOwn.b }, uSeaPhB: { value: seaOwn.pb }, uSeaCalm: { value: 1 } }, // uSeaCalm, the water's: the swell's share under reduced motion (./water/reduced.ts)
  });
  const sSea = single(new THREE.Mesh(quad, seaMat));
  const standNear = config.camera.plates?.[layout]?.distanceM ?? camCfg.distanceM;
  // The water's: the bow's foot for the sea, read from the world's `bowFoot` (read only) at the moment the sea is
  // drawn. `bowFoot` is set in `state()`, which a frame runs after `setCameras`: a value set there would be the
  // frame before's, and a frame drawn alone would differ from the same frame drawn in a row.
  const bowFootAt = new THREE.Vector4(0, 0, 0, 0);
  const bowFootRead = { get value() { return bowFootAt.set(bowFoot.x, bowFoot.z, bowFoot.widthM, bowFoot.strength); } };
  const bgMat = mat({
    vertexShader: FULLSCREEN_VERT, fragmentShader: backgroundFrag(seaLevels, WATER.footTaps[layout], WATER.steepCam.hueBy[layout]), depthTest: false, depthWrite: false,
    uniforms: { ...envU, uMirrorDepth: { value: mirrorDepth }, uMirrorNearFar: { value: new THREE.Vector2(CAMERA_NEAR_M, CAMERA_FAR_M) }, uRes: { value: new THREE.Vector2(width, height) }, uCam: { value: new THREE.Vector3(focal, axisX, horizonY) }, uCamPos: { value: cam.position }, uInvProj: { value: cam.projectionMatrixInverse }, uCamWorld: { value: cam.matrixWorld }, uPix: { value: 1 / (focal * pr) }, uRings: { value: rtRings.texture }, uMirror: { value: rtMirror.texture }, uRingRect: { value: ringRect }, uSea: { value: rtSea.texture }, uSeaCalm: seaMat.uniforms.uSeaCalm, uTile: { value: new THREE.Vector4(1 / WATER.tileM[0], 1 / WATER.tileM[1], WATER.tileM[0] / WATER.tilePx, WATER.tileM[1] / WATER.tilePx) }, uLostA: { value: seaOwn.lostA }, uLostB: { value: seaOwn.lostB }, uPlates: { value: plateDiscs([], WATER.platesMost).map((d) => new THREE.Vector4(...d)) }, uPlateHere: { value: new Float32Array(WATER.platesMost) }, uStand: { value: new THREE.Vector4(standNear, camCfg.distanceM, WATER.standBlend[0], WATER.standBlend[1]) }, uCrest: { value: WATER.crestAcross[layout] * crestSide }, uStreak: { value: 0 }, uHollowMost: { value: HOLLOW.depth }, uChop: { value: new THREE.Vector2(...WATER.chop[layout]) }, uSteepCam: { value: new THREE.Vector4(...WATER.steepCam.relief[layout], WATER.steepCam.crossBy[layout]) }, uSteepLight: { value: new THREE.Vector4(...WATER.steepCam.light[layout], Math.cos((WATER.steepCam.crossDeg * Math.PI) / 180), Math.sin((WATER.steepCam.crossDeg * Math.PI) / 180)) }, uSteep: { value: new THREE.Vector2(...WATER.steepFall[layout]) }, uSteepShape: { value: WATER.steepShape[layout] }, uSkyLow: { value: WATER.skyLow[layout] }, uPlateSoft: { value: WATER.plateImageSoft }, uPlateDim: { value: new THREE.Vector3(WATER.plateImageDim, WATER.plateImageGlint[0], WATER.plateImageGlint[1]) }, uCloseSoft: { value: WATER.closeSoft }, uSwell: { value: new THREE.Vector4(WATER.closeSwell.timesLonger, WATER.closeSwell.gain, Math.cos(THREE.MathUtils.degToRad(WATER.closeSwell.turnDeg)), Math.sin(THREE.MathUtils.degToRad(WATER.closeSwell.turnDeg))) }, uSwellAt: { value: new THREE.Vector2(...WATER.closeSwell.offsetM) }, uStorm: { value: 0 }, uStormLook: { value: new THREE.Vector4(0, 0, 0, 0) }, uTube: { value: new THREE.Vector4(0, 1, 0, 0) }, uTubeLook: { value: new THREE.Vector2(0, TUBE.goldNone) }, uTubeY: { value: new Float32Array(TUBE.knots) }, uCloseCrest: { value: WATER.closeCrest * crestSide }, uHorizonSoft: { value: WATER.horizonSoft[layout] }, uHorizonCurve: { value: WATER.horizonCurve[layout] }, uFarLift: { value: new THREE.Vector3(0, WATER.farLift.wholeTo, WATER.farLift.noneBy) }, uFarPatch: { value: new THREE.Vector4(...farPatchAxes(windTo)) }, uCloseChop: { value: new THREE.Vector2(...WATER.closeChop) }, uClose: { value: new THREE.Vector3(camCfg.distanceM, ...WATER.closeNear) }, uSkySpan: { value: WATER.skySpan[layout] }, uHorizonRow: { value: new THREE.Vector3(...WATER.horizonRow[layout], WATER.horizonRowUp) }, uHorizonWarm: { value: new THREE.Vector3(Math.atan(WATER.horizonRowWarm[0]), Math.atan(WATER.horizonRowWarm[1]), WATER.horizonRowCool) }, uBoltFoot: { value: new THREE.Vector4(0, 0, 0, 0) }, uIcePlate: { value: new THREE.Vector4(0, 0, 0, 0) }, uPans: { value: new THREE.Vector3(0, 0, 0) }, uDeep: { value: v3(WATER.deep) }, uDeepFar: { value: v3([0, 0, 0]) }, uSlush: { value: new THREE.Vector4(0, 0, 0, 0) }, uPadSize: { value: slushWhole() }, uBowFoot: bowFootRead, uSkyAcross: { value: 0 }, uPaw: { value: new THREE.Vector2(0, 0) }, uSwellLow: { value: 0 }, uSkyLift: { value: WATER.skyLift[layout] }, uFootBy: { value: WATER.footSoftBy[layout] }, uTapFold: { value: 0 }, uColumnDim: { value: WATER.columnDim[layout] }, uOwnTall: { value: WATER.columnOwn.tallShare[layout] }, uRow: { value: new THREE.Vector2(0, 0) }, uMirrorGrid: { value: new THREE.Vector2(0, 0) } },
  });
  bgMat.uniforms.uTight = { value: 0 }; // the small things' line (Tonight's hours' tight images; ./water/stand.ts, standTight), on its own line so the line above stays the water's whole
  bgMat.uniforms.uTightFoot = { value: new THREE.Vector3(0, WATER.tightFoot.band[0], WATER.tightFoot.band[1]) }; // the water's line (Dec 12, 2026): a detail page's tight image, quiet under the interface's rows (./water/stand.ts, standFoot; ./water/settings.ts, tightFoot)
  bgMat.uniforms.uTightMost = { value: 0 }; // the water's line (Dec 12, 2026): on Week the pillars' image holds no light above a ceiling (./water/settings.ts, tightFoot.weekMost)
  bgMat.uniforms.uSlab = { value: 0 }; bgMat.uniforms.uSlabEdge = { value: new THREE.Vector4(0, 0, 0, 0) }; // the water's line (Dec 12, 2026): how far the storm's slab is here (./water/stand.ts, standSlab)
  const sBg = single(new THREE.Mesh(quad, bgMat));
  // The water's: the glitter's spots (./water/sunny.ts), one draw of cards in the front pass, added light; drawn only while a frame's ball lights them.
  const glitterGeo = new THREE.InstancedBufferGeometry();
  glitterGeo.index = quad.index; glitterGeo.setAttribute('position', quad.attributes.position); glitterGeo.setAttribute('aSpot', new THREE.InstancedBufferAttribute(glitterSpots(), 3)); glitterGeo.instanceCount = SUNNY_GLITTER.count;
  const glitterMat = mat({ vertexShader: GLITTER_VERT, fragmentShader: GLITTER_FRAG, depthWrite: false, ...PREMUL,
    uniforms: { uSea: bgMat.uniforms.uSea, uTile: bgMat.uniforms.uTile, uGlitter: { value: new THREE.Vector4(0, 1, 0, 0) }, uGlitterAt: { value: new THREE.Vector4() }, uGlitterPx: { value: new THREE.Vector3() }, uGlitterTint: { value: new THREE.Vector3(1, 1, 1) }, uGlitterGrey: { value: 0 } } });
  const sGlitter = single(new THREE.Mesh(glitterGeo, glitterMat));

  // Glass: one code path, three routes of its own.
  // The touch is the large sculpture's alone here: these three stand on its own material and not in the published
  // set, so a dressed body is at rest until its own drawer hands it its own.
  const touchU = { uTouchRim: { value: 0 }, uTouchRing: { value: new THREE.Vector4(0, 0, 0, 0) }, uTouchWide: { value: 0 } };
  // The sculpture's arrival (WorldArrival: how far its glass is clear, its opacity), on its own two materials and not
  // in the published set. Whole at rest: the materials then draw without a blend, as before.
  const arrivalU = { uArrival: { value: new THREE.Vector3(1, 1, GLASS.arrival.spread) } };
  const glassU = {
    ...envU, ...vapU, uBehind: { value: rtBehind.texture }, uBack: { value: rtBack.texture }, uRT: { value: rtSize }, uViewProj: { value: viewProj },
    uRimTint: { value: new THREE.Vector3(...GLASS.rimTint) },
    uLineHue: { value: new THREE.Vector4(GLASS.lineHue.share, GLASS.lineHue.sun, GLASS.lineHue.toward[0], GLASS.lineHue.toward[1]) }, uLineHueDark: { value: GLASS.lineHue.dark }, uSunCoreSeam: { value: GLASS.sunCore.seam },
    uRimFacing: { value: new THREE.Vector2(...GLASS.rimFacing) }, uRimLit: { value: rimLitOf(GLASS.rimLit.share) }, uRimLitGain: { value: GLASS.rimLit.gain }, uRimFar: { value: new THREE.Vector4(...GLASS.rimFar.rgb, GLASS.rimFar.share) },
    uRing: { value: new THREE.Vector2(GLASS.ring.white, GLASS.ring.share) },
    uNight: { value: 1 }, // the night share of a fixed light (GLASS.night), written each frame beside uRing
    uNightWisp: { value: 1 }, // the same for the pillar's wisp, by its own power (GLASS.night.wisp)
    uHollowEdge: { value: new THREE.Vector2(GLASS.hollowEdge.px, GLASS.hollowEdge.most) },
    uWall: { value: GLASS.wallShare }, uFloorM: { value: GLASS.floorM }, uWallM: { value: GLASS.wallM }, uSeam: { value: new THREE.Vector3(GLASS.seamM, GLASS.seamBehindM[0], GLASS.seamBehindM[1]) }, uSeamMass: { value: new THREE.Vector3(GLASS.seamMass.wall, GLASS.seamMass.floor, GLASS.seamMass.inner) }, uIor: { value: GLASS.ior }, uSunLine: { value: new THREE.Vector4(GLASS.sunLine.gain, GLASS.sunLine.tight, GLASS.sunLine.turn, GLASS.sunLine.sharp) }, uSunShares: { value: new THREE.Vector4(GLASS.sunLine.first, GLASS.sunLine.wall, GLASS.sunLine.second, GLASS.sunLine.floor) }, uSkyLine: { value: new THREE.Vector4(GLASS.skyLine.gain, GLASS.skyLine.wall, GLASS.skyLine.second, GLASS.skyLine.inside) }, uSeamLine: { value: GLASS.seamLine }, uRadiusBlend: { value: GLASS.radiusBlendM }, uLens: { value: new THREE.Vector4(GLASS.lens.roundM, GLASS.lens.share, GLASS.lens.from, GLASS.lens.to) }, uCrease: { value: new THREE.Vector2(GLASS.crease[0], GLASS.crease[1]) }, uCurve: { value: new THREE.Vector3(GLASS.curveStepM, GLASS.curveShare[0], GLASS.curveShare[1]) }, uFold: { value: new THREE.Vector3(GLASS.fold.reach, GLASS.fold.sky, GLASS.fold.sun) }, uFoldLine: { value: new THREE.Vector3(GLASS.fold.lineM, GLASS.fold.lineTo[0], GLASS.fold.lineTo[1]) }, uFoldThird: { value: new THREE.Vector2(GLASS.fold.third[0], GLASS.fold.third[1]) }, uFoldOwn: { value: new THREE.Vector4(GLASS.fold.own.gain, GLASS.fold.own.lineM, GLASS.fold.own.toM[0], GLASS.fold.own.toM[1]) }, uFoldUp: { value: new THREE.Vector2(GLASS.fold.own.up[0], GLASS.fold.own.up[1]) }, uMelt: { value: new THREE.Vector4(GLASS.melt.roundM, GLASS.melt.reach * GLASS.melt.roundM, GLASS.melt.open[0], GLASS.melt.open[1]) }, uMeltShare: { value: new THREE.Vector2(GLASS.melt.share, GLASS.melt.lines) }, uMeltRow: { value: new THREE.Vector4(GLASS.melt.row[0], GLASS.melt.row[1], GLASS.melt.openOneRow[0], GLASS.melt.openOneRow[1]) }, uSeamThrough: { value: GLASS.seamThrough }, uSeamFace: { value: GLASS.seamFace }, uSkyDome: { value: new THREE.Vector3(GLASS.skyLine.lod, GLASS.skyLine.lift, GLASS.skyLine.domeLift) }, uLineFirst: { value: new THREE.Vector4(GLASS.lineFirst.from, GLASS.lineFirst.soft, GLASS.lineFirst.to, GLASS.lineFirst.toSoft) }, uFaceClear: { value: new THREE.Vector3(GLASS.faceClear.gain, GLASS.faceClear.to, GLASS.faceClear.soft) }, uWallBehind: { value: GLASS.wallBehind }, uLineShares: { value: new THREE.Vector3(GLASS.lineFirst.floor, GLASS.lineFirst.shoulder, GLASS.linePeak.plateau) }, uLinePeak: { value: new THREE.Vector3(GLASS.linePeak.to, GLASS.linePeak.soft, GLASS.sunLine.band) }, uSunWide: { value: new THREE.Vector2(GLASS.sunLine.bandTo, GLASS.sunLine.bandSoft) }, uSunFar: { value: new THREE.Vector3(GLASS.sunLine.far, GLASS.sunLine.farTight, GLASS.sunLine.farShoulder) }, uSunFill: { value: new THREE.Vector3(GLASS.sunLine.farFill, GLASS.sunLine.farReach, GLASS.sunLine.farFillTight) }, uSunCore: { value: new THREE.Vector4(GLASS.sunCore.gain, 1 / (rad(GLASS.sunCore.halfDeg) * rad(GLASS.sunCore.halfDeg)), 1 / (GLASS.sunCore.reach * GLASS.sunCore.reach), GLASS.sunCore.tight) }, uSunCoreLift: { value: GLASS.sunCore.lift }, uSunCoreAt: { value: new THREE.Vector2(GLASS.sunCore.at, GLASS.sunCore.end) }, uSeamOut: { value: new THREE.Vector4(GLASS.seamOut.past, GLASS.seamOut.moreM, GLASS.seamOut.walls[0], GLASS.seamOut.walls[1]) }, uSeamSoft: { value: GLASS.seamOut.softPx }, uFaceSky: { value: new THREE.Vector4(GLASS.faceSky.lod, GLASS.faceSky.gain, GLASS.faceSky.middle, GLASS.faceSky.tight) }, uFaceLook: { value: new THREE.Vector4(GLASS.faceLook.forward, GLASS.faceLook.low, GLASS.faceLook.rise, GLASS.faceLook.back) }, uFaceSun: { value: new THREE.Vector3(GLASS.faceSun.gain, GLASS.faceSun.tight, GLASS.faceSun.rim) }, uLineBreak: { value: new THREE.Vector4(GLASS.lineBreak.share, GLASS.lineBreak.scale, GLASS.lineBreak.from, GLASS.lineBreak.to) }, uFaceWall: { value: new THREE.Vector2(GLASS.faceLook.wall, GLASS.faceSun.wall) }, uFaceUnder: { value: new THREE.Vector2(GLASS.faceLook.under, GLASS.faceLook.seam) }, uFaceBand: { value: new THREE.Vector4(GLASS.faceBand.gain, GLASS.faceBand.to, GLASS.faceBand.soft, GLASS.faceBand.side) }, uWallLens: { value: new THREE.Vector2(GLASS.wallLens.bend, GLASS.wallLens.own) }, uWallPool: { value: new THREE.Vector4(GLASS.wallPool.low, GLASS.wallPool.top, GLASS.wallPool.swell, GLASS.wallPool.leanPerM) }, uWallWave: { value: new THREE.Vector4(...GLASS.wallWave) }, uWallTurn: { value: new THREE.Vector2(GLASS.wallTurn.refM, GLASS.wallTurn.share) }, uBody: { value: new THREE.Vector2(cloud.yMin, cloudH) }, uSkyThere: { value: GLASS.skyLine.lodThere }, uSkyUnder: { value: GLASS.skyLine.underFloor }, uSkyFace: { value: new THREE.Vector2(GLASS.skyLine.side, GLASS.skyLine.under) }, uLineWall: { value: new THREE.Vector4(...GLASS.lineWall) }, uLineSecond: { value: new THREE.Vector2(GLASS.lineSecond.at, GLASS.lineSecond.width) }, uSunGlint: { value: new THREE.Vector2(GLASS.sunGlint.gain, GLASS.sunGlint.tight) }, uSheen: { value: GLASS.sheen }, uInner: { value: GLASS.innerMirror }, uNormalStep: { value: GLASS.normalStepM }, uModel: { value: model }, uReach: { value: route === 'single' ? GLASS.singleReachM : GLASS.reachM }, uSplit: { value: GLASS.rimSplit }, uAbsorb: { value: v3(GLASS.absorbPerM) }, uVSteps: { value: baseSteps },
  };
  // The large cloud's own wall by layout (GLASS.wallBy), on its own materials and not in the published set: the
  // small bodies keep the shared numbers.
  const wallBy = GLASS.wallBy[layout]; const wallPeak = wallBy.linePeak ?? GLASS.linePeak; const wallSky = wallBy.sky ?? GLASS.skyLine;
  const cloudWallU = {
    uNearLine: { value: new THREE.Vector2() }, // lightning on the wall's lines: set by the frame, 0 while no flash gives light
    // the large cloud's own sun line where its layout names one (GLASS.wallBy.sun): in place of the shared two
    uSunLine: { value: new THREE.Vector4(wallBy.sun?.gain ?? GLASS.sunLine.gain, wallBy.sun?.tight ?? GLASS.sunLine.tight, GLASS.sunLine.turn, GLASS.sunLine.sharp) }, uSunShares: { value: new THREE.Vector4(wallBy.sun?.first ?? GLASS.sunLine.first, wallBy.sun?.wall ?? GLASS.sunLine.wall, GLASS.sunLine.second, GLASS.sunLine.floor) },
    uFarHeart: { value: new THREE.Vector4(GLASS.farHeart.gain, 1 / (rad(GLASS.farHeart.halfDeg) * rad(GLASS.farHeart.halfDeg)), GLASS.farHeart.lift, GLASS.farHeart.tight) }, // the far rim's heart (GLASS.farHeart): the large cloud's wall alone
    uSunFar: { value: new THREE.Vector3(GLASS.sunLine.far, GLASS.cloudFar.tight, GLASS.sunLine.farShoulder) }, uSunFarLift: { value: GLASS.cloudFar.lift }, // the large cloud's own far line (GLASS.cloudFar): in place of the shared one
    uWallUnder: { value: new THREE.Vector4(GLASS.wallUnder.floor, 1, GLASS.wallUnder.facing[0], GLASS.wallUnder.facing[1]) }, // the large cloud's lower floor of sky under the body (GLASS.wallUnder)
    uNearFill: { value: new THREE.Vector4(GLASS.nearFill.outer, GLASS.nearFill.inner, GLASS.nearFill.facing[0], GLASS.nearFill.facing[1]) }, uNearFillAt: { value: new THREE.Vector4(GLASS.nearFill.at[0], GLASS.nearFill.at[1], GLASS.nearFill.at[2], GLASS.nearFill.at[3]) }, // the large cloud's pale fill of the wall on the sun's side (GLASS.nearFill)
    uClearBlue: { value: 0 }, // the clear body's blue (GLASS.clearBlue), by the height of the sun: written each frame
    uLineSecond: { value: new THREE.Vector2(wallBy.second?.at ?? GLASS.lineSecond.at, wallBy.second?.width ?? GLASS.lineSecond.width) }, // the large cloud's own second line where its layout names one
    uLineFirst: { value: new THREE.Vector4(wallBy.first?.from ?? GLASS.lineFirst.from, wallBy.first?.soft ?? GLASS.lineFirst.soft, GLASS.lineFirst.to, GLASS.lineFirst.toSoft) }, // and its own first line
    uLineWall: { value: new THREE.Vector4(...(wallBy.lineWall ?? GLASS.lineWall)) }, uWallCarve: { value: new THREE.Vector3(wallBy.carve?.count ?? 0, wallBy.carve?.depth ?? 0, wallBy.carve?.sharp ?? 1) },
    uLineShares: { value: new THREE.Vector3(wallBy.floor ?? GLASS.lineFirst.floor, GLASS.lineFirst.shoulder, wallPeak.plateau) }, uWallLayers: { value: new THREE.Vector4(wallBy.layers?.count ?? 0, wallBy.layers?.share ?? 0, wallBy.layers?.sharp ?? 1, wallBy.layers?.sun ?? 0) }, uWallLayersAt: { value: new THREE.Vector2(...(wallBy.layers?.span ?? [0, 1])) }, uLinePeak: { value: new THREE.Vector3(wallPeak.to, wallPeak.soft, GLASS.sunLine.band) },
    uSkyLine: { value: new THREE.Vector4(GLASS.skyLine.gain, wallSky.wall, wallSky.second, GLASS.skyLine.inside) }, uSeed: { value: seedsOf(lobes) }, uSeedLook: { value: new THREE.Vector4(GLASS.seeds.gain, GLASS.seeds.fill, GLASS.seeds.overMass, GLASS.seeds.sun) }, uLineWarm: { value: new THREE.Vector4(GLASS.lineWarm.share, GLASS.lineWarm.span[0], GLASS.lineWarm.span[1], GLASS.lineWarm.gain) }, uRimFacing: { value: new THREE.Vector2(...(wallBy.facing ?? GLASS.rimFacing)) }, uWallLens: { value: new THREE.Vector2(wallBy.lookBend ?? GLASS.wallLens.bend, GLASS.wallLens.own) },
  };
  const routeId = ({ full: 0, light: 1, single: 2 } as Record<string, number>)[route] ?? 0;
  // The large cloud's vapour at a share of the frame's size (METHOD part 2 and 16; the share is the vapour's number,
  // VAPOUR.halfSize, by layout, and its own for a capture). Under 1, the glass does not march where it stands: the
  // march is drawn first into a smaller target from the same start on the inner wall and the same bent ray (the glass's
  // own text with the march alone as its answer), with a second target that keeps how far each start lies, and the
  // glass lays the two up with the vapour's `vapourLift`. At 1, or where the device keeps no float targets (the key
  // needs them), or on a route that draws its vapour into the picture behind, there are no such targets.
  const halfShare = capture ? ((VAPOUR.halfSize as { capture?: number }).capture ?? 1) : VAPOUR.halfSize[layout];
  const vapourHalf = halfShare < 1 && floatOk && (route === 'full' || route === 'light');
  const halfPx = (): [number, number] => [Math.max(2, Math.round(rtW * halfShare)), Math.max(2, Math.round(rtH * halfShare))];
  const rtVapourHalf = vapourHalf ? mkRT(...halfPx(), true, THREE.NearestFilter) : null;
  const rtVapourKey = vapourHalf ? mkRT(...halfPx(), true, THREE.NearestFilter) : null;
  // Fault 152: the two are made with the pipeline, as the mirror is, not by the first frame that draws a cloud's vapour
  // (a page opened on a screen with no sculpture, the Map, made them and their two depth buffers later, by need).
  if (rtVapourHalf && rtVapourKey) { renderer.initRenderTarget(rtVapourHalf); renderer.initRenderTarget(rtVapourKey); }
  const halfU = {
    uVHalf: { value: rtVapourHalf ? rtVapourHalf.texture : null }, uVHalfKey: { value: rtVapourKey ? rtVapourKey.texture : null },
    uVHalfSize: { value: new THREE.Vector2(...halfPx()) }, uVHalfRef: { value: 0 },
  };
  const glassMat = mat({ vertexShader: GLASS_VERT, fragmentShader: glassFrag(routeId, layout === 'desktop', 'shell', true, { ...(vapourHalf ? { vapour: 'lift' as const } : {}), outlinePx: GLASS.outlineCoverPx, arrival: true }), uniforms: { ...glassU, ...cloudWallU, ...touchU, ...arrivalU, ...halfU }, ...PREMUL_FACTORS });
  const halfMarchMat = vapourHalf ? mat({ vertexShader: GLASS_VERT, fragmentShader: glassFrag(routeId, false, 'shell', true, { vapour: 'march', arrival: true }), uniforms: { ...glassU, ...cloudWallU, ...arrivalU, ...halfU } }) : null;
  const halfKeyMat = vapourHalf ? mat({ vertexShader: GLASS_VERT, fragmentShader: glassFrag(routeId, false, 'shell', true, { vapour: 'key', arrival: true }), uniforms: { ...glassU, ...cloudWallU, ...arrivalU, ...halfU } }) : null;
  const glassMirrorMat = mat({ vertexShader: GLASS_VERT, fragmentShader: glassFrag(1, false, 'shell', true, { arrival: true }), side: THREE.BackSide, uniforms: { ...glassU, ...cloudWallU, ...arrivalU, uVSteps: { value: Math.max(8, Math.round(baseSteps / 2)) } }, ...PREMUL_FACTORS });
  const backMat = mat({ vertexShader: GLASS_VERT, fragmentShader: BACK_FRAG, side: THREE.BackSide });
  const vapMat = mat({ vertexShader: GLASS_VERT, fragmentShader: VAPOUR_FRAG, uniforms: { ...envU, ...vapU, uVSteps: { value: baseSteps } }, depthTest: false, depthWrite: false, ...PREMUL });
  const cloudMesh = new THREE.Mesh(meshNow.outline.geometry, glassMat);
  const sCloud = single(cloudMesh);

  // Rain and crowns: a count's own slot list. A draw holds only the slots in use (`slotInUse`: spread through the loop), in the
  // list's order, and of them only the ones `keep` names; set here, where the layout is known, never by the frame.
  // The list is cut by birth into runs (./weather/flight.ts): one geometry a run, drawn in the list's order.
  // `parts`: how many runs (the rain's own number where a call names none; the sea's crowns name theirs, ./water/cost.ts).
  // The numbers (which slots, the cut, each run's share of the two attributes) are ./weather/picks.ts's: made there,
  // or on a page taken from what its worker made ahead of this making (./prebuild.ts, `flightPickAsks`).
  const inst = (base: THREE.BufferGeometry, inUse: number, keep: PickKeep = null, parts: number = RAIN.flight.parts) => {
    const count = listOf.get(inUse)!, slots = slotsBy.get(count)!; // the count's own list, whichever is in hand
    return picksOf(slots, { inUse, count, keep, parts, triangles: markTriangles(base) }).map(({ part, a, b }) => {
      const g = new THREE.InstancedBufferGeometry();
      g.index = base.index; g.setAttribute('position', base.attributes.position);
      g.setAttribute('aSlot', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aSlot2', new THREE.InstancedBufferAttribute(b, 4));
      g.instanceCount = part.to - part.from; g.userData.part = part; return g;
    });
  };
  // A scene of the runs: before each draw only the runs that can hold a mark at the loop's phase are shown. A slot
  // shows a mark while its age lies from `fromS` to `toS` shown seconds; the loop's phase alone names the runs.
  const inFlight = (geos: THREE.InstancedBufferGeometry[], material: THREE.Material, fromS: number, toS: number) => {
    const s = new THREE.Scene();
    const meshes = geos.map((g, n) => { const m = new THREE.Mesh(g, material); m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = n; s.add(m); return m; });
    const from = fromS / loopSec - RAIN.flight.marginShare, to = toS / loopSec + RAIN.flight.marginShare;
    s.onBeforeRender = () => { for (const m of meshes) m.visible = partInFlight(m.geometry.userData.part as FlightPart, envU.uLoop.value, from, to); };
    return s;
  };
  // The longest and the shortest fall, in shown seconds (the longest with the hover's rise: `slotY0`).
  const fallS = (y: number) => Math.sqrt(2 * y / MOTION.g) / RAIN.S;
  // A list's highest bead and its shortest fall are the list's own and never change: read through the list once a list, not once an asking (three scenes a count ask).
  const beadMostOf = new Map<number, number>(), fallLeastOf = new Map<number, number>();
  const listsOnce = (held: Map<number, number>, count: number, read: (list: Slot[]) => number): number => { if (!held.has(count)) held.set(count, read(slotsBy.get(count)!.list)); return held.get(count)!; };
  const fallMostS = (inUse: number) => fallS(listsOnce(beadMostOf, listOf.get(inUse)!, (list) => list.reduce((m, sl) => Math.max(m, sl.beadY), 0)) + Math.abs(hover.x));
  const fallLeastS = (inUse: number) => listsOnce(fallLeastOf, listOf.get(inUse)!, (list) => list.reduce((m, sl) => Math.min(m, sl.fallShownS), Infinity));
  const rainGeo = byInUse((inUse) => inst(unit, inUse));
  const rainOwn = rainUniforms({ shutterS: MOTION.shutterS, minDrawPx: config.camera.minDrawPx, focalPx: focal / kFrame, pixelRatio: pr, layout, level, lean: slotU.uLeanK, bornM: bornMidM(slots.list) });
  const rainMat = mat({ vertexShader: RAIN_VERT, fragmentShader: RAIN_FRAG, side: THREE.DoubleSide, depthWrite: false, ...PREMUL, uniforms: { ...envU, ...slotU, ...rainOwn } });
  const sRainBy = byInUse((inUse) => inFlight(rainGeo.get(inUse)!, rainMat, 0, RAIN.hangShownS + fallMostS(inUse))); // a drop is drawn from its birth to its landing
  // The rain's mirror on the sea (the rain's lines): a share of the list, the heavier drops only. The sea's ripples break the image of a speck.
  const rainMirrorGeo = byInUse((inUse) => inst(unit, inUse, keepMirror()));
  const sRainMirrorBy = byInUse((inUse) => inFlight(rainMirrorGeo.get(inUse)!, rainMat, 0, RAIN.hangShownS + fallMostS(inUse)));
  const ringMat = mat({ vertexShader: RING_VERT, fragmentShader: RING_FRAG, side: THREE.DoubleSide, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true,
    uniforms: { uRingRect: { value: ringStampRect }, uReach: { value: v3(RINGS.reachM) }, uLife: { value: v3(RINGS.lifeS) }, uCrests: { value: v3(RINGS.crests) }, uHeight: { value: new THREE.Vector4(RINGS.heightAtM, RINGS.heightAtMm, RINGS.heightPow, RINGS.heightMostM) }, uClassMm: { value: new THREE.Vector2(...RINGS.classMm) }, uRingFade: { value: RINGS.fadeS }, uPix: bgMat.uniforms.uPix, uCamPos: bgMat.uniforms.uCamPos, uRingSpeed: { value: RINGS.speedMS }, uHollow: { value: new THREE.Vector4(CROWN.fromMm, HOLLOW.baseTimes * CROWN.lowR[1], HOLLOW.baseTimes * CROWN.tallR[1], CROWN.lifeS) }, uHollowDepth: { value: HOLLOW.depth }, uClose: bgMat.uniforms.uClose, uHollowShape: { value: new THREE.Vector2(HOLLOW.softShare, HOLLOW.towardEye) }, uCrestGap: { value: RINGS.crestGapM }, uRingPad: { value: RINGS.stampPadTexels * RINGS.squareM / ringPx } } });
  // The water's: the ring trains, one stamp for each landing of the rain that is still spreading (./water/rings.ts).
  // The list is the rain's own `landings`, made again only when the frame's lean changes.
  const ringData = new Float32Array(ringStampsMost(Math.max(...inUseHeld), loopSec, RAIN.S) * RING_STRIDE);
  const ringAttr = new THREE.InstancedBufferAttribute(ringData, RING_STRIDE); ringAttr.setUsage(THREE.DynamicDrawUsage);
  const ringGeo = new THREE.InstancedBufferGeometry();
  const seaCards = seaLight(layout, capture); // the water's: a live iPad or iPhone draws the stamps and the crowns as cards, the crowns in one run (./water/cost.ts)
  const ringShape = ringStampShape(seaCards); // the water's: the stamp's flat ring, so the calm disc inside a ring is not drawn
  ringGeo.setIndex(ringShape.index); ringGeo.setAttribute('position', new THREE.BufferAttribute(ringShape.position, 3)); ringGeo.setAttribute('aRing', ringAttr); ringGeo.instanceCount = 0;
  ringMat.uniforms.uRingOut = { value: ringShape.out }; ringMat.uniforms.uRingSeen = { value: 1 }; // D1411 (a head by D1449): the rain's rings fade with the leaving fall
  const sRing = single(new THREE.Mesh(ringGeo, ringMat));
  const feetRings = footRings(ringMat, ringGeo, loopSec, MOTION.S, layout), sFeet = single(feetRings.mesh); // the water's: the rings at the feet of what stands in the sea (./water/feet.ts)
  bgMat.uniforms.uBeadRing = { value: feetRings.bead }; // the water's line (Dec 12, 2026): the ring where Humidity's bead lands (./water/feet.ts, ./water/bead.ts)
  const rainFieldOwn = rainField(); bgMat.uniforms.uRainField = { value: rainFieldOwn.u }; bgMat.uniforms.uStrayRings = { value: rainFieldOwn.far }; // the water's line (Dec 12, 2026): the rings that leave the rain's field (./water/field.ts)
  bgMat.uniforms.uMud = { value: 0 }; bgMat.uniforms.uSwellClose = { value: new THREE.Vector2(...stormCloseSwell(null)) }; const shoreOwn = seaShore(); bgMat.uniforms.uShore = { value: shoreOwn.parts }; bgMat.uniforms.uShoreEnds = { value: shoreOwn.ends }; bgMat.uniforms.uShoreAt = { value: shoreOwn.at }; bgMat.uniforms.uShoreBy = { value: shoreOwn.by }; // the water's line (Dec 12, 2026): the surf at the coast the storm's slab ends at (./water/shore.ts)
  ringMat.uniforms.uBold = { value: 1 }; ringMat.uniforms.uPlates = bgMat.uniforms.uPlates; ringMat.uniforms.uRingAt = { value: ringRect }; // LAB r25 (not on main): the rain's own stamps may ring boldly; written after the feet's copy is made, which holds none of the three (0: no bold ring at a foot)
  let hits: Landing[] = [], hitsLean: [number, number] | null = null, ringsAt = -1;
  // The births of the frame (the rain's own, ./weather/births.ts): whole at rest. A ring is stamped only for a drop
  // that was born; while the births are not whole they change on a frame whose loop share stands, so the stamps are
  // made again then.
  let rainBirthsNow: RainBirths = BIRTHS_WHOLE;
  const ringsNow = () => {
    const lean = slotU.uLeanK.value, loop = envU.uLoop.value;
    feetRings.at(loop);
    const moved = hitsLean === null || hitsLean[0] !== lean.x || hitsLean[1] !== lean.y;
    if (moved) { hitsLean = [lean.x, lean.y]; hits = landings(slots.list, { loopS: loopSec, lean: hitsLean, g: MOTION.g, inUse: slotsInUse }); }
    if (!moved && ringsAt === loop && rainBirthsNow === BIRTHS_WHOLE) return;
    ringsAt = loop;
    ringGeo.instanceCount = ringStamps(rainBirthsNow === BIRTHS_WHOLE ? hits : hits.filter((hit) => slotBorn(slots.list[hit.id], loop, loopSec, rainBirthsNow)), loop, loopSec, RAIN.S, ringData);
    ringAttr.needsUpdate = true;
  };
  const cyl = crownTube();
  const crownMat = mat({ vertexShader: CROWN_VERT, fragmentShader: CROWN_FRAG, side: THREE.DoubleSide, depthWrite: false, ...PREMUL,
    uniforms: { ...envU, ...slotU, uBirths: rainOwn.uBirths, uPlace: rainOwn.uPlace, uLand: rainOwn.uLand, uCrownLife: { value: CROWN.lifeS }, uKept: rainOwn.uKept, uClose: { value: new THREE.Vector3(camCfg.distanceM, ...WATER.closeNear) }, uFallSeen: ringMat.uniforms.uRingSeen, uCrownLow: { value: new THREE.Vector4(CROWN.lowR[0], CROWN.lowR[1], CROWN.lowH[0], CROWN.lowH[1]) }, uCrownTall: { value: new THREE.Vector4(CROWN.tallR[0], CROWN.tallR[1], CROWN.tallH[0], CROWN.tallH[1]) }, uCrownNear: { value: 0 }, uCrownStill: { value: 0 }, uBoltFoot: bgMat.uniforms.uBoltFoot, uSwing: rainOwn.uSwing, uBurst: rainOwn.uBurst } }); // seam (pipeline): the crowns read the bolt's foot; seam (rain): the span's uniform, the rain's own object
  // The crowns' geometry holds only the drops that raise a crown (CROWN_VERT's own test on `aSlot.w`): about one slot in 15.
  // The water's: on a live page a level draws a share of them, the first of each run's own (./water/cost.ts); a capture draws all.
  const crownBase = seaCards ? unit.clone().scale(...SEA_COST.crownCard) : cyl;
  const crownGeo = byInUse((inUse) => crownsByLevel(inst(crownBase, inUse, keepCrown(), seaCards ? SEA_COST.crownRuns : undefined), capture));
  const sCrownBy = byInUse((inUse) => inFlight(crownGeo.get(inUse)!, crownMat, RAIN.hangShownS + fallLeastS(inUse), RAIN.hangShownS + fallMostS(inUse) + CROWN.lifeS / RAIN.S)); // a crown lives from its drop's landing
  // The rain's veil (the rain's lines): its oval column from the sea to the belly, drawn before the streaks' first run, so the marks stand on it.
  const veilMat = mat({ vertexShader: VEIL_VERT, fragmentShader: VEIL_FRAG, depthWrite: false, ...PREMUL, uniforms: { ...envU, ...rainOwn } });
  for (const s of [...sRainBy.values(), ...sRainMirrorBy.values()]) { const veil = new THREE.Mesh(cyl, veilMat); veil.frustumCulled = false; veil.renderOrder = -1; s.add(veil); } // in the mirror's own scene too
  // The fall in hand: the scenes of the count in use at the level in hand (`relevel` names them again).
  let sRain = sRainBy.get(slotsInUse)!, sRainMirror = sRainMirrorBy.get(slotsInUse)!, sCrown = sCrownBy.get(slotsInUse)!;
  // The count and the dress through a turn of layout (the lead's ruling of Dec 9, 2026, 10:23 PM MT). Each layout's list is its own, so for the
  // air's time and a crown's life after the turn the list of the layout left is drawn with its births stopped at the turn and the list in hand
  // with its births begun there (./weather/setup.ts, rainTurn); and the numbers the rain keeps by a layout's name go by the move's own share
  // (rainDress). The texts are the rain's and the crowns' own, so no program is made; the list left and its runs are made in the turn's frame.
  const dressOf = new Map<Layout, ReturnType<typeof rainUniforms>>();
  const dressFor = (of: Layout) => { if (!dressOf.has(of)) dressOf.set(of, rainUniforms({ shutterS: MOTION.shutterS, minDrawPx: config.camera.minDrawPx, focalPx: of === layout ? focal / kFrame : config.camera.focalPx[of], pixelRatio: pr, layout: of, level, lean: slotU.uLeanK })); return dressOf.get(of)!; };
  let left: { births: THREE.Vector4; rain: THREE.Scene; mirror: THREE.Scene; crown: THREE.Scene; geos: THREE.BufferGeometry[]; mats: THREE.Material[]; from: Layout } | null = null;
  const leftOf = (from: Layout) => {
    const k = RAIN.layoutCount[from] * RAIN.levelCount[level], count = Math.round(RAIN.bornPerShownSecond * loopSec * Math.max(1, k)), inUse = Math.round(RAIN.bornPerShownSecond * loopSec * k);
    if (!slotsBy.has(count)) slotsBy.set(count, buildSlots(seed, count, lobes, GLASS.smoothK, RAIN, MOTION.g, RAIN.S, RAIN.rate.poolMmH));
    if (!listOf.has(inUse)) listOf.set(inUse, count);
    const births = new THREE.Vector4(), own = { uBirths: { value: births }, uCount: { value: inUse } };
    const rainM = mat({ vertexShader: RAIN_VERT, fragmentShader: RAIN_FRAG, side: THREE.DoubleSide, depthWrite: false, ...PREMUL, uniforms: { ...rainMat.uniforms, ...own } });
    const crownM = mat({ vertexShader: CROWN_VERT, fragmentShader: CROWN_FRAG, side: THREE.DoubleSide, depthWrite: false, ...PREMUL, uniforms: { ...crownMat.uniforms, ...own } });
    const geo = inst(unit, inUse), mirrorGeo = inst(unit, inUse, keepMirror());
    const crowns = crownsByLevel(inst(crownBase, inUse, keepCrown(), seaCards ? SEA_COST.crownRuns : undefined), capture);
    const air = RAIN.hangShownS + fallMostS(inUse);
    return { births, rain: inFlight(geo, rainM, 0, air), mirror: inFlight(mirrorGeo, rainM, 0, air), crown: inFlight(crowns, crownM, RAIN.hangShownS + fallLeastS(inUse), air + CROWN.lifeS / RAIN.S), geos: [...geo, ...mirrorGeo, ...crowns], mats: [rainM, crownM], from };
  };

  // The bow: the sculpture's own, on an upright plane behind the glass (METHOD part 8, MOTION 3.6).
  const hasRing = layout !== 'desktop';
  const bowR = hasRing ? BOW.ring.radiusM : BOW.noRing.radiusShare * W;
  const bowU = { uBow: { value: new THREE.Vector4(0, 0, bowR, -BOW.planeBehindM) }, uBowArc: { value: new THREE.Vector4(BOW.edgeAngleRad, 1.5, BOW.bandShare, hasRing ? 1 : 0) }, uBowState: { value: new THREE.Vector4(1, BOW.strength, 0, 1) }, uBowHead: { value: new THREE.Vector4(0.5 * BOW.head.reachBands * BOW.bandShare * bowR, BOW.head.pointShare, BOW.head.grownByLit, BOW.head.fall) }, uBowHeadLight: { value: new THREE.Vector4(BOW.head.core, BOW.head.glow, BOW.head.alongShare, BOW.head.rimShare) }, uBowHeadCore: { value: BOW.head.coreFall }, uBowEdge: { value: BOW.edgeAngleRad }, uBowMark: { value: 0 }, uLoop: envU.uLoop };
  const bowMat = mat({ vertexShader: BOW_VERT, fragmentShader: BOW_FRAG, side: THREE.DoubleSide, depthTest: false, depthWrite: false, ...PREMUL, uniforms: bowU });
  const sBow = single(new THREE.Mesh(unit, bowMat));
  // The bow's mark for the sea (BOW.mark): the same quad and shader, depth only, drawn last into the mirror. It
  // writes no colour, so the mirror's picture is the same to the pixel with it and without it; where the cloud or a
  // plate stands nearer the depth stays theirs.
  const bowMarkMat = mat({ vertexShader: BOW_VERT, fragmentShader: BOW_FRAG, side: THREE.DoubleSide, colorWrite: false, depthTest: true, depthWrite: true, uniforms: { ...bowU, uBowMark: { value: BOW.mark.floor } } });
  const sBowMark = single(new THREE.Mesh(unit, bowMarkMat));
  // The ring of light of Cold (./light/halo.ts): one quad, light only, in `behind`.
  const haloU = { uHalo: { value: new THREE.Vector4(0, 0, 1, 0) }, uHaloReach: { value: COLD_HALO.reach }, uHaloLight: { value: new THREE.Vector4(COLD_HALO.ring, COLD_HALO.spots, COLD_HALO.dust, COLD_HALO.shimmer) }, uHaloForm: { value: new THREE.Vector4(COLD_HALO.fallIn, COLD_HALO.fallOut, COLD_HALO.spot, COLD_HALO.streak) }, uHaloDust: { value: new THREE.Vector4(COLD_HALO.cells, COLD_HALO.grain, COLD_HALO.off, COLD_HALO.on) }, uHaloState: { value: new THREE.Vector2(1, 1) }, uHaloSea: { value: COLD_HALO.seaFade }, uLoop: envU.uLoop };
  const sHalo = single(new THREE.Mesh(unit, mat({ vertexShader: HALO_VERT, fragmentShader: HALO_FRAG, side: THREE.DoubleSide, depthTest: false, depthWrite: false, ...PREMUL, uniforms: haloU })));
  // For the water's per-frame lines (read only): where the band meets the water, world metres, and the band's
  // strength there this frame (0: no foot to mirror). `z` is the bow's plane; `lit` the run's share.
  const bowFoot = { x: 0, z: -BOW.planeBehindM, widthM: 0, strength: 0, lit: 0 };
  // The bow stands behind the sculpture, and the glass shows only a named share of it (GLASS.bowThrough): that share
  // is drawn into the picture the glass reads, the rest is laid on the frame after the copy, where the glass then
  // covers it. Its light only adds, so beside the glass the two draws sum to the whole bow. `bowWhole` keeps the
  // frame's own strength and head (set by `state`); the mirror draws the whole.
  const bowWhole = new THREE.Vector2(BOW.strength, 0);
  const bowEye = new THREE.Vector3(), bowPoint = new THREE.Vector3();
  const BOW_SEEN_POINTS = 257; // places of the middle line handed to a measure (info)
  const cloudField = makeSdf(lobes, GLASS.smoothK); // the glass's own shape, in its own space, for the bow's launch
  const bowAt = (share: number) => { bowU.uBowState.value.y = bowWhole.x * share; bowU.uBowState.value.z = bowWhole.y * share; };
  let bowBehind = false; // the registry's path: whether this frame's 'behind' pass drew the bow
  let bowMirrored = false; // the same for the 'mirror' pass: the bow's mark follows only a bow drawn there
  let crownsMirrored = false; // the water's: the 'mirror' pass asked for the crowns; they are drawn after the mirror's smaller copies (see the frame's draw)

  const copyMat = mat({ vertexShader: FULLSCREEN_VERT, fragmentShader: COPY_FRAG, depthTest: false, depthWrite: false, uniforms: { uTex: { value: rtBehind.texture } } });
  const sCopy = single(new THREE.Mesh(quad, copyMat));
  const postMat = mat({ vertexShader: FULLSCREEN_VERT, fragmentShader: POST_FRAG, depthTest: false, depthWrite: false,
    uniforms: { uTex: { value: rtScene.texture }, uExposure: { value: exposureOf(SUN_LOWEST_DEG) }, uContrast: { value: GRADE.contrast }, uSat: { value: GRADE.saturation }, uGrainSd: { value: config.look.grain.sd }, uDither: { value: config.look.dither.steps }, uSeedFrame: { value: new THREE.Vector2(seed % 65521, 0) }, uBloom: { value: 0 }, uBloom1: { value: null as THREE.Texture | null }, uBloom2: { value: null as THREE.Texture | null }, uBloom3: { value: null as THREE.Texture | null }, uBed: { value: 0 }, uBloomBed: { value: null as THREE.Texture | null }, uBloomNear: { value: null as THREE.Texture | null } } });
  const sPost = single(new THREE.Mesh(quad, postMat));
  // The small bodies' boxes drawn again, softened (./light/post.ts, SOFT): two triangles a box in one draw; the material reads the
  // last pass's own uniforms and the picture's size. A pixel is drawn whole or not at all, and a box past the picture's edge is cut
  // by the card, so a box is laid as it comes. `softBoxes`: the boxes of the last frame drawn, px of the picture from its top left
  // (left, top, right, bottom), for a measure of what moved outside them. A place holds THREE numbers a corner (z stays 0) and the uv two:
  // three reads x, y and z of every place for the sphere it sorts a mesh by, culling off or not, and a place of two has no z to give.
  const softCorners = (numbers: number) => new THREE.BufferAttribute(new Float32Array(SOFT.most * 6 * numbers), numbers), softAt = softCorners(3), softUv = softCorners(2);
  const softMat = mat({ vertexShader: FULLSCREEN_VERT, fragmentShader: POST_SOFT_FRAG, depthTest: false, depthWrite: false, uniforms: { ...postMat.uniforms, uRT: { value: rtSize } } });
  const softGeo = new THREE.BufferGeometry().setAttribute('position', softAt).setAttribute('uv', softUv), sSoft = single(new THREE.Mesh(softGeo, softMat)), softPoint = new THREE.Vector3();
  let softBoxes: number[][] = [];
  /** Lays the frame's boxes: the interface's icons that are here at all, and the hour ring's bodies as the camera sees them. Says how many. */
  const softLay = (frame: WorldFrame): number => {
    softBoxes = [];
    const add = (l: number, t: number, r: number, b: number) => {
      if (softBoxes.length >= SOFT.most) return;
      const box = [l - SOFT.padPx, t - SOFT.padPx, r + SOFT.padPx, b + SOFT.padPx];
      // The box's two triangles, corner by corner: the place in the picture (0 to 1, up from its foot) and the same in clip units.
      [0, 1, 3, 0, 3, 2].forEach((corner, n) => {
        const at = softBoxes.length * 6 + n, u = box[corner & 1 ? 2 : 0]! / rtW, v = 1 - box[corner & 2 ? 1 : 3]! / rtH;
        softUv.setXY(at, u, v); softAt.setXY(at, 2 * u - 1, 2 * v - 1);
      });
      softBoxes.push(box);
    };
    const kx = rtW / width, ky = rtH / height;
    for (const { phase, rect } of frame.icons) if (phase > 0) add(rect.x * kx, rect.y * ky, (rect.x + rect.width) * kx, (rect.y + rect.height) * ky);
    for (const body of frame.objects) {
      if (body.part !== 'hour-ring' || typeof body.values.code !== 'string') continue;
      // A body of the ring: its box's longest side about its middle, at the middle's own depth (the camera is level).
      const [x, y, z] = body.at.position, half = 0.5 * Math.max(...body.box.map((side, n) => side * body.at.scale[n]!));
      const seenAt = (by: number): [number, number] => { softPoint.set(x + by, y + by, z).applyMatrix4(viewProj); return [(0.5 + 0.5 * softPoint.x) * rtW, (0.5 - 0.5 * softPoint.y) * rtH]; };
      const [l, b] = seenAt(-half), [r, t] = seenAt(half);
      add(l, t, r, b);
    }
    softAt.needsUpdate = softUv.needsUpdate = true; softGeo.setDrawRange(0, softBoxes.length * 6);
    return softBoxes.length;
  };
  // The plain last pass (./light/post.ts): the view `raw` and the layers drawn alone. It reads the post's own exposure.
  const rawMat = mat({ vertexShader: FULLSCREEN_VERT, fragmentShader: RAW_FRAG, depthTest: false, depthWrite: false, uniforms: { uTex: { value: rtScene.texture }, uExposure: postMat.uniforms.uExposure } });
  const sRaw = single(new THREE.Mesh(quad, rawMat));
  // Row 486: the dim of the seen picture (./light/post.ts, DIM_FRAG). The scene as it stands is copied into the
  // target behind the glass (free once the front is drawn) and written back as the light that shows `keep` of it.
  const dimTex = new THREE.DataTexture(Uint16Array.from(lightOfShown(GRADE.contrast), (v) => THREE.DataUtils.toHalfFloat(v)), 512, 1, THREE.RedFormat, THREE.HalfFloatType);
  dimTex.minFilter = dimTex.magFilter = THREE.LinearFilter; dimTex.needsUpdate = true;
  const dimMat = mat({ vertexShader: FULLSCREEN_VERT, fragmentShader: DIM_FRAG, depthTest: false, depthWrite: false, uniforms: { uTex: { value: rtBehind.texture }, uLightOf: { value: dimTex }, uExposure: postMat.uniforms.uExposure, uContrast: postMat.uniforms.uContrast, uSat: postMat.uniforms.uSat, uKeep: { value: 1 } } });
  const sDim = single(new THREE.Mesh(quad, dimMat));
  const dimShown = (keep: number): void => {
    const into = renderer.getRenderTarget();
    if (!(keep < 1) || !into) return;
    copyMat.uniforms.uTex.value = into.texture; renderer.setRenderTarget(rtBehind); renderer.render(sCopy, cam);
    dimMat.uniforms.uTex.value = rtBehind.texture; dimMat.uniforms.uKeep.value = Math.max(0, keep);
    renderer.setRenderTarget(into); renderer.render(sDim, cam);
  };
  // The glow (./light/bloom.ts): what is brighter than the config's threshold, in three soft copies each half the
  // size of the one before. No config for it, or a strength of zero, draws none of it.
  const glow = config.look.bloom && config.look.bloom.strength > 0 ? config.look.bloom : null;
  const glowW = glow ? bloomWidth(glow.radiusShare) : 1;
  // A copy's own width, by the bells' reach alone; and the width it is drawn at, which follows the drawing: never wider
  // than the frame halved as often as the copy is, so a small frame does not pay for texels no pixel of it fills.
  const glowOwn = (i: number) => Math.max(2, Math.round(glowW / Math.pow(2, i)));
  const glowSize = (i: number): [number, number] => { const w = Math.min(glowOwn(i), Math.max(2, Math.round(rtW / Math.pow(2, i)))); return [w, Math.max(2, Math.round(w * rtH / rtW))]; };
  const glowRT = Array.from({ length: glow ? BLOOM.levels : 0 }, (_, i) => {
    const [w, h] = glowSize(i);
    return [mkRT(w, h, false), mkRT(w, h, false)] as const;
  });
  const cutMat = mat({ vertexShader: FULLSCREEN_VERT, fragmentShader: BLOOM_CUT_FRAG, depthTest: false, depthWrite: false, uniforms: { uTex: { value: rtScene.texture }, uStep: { value: new THREE.Vector2() }, uCut: { value: new THREE.Vector2(1, glow ? glow.threshold : 1) } } });
  const blurMat = mat({ vertexShader: FULLSCREEN_VERT, fragmentShader: BLOOM_BLUR_FRAG, depthTest: false, depthWrite: false, uniforms: { uTex: { value: null as THREE.Texture | null }, uStep: { value: new THREE.Vector2() } } });
  const sCut = single(new THREE.Mesh(quad, cutMat)), sBlur = single(new THREE.Mesh(quad, blurMat));
  if (glow) { postMat.uniforms.uBloom.value = glow.strength; glowRT.forEach((t, i) => { postMat.uniforms['uBloom' + (i + 1)].value = t[0].texture; }); postMat.uniforms.uBloomBed.value = glowRT[0][1].texture; postMat.uniforms.uBloomNear.value = glowRT[2][1].texture; }
  // The glow's bed (glass/dress.ts, `glowBed`; D2006), white on black, in the copies' scratch once the blurs are done with it: the bodies that hold the
  // glow to their own footprint in the first copy's, the ones whose bed reaches past them in the widest copy's, each softened by one bell. The post pass
  // takes the first from its half up (none at the body's edge, whole a few pixels in: the copy is coarser than the frame, and a hard edge of it stood
  // as steps along the coast's wall, SEEN) and 2.5 times the second (whole to the body's edge, gone about two of the bell's sigmas out). This pipeline's
  // own two-line text, not one of three's materials (tests/world-three-chunks.test.mjs).
  const bedMesh = new THREE.Mesh<THREE.BufferGeometry>(quad, mat({ name: 'glow-bed', vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }', depthTest: false, depthWrite: false })), sBed = single(bedMesh);
  let bedDay = 1; // the day's share of the frame (the sky's line's own measure, set where the frame reads it)
  // Draws the glow's soft copies from the finished scene; the post pass adds them.
  function drawGlow(r: THREE.WebGLRenderer) {
    if (!glow) { GLOW_BED.length = 0; return; }
    cutMat.uniforms.uCut.value.x = postMat.uniforms.uExposure.value;
    cutMat.uniforms.uStep.value.set(1 / glowRT[0][0].width, 1 / glowRT[0][0].height);
    r.setRenderTarget(glowRT[0][0]); r.render(sCut, cam);
    for (let i = 0; i < glowRT.length; i++) {
      const [a, b] = glowRT[i];
      // The bell keeps its share of the frame: a copy drawn narrower than its own width steps that much wider (1 at its own width).
      const wide = glowOwn(i) / a.width;
      // Across (reading the copy above where there is one, which also halves it), then down.
      blurMat.uniforms.uTex.value = i === 0 ? a.texture : glowRT[i - 1][0].texture;
      blurMat.uniforms.uStep.value.set(wide / a.width, 0); r.setRenderTarget(b); r.render(sBlur, cam);
      blurMat.uniforms.uTex.value = b.texture;
      blurMat.uniforms.uStep.value.set(0, wide / a.height); r.setRenderTarget(a); r.render(sBlur, cam);
    }
    // The bed's weight (D2036): how far its own body stands out of the sea, by its own model (the world top of its geometry over that top in the
    // body's own frame: none while it is all under, whole at its rest), times the day's share (the towns' halo at night is theirs). So no glow is
    // cut whole in one frame of a move that raises or sinks the land (MEASURED on 70a7a3c3: 135,778 px at frame 4 of Now to Map).
    let out = 0;
    for (const one of GLOW_BED) if (!one.near) { const g = one.geometry, m = one.model.elements; if (!g.boundingBox) g.computeBoundingBox(); out = Math.max(out, Math.min(1, m[5]! + m[13]! / g.boundingBox!.max.y)); }
    out *= bedDay; postMat.uniforms.uBed.value = out > 0 ? out : 0;
    if (!(out > 0)) { GLOW_BED.length = 0; return; }
    const own = glowRT[0][1], across = glowRT[1][1], near = glowRT[2][1];
    for (const soft of [false, true]) {
      r.setRenderTarget(soft ? near : own); r.clear(true, false, false);
      for (const one of GLOW_BED) if (one.near === soft) { bedMesh.geometry = one.geometry; bedMesh.matrix.copy(one.model); bedMesh.matrixWorld.copy(one.model); r.render(sBed, one.camera); }
    }
    for (const [bed, step] of [[near, 1], [own, 0.5]] as const) {
      blurMat.uniforms.uTex.value = bed.texture; blurMat.uniforms.uStep.value.set(step / bed.width, 0); r.setRenderTarget(across); r.render(sBlur, cam);
      blurMat.uniforms.uTex.value = across.texture; blurMat.uniforms.uStep.value.set(0, step / bed.height); r.setRenderTarget(bed); r.render(sBlur, cam);
    }
    GLOW_BED.length = 0;
  }

  const momentMin = parseInstant(kind.testTime) / 60000;
  const tmp = new THREE.Matrix4();
  let last = { triangles: 0, calls: 0 };
  // What each drawer drew in the last frame, by its part (the stand-ins as one row), read from the renderer's own
  // counter round each draw: every owner reads its own triangles and calls from `info().byPart` (lab/glass/owners.mjs).
  const drawnBy = new Map<string, { triangles: number; calls: number }>();
  const drawnAdd = (name: string, triangles: number, calls: number) => { const row = drawnBy.get(name) ?? { triangles: 0, calls: 0 }; row.triangles += triangles; row.calls += calls; drawnBy.set(name, row); };
  // What the card took in each owner's draws since the pipeline was made, less what was let go there: programs,
  // meshes and textures, read from the renderer's own lists round each draw (`info().madeByPart`). It is what no door
  // made; the rest of `info().held` is the doors' and the frame's own.
  const madeBy = new Map<string, number[]>();
  const heldNow = () => [renderer.info.programs?.length ?? 0, renderer.info.memory.geometries, renderer.info.memory.textures];
  const madeAdd = (name: string, was: number[]) => { const row = madeBy.get(name) ?? [0, 0, 0]; heldNow().forEach((n, i) => { row[i] += n - was[i]; }); madeBy.set(name, row); };
  const place = opts.place ?? SHOWCASE_PLACE;
  let moon: StageMoon | null = null; // a readout for info() only; the moon is not drawn yet
  let sunAt = { altitudeDeg: 0, azimuthDeg: 0 };
  let lit: FrameLight | null = null; // the frame's light by the one reckoning (./light/frame.ts): what every pass is handed, and what a door asked before the frame reckons for itself
  const black = new THREE.Color(0, 0, 0);

  // The two skies of a move in which the sky crosses over (WorldFrame.skyEnds; ./sky, setSkyCross), null outside one, and each
  // end's sun.
  let skyCross: SkyCross | null = null;
  const sunTo = new THREE.Vector3(), sunFrom = new THREE.Vector3();
  // The world's (O27): ONE sun for what is drawn once in a cross-over, never the frame's own gliding one (its instant runs through
  // other days between the ends). It is the leaving end's until the hands change (`at`, a share of the leaving sky, in the beat the
  // sculpture is all vapour) and the arriving end's after it, with that end's light, moon and height; where the two suns stand more
  // than `apartDeg` apart the direct light goes through nothing at the change, over `wide` of the share to either side.
  const SUN_NAMES = ['uSunCol', 'uSunSeen', 'uSunBand']; // SUN_HANDS: this file's export, above
  const sunOne = new THREE.Vector3(); let altTo = 0, altFrom = 0;
  const byAlt = (of: (altitudeDeg: number) => number): number => (skyCross ? of(altFrom) * skyCross.fromPart + of(altTo) * (1 - skyCross.fromPart) : of(sunAt.altitudeDeg));
  function state(bars: number, worldMs: number | undefined, headingDeg: number = kind.headingDeg, at: Place = place, offset: readonly [number, number, number] = [0, 0, 0], air: { visibilityM?: number | null; kind?: string | null } = {}, run: BowRun = bowRunOfClip(bars * MOTION.beatsPerBar, BOW.shoot.clipBeats), restDeg: number = headingDeg, ends: WorldFrame['skyEnds'] = null, restOf: (air: WorldSkyEnd['air'], deg: number) => number = (_air, deg) => deg, reflow: WorldFrame['format']['reflow'] = null, ringed = false) {
    const p = (((bars / MOTION.loopBars) % 1) + 1) % 1;
    envU.uVLoop.value = envU.uLoop.value = p;
    // The sun and the moon stand where the instant and the place put them (DATA.md section 5).
    const ms = worldMs ?? momentMin * 60000;
    lit = lightOf({ worldMs: ms, place: at, camera: { headingDeg } });
    const sun = { direction: lit.sunDirection, altitudeDeg: lit.sunAltitudeDeg, azimuthDeg: lit.sunAzimuthDeg };
    moon = moonInStage(ms, at, headingDeg);
    sunAt = { altitudeDeg: sun.altitudeDeg, azimuthDeg: sun.azimuthDeg };
    sunDir.set(sun.direction[0], sun.direction[1], sun.direction[2]);
    // The set's own air reaches the sky (D78): its visibility in miles and its kind; the sky's own numbers where the set gives none.
    const miles = (of: { visibilityM?: number | null }) => (of.visibilityM == null ? null : mToMiles(of.visibilityM));
    const own = { sunDirection: sun.direction, sunAltitudeDeg: sun.altitudeDeg, loop01: p, visibilityMiles: miles(air), kind: air.kind ?? null, layout, reflow, turnDeg: headingDeg - restDeg }; // the sky's turn from the frame's rest heading (fault 180, ./sky skyRestDeg)
    // The water's: the deep colour takes the light there is, for every reader of it (see WATER.deepLight). By day it is the fitted colour to the bit.
    let deep = deepShare(sun.altitudeDeg, air.kind ?? null, miles(air)), lift = farLiftRise(sun.altitudeDeg); // the water's: the night's dark band under the line (see WATER.farLift); nothing by day
    skyCross = null;
    let hand = 1; // how much of the direct light the change of hands leaves (SUN_HANDS): whole outside it
    if (ends) {
      // The sky crosses over: each end's sky by its own light at its own instant, place and heading, turned from its own
      // rest; the frame's own gliding sun is not the sky's here. The exposure and the water's two numbers by the sun's
      // height are the two ends' mixed, as the light is.
      const end = (e: WorldSkyEnd) => {
        const l = lightOf({ worldMs: e.worldMs, place: e.place, camera: e }), kind = e.air.kind ?? null, far = miles(e.air);
        return { e, l, sky: { ...own, sunDirection: l.sunDirection, sunAltitudeDeg: l.sunAltitudeDeg, visibilityMiles: far, kind, turnDeg: e.headingDeg - restOf(e.air, e.headingDeg) }, deep: deepShare(l.sunAltitudeDeg, kind, far), lift: farLiftRise(l.sunAltitudeDeg) };
      };
      const to = end(ends.to), from = end(ends.from);
      skyCross = setSkyCross(skyU, to.sky, from.sky, ends.share);
      sunTo.fromArray(to.sky.sunDirection); sunFrom.fromArray(from.sky.sunDirection);
      const part = skyCross.fromPart, holds = ends.share > SUN_HANDS.at, held = holds ? from : to;
      if (sunTo.dot(sunFrom) < Math.cos(rad(SUN_HANDS.apartDeg))) {
        hand = Math.max(SUN_HANDS.least, Math.min(1, Math.abs(ends.share - SUN_HANDS.at) / SUN_HANDS.wide));
        const of = holds ? skyCross.from : skyCross.to, k = (holds ? part : 1 - part) * hand;
        for (const name of SUN_NAMES) skyCross.light[name] = (of[name] as number[]).map((v) => v * k);
        skyGive(skyU, skyCross.light);
        sunOne.copy(holds ? sunFrom : sunTo);
      } else sunOne.copy(sunTo).lerp(sunFrom, part).normalize();
      sunDir.copy(sunOne); altTo = to.l.sunAltitudeDeg; altFrom = from.l.sunAltitudeDeg;
      lit = held.l; moon = moonInStage(held.e.worldMs, held.e.place, held.e.headingDeg); sunAt = { altitudeDeg: held.l.sunAltitudeDeg, azimuthDeg: held.l.sunAzimuthDeg };
      deep = from.deep * part + to.deep * (1 - part);
      lift = from.lift * part + to.lift * (1 - part);
    } else setSky(skyU, own);
    glassU.uLineHueDark.value = GLASS.lineHue.dark * hand; // the lines' hue does not see the hand: its dark level falls with it
    postMat.uniforms.uExposure.value = skyCross ? skyCross.exposure : exposureOf(sun.altitudeDeg);
    envU.uDeep.value.fromArray(WATER.deep).multiplyScalar(deep);
    (bgMat.uniforms.uFarLift.value as THREE.Vector3).x = lift;
    (glassU.uRing.value as THREE.Vector2).x = GLASS.ring.white / postMat.uniforms.uExposure.value; // the grown ring's colour is never over white after the exposure
    glassU.uNight.value = Math.min(1, exposureOf(GLASS.night.fitSunDeg) / postMat.uniforms.uExposure.value) ** GLASS.night.fall; // a fixed light falls as the exposure rises
    glassU.uNightWisp.value = Math.min(1, exposureOf(GLASS.night.fitSunDeg) / postMat.uniforms.uExposure.value) ** GLASS.night.wisp; // the pillar's wisp keeps more of its light after dark
    const alt = rad(Math.max(SUN_LOWEST_DEG, sunAt.altitudeDeg));
    // Glass moves only as a whole: hover and turn, one cycle a loop (MOTION 2.4).
    const hv = hover.x * Math.sin(2 * Math.PI * (p + hover.y));
    const turn = rad(MOTION.turnDeg) * Math.sin(2 * Math.PI * (p + hover.y - 0.25));
    model.makeTranslation(offset[0], offset[1] + cloudCy + hv, offset[2]).multiply(tmp.makeRotationY(turn)).multiply(tmp.makeTranslation(0, -cloudCy, 0));
    invModel.copy(model).invert();
    cloudMesh.matrix.copy(model); cloudMesh.matrixWorldNeedsUpdate = true;
    // The bow is lit along its fixed circle as `run` says: from the frame's events (bow.shoot, MOTION 3.6) where a
    // frame is drawn, from the test clip's own opening where only motion time is handed.
    // Through a move between two sizes the bow keeps its form with the ring while the ring's bodies stand in the frame (`ringed`), and eases to or from its form
    // (a body of the ring whose arrival says nothing of it stands is not in the frame: else the bow kept the ring's form to a leaving move's last frame and stood whole at the rest after it, the stage's mend of Dec 11, 2026)
    // without the ring over the half of the move the ring is not in (MOTION 9.3: "the bow of `rainbow` eases to its size without the ring"): `ringWay` 1 with the ring, 0 without.
    const eased = (x: number) => THREE.MathUtils.smoothstep(x, 0, 1);
    const ringWay = reflow ? Math.max(ringed ? 1 : 0, reflow.from !== 'desktop' ? (reflow.to !== 'desktop' ? 1 : 1 - eased(2 * reflow.share - 1)) : reflow.to !== 'desktop' ? eased(2 * reflow.share) : 0) : hasRing ? 1 : 0;
    const bowRn = BOW.noRing.radiusShare * W * (1 - ringWay) + BOW.ring.radiusM * ringWay, bowLiftN = BOW.noRing.liftM * (1 - ringWay) + BOW.ring.liftM * ringWay;
    // The bow's circle stands in the sculpture's own place (`offset`, as the cloud's model above takes it; the lead's D1185 of Dec 13, 2026, kit/spec/MOTION.md line 79): through a change of place the leaving
    // cloud slides off and its bow goes with it. At a rest the offset is nothing and the circle is where it was, to the bit.
    const cy = bowLiftN - (bowRn * Math.tan(alt)) / Math.tan(rad(BOW.bowAngleDeg)) + hv + offset[1], bowZ = -BOW.planeBehindM + offset[2];
    // The band's hard end stays at the waterline until the ring's form is whole; what lies under its centre goes out by the fade's share (uBowArc.w), not by a cut.
    const aEnd = ringWay < 1 ? Math.acos(Math.max(-1, Math.min(1, -cy / bowRn))) : Math.min(Math.PI / 2, cy < 0 ? Math.acos(Math.min(1, -cy / bowRn)) : Math.PI / 2);
    // The centre aside of the sculpture's middle (BOW.noRing.asideShare), toward the bow's own side; none with the ring.
    const bowAside = (sunDir.x < 0 ? 1 : -1) * BOW.noRing.asideShare * W * (1 - ringWay) + offset[0];
    bowU.uBow.value.set(bowAside, cy, bowRn, bowZ);
    bowU.uBowArc.value.set(BOW.edgeAngleRad, aEnd, BOW.bandShare, ringWay);
    // The launch's place (MOTION 3.6): where the circle's middle line passes behind the edge of the glass as this
    // frame's camera sees it. Asked only while the bow runs; at rest nothing reads it.
    if (run.lit < 1) {
      const side = sunDir.x < 0 ? 1 : -1, middleR = bowRn * (1 - BOW.bandShare / 2);
      bowEye.copy(cam.position).applyMatrix4(invModel);
      bowU.uBowEdge.value = bowEdge((angle) => {
        bowPoint.set(bowAside + side * middleR * Math.sin(angle), cy + middleR * Math.cos(angle), bowZ).applyMatrix4(invModel);
        return standsBefore(cloudField, [bowEye.x, bowEye.y, bowEye.z], [bowPoint.x, bowPoint.y, bowPoint.z]);
      }, aEnd);
    } else bowU.uBowEdge.value = BOW.edgeAngleRad;
    bowU.uBowState.value.set(run.lit, alt <= 0 ? 0 : BOW.strength * run.bright * (1 + BOW.shimmer * Math.sin(2 * Math.PI * p)), alt <= 0 ? 0 : run.head, sunDir.x < 0 ? 1 : -1);
    bowWhole.set(bowU.uBowState.value.y, bowU.uBowState.value.z);
    // The foot: on the layouts with the ring the band ends faded at its centre's level (uBowArc.w), so it has none.
    const foot = bowFootOf(cy, bowRn, BOW.bandShare, bowU.uBowState.value.w);
    bowFoot.x = foot.widthM > 0 ? bowAside + foot.x : 0; bowFoot.z = bowZ; bowFoot.widthM = foot.widthM; bowFoot.lit = run.lit;
    bowFoot.strength = foot.widthM > 0 ? bowU.uBowState.value.y * (1 - bowU.uBowArc.value.w) : 0;
    postMat.uniforms.uSeedFrame.value.y = Math.round(Math.abs(bars) * MOTION.beatsPerBar * config.motion.liveBeatSeconds * 60) % 65536;
  }

  // The two small draws of the vapour's half-size route, before the glass that reads them. The key is kept from a
  // distance a little nearer than the sculpture's own middle, so its numbers stay small and a half float holds them
  // to a fraction of a millimetre. The target in hand is given back.
  const halfMiddle = new THREE.Vector3();
  function drawVapourHalf(r: THREE.WebGLRenderer, c: THREE.Camera) {
    if (!rtVapourHalf || !rtVapourKey || !halfMarchMat || !halfKeyMat) return;
    const into = r.getRenderTarget();
    halfU.uVHalfRef.value = halfMiddle.set(0, cloudCy, 0).applyMatrix4(model).distanceTo(c.position) - GLASS.vapourKey.backShare * W;
    cloudMesh.geometry = meshNow.others.geometry; // the pair's rung; the outline's again after it
    cloudMesh.material = halfMarchMat; r.setRenderTarget(rtVapourHalf); r.clear(true, true, false); r.render(sCloud, c);
    cloudMesh.material = halfKeyMat; r.setRenderTarget(rtVapourKey); r.clear(true, true, false); r.render(sCloud, c);
    cloudMesh.geometry = meshNow.outline.geometry;
    r.setRenderTarget(into);
  }

  function render(motionTimeBars: number, worldTimeMinutes?: number) {
    state(motionTimeBars, worldTimeMinutes === undefined ? undefined : worldTimeMinutes * 60000);
    pano.draw(renderer, envU);
    const r = renderer;
    const keep = { target: r.getRenderTarget(), autoClear: r.autoClear, infoReset: r.info.autoReset };
    r.autoClear = false; r.info.autoReset = false; r.info.reset();
    r.setClearColor(black, 0);
    const pass = (target: THREE.WebGLRenderTarget, scene: THREE.Scene, camera: THREE.Camera, clear: boolean) => { r.setRenderTarget(target); if (clear) r.clear(true, true, false); r.render(scene, camera); };
    // 1. Rings: stamped squares into the top-down slope texture, from the list of drops alive now.
    ringsNow(); pass(rtRings, sRing, cam, true);
    pass(rtSea, sSea, cam, false); // the open sea's slope texture, the water's own ground like the rings'
    // 2. The mirrored draw: the sculpture (light glass), its rain, its crowns and the bow.
    cloudMesh.material = glassMirrorMat;
    pass(rtMirror, sBow, camMirror, true); pass(rtMirror, sCloud, camMirror, false); pass(rtMirror, sCrown, camMirror, false); pass(rtMirror, sRainMirror, camMirror, false);
    pass(rtMirror, sBowMark, camMirror, false); // the bow's mark for the sea: depth only, after the mirror's last draw
    mirrorCopies(); // the water's: the mirror's smaller copies, once, after its last draw
    // 3. Everything that is not glass, then the inside of the hollow thing.
    pass(rtBehind, sBg, cam, true); bowAt(GLASS.bowThrough); pass(rtBehind, sBow, cam, false); pass(rtBehind, sRain, cam, false);
    // The full route reads its own vapour inside the glass pass, so it is left out of the picture behind.
    if (route !== 'light' && route !== 'full') { cloudMesh.material = vapMat; pass(rtBehind, sCloud, cam, false); }
    // 4. The picture so far is copied; the glass reads it at the bent place.
    copyMat.uniforms.uTex.value = rtBehind.texture; pass(rtScene, sCopy, cam, true);
    bowAt(1 - GLASS.bowThrough); pass(rtScene, sBow, cam, false); bowAt(1); // the rest of the bow, which the glass covers
    if (route === 'full') { cloudMesh.material = backMat; pass(rtBack, sCloud, cam, true); }
    if (route !== 'none') { drawVapourHalf(r, cam); cloudMesh.material = glassMat; pass(rtScene, sCloud, cam, false); } // 'none': the lab's baseline, the scene with the glass left out
    // 5. Weather in front of the glass (depth tested against it).
    pass(rtScene, sCrown, cam, false); pass(rtScene, sRain, cam, false);
    // 6. Tone curve, grade, grain, dither.
    drawGlow(r);
    r.setRenderTarget(keep.target);
    const own = r.getPixelRatio(); // the renderer may carry its own pixel ratio; a viewport is given in its units
    r.setViewport(0, 0, Math.round(width * pixelRatio) / own, Math.round(height * pixelRatio) / own); r.render(sPost, cam);
    last = { triangles: r.info.render.triangles, calls: r.info.render.calls };
    r.autoClear = keep.autoClear; r.info.autoReset = keep.infoReset;
  }

  // The frame's camera, written into the two cameras this pipeline keeps (the rest view and its mirror in the water).
  const onWater = new THREE.Vector3(); // a place on the water, brought to the frame
  function setCameras(frame: WorldFrame, camera: THREE.Camera) {
    const c = frame.camera;
    cam.projectionMatrix.copy(camera.projectionMatrix); cam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    cam.matrixWorld.copy(camera.matrixWorld); cam.matrixWorldInverse.copy(camera.matrixWorldInverse); cam.position.setFromMatrixPosition(cam.matrixWorld);
    // The mirror camera is the frame's camera seen in the resting water: the same lens, the world turned over at the
    // water's level. It holds for any pitch and yaw; the horizon falls where the camera puts it, also off the frame.
    camMirror.projectionMatrix.copy(cam.projectionMatrix); camMirror.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    // The water's lines (by the world's builder's leave): the mirror's grid held on the scene (see WATER.mirrorGridShare).
    // Set here once a frame, before any draw into the mirror: every such draw takes camMirror, so they move together.
    {
      const row = c.horizonY ?? height / 2;
      const grid = mirrorGrid(row, mirrorRestRow(), height, rtMirror.width, rtMirror.height);
      camMirror.projectionMatrix.elements[9] += (2 * (grid.mirrorRow - row)) / height; // the row offset alone (-oy)
      camMirror.projectionMatrixInverse.copy(camMirror.projectionMatrix).invert();
      bgMat.uniforms.uMirrorGrid.value.set(grid.readUp, grid.level);
    }
    camMirror.matrixWorld.multiplyMatrices(overWater, cam.matrixWorld); camMirror.matrixWorldInverse.multiplyMatrices(cam.matrixWorldInverse, overWater);
    camMirror.position.setFromMatrixPosition(camMirror.matrixWorld);
    viewProj.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    // The mirror read's two depths, from the frame's own plates and sculpture (the stage's seam).
    // The family's foreign line (Dec 11, 2026): a row with no forecast does not stand (the family's `rowBare`), so the water reads no plate of it: no depth, no disc, no top.
    const rowStood = rowBare(frame) ? { ...frame, objects: frame.objects.filter((object) => object.part !== 'platforms') } : frame;
    // The world's line (Dec 13, 2026; the lead's D1042, row 374): the large sculpture leaves the list on the one frame its way is done and comes on the one frame its
    // way begins (src/motion/stageMove.ts), and the far depth fell from its own to the plates' in that frame. In a move the depths are read with it and without it
    // and stand between the two by how much of it is left (its own arrival share), so they are the plates' alone by the frame it is gone. Nothing is carried from
    // frame to frame; a frame with no arrival on the sculpture, and the opening, read as they did.
    const stoodOf = (objects: readonly WorldObject[]) => standDepths(objects, [cam.position.x, cam.position.z], [-cam.matrixWorld.elements[8], -cam.matrixWorld.elements[10]]);
    const going = frame.opening == null ? rowStood.objects.find((object) => object.part === 'glass' && (object.arrival?.way === 'unform' || object.arrival?.way === 'form')) : undefined;
    const stood = leavingDepths(stoodOf(rowStood.objects), going ? stoodOf(rowStood.objects.filter((object) => object !== going)) : null, going?.arrival ? (going.arrival.way === 'unform' ? 1 - going.arrival.share : going.arrival.share) : 1);
    bgMat.uniforms.uStand.value.set(stood.nearM, stood.farM, WATER.standBlend[0], WATER.standBlend[1]);
    bgMat.uniforms.uTight.value = standTight(frame.objects); // Tonight's hours: their images tight, cut by the waves (the small things' builder's foreign line, Dec 11, 2026)
    { const week = standWeek(frame.objects), band = week ? weekQuietBand(WATER.tightFoot.week[layout], frame.shade?.blocks, rtH / pr) : WATER.tightFoot.band; (bgMat.uniforms.uTightFoot.value as THREE.Vector3).set(week ? 1 : standFoot(frame.objects) * WATER.tightFoot.share[layout], band[0], band[1]); } // the water's line (Dec 12, 2026): quiet under iPhone's page names and dock, and behind the week's words
    bgMat.uniforms.uTightMost.value = standWeek(frame.objects) ? WATER.tightFoot.weekMost : 0; // the water's line (Dec 12, 2026): Week's ceiling on the pillars' image
    // Where the plates' row meets the water on the frame (0 at the bottom, 1 at the top): water behind the plates
    // mirrors nothing that stands at their row.
    const lookX = -cam.matrixWorld.elements[8], lookZ = -cam.matrixWorld.elements[10], lookLen = Math.hypot(lookX, lookZ) || 1;
    const onFrame = (x: number, z: number) => onWater.set(x, 0, z).applyMatrix4(viewProj);
    const discs = plateDiscs(rowStood.objects, WATER.platesMost);
    const tubeOn = tubeLine(frame.objects); // the water's: Tonight's tube on the water (./water/tube.ts), 0 and nothing read with no tube
    (bgMat.uniforms.uTube.value as THREE.Vector4).set(tubeOn.x0, 1 / (tubeOn.x1 - tubeOn.x0), tubeOn.z, tubeOn.on);
    (bgMat.uniforms.uTubeLook.value as THREE.Vector2).set(tubeOn.radiusM, tubeOn.gold);
    (bgMat.uniforms.uTubeY.value as Float32Array).set(tubeOn.ys);
    const tops = plateTops(rowStood, WATER.platesMost); // the water's: each plate's own top over the water, the family's (see WATER.plateTopShare)
    discs.forEach((d, i) => bgMat.uniforms.uPlates.value[i].set(d[0], d[1], d[2], tops[i] ?? 0));
    (bgMat.uniforms.uPlateHere.value as Float32Array).set(plateShares(rowStood.objects, WATER.platesMost)); // the family's foreign line (Dec 12, 2026): the dark close under a plate goes by how far the plate is here
    bgMat.uniforms.uRow.value.set(0.5 + 0.5 * onFrame(cam.position.x + lookX / lookLen * stood.nearM, cam.position.z + lookZ / lookLen * stood.nearM).y, Math.max(...discs.map((d) => d[2])));
    bgMat.uniforms.uCam.value.set(c.focalPx, c.axisX, c.horizonY ?? height / 2); // only the focal length is read
    bgMat.uniforms.uPix.value = 1 / (c.focalPx * pr);
  }

  let sculptureHere = true;
  let rainHere = true, feetHere = false;
  let targetsResized = 0; // the sized targets handed a new size since the pipeline was made (their storage is made again by the card; nothing else is)
  let sizeStale = false; // set by `relevel`: a level's cap changes the drawn size while the frame's size stands
  /**
   * A new size of the same layout, pixel ratio and tier (a size move, MOTION 9.3): the targets take the new size
   * and the two sizes the shaders read follow. The mesh, the materials, the sky's picture and every seeded thing are
   * kept: nothing is made anew, so a move costs a frame what a frame costs.
   */
  function resize(toWidth: number, toHeight: number) {
    if (toWidth === width && toHeight === height && !sizeStale) return;
    sizeStale = false;
    width = toWidth; height = toHeight;
    [rtW, rtH] = passSizePx('behind', sizeInHand(), config);
    rtSize.set(rtW, rtH);
    for (const target of [rtBehind, rtScene, rtBack]) target.setSize(rtW, rtH);
    if (rtVapourHalf && rtVapourKey) { const [w, h] = halfPx(); rtVapourHalf.setSize(w, h); rtVapourKey.setSize(w, h); halfU.uVHalfSize.value.set(w, h); renderer.initRenderTarget(rtVapourHalf); renderer.initRenderTarget(rtVapourKey); }
    rtMirror.setSize(...passSizePx('mirror', sizeInHand(), config));
    // The water's: a target that changed size is made again by the renderer, so its smaller copies are asked for
    // once more here (as where it was first made), then left to `mirrorCopies` alone. Its depth texture comes with it.
    rtMirror.texture.generateMipmaps = true; renderer.initRenderTarget(rtMirror); rtMirror.texture.generateMipmaps = false;
    glowRT.forEach(([a, b], i) => { const [w, h] = glowSize(i); a.setSize(w, h); b.setSize(w, h); });
    bgMat.uniforms.uRes.value.set(width, height);
    // The water's: the rings' stamp follows the drawn width (D183). It is drawn whole each frame, so nothing is lost.
    const ringTo = ringSizePx(layout, level, rtW);
    if (ringTo !== ringPx) { ringPx = ringTo; rtRings.setSize(ringPx, ringPx); ringMat.uniforms.uRingPad.value = RINGS.stampPadTexels * RINGS.squareM / ringPx; targetsResized += 1; }
    targetsResized += 4 + (rtVapourHalf && rtVapourKey ? 2 : 0) + glowRT.length * 2;
  }

  /**
   * The same pipeline at another level (fault 149: a step of level makes nothing new). What a level names is set
   * again on what stands: the pixel ratio in force and with it the targets' storage, the cloud's mesh, the count of
   * the fall in use with its own list and its runs, the vapour's steps. No target, program, texture or mesh is made
   * here: every mesh, every list and every count's runs are the pipeline's from the start. A capture has one level and keeps it; its pixel ratio may change.
   */
  function relevel(to: Level, ratio: number) {
    if (capture) to = level;
    if (to === level && ratio === pixelRatio) return;
    level = to; pixelRatio = ratio;
    pr = passRatio({ layout, level, capture, pixelRatio }, config);
    sizeStale = true; resize(width, height); // the targets' storage follows the drawing's size: here and at a change of the frame's size, nowhere else
    meshNow = meshAt(level); cloudMesh.geometry = meshNow.outline.geometry;
    slotCount = countAt(level).list; slots = slotsBy.get(slotCount)!; // the level's own list: its drops are no other list's
    slotsInUse = countAt(level).inUse; slotU.uCount.value = slotsInUse; hitsLean = null; // the landings are the count's own
    sRain = sRainBy.get(slotsInUse)!; sRainMirror = sRainMirrorBy.get(slotsInUse)!; sCrown = sCrownBy.get(slotsInUse)!;
    relevelRain(rainOwn, { minDrawPx: config.camera.minDrawPx, pixelRatio: pr, layout, level }); // the rain's: the floor of a mark and the veil's multiple, as a pipeline made at this level and pixel ratio has them
    baseSteps = stepsAt(level);
    glassU.uVSteps.value = vapMat.uniforms.uVSteps.value = baseSteps; glassMirrorMat.uniforms.uVSteps.value = Math.max(8, Math.round(baseSteps / 2));
  }

  function drawPart(part: BuiltPart, pass: PartPass) {
    const r = renderer, mirrored = pass.mirrored, c = mirrored ? camMirror : cam;
    if (part === 'sky' && pass.name === 'behind') {
      // The open sea's slope texture first (the water's own ground), then the sky and the sea that reads it.
      const into = r.getRenderTarget(); r.setRenderTarget(rtSea); r.render(sSea, c); r.setRenderTarget(into);
      if (skyCross && !mirrored) {
        // The arriving sky whole, then the leaving one over it by its part; the holders are left with the mixed light and the frame's own sun.
        skyGive(skyU, skyCross.to); sunDir.copy(sunTo); r.render(sBg, c);
        skyGive(skyU, skyCross.from); sunDir.copy(sunFrom); mixBy(bgMat, skyCross.fromPart); r.render(sBg, c); mixBy(bgMat);
        skyGive(skyU, skyCross.light); sunDir.copy(sunOne);
      } else r.render(sBg, c);
    }
    if (part === 'rainbow' && sculptureHere && pass.frame.air.kind === 'rainbow') {
      const behind = pass.name === 'behind';
      if (behind) { bowAt(GLASS.bowThrough); bowBehind = true; }
      r.render(sBow, c);
      if (pass.name === 'mirror') bowMirrored = true;
      if (behind) bowAt(1);
    }
    if (part === 'cold-halo') {
      // Each object of the part at its own place: the ring's radius is a share of its box's width, its light the share its arrival gives.
      const still = pass.frame.reducedMotion === true;
      for (const object of pass.objects) {
        const at = object.at.position, arrival = object.arrival;
        haloU.uHalo.value.set(at[0], at[1], COLD_HALO.radiusShare * object.box[0] * object.at.scale[0], at[2]);
        haloU.uHaloLight.value.w = still ? 0 : COLD_HALO.shimmer;
        haloU.uHaloState.value.set((arrival ? arrival.opacity : 1) * haloShare(exposureOf(COLD_HALO.fitSunDeg), postMat.uniforms.uExposure.value), still ? COLD_HALO.reducedDust : 1); // by the exposure of the hour: the ring reads as at its own hour (COLD_HALO.fitSunDeg)
        r.render(sHalo, c);
      }
    }
    if (part === 'rain' && rainHere && rainCoats(rainOwn, pass.name, layout, level, capture) > 0) r.render(mirrored ? sRainMirror : sRain, c);
    if (left && part === 'rain' && rainHere && rainCoats(rainOwn, pass.name, layout, level, capture) > 0) r.render(mirrored ? left.mirror : left.rain, c); // the list left, through a turn of layout: beside the rain's own draw, by the same coats
    if (part === 'water' && rainHere && pass.name === 'mirror') crownsMirrored = true; // the water's: the crowns' images wait for the mirror's copies (see the frame's draw)
    else if (part === 'water' && rainHere) r.render(pass.name === 'stamp' ? sRing : sCrown, c);
    if (left && part === 'water' && rainHere && pass.name !== 'stamp' && pass.name !== 'mirror') r.render(left.crown, c); // the list left's crowns (its rings are not stamped: the water's)
    if (part === 'water' && feetHere && pass.name === 'stamp') r.render(sFeet, c); // the water's: the feet's rings, with a rain or with none
    if (part === 'water' && pass.name === 'front' && (glitterMat.uniforms.uGlitter.value as THREE.Vector4).w > 0) r.render(sGlitter, c);
    if (part === 'thunderstorm-bolt' && pass.objects.length > 0 && bolt.lit) { bolt.mirrored(pass.name === 'mirror'); r.render(bolt.scene, c); }
    if (part === 'glass' && pass.objects.length > 0) {
      const seen = sized.share === 1 ? c : sizedOpen(c); // the cloud at the frame's own size (./glass/size.ts)
      if (pass.name === 'glass') drawVapourHalf(r, seen);
      cloudMesh.material = pass.name === 'mirror' ? glassMirrorMat : pass.name === 'glass-back' ? backMat : glassMat;
      if (pass.name !== 'glass') cloudMesh.geometry = (pass.name === 'mirror' ? meshNow.mirror : meshNow.others).geometry; // the mirror's rung, the back wall's
      r.render(sCloud, seen);
      cloudMesh.geometry = meshNow.outline.geometry;
      if (seen !== c) sizedClose();
    }
    if (part === 'cloudy-back-cloud' && pass.objects.length > 0) {
      // Dressed once from the cloud's own mesh; drawn at each object's place, as wide as its box (the mesh is built W wide).
      if (backCloud === undefined) { const g = cloud.geometry; backCloud = dressGlass(r, backMesh(g.getAttribute('position').array, g.getAttribute('normal').array, g.getAttribute('aRadius').array, g.index ? g.index.array : null), backDress(cloudH, cloudCy)); }
      for (const object of pass.objects) {
        const share = (object.box[0] * object.at.scale[0]) / W;
        capModel.makeTranslation(object.at.position[0], object.at.position[1], object.at.position[2]).multiply(capTmp.makeScale(share, share, share)).multiply(capTmp.makeTranslation(0, -cloudCy, 0));
        formed(backCloud, object); // row 562 (Dec 13, 2026): it leaves and comes by its own arrival; with none it stood whole until the frame it left the list
        backCloud.draw({ name: pass.name, camera: c }, capModel);
      }
    }
    if ((part === 'tornado-funnel' || part === 'tornado-spiral') && pass.objects.length > 0) {
      // Each is dressed once, for the first frame that carries it. The funnel turns whole turns a loop about its upright axis, its near face
      // from left to right (twice; once where motion is reduced), and its card is turned back to face the eye; the spiral turns one arm
      // spacing a loop (half a turn: its two arms are alike; half of that where motion is reduced, by the vapour's loop), its lower edge
      // from left to right and its arms trailing, before the cloud's face.
      const object = pass.objects[0], at = object.at.position, turn = 2 * Math.PI * envU.uLoop.value;
      if (part === 'tornado-funnel') {
        funnel ??= dressGlass(r, card(object.box[0] * TORNADO.funnel.card[0], object.box[1] * TORNADO.funnel.card[1]), funnelDress(object.box[0], object.box[1]));
        const a = turn * (pass.frame.reducedMotion === true ? 1 : TORNADO.funnel.turns);
        const k = TORNADO.funnel.lean;
        formed(funnel, object); // it comes and goes by its own arrival, as the streams do
        funnel.draw({ name: pass.name, camera: c }, capModel.makeTranslation(at[0], at[1], at[2]).multiply(capTmp.set(1, k, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)).multiply(capTmp.makeRotationY(a)), [capTmp.makeRotationY(-a).multiply(capLean.set(1, -k, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1))]);
      } else {
        const wide = 4 * cloudH; // the card covers the cloud whole and stands a cloud's height behind the masses: the cloud's own depth cuts the spiral (the dress's `inside`). The spiral stands in the cloud's own frame (the cloud's matrix and its share about its low point, as the cloud is drawn), its heart at a named place from the cloud's middle, turned and laid flat as the picture has it: it moves and scales with the cloud (the lead's ruling of Dec 8, 2026, 5:26 AM MT; the stage's box is not read for its place)
        spiral ??= dressGlass(r, card(wide, wide), spiralDress(cloudH));
        formed(spiral, object);
        spiral.draw({ name: pass.name, camera: c }, capModel.makeTranslation(sized.low[0], sized.low[1], sized.low[2]).multiply(capTmp.makeScale(sized.share, sized.share, sized.share)).multiply(capTmp.makeTranslation(-sized.low[0], -sized.low[1], -sized.low[2])).multiply(cloudMesh.matrix).multiply(capTmp.makeTranslation(TORNADO.spiral.at[0] * W, cloudCy + TORNADO.spiral.at[1] * cloudH, 0)).multiply(capTmp.makeRotationZ(TORNADO.spiral.tilt)).multiply(capTmp.makeScale(1, TORNADO.spiral.flat, 1)).multiply(capTmp.makeRotationZ(Math.PI * envU.uVLoop.value)), [capLean.makeTranslation(0, 0, -cloudH)]);
      }
    }
    if (part === 'windy-streams' || part === 'dust-streams' || part === 'hurricane-spiral' || part === 'drop') {
      // Dressed for the first frame that carries them, the three cuts at once (a step of level makes nothing new), the mesh as wide as that
      // frame's box. Every object of the part is drawn, at its own place, turn and width, formed as far as its own arrival says: the glass
      // is rigid and moves only as a whole (its hover and its turn, one cycle a loop). Dust's stand a little lower and to the right.
      // Hurricane's two arms and eye (./glass/hurricane.ts) go the same way, but for the rise: the stage's seat carries theirs (src/scenes/hover.ts).
      // Humidity's drop (./glass/drop.ts) goes the same way, as tall as its box; its rise is written here (the stage moves Now's parts alone).
      for (const object of pass.objects) {
        const wide = object.box[0] * object.at.scale[0], at = object.at, by = 2 * Math.PI * (envU.uLoop.value + hover.y), dust = part === 'dust-streams', storm = part === 'hurricane-spiral';
        let one = streams.get(part);
        if (!one) streams.set(part, one = { cuts: new Map(levelsHeld.map((l) => [l, part === 'drop' ? dressGlass(r, dropGlassMesh(wide, object.box[1] * object.at.scale[1], capture ? 'high' : l), DROP.dress) : storm ? dressGlass(r, hurricaneMesh(wide, capture ? 'high' : l), HURRICANE.dress) : dressGlass(r, streamsMesh(wide, capture ? 'high' : l), STREAMS.dress)])), wide });
        const share = wide / one.wide, dress = one.cuts.get(level)!;
        capModel.makeTranslation(at.position[0] + (dust ? STREAMS.dust.across * wide : 0), at.position[1] + (storm ? 0 : object.box[1] * at.scale[1] * MOTION.hoverShare * Math.sin(by)), at.position[2])
          .multiply(capTmp.makeRotationFromEuler(streamsTurn.set(rad(at.rotation[0]), rad(at.rotation[1]) - rad(MOTION.turnDeg) * Math.cos(by), rad(at.rotation[2]), 'XYZ'))).multiply(capTmp.makeScale(share, dust ? share * STREAMS.dust.tall : share, share));
        // Humidity's water (./glass/drop.ts, `dropWater`): the top at the height the staged drop carries, in the frame of the mesh as it was made.
        if (part === 'drop') { const held = object.values.level; dress.level(...dropWater(one.wide, (object.box[1] * at.scale[1]) / share, typeof held === 'number' ? held : DROP.water.noLevel, envU.uLoop.value, pass.frame.reducedMotion === true)); }
        if (part === 'drop') dress.bubbles(dropBubbles(one.wide, (object.box[1] * at.scale[1]) / share, typeof object.values.level === 'number' ? object.values.level : DROP.water.noLevel, envU.uLoop.value)); // Humidity's bubbles, by the loop's place
        if (part === 'drop') dress.mist(...dropMist(typeof object.values.mist === 'number' ? object.values.mist : undefined, envU.uLoop.value, pass.frame.reducedMotion === true)); // Humidity's mist over the water
        formed(dress, object);
        dress.draw({ name: pass.name, camera: c }, capModel);
        // Humidity's drip (./glass/drop.ts, `dropDrip`): a bead of the same glass that swells in the hanging bead, lets go and falls to the sea (the stage's level 0), where it ends.
        if (part === 'drop') {
          const tall = (object.box[1] * at.scale[1]) / share, drip = dropDrip(typeof object.values.level === 'number' ? object.values.level : DROP.water.noLevel, envU.uLoop.value, loopSec, MOTION.g, RAIN.S, pass.frame.reducedMotion === true);
          dripAt.set(0, -tall / 2 + DROP.bead * tall, 0).applyMatrix4(capModel);
          if (drip && drip[1] > 0 && dripAt.y - drip[0] > 0) {
            let bead = dropBeads.get(level);
            if (!bead) dropBeads.set(level, bead = dressGlass(r, dropBeadMesh(tall), DROP_BEAD_DRESS));
            bead.level(0, 0, 0, 0); bead.mist(0, 0);
            formed(bead, object);
            bead.draw({ name: pass.name, camera: c }, capModel.makeTranslation(dripAt.x, dripAt.y - drip[0], dripAt.z).multiply(capTmp.makeScale(share * drip[1], share * drip[1], share * drip[1])));
          }
        }
      }
    }
    if (part === 'snow-cap' && pass.objects.length > 0 && sculptureHere) {
      // Made from the cloud's own mesh on the first frame that carries it; it stands on the cloud as the frame has it
      // (its hover, its turn, and its size about its own low point).
      if (snowCap === undefined) {
        const g = cloud.geometry, mesh = capMesh(g.getAttribute('position').array, g.getAttribute('normal').array, g.getAttribute('aRadius').array, seed);
        snowCap = mesh ? dressGlass(r, mesh, { name: 'snow-cap', body: 'solid', grade: 'light', arrival: CAP.arrival, rim: CAP.rim, blur: CAP.blur, milk: { lobes: [[0, cloudCy, 0, CAP.massM]], sigmaPerM: CAP.perM, tileM: 1, noise: 0, bright: CAP.bright, cover: CAP.cover, sun: CAP.sun, fill: CAP.fill, facet: CAP.facet } }) : null;
      }
      if (snowCap) {
        capModel.makeTranslation(sized.low[0], sized.low[1], sized.low[2]).multiply(capTmp.makeScale(sized.share, sized.share, sized.share)).multiply(capTmp.makeTranslation(-sized.low[0], -sized.low[1], -sized.low[2])).multiply(cloudMesh.matrix);
        formed(snowCap, pass.objects[0]);
        snowCap.draw({ name: pass.name, camera: c }, capModel);
      }
    }
  }

  // The frame's glass against the built cloud: its share of the built width and its own low point. While the cloud is
  // drawn at another size than it was built, what its shaders read in metres of the scene is handed as the built
  // cloud has it (the camera, the screen's matrix, the small lights of light()), and given back after the draw.
  const sized = { share: 1, low: [0, 0, 0] as [number, number, number] };
  const camSized = new THREE.Camera(), camSizedOwn = new THREE.Camera();
  camSized.matrixAutoUpdate = camSized.matrixWorldAutoUpdate = camSizedOwn.matrixAutoUpdate = camSizedOwn.matrixWorldAutoUpdate = false;
  const viewProjKept = new THREE.Matrix4(), nearKept: number[] = [];
  function sizedOpen(c: THREE.Camera): THREE.Camera {
    viewProjKept.copy(viewProj);
    sizeCamera(camSizedOwn, cam, sized.low, sized.share);
    viewProj.multiplyMatrices(camSizedOwn.projectionMatrix, camSizedOwn.matrixWorldInverse);
    const at = nearU.uGlowAt.value;
    nearKept.length = at.length; for (let i = 0; i < at.length; i++) nearKept[i] = at[i];
    sizeNear(at, nearKept, sized.low, sized.share);
    return sizeCamera(camSized, c, sized.low, sized.share);
  }
  function sizedClose() {
    viewProj.copy(viewProjKept);
    const at = nearU.uGlowAt.value;
    for (let i = 0; i < at.length; i++) at[i] = nearKept[i];
  }

  let flashes: Flash[] = [], boltsLit = 0; // the last frame's lightning, for info()
  const flashAt = new THREE.Vector3();
  const bolt = createBolt(); // the strike's channel, seen
  let snowCap: GlassDress | null | undefined; // the cap of snow (./glass/cap.ts): undefined until a frame carries it, null where the cloud holds none
  const capModel = new THREE.Matrix4(), capTmp = new THREE.Matrix4(), capLean = new THREE.Matrix4();
  const dropBeads = new Map<Level, GlassDress>(), dripAt = new THREE.Vector3(); // Humidity's falling bead (./glass/drop.ts), a cut each, made on the first frame one falls
  let backCloud: GlassDress | undefined; // the second cloud of Cloudy (./glass/back.ts): undefined until a frame carries it
  const streams = new Map<string, { cuts: Map<Level, GlassDress>; wide: number }>(), streamsTurn = new THREE.Euler(); // the wind sculpture (./glass/streams.ts), by part: its three cuts
  /** A body formed as far as its own arrival says (MOTION 9.1); whole where the frame hands none. */
  const formed = (dress: GlassDress, object: WorldObject) => { const a = object.arrival; dress.arrival(a ? a.glass : 1, a ? a.vapour : 1, a ? a.opacity : 1); };
  let funnel: GlassDress | undefined, spiral: GlassDress | undefined; // the two bodies of Tornado (./glass/tornado.ts): undefined until a frame carries them
  function runFrame(frame: WorldFrame, camera: THREE.Camera, drawers: readonly PipelineDrawer[]) {
    const r = renderer;
    const keep = { target: r.getRenderTarget(), autoClear: r.autoClear, infoReset: r.info.autoReset };
    setCameras(frame, camera);
    // The sculpture stands where the frame's glass object stands; at rest that is over the origin, its low point at world.sculptureLowM.
    const glass = frame.objects.find((object) => object.part === 'glass');
    // The bow is the sculpture's own (MOTION 3.6; SCREENS section 4: the far sky draws no bow): a frame with no
    // sculpture in it draws none. The frame holds no object of a part `rainbow`, so the glass stands for it.
    sculptureHere = glass !== undefined;
    // The rain, its rings and its crowns are drawn while an object of part `rain` is in the frame, whatever the
    // sculpture over it is (a kind whose cloud is not this glass, and a move between two kinds: MOTION 9.3, the
    // last of the old weather lands during beats 1 and 2; the weather never stops in the air).
    rainHere = frame.objects.some((object) => object.part === 'rain');
    feetHere = feetRings.stand(frame.objects, frame.reducedMotion === true); // the water's: read once a frame
    // The touch on the sculpture (MOTION 9.6), as the runtime hands it on the object: its rise is in the pose already;
    // the rim's brightness and the ring of light are drawn here. The ring's middle is the point touched, or the
    // sculpture's own middle where no point is given; its reach is a named share of the sculpture's seen width.
    const touch = (glass as { touch?: ObjectTouch | null } | undefined)?.touch ?? null;
    touchU.uTouchRim.value = touch ? touch.rimBrightness - 1 : 0;
    if (glass && touch) {
      const c = frame.camera, f = frame.format;
      const here = touchAt.set(glass.at.position[0], glass.at.position[1], glass.at.position[2]);
      const away = here.distanceTo(cam.position);
      const reach = (GLASS.touchRing.reach * glass.box[0] * c.focalPx) / Math.max(away, 1e-6) / f.height;
      const on = here.applyMatrix4(viewProj);
      const middle: [number, number] = touch.atPx ? [touch.atPx[0] / f.width, 1 - touch.atPx[1] / f.height] : [on.x * 0.5 + 0.5, on.y * 0.5 + 0.5];
      const set = touchUniforms(touch.ringOfLight, middle, reach);
      touchU.uTouchRing.value.set(...set.ring); touchU.uTouchWide.value = set.wide;
    } else { touchU.uTouchRing.value.set(0, 0, 0, 0); }
    // The sculpture's arrival: the shell reads how far the glass is clear and the body's opacity (uArrival); the
    // vapour's own drawer is handed the three numbers untouched. None, or whole, is the body at rest: no blend.
    const arrival = glass?.arrival ?? null;
    const arrivalWhole = arrival === null || (arrival.glass >= 1 && arrival.opacity >= 1);
    arrivalU.uArrival.value.set(arrival?.glass ?? 1, arrival?.opacity ?? 1, GLASS.arrival.spread);
    for (const m of [glassMat, glassMirrorMat]) { m.blending = arrivalWhole ? THREE.NormalBlending : THREE.CustomBlending; m.transparent = !arrivalWhole; }
    const airBetween = frame.air as { kindFrom?: string | null; kindTo?: string | null; kindShare?: number }; // the vapour's builder's line, Dec 11, 2026: the vapour's row glides between the move's two kinds (./vapour/index.ts, BETWEEN TWO KINDS)
    const vapourFrame = { kind: frame.air.kind ?? undefined, kinds: [airBetween.kindFrom ?? undefined, airBetween.kindTo ?? undefined], between: { from: airBetween.kindFrom, to: airBetween.kindTo, share: airBetween.kindShare }, loopSeconds: loopSec, arrival: arrival === null ? null : { glass: arrival.glass, vapour: arrival.vapour, opacity: arrival.opacity }, sunBall: sunBallOf(frame.objects, SHOULDER_SUNS, glass, cloudStood((((frame.motionBars / MOTION.loopBars) % 1) + 1) % 1)) /* the sun's ball beside the cloud (Partly Cloudy, Showers), for the vapour's lamp: ./light/sun-ball.ts; null in every other frame */ };
    updateVapourUniforms(vapOwn, vapourFrame);
    setVapourProgram([glassMat, halfMarchMat, halfKeyMat, glassMirrorMat, vapMat], vapourFrame);
    const offset = sculptureOffset(glass, LOW); // from this frame's sculpture alone (Q39)
    sized.share = sculptureSize(glass, W); sized.low = [offset[0], LOW + offset[1], offset[2]]; // and its size, about its own low point
    // The bow's run is the runtime's event (frame.events), not motion time. Before the launch there is no bow: a
    // move that brings `rainbow` from another kind, or an opening, with no bow.shoot running yet, is before it.
    const airMove = frame.air as { kindFrom?: string | null; kindTo?: string | null };
    const arriving = (frame as { opening?: unknown }).opening != null || (airMove.kindTo === 'rainbow' && airMove.kindFrom != null && airMove.kindFrom !== 'rainbow');
    const restOf = (air: WorldSkyEnd['air'], deg: number) => skyRestDeg(air, (name) => (config.kinds as Record<string, { headingDeg?: number } | undefined>)[name]?.headingDeg, deg);
    // The instant the sky and the sea show: the frame's own, and on the Map the hours the time bar stands past it (the stage's line, src/scenes/map/shown.ts).
    state(frame.motionBars, worldShownMs(frame), frame.camera.headingDeg, frame.place, offset, frame.air, bowRun(frame.events, arriving), restOf(frame.air, frame.camera.headingDeg), frame.skyEnds, restOf, frame.format.reflow, frame.objects.some((object) => object.part === 'hour-ring' && (object.arrival?.share ?? 1) > 0));
    // seam (vapour), by the lead's ruling of Dec 7, 2026, 2:24 PM MT: the vapour's own share of its loop. As uLoop at
    // full motion; under the reduced word (law M10) at half rate, closing over two loops.
    if (frame.reducedMotion === true) envU.uVLoop.value = (((frame.motionBars / (2 * MOTION.loopBars)) % 1) + 1) % 1;
    setSkyShade(skyU, frame.shade, rtH, pr, frame.camera, rtW / pr, undefined, frame.air); // the soft shade behind the type: the scene's one field (./shared/shade.ts), filled once a frame
    // The frame's lightning, from its running events: where the cloud stands, by the exposure of the hour. None where no sculpture stands or no flash gives light.
    flashes = flashesOf(frame, seed, MOTION.beatsPerBar, config.motion.liveBeatSeconds);
    const heartAt = flashAt.set(0, cloudCy, 0).applyMatrix4(model);
    // The cloud's middle and its size as the frame has them: the built ones where the frame's glass is the built width.
    const heartHere = sized.share === 1 ? [heartAt.x, heartAt.y, heartAt.z] as const : toFrame([heartAt.x, heartAt.y, heartAt.z], sized.low, sized.share);
    const flashBody = { middle: heartHere, widthM: W * sized.share, heightM: cloudH * sized.share, waterY: 0 };
    // The stroke's lights by the nearness of the view (LIGHTNING.near; fault 318, law M10): the cloud's box as a share of the
    // frame's area. One share for the cloud's lights, its bolt and its channel; the Storm tower's stroke below keeps its own.
    const seenPx = frame.camera.focalPx / Math.hypot(cam.position.x - heartHere[0], cam.position.y - heartHere[1], cam.position.z - heartHere[2]); // CSS px to a metre at the cloud's middle
    const strokeShare = lightningShare(exposureOf(LIGHTNING.fitSunDeg), postMat.uniforms.uExposure.value) * closeCut((flashBody.widthM * flashBody.heightM * seenPx * seenPx) / (frame.format.width * frame.format.height));
    const bolts = sculptureHere ? lightningLights(flashes, flashBody, strokeShare) : [];
    // The strike's channel: from the flash's place inside the cloud to the water under it, lit by the strokes alone.
    const strike = bolts.length > 0 ? flashes.find((flash) => flash.name === LIGHTNING.strike) : undefined;
    const from = strike ? lightningLights([{ ...strike, share: 1, sources: 1 }], flashBody)[0]?.centreM : undefined; // the strike's own place, whatever else flashes
    bolt.set(strike && from ? { seed, startBars: strike.startBars, top: [from[0], from[1], from[2]], foot: [from[0], 0, from[2]], share: boltShare(strike.strokes, strike.sinceS) * strokeShare, grown: boltGrown(strike.sinceS), exposure: exposureOf(LIGHTNING.fitSunDeg), widthPx: rtW, heightPx: rtH } : null);
    // The water's: the bolt's foot for the sea (x, z, the glare's reach in metres, and 1 while the channel is lit; all 0 otherwise, so a frame with no strike reads nothing).
    { const at = bolt.lit ? strikeFoot(flashes, flashBody) : null; bgMat.uniforms.uBoltFoot.value.set(at ? at[0] : 0, at ? at[2] : 0, at && from ? BOLT.foot.reach * Math.hypot(from[0] - at[0], from[1] - at[1], from[2] - at[2]) : 0, at ? 1 : 0); }
    // The channel's own light in light(), on its own line: with the heart's and the foot's, in the lightning's places.
    if (strike && from) bolts.push(...channelLights(seed, strike.startBars, [from[0], from[1], from[2]], [from[0], 0, from[2]], boltShare(strike.strokes, strike.sinceS) * strokeShare, boltGrown(strike.sinceS)));
    // The Storm tower's strike (MOTION 8.3): its lights enter light() in the lightning's places, with the tower's own boxes as the body (the anvil the cloud the heart stands in, the column's under side the level its channel ends on). None in a frame with no tower.
    bolts.push(...towerLights(frame.objects.filter((object) => object.part === TOWER_PART), flashes, seed, lightningShare(exposureOf(LIGHTNING.fitSunDeg), postMat.uniforms.uExposure.value)));
    boltsLit = bolts.length;
    cloudWallU.uNearLine.value.set(bolts.length > 0 ? GLASS.nearLine.lines : 0, bolts.length > 0 ? GLASS.nearLine.hoop : 0);
    crownMat.uniforms.uCrownNear.value = bolts.length > 0 ? CROWN.near : 0; // the water's: a flash whitens the crowns' broken water (see CROWN.near); 0 with no flash, so the week's suns leave no trace in them
    crownMat.uniforms.uCrownStill.value = frame.reducedMotion === true ? 1 : 0; // the water's: under reduced motion the crowns are low mounds with no spray (./water/settings.ts, CROWN.reduced; MOTION 2.2)
    // seam (pipeline): the plate of ice for the sea (x, z, its radius in metres, how far it is here; all 0 with no plate).
    { const ice = frame.objects.find((object) => object.part === 'ice-plate'); bgMat.uniforms.uIcePlate.value.set(ice ? ice.at.position[0] : 0, ice ? ice.at.position[2] : 0, ice ? 0.5 * ice.box[0] * ice.at.scale[0] : 0, ice ? glassHere(ice) : 0); } // times `glass`: a plate that leaves or comes in a move (to the Map and back, where it is not staged) thins with its forming; `opacity` alone stays 1 in it
    // seam (water): the pads and the pans leave the sea as the Map's slab rises through it (the lead's ruling of Dec 7, 2026: squared). Whole with no slab staged and on a move's first frame, where the land's highest point stands as far under the sea as a sunk thing does (the motion's UNDER_SEA_M under, by the slab's own `landHighM` over its top); at nothing when that point meets the water.
    const slab = frame.objects.find((object) => object.part === SLAB_PART), afloat = slab ? Math.min(1, Math.max(0, -(rideM(slab, 0) + (+(slab.values[OVER_BOX_KEY] as number) || 0)) / UNDER_SEA_M)) ** 2 : 1;
    // The water's: the pads of slush for the sea, under the fall of snow (the x and z of its middle, its width in metres, how far it is here, by the fall's own stop and start through a move: `slushLies`, ./water/stand.ts; all 0 with no fall and in every kind but `snow`: a blizzard's sea holds none; see ./water/slush.ts).
    { const fall = frame.air.kind === 'snow' ? frame.objects.find((object) => object.part === 'snow') : undefined; const field = bgMat.uniforms.uSlush.value.set(fall ? fall.at.position[0] : 0, fall ? fall.at.position[2] : 0, fall ? fall.box[0] * fall.at.scale[0] : 0, fall ? afloat * (fall.arrival ? fall.arrival.opacity : 1) * slushLies(fall.values) : 0); if (fall) slushSizes(frame.shade, field, cam, frame.format.width, frame.format.height, bgMat.uniforms.uPadSize.value); } // the sizes: each pad gives up its size where the frame's type stands at its own middle (./water/slush.ts, slushSizes)
    // The water's: the pans of ice for the sea, about the sculpture's place (its x and z, how far it is here as glass: the pans go and come with the crystal's clouding over and clearing; all 0 in every kind but `cold`; see ./water/pans.ts).
    { const crystal = frame.air.kind === 'cold' ? frame.objects.find((object) => object.part === 'cold-crystal') : undefined; bgMat.uniforms.uPans.value.set(crystal ? crystal.at.position[0] : 0, crystal ? crystal.at.position[2] : 0, crystal ? afloat * glassHere(crystal) : 0); }
    // Row 340, the sea in a change of size (the frame's `reflow`; ./water/reflow.ts). Every number of the sea that is a layout's own is the two layouts' mixed, so the frame where the layout's word turns holds the same numbers on both sides; at rest each is the layout's own, to the bit.
    const reflow = frame.format.reflow ?? null, resized = !!reflow && reflow.from !== reflow.to, standM = reflow ? Math.min(config.camera.now[reflow.from].distanceM, config.camera.now[reflow.to].distanceM) : camCfg.distanceM; // the world's: the stand the nearness is measured against, the nearer of the two
    // ONE sea through the move, its long waves handed over one at a time (the relay): each long wave of the smaller layout's list sinks to nothing and the larger layout's wave of the same number rises in its place, the waves taking their turns in a fixed order, so at any frame all but a few stand whole. The fine set is the smaller layout's through the move. A layout of four reads along the view folds them onto two reads' places just about the frame where the layout's word turns (uTapFold). Back the other way the same frames are met in reverse.
    { const u = seaMat.uniforms, own = seaList(layout);
      u.uSeaA.value = own.a; u.uSeaPhA.value = own.pa; u.uSeaB.value = own.b; u.uSeaPhB.value = own.pb; bgMat.uniforms.uLostA.value = own.lostA; bgMat.uniforms.uLostB.value = own.lostB;
      bgMat.uniforms.uTapFold.value = resized ? tapFold(layout, reflow!.from, reflow!.to, reflow!.share, REFLOW_TURN.at[`${reflow!.from}>${reflow!.to}`] ?? 0.5) : 0;
      if (resized) {
        const up = reflowUp(reflow!.from, reflow!.to), place = relayPlace(reflow!.from, reflow!.to, reflow!.share), lo = seaList(up ? reflow!.from : reflow!.to), hi = seaList(up ? reflow!.to : reflow!.from);
        for (let j = 0; j < perSet; j++) { const turn = relayWave(j, perSet, place), of = turn.larger ? hi : lo, v = of.a[j]; relayA[j].set(v.x, v.y, v.z * turn.height, v.w); relayPh[j] = of.pa[j]; }
        u.uSeaA.value = relayA; u.uSeaPhA.value = relayPh; u.uSeaB.value = lo.b; u.uSeaPhB.value = lo.pb;
        bgMat.uniforms.uLostA.value = lo.lostA.map((v, i) => v + (hi.lostA[i] - v) * place); bgMat.uniforms.uLostB.value = lo.lostB.map((v, i) => v + (hi.lostB[i] - v) * place); } }
    const byLayout = (of: (l: Layout) => readonly number[]): number[] => { if (!resized) return [...of(layout)]; const to = of(reflow!.to), w = reflowWeight(reflow!.from, reflow!.to, reflow!.share); return of(reflow!.from).map((from, i) => from + (to[i] - from) * w); }; // a layout's own number through the move: the smaller layout's held longer, as the relay's place is
    (bgMat.uniforms.uClose.value as THREE.Vector3).x = standM; (crownMat.uniforms.uClose.value as THREE.Vector3).x = standM;
    { // The water's (fault row 595, ruling D1184): written every frame, not only in a move. They were written only while the frame carried a reflow, and the frame after the move's end carries none: the last frame of the move left its mix of the two layouts in these numbers, so a page that came through a size move drew another sea than a fresh page, for good. At rest `byLayout` gives the layout's own numbers, the same the pipeline is made with.
      const u = bgMat.uniforms, one = (of: (l: Layout) => number) => byLayout((l) => [of(l)])[0];
      u.uCrest.value = one((l) => WATER.crestAcross[l]) * crestSide; (u.uChop.value as THREE.Vector2).fromArray(byLayout((l) => WATER.chop[l]));
      (u.uSteepCam.value as THREE.Vector4).fromArray(byLayout((l) => [...WATER.steepCam.relief[l], WATER.steepCam.crossBy[l]]));
      { const light = byLayout((l) => WATER.steepCam.light[l]), v = u.uSteepLight.value as THREE.Vector4; light.forEach((x, i) => v.setComponent(i, x)); }
      u.uSteepShape.value = one((l) => WATER.steepShape[l]); u.uHorizonSoft.value = one((l) => WATER.horizonSoft[l]); u.uHorizonCurve.value = one((l) => WATER.horizonCurve[l]); u.uSkySpan.value = one((l) => WATER.skySpan[l]);
      { const row = byLayout((l) => WATER.horizonRow[l]), v = u.uHorizonRow.value as THREE.Vector3; v.x = row[0]; v.y = row[1]; }
      u.uFootBy.value = one((l) => WATER.footSoftBy[l]); u.uColumnDim.value = one((l) => WATER.columnDim[l]); u.uOwnTall.value = one((l) => WATER.columnOwn.tallShare[l]);
    }
    { const close = closeOf(cam.position.x, cam.position.z, standM), [skyLow, fallOver, farLift, skyLift] = acrossKinds(frame.air, (kind) => byLayout((l) => { const read = curtainsRead(kind, l, close); return [read.skyLow, read.fallOver, read.farLift, read.skyLift]; })); bgMat.uniforms.uSkyLow.value = skyLow; bgMat.uniforms.uSkyLift.value = skyLift; (bgMat.uniforms.uSteep.value as THREE.Vector2).y = fallOver; (bgMat.uniforms.uFarLift.value as THREE.Vector3).x *= Math.max(farLift, 0); } // the water's: the curtains' image on the sea with the camera close, and no dark band under the line under the curtains (see WATER.curtainsImage)
    bgMat.uniforms.uSkyAcross.value = acrossKinds(frame.air, (kind) => [curtainsAcross(kind)])[0]; // the water's: the curtains' image read softly across the bearing (see WATER.curtainsImage.across)
    { const [at, share] = pawNow(frame.events, frame.reducedMotion === true); (bgMat.uniforms.uPaw.value as THREE.Vector2).set(at, share * acrossKinds(frame.air, (kind) => [pawShare(kind)])[0]); } // the water's: the cat's paw of a gust (./water/paw.ts); 0 with no gust
    bgMat.uniforms.uSwellLow.value = acrossKinds(frame.air, (kind) => [swellLow(kind)])[0] * byLayout((l) => [WATER.nightSwell.by[l]])[0]; // the water's: the night's level streaks (see WATER.nightSwell), by this layout's share
    { const close = closeOf(cam.position.x, cam.position.z, standM), [fallFrom, swellGain, swellLonger] = acrossKinds(frame.air, (kind) => seaCloseTimes(kind, close)), swell = bgMat.uniforms.uSwell.value as THREE.Vector4; (bgMat.uniforms.uSteep.value as THREE.Vector2).x = byLayout((l) => [WATER.steepFall[l][0]])[0] * fallFrom; swell.x = WATER.closeSwell.timesLonger * swellLonger; swell.y = WATER.closeSwell.gain * swellGain; } // the water's: the sea with the camera close, by kind (./water/sunny.ts, SUNNY_SEA.close); the layout's own numbers on its own screen
    bgMat.uniforms.uSlab.value = standSlab(frame.objects); (bgMat.uniforms.uSlabEdge.value as THREE.Vector4).fromArray(slabEdge(frame.objects)); // the water's line (Dec 12, 2026): the sea under the storm's slab keeps the sky to the frame's foot (./water/stand.ts, standSlab; WATER.slabFoot); 0 without the slab
    seaMat.uniforms.uSeaCalm.value = seaCalm(frame.reducedMotion === true); // the water's: the swell at half height under reduced motion (./water/reduced.ts; MOTION 2.2)
    const warmDusk = byAlt(warmDuskShare), stormLook = acrossKinds(frame.air, (kind) => seaStormLook(kind, warmDusk)); // the water's: the storm sea by kind, all 0 for every kind but a storm's (./water/storm.ts)
    bgMat.uniforms.uStorm.value = stormLook[0]; bgMat.uniforms.uMud.value = acrossKinds(frame.air, (kind) => [seaStormMud(kind)])[0]; (bgMat.uniforms.uSwellClose.value as THREE.Vector2).fromArray(acrossKinds(frame.air, (kind) => stormCloseSwell(kind))); // the water's: the mud's share and the close swell's times by kind (./water/storm.ts, mud, closeLongerBy)
    { const body = byAlt(stormBodyShare); (bgMat.uniforms.uStormLook.value as THREE.Vector4).set(stormLook[1] * body, stormLook[2] * body, stormLook[3] * body, stormLook[4]); } // the water's: the body's light falls after dark (./water/storm.ts, body.fitSunDeg)
    bgMat.uniforms.uStreak.value = rainHere ? WATER.streak.keep : 0; // the water's: the crowns' images with the camera close, in a rain alone (./water/settings.ts, streak)
    { const times = seaOwnAtNight(seaDeepAfterDark(acrossKinds(frame.air, (kind) => seaOwnAtDusk(kind, [...seaDeepTimes(kind), ...byLayout((l) => seaDeepFarTimes(kind, l))], warmDusk)), byAlt(stormBodyShare)), acrossKinds(frame.air, (kind) => seaNightTimes(kind)), byAlt(warmNightShare)), deep = envU.uDeep.value; (bgMat.uniforms.uDeep.value as THREE.Vector3).set(deep.x * times[0], deep.y * times[1], deep.z * times[2]); bgMat.uniforms.uDeepFar.value.set(deep.x * times[3], deep.y * times[4], deep.z * times[5]); } // the water's: the sea's own deep colour by kind, on the sea's own uniform; the sky's and the bodies' is not moved (see ./water/sunny.ts)
    { const road = sunRoad(frame.air.kind), ball = road ? frame.objects.find((object) => object.part === road.ball) : undefined; // the water's: the glitter under the sun's sculpture, by kind (see ./water/sunny.ts); a read alone of the ball's place, width and glass
      const close = closeOf(cam.position.x, cam.position.z, standM), chop = bgMat.uniforms.uChop.value as THREE.Vector2, closeChop = bgMat.uniforms.uCloseChop.value as THREE.Vector2;
      const lit = glitterRead(frame.air.kind, close, [cam.position.x, cam.position.y, cam.position.z], ball ? { centre: ball.at.position, widthM: ball.box[0] * ball.at.scale[0] } : null, ball ? glassHere(ball) * byAlt((deg) => roadShare(frame.air.kind, kindSunDay(frame.air.kind, deg), kindSunBody(frame.air.kind, deg))) : 0); // the family's foreign line (Dec 12, 2026): a kind's sun gone by night lights no road (./family/settings.ts, KIND_SUN_NIGHT); the water's (Dec 12, 2026): the road follows the body too, gone when the body is gone (kindSunBody, the same settings)
      (glitterMat.uniforms.uGlitter.value as THREE.Vector4).set(lit.toward[0], lit.toward[1], lit.toward[2], lit.here); (glitterMat.uniforms.uGlitterAt.value as THREE.Vector4).set(lit.foot[0], lit.foot[1], lit.disc, lit.end);
      (glitterMat.uniforms.uGlitterPx.value as THREE.Vector3).set(1 / bgMat.uniforms.uPix.value, lit.size, (chop.x + (closeChop.x - chop.x) * close) / WATER.tileGain);
      (glitterMat.uniforms.uGlitterTint.value as THREE.Vector3).set(lit.tint[0], lit.tint[1], lit.tint[2]); glitterMat.uniforms.uGlitterGrey.value = lit.grey;
    }
    // The sky's line by night: all of itself with the sun up (times exactly 1), the night's share with the sun well under.
    const night = GLASS.nearLine.night, dayShare = byAlt((deg) => THREE.MathUtils.smoothstep(deg, night.sunDeg[0], night.sunDeg[1]));
    bedDay = dayShare;
    cloudWallU.uSkyLine.value.x = GLASS.skyLine.gain * (1 - (1 - night.share) * (1 - dayShare));
    cloudWallU.uClearBlue.value = GLASS.clearBlue.gain * byAlt((deg) => 1 - (1 - GLASS.clearBlue.day) * THREE.MathUtils.smoothstep(deg, GLASS.clearBlue.sunDeg[0], GLASS.clearBlue.sunDeg[1])); // whole at dusk and after, its day share with the sun high
    // Fog's pale patch at dusk (the world's builder, Dec 13, 2026, on the lead's ruling of 2:36 PM MT): in fog the sky above is the air's own pale, not a
    // blue, at every hour, and the whole gain stood as a pale patch in the dome where no vapour stands behind. The blue keeps the share GLASS.clearBlue.fog of itself
    // by the air's own share of fog's drops (the sky's measure, ./sky/air.ts dropShare of the far visibility: 1 in fog, exactly 0 in clear air, so no other kind at rest moves),
    // between a move's two kinds by the share of the way.
    const fogOf = (kind: string | null | undefined) => dropShare(farVisibilityKm(kind ?? null, frame.air.visibilityM == null ? null : mToMiles(frame.air.visibilityM)));
    const fogBetween = typeof airBetween.kindFrom === 'string' && typeof airBetween.kindTo === 'string' && typeof airBetween.kindShare === 'number' ? fogOf(airBetween.kindFrom) * (1 - airBetween.kindShare) + fogOf(airBetween.kindTo) * airBetween.kindShare : fogOf(frame.air.kind);
    // The lead's D1434: a move hands ONE eased reading for both its kinds, which crosses fog's two ends only near the move's end: the patch formed with the arriving
    // cloud and then faded (MEASURED, sunny to fog). The cloud is drawn once in a cross-over, so it goes as the one sun goes (O27, SUN_HANDS): the leaving end's own share
    // (its own kind and its own reading, the rest's very numbers) until the hands change, in the beat the sculpture is all vapour, and the arriving end's after it,
    // crossed over SUN_HANDS.wide to either side so that no frame steps. By the two skies' own parts the blue was still 0.29 of itself with the cloud clear again (MEASURED: 1.36).
    const fogEnd = (end: WorldSkyEnd) => dropShare(farVisibilityKm(end.air.kind ?? null, end.air.visibilityM == null ? null : mToMiles(end.air.visibilityM)));
    const leaving = frame.skyEnds ? THREE.MathUtils.smoothstep(frame.skyEnds.share, SUN_HANDS.at - SUN_HANDS.wide, SUN_HANDS.at + SUN_HANDS.wide) : 0;
    const fogHere = frame.skyEnds ? fogEnd(frame.skyEnds.from) * leaving + fogEnd(frame.skyEnds.to) * (1 - leaving) : fogBetween;
    cloudWallU.uClearBlue.value *= 1 - (1 - GLASS.clearBlue.fog) * fogHere;
    // The same day (the lead's D1357 of 3:17 PM MT): the sky's soft mirror on a face (GLASS.faceSky.gain) by the same share of the air: it keeps GLASS.faceSky.fog of itself in fog,
    // times exactly 1 in clear air. It is the frame's own glass (every body reads this very number), as the air is the frame's own.
    (glassU.uFaceSky.value as THREE.Vector4).y = GLASS.faceSky.gain * (1 - (1 - GLASS.faceSky.fog) * fogHere);
    updateRainUniforms(rainOwn, { visibilityM: frame.air.visibilityM, windFromDeg: frame.air.windFromDeg, windMph: frame.air.windMph, headingDeg: frame.camera.headingDeg, objects: frame.objects });
    // The frame's rain object, as the frame gives it, to the rain's own reader: when its drops are born and how many.
    const rain = frame.objects.find((object) => object.part === 'rain');
    rainBirthsNow = updateRainWeather(rainOwn, rain, { bars: frame.motionBars, loopSeconds: loopSec, kind: frame.air.kind, reducedMotion: frame.reducedMotion === true, events: frame.events });
    // The turn of layout (D1184): the two lists change hands by the move's own clock alone, so a page that came through the move and
    // a page begun at any frame of it draw the same. The list of the layout left stops its births, and the list of the layout arrived at
    // begins them, the air's time and a crown's life before the move's END (./weather/setup.ts, rainTurnAt): the last drop of the list
    // left has landed on the move's last frame and nothing of the turn stands after it. `from` is the other list of the two, whichever
    // layout this pipeline is made for; the stage's word on the fall's object, where it carries one, is read first as before.
    { const turn = frame.format.reflow ?? null, said = rainTurnSaid(rain, loopSec), hold = RAIN.births.airShownS + CROWN.lifeS / RAIN.S;
      const drop = () => { if (left) [...left.geos, ...left.mats].forEach((made) => made.dispose()); left = null; };
      rainDress(rainOwn, dressFor(turn ? turn.from : layout), dressFor(turn ? turn.to : layout), turn ? turn.share : 0);
      const ends = turn && turn.from !== turn.to && (turn.from === layout || turn.to === layout) && turn.ran !== undefined && turn.whole !== undefined;
      const hand = said ? { from: said.from, sinceS: said.sinceS, leaving: false }
        : turn && ends ? { from: turn.from === layout ? turn.to : turn.from, sinceS: rainTurnAt(turn.ran!, turn.whole!, hold, loopSec), leaving: turn.from === layout } : null;
      if (!hand || hand.from === layout || hand.sinceS < 0 || hand.sinceS >= hold || (hand.leaving && hand.sinceS === 0)) drop();
      else {
        if (!left || left.from !== hand.from) { drop(); left = leftOf(hand.from); }
        rainTurn(rainOwn.uBirths.value, left.births, hand.sinceS, loopSec, hand.leaving);
        rainBirthsNow = hand.leaving ? { ...rainBirthsNow, stoppedS: Math.max(rainBirthsNow.stoppedS, hand.sinceS) } : { ...rainBirthsNow, startedS: Math.min(rainBirthsNow.startedS, hand.sinceS) };
      }
    }
    // Where the rain stands: its object's place across and in depth, metres from the sculpture's axis (the rain's own
    // holder uPlace; the height is not moved, the drops land on the water). The rings follow by the water's rectangle.
    rainOwn.uPlace.value.set(rain?.at.position[0] ?? 0, rain?.at.position[2] ?? 0);
    ringRect.x = rainOwn.uPlace.value.x; ringRect.y = rainOwn.uPlace.value.y;
    ringMat.uniforms.uRingSeen.value = fallSeen(rain); // D1411 (a head by D1449): the rain's rings and crowns fade with the leaving fall
    ringRect.z = RINGS.squareM; if (!rain || feetRings.glide.share > 0) ringRect.copy(feetRings.square); // the water's: with no rain the rings' square stands about the feet (./water/feet.ts, footSquare)
    // The water's: a rain that lands on its box's floor (the rain's births, `atSea` false: the Storm's) lands nowhere on the sea, so it raises no ring and no crown there, and neither scene is drawn (the ring target is still cleared).
    sRing.visible = sCrown.visible = rainBirthsNow.atSea !== false;
    rainFieldOwn.set(rain, rainBirthsNow, envU.uLoop.value, loopSec); // the water's line (Dec 12, 2026): the field's rings gather and thin with the rain's veil
    shoreOwn.set(frame.objects, envU.uLoop.value, loopSec, frame.reducedMotion === true); // the water's line (Dec 12, 2026): the surf at the slab's coast, placed as the land places the body
    crownsAt(sCrown, level); // the water's: the crowns this level draws (./water/cost.ts)
    { const cross = skyCross, ends = frame.skyEnds, loop = envU.uLoop.value;
      // The panorama of a cross-over: each end's holders and sun; the leaving end's kept picture is drawn at the loop of the move's first frame.
      pano.draw(renderer, envU, undefined, undefined, cross && ends ? {
        to: () => { skyGive(skyU, cross.to); sunDir.copy(sunTo); envU.uLoop.value = loop; },
        from: (first) => { skyGive(skyU, cross.from); sunDir.copy(sunFrom); if (first) envU.uLoop.value = (((ends.startBars / MOTION.loopBars) % 1) + 1) % 1; },
        back: () => { skyGive(skyU, cross.light); sunDir.copy(sunOne); },
        fromPart: cross.fromPart, key: `${ends.startBars} ${ends.from.place.id} ${ends.from.air.kind}`,
      } : null); }
    publishGlass(renderer, glassU);
    r.autoClear = false; r.info.autoReset = false;
    r.setClearColor(black, 0);
    const shared = { behind: rtBehind.texture as THREE.Texture, mirror: rtMirror.texture as THREE.Texture, light: lit, near: nearU, dim: dimShown, bySun: byAlt /* the family's line, Dec 12, 2026: a drawer's own shares by the sun's height go by the two ends' mix in a move, as this file's own do */ }; // near: the scene's small lights (the sky's one object, the same every material of the world reads), for a drawer that writes them
    // A layer drawn alone (LAYER_VIEWS): only its parts are handed a pass. Any other word, known here or not, hands all.
    const view = frame.format.diagnostic;
    const layer = view === null ? undefined : LAYER_VIEWS.get(view);
    const inPass = (name: PassName) => drawers.filter((d) => (d.drawer.passes ?? ['behind']).includes(name) && (layer === undefined || (!d.standIn && (layer as readonly string[]).includes(d.part ?? ''))));
    const call = (name: PassName, target: THREE.WebGLRenderTarget, clear: boolean, list = inPass(name)) => {
      r.setRenderTarget(target); if (clear) r.clear(true, true, false);
      const mirrored = name === 'mirror';
      for (const d of list) {
        r.setRenderTarget(target);
        const held = heldNow();
        const triangles = r.info.render.triangles, calls = r.info.render.calls;
        d.drawer.draw({ name, mirrored, shared: { ...shared, near: nearDesks.deskOf(d.part) }, frame, objects: d.objects, camera: mirrored ? camMirror : cam });
        drawnAdd(d.standIn ? 'stand-ins' : d.part ?? 'unnamed', r.info.render.triangles - triangles, r.info.render.calls - calls);
        madeAdd(d.standIn ? 'stand-ins' : d.part ?? 'unnamed', held);
      }
    };
    drawnBy.clear();
    nearDesks.open({ ring: ringLightsAsked(drawers.find((d) => !d.standIn && d.part === 'hour-ring')?.objects ?? []), lightning: bolts.length, jars: jarLightsAsked(frame.objects) }); // the small lights' places, in the stated order
    // Lightning (light/lightning.ts): the frame's flashes enter light() here, before any draw, so every pass of the frame
    // reads them. The week's suns are entered here too, at every frame's start, by the family's own formula of the frame
    // (what its drawers write again as they draw): the glass in the mirror pass and the rain read light()'s nearby
    // lights before those drawers, and must not read the suns of the frame drawn before. Every pass of a frame reads
    // that frame's own lights (the lead's ruling of Dec 6, 12:40 PM MT).
    if (bolts.length > 0) setNear(nearDesks.deskOf('light'), bolts);
    setNear(nearDesks.deskOf('platforms'), sunLights(frame, byAlt(fireShare)));
    ringsNow(); call('stamp', rtRings, true);
    bowMirrored = false; crownsMirrored = false;
    call('mirror', rtMirror, true);
    if (bowMirrored) { r.setRenderTarget(rtMirror); r.render(sBowMark, camMirror); } // the bow's mark for the sea: depth only, after the mirror's last draw
    mirrorCopies(); // the water's: the mirror's smaller copies, once, after its last draw
    // The water's: the crowns' images are drawn into the mirror's full size only, after its copies. The sea's column
    // reads the copies: with the crowns in them a rain's landings stood as one pale level bar with straight edges
    // on the sea (Desktop, rainbow). The tight image and the close camera's streak read the full size and keep them.
    if (crownsMirrored) { r.setRenderTarget(rtMirror); r.render(sCrown, camMirror); if (left) r.render(left.crown, camMirror); }
    // Behind the glass: the sky first, then the stand-ins (which would be covered by it), then the rest.
    const behind = inPass('behind');
    const first = behind.filter((d) => !d.standIn && BEFORE_STAND_INS.includes(d.part ?? ''));
    const standIns = behind.filter((d) => d.standIn);
    const rest = behind.filter((d) => !d.standIn && !BEFORE_STAND_INS.includes(d.part ?? ''));
    bowBehind = false;
    call('behind', rtBehind, true, [...first, ...standIns, ...rest]);
    copyMat.uniforms.uTex.value = rtBehind.texture; r.setRenderTarget(rtScene); r.clear(true, true, false); r.render(sCopy, cam);
    if (bowBehind) { bowAt(1 - GLASS.bowThrough); r.render(sBow, cam); bowAt(1); } // the rest of the bow, which the glass covers
    call('glass-back', rtBack, true);
    // The bodies of the glass pass that stand behind the sculpture (GLASS.behindShare) are drawn first, and the scene
    // as it then stands is copied into the picture behind: every glass reads that one picture, so without the copy
    // the cloud's clear glass showed the sky where such a body stands, and its depth hid the body. With no such body
    // nothing is copied and the pass is drawn in its one order, as before.
    const inGlass = inPass('glass');
    const farZ = glass === undefined ? 0 : glass.at.position[2] - GLASS.behindShare * glass.box[0] * glass.at.scale[0];
    const far = glass === undefined ? [] : inGlass.filter((d) => !d.standIn && d.part !== 'glass' && d.part !== 'snow-cap' && d.objects.length > 0 && d.objects.every((object) => object.at.position[2] <= farZ));
    if (far.length > 0) {
      call('glass', rtScene, false, far);
      r.setRenderTarget(rtBehind); copyMat.uniforms.uTex.value = rtScene.texture; r.render(sCopy, cam);
    }
    // The spiral of Tornado stands before the cloud's face and shows it between its arms, and is cut by the cloud's own
    // depth (the dress's `inside`): it is drawn straight after the cloud, while no other body of the pass has written
    // a depth, and the scene as it then stands, the cloud in it, is copied into the picture behind first.
    const near = inGlass.filter((d) => d.part === 'tornado-spiral' && d.objects.length > 0);
    const others = far.length + near.length > 0 ? inGlass.filter((d) => !far.includes(d) && !near.includes(d)) : inGlass;
    if (near.length > 0) {
      call('glass', rtScene, false, others.filter((d) => d.part === 'glass'));
      r.setRenderTarget(rtBehind); copyMat.uniforms.uTex.value = rtScene.texture; r.render(sCopy, cam);
      call('glass', rtScene, false, near);
    }
    call('glass', rtScene, false, near.length > 0 ? others.filter((d) => d.part !== 'glass') : others);
    call('front', rtScene, false);
    // What lies over the scene (the interface's panels): drawn into the scene after the front, before the glow and the
    // post, never into the mirror.
    call('over', rtScene, false);
    // What stands on a panel (O25: an icon on a panel lay under the panel's glass): drawn after the panels, into the
    // scene, over everything in it (the depth is cleared first). Its glass reads the picture behind it where every
    // glass does (uBehind); that target is free once the front is drawn, so the scene as it stands, panels and all,
    // is copied into it. While no drawer has anything for the pass nothing is copied, cleared or drawn.
    const onPanels = inPass(OVER_GLASS);
    if (onPanels.length > 0 && (frame.icons.length > 0 || onPanels.some((d) => d.objects.length > 0))) {
      copyMat.uniforms.uTex.value = rtScene.texture; r.setRenderTarget(rtBehind); r.render(sCopy, cam);
      r.setRenderTarget(rtScene); r.clear(false, true, false);
      call(OVER_GLASS, rtScene, false, onPanels);
    }
    // `diag=no-glow`: the same frame with the glow left out (the test no-veil sets the two side by side).
    postMat.uniforms.uBloom.value = glow && frame.format.diagnostic !== NO_GLOW_VIEW ? glow.strength : 0;
    // `diag=raw` and a layer drawn alone: the scene as it stands, before the glow, the tone curve, the grade and the grain.
    const plain = view === RAW_VIEW || layer !== undefined;
    if (!plain) drawGlow(r); else GLOW_BED.length = 0;
    r.setRenderTarget(keep.target);
    const own = r.getPixelRatio();
    r.setViewport(0, 0, Math.round(width * pixelRatio) / own, Math.round(height * pixelRatio) / own); r.render(plain ? sRaw : sPost, cam);
    // The small bodies' boxes again, softened (./light/post.ts): one draw over the last pass's picture, and none where the frame has no box or the level draws none.
    if (!plain && SOFT.levels[level] && softLay(frame)) r.render(sSoft, cam);
    last = { triangles: r.info.render.triangles, calls: r.info.render.calls };
    r.autoClear = keep.autoClear; r.info.autoReset = keep.infoReset;
  }

  // The bow as the last frame drew it, for a measure (lab/glass/bow-proof.mjs): its lit share, the launch's and the
  // end's angles, and in px of the drawn size the middle line (`BOW_SEEN_POINTS` places from the circle's top to its
  // end), the launch's place, the lit end's place, the band's half width and the grown head's reach at the lit end.
  function bowSeen() {
    const u = bowU.uBow.value, arc = bowU.uBowArc.value, side = bowU.uBowState.value.w, edge = bowU.uBowEdge.value, lit = bowU.uBowState.value.x;
    const middleR = u.z * (1 - arc.z / 2);
    const seen = (angle: number, r: number): [number, number] => { bowPoint.set(u.x + side * r * Math.sin(angle), u.y + r * Math.cos(angle), u.w).applyMatrix4(viewProj); return [(0.5 + 0.5 * bowPoint.x) * rtW, (0.5 - 0.5 * bowPoint.y) * rtH]; };
    const front = edge + (arc.y - edge) * lit, a = seen(front, middleR), b = seen(front, u.z);
    const pxPerM = Math.hypot(a[0] - b[0], a[1] - b[1]) / (u.z - middleR);
    return {
      lit, edgeRad: edge, endRad: arc.y, edgePx: seen(edge, middleR), frontPx: a, endPx: seen(arc.y, middleR),
      middlePx: Array.from({ length: BOW_SEEN_POINTS }, (_, n) => seen((arc.y * n) / (BOW_SEEN_POINTS - 1), middleR)),
      bandHalfPx: 0.5 * u.z * arc.z * pxPerM, headReachPx: bowU.uBowHead.value.x * pxPerM,
    };
  }
  function info(): Record<string, unknown> {
    return {
      horizonRowShare: horizonRowShare(viewProj.elements), // of the last frame drawn; see ./shared/horizon.ts
      triangles: last.triangles, drawCalls: last.calls, byPart: Object.fromEntries([...drawnBy].map(([name, row]) => [name, { ...row }])), madeByPart: Object.fromEntries(madeBy), held: heldNow(), glassRoute: route, glassRoutes: GLASS.routes, views: [NO_GLOW_VIEW, RAW_VIEW, ...LAYER_VIEWS.keys()], standIns: STAND_INS, notBuilt: NOT_BUILT,
      layout, level, capture, renderSize: [rtW, rtH], pixelRatioInForce: pr, vapourSteps: baseSteps, vapourHalfShare: vapourHalf ? halfShare : 1, slots: slotCount, slotsInUse,
      sun: sunAt, moon: moon && { altitudeDeg: moon.altitudeDeg, azimuthDeg: moon.azimuthDeg, litFraction: moon.litFraction },
      cloudLowTopM: [cloud.yMin, cloud.yMax], boxLowTopM: [LOW, LOW + heightM], cloudSeenRows: seenRows(cloud.geometry), boxRows: [seen.y0, seen.y1],
      bow: bowSeen(),
      soft: softBoxes, // the small bodies' boxes the last frame softened
      near: nearDesks.count(), // the small lights of the last frame drawn: each group's places and what it dropped
      lightning: { lights: boltsLit, flashes: flashes.map((flash) => ({ name: flash.name, share: flash.share, sinceS: flash.sinceS, sources: flash.sources, strokes: flash.strokes.map((stroke) => [stroke.atS, stroke.share]) })) }, // the last frame's flashes and how many lights they entered
      bowFoot: { ...bowFoot }, // where the bow's band met the water in the last frame set, and its strength there
      // What the card holds for the levels not in hand (the memory table's): each cloud mesh and each count's runs of the fall, in bytes.
      heldBytes: { mesh: rungsHeld.map((rung) => [...Object.values(cloudBy.get(rung)!.geometry.attributes), cloudBy.get(rung)!.geometry.index].reduce((n, a) => n + (a ? (a.array as Float32Array).byteLength : 0), 0)), fall: inUseHeld.map((inUse) => [inUse, [rainGeo, rainMirrorGeo, crownGeo].reduce((n, held) => n + held.get(inUse)!.reduce((m, g) => m + g.instanceCount * 32, 0), 0)]) },
      targetsResized, cloudTriangles: meshNow.outline.triangles, cloudMirrorTriangles: meshNow.mirror.triangles, cloudOtherTriangles: meshNow.others.triangles, floatTargets: floatOk, programs: renderer.info.programs ? renderer.info.programs.length : null,
    };
  }
  // Readout for the tests of MOTION 2.1: the slot list as numbers.
  function slotList(): Slot[] { return slots.list; }

  // In two steps where the seam asks (a step of layout): first everything but the materials (the targets, which follow
  // the layout, the buffers, the pictures, the parts' and the sky's own, and the publish); last the materials alone
  // (every one `mat` made), at the step after or with the seam, so the card finds every text the next pipeline shares
  // standing and links none of them again. With no word: both at once.
  function dispose(last?: boolean) {
    if (last !== true) {
      [rtBehind, rtScene, rtBack, rtMirror, rtRings, rtSea, ...glowRT.flat(), rtVapourHalf, rtVapourKey].forEach((t) => t?.dispose());
      [...[...cloudBy.values()].map((m) => m.geometry), ...[rainGeo, rainMirrorGeo, crownGeo].flatMap((held) => [...held.values()].flat()), ringGeo, glitterGeo, quad, unit, cyl, crownBase, softGeo, warmGeo, ...(left?.geos ?? [])].forEach((g) => g?.dispose()); // the rain's list left through a turn of layout goes too where the pipeline goes mid move (D1632); its two materials are in ownMats
      noise.dispose();
      dimTex.dispose(); // the dim's one 512 by 1 picture: a picture, so in the first step (D1088; tests/world-height.test.ts)
      bolt.dispose();
      snowCap?.dispose(); backCloud?.dispose(); funnel?.dispose(); spiral?.dispose();
      feetRings.dispose(); // the water's
      (vapOwn.uVapourNoise.value as THREE.Texture).dispose(); (vapOwn.uVBlue.value as THREE.Texture).dispose();
      pano.dispose();
      publishGlass(renderer, null); // in the first step: the next pipeline publishes its own at its door and its frame
    }
    if (last !== false) ownMats.forEach((m) => m.dispose());
  }
  // What a step of level or a change of weather would otherwise hand the card in a frame goes with the pipeline: every
  // held mesh of the cloud (the finest too: a page that begins at `low` has not drawn it, and its first step up handed the card three buffers in a frame), every run of the fall and the water's glitter (drawn only under a sun's ball) and its rings (stamped only where rain lands), each drawn once where nothing is seen (the rings' stamp, cleared after and
  // before every frame's stamps). The card takes a mesh's buffers whole whatever draws it, so the copy's program does.
  // Each is drawn with NO triangle (fault 181, Dec 7, 2026): the card takes the buffers when the mesh is met, before the
  // call, and a call that covers nothing costs it nothing. Drawn whole, about 790 meshes by their raw positions each
  // filled the stamp, and a live page stood ready 30 s later on a software card (the frame's measure). The range is
  // given back at once: the frame's own draws find the mesh whole. The strike's channel and the glare at its foot are
  // met here too (./light/bolt.ts: the channel's buffers are made once and filled in place), so the first strike makes no buffer.
  // MET ONCE, AND AFTER THE PIPELINE STANDS (Dec 28, 2026). This meeting draws, and on a visitor's page a draw that
  // waits for the card ends the frame it is in (src/app/main.tsx, `tryFrame`): while it stood in the making itself the
  // whole pipeline was thrown away with it and made again at the next try (MEASURED on the dev build, software
  // drawing: two makings a page, 0.8 s of the page's thread with the noises and the cloud's fit already in hand). So
  // the seam makes the pipeline with `meetLater` and calls `meet` at each frame until it has gone through; a draw
  // that ends it leaves it to be met again, with every range given back. Without `meetLater` it is met here, as before.
  let met = capture;
  function meet(): void {
    if (met) return;
    const kept = renderer.getRenderTarget(), unseen = new THREE.Scene();
    for (const g of [...rungsHeld.map((rung) => cloudBy.get(rung)!.geometry), ...[rainGeo, rainMirrorGeo, crownGeo].flatMap((held) => [...held.values()].flat()), glitterGeo, ringGeo, quad, unit, cyl, softGeo, ...bolt.scene.children.map((one) => (one as THREE.Mesh).geometry)]) { const m = new THREE.Mesh(g, copyMat); m.frustumCulled = false; g.setDrawRange(0, 0); unseen.add(m); }
    try { renderer.setRenderTarget(rtRings); renderer.render(unseen, cam); renderer.clear(true, true, false); }
    finally { renderer.setRenderTarget(kept); for (const m of unseen.children) (m as THREE.Mesh).geometry.setDrawRange(0, Infinity); }
    { const tile = new THREE.Scene(), m = new THREE.Mesh(quad, copyMat); m.frustumCulled = false; tile.add(m); quad.setDrawRange(0, 0); try { renderer.setRenderTarget(rtSea); renderer.render(tile, cam); } finally { renderer.setRenderTarget(kept); quad.setDrawRange(0, Infinity); } } // the water's: the open sea's tile is met here too (FRAME's count of Dec 11, 2026: its target, its texture and the shared square's two buffers were made in the first frame a visitor watched), by the copy's program and no triangle, as the meshes above
    // The pipeline's own flat shapes go the same way (the two cards, the veil's open cylinder, the soft boxes: FRAME's count of
    // Dec 11, 2026, ME04: 8 buffers were made at the first frame of Now), and its own targets are made here and not at their first
    // pass (9 targets and their 9 textures at that frame: the scene's, the back's, the mirror's, the sea's tile, the glow's copies).
    for (const target of [rtScene, rtBack, rtMirror, rtSea, rtVapourHalf, rtVapourKey, ...glowRT.flat()]) if (target) renderer.initRenderTarget(target);
    met = true;
  }
  if (!opts.meetLater) meet();
  let warmAt = 0;
  const warmGeo = new THREE.BufferGeometry(); warmGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); warmGeo.setDrawRange(0, 0);
  const warmMesh = new THREE.Mesh(warmGeo, copyMat), warmScene = new THREE.Scene(); warmMesh.frustumCulled = false; warmScene.add(warmMesh);
  function warm(kind?: string): boolean {
    setVapourProgram([glassMat, halfMarchMat, halfKeyMat, glassMirrorMat, vapMat], { kind });
    publishGlass(renderer, glassU);
    // A material that reads the rings' stamp (the sea's) is drawn into another target of the same make: a draw into the texture it samples is refused by the card (fault 295) and links nothing.
    // The list: every material made by `mat` but the raw view's (a diagnostic's alone, linked where one asks for it), then the strike's channel's (./light/bolt.ts, linked here and not at the first
    // strike), then the sky's panorama, one scene a call (PANORAMA_DOOR_SCENES), whose own draw links its programs. The last pass's material and the outline's (softMat) are drawn into what was bound at the call, as a frame draws them: a program is linked for the
    // target's own colour space, and one linked into a target of ours would be another program than the frame's.
    const list: THREE.Material[] = ownMats.filter((m) => m !== rawMat);
    bolt.scene.traverse((one) => { const m = (one as THREE.Mesh).material as THREE.Material | undefined; if (m && !list.includes(m)) list.push(m); });
    if (warmAt >= list.length + PANORAMA_DOOR_SCENES) return false;
    const kept = renderer.getRenderTarget(), auto = renderer.autoClear;
    renderer.autoClear = false; warmAt += 1;
    try {
      if (warmAt > list.length) pano.draw(renderer, envU, undefined, warmAt - list.length);
      else { warmMesh.material = list[warmAt - 1] as THREE.ShaderMaterial; if (warmMesh.material !== postMat && warmMesh.material !== softMat) renderer.setRenderTarget(warmMesh.material.uniforms.uRings ? rtBehind : rtRings); renderer.render(warmScene, cam); }
    } finally { renderer.setRenderTarget(kept); renderer.autoClear = auto; }
    return warmAt < list.length + PANORAMA_DOOR_SCENES;
  }
  return { render, runFrame, drawPart, resize, relevel, warm, meet, doorTarget: rtRings, dispose, info, slotList };
}

// The pipeline in force for a renderer while a frame is being drawn: how a registered drawer reaches the passes.
const running = new WeakMap<object, Pipeline>();
const touchAt = new THREE.Vector3();
/** A touch as the runtime hands it on a staged object (MOTION 9.6): read here by its shape, the frame's type does not name it yet. */
interface ObjectTouch { rise: number; rimBrightness: number; ringOfLight: number | null; atPx: readonly [number, number] | null }

/**
 * What a pipeline is made for (Q39, the lead's ruling of Dec 5, 2026, 6:33 PM MT; fault 149): the layout and whether
 * it is capture. The frame's width and height are not in it (a size move keeps the pipeline and resizes its targets),
 * the level and the pixel ratio are not in it (a step of level, whose cap changes the page's ratio, keeps the
 * pipeline: `relevel`), and the sculpture's height is not in it either: a move that changes a sculpture's box, or a
 * change of route, makes nothing anew.
 */
export function madeFor(format: { layout: string; capture: boolean }): string {
  return [format.layout, format.capture].join('|');
}

/**
 * The height the large cloud's fit to the seen box starts from, metres: a named share of the sculpture's width
 * (GLASS.fitStartShare), the same for every frame. It is never read off a frame, so no frame's picture depends on
 * which sculpture was drawn before it.
 */
export function fitStartHeightM(config: { world: { sculptureWidthM: number } }): number {
  return config.world.sculptureWidthM * GLASS.fitStartShare;
}

/**
 * The mirror read's two depths while the large sculpture leaves or comes in a move: between the read with it (`whole`) and the read without it (`bare`) by how
 * much of it is left (`left`: 1 whole, 0 gone). With no such sculpture (`bare` null), and at either end, the read is the one or the other to the bit.
 */
export function leavingDepths(whole: { nearM: number; farM: number }, bare: { nearM: number; farM: number } | null, left: number): { nearM: number; farM: number } {
  if (bare === null || left >= 1) return whole;
  if (!(left > 0)) return bare;
  return { nearM: bare.nearM + (whole.nearM - bare.nearM) * left, farM: bare.farM + (whole.farM - bare.farM) * left };
}

/**
 * Where the large cloud stands off its built place, from this frame's own sculpture alone: its staged centre against
 * the centre of its own box over the built low line. None where the frame hands no sculpture.
 */
export function sculptureOffset(glass: { at: { position: readonly [number, number, number] }; box: readonly [number, number, number] } | undefined, lowM: number): [number, number, number] {
  return glass ? [glass.at.position[0], glass.at.position[1] - (lowM + glass.box[1] / 2), glass.at.position[2]] : [0, 0, 0];
}

/**
 * The world's pipeline at the seam (the lead's ruling D16): it owns the targets and the pass order
 * (stamp, mirror, behind, glass-back, glass, front, then the last pass) and calls each drawer in the passes it lists.
 * Targets are made for the frame's format; a new width or height resizes them in place, a new level or pixel ratio
 * sets the same pipeline to it (`relevel`), and only a new layout or capture makes the pipeline again (madeFor);
 * nothing that reaches a pixel is carried from one frame to the next. `make` is the maker of the pipeline itself, handed by a test alone.
 */
export function createFramePipeline(context: PartContext, make: (opts: PipelineOptions) => Pipeline = createPipeline): FramePipeline {
  let inner: Pipeline | null = null;
  let key = '';
  let madeCount = 0; // how many pipelines this seam has made: 1 through a size move, a move of the sculpture's box and a change of route
  // The pipeline a step of layout left: all but its materials is let go before the next is made, its materials at the
  // step after or with the seam, so every text the two share stays linked through the step.
  let old: Pipeline | null = null;
  const drop = (): void => { old?.dispose(true); old = null; };
  // The pipeline of a frame's format: made where none stands for it, then set to the frame's level and size.
  const stand = (f: WorldFrame['format']): Pipeline => {
    const made = madeFor(f), level = f.tier === 'final' ? 'high' : f.tier;
    if (!inner || made !== key) {
      drop(); inner?.dispose(false); old = inner;
      inner = make({
        renderer: context.renderer, config: context.config as unknown as PipelineConfig, seed: context.seed, width: f.width, height: f.height, pixelRatio: f.pixelRatio,
        layout: f.layout, level, capture: f.capture, heightM: fitStartHeightM(context.config as unknown as PipelineConfig), meetLater: true,
      });
      key = made; madeCount += 1;
    }
    inner.meet();
    inner.relevel(level, f.pixelRatio);
    inner.resize(f.width, f.height);
    return inner;
  };
  return {
    run(frame, camera, drawers) {
      const now = stand(frame.format);
      running.set(context.renderer, now);
      try { now.runFrame(frame, camera, drawers); } finally { running.delete(context.renderer); }
    },
    // The door's call that stands the pipeline is spent by that (live, `make` links the copy's program in its unseen
    // draw): it answers "more" and draws nothing else, so no call of the door links two programs (the lead's ruling
    // of Dec 7, 2026, 7:52 PM MT).
    warm: (frame) => { const before = madeCount, now = stand(frame.format); return madeCount > before || now.warm?.(frame.air.kind ?? undefined) === true; },
    doorTarget: (frame) => stand(frame.format).doorTarget ?? null,
    info: () => ({ built: Object.keys(BUILT_PARTS), format: key, made: madeCount, ...(inner ? inner.info() : {}) }),
    dispose() { drop(); inner?.dispose(); inner = null; key = ''; },
  };
}

/** Gives the registry this pipeline's drawers: each is a thin factory whose draw is the part's share of the pass in hand. */
export function registerWorldParts(register: (name: string, factory: PartFactory) => void): void {
  for (const part of Object.keys(BUILT_PARTS) as BuiltPart[]) {
    register(part, (context) => ({
      passes: BUILT_PARTS[part],
      draw(pass) { running.get(context.renderer)?.drawPart(part, pass); },
      dispose() {},
    }));
  }
  registerSkyParts(register);
  registerFamilyParts(register);
}
