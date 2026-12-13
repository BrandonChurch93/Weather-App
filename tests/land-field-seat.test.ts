// THE FIELD'S SEAT (src/world/land/burst.ts, `fieldSeat`, `seatLay`; fault row 495, Dec 12, 2026: the film's pin on the
// Map's hour step differed from a fresh page, because the rain's field lay as it had lain on the frames drawn before it).
// The field is laid at a seat that is a function of its place and width alone, and drawn at its own place and width by a
// matrix: one frame is one picture, whatever was drawn before.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Matrix4, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { burstSpecks, FIELD_SEAT, fieldSeat, seatLay } from '../src/world/land/burst';
import { GRAIN } from '../src/world/weather/settings';

const SET = { ...GRAIN, ...GRAIN.by.desktop, specks: 400 } as Parameters<typeof burstSpecks>[1];

describe('the seat of the rain\'s field', () => {
  it('is a function of the place and the width alone, near them, and the same for places a hair apart', () => {
    for (const [x, z, wide] of [[0.31, -0.12, 0.2], [-1.7, 0.44, 0.233], [0.0004, 0.9, 0.61], [3.2, -2.1, 0.05]] as const) {
      const seat = fieldSeat(x, z, wide);
      expect(fieldSeat(x, z, wide)).toEqual(seat);
      expect(seat.widthM / wide).toBeGreaterThan(1 / Math.sqrt(FIELD_SEAT.widthStep) - 1e-9);
      expect(seat.widthM / wide).toBeLessThan(Math.sqrt(FIELD_SEAT.widthStep) + 1e-9);
      expect(seat.scale).toBeCloseTo(wide / seat.widthM, 12);
      expect(Math.abs(seat.x - x)).toBeLessThanOrEqual(seat.widthM * FIELD_SEAT.placeShare / 2 + 1e-12);
      expect(Math.abs(seat.z - z)).toBeLessThanOrEqual(seat.widthM * FIELD_SEAT.placeShare / 2 + 1e-12);
      // A hair apart (far under a lattice's cell, away from its edge): the same seat, so nothing is laid again.
      const again = fieldSeat(seat.x + seat.widthM * 0.001, seat.z - seat.widthM * 0.001, seat.widthM * 1.001);
      expect([again.x, again.z, again.widthM]).toEqual([seat.x, seat.z, seat.widthM]);
    }
    // No width, no seat of its own: as handed.
    expect(fieldSeat(1, 2, 0)).toEqual({ x: 1, z: 2, widthM: 0, scale: 1 });
  });

  it('a move lays the field again a few times, not every frame', () => {
    // An hour's step that widens the cloud by a tenth over 34 frames: the ladder is crossed twice or thrice.
    const seats = new Set<string>();
    for (let n = 0; n <= 34; n++) { const seat = fieldSeat(0.3, -0.1, 0.2 * (1 + 0.1 * n / 34)); seats.add([seat.x, seat.z, seat.widthM].join(' ')); }
    expect(seats.size).toBeGreaterThanOrEqual(2);
    expect(seats.size).toBeLessThanOrEqual(4);
  });

  it('laid at its seat and drawn through the seat\'s matrix, every speck stands where one laid at the place itself stands', () => {
    const x = 0.317, z = -0.123, wide = 0.2071, seat = fieldSeat(x, z, wide);
    expect(seat.scale).not.toBe(1);
    const flat = (px: number, pz: number) => ({ x: px, z: pz, top: () => 0 });
    const laid = burstSpecks(seat.widthM, SET, flat(seat.x, seat.z)).specks, own = burstSpecks(wide, SET, flat(x, z)).specks;
    expect(laid.length).toBe(own.length);
    const lay = new Matrix4().fromArray(seatLay(seat.x, seat.z, x, z, seat.scale)), at = new Vector3();
    for (let i = 0; i < laid.length; i += 5) {
      at.set(laid[i]!, laid[i + 1]!, laid[i + 2]!).applyMatrix4(lay);
      expect(at.x).toBeCloseTo(own[i]!, 5); expect(at.y).toBeCloseTo(own[i + 1]!, 6); expect(at.z).toBeCloseTo(own[i + 2]!, 5);
      // Its light is the speck's own; its size too, but for the few wide soft ones at the middle, whose size is a share of the width laid.
      expect(laid[i + 4]).toBe(own[i + 4]);
      if (i < SET!.specks * 5) expect(laid[i + 3]).toBe(own[i + 3]);
      else expect(laid[i + 3]! / own[i + 3]!).toBeCloseTo(1 / seat.scale, 6);
    }
  });

  it('the land\'s maker keeps nothing of the frames before: it lays by the seat alone', () => {
    const text = readFileSync(resolve(process.cwd(), 'src/world/land/index.ts'), 'utf8');
    expect(text).toMatch(/const seat = set \? fieldSeat\(x, z, widthM\)/);
    expect(text).toMatch(/if \(held\.at !== at\) \{ held\.drawn\.fill\(/);
    expect(text).not.toMatch(/one\.asked/);
  });
});
