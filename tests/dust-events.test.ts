// Dust's two events as its parts read them (MOTION 3.15, Events; src/world/dust/events.ts): what is pure of them.
import { describe, expect, it } from 'vitest';
import { KIND_EVENT_LINES } from '../src/motion/events';
import { dustEvents, eventGone, eventStands, eventWhole } from '../src/world/dust/events';
import { runMesh } from '../src/world/dust/run';
import { DUST_EVENTS, RUN } from '../src/world/dust/settings';

const G = DUST_EVENTS.gust, L = DUST_EVENTS.lull;

describe("Dust's gust and lull", () => {
  it('are the two events the kit schedules for Dust, at the lengths it writes', () => {
    const lines = KIND_EVENT_LINES.dust ?? [];
    expect(lines.map((line) => line.name).sort()).toEqual([G.name, L.name]);
    expect(lines.find((line) => line.name === G.name)?.lengthBeats).toBe(G.beats);
    expect(lines.find((line) => line.name === L.name)?.lengthBeats).toBe(L.beats);
    expect(G.speed).toBe(1.5);
    expect(L.speed).toBe(0.5);
  });

  it('rise from nothing and end at nothing; the way gone goes from 0 to 1 and never back', () => {
    for (const ease of [G.ease, L.ease]) {
      expect(eventStands(0, ease)).toBe(0);
      expect(eventStands(1, ease)).toBe(0);
      expect(eventStands(0.5, ease)).toBe(1);
      expect(eventGone(0, ease)).toBe(0);
      expect(eventGone(1, ease)).toBeCloseTo(1, 12);
      let before = 0;
      for (let k = 1; k <= 200; k++) { const gone = eventGone(k / 200, ease); expect(gone).toBeGreaterThanOrEqual(before); before = gone; }
      // Whole across the two joins of its three stretches.
      for (const at of [ease, 1 - ease]) expect(eventGone(at + 1e-7, ease)).toBeCloseTo(eventGone(at - 1e-7, ease), 6);
    }
  });

  it('carry a stream a whole number of lengths, the nearest to what the speed asks, and a lull never runs it backward', () => {
    for (let count = 1; count <= 12; count++) {
      const more = eventWhole(count, G), fewer = eventWhole(count, L);
      expect(Number.isInteger(more)).toBe(true);
      expect(Number.isInteger(fewer)).toBe(true);
      expect(more).toBeGreaterThanOrEqual(0);
      expect(fewer).toBeLessThanOrEqual(0);
      expect(Math.abs(more - (G.speed - 1) * (G.beats / 8) * count)).toBeLessThanOrEqual(0.5);
      // The slowest instant of the lull: the stream's own speed less the lull's most.
      expect(count + fewer / ((1 - L.ease) * (L.beats / 8))).toBeGreaterThanOrEqual(0);
    }
    expect(eventWhole(8, G)).toBe(2);
    expect(eventWhole(8, L)).toBe(-2);
  });

  it('leave the stream where the cycle alone puts it: nothing before, nothing after, a whole number at the end', () => {
    expect(dustEvents(undefined, false).ahead(6)).toBe(0);
    expect(dustEvents([], false)).toMatchObject({ plume: 0, clear: 0 });
    const end = dustEvents([{ name: G.name, share: 1 }], false);
    expect(end.ahead(8)).toBeCloseTo(2, 12);
    expect(end.plume).toBe(0);
    const mid = dustEvents([{ name: G.name, share: 0.5 }], false);
    expect(mid.plume).toBe(G.plume);
    expect(mid.clear).toBe(0);
    expect(mid.ahead(8)).toBeCloseTo(1, 12);
    const lull = dustEvents([{ name: L.name, share: 0.5 }], false);
    expect(lull.clear).toBe(L.clear);
    expect(lull.plume).toBe(0);
    expect(lull.ahead(8)).toBeCloseTo(-1, 12);
  });

  it('say how far through a lull the frame is, and nothing where none runs (the torn plumes are carried off by it)', () => {
    expect(dustEvents([], false).through).toBe(0);
    expect(dustEvents([{ name: G.name, share: 0.5 }], false).through).toBe(0);
    expect(dustEvents([{ name: L.name, share: 0.25 }], false).through).toBe(0.25);
    expect(dustEvents([{ name: L.name, share: 0.25, waiting: true }], false).through).toBe(0);
    expect(dustEvents([{ name: L.name, share: 1 }], true).through).toBe(1);
  });

  it('read no gust under reduced motion, no event that waits, and no event of another name', () => {
    expect(dustEvents([{ name: G.name, share: 0.5 }], true)).toMatchObject({ plume: 0, clear: 0 });
    expect(dustEvents([{ name: G.name, share: 0.5 }], true).ahead(8)).toBe(0);
    expect(dustEvents([{ name: L.name, share: 0.5 }], true).clear).toBe(L.clear);
    expect(dustEvents([{ name: G.name, share: 0.5, waiting: true }, { name: 'glint', share: 0.5 }], false).ahead(8)).toBe(0);
  });

  it('give the plume a way to lengthen: each of its points knows how far it lies from the curl, a veil\'s points know nothing', () => {
    const mesh = runMesh(2, 30), points = mesh.positions.length / 3;
    expect(mesh.plume).toHaveLength(2 * points);
    expect([...mesh.plume].every(Number.isFinite)).toBe(true);
    let veil = 0, plume = 0, far = 0;
    for (let i = 0; i < points; i++) {
      const row = mesh.run[4 * i + 3], x = mesh.plume[2 * i];
      // The rows: 0 to 2 the veils, 3 to 5 the plumes, 6 to 8 the clouds (which, as the veils, a gust does not carry).
      if (row < 3 || row >= 6) { veil++; expect(x).toBe(0); expect(mesh.plume[2 * i + 1]).toBe(0); }
      else { plume++; expect(x).toBeGreaterThanOrEqual(0); far = Math.max(far, x); }
    }
    expect(veil).toBeGreaterThan(0);
    expect(plume).toBe(3 * 2 * (RUN.cut[2] + 1));
    // The far end lies about the plume's own length downwind.
    expect(far).toBeGreaterThan(0.9 * RUN.plume.long * 2 * Math.cos(RUN.plume.leanDeg * Math.PI / 180));
  });

  it('run more dust in a gust and no more in a lull, at rest or under reduced motion', () => {
    expect(dustEvents([], false).more).toBe(0);
    expect(dustEvents([{ name: G.name, share: 0.5 }], false).more).toBe(G.more);
    expect(dustEvents([{ name: G.name, share: 1 }], false).more).toBe(0);
    expect(dustEvents([{ name: G.name, share: 0.5 }], true).more).toBe(0);
    expect(dustEvents([{ name: DUST_EVENTS.lull.name, share: 0.5 }], false).more).toBe(0);
    expect(G.more).toBeGreaterThan(0);
  });
});
