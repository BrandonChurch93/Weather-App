// THE MAP'S LAND, HUNG (the lead's orders of Dec 6, 2026, 9:35 and 9:44 AM MT): what the stage gives the land's drawer
// (`landPart` of src/world/land/, the land's builder's) so that the body lies where the dots, the cells and the fields
// lie. Nothing here draws. Three things are given:
//
//   - `laying`: a point of the fields' grid (cells) to the grid's plane (`planeOfGrid`, the data's numbers), then THE ONE
//     FUNCTION `mapGroundOfPlane` (./chips.ts). No number of the stage is copied and no fit is made here;
//   - `fields`: the fields' grid and the rectangle the land's pictures cover on it. The grid is the one the land was cut
//     by: `land.json` names its meta file (`cutBy.meta`, a shipped file) and carries the mark of its grid
//     (`cutBy.gridSha256`). The stage reads that meta once, and takes it only where its grid hashes to the mark
//     (`landGridMark`); no dated path is written in `src/` and nothing new rides on the frame;
//   - `read`: the reader the world hands in for the land's files, wrapped: the land's sheet is answered only when the
//     grid is in too, so the drawer's one read covers both and a frame never holds a land without its grid;
//   - `underSun`: THE MAP'S LIGHT (the lead's ruling of Dec 6, 2026, 11:40 AM MT, item 1: "a sun per point, by the kit"): the
//     place on Earth under the sun at the instant the Map shows, from the data's sun module (`subsolarPoint`, no second
//     formula). The land lights its body per point from it. `mapShownMs` says which instant that is.
//   - `comeBars` and `came`: THE LAND THAT COMES LATE (kit/FAULTS.md 132; the lead's order of Dec 6, 2026, 1:32 PM MT, item 7):
//     the length a late land rises over, the motion's own for late objects, and the share of it the land says is there in
//     the frame. What stands on the land goes by that share (`riding`): the cells and Denver's cloud come with the slab and
//     never before it. Under reduced motion the length is none (law M10: nothing rises), and the land is there at once.
//
// A read that fails, or a grid that does not carry the mark, throws inside the read: the land's drawer keeps the words
// (`failed` in its `info()`) and draws nothing.
import type { AppConfig, Layout } from '../../core/config';
import type { WorldFrame, WorldObject } from '../../core/frame';
import { createLiveClock } from '../../core/liveClock';
import { subsolarPoint, type SubsolarPoint } from '../../data/astro';
import { BEATS_PER_BAR } from '../../core/settings';
import { parseFieldsMeta, stepHourMs, type FieldGrid, type FieldLayer, type Picture } from '../../data/fields';
import { readRainAtStep, readStepShown, readTempAtStep } from '../../data/fieldDoor';
import { SHOWCASE_DAY } from '../../data/shipped';
import { form } from '../../motion/ease';
import { LATE_OBJECTS_BEATS } from '../../motion/settings';
import type { LandGiven } from '../../world/land/index';
import type { LandLay } from '../../world/land/mesh';
import { planeOfGrid, rectangleOf, type GridRectangle } from '../../world/land/projection';
import { parseLandSheet, readingText } from '../../world/land/baked';
import { LAND_FILES, LAND_READING } from '../../world/land/settings';
import { rainLandCame } from '../../world/weather/setup';
import { mapGroundOfPlane, mapSlabStaged, mapStagingOf } from './chips';
import { fallHeardLeft, fallHeardNext, fallSeenIn, hearFall, mapFallHeard } from './fall';
import { CLOUD_TOWARD_EYE_M, LAND_AHEAD_REST_BEATS, LAND_COME_BARS_REDUCED, LAND_PICTURES_LAYER, MAP_SHOWCASE, RIDERS_FROM_SHARE, RIDES_THE_SLAB, SLAB_PART, SLAB_THICK_M, UNDER_SUN_STEP_MS } from './settings';

export { mapFallHeard };

/** The stage's laying of a layout: a point of the grid (cells), east and north of its first point, to the stage's ground (metres, x and z). */
export function mapLandLay(config: AppConfig, layout: Layout, grid: FieldGrid): LandLay {
  return (gridX, gridY) => {
    const plane = planeOfGrid(grid, gridX, gridY);
    const at = mapGroundOfPlane(config, layout, plane.east, plane.north);
    return [at[0], at[2]];
  };
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/** What `land.json` says of the grid it was cut by: the shipped meta file's path from the repo's root, and the grid's mark. */
export function landCutBy(sheet: unknown): { meta: string; gridSha256: string } {
  const cut = isObject(sheet) ? sheet.cutBy : null;
  if (!isObject(cut) || typeof cut.meta !== 'string' || typeof cut.gridSha256 !== 'string') throw new Error('land.json: no grid named');
  return { meta: cut.meta, gridSha256: cut.gridSha256 };
}

/**
 * The mark of a meta file's grid, as the land's bake writes it (scripts/land/bake.py, `json.dumps(grid, sort_keys=True)`): the
 * sha256, in hex, of the `grid` object written as JSON with its keys in order at every depth, `, ` between items and `: ` after a key.
 */
export async function landGridMark(meta: unknown): Promise<string> {
  const written = (value: unknown): string => (Array.isArray(value) ? `[${value.map(written).join(', ')}]`
    : isObject(value) ? `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}: ${written(value[key])}`).join(', ')}}` : JSON.stringify(value));
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(written(isObject(meta) ? meta.grid : null)));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export interface MapLandReaders {
  /** Reads a file of the app's own address by its path under the app's folder (`land/land.json`). */
  file(path: string): Promise<Uint8Array>;
  /** Reads a shipped file by its path from the repo's root (`shippedReader` of src/data/shipped.ts); null where it is not shipped. */
  shipped(path: string): Promise<unknown>;
  /** SCRATCH SEAM (the land's lab, the layers' cell): the bytes of a shipped picture by its path from the repo's root; null where it is not shipped. */
  picture?(path: string): Promise<Uint8Array | null>;
}

/** The fields' grid and the rectangle the land's pictures cover on it, once read. */
export type LandFields = { grid: FieldGrid; rectangle: GridRectangle };

/**
 * A slab's top over level 0 (the resting water's), from where it stands and its box: the wall's height the land builds
 * to (`object.at.position[1] + object.box[1] * object.at.scale[1] / 2` on a staged object, whose scale at rest is one).
 */
export function slabTopOf(slab: { position: readonly [number, number, number]; box: readonly [number, number, number] } | WorldObject): number {
  return 'at' in slab ? slab.at.position[1] + (slab.box[1] * slab.at.scale[1]) / 2 : slab.position[1] + slab.box[1] / 2;
}

export interface MapLandGiven extends Required<Pick<LandGiven, 'read' | 'fields' | 'laying' | 'comeBars' | 'came' | 'clock' | 'temp' | 'tempRead' | 'wind' | 'windRead' | 'rain' | 'rainRead'>> {
  /** The place under the sun at the instant the Map shows (`mapShownMs`), from the data's sun module. Never null: the slab stands on the Map alone. */
  underSun(frame: WorldFrame, object: WorldObject): SubsolarPoint;
  /** The leaving end of a cross-over of the sky and its part of the land's light (`mapLeftMs`); null outside one and once the arriving end stands alone. */
  underSunLeft(frame: WorldFrame): { point: SubsolarPoint; part: number } | null;
  /**
   * THE LAND'S LINE BEHIND THE PRELOADER (the land's ask of Dec 6, 2026, 10:24 PM MT; the lead's order of 10:23 PM MT,
   * point 5 i): what a frame of a layout would hand the land's drawer, with no frame at hand. `key` and `lay` are what
   * `laying(frame, object)` gives for a frame of that layout, `fields` what `fields(frame)` gives, `wallM` the slab's
   * top over level 0 as the scene stages it there (./chips.ts, `mapSlabStaged`). `null` while the fields are not in.
   */
  layingOf(layout: Layout): { key: string; lay: LandLay; fields: LandFields; wallM: number } | null;
  /**
   * THE READ AHEAD (the lead's ruling of Dec 6, 2026, 11:40 AM MT: "after Now's first frame, only while idle, never in a move").
   * Handed every frame the world has drawn. On a live page, once the frames have stood at rest (no object arriving or leaving,
   * no sky crossing over) for `LAND_AHEAD_REST_BEATS` of the motion's own time, it asks for the land's files (the sheet and the pictures it names), once, and holds their bytes: the
   * land's drawer, when a frame first holds the slab, is handed those and asks the network for nothing. BYTES ONLY: nothing is
   * decoded and no body is built before the Map (that work is the land's, at the Map's opening). Never on a capture page: a
   * film frame and a check read the land exactly as before. A read ahead that fails is forgotten: the drawer asks anew.
   */
  ahead(frame: WorldFrame): void;
  /** What the read ahead has done: the frames at rest counted, whether it was begun, and the files whose bytes are held. */
  aheadInfo(): { restFrames: number; begun: boolean; held: string[] };
  /** Whether the land may do a slice of its work ahead after this frame (`LandDrawer.warm`): the read ahead's own rule, and only once the read ahead has begun. */
  mayWarm(frame: WorldFrame): boolean;
  /** The share of the land there as the land last said (`came`), kept while the slab is in the frames; 1 before it has said anything and after a frame with no slab. */
  cameShare(): number;
  /**
   * WHAT STANDS ON THE LAND GOES BY IT: an object of a part that rides the slab (`RIDES_THE_SLAB`), as it is drawn in a frame
   * where the land is there by `share`. Whole land: the object as staged. Less: it forms by the land's share, by the motion's
   * own `form` (vapour in its outline, then the glass clearing; MOTION 2.4), and where it is already arriving or leaving it
   * is never further here than that. So it is not there while the land is not, and it comes over the same beats.
   */
  riding(object: WorldObject): WorldObject;
  /** LAB, LOOK ONLY (D2081 item 2; `MAP_SHOWCASE`): the same for the stage's other drawers, the object's part left its own (`riding` is the land's reading: `landReads`). */
  rides(object: WorldObject): WorldObject;
}

/**
 * LAB, LOOK ONLY (D2081 item 2; `MAP_SHOWCASE`): the showcase standing as Denver's cloud, as the land reads it: the Map's own
 * cloud, for the light and the rain's field under it. Carried whole it bears no arrival of its own, so the land's light under
 * it would stand whole on the frame its name changes hands: here it comes as the body settles on its place, by how far its
 * middle still is from its seat (`lightWithinM`: none at that far or farther, whole on the seat). Any other object as it is.
 */
export function landReads(object: WorldObject, layout: Layout): WorldObject {
  if (object.unit !== RIDES_THE_SLAB.unit || object.id !== MAP_SHOWCASE.id || object.part !== MAP_SHOWCASE.part) return object;
  const seatY = SLAB_THICK_M + MAP_SHOWCASE.underOverLandM[layout] + (object.box[1] * object.at.scale[1]) / 2;
  const off = Math.hypot(object.at.position[0], object.at.position[1] - seatY, object.at.position[2] - CLOUD_TOWARD_EYE_M);
  const there = Math.max(0, 1 - off / MAP_SHOWCASE.lightWithinM), read = { ...object, part: MAP_SHOWCASE.landReadsAs };
  return there >= 1 || object.arrival ? read : { ...read, arrival: { way: 'form', share: there, vapour: 1, glass: 1, opacity: 1, weatherBorn: true } };
}

/**
 * The riders' own `form` where the land is there by `share`: nothing of a rider is drawn while the land at its place is under
 * the water (RIDERS_FROM_SHARE); from there it forms over the rest of the rise. Its `weatherBorn` is the birth of the weather
 * of Denver's cloud, and so of the Map's fall (./fall.ts): one form, one share.
 */
export function ridersForm(share: number): ReturnType<typeof form> {
  return form((Math.max(0, share - RIDERS_FROM_SHARE) / (1 - RIDERS_FROM_SHARE)) * LATE_OBJECTS_BEATS, LATE_OBJECTS_BEATS);
}

/** An object riding the slab, the land there by `share` (see `MapLandGiven.riding`). */
export function ridingAt(object: WorldObject, share: number): WorldObject {
  if (share >= 1 || object.unit !== RIDES_THE_SLAB.unit || !(RIDES_THE_SLAB.parts as readonly string[]).includes(object.part)) return object;
  const by = ridersForm(share);
  const own = object.arrival;
  if (!own) return { ...object, arrival: { way: 'form', share: by.share, vapour: by.vapour, glass: by.glass, opacity: 1, weatherBorn: by.weatherBorn } };
  return { ...object, arrival: { ...own, vapour: Math.min(own.vapour, by.vapour), glass: Math.min(own.glass, by.glass), weatherBorn: own.weatherBorn && by.weatherBorn } };
}

/** Whether a frame stands at rest: nothing in it arrives or leaves and no sky crosses over (a move sets one or the other). */
export function frameAtRest(frame: WorldFrame): boolean {
  return (frame.skyFrom ?? null) === null && frame.objects.every((object) => object.arrival === undefined);
}

/**
 * THE INSTANT THE MAP SHOWS for a frame's slab: the frame's own world time. Live that is the time now with the hours the
 * time bar's knob stands ahead (src/capture/drawn.ts, `nowMs + hoursFromNow()`), in the film the cue's own, and it is the
 * instant the Map's time line is written from: one clock, so the light on the land and the hour in the type cannot part.
 * The knob's own rate (1 hour per beat in a play, 4 hours per beat on the way back and after a drag: MOTION 9.5,
 * `SKY_HOURS_PER_BEAT` of src/motion/settings.ts) is therefore the light's, and no second limit is kept here.
 * TWO CASES APART, both in a move whose sky crosses over (kind to kind, place to place). The frame's own `worldMs` glides
 * there from one end's instant to the other's, through every day between them, and the type does not follow it: the words
 * are the leaving set's until the move's half and the arriving set's from there (src/app/settings.ts, `MOVE_HALF`). So:
 *   - with the two ends handed (`skyEnds`), the land shows the ARRIVING end's instant, and beside it the leaving end's
 *     with its part (`mapLeftMs`): the leaving sky's own share, so land, water and sky cross in step;
 *   - a slab that is LEAVING where the leaving end alone is handed (`skyFrom`) keeps the instant it left with.
 */
export function mapShownMs(frame: WorldFrame, object: WorldObject): number {
  const ahead = mapNumber(object, 'hours') * HOUR_MS;
  if (frame.skyEnds) return frame.skyEnds.to.worldMs + ahead;
  const leaving = object.arrival?.way === 'unform' || frame.unit !== object.unit;
  return (leaving && frame.skyFrom ? frame.skyFrom.worldMs : frame.worldMs) + ahead;
}

const HOUR_MS = 3600000;
/**
 * A NUMBER THE STAGE WRITES ON THE SLAB (./index.ts; a first form, Dec 11, 2026): `hours`, the hours the time bar stands past
 * now, and `temperature` and `wind`, 1 on that layer and 0 off it. They are numbers so that the fold of a move glides them
 * (src/motion/stageMove.ts): through a step of the bar the hour runs from one whole hour to the next, and through a change of
 * layer a layer's share runs between 0 and 1, the same on a capture page as on a live one. 0 where the slab has none.
 */
export function mapNumber(object: WorldObject, name: 'hours' | 'temperature' | 'wind'): number {
  const value = object.values?.[name];
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

/**
 * THE LEAVING END'S INSTANT AND ITS PART of the land's light in a move whose sky crosses over: the part is the leaving
 * sky's own share, so the land goes from one end's light to the other's in step with the sky and the water round it,
 * over the whole move. Null outside such a move and where the part is 0.
 */
export function mapLeftMs(frame: WorldFrame): { ms: number; part: number } | null {
  const ends = frame.skyEnds;
  if (!ends) return null;
  const part = Math.min(1, Math.max(0, ends.share));
  return part > 0 ? { ms: ends.from.worldMs, part } : null;
}

/** What the stage gives the land's drawer (see the head of this file). One for a world: it holds the grid once read. */
export function mapLandGiven(config: AppConfig, readers: MapLandReaders): MapLandGiven {
  let fields: LandFields | null = null;
  const lays = new Map<Layout, LandLay>();
  // One read per file: who asks second (the drawer after the read ahead) is handed the first one's promise.
  const reads = new Map<string, Promise<Uint8Array>>();
  const held: string[] = [];
  let restFrames = 0, restSinceBars: number | null = null, begun = false;
  // The place under the sun last worked out: a frame's passes ask for it more than once, and it is the same for a step.
  let sunAt: { stepMs: number; point: SubsolarPoint } | null = null;
  // The share of the land there, as the land said in the frame being drawn (its first pass comes before the stand-ins'); it
  // stays for the staging of the frame after (`ahead`).
  let share = 1;
  // Whether the device asks for reduced motion, by the last frame seen (it does not change from one frame to the next).
  let reduced = false;
  // LAB, LOOK ONLY (D2093 item 4 b): the layout of the frame the land last laid or heard of, for the showcase's seat by the layout (`landReads`).
  let staged: Layout = MAP_SHOWCASE.layoutFirst;

  // The one way to a layout's laying, a frame's and the work ahead's (`layingOf`): made once a layout.
  const layOf = (layout: Layout, grid: FieldGrid): LandLay => {
    let lay = lays.get(layout);
    if (!lay) { lay = mapLandLay(config, layout, grid); lays.set(layout, lay); }
    return lay;
  };

  async function gridOf(sheetBytes: Uint8Array): Promise<void> {
    const cut = landCutBy(JSON.parse(new TextDecoder().decode(sheetBytes)));
    const raw = await readers.shipped(cut.meta);
    if (raw === null || raw === undefined) throw new Error(`the land's grid is not shipped: ${cut.meta}`);
    const mark = await landGridMark(raw);
    if (mark !== cut.gridSha256) throw new Error(`the grid of ${cut.meta} is not the one the land was cut by (${mark.slice(0, 8)} for ${cut.gridSha256.slice(0, 8)})`);
    const meta = parseFieldsMeta(raw);
    const layer = meta.layers[LAND_PICTURES_LAYER];
    if (!layer) throw new Error(`the land's grid has no layer ${LAND_PICTURES_LAYER}`);
    fields = { grid: meta.grid, rectangle: rectangleOf(layer) };
  }

  // The bytes of one of the land's own files, asked once. The read ahead stops here: it asks for nothing but the land's three
  // files (the lead's ruling of Dec 6, 2026, 1:32 PM MT, on DATA 6.4: no file of the data's set is asked ahead of its screen).
  const bytesOf = (path: string): Promise<Uint8Array> => {
    let one = reads.get(path);
    if (!one) {
      one = readers.file(path);
      reads.set(path, one);
      one.then(() => { held.push(path); }, () => undefined);
    }
    return one;
  };
  // The drawer's read, at the Map's opening: the same bytes, and with the sheet the grid it was cut by (the data's meta, read once).
  let grid: Promise<void> | null = null;
  const read = async (path: string): Promise<Uint8Array> => {
    const bytes = await bytesOf(path);
    if (path === LAND_FILES.sheet) {
      grid ??= gridOf(bytes);
      try {
        await grid;
      } catch (error) {
        grid = null;
        throw error;
      }
    }
    return bytes;
  };

  // The app's one live clock for the land's budget of slices (src/world/land/budget.ts), made when a live frame first reads it: never on a capture page.
  let live: ReturnType<typeof createLiveClock> | null = null;
  // The Temperature layer's picture of the hour the slab shows, one read an hour, and the Wind layer's the same way (of the
  // showcase day's forecast). A layer is read from the frame its share leaves 0 (`mapNumber`), so it is there to cross in.
  // THE DATA'S LINES (Dec 11, 2026; the lead's D526): the picture is read through the data's door (src/data/fieldDoor.ts), so
  // a Live page draws the data repository's field; at a step of the bar it is the forecast's hour eased from the field of NOW
  // by the chips' own rule (`readTempAtStep`, src/data/stepSeam.ts); a read that gave no field is asked again a minute after.
  const temps = new Map<number, { picture: Picture; layer: FieldLayer } | null>(), tempAgain = new Map<number, number>();
  let tempRead: Promise<void> | null = null;
  const winds = new Map<number, Picture | null>();
  let windRead: Promise<void> | null = null;
  const rains = new Map<number, { picture: Picture; layer: FieldLayer } | null>();
  let rainRead: Promise<void> | null = null;
  const hourOf = (frame: WorldFrame, object: WorldObject): number => Math.round(mapShownMs(frame, object) / HOUR_MS) * HOUR_MS;
  return {
    read,
    temp(frame, object) {
      if (!(mapNumber(object, 'temperature') > 0) || !readers.picture) return null;
      // The instant of NOW under the bar, and the whole hours the hour shown stands past NOW's own: the step the chips are on.
      const hourMs = hourOf(frame, object), shownMs = mapShownMs(frame, object), nowMs = shownMs - mapNumber(object, 'hours') * HOUR_MS;
      const step = Math.max(0, Math.round((hourMs - stepHourMs(nowMs, 0)) / HOUR_MS)), key = hourMs + step, again = tempAgain.get(key);
      if (!temps.has(key) || (again !== undefined && shownMs >= again)) {
        temps.set(key, null); tempAgain.delete(key);
        const fields = `${SHOWCASE_DAY}/fields/`;
        tempRead = readTempAtStep(nowMs, step, (path) => readers.shipped(fields + path).catch(() => null), (path) => readers.picture!(fields + path))
          .then((got) => { const layer = got?.meta.layers.temp; if (got && layer) temps.set(key, { picture: got.picture, layer }); else tempAgain.set(key, shownMs + 60000); })
          .catch(() => { tempAgain.set(key, shownMs + 60000); });
      }
      return temps.get(key) ?? null;
    },
    tempRead: () => tempRead,
    wind(frame, object) {
      if (!(mapNumber(object, 'wind') > 0) || !readers.picture) return null;
      const hourMs = hourOf(frame, object);
      if (!winds.has(hourMs)) {
        winds.set(hourMs, null);
        const fields = `${SHOWCASE_DAY}/fields/`;
        windRead = readStepShown('wind', hourMs, (path) => readers.shipped(fields + path).catch(() => null), (path) => readers.picture!(fields + path))
          .then((picture) => { if (picture) winds.set(hourMs, picture); })
          .catch(() => undefined);
      }
      return winds.get(hourMs) ?? null;
    },
    windRead: () => windRead,
    // THE RAIN BY THE HOUR (the land's, Dec 11, 2026; the data's door `readRainAtStep`): on the Rain layer, the rate of rain
    // over the land at the hour the slab shows: the radar's newest picture at NOW, the forecast's of the hour at a step.
    rain(frame, object) {
      if (object.values?.layer !== 'rain' || !readers.picture) return null;
      const hourMs = hourOf(frame, object), shownMs = mapShownMs(frame, object), nowMs = shownMs - mapNumber(object, 'hours') * HOUR_MS;
      const step = Math.max(0, Math.round((hourMs - stepHourMs(nowMs, 0)) / HOUR_MS)), key = hourMs + step;
      if (!rains.has(key)) {
        rains.set(key, null);
        const fields = `${SHOWCASE_DAY}/fields/`;
        rainRead = readRainAtStep(nowMs, step, (path) => readers.shipped(fields + path).catch(() => null), (path) => readers.picture!(fields + path))
          .then((got) => { const layer = got?.meta.layers.rain; if (got && layer) rains.set(key, { picture: got.picture, layer }); })
          .catch(() => undefined);
      }
      return rains.get(key) ?? null;
    },
    rainRead: () => rainRead,
    clock: { seconds: () => (live ??= createLiveClock()).seconds() },
    ahead(frame) {
      // The frame is drawn. The share the land said stays while the slab is in the frames: the frame after is staged by it
      // (the Map's fall, ./fall.ts: the world reads a frame's rain before the land speaks in it). A frame with no slab is
      // told nothing: the Map is left, the share is 1 again, and a moment of the fall goes on to its end on the screen come to
      // (./fall.ts, THE WAY BACK).
      if (!frame.objects.some((object) => object.part === SLAB_PART)) { share = 1; hearFall(fallHeardLeft(frame.objects, mapFallHeard(), frame.motionBars)); }
      reduced = frame.reducedMotion;
      if (begun || frame.format.capture) return;
      // The rest is told by the motion's own time, not by a count of frames: a slow screen rests as long as a fast one.
      if (!frameAtRest(frame)) { restFrames = 0; restSinceBars = null; return; }
      restFrames += 1;
      if (restSinceBars === null || frame.motionBars < restSinceBars) restSinceBars = frame.motionBars;
      if (frame.motionBars - restSinceBars < LAND_AHEAD_REST_BEATS / BEATS_PER_BAR) return;
      begun = true;
      // The sheet names its two pictures (the land's own reading of it), the first body's one, and the reading's three where they
      // are this reading's (the land's own rule, `loadLandWhole`: files made by other numbers are not read). A failure here is
      // not the drawer's: forget what failed.
      bytesOf(LAND_FILES.sheet)
        .then((bytes) => parseLandSheet(JSON.parse(new TextDecoder().decode(bytes))))
        .then((sheet) => {
          const baked = sheet.read && sheet.read.reading === readingText(LAND_READING) ? [sheet.read.tops, sheet.read.mesh, sheet.read.coasts] : [];
          return Promise.all([sheet.country.relief, sheet.country.lines, ...(sheet.first ? [sheet.first.file] : []), ...baked].map((file) => bytesOf(LAND_FILES.folder + file)));
        })
        .catch(() => { for (const path of [...reads.keys()]) if (!held.includes(path)) reads.delete(path); });
    },
    aheadInfo: () => ({ restFrames, begun, held: [...held].sort() }),
    mayWarm: (frame) => begun && !frame.format.capture && frameAtRest(frame),
    // A getter: the land reads it in each frame it draws. Under reduced motion nothing rises (law M10): the land is there at once.
    get comeBars() { return reduced ? LAND_COME_BARS_REDUCED : LATE_OBJECTS_BEATS / BEATS_PER_BAR; },
    // The land's word goes on to the rain of this frame's objects (kit/FAULTS.md 132; the lead's order of Dec 6, 2026, 4:31 PM MT).
    // The same word goes on to the Map's fall, which goes by Denver's cloud (kit/FAULTS.md 146; ./fall.ts): the share, whether the
    // riders' weather is born at it, and the frame's own bars.
    came(there, frame) {
      share = there; reduced = frame.reducedMotion; staged = mapStagingOf(frame.format, config); rainLandCame(frame.objects, there);
      hearFall(fallHeardNext(mapFallHeard(), { share: there, born: there >= 1 || ridersForm(there).weatherBorn, bars: frame.motionBars, seen: fallSeenIn(frame.objects, mapFallHeard()) }));
    },
    cameShare: () => share,
    riding: (object) => landReads(ridingAt(object, share), staged),
    rides: (object) => ridingAt(object, share),
    fields: () => fields,
    underSun(frame, object) {
      const stepMs = Math.floor(mapShownMs(frame, object) / UNDER_SUN_STEP_MS) * UNDER_SUN_STEP_MS;
      if (!sunAt || sunAt.stepMs !== stepMs) sunAt = { stepMs, point: subsolarPoint(stepMs) };
      return sunAt.point;
    },
    underSunLeft(frame) {
      const left = mapLeftMs(frame);
      return left && { point: subsolarPoint(Math.floor(left.ms / UNDER_SUN_STEP_MS) * UNDER_SUN_STEP_MS), part: left.part };
    },
    laying(frame: WorldFrame) {
      // `fields` is in before the drawer asks for a laying (it draws nothing until both are read).
      staged = mapStagingOf(frame.format, config);
      return { key: staged, lay: layOf(staged, fields!.grid) };
    },
    layingOf(layout: Layout) {
      if (!fields) return null;
      return { key: layout, lay: layOf(layout, fields.grid), fields, wallM: slabTopOf(mapSlabStaged(config, layout)) };
    },
  };
}
