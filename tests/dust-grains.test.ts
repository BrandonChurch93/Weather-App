// The grains that hop along the glass (MOTION 3.15, Supporting; src/world/dust/grains.ts): what is pure of them.
import { describe, expect, it } from 'vitest';
import { STREAMS } from '../src/world/glass/streams';
import { grainAt, grainIndices, grainLaps, grainRuns, grainSlots, grainsInto } from '../src/world/dust/grains';
import { GRAINS } from '../src/world/dust/settings';

const WIDE = 2, SEED = 20261211;

describe('the grains that hop along the glass', () => {
  it('are slots: the same for a seed, so many a stream, each with whole hops', () => {
    const slots = grainSlots(SEED);
    expect(slots).toHaveLength(GRAINS.each * STREAMS.three.length);
    expect(grainSlots(SEED)).toEqual(slots);
    for (const slot of slots) {
      expect(Number.isInteger(slot.hops)).toBe(true);
      expect(slot.hops).toBeGreaterThanOrEqual(GRAINS.hops[0]);
      expect(slot.hops).toBeLessThanOrEqual(GRAINS.hops[1]);
      expect(slot.phase).toBeGreaterThanOrEqual(0);
      expect(slot.phase).toBeLessThan(1);
    }
  });

  it('go a whole number of ways a loop, never none, more in a stronger wind, so the loop closes', () => {
    for (const mph of [0, 3, 10, 30, 62, 200, Number.NaN]) {
      const laps = grainLaps(mph, 1.2, 8);
      expect(Number.isInteger(laps)).toBe(true);
      expect(laps).toBeGreaterThanOrEqual(1);
      expect(laps).toBeLessThanOrEqual(GRAINS.mostLaps);
    }
    expect(grainLaps(30, 1.2, 8)).toBeGreaterThan(grainLaps(8, 1.2, 8));
    const runs = grainRuns(WIDE), slots = grainSlots(SEED);
    for (const slot of slots.slice(0, 30)) for (const laps of [1, 5]) {
      const a = grainAt(runs[slot.stream], slot, 0, laps, WIDE, { x: 0, y: 0, z: 0, size: 0, alpha: 0, shade: 1 }), b = grainAt(runs[slot.stream], slot, 1, laps, WIDE);
      expect(b.x).toBeCloseTo(a.x, 9);
      expect(b.y).toBeCloseTo(a.y, 9);
      expect(b.alpha).toBeCloseTo(a.alpha, 9);
    }
  });

  it('stand on or over the top of their stream, never inside the glass, and move downwind along it', () => {
    const runs = grainRuns(WIDE);
    for (const slot of grainSlots(SEED)) {
      const run = runs[slot.stream];
      let before = -Infinity;
      for (let k = 0; k < 50; k++) {
        // One way from its own start: the cycle that brings its place on the way from 0 toward 1.
        const g = grainAt(run, slot, (k / 50 - slot.phase + 1) % 1, 1, WIDE);
        expect([g.x, g.y, g.z, g.size, g.alpha].every(Number.isFinite)).toBe(true);
        expect(g.alpha).toBeGreaterThanOrEqual(0);
        expect(g.alpha).toBeLessThanOrEqual(1);
        expect(g.x).toBeGreaterThan(before - 1e-9);
        before = g.x;
        // Over the glass: no nearer the run's middle line than the tube's radius at its nearest point.
        const near = run.points.reduce((best, p) => { const d = Math.hypot(g.x - p.x, g.y - p.y); return d < best.d ? { d, r: p.r } : best; }, { d: Infinity, r: 0 });
        if (k / 50 < (run.feeds ? GRAINS.shed.onGlass : GRAINS.onGlass)) expect(near.d).toBeGreaterThan(0.9 * near.r);
      }
    }
  });

  it('every grain leaves downwind and is gone by the end of its flight: the others off their run\'s end, the top stream\'s off the heap', () => {
    const runs = grainRuns(WIDE), slots = grainSlots(SEED);
    expect(runs.map((run) => run.feeds)).toEqual([true, false, false]);
    for (const slot of slots) {
      const run = runs[slot.stream], end = run.points[run.points.length - 1];
      const last = grainAt(run, slot, (0.9999 - slot.phase + 1) % 1, 1, WIDE);
      expect(last.alpha).toBeLessThan(0.01);
      expect(last.x).toBeGreaterThan(end.x);
    }
  });

  it('the heap is fed and shed at the same rate: each top slot goes into the heap unseen and the same slot comes out of its crest', () => {
    const runs = grainRuns(WIDE), run = runs[0], crest = run.crest!, S = GRAINS.shed, end = run.points[run.points.length - 1];
    expect(runs.map((r) => r.crest !== undefined)).toEqual([true, false, false]);
    // The crest stands on the heap: downwind of the heap's upwind end and over the glass.
    expect(crest.x).toBeGreaterThan(end.x);
    const at = (slot: ReturnType<typeof grainSlots>[number], u: number) => ({ ...grainAt(run, slot, (u - slot.phase + 1) % 1, 1, WIDE) });
    for (const slot of grainSlots(SEED).filter((s) => s.stream === 0)) {
      const into = at(slot, S.onGlass - 1e-4), out = at(slot, S.onGlass + 1e-4), mid = at(slot, S.onGlass + (1 - S.onGlass) * 0.2);
      // Into the heap at the heap's upwind end, gone; out of it at the crest, from nothing; then seen whole, downwind of the crest.
      expect(into.alpha).toBeLessThan(0.01);
      expect(into.x).toBeLessThanOrEqual(end.x + 1e-6);
      expect(out.alpha).toBeLessThan(0.01);
      expect(Math.hypot(out.x - crest.x, out.y - crest.y)).toBeLessThan(0.001 * WIDE);
      expect(mid.alpha).toBe(1);
      expect(mid.x).toBeGreaterThan(crest.x);
    }
    // The same rate: over any stretch of the cycle as many slots cross into the heap as cross out of it, one each a way.
    const laps = 3, slots = grainSlots(SEED).filter((s) => s.stream === 0);
    const crossings = (mark: number) => slots.reduce((sum, slot) => sum + Math.floor(slot.phase + laps - mark) - Math.floor(slot.phase - mark), 0);
    expect(crossings(S.onGlass)).toBe(laps * slots.length);
    expect(crossings(S.onGlass)).toBe(crossings(0));
  });

  it('are written as one mesh: four corners and two triangles a grain, every number finite', () => {
    const runs = grainRuns(WIDE), slots = grainSlots(SEED), positions = new Float32Array(12 * slots.length), look = new Float32Array(16 * slots.length);
    grainsInto(runs, slots, 0.37, runs.map(() => 3), WIDE, positions, look);
    expect([...positions, ...look].every(Number.isFinite)).toBe(true);
    const indices = grainIndices(slots.length);
    expect(indices).toHaveLength(6 * slots.length);
    expect(Math.max(...indices)).toBe(4 * slots.length - 1);
  });
});
