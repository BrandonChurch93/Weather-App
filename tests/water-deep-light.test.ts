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
  it('at night the sea is near black', () => {
    expect(WATER.deepLight.least).toBeGreaterThanOrEqual(0);
    expect(WATER.deepLight.least).toBeLessThan(NIGHT_SHARE_MOST);
    for (const kind of KINDS) expect(deepShare(NIGHT_FROM_DEG, kind, null)).toBe(WATER.deepLight.least);
  });
  it('the same question has the same answer (nothing kept between asks changes it)', () => {
    const first = NIGHT_DEG.map((d) => deepShare(d, 'clear_night', null));
    deepShare(-40, 'rain', 3);
    expect(NIGHT_DEG.map((d) => deepShare(d, 'clear_night', null))).toEqual(first);
  });
  it('the frame sets the deep colour by it, once, from the named colour', () => {
    const src = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
    expect(src.match(/envU\.uDeep\.value\.fromArray\(WATER\.deep\)\.multiplyScalar\(deepShare\(/g)?.length).toBe(1);
  });
});
