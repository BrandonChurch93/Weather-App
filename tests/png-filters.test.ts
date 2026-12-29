// The PNG reader's rows (src/data/fields.ts, `decodePng`): each of PNG's five filters undone as the format says, at 1, 3
// and 4 bytes a cell, on the first row and the rows after it; and a shipped sheet read as the plain loop before read it.
import { readFileSync } from 'node:fs';
import { deflateSync, inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../src/data/fields';

const COLOUR_TYPE: Record<number, number> = { 1: 0, 3: 2, 4: 6 };

/** PNG's predictor (the format's own words: left, up, the mean of the two, Paeth's pick), one byte at a time. */
function predicted(filter: number, left: number, up: number, corner: number): number {
  if (filter === 1) return left;
  if (filter === 2) return up;
  if (filter === 3) return (left + up) >> 1;
  if (filter === 4) {
    const p = left + up - corner;
    const dl = Math.abs(p - left), du = Math.abs(p - up), dc = Math.abs(p - corner);
    return dl <= du && dl <= dc ? left : du <= dc ? up : corner;
  }
  return 0;
}

function chunk(type: string, body: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + body.length);
  new DataView(out.buffer).setUint32(0, body.length);
  for (let i = 0; i < 4; i += 1) out[4 + i] = type.charCodeAt(i);
  out.set(body, 8);
  return out; // The reader does not check the sum at the end.
}

/** A PNG of `data` with the row's filter named by `filterOf(row)`. */
function pngOf(width: number, height: number, channels: number, data: Uint8Array, filterOf: (row: number) => number): Uint8Array {
  const line = width * channels;
  const raw = new Uint8Array((line + 1) * height);
  for (let row = 0; row < height; row += 1) {
    const filter = filterOf(row);
    raw[row * (line + 1)] = filter;
    for (let i = 0; i < line; i += 1) {
      const left = i >= channels ? data[row * line + i - channels]! : 0;
      const up = row > 0 ? data[(row - 1) * line + i]! : 0;
      const corner = row > 0 && i >= channels ? data[(row - 1) * line + i - channels]! : 0;
      raw[row * (line + 1) + 1 + i] = (data[row * line + i]! - predicted(filter, left, up, corner)) & 255;
    }
  }
  const head = new Uint8Array(13);
  const view = new DataView(head.buffer);
  view.setUint32(0, width); view.setUint32(4, height);
  head[8] = 8; head[9] = COLOUR_TYPE[channels]!;
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', new Uint8Array(deflateSync(raw))), chunk('IEND', new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) { out.set(part, at); at += part.length; }
  return out;
}

/** The same numbers every run. */
function seeded(count: number, seed: number): Uint8Array {
  const out = new Uint8Array(count);
  let state = seed >>> 0;
  for (let i = 0; i < count; i += 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    // Runs of near values and jumps, so each predictor is right at some bytes and wrong at others.
    out[i] = i > 0 && state % 5 !== 0 ? (out[i - 1]! + ((state >>> 8) % 7) - 3) & 255 : state >>> 24;
  }
  return out;
}

describe('the rows of a PNG', () => {
  for (const channels of [1, 3, 4]) {
    for (const filter of [0, 1, 2, 3, 4]) {
      it(`filter ${filter} at ${channels} bytes a cell reads back the cells written`, async () => {
        const width = 37, height = 9;
        const data = seeded(width * height * channels, 11 + filter * 7 + channels);
        const picture = await decodePng(pngOf(width, height, channels, data, () => filter));
        expect([picture.width, picture.height, picture.channels]).toEqual([width, height, channels]);
        expect(Buffer.from(picture.data).equals(Buffer.from(data))).toBe(true);
      });
    }
    it(`a filter of its own on every row at ${channels} bytes a cell`, async () => {
      const width = 23, height = 31;
      const data = seeded(width * height * channels, 97 + channels);
      const picture = await decodePng(pngOf(width, height, channels, data, (row) => (row * 3 + 4) % 5));
      expect(Buffer.from(picture.data).equals(Buffer.from(data))).toBe(true);
    });
  }

  it('reads the land\'s first sheet as the plain loop reads it', async () => {
    const bytes = new Uint8Array(readFileSync('public/land/first.png'));
    const picture = await decodePng(bytes);
    // The plain loop, as the reader stood until Dec 28, 2026: the filter asked at every byte.
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const packed: Uint8Array[] = [];
    for (let at = 8; at + 8 <= bytes.length; ) {
      const length = view.getUint32(at);
      const type = String.fromCharCode(bytes[at + 4]!, bytes[at + 5]!, bytes[at + 6]!, bytes[at + 7]!);
      if (type === 'IDAT') packed.push(bytes.subarray(at + 8, at + 8 + length));
      else if (type === 'IEND') break;
      at += 12 + length;
    }
    const raw = new Uint8Array(inflateSync(Buffer.concat(packed)));
    const { width, height, channels } = picture;
    const line = width * channels;
    const data = new Uint8Array(line * height);
    const filters = new Set<number>();
    for (let row = 0; row < height; row += 1) {
      const filter = raw[row * (line + 1)]!;
      filters.add(filter);
      for (let i = 0; i < line; i += 1) {
        const left = i >= channels ? data[row * line + i - channels]! : 0;
        const up = row > 0 ? data[row * line + i - line]! : 0;
        const corner = row > 0 && i >= channels ? data[row * line + i - line - channels]! : 0;
        data[row * line + i] = (raw[row * (line + 1) + 1 + i]! + predicted(filter, left, up, corner)) & 255;
      }
    }
    expect(filters.size).toBeGreaterThan(0);
    expect(Buffer.from(picture.data).equals(Buffer.from(data))).toBe(true);
  });
});
