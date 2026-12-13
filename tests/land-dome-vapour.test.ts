// THE JAR'S WEATHER'S OWN VAPOUR (src/world/land/dome-inside.ts, `vapourOf`; settings, JARS.vapour; kit/FAULTS.md row 610's
// second cause; LAB). The thing chosen changes hands under its vapour at the half of Now to Places; from there its part is
// the jar's weather, and the weather draws a vapour of its own while its arrival says so.
import { describe, expect, it } from 'vitest';
import { vapourOf } from '../src/world/land/dome-inside';
import { JARS } from '../src/world/land/settings';
import { VAPOUR } from '../src/world/vapour/settings';
import type { WorldObject } from '../src/core/frame';

const one = (arrival: Partial<NonNullable<WorldObject['arrival']>> | null, values: WorldObject['values'] = {}) => ({ arrival: arrival as WorldObject['arrival'], values });

describe('the jar\'s weather\'s own vapour', () => {
  it('is whole where the weather is handed on under its vapour with no glass yet', () => {
    expect(vapourOf(one({ way: 'cloud', share: 0.5042, vapour: 1, glass: 0, opacity: 1 }))).toBe(1);
  });

  it('gives way as the glass comes, and goes with the opacity', () => {
    expect(vapourOf(one({ way: 'cloud', share: 0.6, vapour: 1, glass: 0.25, opacity: 1 }))).toBeCloseTo(0.75, 6);
    expect(vapourOf(one({ way: 'cloud', share: 0.6, vapour: 0.5, glass: 0, opacity: 0.5 }))).toBeCloseTo(0.25, 6);
    expect(vapourOf(one({ way: 'cloud', share: 1, vapour: 0, glass: 1, opacity: 1 }))).toBe(0);
  });

  it('is none with no arrival, under another way, and for the fall\'s box', () => {
    expect(vapourOf(one(null))).toBe(0);
    expect(vapourOf(one({ way: 'form', share: 0.5, vapour: 1, glass: 0, opacity: 1 }))).toBe(0);
    expect(vapourOf(one({ way: 'cloud', share: 0.5, vapour: 1, glass: 0, opacity: 1 }, { piece: 'fall' }))).toBe(0);
  });

  it('names a row of the vapour\'s that has masses, and the way a kind changes under', () => {
    expect(VAPOUR.bodies[JARS.vapour.row]?.masses?.length).toBeGreaterThan(0);
    expect(JARS.vapour.ways).toContain('cloud');
  });
});
