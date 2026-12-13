// THE MAP'S LAND (kit/03-METHOD.md part 13; kit/sheets/map.md): the slab of the lower 48, one body of cast glass.
// The drawer of the part `map-slab`: it reads the baked land (public/land/, made by scripts/land/) the first time it is
// handed an object to draw, never before (the Map's opening, not the app's first load), builds the body once for a
// laying of the stage, and hands it to the world's glass with a `solid` dress, as the family's bodies are handed.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, Matrix3, Matrix4, RGBAFormat, Vector2, Vector3 } from 'three';
import type { Layout } from '../../core/config';
import type { WorldFrame, WorldObject, WorldSkyEnd, WorldSkyEnds } from '../../core/frame';
import type { InjectedClock } from '../../core/time';
import type { SubsolarPoint } from '../../data/astro';
import { BEATS_PER_BAR } from '../../core/settings';
import type { FieldGrid, FieldLayer, Picture } from '../../data/fields';
import { dressGlass, GLASS_PASSES, type GlassDress, type GlassDressOptions } from '../glass/dress';
import type { PartDrawer, PartFactory, WarmStep } from '../index';
import { sliceBudget } from './budget';
import { landReadSteps, loadLandWhole, loadLandSheet, whole, type LandBaked, type LandSamplers, type LandSheet, type Steps } from './baked';
import { loadFirst } from './first';
import { buildLandMeshSteps, extentOfBox, landBox, type LandLay, type LandMesh, type LandMeshOptions, type LandPictures } from './mesh';
import { burstHour, burstPlace, burstSpecks, drawBurst, fieldSeat, seatLay, type BurstGround, type BurstSet } from './burst';
import { cloudCome, cloudGlowWhole, cloudGlows, fallPlace, offFrame, cellStrike, rainLightPlace } from './clouds';
import { doorPiece, emptyPicture, fillPicture, HOLDER, oneDoor, warmPicture } from './door';
import { fieldLight, rainLight, rainNear, rainRates } from './field';
import { FIELD } from './settings';
import { drawFlow, flowPaths, type FlowDrawn } from './flow';
import { heldLight, nightPicture, sprayDust, type NightPicture } from './night';
import { drawRainLight, rainLightAt, rainLightGain, rainLightPatch, type RainLightDrawn } from './rain-light';
import { linesKeptInFrame } from './reach';
import { lightOf } from '../light/frame';
import { landStands, type LandStanding } from './top';
import { landGrid, type GridRectangle } from './projection';
import { GRAIN } from '../weather/settings';
import { atHour, carriedBy, carryDropM, carryInto, carryTop, chartStands, countryStands, crossOf, fallStaged, fallThere, hourSpan, slowThroughLowM, standsBy } from './cross';
import { COME, FIRST, FOOT_UNDER_M, LAND_GLASS, MESH_STEP_TEXELS, NIGHT, SLAB_STEP, TOP_PICTURE, TOWNS, WALL_DAY, WALL_ROLL, WARM, WATER_CUT } from './settings';
import { drawTowns, townSpecks, townsCutM, type TownsDrawn } from './towns';

export { loadLand, loadLandWhole, landReadSteps, landSamplers, parseLandSheet, readStep, readingText, whole, type LandBaked, type LandReading, type LandSheet } from './baked';
export { buildLandMesh, buildLandMeshOf, extentOfBox, landBox, landExtent, type LandLay, type LandMesh, type LandMeshOptions, type LandPictures } from './mesh';
export { heldLight, nightLight, nightPicture, type NightPicture } from './night';
export { landTopM } from './top';
export { drawTowns, fieldLight, shareOf, specksOfTown, speckOverCut, townSpecks, townsCutM, townsTurns, TOWNS_HOLD, TOWNS_VERT, type TownSpecks, type TownsDrawn } from './towns';
export { gridOfTexel, landGrid, landPlace, planeOfGrid, rectangleOf, texelOf, type GridPoint, type GridRectangle } from './projection';

/**
 * A layer's share as the stage writes it on the slab (a number the fold of a move glides, 0 to 1; src/scenes/map/index.ts).
 * 1 where the slab has none: the layer is then whole whenever its picture is handed.
 */
const partOf = (object: WorldObject, name: 'temperature' | 'wind'): number => { const value = object.values?.[name]; return typeof value === 'number' ? Math.min(1, Math.max(0, value)) : 1; };

/** What the land is given by who registers it (the stage). Nothing here is a number of the land's own. */
export interface LandGiven {
  /** Reads a file of the app's own address, by its path under the app's folder (`land/land.json`). */
  read(path: string): Promise<Uint8Array>;
  /** The fields' grid and the rectangle the map's pictures cover on it, from the data's meta.json; null until the data is in. */
  fields(frame: WorldFrame): { grid: FieldGrid; rectangle: GridRectangle } | null;
  /**
   * The stage's laying for this frame: `lay` puts a point of the grid's plane (cells) on the stage (metres, x and z), and `key`
   * names it, a new name wherever the laying differs (a layout). The body is built once for a key.
   */
  laying(frame: WorldFrame, object: WorldObject): { key: string; lay: LandLay };
  /**
   * THE LAYING BY THE LAYOUT ALONE, with no frame (the door behind the preloader, `warmBuffers`): the same key and laying
   * `laying` gives a frame of that layout, the fields, and how high over the stage's level 0 the slab's top stands
   * (metres: the top face of the stage's own slab). Null: not known yet (the data is not in). Not given: the door reads
   * the ground and makes no body, and the body is made in the first frames that hold the slab, as before the door.
   */
  layingOf?(layout: Layout): { key: string; lay: LandLay; fields: { grid: FieldGrid; rectangle: GridRectangle }; wallM: number } | null;
  /**
   * THE EDGE OF NIGHT (./night.ts): the place on Earth directly under the sun at the instant the frame shows, from the data's
   * sun module (`subsolarPoint`). Given, each place of the land takes the light of its own sun's height; null for a frame:
   * the whole land in the day's light. Not given: no such light at all, and the land is lit alike as before.
   */
  underSun?(frame: WorldFrame, object: WorldObject): SubsolarPoint | null;
  /** The leaving end of a move whose sky crosses over, with its part of the land's light (./night.ts, `lay`); null or not given: none. */
  underSunLeft?(frame: WorldFrame): { point: SubsolarPoint; part: number } | null;
  /**
   * THE LAND THAT COMES LATE (kit/FAULTS.md 132): frames were drawn with the slab and no land, because its files had not
   * come (a page opened alone at the Map). The land then comes over this long, in the frame's own bars (`motionBars`), and is
   * never whole in one frame. The stage's number; the land holds none. Not given, or 0: whole at once. A capture's land is
   * never late: its frame is drawn again when the land is in (`settled`).
   */
  comeBars?: number;
  /** LAB (the layers' cell): the Temperature layer's picture and its scale for the frame's slab, the same object while it is the same field; null: none shown or not read yet. `tempRead`: the read in hand, which a capture waits for. */
  temp?(frame: WorldFrame, object: WorldObject): { picture: Picture; layer: FieldLayer } | null;
  tempRead?(): Promise<void> | null;
  /**
   * THE HOUR'S RAIN (./field.ts, `rainLight`): the Rain layer's picture of the hour the frame's slab shows and its scale, the
   * same object while it is the same picture; null: the frame is not on the Rain layer, or its picture is not read yet.
   * `rainRead`: the read in hand, which a capture waits for. Not given: no rain's light on the land.
   */
  rain?(frame: WorldFrame, object: WorldObject): { picture: Picture; layer: FieldLayer } | null;
  rainRead?(): Promise<void> | null;
  /**
   * THE HOUR'S WIND (./flow.ts): the Wind layer's picture of the hour the frame's slab shows, over the fields' rectangle
   * (east, north and gust, mph, by `FLOW.bytes`). Null: the frame shows no wind, or its picture is not read yet. `windRead`:
   * the read in hand, which a capture waits for. Not given: no flow marks.
   */
  wind?(frame: WorldFrame, object: WorldObject): Picture | null;
  windRead?(): Promise<void> | null;
  /** The app's one live clock, for the slices' budget of time (./budget.ts); read in live frames alone. None: the slices go by count. */
  clock?: InjectedClock;
  /**
   * Told once in each frame the land is handed the slab: how much of the land is there, 0 none, 1 the whole, between while
   * it comes. What stands on the land goes by it. In a capture it is 0 or 1 and nothing between.
   */
  came?(share: number, frame: WorldFrame): void;
  /** A look's own: the share of its coming the land is drawn at, to see it stand still. Never given by the app. */
  comeShare?: number;
  /** A look's own: 'only', the small first body drawn in place of the country's own, in a capture too; 'none', no first body. Never given by the app. */
  first?: 'only' | 'none';
  /** A look's own: how far the lines of the country's own body have grown in, 0 none to 1, to see the frame after the first body's. Never given by the app. */
  growShare?: number;
  /** What stands on the land as it is in the frame being drawn (the stage's rule, `PartDrawer.riding`): the land reads it for the light a cloud throws on it. None: as staged. */
  riding?(object: WorldObject): WorldObject;
  /** A look's own: other numbers for the edge of night (`NIGHT`), to try them without a build. Never given by the app. */
  night?: Partial<typeof NIGHT>;
  /** A look's trial of the towns' lights: other numbers of `TOWNS`. Never given by the app. */
  towns?: Partial<typeof TOWNS>;
  /** A look's own: the land not cut at the waterline (`WATER_CUT`), to compare. Never given by the app. */
  uncut?: boolean;
  /** A look's own: glass options laid over the land's (`LAND_GLASS`), to try a dress without a build. Never given by the app. */
  dress?: Partial<GlassDressOptions>;
  /** A look's own: the top with no picture on it (the mesh's own normal, no lines), to compare. Never given by the app. */
  plain?: boolean;
  /** A look's own: another light and width for the lines (colour, share, the two widths of `TOP_PICTURE`), to try them without a build. Never given by the app. */
  line?: readonly number[];
  /** A look's own: the whole closed body drawn in every pass, to measure what drawing its two sides apart costs. Never given by the app. */
  whole?: boolean;
  /** A look's own: another reading of the ground and other lines on the top, to try them without a build. Never given by the app. */
  trial?: Pick<LandMeshOptions, 'lines'>;
}

/**
 * How much of a land that came late is there (0 to 1) at `bars`, when it first drew at `cameAt` and takes `comeBars` to come.
 * In the frame it first draws in it is 0, so it is never whole in one frame. A land that was never late (`cameAt` null), or
 * with no length given, is whole.
 */
export function cameShare(bars: number, cameAt: number | null, comeBars: number): number {
  if (cameAt === null || !(comeBars > 0) || bars < cameAt) return 1;
  return Math.min(1, (bars - cameAt) / comeBars);
}

/** The glass's pass an eye sees a body's near faces by (the last of the glass's three). */
const FRONT_PASS = GLASS_PASSES[GLASS_PASSES.length - 1];
/** How many cells' bursts a body keeps made (a burst is made for a cell's place and width; the Map's storms are few). */
const BURSTS_KEPT = 6;

/**
 * THE RAIN'S FIELD on the land (approved 09; the rain's own numbers, `GRAIN` of src/world/weather/settings.ts), through
 * the burst's maker (`burst`): the grain under a rain cloud, by the layout's count and its own numbers, and the band
 * through a storm cell's burst. Null for any other rider.
 */
function rainField(burst: NonNullable<Built['burst']>, body: WorldObject, id: string, layout: string, light?: { uv: ArrayLike<number>; width: number; height: number }): TownsDrawn | null {
  const cell = body.part === 'storm-cells';
  if (!cell && body.part !== 'map-clouds') return null;
  const own: BurstSet = { ...GRAIN, ...(cell ? GRAIN.band : GRAIN.by[layout]) };
  if (cell) { const { x, z, widthM } = burstPlace(body, own); return burst(id + ' band', x, z, widthM, own, own); }
  // THE DUST ON THE SPRAY (settings, `GlowSpray`; D726): where the cloud's light is a spray its grain lies on the light's
  // own streaks: the layout's count of specks as before, each laid where the light's share at its own point keeps it
  // (`shape`, up to `times` the count tried), spread by the spray's own `gather`; and the wide soft specks at the middle
  // are left out (with the specks gathered there they made the hard white dot under the cloud on Desktop).
  const glow = light && light.uv.length >= 6 ? cloudGlowWhole(body, light.uv, light.width, light.height, layout) : null, spray = glow?.spray;
  const most: BurstSet = spray ? { ...own, fade: spray.own ? spray.own.dustFade : 0, gain: own.gain * (spray.own ? spray.own.dustGain : 1), light: spray.own ? spray.own.dustLight : own.light, gather: spray.dust.gather, cores: [], reachShare: own.reachShare * spray.dust.spread[0], deepShare: own.deepShare * spray.dust.spread[1] / spray.dust.spread[0] } : own;
  const set: BurstSet = { ...most, specks: GRAIN.count[layout]! }, { x, z, widthM } = burstPlace(body, set);
  // Where the light has a picture of its own (./rain-light.ts; lab, D860) the dust lies by THAT light's share at its own point,
  // and none where there is none of it (iPhone's dust east of the wash stood dark on the land: the lead's D860, item 2).
  const place = spray?.own ? rainLightPlace(body, layout) : null;
  // The point is the field's own: (u, v) from its middle in its own widths (the light's place and radius are shares of the same cloud's width).
  const uv = light?.uv, shape = glow && spray && uv ? { times: spray.dust.times, there: place
    ? (u: number, v: number): number => { const at = rainLightAt((x + u * widthM - place.x) / (place.radiusM * place.wide), (z + v * widthM - place.z) / place.radiusM, place.own); return Math.min(1, spray.dust.dense * Math.pow(at.dust, place.own.dustSharp) * (1 - place.own.dustOff * at.milk)); } // thin on the milk, as approved 09's dust breaks off the light's torn sides
    : (u: number, v: number): number => { const sx = x + u * widthM, sz = z + v * widthM; return sprayDust((uv[0]! * sx + uv[1]! * sz + uv[2]!) * light.width, (uv[3]! * sx + uv[4]! * sz + uv[5]!) * light.height, glow); } } : undefined;
  return burst(id, x, z, widthM, set, most, shape);
}

/** A body as built: its two sides dressed apart (the mesh's `front` and `under`), and where its middle stands. */
interface Built { fine: boolean; /** The country's own body: the numbers of its top's two pictures, laid into the storage kept for them when it stands (`stand`). */ pictures?: readonly Uint8Array[]; /** The top of the coast this body was built to, metres over the stage's level 0. */ wallM: number; land: LandMesh; /** The body as it stands in a frame, for ./top.ts. */ stands: LandStanding; front: GlassDress; under: GlassDress; /** The matrix the glass reads the top's pictures by (./cross.ts, `carryTop`); null on a body with no picture. */ topUv: Matrix3 | null; /** The texels of the top's pictures (./reach.ts); null on a body with no picture. */ topSize: readonly [number, number] | null; middle: readonly [number, number]; top: DataTexture[]; night: { picture: NightPicture; shown: DataTexture; /** The matrix the glass reads the pictures with: a stage point's x and z to u and v. */ uvOfStage: readonly number[] } | null; /** The night side's towns (./towns.ts): on the country's own body where it has the light's picture, else none. */ towns: TownsDrawn | null; /** The burst under a cell (by its name) of a width at a place (./burst.ts), made when the cell first stands and laid again where it has moved: where the towns are, else none. */ burst: ((cell: string, x: number, z: number, widthM: number, set?: BurstSet, most?: BurstSet, shape?: { times: number; there(x: number, z: number): number }) => TownsDrawn) | null; bursts: Map<string, { at: string; drawn: TownsDrawn }>; /** LAB (D860): the rain's light on a picture of its own (./rain-light.ts), one sheet for a cloud by its name, laid on this body's top; where the towns are, else none. */ rainOwn: ((id: string, place: NonNullable<ReturnType<typeof rainLightPlace>>) => RainLightDrawn) | null; rainOwns: Map<string, RainLightDrawn>; /** The wind's flow marks (./flow.ts) through one hour's picture over this body, and the ones last made. */ flowOf(wind: Picture): FlowDrawn; flow?: { of: Picture; drawn: FlowDrawn }; /** The hour before's marks, held while the new hour's cross in (./cross.ts). */ flowWas?: { of: Picture; drawn: FlowDrawn }; /** THE SLAB BY THE LEVEL: the same body on a wider lattice (texels a node), under the same pictures, as far as they are made; and the making of one, in slices. */ lighter: Map<number, Lighter>; lighterSteps(stepTexels: number): Steps<Lighter> }

/** A lighter body of the same land: its mesh and its two sides dressed as the first's are. */
interface Lighter { land: LandMesh; front: GlassDress; under: GlassDress }

/**
 * A picture of the top for the glass (its `slabTop`). The normal is read the soft way, with smaller copies; the lines are
 * read between their texels with none (`fine`), so a line a texel wide keeps its bell where the Map shows a texel on about
 * a device pixel (Desktop, iPad) or on more (iPhone).
 */
function topPicture(bytes: Uint8Array | null, width: number, height: number, fine: boolean): DataTexture {
  const made = new DataTexture(bytes, width, height, RGBAFormat);
  made.minFilter = fine ? LinearFilter : LinearMipmapLinearFilter; made.magFilter = LinearFilter; made.generateMipmaps = !fine; made.anisotropy = fine ? 1 : TOP_PICTURE.normalSpread; made.needsUpdate = true;
  return made;
}

/**
 * The land's drawer: a part's drawer, and `warm`, THE LAND'S WORK AHEAD (kit/05-ARCHITECTURE.md, Load order: the map's
 * relief after the first frame, in slices between frames). Each call does one slice and gives way: it asks for the files,
 * then reads the ground a slice a call (./baked.ts, WORK IN SLICES). It needs no slab in the frame and does nothing when
 * nothing is left. WHEN it is called is the caller's rule (the stage's: at rest, never in a move); never in a capture.
 * What it has not done when the slab is first handed over is done then, at once.
 */
export interface LandDrawer extends PartDrawer { warm(frame: WorldFrame): void }

/**
 * How far under its place the land that comes late stands at `share` of its rise, metres (0 or less): from its highest
 * point `COME.underM` under the resting water, eased, to its place. At share 0 nothing of it is over the water.
 */
export function comeDropM(share: number, highestM: number): number {
  const come = share * share * (3 - 2 * share);
  return come < 1 ? -(1 - come) * (highestM + COME.underM) : 0;
}

/**
 * THE BODY RIDES THE STAGE'S SLAB (kit/spec/MOTION.md 12, Now to Map: "The slab rises out of the sea as a rigid whole";
 * kit/FAULTS.md 177): how far the frame's slab stands from the top the body was built to, metres. The body is built to
 * the slab's top at rest (fault 176), so while the stage raises its slab out of the sea, or sinks it, this is how far
 * under its place the body stands with it. At rest the two tops are one number (the stage's one staging of the slab,
 * read the same way) and nothing is added.
 */
export function rideM(slab: WorldObject, builtToM: number): number {
  return slab.at.position[1] + (slab.box[1] * slab.at.scale[1]) / 2 - builtToM;
}

/**
 * WHERE THE BODY STANDS UNDER ITS PLACE, metres (0 or less at rest): its own late rise (`comeDropM` of `share`), and under
 * it the LOWER of two words of one leaving or arriving, never their sum: the stage's own lowering of the slab it hands
 * (`rideM` under 0: src/world/stage/ride.ts sinks the Map's slab in a move that leaves or reaches it) and the arrival's
 * share (./cross.ts, `standsBy`). Each alone sinks the land whole; with both in one frame the land is not sunk twice.
 * In a carry the country's own going is added to the arrival's (./cross.ts, `carryDropM`).
 */
export function standM(slab: WorldObject, builtToM: number, share: number, highestM: number): number {
  // Each drop is slow through the low ground (./cross.ts, `slowThroughLowM`): the stage's ride to the depth the ground is all under, the two shares to their own.
  const deepM = highestM + COME.underM, low = (dropM: number, toM: number): number => slowThroughLowM(dropM, toM, builtToM);
  const ride = rideM(slab, builtToM), told = low(comeDropM(standsBy(slab.arrival), highestM), deepM) + carryDropM(countryStands(slab), builtToM, highestM, COME.underM);
  return low(comeDropM(share, highestM), deepM) + (ride < 0 ? Math.min(low(ride, highestM), told) : ride + told);
}

/** A sun's height, degrees, from how far up its direction points. */
const degOf = (up: number): number => (Math.asin(Math.min(1, Math.max(-1, up))) * 180) / Math.PI;

/**
 * THE DAY HELD AND THE BURST'S HOUR BETWEEN THE TWO ENDS of a move whose sky crosses over (`WorldFrame.skyEnds`): each by
 * each end's own sun, mixed by the leaving end's part as the land's light is (./night.ts, `lay`). The frame's one sun
 * changes hands in one frame of such a move, and what went by it alone stepped in that frame; nothing here reads it.
 * A whole part is the leaving end's own, as it stood at rest; a part of 0 the arriving end's.
 */
export function heldBetween(ends: WorldSkyEnds, part: number, set: typeof NIGHT = NIGHT): { held: [number, number, number]; hour: number } {
  const degAt = (end: WorldSkyEnd): number => degOf(lightOf({ worldMs: end.worldMs, place: end.place, camera: end }).sunDirection[1]);
  const toDeg = degAt(ends.to), fromDeg = degAt(ends.from), to = heldLight(toDeg, set), from = heldLight(fromDeg, set);
  return { held: [to[0] + (from[0] - to[0]) * part, to[1] + (from[1] - to[1]) * part, to[2] + (from[2] - to[2]) * part], hour: burstHour(toDeg) + (burstHour(fromDeg) - burstHour(toDeg)) * part };
}

/** The drawer of the Map's land. */
export function landPart(given: LandGiven): (...context: Parameters<PartFactory>) => LandDrawer {
  return (context) => {
    let asked = false, failed: string | null = null, reading: Promise<void> | null = null;
    let baked: LandBaked | null = null;
    const built = new Map<string, Built>();
    const model = new Matrix4();
    const line = given.line ?? [...TOP_PICTURE.lineColour, TOP_PICTURE.lineShare, ...TOP_PICTURE.linePx];
    const linePx = new Vector2(line[4], line[5]);
    const nightSet: typeof NIGHT = { ...NIGHT, ...given.night };
    const townsSet = given.towns ? ({ ...TOWNS, ...given.towns } as typeof TOWNS) : TOWNS;
    // THE PICTURES KEPT FOR THE DRAWER'S LIFE (./door.ts, emptyPicture): the light's, and the two of the country's own
    // top at the size the setting names. Their storage is made behind the cover with no file in; a body lays its numbers
    // into it. One picture of the light serves every body: it is a picture of the country by the fields' grid alone.
    const lit = !given.plain && given.underSun !== undefined;
    const nightShown = emptyPicture(topPicture(null, nightSet.picture[0], nightSet.picture[1], true));
    const keptTop = [false, true].map((fine) => emptyPicture(topPicture(null, TOP_PICTURE.size[0], TOP_PICTURE.size[1], fine)));
    const kept = given.plain ? [] : lit ? [...keptTop, nightShown] : keptTop;
    let sun: NightPicture | null = null;
    /** A side's dress, and the top's picture for the glass: a body's and its holder's by the same words, so by the same programs. */
    const fieldGlow = new Vector3(); // LAB: the light inside the body (the glass's `slabTop.light.glow`), set where a field is laid
    const dressOf = (wallM: number): GlassDressOptions => ({ ...LAND_GLASS, slabM: wallM + FOOT_UNDER_M, ...(given.uncut ? {} : { waterCut: WATER_CUT }), ...given.dress });
    const topOf = (normal: DataTexture, lines: DataTexture, size: readonly [number, number], uv: Matrix3, most?: number): NonNullable<GlassDressOptions['slabTop']> => ({
      normal, lines, size, uv, tilt: TOP_PICTURE.tilt, bellTexels: given.trial?.lines?.bellTexels ?? TOP_PICTURE.bellTexels, linePx, line: [line[0]!, line[1]!, line[2]!, line[3]!],
      ...(most === undefined ? {} : { light: { picture: nightShown, most, lineLeast: nightSet.lineLeast, glow: fieldGlow, wallDay: WALL_DAY } }),
    });
    // THE HOLDERS (./door.ts, HOLDER): a dress of each side and a body of one speck of the towns' (a burst is drawn by the
    // towns' program), kept for the drawer's life. `held`: their doors still to be met (./door.ts, oneDoor).
    let holders: { dispose(): void }[] | null = null;
    const held: (() => boolean)[] = [];
    /** A kept picture stored, or its numbers laid in: one a call. True where one was. */
    const keep = (renderer: Parameters<typeof warmPicture>[0]): boolean => kept.some((picture) => warmPicture(renderer, picture));
    /** One piece of the holders: made at the first call, then one program a call. True while one is left. */
    const hold = (): boolean => {
      if (!holders) {
        const dress = dressOf(0), top = given.plain ? null : topOf(keptTop[0]!, keptTop[1]!, TOP_PICTURE.size, new Matrix3(), lit ? 1 : undefined);
        const front = dressGlass(context.renderer, HOLDER, top ? { ...dress, slabTop: top } : dress), under = dressGlass(context.renderer, HOLDER, dress);
        const towns = top && lit ? drawTowns(context.renderer, { towns: [0], specks: new Float32Array(5), townOf: new Uint16Array(1) }, nightShown, top.uv, townsSet) : null;
        holders = towns ? [front, under, towns] : [front, under];
        held.push(...(towns ? [() => towns.warm()] : []), () => front.warmBuffers(), () => under.warmBuffers());
      }
      return oneDoor(held);
    };
    const scrap = (one: Built): void => { one.front.dispose(); one.under.dispose(); for (const light of one.lighter.values()) { light.front.dispose(); light.under.dispose(); } one.towns?.dispose(); one.flow?.drawn.dispose(); one.flowWas?.drawn.dispose(); for (const burst of one.bursts.values()) burst.drawn.dispose(); for (const sheet of one.rainOwns.values()) sheet.dispose(); for (const picture of one.top) picture.dispose(); };
    let draws = 0, drawn = 0;
    // The work ahead: the reading of the ground, as far as it has been walked, and whole once it is.
    let ahead: Steps<LandSamplers> | null = null, samplers: LandSamplers | null = null;
    // THE SMALL FIRST BODY (./first.ts): its sheet and its reading once its one small file is in. It stands in live frames
    // while the country's own files are read and the ground's reading is made, a few slices a frame; the country's body then
    // takes its place, its lines growing in from `grewAt`. `fine`: which of the two the frame being drawn shows.
    let sheet: LandSheet | null = null, small: LandSamplers | null = null, fine = false, firstShown = false, grewAt: number | null = null, grow = 1;
    // The land that comes late (live frames only): whether a frame with the slab was drawn without it, the bars at which it
    // first drew after that, and the share of it there in the frame being drawn.
    let late = false, cameAt: number | null = null, share = 0;
    // The build in hand (one at a time), and the body each of the frame's objects is shown by, set in the frame's first pass.
    let making: { key: string; steps: Steps<Built> } | null = null;
    // THE DOOR'S OWN MAKING, apart from the frames' (kit/FAULTS.md 149): with one in hand between them, a door asked for
    // the country's own body and live frames that want the small first one each began the other's again, call after
    // call, and neither was ever whole. A frame that wants the body the door is making takes that making up.
    let doorMaking: { key: string; steps: Steps<Built> } | null = null;
    /** A body made stands in the others' place: a making of it is over, whoever held it. */
    const stand = (key: string, made: Built): void => {
      if (making?.key === key) making = null;
      if (doorMaking?.key === key) doorMaking = null;
      for (const old of built.values()) scrap(old);
      built.clear();
      built.set(key, made);
      made.pictures?.forEach((bytes, at) => fillPicture(keptTop[at]!, bytes));
    };
    const shown: (Built | null)[] = [];
    // The field's and the wind's reads last met and the one promise of them and the land's own (`settled`).
    let tempMet: Promise<void> | null = null, windMet: Promise<void> | null = null, rainMet: Promise<void> | null = null, both: Promise<void> | null = null;
    // The layers' crosses (./cross.ts): the Temperature's colour, the Wind's marks, and one hour's marks to the next's.
    const tempCross = crossOf(FIELD.cross.bars), windCross = crossOf(FIELD.cross.bars), hourCross = crossOf(FIELD.cross.bars);
    let tempHeld: NonNullable<ReturnType<NonNullable<LandGiven['temp']>>> | null = null;
    // BETWEEN TWO HOURS (the time bar's step, src/scenes/map/index.ts: the slab's `hours` glide through the move): the Temperature
    // picture and the Wind's marks are the hour left's and the hour asked's, each by its share of the way, the same on a capture
    // page as live. `hourSpan` says the two whole hours and the share; `atHour` is the slab as it stands at a whole hour (./cross.ts).
    type Temp = NonNullable<ReturnType<NonNullable<LandGiven['temp']>>>;
    const tintsOf = new WeakMap<object, { light: object; land: object | null; data: Float32Array }>();
    let tintMix: { lo: Temp; hi: Temp; share: number; of: object; data: Float32Array } | null = null;
    const tintBetween = (lo: Temp, hi: Temp, share: number, make: (temp: Temp) => Float32Array): { of: object; data: Float32Array } => {
      if (tintMix && tintMix.lo === lo && tintMix.hi === hi && tintMix.share === share) return tintMix;
      const a = make(lo), b = make(hi), data = tintMix && tintMix.data.length === a.length ? tintMix.data : new Float32Array(a.length);
      for (let i = 0; i < data.length; i += 1) data[i] = a[i]! + (b[i]! - a[i]!) * share;
      tintMix = { lo, hi, share, of: {}, data };
      return tintMix;
    };
    // THE RAIN BY THE HOUR (./field.ts, `rainLight`): on the Rain layer the land holds the light of the hour's rain, crossed in
    // and out with the layer and between two hours as the Temperature's picture is.
    const rainCross = crossOf(FIELD.cross.bars);
    let rainHeld: Temp | null = null;
    const fallsOf = new WeakMap<object, { light: object; rates: Float32Array; data: Float32Array }>();
    // How far a glass cloud's fall is there by the hour's rain (settings, THE FALL UNDER A CLOUD BY THE HOUR); 1 where no rain is given.
    let wetOf: (rider: WorldObject) => number = () => 1;
    let fallMix: { lo: Temp; hi: Temp; share: number; of: object; data: Float32Array } | null = null;
    const fallBetween = (lo: Temp, hi: Temp, share: number, make: (rain: Temp) => Float32Array): { of: object; data: Float32Array } => {
      if (fallMix && fallMix.lo === lo && fallMix.hi === hi && fallMix.share === share) return fallMix;
      const a = make(lo), b = make(hi), data = fallMix && fallMix.data.length === a.length ? fallMix.data : new Float32Array(a.length);
      for (let i = 0; i < data.length; i += 1) data[i] = a[i]! + (b[i]! - a[i]!) * share;
      fallMix = { lo, hi, share, of: {}, data };
      return fallMix;
    };
    // THE SLAB BY THE LEVEL: the lattice the frame's level asks for, the lighter body in the making (one at a time, after
    // the country's own stands), and the lighter body each of the frame's objects is drawn by (none: the body itself).
    let stepNow: number = MESH_STEP_TEXELS;
    let lightMaking: { of: Built; step: number; steps: Steps<Lighter> } | null = null;
    const shownLight: (Lighter | null)[] = [];
    // The layouts this drawer has said a standing body for (./top.ts), taken back when it is let go.
    const stoodFor = new Set<Layout>();
    // The slices a live frame may still do (./budget.ts: by the last frame's time, and on a fast frame `WARM.shownSlices` in
    // all: the build's first, the reading's with what is left), and the frame the budget was begun for.
    const budget = sliceBudget(given.clock ?? null);
    let budgetFrame: WorldFrame | null = null;
    const ask = (): void => {
      if (asked) return;
      asked = true;
      const sheetRead = loadLandSheet(given.read);
      reading = loadLandWhole(given.read, sheetRead).then((land) => { baked = land; }, (error: unknown) => { failed = String(error); });
      // A first body that does not come is no failure: the country's own comes without it.
      if (given.first !== 'none') void sheetRead.then(async (read) => { const first = await loadFirst(given.read, read); sheet = read; small = first; }).catch(() => undefined);
    };
    /** One step of the ground's reading; true once it is whole. */
    const walk = (): boolean => {
      if (samplers) return true;
      if (!baked) return false;
      // The reading's own files where the land has them (./baked.ts, THE READING BAKED); a look's other reading is made here.
      ahead ??= landReadSteps(baked);
      const step = ahead.next();
      if (step.done) { samplers = step.value; ahead = null; }
      return samplers !== null;
    };
    /** A body of this reading for this laying, in slices (./mesh.ts): the country's own (`own`), or the small first one. */
    const make = function* (fields: { grid: FieldGrid; rectangle: GridRectangle }, lay: LandLay, wallM: number, read: LandSamplers, country: { width: number; height: number }, landBoxOf: readonly number[], own: boolean): Steps<Built> {
      // The body is made in the stage's own metres through the stage's laying, about the land's middle (the glass reads a
      // slab's edge from the body's own origin): its place in the world is a shift to that middle and nothing else.
      const box = extentOfBox(country, landBoxOf, fields.rectangle);
      const middle = lay((box.west + box.east) / 2, (box.south + box.north) / 2);
      const about: LandLay = (gridX, gridY) => { const at = lay(gridX, gridY); return [at[0] - middle[0], at[1] - middle[1]]; };
      const land = yield* buildLandMeshSteps(country, fields.rectangle, about, { cellMetres: fields.grid.cellMetres, wallM, wallRoll: WALL_ROLL, ...given.trial, samplers: read, box: landBoxOf, ...(own ? {} : { stepTexels: FIRST.stepTexels, unlined: true }) });
      const dress = dressOf(wallM);
      // The picture on the top goes to the glass with the side the eye sees (its `slabTop`). The pictures' matrix takes the
      // body's own point; the body stands at its middle, so the stage's point less the middle.
      const top: DataTexture[] = [];
      let slabTop: GlassDressOptions['slabTop'];
      let night: Built['night'] = null, ownTop: Built['pictures'];
      if (lit) {
        // The light of each place: a small picture, laid again wherever the place under the sun is another. The drawer's
        // one, in the storage kept for it (marked at its making, so the door has the renderer store it at its size, and
        // the frames then lay its numbers into that storage).
        if (!sun) { sun = nightPicture(fields.grid, fields.rectangle, nightSet); fillPicture(nightShown, sun.bytes); }
        night = { picture: sun, shown: nightShown, uvOfStage: [] };
      }
      if (!given.plain) {
        const pictures: LandPictures = yield* land.picturesSteps(), m = pictures.uvOfModel;
        if (night) night.uvOfStage = [m[0]!, m[1]!, m[2]! - m[0]! * middle[0] - m[1]! * middle[1], m[3]!, m[4]!, m[5]! - m[3]! * middle[0] - m[4]! * middle[1]];
        yield;
        // The country's own body is shown by the two pictures kept for it (its numbers go in when it stands); the small
        // first body, of another size, by two of its own.
        if (own) ownTop = [pictures.normal, pictures.lines];
        else top.push(topPicture(pictures.normal, pictures.width, pictures.height, false), topPicture(pictures.lines, pictures.width, pictures.height, true));
        slabTop = topOf((own ? keptTop : top)[0]!, (own ? keptTop : top)[1]!, [pictures.width, pictures.height], new Matrix3().set(m[0]!, m[1]!, m[2]! - m[0]! * middle[0] - m[1]! * middle[1], m[3]!, m[4]!, m[5]! - m[3]! * middle[0] - m[4]! * middle[1], 0, 0, 1), night?.picture.most);
      }
      // The night side's towns: on the country's own body, lit by the same picture of the light through the same matrix.
      const places = own ? baked?.sheet.towns : undefined;
      const towns = places && night && slabTop ? drawTowns(context.renderer, townSpecks(places, fields.grid, fields.rectangle, country, about, land.topAt, read, townsSet), night.shown, slabTop.uv, townsSet) : null;
      // The burst under a cell (./burst.ts): the towns' own drawer over the same picture of the light, its specks on the
      // top where the cell's light falls; ONE for a cell (by its name), made once and laid again where the cell has moved
      // or changed its width (a move between layouts moves it every frame): no buffer is made for that. The few last
      // cells' are kept, the oldest let go.
      type Kept = { at: string; drawn: TownsDrawn; seated: TownsDrawn; lay: Matrix4; /** The seat's lay owed: done where the field is next drawn or warmed, so a field off the frame is not laid. */ owed: (() => void) | null };
      const bursts = new Map<string, Kept>();
      const grains = new Map<string, Kept>();
      const seatedModel = new Matrix4();
      const burst = towns && night && slabTop ? (cell: string, x: number, z: number, widthM: number, set?: BurstSet, most = set, shape?: { times: number; there(u: number, v: number): number }): TownsDrawn => {
        // The rain's field (a `set` handed) is too many specks for every frame of a move: it is laid at its seat, a function
        // of its place and width alone (./burst.ts, `fieldSeat`; fault row 495: it lay as it had lain on the frames before,
        // so a frame was not one picture), and drawn at its own place and width by a matrix. A cell's burst is laid where it is.
        const seat = set ? fieldSeat(x, z, widthM) : { x, z, widthM, scale: 1 };
        const at = [seat.x, seat.z, seat.widthM, set?.specks ?? 0, shape ? 1 : 0].map((one) => Math.round(one * 1e4)).join(' '), kept = set ? grains : bursts;
        // `shape`: the share of the specks kept at a point and how many times the count may be tried (the rain's dust on its light). The point is told from the
        // field's own middle in its own widths, the same at every seat: so the lay stays a function of the seat alone (row 495).
        const ground: BurstGround = { x: seat.x - middle[0], z: seat.z - middle[1], top: (bx: number, bz: number) => (land.landOver(bx, bz) ? land.topOver(bx, bz) : null), ...(shape ? { tries: shape.times, there: (bx: number, bz: number) => shape.there((bx - (seat.x - middle[0])) / seat.widthM, (bz - (seat.z - middle[1])) / seat.widthM) } : {}) };
        let one = kept.get(cell);
        if (!one) {
          if (kept.size >= BURSTS_KEPT) { const [oldest, gone] = kept.entries().next().value!; gone.drawn.dispose(); kept.delete(oldest); }
          const drawn = drawBurst(context.renderer, seat.widthM, night.shown, slabTop.uv, ground, most), lay = new Matrix4();
          const made: Kept = { at: most === set ? at : '', drawn, lay, owed: null, seated: drawn };
          const settle = (): void => { made.owed?.(); made.owed = null; };
          // The same drawer, laid where it is owed and drawn through the seat's matrix (the land's own times it).
          made.seated = { get specks() { return drawn.specks; }, get towns() { return drawn.towns; }, get triangles() { return drawn.triangles; }, warm: () => { settle(); return drawn.warm(); }, fill: (of) => drawn.fill(of), dispose: () => drawn.dispose(), draw: (camera, model, show) => { settle(); drawn.draw(camera, seatedModel.multiplyMatrices(model, lay), show); } };
          kept.set(cell, one = made);
        }
        const held = one, lays = (): void => { if (held.at !== at) { held.drawn.fill(burstSpecks(seat.widthM, set, ground)); held.at = at; } };
        if (!set) { lays(); return one.drawn; }
        one.owed = lays;
        one.lay.fromArray(seatLay(ground.x, ground.z, x - middle[0], z - middle[1], seat.scale));
        return one.seated;
      } : null;
      // LAB (D860): the rain's light on a picture of its own, a sheet for each cloud (by its name) draped on this body's top
      // about the light's patch; laid again where the patch is another (the sheet is 2,701 points). The few last are kept.
      const rainOwns = new Map<string, RainLightDrawn>();
      const rainOwn = towns && night && slabTop ? (id: string, place: NonNullable<ReturnType<typeof rainLightPlace>>): RainLightDrawn => {
        let sheet = rainOwns.get(id);
        if (!sheet) {
          if (rainOwns.size >= BURSTS_KEPT) { const [oldest, gone] = rainOwns.entries().next().value!; gone.dispose(); rainOwns.delete(oldest); }
          sheet = drawRainLight(context.renderer, place.own);
          rainOwns.set(id, sheet);
        }
        sheet.lay(rainLightPatch(place.x - middle[0], place.z - middle[1], place.radiusM, place.wide, place.own), (bx, bz) => (land.landOver(bx, bz) ? land.topOver(bx, bz) : null));
        return sheet;
      } : null;
      // THE SLAB BY THE LEVEL: the same land on a wider lattice, laid and dressed as this one and under this one's pictures.
      const meshOptions = { cellMetres: fields.grid.cellMetres, wallM, wallRoll: WALL_ROLL, ...given.trial, samplers: read, box: landBoxOf };
      const lighterSteps = function* (stepTexels: number): Steps<Lighter> {
        const light = yield* buildLandMeshSteps(country, fields.rectangle, about, { ...meshOptions, stepTexels });
        return { land: light, front: dressGlass(context.renderer, given.whole ? light.mesh : light.front, slabTop ? { ...dress, slabTop } : dress), under: dressGlass(context.renderer, given.whole ? light.mesh : light.under, dress) };
      };
      const stands: LandStanding = { top: (x, z) => (land.landOver(x - middle[0], z - middle[1]) ? land.topOver(x - middle[0], z - middle[1]) : null), dropM: 0 };
      return { fine: own, pictures: ownTop, wallM, land, stands, lighter: new Map(), lighterSteps, front: dressGlass(context.renderer, given.whole ? land.mesh : land.front, slabTop ? { ...dress, slabTop } : dress), under: dressGlass(context.renderer, given.whole ? land.mesh : land.under, dress), topUv: slabTop?.uv ?? null, topSize: slabTop?.size ?? null, middle, top, night, towns, burst, bursts, rainOwn, rainOwns, flowOf: (wind) => drawFlow(context.renderer, flowPaths(wind, fields.rectangle, box, landGrid(fields.grid, 90, fields.grid.centralLongitude), country, about, land.topAt, read)) };
    };
    /**
     * The body this frame shows for an object of the stage, or none. Called once a frame (its first pass). A body not yet
     * built is built here: whole in a capture, a slice a frame in a live one. While the country's own is being built the
     * first body stands; where there is none yet and its file is in, the first body is built before the country's own.
     */
    const bodyFor = (frame: WorldFrame, object: WorldObject, fields: { grid: FieldGrid; rectangle: GridRectangle }, live: boolean): Built | null => {
      const laying = given.laying(frame, object), ownKey = laying.key, firstKey = laying.key + ' first';
      const canFirst = small !== null && sheet?.first !== undefined;
      const stands = built.get(firstKey) ?? null;
      if (fine) { const one = built.get(ownKey); if (one) return one; }
      const own = fine && baked !== null && samplers !== null && (!live || stands !== null || !canFirst);
      // A capture's frame is the country's own body or nothing (the first body only where a look asks for it alone).
      if (!own && fine && !live) return null;
      if (!own && stands) return stands;
      if (!own && !canFirst) return null;
      const want = own ? ownKey : firstKey;
      let mine = doorMaking?.key === want ? doorMaking : making;
      if (mine?.key !== want) {
        // The top of the coast: the top face of the stage's own slab AT REST. Level 0 is the stage's (the resting water's).
        // Where the stage tells the layout's laying (`layingOf`) the top is the one it tells, as the door's is: a slab
        // that is still rising when the making begins stands under the water in that frame, and a body built to it
        // would be kept sunk by its key (kit/FAULTS.md 176). Where it tells none, the frame's own slab.
        const rest = given.layingOf?.(frame.format.layout) ?? null;
        const wallM = rest && rest.key === laying.key ? rest.wallM : rideM(object, 0);
        mine = making = { key: want, steps: own ? make(fields, laying.lay, wallM, samplers!, baked!.sheet.country, landBox(baked!), true) : make(fields, laying.lay, wallM, small!, sheet!.country, sheet!.first!.box, false) };
      }
      let made = null as Built | null;
      if (live) { const steps = mine.steps; budget.spend(() => { const step = steps.next(); if (step.done) made = step.value; return step.done === true; }); }
      else made = whole(mine.steps);
      if (!made) return stands;
      stand(want, made);
      return made;
    };
    return {
      passes: GLASS_PASSES,
      draw(pass) {
        // Every live frame begins the slices' budget, with the slab or without: the last frame's time is this clock's.
        if (pass.name === GLASS_PASSES[0] && !pass.frame.format.capture) { budget.begin(); budgetFrame = pass.frame; }
        if (pass.objects.length === 0) { if (pass.name === GLASS_PASSES[0]) landStands(pass.frame.format.layout, null); return; }
        if (pass.name === GLASS_PASSES[0]) { draws = 0; drawn = 0; }
        ask();
        const fields = given.fields(pass.frame);
        const first = pass.name === GLASS_PASSES[0], live = !pass.frame.format.capture;
        if (first) {
          // Which body this frame shows. A capture's is the country's own and nothing else, its reading and its build made on
          // the spot. A live frame never stops for either: it does its budget of slices (./budget.ts), of the build in hand or else of
          // the reading, and shows the first body until the country's own is whole.
          if (live) budget.allow(WARM.shownSlices);
          if (given.first === 'only') fine = false;
          else if (live) fine = samplers !== null;
          else {
            fine = true;
            if (baked && !samplers) { samplers = whole(ahead ?? landReadSteps(baked)); ahead = null; }
          }
          shown.length = 0;
          if (fields) for (const object of pass.objects) shown.push(bodyFor(pass.frame, object, fields, live));
          // What the build left of the frame's slices goes to the reading.
          if (live && given.first !== 'only' && baked && !samplers) budget.spend(walk);
          const bars = pass.frame.motionBars, comeBars = given.comeBars ?? 0;
          if (!shown.some((one) => one !== null)) {
            // No land in this frame. In a live frame the land that comes after it comes late, from the beginning.
            if (live) { late = true; cameAt = null; }
            share = 0;
            given.came?.(0, pass.frame);
          } else {
            if (live && late && cameAt === null) cameAt = bars;
            share = given.comeShare ?? (live ? cameShare(bars, cameAt, comeBars) : 1);
            given.came?.(share, pass.frame);
            // The country's own body after the first: its lines grow in over the same length, from none.
            if (shown.some((one) => one !== null && !one.fine)) firstShown = true;
            else if (live && firstShown && grewAt === null) grewAt = bars;
            grow = given.growShare ?? (live ? cameShare(bars, grewAt, comeBars) : 1);
          }
          // What stands for this layout in this frame (./top.ts): the frame's body, with its drop while it comes.
          const stood = shown.find((body) => body !== null) ?? null;
          const stoodAt = stood ? shown.indexOf(stood) : -1;
          if (stood) stood.stands.dropM = standM(pass.objects[stoodAt]!, stood.wallM, share, stood.land.highest.y);
          landStands(pass.frame.format.layout, stood ? stood.stands : null);
          stoodFor.add(pass.frame.format.layout);
          // THE SLAB BY THE LEVEL. The lattice this frame's level asks for on this layout (a capture is drawn as `high`), and
          // the body of it for each object: the lighter one where it is made, the body itself until then. A capture makes
          // the one it needs on the spot; a live frame makes the layout's lighter bodies ahead, one after another, with
          // what the frame's slices have left once the country's own body stands and nothing else is in the making.
          const steps = SLAB_STEP[pass.frame.format.layout as keyof typeof SLAB_STEP] as Record<string, number> | undefined;
          stepNow = steps?.[pass.frame.format.tier === 'final' ? 'high' : pass.frame.format.tier] ?? MESH_STEP_TEXELS;
          if (lightMaking && !shown.includes(lightMaking.of)) lightMaking = null;
          shownLight.length = 0;
          for (const one of shown) {
            if (!one || !one.fine) { shownLight.push(null); continue; }
            if (!live && stepNow !== MESH_STEP_TEXELS && !one.lighter.has(stepNow)) one.lighter.set(stepNow, whole(one.lighterSteps(stepNow)));
            if (live && !making && !lightMaking && steps) {
              const next = Object.values(steps).find((step) => step !== MESH_STEP_TEXELS && !one.lighter.has(step));
              if (next !== undefined) lightMaking = { of: one, step: next, steps: one.lighterSteps(next) };
            }
            shownLight.push(stepNow === MESH_STEP_TEXELS ? null : one.lighter.get(stepNow) ?? null);
          }
          if (live && lightMaking && !making && samplers) {
            const now = lightMaking;
            budget.spend(() => { const step = now.steps.next(); if (step.done) { now.of.lighter.set(now.step, step.value); lightMaking = null; } return step.done === true; });
          }
        }
        // The day held by the frame's own sun (./night.ts, heldLight; fault 155): whole where the pipeline hands no light.
        const sunUp = pass.shared?.light?.sunDirection[1];
        const sunDeg = sunUp === undefined ? undefined : degOf(sunUp);
        let held = sunDeg === undefined ? undefined : heldLight(sunDeg, nightSet), hour = burstHour(sunDeg);
        // In a move whose sky crosses over, both by each end's own sun and the leaving end's part (`heldBetween`).
        const ends = pass.frame.skyEnds, left = ends ? given.underSunLeft?.(pass.frame) ?? null : null;
        if (ends && held) ({ held, hour } = heldBetween(ends, left?.part ?? 0, nightSet));
        pass.objects.forEach((object, index) => {
          const one = shown[index];
          if (!one) return;
          // The light of each place, and on it what the frame's clouds throw on the land under them (./clouds.ts).
          if (one.night && given.temp) { const span = hourSpan(object), now = baked ? given.temp(pass.frame, atHour(object, span.hi)) : null, left = now && span.share > 0 ? given.temp(pass.frame, atHour(object, span.lo)) : null, part = partOf(object, 'temperature'); if (now) tempHeld = now; const far = tempCross(tempHeld && part > 0 ? part : 0, pass.frame.motionBars, pass.frame.format.capture); if (!now && !(far > 0)) tempHeld = null; const temp = tempHeld, light = one.night.picture, land = baked; const tintOf = (of: Temp): Float32Array => { const kept = tintsOf.get(of); if (kept && kept.light === light && kept.land === land) return kept.data; const made = fieldLight(of.picture, of.layer, light.width, light.height, land ? { data: land.relief.data, width: land.sheet.country.width, height: land.sheet.country.height, offsetMetres: land.sheet.height.offsetMetres, stepMetres: land.sheet.height.stepMetres } : null, given.fields(pass.frame)?.grid ?? null); tintsOf.set(of, { light, land, data: made }); return made; }; const mixed = now && left && left !== now ? tintBetween(left, now, span.share, tintOf) : null; light.field(mixed ? mixed.of : temp, () => (mixed ? mixed.data : tintOf(temp!)), FIELD.temp.night, far); light.swell(temp ? (((pass.frame.motionBars / FIELD.temp.swell.loopBars) % 1) + 1) % 1 : null, pass.frame.reducedMotion); if (temp) fieldGlow.set((far * FIELD.temp.glow) / FIELD.temp.gain[0], (far * FIELD.temp.glow) / FIELD.temp.gain[1], (far * FIELD.temp.glow) / FIELD.temp.gain[2]); else fieldGlow.set(0, 0, 0); }
          if (one.night && given.rain) {
            const span = hourSpan(object), on = object.values?.layer === 'rain', light = one.night.picture;
            const now = baked && on ? given.rain(pass.frame, atHour(object, span.hi)) : null, left = now && span.share > 0 ? given.rain(pass.frame, atHour(object, span.lo)) : null;
            if (now) rainHeld = now;
            const far = rainCross(rainHeld !== null && on, pass.frame.motionBars, pass.frame.format.capture);
            if (!now && !(far > 0)) rainHeld = null;
            const readOf = (of: Temp): { rates: Float32Array; data: Float32Array } => { const kept = fallsOf.get(of); if (kept && kept.light === light) return kept; const rates = rainRates(of.picture, of.layer, light.width, light.height), made = { light, rates, data: rainLight(rates) }; fallsOf.set(of, made); return made; };
            const fallOf = (of: Temp): Float32Array => readOf(of).data;
            const mixed = now && left && left !== now ? fallBetween(left, now, span.share, fallOf) : null, held = rainHeld, uv = one.night.uvOfStage, layout = pass.frame.format.layout;
            light.fall(mixed ? mixed.of : held, () => (mixed ? mixed.data : fallOf(held!)), far * chartStands(object));
            const nearOf = (of: Temp, at: { u: number; v: number }): number => rainNear(readOf(of).rates, light.width, light.height, at.u, at.v);
            // A glass cloud's fall comes with the hour's picture (fault of Dec 12, 2026: with no picture yet read a live visitor saw
            // the whole fall under the cloud, gone in one frame as the picture came and told no rain there): none with no picture
            // held, then by the rain's own cross as the land's light of it is. What is no glass cloud is left whole.
            // And by the fall the stage itself holds in the frame (./cross.ts, `fallStaged`): what falls in the air lights the land.
            const staged = fallStaged(pass.frame.objects);
            wetOf = (rider) => {
              const at = fallPlace(rider, uv, light.width, light.height, layout);
              if (!at) return 1;
              return fallThere(!held ? null : now && left && left !== now ? nearOf(left, at) + (nearOf(now, at) - nearOf(left, at)) * span.share : nearOf(held, at), far, staged);
            };
          }
          // The hours the time bar stands past now (the stage's number on the slab, src/scenes/map/index.ts): the day held is then
          // the day of that hour at the frame's place, by the same sun the pipeline's light is worked out from, so the land is
          // not left in the dusk's tint at a morning hour. At no hours it is the frame's own, as before.
          const past = object.values?.hours, ahead = typeof past === 'number' && Number.isFinite(past) ? past : 0;
          const heldNow = ahead !== 0 && held && !ends ? heldLight(degOf(lightOf({ worldMs: pass.frame.worldMs + ahead * 3600000, place: pass.frame.place, camera: pass.frame.camera }).sunDirection[1]), nightSet) : held;
          if (one.night && given.underSun && one.night.picture.lay(given.underSun(pass.frame, object), pass.frame.objects.map((rider) => given.riding?.(rider) ?? rider).flatMap((rider) => { const wet = wetOf(rider); return wet <= 0 ? [] : cloudGlows([rider], one.night!.uvOfStage, one.night!.picture.width, one.night!.picture.height, pass.frame.format.layout, (index, of) => cellStrike(context.seed, context.config.motion.liveBeatSeconds, pass.frame.motionBars, pass.frame.reducedMotion, index, of)).map((glow) => (wet < 1 ? { ...glow, share: glow.share * wet } : glow)); }), heldNow, left)) one.night.shown.needsUpdate = true;
          // While it comes the whole body rises out of the water, rigid (kit/spec/MOTION.md 2.4: glass moves only as a whole;
          // 12, Now to Map: "The slab rises out of the sea as a rigid whole"): from its highest point `COME.underM` under the
          // resting water to its place. And it rides the stage's slab (`rideM`): under its place by as much as the frame's
          // slab is under its own rest, so a body made early in the slab's rise comes out of the sea with it.
          // And it goes and comes by the stage's word of it (./cross.ts, `standsBy`): a slab that leaves sinks, one that arrives rises.
          const ride = rideM(object, one.wallM), by = share * standsBy(object.arrival) * countryStands(object);
          model.makeTranslation(one.middle[0], standM(object, one.wallM, share, one.land.highest.y), one.middle[1]);
          // Carried by the stage's ride (./cross.ts, THE CARRY): the body grown about the point the ride names.
          const carried = carriedBy(object);
          if (carried) carryInto(model.elements, carried);
          carryTop(one.topUv, carried);
          // A line's width is the screen's (device pixels). A live frame may be drawn coarser than the screen (the level's cap):
          // the width is then told in the frame's own pixels. A capture is drawn at the screen's own ratio. While the lines
          // grow in, both of the line's two widths are drawn in by the same length, so a line begins as none and is never a
          // thread finer than a pixel.
          const format = pass.frame.format, perDevice = format.capture || typeof window === 'undefined' ? 1 : Math.min(1, format.pixelRatio / window.devicePixelRatio);
          const less = (1 - grow * grow * (3 - 2 * grow)) * line[5]!;
          // And no wider than the picture can tell in this frame (./reach.ts): where the land is drawn so small that a pixel holds
          // more texels than the lines' bell reaches, both widths are drawn in, or the whole top read as one line.
          const reach = linesKeptInFrame(one.topUv, one.topSize, pass.camera, context.renderer, format, one.wallM, given.trial?.lines?.bellTexels ?? TOP_PICTURE.bellTexels, (line[5]! - less) * perDevice);
          linePx.set((line[4]! - less) * perDevice * reach, (line[5]! - less) * perDevice * reach);
          // The eye's own pass takes the top and the wall; the pass of what faces away and the water's mirror take the foot and the wall.
          const body = shownLight[index] ?? one;
          if ((pass.name === FRONT_PASS ? body.front : body.under).draw(pass, model)) { draws += 1; drawn += (pass.name === FRONT_PASS ? body.land.front : body.land.under).indices.length / 3; }
          // The towns' lights lie on the top: in the eye's pass, after the body, grown in with its lines and cut at the water with it.
          if (pass.name === FRONT_PASS) one.towns?.draw(pass.camera, model, { share: grow * grow * (3 - 2 * grow), cutM: given.uncut ? -1e9 : townsCutM(ride < 0 ? 0 : by, WATER_CUT.levelM), ...(pass.frame.events ? { events: pass.frame.events } : {}), reducedMotion: pass.frame.reducedMotion, motionBars: pass.frame.motionBars });
          // The wind's flow marks ride over the top: in the eye's pass, through the picture of the hour the stage hands.
          const windSpan = hourSpan(object), wind = pass.name === FRONT_PASS ? given.wind?.(pass.frame, atHour(object, windSpan.hi)) : null;
          const windLeft = wind && windSpan.share > 0 ? given.wind?.(pass.frame, atHour(object, windSpan.lo)) ?? null : null, two = Boolean(wind && windLeft && windLeft !== wind);
          // Never in one frame (./cross.ts): the marks come and go by the layer's cross, and an hour's marks give way to the next
          // hour's by a cross of their own (the hour before is held, `flowWas`, until the new one is whole).
          if (pass.name === FRONT_PASS && given.wind) {
            const bars = pass.frame.motionBars, atOnce = pass.frame.format.capture, part = partOf(object, 'wind'), far = windCross((wind || one.flow) && part > 0 ? part : 0, bars, atOnce);
            if (two && wind && windLeft) {
              // Between two hours (a step of the time bar): the hour left's marks and the hour asked's, each by its share of
              // the way. The share is the stage's own number, so no cross of time is run on top of it.
              const kept = [one.flow, one.flowWas].filter((flow): flow is NonNullable<typeof one.flow> => flow !== undefined);
              const flowFor = (of: typeof wind): NonNullable<typeof one.flow> => kept.find((flow) => flow.of === of) ?? { of, drawn: one.flowOf(of) };
              const next = flowFor(wind), was = flowFor(windLeft);
              for (const flow of kept) if (flow !== next && flow !== was) flow.drawn.dispose();
              one.flow = next; one.flowWas = was; hourCross(true, bars, true);
            } else if (wind && one.flow?.of !== wind) {
              // A step back that has come to rest on the hour that was held: it is the hour shown, with no second cross.
              if (one.flowWas?.of === wind) { one.flow?.drawn.dispose(); one.flow = one.flowWas; delete one.flowWas; hourCross(true, bars, true); }
              else { one.flowWas?.drawn.dispose(); one.flowWas = one.flow; one.flow = { of: wind, drawn: one.flowOf(wind) }; hourCross(false, bars, true); }
            }
            const hour = two ? windSpan.share : one.flow ? hourCross(true, bars, atOnce || !one.flowWas) : 1, shown = grow * grow * (3 - 2 * grow) * far;
            if (one.flowWas && !(hour < 1)) { one.flowWas.drawn.dispose(); delete one.flowWas; }
            if (!(far > 0) && !wind && one.flow) { one.flow.drawn.dispose(); one.flowWas?.drawn.dispose(); delete one.flow; delete one.flowWas; }
            const as = { beats: bars * BEATS_PER_BAR, reducedMotion: pass.frame.reducedMotion, perPixel: format.pixelRatio };
            if (one.flowWas && shown * (1 - hour) > 0) one.flowWas.drawn.draw(pass.camera, model, { ...as, share: shown * (1 - hour) });
            if (one.flow && shown * hour > 0) one.flow.drawn.draw(pass.camera, model, { ...as, share: shown * hour });
          }
          // The burst under each cell of the frame, as the land carries the cell (./burst.ts): specks on the top under it,
          // toward the eye as the cell's soft light is, there as far as the cell is and as the lines have grown in.
          if (pass.name === FRONT_PASS && one.burst) for (const rider of pass.frame.objects) {
            const body = given.riding?.(rider) ?? rider, field = rainField(one.burst, body, rider.id, pass.frame.format.layout, one.night ? { uv: one.night.uvOfStage, width: one.night.picture.width, height: one.night.picture.height } : undefined);
            if (!field) continue;
            const cell = rider.part === 'storm-cells', come = cloudCome(body.arrival), light = come.opacity * (cell ? cellStrike(context.seed, context.config.motion.liveBeatSeconds, pass.frame.motionBars, pass.frame.reducedMotion, typeof rider.values.index === 'number' ? rider.values.index : 0, typeof rider.values.of === 'number' ? rider.values.of : 1).light : wetOf(body)) * hour * grow * grow * (3 - 2 * grow);
            if (light * come.glow <= 0) continue;
            const lit = { share: light * come.glow, cutM: given.uncut ? -1e9 : townsCutM(ride < 0 ? 0 : by, WATER_CUT.levelM), reducedMotion: false, motionBars: pass.frame.motionBars };
            if (cell) {
              const { x, z, widthM } = burstPlace(body), half = widthM / 2;
              // A cell whose width about its burst's place lies wholly off the frame: its burst and the band through it are not drawn, as the cell is not (./clouds.ts).
              if (offFrame(pass.camera, [x - half, 0, z - half, x + half, 0, z - half, x - half, 0, z + half, x + half, 0, z + half])) continue;
              one.burst(rider.id, x, z, widthM).draw(pass.camera, model, lit);
            }
            // LAB (D860): the light's own picture, under the dust: there as far as the cloud's light is.
            const own = one.rainOwn && !cell ? rainLightPlace(body, pass.frame.format.layout) : null;
            // Its shape by the cloud's light without the hour's measure, and that measure on the light alone (`gain`). MEASURED Dec 13,
            // 2026 on the night Map (the hour step, 10 PM): with the hour inside the share the picture stood in the thin foot of its
            // curve, a hard white torn mass with the grain whole in it and no milk, where by day it is a soft body.
            if (own) one.rainOwn!(rider.id, own).draw(pass.camera, model, { share: hour > 0 ? (light / hour) * come.glow : 0, gain: rainLightGain(hour, own.own), cutM: lit.cutM });
            // The field goes with its cloud (fault 376): its grains by their number, each at its own light; the glow at its middle by light.
            // The dust by night (`dustNight`): against a dark land the specks, as bright after the exposure as by day, ran to one white mass.
            field.draw(pass.camera, model, { ...lit, share: own && hour > 0 ? (light / hour) * rainLightGain(hour, { nightGain: own.own.dustNight }) : light, number: come.glow });
          }
        });
      },
      warm(frame) {
        if (frame.format.capture) return;
        ask();
        // One budget a frame: a frame that showed the slab has begun it, and the work ahead takes what that left.
        if (budgetFrame !== frame) { budget.begin(); budgetFrame = frame; }
        budget.allow(WARM.aheadSlices);
        if (baked && !samplers) budget.spend(walk);
      },
      // THE DOOR BEHIND THE PRELOADER (kit/FAULTS.md 149; D312; kit/03-METHOD.md part 16: slices of at most 50 ms; the
      // world's seam, `PartDrawer.warmBuffers`). One call does one counted piece of what the Map's first frame and every
      // step of level would otherwise make, in this order, and answers true, "more", while a piece is left: the files
      // asked (`'wait'` until they are in: a call does no work then, and the caller gives way between calls); the ground's reading, a few slices a
      // call (./door.ts, doorPiece); then, where the stage tells the layout's laying (`layingOf`), the country's own body the same
      // way; each lighter body of the layout's levels the same way; each picture of the land's own stored, one a call;
      // the towns' body, its buffers and its program; then each dress's buffers and programs by the dress's own door, one
      // program a call. A cell's burst is made for the cell's place,
      // which a frame alone tells: where the door is called with the frame it names, the burst of each cell of that frame
      // is made here too (its specks, its buffers and its program), so the frame that first shows a cell makes nothing.
      warmBuffers(renderer, layout, frame?: { objects: readonly WorldObject[] }, step?: WarmStep) {
        // Behind the cover on a page whose frame at rest holds no slab (`'empty'`): what needs no file, and no file asked.
        if (step === 'empty') return keep(renderer ?? null) || hold();
        ask();
        if (failed !== null) return false;
        // The files on their way: nothing is made by this call and more is left, the seam's `'wait'` (the caller yields a frame).
        if (!baked) return 'wait';
        if (!samplers) { doorPiece(walk); return true; }
        const of = given.layingOf?.(layout) ?? null;
        if (!of) return false;
        const one = built.get(of.key) ?? null;
        if (!one) {
          if (doorMaking?.key !== of.key) doorMaking = making?.key === of.key ? making : { key: of.key, steps: make(of.fields, of.lay, of.wallM, samplers, baked.sheet.country, landBox(baked), true) };
          const steps = doorMaking.steps;
          doorPiece(() => {
            const piece = steps.next();
            if (!piece.done) return false;
            stand(of.key, piece.value);
            return true;
          });
          return true;
        }
        const steps = SLAB_STEP[layout as keyof typeof SLAB_STEP] as Record<string, number> | undefined;
        const next = steps ? Object.values(steps).find((step) => step !== MESH_STEP_TEXELS && !one.lighter.has(step)) : undefined;
        if (next !== undefined) {
          if (!lightMaking || lightMaking.of !== one || lightMaking.step !== next) lightMaking = { of: one, step: next, steps: one.lighterSteps(next) };
          const lighter = lightMaking.steps;
          doorPiece(() => {
            const step = lighter.next();
            if (!step.done) return false;
            one.lighter.set(next, step.value);
            lightMaking = null;
            return true;
          });
          return true;
        }
        for (const picture of one.top) if (warmPicture(renderer ?? null, picture)) return true;
        // The kept pictures' numbers laid in.
        if (keep(renderer ?? null)) return true;
        if (one.towns?.warm()) return true;
        if (one.burst && frame) for (const rider of frame.objects) {
          // LAB (D860): the light's own sheet is made here too, behind the cover.
          const own = one.rainOwn ? rainLightPlace(given.riding?.(rider) ?? rider, layout) : null;
          if (own && one.rainOwn!(rider.id, own).warm()) return true;
          // The rain's field is made here, behind the cover, as the burst is: nothing of it is made in a live frame.
          if (rainField(one.burst, given.riding?.(rider) ?? rider, rider.id, layout, one.night ? { uv: one.night.uvOfStage, width: one.night.picture.width, height: one.night.picture.height } : undefined)?.warm()) return true;
          if (rider.part !== 'storm-cells') continue;
          const { x, z, widthM } = burstPlace(given.riding?.(rider) ?? rider);
          if (one.burst(rider.id, x, z, widthM).warm()) return true;
        }
        // Last, the glass's own (the dress's door, src/world/glass/dress.ts): each dress's buffers and programs, one
        // program a call. Where no pipeline stands on the renderer yet a dress does nothing and says more (the world's
        // `warmReady` tells that case), so the land's own pieces are all made before the first of them.
        // Before the body's, the holders' where no call met them behind the cover: theirs are the programs that stay.
        if (hold()) return true;
        for (const dress of [one.front, one.under]) if (dress.warmBuffers()) return true;
        for (const light of one.lighter.values()) if (light.front.warmBuffers() || light.under.warmBuffers()) return true;
        return false;
      },
      settled: () => { const temp = given.tempRead?.() ?? null, wind = given.windRead?.() ?? null, rain = given.rainRead?.() ?? null; if (temp !== tempMet || wind !== windMet || rain !== rainMet) { tempMet = temp; windMet = wind; rainMet = rain; const more = [temp, wind, rain].filter((read): read is Promise<void> => read !== null); both = more.length > 0 && reading ? Promise.all([reading, ...more]).then(() => undefined) : null; } return both ?? reading; }, // the world's seam (src/world/index.ts, `PartDrawer.settled`): the one read, come or failed
      info() {
        const one = [...built.values()][0];
        return { slices: budget.info(), asked, failed, read: baked !== null, firstRead: small !== null, ahead: samplers !== null, first: one ? !one.fine : false, flow: one?.flow?.drawn.triangles ?? null, topM: one ? one.wallM : null, highestM: one ? one.land.highest.y : null, share, grow, draws, triangles: one?.land.triangles ?? 0, vertices: one?.land.vertices ?? 0, step: stepNow, drawn, lighter: one ? [...one.lighter.keys()] : [], towns: one?.towns?.towns ?? 0, specks: one?.towns?.specks ?? 0 };
      },
      dispose() { for (const one of built.values()) scrap(one); built.clear(); for (const picture of kept) picture.dispose(); holders?.forEach((one) => one.dispose()); for (const layout of stoodFor) landStands(layout, null); stoodFor.clear(); },
    };
  };
}
