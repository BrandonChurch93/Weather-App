// LAB (the layers' cell; never committed): a field's own light for the land's light picture (./night.ts, `field`).
import { gridPosition, valueAt, type FieldGrid, type FieldLayer, type Picture } from '../../data/fields';
import { FIELD, NIGHT } from './settings';

// LAB (way A): the scene light that the look's curve shows as the ramp's colour, each 2.5 F from -10 F to 110 F; what a level lit place of the top
// makes of a unit of the field's light, and the light it shows beside it (both MEASURED on the page at the turn's own numbers).
const SEEN_LIGHT: readonly (readonly number[])[] = ([[[1.8101, 2.6109, 6.2067], [1.2879, 1.1658, 3.6686], [0.909, 0.6149, 2.5223], [0.6568, 0.3409, 1.8647], [0.4838, 0.1874, 1.4389], [0.3922, 0.1422, 1.1984], [0.3196, 0.1064, 1.01], [0.2614, 0.078, 0.8592], [0.2142, 0.0555, 0.7365], [0.1758, 0.0376, 0.6353], [0.1442, 0.0234, 0.5508], [0.1201, 0.0214, 0.4926], [0.0997, 0.0192, 0.4414], [0.0823, 0.0169, 0.3962], [0.0676, 0.0147, 0.3562], [0.0551, 0.0125, 0.3206], [0.0447, 0.0103, 0.2889], [0.0442, 0.0173, 0.2542], [0.0436, 0.024, 0.2235], [0.0429, 0.0303, 0.1962], [0.0422, 0.0364, 0.1719], [0.0413, 0.0423, 0.1502], [0.0405, 0.0481, 0.1308], [0.0411, 0.0515, 0.1485], [0.0416, 0.0551, 0.1683], [0.0421, 0.0588, 0.1905], [0.0425, 0.0626, 0.2154], [0.0427, 0.0665, 0.2434], [0.0427, 0.0705, 0.275], [0.0407, 0.0878, 0.3006], [0.0378, 0.1083, 0.3288], [0.0242, 0.1063, 0.3329], [0.014, 0.1044, 0.3376], [0.0067, 0.1025, 0.3429], [0.0072, 0.1245, 0.3513], [0.0078, 0.15, 0.36], [0.0086, 0.1796, 0.3688], [0.2065, 0.4931, 0.4579], [2.0812, 1.5235, 0.3528], [2.4591, 1.3292, 0.1905], [2.8735, 1.143, 0.0567], [2.497, 0.768, 0.0543], [2.1979, 0.5255, 0.0423], [1.9575, 0.3601, 0.0278], [1.6293, 0.2387, 0.0366], [1.3811, 0.1547, 0.0376], [1.1881, 0.0954, 0.0347], [1.0448, 0.0474, 0.0196], [0.9304, 0.0141, 0.0074]], [[1.8101, 2.6109, 6.2067], [1.2879, 1.1658, 3.6686], [0.909, 0.6149, 2.5223], [0.6568, 0.3409, 1.8647], [0.4838, 0.1874, 1.4389], [0.3922, 0.1422, 1.1984], [0.3196, 0.1064, 1.01], [0.2614, 0.078, 0.8592], [0.2142, 0.0555, 0.7365], [0.1758, 0.0376, 0.6353], [0.1442, 0.0234, 0.5508], [0.1201, 0.0214, 0.4926], [0.0997, 0.0192, 0.4414], [0.0823, 0.0169, 0.3962], [0.0676, 0.0147, 0.3562], [0.0551, 0.0125, 0.3206], [0.0447, 0.0103, 0.2889], [0.0442, 0.0173, 0.2542], [0.0436, 0.024, 0.2235], [0.0429, 0.0303, 0.1962], [0.0422, 0.0364, 0.1719], [0.0413, 0.0423, 0.1502], [0.0405, 0.0481, 0.1308], [0.0411, 0.0515, 0.1485], [0.0416, 0.0551, 0.1683], [0.0421, 0.0588, 0.1905], [0.0425, 0.0626, 0.2154], [0.0427, 0.0665, 0.2434], [0.0427, 0.0705, 0.275], [0.0407, 0.0878, 0.3006], [0.0378, 0.1083, 0.3288], [0.0338, 0.1397, 0.3539], [0.0276, 0.1782, 0.3813], [0.0184, 0.2255, 0.411], [0.0327, 0.2562, 0.3458], [0.0503, 0.2882, 0.2888], [0.072, 0.3218, 0.2383], [0.2023, 0.4413, 0.262], [0.4951, 0.6103, 0.2749], [0.9608, 0.864, 0.2303], [2.0604, 1.2382, 0.0966], [2.0105, 1.0048, 0.1131], [1.9546, 0.8199, 0.1226], [1.8967, 0.6708, 0.1272], [1.5601, 0.4703, 0.1243], [1.3063, 0.3329, 0.1139], [1.1093, 0.2358, 0.1007], [0.8541, 0.1786, 0.1061], [0.6684, 0.1342, 0.1055]], [[1.8101, 2.6109, 6.2067], [1.2879, 1.1658, 3.6686], [0.909, 0.6149, 2.5223], [0.6568, 0.3409, 1.8647], [0.4838, 0.1874, 1.4389], [0.3922, 0.1422, 1.1984], [0.3196, 0.1064, 1.01], [0.2614, 0.078, 0.8592], [0.2142, 0.0555, 0.7365], [0.1758, 0.0376, 0.6353], [0.1442, 0.0234, 0.5508], [0.1201, 0.0214, 0.4926], [0.0997, 0.0192, 0.4414], [0.0823, 0.0169, 0.3962], [0.0676, 0.0147, 0.3562], [0.0551, 0.0125, 0.3206], [0.0447, 0.0103, 0.2889], [0.0442, 0.0173, 0.2542], [0.0436, 0.024, 0.2235], [0.0429, 0.0303, 0.1962], [0.0422, 0.0364, 0.1719], [0.0413, 0.0423, 0.1502], [0.0405, 0.0481, 0.1308], [0.0411, 0.0515, 0.1485], [0.0416, 0.0551, 0.1683], [0.0421, 0.0588, 0.1905], [0.0425, 0.0626, 0.2154], [0.0427, 0.0665, 0.2434], [0.0427, 0.0705, 0.275], [0.0407, 0.0878, 0.3006], [0.0378, 0.1083, 0.3288], [0.0309, 0.1318, 0.3594], [0.0226, 0.1594, 0.3933], [0.0124, 0.192, 0.431], [0.0173, 0.2375, 0.4398], [0.0234, 0.2925, 0.4483], [0.031, 0.3593, 0.4561], [0.222, 0.5847, 0.4437], [0.895, 0.974, 0.3657], [0.9987, 0.8617, 0.2517], [1.098, 0.7607, 0.1633], [1.0847, 0.5453, 0.1114], [1.0604, 0.3915, 0.0714], [1.0328, 0.2784, 0.0405], [0.9887, 0.1971, 0.0375], [0.9486, 0.1347, 0.0331], [0.9129, 0.0863, 0.0281], [0.9202, 0.0466, 0.0174], [0.9304, 0.0141, 0.0074]], [[1.8101, 2.6109, 6.2067], [1.2879, 1.1658, 3.6686], [0.909, 0.6149, 2.5223], [0.6568, 0.3409, 1.8647], [0.4838, 0.1874, 1.4389], [0.3922, 0.1422, 1.1984], [0.3196, 0.1064, 1.01], [0.2614, 0.078, 0.8592], [0.2142, 0.0555, 0.7365], [0.1758, 0.0376, 0.6353], [0.1442, 0.0234, 0.5508], [0.1201, 0.0214, 0.4926], [0.0997, 0.0192, 0.4414], [0.0823, 0.0169, 0.3962], [0.0676, 0.0147, 0.3562], [0.0551, 0.0125, 0.3206], [0.0447, 0.0103, 0.2889], [0.0442, 0.0173, 0.2542], [0.0436, 0.024, 0.2235], [0.0429, 0.0303, 0.1962], [0.0422, 0.0364, 0.1719], [0.0413, 0.0423, 0.1502], [0.0405, 0.0481, 0.1308], [0.0411, 0.0515, 0.1485], [0.0416, 0.0551, 0.1683], [0.0421, 0.0588, 0.1905], [0.0425, 0.0626, 0.2154], [0.0427, 0.0665, 0.2434], [0.0427, 0.0705, 0.275], [0.0407, 0.0878, 0.3006], [0.0378, 0.1083, 0.3288], [0.0309, 0.1318, 0.3594], [0.0226, 0.1594, 0.3933], [0.0124, 0.192, 0.431], [0.0173, 0.2375, 0.4398], [0.0234, 0.2925, 0.4483], [0.031, 0.3593, 0.4561], [0.3185, 0.7115, 0.4979], [2.0812, 1.5235, 0.3528], [2.4591, 1.3292, 0.1905], [2.8735, 1.143, 0.0567], [2.497, 0.768, 0.0543], [2.1979, 0.5255, 0.0423], [1.9575, 0.3601, 0.0278], [1.6293, 0.2387, 0.0366], [1.3811, 0.1547, 0.0376], [1.1881, 0.0954, 0.0347], [1.0448, 0.0474, 0.0196], [0.9304, 0.0141, 0.0074]]] as const)[(0 as number >> 25) & 3]!; // LAB (C5): the teal deeper; way C's; C3's creams under the hold; C3's
const SEEN_HOLD = 0.9; // LAB (the hold): the most a stop's light may be on its largest channel, under the glow's threshold
const SEEN_FROM_F = -10, SEEN_STEP_F = 2.5, SEEN_YIELD = [0.287, 0.134, 0.105], SEEN_BESIDE = [0.0027, 0.004, 0.013];

/** The land's heights as baked: two bytes a texel, metres = `offsetMetres` + `stepMetres` x (256 x first + second); 0 m beyond the land. */
export interface FieldRelief { data: Uint8Array; width: number; height: number; offsetMetres: number; stepMetres: number }

/** A box mean over `reach` texels each way, weighted: `sum` and `weight` in place, `passes` times (a soft bell). */
function soften(sum: Float32Array, weight: Float32Array, width: number, height: number, reach: number, passes: number): void {
  const line = new Float32Array(Math.max(width, height) + 1);
  const one = (values: Float32Array, start: number, step: number, count: number): void => {
    line[0] = 0;
    for (let i = 0; i < count; i++) line[i + 1] = line[i]! + values[start + i * step]!;
    for (let i = 0; i < count; i++) { const a = Math.max(0, i - reach), b = Math.min(count, i + reach + 1); values[start + i * step] = (line[b]! - line[a]!) / (2 * reach + 1); }
  };
  for (let pass = 0; pass < passes; pass++) for (const values of [sum, weight]) {
    for (let v = 0; v < height; v++) one(values, v * width, 1, width);
    for (let u = 0; u < width; u++) one(values, u, width, height);
  }
}

/** LAB: the ground the field speaks for at each texel, metres: the field's own blend laid through its anchors' heights. */
function fieldGround(grid: FieldGrid, layer: FieldLayer, width: number, height: number, relief: FieldRelief, set: typeof FIELD.temp.ground): Float32Array {
  const km = grid.cellMetres / 1000, wide = layer.columns * layer.stride, tall = layer.rows * layer.stride, first = layer.centreOfFirstCell - layer.stride / 2;
  const anchors = set.anchors.map(([latitude, longitude, metres, reachKm]) => {
    const at = gridPosition(grid, latitude, longitude);
    let own = metres;
    if (own < 0) {
      const u = Math.min(relief.width - 1, Math.max(0, Math.floor(((at.x - first) / wide) * relief.width))), v = Math.min(relief.height - 1, Math.max(0, Math.floor((1 - (at.y - first) / tall) * relief.height)));
      const i = (v * relief.width + u) * 2, steps = relief.data[i]! * 256 + relief.data[i + 1]!;
      own = steps === 0 ? 0 : relief.offsetMetres + relief.stepMetres * steps;
    }
    return { x: at.x * km, y: at.y * km, metres: own, reachKm };
  });
  const out = new Float32Array(width * height);
  for (let v = 0; v < height; v++) for (let u = 0; u < width; u++) {
    const x = (first + ((u + 0.5) / width) * wide) * km, y = (first + (1 - (v + 0.5) / height) * tall) * km;
    let sum = 0, weight = 0, own = Number.NaN;
    for (const anchor of anchors) {
      const d = Math.max(0, Math.hypot(x - anchor.x, y - anchor.y) - set.flatKm);
      if (d === 0) { own = anchor.metres; break; }
      const t = anchor.reachKm > 0 ? d / anchor.reachKm : 0, w = (anchor.reachKm > 0 ? (t >= 1 ? 0 : (1 - t * t) ** 2) : 1) / (d * d);
      sum += anchor.metres * w; weight += w;
    }
    out[v * width + u] = Number.isNaN(own) ? sum / weight : own;
  }
  return out;
}

/**
 * The Temperature layer's light for each texel of a picture `width` by `height` laid over the field's own rectangle (the
 * land's pictures cover the `temp` layer's rectangle), row by row from the north-west: three numbers a texel, red, green
 * and blue in the measure of `NIGHT.day`. A texel takes the mean of the field's cells under it, less the lapse for its
 * height over the broad ground about it (`relief`; none: no lapse), and less of that light where its ground falls toward
 * the south-east (`FIELD.temp.shade`: the ranges' own shade); one with no cell keeps the day's.
 */
export function fieldLight(picture: Picture, layer: FieldLayer, width: number, height: number, relief: FieldRelief | null = null, grid: FieldGrid | null = null, set: typeof FIELD.temp = FIELD.temp): Float32Array {
  const out = new Float32Array(width * height * 3), day = NIGHT.day, count = width * height;
  const columns = Math.min(layer.columns, picture.width), rows = Math.min(layer.rows, picture.height);
  const degrees = new Float32Array(count).fill(Number.NaN);
  for (let v = 0; v < height; v++) for (let u = 0; u < width; u++) {
    const x0 = Math.floor((u * columns) / width), x1 = Math.max(x0 + 1, Math.floor(((u + 1) * columns) / width));
    const y0 = Math.floor((v * rows) / height), y1 = Math.max(y0 + 1, Math.floor(((v + 1) * rows) / height));
    let sum = 0, cells = 0;
    for (let y = y0; y < y1 && y < rows; y++) for (let x = x0; x < x1 && x < columns; x++) {
      const byte = picture.data[(y * picture.width + x) * picture.channels]!;
      if (byte !== layer.noData) { sum += layer.offset + layer.step * byte; cells += 1; }
    }
    if (cells > 0) degrees[v * width + u] = sum / cells;
  }
  const lapse: number = set.lapseFKm, shade = new Float32Array(count).fill(1), deep: number = set.shade.deep;
  if (relief && lapse !== 0) {
    const high = new Float32Array(count), land = new Float32Array(count);
    for (let v = 0; v < height; v++) for (let u = 0; u < width; u++) {
      const x0 = Math.floor((u * relief.width) / width), x1 = Math.max(x0 + 1, Math.floor(((u + 1) * relief.width) / width));
      const y0 = Math.floor((v * relief.height) / height), y1 = Math.max(y0 + 1, Math.floor(((v + 1) * relief.height) / height));
      let sum = 0, cells = 0;
      for (let y = y0; y < y1 && y < relief.height; y++) for (let x = x0; x < x1 && x < relief.width; x++) {
        const at = (y * relief.width + x) * 2, metres = relief.offsetMetres + relief.stepMetres * (relief.data[at]! * 256 + relief.data[at + 1]!);
        if (metres !== 0) { sum += metres; cells += 1; }
      }
      high[v * width + u] = cells > 0 ? sum / cells : 0; land[v * width + u] = cells > 0 ? 1 : 0;
    }
    let ground: Float32Array;
    if (grid) ground = fieldGround(grid, layer, width, height, relief, set.ground);
    else { const broad = high.slice(), weight = land.slice(); soften(broad, weight, width, height, Math.max(1, Math.round(set.broad * width)), 3); ground = broad.map((sum, i) => (weight[i]! > 0 ? sum / weight[i]! : high[i]!)); }
    for (let i = 0; i < count; i++) if (land[i]! > 0) degrees[i] = degrees[i]! - (lapse * (high[i]! - ground[i]!)) / 1000;
    // The ranges' own shade: a place whose ground falls toward the south-east stands away from a light from the north-west.
    if (deep > 0) for (let v = 0; v < height; v++) for (let u = 0; u < width; u++) {
      const i = v * width + u, a = Math.max(0, v - 1) * width + Math.max(0, u - 1), b = Math.min(height - 1, v + 1) * width + Math.min(width - 1, u + 1);
      if (land[i]! > 0) shade[i] = 1 - deep * Math.min(1, Math.max(0, ((land[a]! > 0 ? high[a]! : high[i]!) - (land[b]! > 0 ? high[b]! : high[i]!)) / set.shade.overM));
    }
  }
  for (let i = 0; i < count; i++) {
    const at = i * 3;
    if (Number.isNaN(degrees[i]!)) { out[at] = day[0]; out[at + 1] = day[1]; out[at + 2] = day[2]; continue; }
    const place = Math.min(SEEN_LIGHT.length - 1, Math.max(0, (degrees[i]! - SEEN_FROM_F) / SEEN_STEP_F)), k = Math.min(SEEN_LIGHT.length - 2, Math.floor(place)), t = place - k;
    const low: readonly number[] = SEEN_LIGHT[k]!, top: readonly number[] = SEEN_LIGHT[k + 1]!;
    const most = Math.max(low[0]! + (top[0]! - low[0]!) * t, low[1]! + (top[1]! - low[1]!) * t, low[2]! + (top[2]! - low[2]!) * t), held = most > SEEN_HOLD ? SEEN_HOLD / most : 1;
    for (let c = 0; c < 3; c++) {
      const field = (Math.max(0, (low[c]! + (top[c]! - low[c]!) * t) * held - SEEN_BESIDE[c]!) / SEEN_YIELD[c]!) * shade[i]!;
      out[at + c] = day[c]! + (field - day[c]!) * set.share;
    }
  }
  const lab = 0 as number; // the plain state
  if (lab & 384) for (let j = 0; j < count; j++) for (let c = 0; c < 3; c++) out[j * 3 + c] = lab & 256 ? 0 : 3;
  return out;
}

/**
 * THE RAIN'S RATE ON THE LAND (settings, `FIELD.rain`): one number a texel of the land's light picture, mm an hour, 0 where
 * the data's picture tells none. `picture` holds the rate in its first byte a cell (`layer.offset` + `layer.step` x byte;
 * `layer.noData`: no word), north row first, over the land's rectangle as the Temperature's picture is.
 */
export function rainRates(picture: Picture, layer: FieldLayer, width: number, height: number): Float32Array {
  const out = new Float32Array(width * height);
  const columns = Math.min(layer.columns, picture.width), rows = Math.min(layer.rows, picture.height);
  for (let v = 0; v < height; v++) for (let u = 0; u < width; u++) {
    const x0 = Math.floor((u * columns) / width), x1 = Math.max(x0 + 1, Math.floor(((u + 1) * columns) / width));
    const y0 = Math.floor((v * rows) / height), y1 = Math.max(y0 + 1, Math.floor(((v + 1) * rows) / height));
    let sum = 0, cells = 0;
    for (let y = y0; y < y1 && y < rows; y++) for (let x = x0; x < x1 && x < columns; x++) {
      const byte = picture.data[(y * picture.width + x) * picture.channels]!;
      if (byte !== layer.noData) { sum += layer.offset + layer.step * byte; cells += 1; }
    }
    if (cells > 0) out[v * width + u] = Math.max(0, sum / cells);
  }
  return out;
}

/** THE RAIN'S LIGHT ON THE LAND (settings, `FIELD.rain`): three numbers a texel, the light the rain of the hour adds there; none under `least`. */
export function rainLight(rates: Float32Array, set: typeof FIELD.rain = FIELD.rain): Float32Array {
  const out = new Float32Array(rates.length * 3);
  for (let at = 0; at < rates.length; at++) {
    const rate = rates[at]!;
    if (!(rate >= set.least)) continue;
    const much = 1 - Math.exp(-rate / set.fullAtMmHr), heavy = Math.min(1, rate / set.heavyAtMmHr);
    for (let c = 0; c < 3; c++) out[at * 3 + c] = much * (set.light[c]! + (set.heavy[c]! - set.light[c]!) * heavy);
  }
  return out;
}

/** How far a cloud's fall is there at a texel (u, v) of the rates' picture, 0 to 1: by the most rain within `nearTexels` of it (settings, THE FALL UNDER A CLOUD BY THE HOUR). */
export function rainNear(rates: Float32Array, width: number, height: number, u: number, v: number, set: typeof FIELD.rain = FIELD.rain): number {
  let most = 0;
  const u0 = Math.max(0, Math.floor(u - set.nearTexels)), u1 = Math.min(width - 1, Math.ceil(u + set.nearTexels)), v0 = Math.max(0, Math.floor(v - set.nearTexels)), v1 = Math.min(height - 1, Math.ceil(v + set.nearTexels));
  for (let y = v0; y <= v1; y++) for (let x = u0; x <= u1; x++) most = Math.max(most, rates[y * width + x]!);
  return Math.min(1, most / set.wetAtMmHr);
}

/**
 * LAB (kit/FAULTS.md row 579): whether the hour's picture rains over a place itself, 1 or 0: the rate at the place's own
 * cell by the data's own blend of the four cells about it (src/data/fields.ts, `valueAt`: the number the place's chip
 * and the stage's rain are told from), rain from the one line (`least`). No reach about the place.
 */
export function rainOver(rain: { picture: Picture; layer: FieldLayer }, grid: FieldGrid, latitude: number, longitude: number, set: typeof FIELD.rain = FIELD.rain): number {
  const rate = valueAt({ grid, layers: { rain: rain.layer } }, 'rain', rain.picture, latitude, longitude);
  return rate !== null && rate >= set.least ? 1 : 0;
}

/** LAB (row 579): the fall's share by the cloud's own size, a share of its full box: none at the stage's least cloud (`least`), whole at the whole one. */
export function fallBySize(size: number, least: number): number {
  return least >= 1 ? 1 : Math.min(1, Math.max(0, (size - least) / (1 - least)));
}
