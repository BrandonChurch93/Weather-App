// THE SMALL FIRST BODY (the lead's order of Dec 6, 2026, 11:40 AM MT, item 4; kit/FAULTS.md 128 and 132): the land as an
// outline with low relief, from one small file, there while the country's own files are read and the ground's reading is
// made (some seconds of sums, ./baked.ts). The file holds what that reading gives, at a smaller size: the top as the mesh
// carries it (soft, without the ridges' crests and the grooves), and the distances to the coast and to a lake's shore.
// It is made from the country's files and the settings by scripts/land/first.mjs, and tests/land-first.test.ts holds the
// two together: a change of the reading with no new file fails there.
import { decodePng, type Picture } from '../../data/fields';
import { samplersOf, type LandFirstSheet, type LandSamplers, type LandSheet } from './baked';
import { FIRST, LAND_FILES } from './settings';

/** How the first file's bytes are laid: the top's height in the first two (the high byte first), the coast's distance, the lake's. */
const TOP_HIGH = 0, TOP_LOW = 1, COAST = 2, LAKE = 3;

/** The sheet's lines for a first file made of a reading with these settings (land.json, `first`). */
export function firstSheetOf(sheet: LandSheet, box: [number, number, number, number]): LandFirstSheet {
  const per = FIRST.per;
  return {
    file: FIRST.file, per, box, width: Math.ceil(sheet.country.width / per), height: Math.ceil(sheet.country.height / per),
    top: { offsetMetres: FIRST.topOffsetM, stepMetres: FIRST.topStepM },
    coast: { channel: COAST, middle: sheet.lines.coast.middle, perTexel: sheet.lines.coast.perTexel },
    lake: { channel: LAKE, middle: sheet.lines.lake.middle, perTexel: sheet.lines.lake.perTexel },
  };
}

/** The first file's picture from the ground's whole reading: each of its texels the mean of the `per` by `per` it stands for. Four bytes a texel. */
export function firstPicture(read: LandSamplers, of: LandFirstSheet): Uint8Array {
  const { per, width, height } = of, W = read.width, H = read.height;
  const out = new Uint8Array(width * height * 4);
  const mean = (field: Float32Array, x: number, y: number): number => {
    let sum = 0, count = 0;
    for (let b = 0; b < per; b++) for (let a = 0; a < per; a++) { const u = x * per + a, v = y * per + b; if (u < W && v < H) { sum += field[v * W + u]!; count += 1; } }
    return sum / count;
  };
  const byte = (value: number): number => Math.min(255, Math.max(0, Math.round(value)));
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    const top = Math.min(65535, Math.max(0, Math.round((mean(read.at.meshTops, x, y) - of.top.offsetMetres) / of.top.stepMetres)));
    out[i + TOP_HIGH] = top >> 8; out[i + TOP_LOW] = top & 255;
    out[i + COAST] = byte(of.coast.middle + mean(read.at.coasts, x, y) * of.coast.perTexel);
    out[i + LAKE] = byte(of.lake.middle + mean(read.at.lakes, x, y) * of.lake.perTexel);
  }
  return out;
}

/**
 * The samplers of the first body from its file's picture: the same reading as the country's (./baked.ts, `landSamplers`),
 * at the file's size and with one height for the mesh and for the picture on the top (the soft one). No state line is near
 * anywhere, so the first body carries no groove and no line: those come with the country's own body.
 */
export function firstSamplers(picture: Picture, of: LandFirstSheet): LandSamplers {
  if (picture.width !== of.width || picture.height !== of.height || picture.channels !== 4) throw new Error('the land\'s first file is not the picture its sheet names');
  const count = of.width * of.height, data = picture.data;
  const tops = new Float32Array(count), coasts = new Float32Array(count), lakes = new Float32Array(count), states = new Float32Array(count).fill(FIRST.noLineTexels);
  for (let i = 0; i < count; i++) {
    tops[i] = of.top.offsetMetres + of.top.stepMetres * (data[i * 4 + TOP_HIGH]! * 256 + data[i * 4 + TOP_LOW]!);
    coasts[i] = (data[i * 4 + of.coast.channel]! - of.coast.middle) / of.coast.perTexel;
    lakes[i] = (data[i * 4 + of.lake.channel]! - of.lake.middle) / of.lake.perTexel;
  }
  return samplersOf(of.width, of.height, { heights: tops, tops, meshTops: tops, coasts, states, lakes }, of.per);
}

/** Reads the first body's file where the sheet names one; null where it names none. */
export async function loadFirst(read: (path: string) => Promise<Uint8Array>, sheet: LandSheet): Promise<LandSamplers | null> {
  if (!sheet.first) return null;
  return firstSamplers(await decodePng(await read(LAND_FILES.folder + sheet.first.file)), sheet.first);
}
