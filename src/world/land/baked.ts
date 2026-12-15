// The baked land as the app reads it (public/land/, made by scripts/land/; kit/spec/DATA.md 7.4). Nothing here knows the
// projection's numbers: the pictures lie on the rectangle of the map's field pictures, and `land.json` says what a byte means.
import { decodePng, type Picture } from '../../data/fields';
import { crestLinesSteps, withoutShortSteps } from './crests';
import { LAND_FILES, LAND_READ, LAND_READING, WARM } from './settings';

export interface LandSheet {
  country: { width: number; height: number; relief: string; lines: string };
  height: { offsetMetres: number; stepMetres: number };
  lines: {
    coast: { channel: number; middle: number; perTexel: number };
    state: { channel: number; perTexel: number };
    lake: { channel: number; middle: number; perTexel: number };
  };
  fine: { texelsPerCell: number; width: number; height: number; across: number; down: number; sliceWidth: number; sliceHeight: number; slices: { file: string; column: number; row: number }[] };
  /** The small first body's file (./first.ts; made by scripts/land/first.mjs after the bake), where the land has one. */
  first?: LandFirstSheet;
  /** The ground's reading as files (THE READING BAKED below; made by scripts/land/read.mjs after the bake), where the land has them. */
  read?: LandReadSheet;
  /** The towns whose lights the night side shows (scripts/land/towns.mjs; ./towns.ts): latitude, longitude (degrees) and the people of the place in thousands, three numbers a town, the largest first. */
  towns?: readonly number[];
}

/**
 * What the reading's files hold: the top, the top as the mesh carries it and the softened coast, each the country's own size,
 * a value in two bytes (the high byte first) on the steps the reading itself ends on (`LAND_READ`). `reading`: the reading's
 * numbers the files were made by, as text: files made by other numbers are not read.
 */
export interface LandReadSheet {
  tops: string; mesh: string; coasts: string;
  top: { offsetMetres: number; stepMetres: number };
  coast: { offsetTexels: number; stepTexels: number };
  reading: string;
}

/** What the first body's file holds: one picture `per` texels of the country's to a texel, the top's height in two bytes and the distances to the coast and to a lake's shore in one each. */
export interface LandFirstSheet {
  file: string; width: number; height: number; per: number;
  /** The land's box on the country's picture, texels (./mesh.ts, `landBox`): the first body stands about the same middle as the country's own. */
  box: [number, number, number, number];
  top: { offsetMetres: number; stepMetres: number };
  coast: { channel: number; middle: number; perTexel: number };
  lake: { channel: number; middle: number; perTexel: number };
}

export interface LandBaked { sheet: LandSheet; relief: Picture; lines: Picture; /** The reading's files, where the sheet names them and they are this reading's (THE READING BAKED). */ read?: { tops: Picture; mesh: Picture; coasts: Picture } }

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
function need(value: unknown, what: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`land.json: no ${what}`);
  return value;
}
function text(value: unknown, what: string): string {
  if (typeof value !== 'string' || value === '') throw new Error(`land.json: no ${what}`);
  return value;
}

/** Reads `land.json`; throws where a part the land is drawn by is missing. */
export function parseLandSheet(raw: unknown): LandSheet {
  if (!isObject(raw) || !isObject(raw.country) || !isObject(raw.height) || !isObject(raw.lines) || !isObject(raw.fine)) throw new Error('land.json');
  const { country, height, lines, fine } = raw;
  if (!isObject(lines.coast) || !isObject(lines.state) || !isObject(lines.lake)) throw new Error('land.json: no lines');
  const slices = Array.isArray(fine.slices) ? fine.slices : [];
  const first = raw.first, read = raw.read;
  const places = isObject(raw.towns) && Array.isArray(raw.towns.places) ? raw.towns.places : null;
  const towns = places && places.length % 3 === 0 && places.every((one) => typeof one === 'number' && Number.isFinite(one)) ? (places as number[]).map((one, i) => (i % 3 === 2 ? one : one / 100)) : null;
  const line = (of: unknown, what: string) => { if (!isObject(of)) throw new Error(`land.json: no ${what}`); return { channel: need(of.channel, `${what} channel`), middle: need(of.middle, `${what} middle`), perTexel: need(of.perTexel, `${what} scale`) }; };
  return {
    ...(isObject(first) && isObject(first.top) ? { first: {
      file: text(first.file, 'first file'), width: need(first.width, 'first width'), height: need(first.height, 'first height'), per: need(first.per, 'first scale'),
      box: [0, 1, 2, 3].map((k) => need(Array.isArray(first.box) ? first.box[k] : undefined, 'first box')) as [number, number, number, number],
      top: { offsetMetres: need(first.top.offsetMetres, 'first top offset'), stepMetres: need(first.top.stepMetres, 'first top step') },
      coast: line(first.coast, 'first coast'), lake: line(first.lake, 'first lake'),
    } } : {}),
    ...(towns ? { towns } : {}),
    ...(isObject(read) && isObject(read.top) && isObject(read.coast) ? { read: {
      tops: text(read.tops, 'read tops'), mesh: text(read.mesh, 'read mesh'), coasts: text(read.coasts, 'read coasts'),
      top: { offsetMetres: need(read.top.offsetMetres, 'read top offset'), stepMetres: need(read.top.stepMetres, 'read top step') },
      coast: { offsetTexels: need(read.coast.offsetTexels, 'read coast offset'), stepTexels: need(read.coast.stepTexels, 'read coast step') },
      reading: text(read.reading, 'read reading'),
    } } : {}),
    country: { width: need(country.width, 'width'), height: need(country.height, 'height'), relief: text(country.relief, 'relief'), lines: text(country.lines, 'lines') },
    height: { offsetMetres: need(height.offsetMetres, 'height offset'), stepMetres: need(height.stepMetres, 'height step') },
    lines: {
      coast: { channel: need(lines.coast.channel, 'coast channel'), middle: need(lines.coast.middle, 'coast middle'), perTexel: need(lines.coast.perTexel, 'coast scale') },
      state: { channel: need(lines.state.channel, 'state channel'), perTexel: need(lines.state.perTexel, 'state scale') },
      lake: { channel: need(lines.lake.channel, 'lake channel'), middle: need(lines.lake.middle, 'lake middle'), perTexel: need(lines.lake.perTexel, 'lake scale') },
    },
    fine: {
      texelsPerCell: need(fine.texelsPerCell, 'fine scale'), width: need(fine.width, 'fine width'), height: need(fine.height, 'fine height'),
      across: need(fine.across, 'slices across'), down: need(fine.down, 'slices down'), sliceWidth: need(fine.sliceWidth, 'slice width'), sliceHeight: need(fine.sliceHeight, 'slice height'),
      slices: slices.filter(isObject).map((slice) => ({ file: text(slice.file, 'slice file'), column: need(slice.column, 'slice column'), row: need(slice.row, 'slice row') })),
    },
  };
}

/**
 * Reads the country's land: the sheet and its two pictures, three files, through the reader it is handed (the app's own
 * address; nothing is fetched from anywhere else, DATA 7.4, D25). The caller decides when: the Map's opening, never the first load.
 */
export async function loadLand(read: (path: string) => Promise<Uint8Array>, sheetRead: Promise<LandSheet> = loadLandSheet(read)): Promise<LandBaked> {
  const sheet = await sheetRead;
  const [relief, lines] = await Promise.all([read(LAND_FILES.folder + sheet.country.relief).then(decodePng), read(LAND_FILES.folder + sheet.country.lines).then(decodePng)]);
  if (relief.width !== sheet.country.width || relief.height !== sheet.country.height || relief.channels !== 2) throw new Error('land relief');
  if (lines.width !== sheet.country.width || lines.height !== sheet.country.height || lines.channels !== 3) throw new Error('land lines');
  return { sheet, relief, lines };
}

/**
 * The land with the reading's files (THE READING BAKED below): the three more files are read where the sheet names them for
 * the reading the settings hold now. The app makes no reading of its own (the lead's ruling of Dec 7, 2026, 5:13 AM MT:
 * the files are baked for the settings' numbers, scripts/land/read.mjs, and tests/land-read.test.ts fails a stale bake):
 * files that do not come, are not the pictures named, or were made by other numbers fail the land as its two pictures
 * do. `loadLand` itself asks for the land's three files and no more, as it did.
 */
export async function loadLandWhole(read: (path: string) => Promise<Uint8Array>, sheetRead: Promise<LandSheet> = loadLandSheet(read)): Promise<LandBaked> {
  const named = (await sheetRead).read;
  const ours = named && named.reading === readingText(LAND_READING) ? named : null;
  const [land, files] = await Promise.all([
    loadLand(read, sheetRead),
    ours ? Promise.all([ours.tops, ours.mesh, ours.coasts].map((file) => read(LAND_FILES.folder + file).then(decodePng))).catch(() => null) : null,
  ]);
  const { width, height } = land.sheet.country;
  if (files && files.every((picture) => picture.width === width && picture.height === height && picture.channels === 2)) return { ...land, read: { tops: files[0]!, mesh: files[1]!, coasts: files[2]! } };
  throw new Error('the land has no reading in files');
}
/** The sheet alone: one read, which the country's pictures and the first body's file both follow. */
export async function loadLandSheet(read: (path: string) => Promise<Uint8Array>): Promise<LandSheet> {
  return parseLandSheet(JSON.parse(new TextDecoder().decode(await read(LAND_FILES.sheet))));
}

/**
 * WORK IN SLICES (kit/05-ARCHITECTURE.md, Load order: the map's relief is made after the first frame, in slices between
 * frames). The reading of the ground below is some seconds of sums: each of its passes is written as steps, and gives way
 * after about `WARM.sliceSums` sums of a texel. Walked to its end at once (`whole`) or a step a frame, the sums and their
 * order are the same, so the land is the same to the byte.
 */
export type Steps<T> = Generator<void, T, void>;
/** Walks steps to their end at once. */
export function whole<T>(steps: Steps<T>): T { for (;;) { const step = steps.next(); if (step.done) return step.value; } }

/** A value for each texel, `count` of them, in slices. */
function* fieldSteps(count: number, of: (index: number) => number): Steps<Float32Array> {
  const out = new Float32Array(count), slice = WARM.plainTexels;
  for (let i = 0; i < count; i++) { out[i] = of(i); if ((i + 1) % slice === 0) yield; }
  return out;
}

/** A visit to each texel, `count` of them, in slices. */
function* eachSteps(count: number, visit: (index: number) => void): Steps<void> {
  for (let i = 0; i < count; i++) { visit(i); if ((i + 1) % WARM.plainTexels === 0) yield; }
}

/** A picture's values, softened: each the mean of those about it under a bell `texels` wide (its standard deviation); 0 leaves them. */
export function* softenedSteps(values: Float32Array, width: number, height: number, texels: number): Steps<Float32Array> {
  if (!(texels > 0)) return values;
  const reach = Math.ceil(texels * 3);
  const bell = new Float32Array(reach * 2 + 1);
  let all = 0;
  for (let k = -reach; k <= reach; k++) { bell[k + reach] = Math.exp((-k * k) / (2 * texels * texels)); all += bell[k + reach]!; }
  for (let k = 0; k < bell.length; k++) bell[k] = bell[k]! / all;
  const rows = Math.max(1, Math.floor(WARM.sliceSums / (width * bell.length)));
  const across = new Float32Array(values.length), out = new Float32Array(values.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let k = -reach; k <= reach; k++) sum += values[y * width + Math.min(width - 1, Math.max(0, x + k))]! * bell[k + reach]!;
      across[y * width + x] = sum;
    }
    if ((y + 1) % rows === 0) yield;
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let k = -reach; k <= reach; k++) sum += across[Math.min(height - 1, Math.max(0, y + k)) * width + x]! * bell[k + reach]!;
      out[y * width + x] = sum;
    }
    if ((y + 1) % rows === 0) yield;
  }
  return out;
}
export function softened(values: Float32Array, width: number, height: number, texels: number): Float32Array { return whole(softenedSteps(values, width, height, texels)); }

/** A picture's values softened under a broad bell: made at a quarter of the size (the mean of each 4 x 4), softened there, read back between. */
function* softenedBroadSteps(values: Float32Array, width: number, height: number, texels: number): Steps<Float32Array> {
  const Q = 4, w = Math.ceil(width / Q), h = Math.ceil(height / Q);
  const rows = Math.max(1, Math.floor(WARM.plainTexels / width));
  const small = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0, count = 0;
      for (let b = 0; b < Q; b++) for (let a = 0; a < Q; a++) { const u = x * Q + a, v = y * Q + b; if (u < width && v < height) { sum += values[v * width + u]!; count += 1; } }
      small[y * w + x] = sum / count;
    }
    if ((y + 1) % rows === 0) yield;
  }
  const soft = yield* softenedSteps(small, w, h, texels / Q);
  const out = new Float32Array(values.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const fx = Math.min(w - 1, Math.max(0, (x + 0.5) / Q - 0.5)), fy = Math.min(h - 1, Math.max(0, (y + 0.5) / Q - 0.5));
      const x0 = Math.min(w - 2, Math.floor(fx)), y0 = Math.min(h - 2, Math.floor(fy)), tx = fx - x0, ty = fy - y0, i = y0 * w + x0;
      out[y * width + x] = (soft[i]! * (1 - tx) + soft[i + 1]! * tx) * (1 - ty) + (soft[i + w]! * (1 - tx) + soft[i + w + 1]! * tx) * ty;
    }
    if ((y + 1) % rows === 0) yield;
  }
  return out;
}

/** How the ground is read into the slab's top (the settings' `RELIEF_KIND` and `SOFTEN`); the baked files keep the ground as it is. */
export interface LandReading {
  /** The outline is softened under a bell this wide, texels. */
  coastTexels: number;
  /** The broad base: the ground under a bell this wide, texels, kept by `baseShare`. */
  baseTexels: number; baseShare: number;
  /** The ridges: the ground less itself under a bell `ridgeOverTexels` wide, above `floorM` metres (with a knee `kneeM` wide), kept by `ridgeShare`, softened under `ridgeTexels`. */
  ridgeOverTexels: number; ridgeShare: number; floorM: number; kneeM: number; ridgeTexels: number;
  /** The mesh carries the top softened under a bell this wide, texels; the picture on the top carries the rest. */
  meshTexels: number;
  /**
   * Another kind of relief, in place of the ridges (a trial by look): the ground under a bell `narrowTexels` wide less itself
   * under a far wider bell `wideTexels`, so the ranges between those two widths carry it; above `floorM` with a knee `kneeM`,
   * kept by `share`.
   * `crest`: the crests' own lines. They are found on the ground under a bell `findTexels` wide less the same far wider bell,
   * where that stands over `floorM`, by its bend (from `least` to `full` metres a texel a texel); every piece shorter than
   * `shorterTexels`, or nowhere as strong as `strong` (0 to 1), is left out; each is drawn as a lip `lipM` metres of ground high under a bell `lipTexels` wide, on a flank
   * `flankM` high under a bell `flankTexels` wide.
   * `near`, where given: a crest is judged against the ground near it. How far the ground stands from its own wide mean, taken
   * under a bell `texels` wide, over `wholeM` metres gives the share of `floorM`, `least` and `full` that holds there, never
   * under `leastShare`: a low country's long ridges are found as a high country's are.
   * `noneM`, where given: where that standing is under this many metres the ground is a plain and holds no crest's line at all
   * (SEEN Dec 12, 2026 beside approved Desktop 09: the plains about Chicago carried short raised squiggles, each a lip found
   * in near flat ground, where the picture's plain is smooth).
   */
  /**
   * A third kind, in place of both (a lab by look, toward approved 09's ground): the ground's own folds. The ground less
   * itself under a bell `overTexels` wide, over AND under, pressed toward `fullM` metres, kept by `share`, softened under
   * `softTexels`; none where the country about it (that standing's size under a bell `nearTexels` wide) is under
   * `plainM[0]` metres, whole from `plainM[1]`: a plain is smooth. `fine`, where given: a second, fainter scale laid on the
   * first, the ground less itself under its own narrower bell, pressed toward its own `fullM`, kept by its own `share`.
   */
  ground?: { overTexels: number; share: number; fullM: number; /** A knee, metres (lab; none: no knee): a fold this far over or under the wide mean is kept by half, a smaller one by less, so the ground between two ranges lies smooth. */ kneeM?: number; softTexels: number; nearTexels: number; plainM: readonly [number, number]; fine?: { overTexels: number; share: number; fullM: number }; /** Hill country (lab): where the standing is between `M` and `noneM` the folds are kept by `share` though it is under the plain's line, so a low range (the Appalachians) stands. */ hill?: { M: readonly [number, number]; share: number; noneM: readonly [number, number] }; /** A limit on a fold's steepness (lab): where a face rises more than `M` metres a texel (none at its first, whole at its second) the folds give way to themselves under a bell `texels` wide, `passes` times over; the weight is softened under `weightTexels`. */ steep?: { M: readonly [number, number]; texels: number; passes: number; weightTexels: number } };
  band?: {
    narrowTexels: number; wideTexels: number; share: number; floorM: number; kneeM: number;
    crest?: { findTexels: number; floorM: number; least: number; full: number; shorterTexels: number; strong?: number; lipM: number; lipTexels: number; flankM: number; flankTexels: number; near?: { texels: number; wholeM: number; leastShare: number; noneM?: number } };
  };
}

/**
 * Reads the baked land's samplers: each takes a point of the country's picture in texels (u east, v south, a texel's middle at
 * its half) and blends the four texels about it. The top is not the ground's every fold: a broad base pressed toward flat and
 * the ridges that stand over it (`reading`), so basins are flat and ridges narrow.
 */
export function landSamplers(baked: LandBaked, reading: LandReading = LAND_READING): LandSamplers { return whole(landSamplersSteps(baked, reading)); }
/** What `landSamplers` gives. */
export type LandSamplers = ReturnType<typeof samplersOf>;

/** The same reading as steps (see WORK IN SLICES above). */
export function* landSamplersSteps(baked: LandBaked, reading: LandReading = LAND_READING): Steps<LandSamplers> {
  const { width, height } = baked.sheet.country;
  const relief = baked.relief.data, lines = baked.lines.data;
  const { offsetMetres, stepMetres } = baked.sheet.height;
  const { coast, state, lake } = baked.sheet.lines;
  const count = width * height;
  const field = (of: (index: number) => number): Steps<Float32Array> => fieldSteps(count, of);
  const heights = yield* field((i) => offsetMetres + stepMetres * (relief[i * 2]! * 256 + relief[i * 2 + 1]!));
  const base = yield* softenedBroadSteps(heights, width, height, reading.baseTexels);
  let rises: Float32Array;
  const band = reading.band;
  if (band) {
    const near = yield* softenedSteps(heights, width, height, band.narrowTexels), far = yield* softenedBroadSteps(heights, width, height, band.wideTexels);
    const stands = yield* field((i) => near[i]! - far[i]!);
    rises = yield* field((i) => { const over = stands[i]! - band.floorM; return over > 0 ? (band.share * over * over) / (over + band.kneeM) : 0; });
    if (band.crest) {
      const c = band.crest;
      const fine = yield* softenedSteps(heights, width, height, c.findTexels);
      const over = yield* field((i) => fine[i]! - far[i]!);
      const near = c.near;
      const spread = near ? yield* softenedBroadSteps(yield* field((i) => Math.abs(over[i]!)), width, height, near.texels) : undefined;
      const share = near && spread ? yield* field((i) => Math.min(1, Math.max(near.leastShare, spread[i]! / near.wholeM))) : undefined;
      const plainRows = Math.max(1, Math.floor(WARM.plainTexels / width));
      const found = yield* crestLinesSteps(over, width, height, c.least, c.full, share, plainRows);
      const none = near?.noneM ?? 0;
      yield* eachSteps(count, (i) => { if (!(over[i]! > c.floorM * (share ? share[i]! : 1)) || (spread && spread[i]! < none)) found[i] = 0; });
      const kept = c.shorterTexels > 0 || (c.strong ?? 0) > 0 ? yield* withoutShortSteps(found, width, height, c.shorterTexels, c.strong ?? 0, plainRows) : found;
      // A line a texel wide keeps its own height under a bell.
      const under = function* (texels: number, metres: number): Steps<Float32Array> { const soft = yield* softenedSteps(kept, width, height, texels), all = metres * Math.max(1, texels * Math.sqrt(2 * Math.PI)); return yield* field((i) => soft[i]! * all); };
      const lips = yield* under(c.lipTexels, c.lipM), flanks = yield* under(c.flankTexels, c.flankM);
      const risen = rises;
      yield* eachSteps(count, (i) => { risen[i] = risen[i]! + lips[i]! + flanks[i]!; });
    }
  } else if (reading.ground) {
    // THE GROUND'S OWN FOLDS (lab): what the ground stands over and under its own wide mean, both ways, so a valley is a
    // valley and a range has two sides; pressed toward `fullM`, and by the country about it: none on a plain.
    const g = reading.ground;
    const ramp = (from: number, to: number, value: number): number => { const r = Math.min(1, Math.max(0, (value - from) / (to - from))); return r * r * (3 - 2 * r); };
    const under = yield* softenedBroadSteps(heights, width, height, g.overTexels);
    const over = yield* field((i) => heights[i]! - under[i]!);
    const rough = yield* softenedBroadSteps(yield* field((i) => Math.abs(over[i]!)), width, height, g.nearTexels);
    let fineOver: Float32Array | null = null;
    if (g.fine) { const fineUnder = yield* softenedBroadSteps(heights, width, height, g.fine.overTexels); fineOver = yield* field((i) => heights[i]! - fineUnder[i]!); }
    const folds = yield* softenedSteps(yield* field((i) => {
      const t = Math.min(1, Math.max(0, (rough[i]! - g.plainM[0]) / (g.plainM[1] - g.plainM[0]))), plain = t * t * (3 - 2 * t);
      const there = g.hill ? Math.max(plain, g.hill.share * ramp(g.hill.M[0], g.hill.M[1], rough[i]!) * (1 - ramp(g.hill.noneM[0], g.hill.noneM[1], rough[i]!))) : plain;
      const fine = fineOver ? (g.fine!.share * fineOver[i]!) / (1 + Math.abs(fineOver[i]!) / g.fine!.fullM) : 0;
      const o = over[i]!, a = Math.abs(o), kept = g.kneeM ? (o * a) / (a + g.kneeM) : o; // a small fold gives way (the knee): a basin lies smooth between its ranges
      return there * ((g.share * kept) / (1 + a / g.fullM) + fine);
    }), width, height, g.softTexels);
    // THE STEEP FACES (lab, D1308 road A): a face steeper than the limit is spread wider, so at night no top or face stands as a dark mark.
    let limited = folds;
    if (g.steep) {
      const st = g.steep;
      for (let pass = 0; pass < st.passes; pass++) {
        const from = limited, softer = yield* softenedSteps(from, width, height, st.texels);
        const weight = yield* softenedSteps(yield* field((i) => {
          const x = i % width, y = (i - x) / width;
          const dx = (from[y * width + Math.min(x + 1, width - 1)]! - from[y * width + Math.max(x - 1, 0)]!) / 2, dy = (from[Math.min(y + 1, height - 1) * width + x]! - from[Math.max(y - 1, 0) * width + x]!) / 2;
          return ramp(st.M[0], st.M[1], Math.sqrt(dx * dx + dy * dy));
        }), width, height, st.weightTexels);
        limited = yield* field((i) => from[i]! + (softer[i]! - from[i]!) * weight[i]!);
      }
    }
    rises = yield* field((i) => Math.max(limited[i]!, -reading.baseShare * base[i]!)); // never under the sea's level
  } else {
    const under = yield* softenedBroadSteps(heights, width, height, reading.ridgeOverTexels);
    const ridge = (i: number): number => { const over = heights[i]! - under[i]! - reading.floorM; return over > 0 ? (over * over) / (over + reading.kneeM) : 0; };
    const ridges = yield* softenedSteps(yield* field(ridge), width, height, reading.ridgeTexels);
    rises = yield* field((i) => reading.ridgeShare * ridges[i]!);
  }
  const soft = yield* field((i) => reading.baseShare * base[i]! + rises[i]!);
  // The reading ends on steps (THE READING BAKED): the three fields that are sums are laid on the steps their files keep.
  const tops = yield* field((i) => stepped(soft[i]!, LAND_READ.topOffsetM, LAND_READ.topStepM));
  const softMesh = yield* softenedSteps(soft, width, height, reading.meshTexels);
  const meshTops = yield* field((i) => stepped(softMesh[i]!, LAND_READ.topOffsetM, LAND_READ.topStepM));
  const softCoasts = yield* softenedSteps(yield* field((i) => (lines[i * 3 + coast.channel]! - coast.middle) / coast.perTexel), width, height, reading.coastTexels);
  const coasts = yield* field((i) => stepped(softCoasts[i]!, LAND_READ.coastOffsetTexels, LAND_READ.coastStepTexels));
  const states = yield* field((i) => lines[i * 3 + state.channel]! / state.perTexel);
  const lakes = yield* field((i) => (lines[i * 3 + lake.channel]! - lake.middle) / lake.perTexel);
  return samplersOf(width, height, { heights, tops, meshTops, coasts, states, lakes });
}

/**
 * THE READING BAKED (the lead's ruling of Dec 6, 2026, 2:20 PM MT, item 3). The reading above is some seconds of sums on a
 * phone, and the same sums every time. Its three fields that are sums (the top, the top as the mesh carries it, the softened
 * coast) are kept as files beside the land's two pictures: scripts/land/read.mjs runs the reading above, this code and no
 * other, and writes what it gives. So that a file holds the reading to the byte, the reading itself ends on steps: each of
 * the three is laid on the steps of `LAND_READ` (a sixteenth of a metre of ground; a 1,024th of a texel), which two bytes
 * a texel hold whole. The three fields that are no sums (the ground, the state lines, the lakes) are read from the land's
 * two pictures as before. With the files in, what is left of the reading is six plain passes.
 */
const stepped = (value: number, offset: number, step: number): number => offset + step * Math.min(65535, Math.max(0, Math.round((value - offset) / step)));
/** A stepped field's number at a texel, 0 to 65,535: what its file keeps in two bytes. */
export const readStep = (value: number, offset: number, step: number): number => Math.round((value - offset) / step);
/** The reading's numbers as the files' sheet keeps them: files made by other numbers are not this reading's. */
export function readingText(reading: LandReading): string { return JSON.stringify({ reading, steps: LAND_READ }); }

/** The same samplers as `landSamplersSteps` gives, from the reading's files (`baked.read`), in slices. */
export function* landReadSteps(baked: LandBaked): Steps<LandSamplers> {
  const files = baked.read, named = baked.sheet.read;
  if (!files || !named) throw new Error('the land has no reading in files');
  const { width, height } = baked.sheet.country;
  const relief = baked.relief.data, lines = baked.lines.data;
  const { offsetMetres, stepMetres } = baked.sheet.height;
  const { state, lake } = baked.sheet.lines;
  const count = width * height;
  const field = (of: (index: number) => number): Steps<Float32Array> => fieldSteps(count, of);
  const two = (picture: Picture, offset: number, step: number): Steps<Float32Array> => { const data = picture.data; return field((i) => offset + step * (data[i * 2]! * 256 + data[i * 2 + 1]!)); };
  const heights = yield* field((i) => offsetMetres + stepMetres * (relief[i * 2]! * 256 + relief[i * 2 + 1]!));
  const tops = yield* two(files.tops, named.top.offsetMetres, named.top.stepMetres);
  const meshTops = yield* two(files.mesh, named.top.offsetMetres, named.top.stepMetres);
  const coasts = yield* two(files.coasts, named.coast.offsetTexels, named.coast.stepTexels);
  const states = yield* field((i) => lines[i * 3 + state.channel]! / state.perTexel);
  const lakes = yield* field((i) => (lines[i * 3 + lake.channel]! - lake.middle) / lake.perTexel);
  return samplersOf(width, height, { heights, tops, meshTops, coasts, states, lakes });
}

/**
 * The samplers over the read fields. `per`: how many texels of the country's picture one texel of the fields stands for (1,
 * the country's own; more for the small first body, ./first.ts). A point is always given in the country's texels.
 */
export function samplersOf(width: number, height: number, of: { heights: Float32Array; tops: Float32Array; meshTops: Float32Array; coasts: Float32Array; states: Float32Array; lakes: Float32Array }, per = 1) {
  const { heights, tops, meshTops, coasts, states, lakes } = of;
  const blend = (u: number, v: number, of: Float32Array): number => {
    const x = Math.min(width - 1, Math.max(0, u / per - 0.5)), y = Math.min(height - 1, Math.max(0, v / per - 0.5));
    const x0 = Math.min(width - 2, Math.floor(x)), y0 = Math.min(height - 2, Math.floor(y));
    const fx = x - x0, fy = y - y0, i = y0 * width + x0;
    return (of[i]! * (1 - fx) + of[i + 1]! * fx) * (1 - fy) + (of[i + width]! * (1 - fx) + of[i + width + 1]! * fx) * fy;
  };
  return {
    /** The ground's own height over the sea, metres, as baked. */
    groundM: (u: number, v: number) => blend(u, v, heights),
    /** The top's height as read (the base and the ridges), in the ground's metres before it is raised. */
    topM: (u: number, v: number) => blend(u, v, tops),
    /** The same as the mesh carries it. */
    meshM: (u: number, v: number) => blend(u, v, meshTops),
    /** Texels to the outline of the lower 48: more than 0 inside the land. */
    coast: (u: number, v: number) => blend(u, v, coasts),
    /** Texels to the nearest state line. */
    state: (u: number, v: number) => blend(u, v, states),
    /** Texels to the nearest lake shore: more than 0 inside a lake. */
    lake: (u: number, v: number) => blend(u, v, lakes),
    /** The same four at each texel's middle, row by row from the north-west. */
    at: { tops, meshTops, coasts, states, lakes },
    /** The fields' own size, texels, and how many of the country's texels one of theirs stands for. */
    width, height, per,
  };
}
