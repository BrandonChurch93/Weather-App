// A FIELD OF SPECKS ON A SMALL FRAME (src/world/land/towns.ts, `fieldLight` and TOWNS_VERT; src/world/land/settings.ts,
// FIELD_FULL_PX_PER_M). Seen at 667x375: the rain's grain under Denver, thousands of specks each held at its least size,
// summed to one white oval. A field keeps its light down to a set scale of the frame; under it a held speck is as much
// fainter as its drawn area is larger. The towns, few and far apart, keep theirs.
import { describe, expect, it } from 'vitest';
import { burstLook } from '../src/world/land/burst';
import { fieldLight, TOWNS_VERT } from '../src/world/land/index';
import { FIELD_FULL_PX_PER_M, TOWNS } from '../src/world/land/settings';

describe('a field of specks on a small frame', () => {
  it('the towns say no scale and a field says the set one', () => {
    expect(TOWNS.fullPxPerM).toBe(0);
    expect(FIELD_FULL_PX_PER_M).toBeGreaterThan(0);
    expect(burstLook().fullPxPerM).toBe(FIELD_FULL_PX_PER_M);
  });
  it('at and over the set scale every speck keeps its light, held or not', () => {
    for (const perM of [FIELD_FULL_PX_PER_M, FIELD_FULL_PX_PER_M * 1.5, 2000]) {
      for (const halfPx of [0.05, 0.3, 1.1, 4]) expect(fieldLight(halfPx, 1.1, perM, FIELD_FULL_PX_PER_M)).toBe(1);
    }
  });
  it('under the set scale a held speck falls by the area, and a speck at its own size keeps its light', () => {
    const full = FIELD_FULL_PX_PER_M;
    expect(fieldLight(0.05, 1.1, full / 2, full)).toBeCloseTo(0.25, 12);
    expect(fieldLight(0.05, 1.1, full / 4, full)).toBeCloseTo(0.0625, 12);
    expect(fieldLight(1.1, 1.1, full / 4, full)).toBe(1); // drawn at its own size: a wide soft core
    expect(fieldLight(3, 1.1, full / 4, full)).toBe(1);
    // never fainter than the speck's own area's share of its drawn one
    expect(fieldLight(0.55, 1.1, full / 10, full)).toBeCloseTo(0.25, 12);
  });
  it('the towns keep their light on every frame', () => {
    for (const perM of [50, 100, 450, 2000]) expect(fieldLight(0.1, TOWNS.leastPx, perM, TOWNS.fullPxPerM)).toBe(1);
  });
  it('the program holds the same rule', () => {
    expect(TOWNS_VERT).toContain('float held = max(wide / uLeast.x, wide * uFull / max(speck.x, 0.000001));');
    expect(TOWNS_VERT).toContain('if (uFull > 0.0) vLight *= min(1.0, held * held);');
  });
});
