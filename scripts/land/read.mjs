// Bakes the ground's reading into files (src/world/land/baked.ts, THE READING BAKED):
//   node scripts/land/read.mjs            writes public/land/read/*.png and the `read` lines of public/land/land.json
//   node scripts/land/read.mjs --check    writes nothing; exits 1 where the files are not what the code reads now
// Run it after scripts/land/bake.py and after any change of the ground's reading (src/world/land/settings.ts, LAND_READING
// and LAND_READ), before scripts/land/first.mjs. It runs the app's own reading through vite and writes what that gives, so
// there is one reading, not two: the app reads these files in place of making the same sums again.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { deflateSync, crc32 as zlibCrc } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const LAND = join(ROOT, 'public', 'land');
const check = process.argv.includes('--check');

const table = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (bytes) => { if (typeof zlibCrc === 'function') return zlibCrc(bytes) >>> 0; let c = 0xffffffff; for (const b of bytes) c = table[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (name, data) => {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0); out.write(name, 4, 'latin1'); Buffer.from(data).copy(out, 8);
  out.writeUInt32BE(crc(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
};
/** An 8-bit PNG of two bytes a texel (grey and alpha: the high byte and the low), each row by the filter that leaves it least. */
function png(width, height, bytes) {
  const stride = width * 2, raw = Buffer.alloc((stride + 1) * height), tries = [0, 1, 2, 3, 4].map(() => Buffer.alloc(stride));
  const paeth = (a, b, c) => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };
  for (let y = 0; y < height; y++) {
    const sums = [0, 0, 0, 0, 0];
    for (let x = 0; x < stride; x++) {
      const now = bytes[y * stride + x], left = x >= 2 ? bytes[y * stride + x - 2] : 0, up = y > 0 ? bytes[(y - 1) * stride + x] : 0, corner = y > 0 && x >= 2 ? bytes[(y - 1) * stride + x - 2] : 0;
      const each = [now, now - left, now - up, now - ((left + up) >> 1), now - paeth(left, up, corner)];
      for (let f = 0; f < 5; f++) { const b = each[f] & 255; tries[f][x] = b; sums[f] += b < 128 ? b : 256 - b; }
    }
    let best = 0;
    for (let f = 1; f < 5; f++) if (sums[f] < sums[best]) best = f;
    raw[y * (stride + 1)] = best; tries[best].copy(raw, y * (stride + 1) + 1);
  }
  const head = Buffer.alloc(13); head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 4;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const server = await createServer({ root: ROOT, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const land = await server.ssrLoadModule('/src/world/land/index.ts');
  const settings = await server.ssrLoadModule('/src/world/land/settings.ts');
  const { decodePng } = await server.ssrLoadModule('/src/data/fields.ts');
  const set = settings.LAND_READ;
  const read = async (path) => new Uint8Array(readFileSync(join(ROOT, 'public', path)));
  // The land as the bake left it: the sheet is read without the lines this script writes, so the reading is made, not read.
  const bare = async (path) => { const bytes = await read(path); if (!path.endsWith('land.json')) return bytes; const sheet = JSON.parse(new TextDecoder().decode(bytes)); delete sheet.read; return new TextEncoder().encode(JSON.stringify(sheet)); };
  const baked = await land.loadLand(bare);
  const { width, height } = baked.sheet.country;
  const made = land.landSamplers(baked).at;
  const two = (values, offset, step) => {
    const out = new Uint8Array(values.length * 2);
    for (let i = 0; i < values.length; i++) {
      const n = land.readStep(values[i], offset, step);
      if (!(n >= 0 && n <= 65535) || Math.fround(offset + step * n) !== values[i]) throw new Error(`read: a value off the file's steps (${values[i]})`);
      out[i * 2] = n >> 8; out[i * 2 + 1] = n & 255;
    }
    return out;
  };
  const of = {
    tops: set.folder + set.tops, mesh: set.folder + set.mesh, coasts: set.folder + set.coasts,
    top: { offsetMetres: set.topOffsetM, stepMetres: set.topStepM }, coast: { offsetTexels: set.coastOffsetTexels, stepTexels: set.coastStepTexels },
    reading: land.readingText(settings.LAND_READING),
  };
  const pictures = [[of.tops, two(made.tops, set.topOffsetM, set.topStepM)], [of.mesh, two(made.meshTops, set.topOffsetM, set.topStepM)], [of.coasts, two(made.coasts, set.coastOffsetTexels, set.coastStepTexels)]];
  const sheetPath = join(LAND, 'land.json');
  if (check) {
    const written = JSON.parse(readFileSync(sheetPath, 'utf8')).read ?? null;
    let same = written !== null && JSON.stringify({ ...written, note: undefined }) === JSON.stringify({ note: undefined, ...of });
    for (const [file, bytes] of pictures) {
      if (!same) break;
      const now = existsSync(join(LAND, file)) ? (await decodePng(new Uint8Array(readFileSync(join(LAND, file))))) : null;
      same = now !== null && now.width === width && now.height === height && now.channels === 2 && now.data.length === bytes.length && now.data.every((b, i) => b === bytes[i]);
    }
    console.log(same ? 'read: the reading\'s files are what the code reads now' : 'read: the reading\'s files are NOT what the code reads now; run node scripts/land/read.mjs');
    process.exitCode = same ? 0 : 1;
  } else {
    mkdirSync(join(LAND, set.folder), { recursive: true });
    let all = 0;
    for (const [file, bytes] of pictures) { const out = png(width, height, bytes); writeFileSync(join(LAND, file), out); all += out.length; console.log(`read: ${file} ${width} x ${height}, ${out.length} bytes`); }
    const sheet = JSON.parse(readFileSync(sheetPath, 'utf8'));
    sheet.read = { note: 'the ground\'s reading, from this land and src/world/land/settings.ts by scripts/land/read.mjs: the top, the top as the mesh carries it and the softened coast, each a value in two bytes a texel (the high byte first) on the steps named here', ...of };
    // The sheet as scripts/land/towns.mjs writes it (one space a level), the towns' numbers on one line: a bake after the towns' leaves them so.
    writeFileSync(sheetPath, JSON.stringify(sheet, (key, value) => (key === 'places' && Array.isArray(value) ? `@@${JSON.stringify(value)}@@` : value), 1).replace(/"@@(\[.*?\])@@"/g, '$1') + '\n');
    console.log(`read: ${all} bytes in three files`);
  }
} finally {
  await server.close();
}
