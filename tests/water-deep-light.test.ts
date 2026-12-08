// The sea at night (fault 91; WATER.deepLight): the deep colour takes the light there is. Worked by numbers alone,
// no drawing: the share of its fitted colour the deep water shows at a sun height.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { WATER } from '../src/world/water/settings';
import { deepShare } from '../src/world/water/deepLight';

const KINDS: (string | null)[] = [null, 'clear', 'clear_night', 'partly_cloudy_night', 'rain', 'fog'];
const DAY_DEG = [0, 0.5, 3, 7.5, 20, 45, 90].map((d) => WATER.deepLight.fullFromDeg + d);
const NIGHT_DEG = [-0.5, -1, -3, -6, -9, -12, -18, -30, -60].map((d) => WATER.deepLight.fullFromDeg + d);
// Astronomical night: the sea is near black, the named least share and that under a tenth of its day colour.
const NIGHT_FROM_DEG = -18;
const NIGHT_SHARE_MOST = 0.1;

describe('the deep colour takes the light there is', () => {
  it('by day the fitted colour stands to the bit: the share is 1 exactly', () => {
    for (const kind of KINDS) for (const d of DAY_DEG) expect(deepShare(d, kind, null)).toBe(1);
  });
  it('the day\'s frame does not move: the colour the frame sets by day is the named colour, bit for bit', () => {
    // Frame 600's hashes were equal before and after on the three sizes (MEASURED, Dec 6); this is why.
    for (const kind of KINDS) for (const d of DAY_DEG) {
      expect(new THREE.Vector3().fromArray(WATER.deep).multiplyScalar(deepShare(d, kind, 10)).toArray()).toEqual([...WATER.deep]);
    }
  });
  it('with the sun under the line the share only falls, and stays between none and the whole', () => {
    for (const kind of KINDS) {
      let before = 1;
      for (const d of NIGHT_DEG) {
        const share = deepShare(d, kind, 10);
        expect(share).toBeGreaterThanOrEqual(WATER.deepLight.least);
        expect(share).toBeLessThanOrEqual(before);
        expect(Number.isFinite(share)).toBe(true);
        before = share;
      }
    }
  });
  it('at night the sea is near black', async () => {
    expect(WATER.deepLight.least).toBeGreaterThanOrEqual(0);
    expect(WATER.deepLight.least).toBeLessThan(NIGHT_SHARE_MOST);
    // Loosened by the lead's ruling of 5:29 AM MT, Dec 6, Q54, D279: the night's share is the night's own light on
    // the sea (the sky's to give), no longer the water's floor to the bit. It stands at the floor or over it and
    // under a tenth.
    for (const kind of KINDS) {
      expect(deepShare(NIGHT_FROM_DEG, kind, null)).toBeGreaterThanOrEqual(WATER.deepLight.least);
      expect(deepShare(NIGHT_FROM_DEG, kind, null)).toBeLessThan(NIGHT_SHARE_MOST);
    }
    // Still to the bit: on clear_night at full night the share is the greater of the water's floor and the sky's
    // night number, the sea's own night light (the sky's export `nightSea`) over the sea's light at `fullFromDeg`.
    const { DECK } = await import('../src/world/sky/constants');
    const { SHOWCASE_PLACE } = await import('../src/world/light/settings');
    const { farVisibilityKm, fills, nightSea, ownLightOf } = await import('../src/world/sky/air');
    const w = WATER.deepLight.luma;
    const luma = (c: readonly number[]): number => c[0]! * w[0] + c[1]! * w[1] + c[2]! * w[2];
    const full = luma(fills(WATER.deepLight.fullFromDeg, SHOWCASE_PLACE.heightM, DECK.cover, farVisibilityKm('clear_night', null), ownLightOf('clear_night')).seaUp);
    expect(deepShare(NIGHT_FROM_DEG, 'clear_night', null)).toBe(Math.max(WATER.deepLight.least, luma(nightSea) / full));
  });
  it('the same question has the same answer (nothing kept between asks changes it)', () => {
    const first = NIGHT_DEG.map((d) => deepShare(d, 'clear_night', null));
    deepShare(-40, 'rain', 3);
    expect(NIGHT_DEG.map((d) => deepShare(d, 'clear_night', null))).toEqual(first);
  });
  it('the frame sets the deep colour by it, once, from the named colour', () => {
    const src = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    // Once, from the named colour, by the share: the frame's own, or in a sky's cross-over the two ends' shares mixed by the leaving part.
    expect(src.match(/envU\.uDeep\.value\.fromArray\(WATER\.deep\)\.multiplyScalar\(/g)?.length).toBe(1);
    expect(src).toContain('envU.uDeep.value.fromArray(WATER.deep).multiplyScalar(deep);');
    expect(src).toContain('let deep = deepShare(sun.altitudeDeg, air.kind ?? null, miles(air))');
    expect(src).toContain('deep = from.deep * part + to.deep * (1 - part);');
  });
});
