// Reads a PNG's pixels with nothing but Node: 8 bits a channel, colour or colour with alpha, not interlaced (what the
// approved pictures and the stills of this repo are). No browser, so a tool's counting can be proven on a picture in a
// test that takes no lock.
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const HEAD = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** The picture of a PNG file: `{ width, height, data }`, data as a canvas gives it (RGBA, a byte each, row by row). */
export function readPng(file) {
  const bytes = readFileSync(file);
  if (!bytes.subarray(0, 8).equals(HEAD)) throw new Error(`${file}: not a PNG`);
  let head = null;
  const parts = [];
  for (let at = 8; at < bytes.length;) {
    const length = bytes.readUInt32BE(at);
    const type = bytes.toString('ascii', at + 4, at + 8);
    if (type === 'IHDR') head = bytes.subarray(at + 8, at + 8 + length);
    if (type === 'IDAT') parts.push(bytes.subarray(at + 8, at + 8 + length));
    at += length + 12;
  }
  if (!head) throw new Error(`${file}: no IHDR`);
  const width = head.readUInt32BE(0); const height = head.readUInt32BE(4);
  const depth = head[8]; const colour = head[9]; const interlace = head[12];
  if (depth !== 8 || (colour !== 2 && colour !== 6) || interlace !== 0) throw new Error(`${file}: only 8 bits, colour type 2 or 6, not interlaced is read (this is ${depth} bits, type ${colour}, interlace ${interlace})`);
  const channels = colour === 2 ? 3 : 4;
  const stride = width * channels;
  const raw = inflateSync(Buffer.concat(parts));
  if (raw.length !== (stride + 1) * height) throw new Error(`${file}: ${raw.length} bytes of rows, ${(stride + 1) * height} expected`);
  const data = new Uint8ClampedArray(width * height * 4);
  let before = new Uint8Array(stride);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const row = new Uint8Array(raw.buffer, raw.byteOffset + y * (stride + 1) + 1, stride).slice();
    for (let i = 0; i < stride; i += 1) {
      const left = i >= channels ? row[i - channels] : 0;
      const up = before[i];
      const corner = i >= channels ? before[i - channels] : 0;
      if (filter === 1) row[i] += left;
      else if (filter === 2) row[i] += up;
      else if (filter === 3) row[i] += (left + up) >> 1;
      else if (filter === 4) {
        const p = left + up - corner; const a = Math.abs(p - left); const b = Math.abs(p - up); const c = Math.abs(p - corner);
        row[i] += a <= b && a <= c ? left : b <= c ? up : corner;
      } else if (filter !== 0) throw new Error(`${file}: row ${y} has filter ${filter}`);
    }
    for (let x = 0; x < width; x += 1) {
      const to = (y * width + x) * 4; const from = x * channels;
      data[to] = row[from]; data[to + 1] = row[from + 1]; data[to + 2] = row[from + 2]; data[to + 3] = channels === 4 ? row[from + 3] : 255;
    }
    before = row;
  }
  return { width, height, data };
}

/** The picture made `times` smaller each way (a whole number): each pixel the mean of its `times` by `times` of the picture's own. */
export function shrink({ width, height, data }, times) {
  if (!Number.isInteger(times) || times < 1 || width % times || height % times) throw new Error(`a picture of ${width} by ${height} is not made ${times} times smaller by whole pixels`);
  if (times === 1) return { width, height, data };
  const w = width / times; const h = height / times;
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const sum = [0, 0, 0, 0];
    for (let dy = 0; dy < times; dy += 1) for (let dx = 0; dx < times; dx += 1) {
      const i = ((y * times + dy) * width + x * times + dx) * 4;
      sum[0] += data[i]; sum[1] += data[i + 1]; sum[2] += data[i + 2]; sum[3] += data[i + 3];
    }
    const to = (y * w + x) * 4;
    for (let c = 0; c < 4; c += 1) out[to + c] = Math.round(sum[c] / (times * times));
  }
  return { width: w, height: h, data: out };
}
