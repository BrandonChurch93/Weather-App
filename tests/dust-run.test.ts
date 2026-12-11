// The dust's run along the glass (MOTION 3.15, Leading; src/world/dust/run.ts): what is pure of it.
import { describe, expect, it } from 'vitest';
import { STREAMS } from '../src/world/glass/streams';
import { plumeLong, runMesh, runPatterns, streamWay } from '../src/world/dust/run';
import { RUN } from '../src/world/dust/settings';

describe("the dust's run along the glass", () => {
  it('travels a whole number of pattern lengths a loop, never none, and more in a stronger wind', () => {
    for (const mph of [0, 3, 10, 30, 62, 200]) {
      const patterns = runPatterns(mph, 1, 8);
      expect(Number.isInteger(patterns)).toBe(true);
      expect(patterns).toBeGreaterThanOrEqual(1);
      expect(patterns).toBeLessThanOrEqual(RUN.mostPatterns);
    }
    expect(runPatterns(30, 4, 8)).toBeGreaterThan(runPatterns(10, 4, 8));
    expect(runPatterns(Number.NaN, 1, 8)).toBe(1);
  });

  it("follows each stream's own path: it begins at the tail and ends at the curl's tip, and the way gone only grows", () => {
    STREAMS.three.forEach((stream, index) => {
      const way = streamWay(2, index, RUN.cut[0], RUN.cut[1]);
      expect(way).toHaveLength(RUN.cut[0] + RUN.cut[1]);
      expect(way[0].x).toBeCloseTo(2 * stream.tail[0], 9);
      expect(way[0].y).toBeCloseTo(2 * stream.tail[1], 9);
      expect(way[0].here).toBe(0);
      for (let i = 1; i < way.length; i++) expect(way[i].s).toBeGreaterThan(way[i - 1].s);
      // Round the curl the dust stays within the curl's own reach of where the curl begins.
      const reach = 2 * 2 * Math.max(stream.r0, stream.r1) + 1e-9;
      for (const p of way.slice(RUN.cut[0])) expect(Math.hypot(p.x - 2 * stream.end[0], p.y - 2 * stream.end[1])).toBeLessThanOrEqual(reach);
    });
  });

  it('is one mesh of finite numbers whose plumes lie downwind of their curls and are longer in a stronger wind', () => {
    const mesh = runMesh(2, 30);
    expect([...mesh.positions, ...mesh.run].every(Number.isFinite)).toBe(true);
    expect(Math.max(...mesh.indices)).toBe(mesh.positions.length / 3 - 1);
    expect(plumeLong(60)).toBeGreaterThan(plumeLong(30));
    expect(plumeLong(5)).toBeLessThan(plumeLong(30));
    expect(plumeLong(1000)).toBe(RUN.plume.long * RUN.plume.most);
    // The mesh's rightmost point is a plume's end: past every curl.
    let right = -Infinity;
    for (let i = 0; i < mesh.positions.length; i += 3) right = Math.max(right, mesh.positions[i]);
    const curls = Math.max(...STREAMS.three.map((s) => 2 * (s.end[0] + 2 * Math.max(s.r0, s.r1))));
    expect(right).toBeGreaterThan(curls);
  });
});
