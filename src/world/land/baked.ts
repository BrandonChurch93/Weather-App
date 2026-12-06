// The baked land as the app reads it (public/land/, made by scripts/land/; kit/spec/DATA.md 7.4). Nothing here knows the
// projection's numbers: the pictures lie on the rectangle of the map's field pictures, and `land.json` says what a byte means.
import { decodePng, type Picture } from '../../data/fields';
import { LAND_FILES } from './settings';

export interface LandSheet {
  country: { width: number; height: number; relief: string; lines: string };
  height: { offsetMetres: number; stepMetres: number };
  lines: {
    coast: { channel: number; middle: number; perTexel: number };
    state: { channel: number; perTexel: number };
    lake: { channel: number; middle: number; perTexel: number };
  };
  fine: { texelsPerCell: number; width: number; height: number; across: number; down: number; sliceWidth: number; sliceHeight: number; slices: { file: string; column: number; row: number }[] };
}

export interface LandBaked { sheet: LandSheet; relief: Picture; lines: Picture }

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
  if (!isObject(raw) || !isObject(raw.country) || !isObject(raw.height) || !isObject(raw.lines) || !isObject(raw.fine)) throw new Error('land.json: not the land\'s sheet');
  const { country, height, lines, fine } = raw;
  if (!isObject(lines.coast) || !isObject(lines.state) || !isObject(lines.lake)) throw new Error('land.json: no lines');
  const slices = Array.isArray(fine.slices) ? fine.slices : [];
  return {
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
export async function loadLand(read: (path: string) => Promise<Uint8Array>): Promise<LandBaked> {
  const sheet = parseLandSheet(JSON.parse(new TextDecoder().decode(await read(LAND_FILES.sheet))));
  const [relief, lines] = await Promise.all([read(LAND_FILES.folder + sheet.country.relief).then(decodePng), read(LAND_FILES.folder + sheet.country.lines).then(decodePng)]);
  if (relief.width !== sheet.country.width || relief.height !== sheet.country.height || relief.channels !== 2) throw new Error('the land\'s relief is not the picture its sheet names');
  if (lines.width !== sheet.country.width || lines.height !== sheet.country.height || lines.channels !== 3) throw new Error('the land\'s lines are not the picture its sheet names');
  return { sheet, relief, lines };
}

/** A picture's values, softened: each the mean of those about it under a bell `texels` wide (its standard deviation); 0 leaves them. */
export function softened(values: Float32Array, width: number, height: number, texels: number): Float32Array {
  if (!(texels > 0)) return values;
  const reach = Math.ceil(texels * 3);
  const bell = new Float32Array(reach * 2 + 1);
  let whole = 0;
  for (let k = -reach; k <= reach; k++) { bell[k + reach] = Math.exp((-k * k) / (2 * texels * texels)); whole += bell[k + reach]!; }
  for (let k = 0; k < bell.length; k++) bell[k] = bell[k]! / whole;
  const across = new Float32Array(values.length), out = new Float32Array(values.length);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    let sum = 0;
    for (let k = -reach; k <= reach; k++) sum += values[y * width + Math.min(width - 1, Math.max(0, x + k))]! * bell[k + reach]!;
    across[y * width + x] = sum;
  }
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    let sum = 0;
    for (let k = -reach; k <= reach; k++) sum += across[Math.min(height - 1, Math.max(0, y + k)) * width + x]! * bell[k + reach]!;
    out[y * width + x] = sum;
  }
  return out;
}

/**
 * Reads the baked land's samplers: each takes a point of the country's picture in texels (u east, v south, a texel's middle at
 * its half) and blends the four texels about it. `soften` (texels, each 0 or left out for none) softens the heights and the
 * outline before they are read: the mesh's own, so the body is cast glass and not the ground's every fold.
 */
export function landSamplers(baked: LandBaked, soften: { reliefTexels?: number; coastTexels?: number } = {}) {
  const { width, height } = baked.sheet.country;
  const relief = baked.relief.data, lines = baked.lines.data;
  const { offsetMetres, stepMetres } = baked.sheet.height;
  const { coast, state, lake } = baked.sheet.lines;
  const count = width * height;
  const field = (of: (index: number) => number): Float32Array => { const out = new Float32Array(count); for (let i = 0; i < count; i++) out[i] = of(i); return out; };
  const heights = softened(field((i) => offsetMetres + stepMetres * (relief[i * 2]! * 256 + relief[i * 2 + 1]!)), width, height, soften.reliefTexels ?? 0);
  const coasts = softened(field((i) => (lines[i * 3 + coast.channel]! - coast.middle) / coast.perTexel), width, height, soften.coastTexels ?? 0);
  const states = field((i) => lines[i * 3 + state.channel]! / state.perTexel);
  const lakes = field((i) => (lines[i * 3 + lake.channel]! - lake.middle) / lake.perTexel);
  const blend = (u: number, v: number, of: Float32Array): number => {
    const x = Math.min(width - 1, Math.max(0, u - 0.5)), y = Math.min(height - 1, Math.max(0, v - 0.5));
    const x0 = Math.min(width - 2, Math.floor(x)), y0 = Math.min(height - 2, Math.floor(y));
    const fx = x - x0, fy = y - y0, i = y0 * width + x0;
    return (of[i]! * (1 - fx) + of[i + 1]! * fx) * (1 - fy) + (of[i + width]! * (1 - fx) + of[i + width + 1]! * fx) * fy;
  };
  return {
    /** The land's height over the sea, metres. */
    heightM: (u: number, v: number) => blend(u, v, heights),
    /** Texels to the outline of the lower 48: more than 0 inside the land. */
    coast: (u: number, v: number) => blend(u, v, coasts),
    /** Texels to the nearest state line. */
    state: (u: number, v: number) => blend(u, v, states),
    /** Texels to the nearest lake shore: more than 0 inside a lake. */
    lake: (u: number, v: number) => blend(u, v, lakes),
  };
}
