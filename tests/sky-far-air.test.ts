import { describe, expect, it } from 'vitest';
import { farVisibilityKm, visibilityKmOf } from '../src/world/sky/air';
import { FAR_AIR } from '../src/world/sky/constants';

// D78: the far air takes the kind's clear-air visibility, moved by the set's reading, monotone, between two named ends.
describe('sky far air (D78)', () => {
  it('stands at the kind\'s own number with no reading and at the kind\'s own reading', () => {
    expect(farVisibilityKm('rainbow')).toBe(FAR_AIR.clearKm.rainbow);
    expect(farVisibilityKm('rainbow', null)).toBe(FAR_AIR.clearKm.rainbow);
    expect(farVisibilityKm('rainbow', FAR_AIR.ownMiles.rainbow)).toBeCloseTo(FAR_AIR.clearKm.rainbow, 9);
    expect(farVisibilityKm(undefined, FAR_AIR.ownMiles.rainbow)).toBeCloseTo(FAR_AIR.clearKm.rainbow, 9);
  });
  it('follows the reading, never falling as the reading rises, and stays between the two ends', () => {
    let last = 0;
    for (let miles = 0.1; miles <= 12; miles += 0.1) {
      const km = farVisibilityKm('rainbow', miles);
      expect(km).toBeGreaterThanOrEqual(last);
      expect(km).toBeGreaterThanOrEqual(FAR_AIR.clearKm.rainbow * FAR_AIR.thickEnd - 1e-9);
      expect(km).toBeLessThanOrEqual(FAR_AIR.clearKm.rainbow * FAR_AIR.thinEnd + 1e-9);
      last = km;
    }
    expect(farVisibilityKm('rainbow', 1)).toBeCloseTo(FAR_AIR.clearKm.rainbow * FAR_AIR.thickEnd, 9);
    expect(farVisibilityKm('rainbow', 4)).toBeLessThan(farVisibilityKm('rainbow', 9));
  });
  it('is the reading itself in the kinds whose weather is the air', () => {
    for (const kind of FAR_AIR.airKinds) {
      expect(farVisibilityKm(kind, 2)).toBeCloseTo(visibilityKmOf(2), 9);
      expect(farVisibilityKm(kind, 2)).toBeLessThan(farVisibilityKm('rainbow', 2));
    }
  });
});
