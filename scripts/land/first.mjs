// Makes the small first body's file (src/world/land/first.ts) from the baked land and the land's settings:
//   node scripts/land/first.mjs            writes public/land/first.png and the `first` lines of public/land/land.json
//   node scripts/land/first.mjs --check    writes nothing; exits 1 where the file is not what the code reads now
// Run it after scripts/land/bake.py and after any change of the ground's reading (src/world/land/settings.ts,
// LAND_READING and FIRST). It runs the app's own reading through vite, so there is one reading, not two.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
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
/** An 8-bit RGBA PNG, every row with the "up" filter (the land is smooth from row to row). */
function png(width, height, rgba) {
  const stride = width * 4, raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 2;
    for (let x = 0; x < stride; x++) raw[y * (stride + 1) + 1 + x] = (rgba[y * stride + x] - (y > 0 ? rgba[(y - 1) * stride + x] : 0)) & 255;
  }
  const head = Buffer.alloc(13); head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const server = await createServer({ root: ROOT, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const land = await server.ssrLoadModule('/src/world/land/index.ts');
  const first = await server.ssrLoadModule('/src/world/land/first.ts');
  const read = async (path) => new Uint8Array(readFileSync(join(ROOT, 'public', path)));
  // The land as the bake left it: the sheet is read without the lines this script writes.
  const bare = async (path) => { const bytes = await read(path); if (!path.endsWith('land.json')) return bytes; const sheet = JSON.parse(new TextDecoder().decode(bytes)); delete sheet.first; return new TextEncoder().encode(JSON.stringify(sheet)); };
  const baked = await land.loadLand(bare);
  const written = JSON.parse(readFileSync(join(LAND, 'land.json'), 'utf8')).first ?? null;
  const of = first.firstSheetOf(baked.sheet, land.landBox(baked));
  const picture = first.firstPicture(land.landSamplers(baked), of);
  const sheetPath = join(LAND, 'land.json'), filePath = join(LAND, of.file);
  if (check) {
    const now = existsSync(filePath) && written ? (await (await server.ssrLoadModule('/src/data/fields.ts')).decodePng(new Uint8Array(readFileSync(filePath)))).data : null;
    const same = now !== null && JSON.stringify({ ...written, note: undefined }) === JSON.stringify({ note: undefined, ...of }) && now.length === picture.length && now.every((b, i) => b === picture[i]);
    console.log(same ? `first: ${of.file} is what the code reads now` : `first: ${of.file} is NOT what the code reads now; run node scripts/land/first.mjs`);
    process.exitCode = same ? 0 : 1;
  } else {
    const bytes = png(of.width, of.height, picture);
    writeFileSync(filePath, bytes);
    const sheet = JSON.parse(readFileSync(sheetPath, 'utf8'));
    sheet.first = { note: 'the small first body, from this land and src/world/land/settings.ts by scripts/land/first.mjs: the top\'s height in bytes 0 and 1 (the high byte first), the coast\'s and a lake shore\'s distance in 2 and 3', ...of };
    // The sheet as scripts/land/towns.mjs writes it (one space a level), the towns' numbers on one line: a bake after the towns' leaves them so.
    writeFileSync(sheetPath, JSON.stringify(sheet, (key, value) => (key === 'places' && Array.isArray(value) ? `@@${JSON.stringify(value)}@@` : value), 1).replace(/"@@(\[.*?\])@@"/g, '$1') + '\n');
    console.log(`first: ${of.file} ${of.width} x ${of.height}, ${bytes.length} bytes`);
  }
} finally {
  await server.close();
}
