// A cover over the sea (the Storm's slab; the lead's fault 144 of Dec 6, 2026): a ring whose whole reach lies under
// it is not stamped. No drop reaches the water under a slab and the sea there is not seen, so the stamps left out
// are triangles and texels that drew nothing an eye sees.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ringClass, ringsClearOf, ringUnder, RING_STRIDE, type RingCover } from '../src/world/water/rings';
import { RINGS } from '../src/world/water/settings';

const cover: RingCover = { x: 0, z: -0.5, halfW: 1, halfD: 0.6, turnRad: 0 };
const small = RINGS.fromMm, big = RINGS.classMm[1] + 1;

describe('the rings under a cover over the sea', () => {
  it('a ring is under the cover only where its whole reach, and the margin more, lies inside the outline', () => {
    const reach = (mm: number) => RINGS.reachM[ringClass(mm)] + RINGS.coverInM;
    expect(ringUnder(0, -0.5, small, cover)).toBe(true);
    expect(ringUnder(0, -0.5, big, cover)).toBe(true);
    // At the edge: in by its reach and a hair, out by a hair less.
    expect(ringUnder(1 - reach(small) - 1e-6, -0.5, small, cover)).toBe(true);
    expect(ringUnder(1 - reach(small) + 1e-6, -0.5, small, cover)).toBe(false);
    expect(ringUnder(0, 0.1 - reach(big) - 1e-6, big, cover)).toBe(true);
    expect(ringUnder(0, 0.1 - reach(big) + 1e-6, big, cover)).toBe(false);
    // A large ring near the edge is out where a small one is under.
    expect(ringUnder(0.9, -0.5, small, cover)).toBe(true);
    expect(ringUnder(0.9, -0.5, big, cover)).toBe(false);
    // Outside: never.
    expect(ringUnder(1.5, -0.5, small, cover)).toBe(false);
    expect(RINGS.coverInM).toBeGreaterThanOrEqual(0);
  });

  it('a turned cover is read in its own frame, as the stage turns a box about the upright', () => {
    // A long thin cover turned a quarter: its length lies along z.
    const turned: RingCover = { x: 0, z: 0, halfW: 2, halfD: 0.2, turnRad: Math.PI / 2 };
    expect(ringUnder(0, 1.5, small, turned)).toBe(true);
    expect(ringUnder(1.5, 0, small, turned)).toBe(false);
    // The stage's turn about y by t puts the box's own +x at (cos t, -sin t) on the water (x, z).
    const t = 0.3, along: RingCover = { x: 0.4, z: -0.2, halfW: 2, halfD: 0.2, turnRad: t };
    expect(ringUnder(0.4 + 1.5 * Math.cos(t), -0.2 - 1.5 * Math.sin(t), small, along)).toBe(true);
    expect(ringUnder(0.4 + 1.5 * Math.cos(t), -0.2 + 1.5 * Math.sin(t), small, along)).toBe(false);
  });

  it('the list loses the stamps under the cover and keeps the rest in their order', () => {
    const rows = [[0, -0.5, 0.1, small], [3, 0, 0.2, small], [0.1, -0.5, 0.3, big], [0.95, -0.5, 0.4, big], [-4, 2, 0.5, small]];
    const out = new Float32Array(rows.flat());
    const n = ringsClearOf(out, rows.length, cover, 0, 0);
    expect(n).toBe(3);
    const left = Array.from({ length: n }, (_, i) => Array.from(out.subarray(i * RING_STRIDE, (i + 1) * RING_STRIDE)));
    expect(left).toEqual([rows[1], rows[3], rows[4]].map((row) => Array.from(new Float32Array(row))));
    // The stamps are about the rain's place: the same list under a rain that stands 5 m off is clear of the cover.
    const off = new Float32Array(rows.flat());
    expect(ringsClearOf(off, rows.length, cover, 5, 0)).toBe(rows.length);
    expect(Array.from(off)).toEqual(Array.from(new Float32Array(rows.flat())));
    // No cover's worth of list: nothing in, nothing out.
    expect(ringsClearOf(new Float32Array(0), 0, cover, 0, 0)).toBe(0);
  });

  it('is fed by the pipeline from the frame\'s own `storm-slab` object, on the water\'s lines alone', () => {
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline.split("frame.objects.find((object) => object.part === 'storm-slab' && !object.arrival)").length - 1).toBe(1); // whole: a slab arriving or leaving leaves the rings as they are
    expect(pipeline.split('ringsClearOf(').length - 1).toBe(1);
    expect(pipeline).toContain('if (ringCover) ringGeo.instanceCount = ringsClearOf(ringData, ringGeo.instanceCount, ringCover, rainOwn.uPlace.value.x, rainOwn.uPlace.value.y);');
    expect(pipeline).toContain('if (key !== ringCoverKey) { ringCoverKey = key; ringsAt = -1;'); // a new cover makes the stamps again
    const file = readFileSync('src/world/water/rings.ts', 'utf8');
    expect(file).not.toMatch(/Math\.random|Date\.now|performance\.now/);
  });
});
