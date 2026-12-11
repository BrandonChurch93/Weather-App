// Cold's ring of light (kit/spec/MOTION.md 3.18) as a first form: "a ring of light with a bright spot at its left and
// right"; "the ring and its two bright spots shimmer ±6%"; the event `pulse`: "brighten 20% over 1 beat and ease back
// over 2 beats; 3 beats in all"; under reduced motion "the ring steady". Pinned here: what the words say, not the
// look's numbers.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldEvent } from '../src/core/frame';
import { HALO, HALO_FRAG, pulseAt, shimmerAt } from '../src/world/cold';

const text = readFileSync('src/world/cold/index.ts', 'utf8');
const world = readFileSync('src/world/index.ts', 'utf8');
const pulse = (share: number, more: Partial<WorldEvent> = {}): WorldEvent => ({ name: 'pulse', share, startBars: 0, strength: 1, by: 'schedule', fade: false, ...more });

describe("cold's ring of light", () => {
  it('shimmers by 6% and no more, the loop closed, the ring and the spots apart', () => {
    let least = Infinity, most = 0;
    for (let i = 0; i <= 960; i++) { const g = shimmerAt(i / 960, 0, false); least = Math.min(least, g); most = Math.max(most, g); }
    expect(most).toBeCloseTo(1.06, 3); expect(least).toBeCloseTo(0.94, 3);
    expect(shimmerAt(1, 0, false)).toBeCloseTo(shimmerAt(0, 0, false), 9);
    expect(shimmerAt(1, 0.25, false)).toBeCloseTo(shimmerAt(0, 0.25, false), 9);
    expect(shimmerAt(0.1, 0, false)).not.toBeCloseTo(shimmerAt(0.1, 0.25, false), 3);
  });

  it('stands steady under reduced motion', () => {
    for (const loop of [0, 0.13, 0.5, 0.77]) expect(shimmerAt(loop, 0, true)).toBe(1);
  });

  it('brightens 20% over the first beat of `pulse` and eases back over the next two', () => {
    expect(pulseAt(undefined)).toBe(1);
    expect(pulseAt([pulse(0)])).toBeCloseTo(1, 9);
    expect(pulseAt([pulse(1 / 3)])).toBeCloseTo(1.2, 9);
    expect(pulseAt([pulse(1)])).toBeCloseTo(1, 9);
    expect(pulseAt([pulse(1 / 6)])).toBeGreaterThan(1.05);
    expect(pulseAt([pulse(2 / 3)])).toBeGreaterThan(1.05);
    expect(pulseAt([pulse(2 / 3)])).toBeLessThan(1.2);
    // Half as strong under reduced motion; an event that waits has not begun; another event is not this one.
    expect(pulseAt([pulse(1 / 3, { strength: 0.5 })])).toBeCloseTo(1.1, 9);
    expect(pulseAt([pulse(1 / 3, { waiting: true })])).toBe(1);
    expect(pulseAt([pulse(1 / 3, { name: 'glint' })])).toBe(1);
  });

  it('has a bright spot at its left and at its right, on the ring, brighter than the ring', () => {
    expect(HALO_FRAG).toContain(`abs(p.x) - ${HALO.radius}`);
    expect(HALO.spotLevel).toBeGreaterThan(HALO.ringLevel);
    // The spots and their tails stand inside the card: nothing is cut at the box's edge.
    expect(HALO.radius + HALO.tail).toBeLessThanOrEqual(1 - HALO.edge + 1e-9);
    expect(HALO.radius).toBeLessThan(1 - HALO.edge);
  });

  it('adds light and hides nothing, behind the glass, with no lamp and no clock of its own', () => {
    expect(text).toContain('blending: AdditiveBlending');
    expect(text).toContain('depthWrite: false');
    expect(HALO.passes).toEqual(['mirror', 'behind']);
    expect(text).not.toMatch(/Date\.now|performance\.now|Math\.random/);
    expect(world).toContain("import { registerColdParts } from './cold'");
    expect(world).toContain('registerColdParts(registerPart);');
  });
});
