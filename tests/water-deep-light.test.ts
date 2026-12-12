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
    // Restated Dec 11, 2026 (the sky's head agent/sky-air-no-reading): with no reading a kind whose weather is the
    // air (fog, of these) now stands at its own set's reading in the sky, as Now has handed it all along, and no
    // longer at clear air. The fog is asked here at the clear air this line was written on (the set's cap, 10 miles).
    // At its set's reading (400 m) the night's share is 0.756 (MEASURED), over the tenth: WATER's to weigh; it is held
    // under the whole here and not changed.
    for (const kind of KINDS) {
      const miles = kind === 'fog' ? 10 : null;
      expect(deepShare(NIGHT_FROM_DEG, kind, miles)).toBeGreaterThanOrEqual(WATER.deepLight.least);
      expect(deepShare(NIGHT_FROM_DEG, kind, miles)).toBeLessThan(NIGHT_SHARE_MOST);
    }
    expect(deepShare(NIGHT_FROM_DEG, 'fog', null)).toBeLessThan(1);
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
  it('an overcast that keeps its grey as the sun falls lights the deep with it, and the night stands as it was', async () => {
    // The sky's sheet (DECK_SHEET.late, the sky's own row) holds a grey over Cloudy and Rain after sunset and hands the sea its share
    // (setSky, fillsWithLate): the deep colour takes that light too. Measured against the sunset WITHOUT it, so it only ever adds.
    const { fills, farVisibilityKm, ownLightOf, deckLateLight } = await import('../src/world/sky/air');
    const { DECK, DECK_SHEET } = await import('../src/world/sky/constants');
    const { SHOWCASE_PLACE } = await import('../src/world/light/settings');
    const w = WATER.deepLight.luma, luma = (c: readonly number[]) => c[0]! * w[0] + c[1]! * w[1] + c[2]! * w[2];
    const alone = (deg: number, kind: string | null) => {
      const of = (d: number) => luma(fills(d, SHOWCASE_PLACE.heightM, DECK.cover, farVisibilityKm(kind, null), ownLightOf(kind)).seaUp);
      return Math.min(1, Math.max(WATER.deepLight.least, of(deg) / of(WATER.deepLight.fullFromDeg)));
    };
    const lit = (deg: number, kind: string | null) => {
      const km = farVisibilityKm(kind, null), day = fills(deg, SHOWCASE_PLACE.heightM, DECK.cover, km, ownLightOf(kind));
      return deckLateLight(kind, deg, SHOWCASE_PLACE.heightM, km, day.zenith).some((v) => v > 0);
    };
    let raised = 0;
    for (const kind of [null, 'clear', 'windy', 'haze', 'fog', ...Object.keys(DECK_SHEET.late.byKind)]) for (const d of NIGHT_DEG) {
      const share = deepShare(d, kind, null), was = alone(d, kind);
      // Where the sheet adds no light (a kind its row does not name, and the night under its end) the share is the old one to the bit.
      if (!lit(d, kind)) expect(share).toBe(was);
      else { expect(share).toBeGreaterThanOrEqual(was); if (share > was) raised++; }
    }
    // The row is the sky's and may change; while it names a kind, some height under the line is raised.
    if (Object.values(DECK_SHEET.late.byKind).some((v) => v > 0)) expect(raised).toBeGreaterThan(0);
    const src = readFileSync(new URL('../src/world/water/deepLight.ts', import.meta.url), 'utf8');
    expect(src).toContain('ref = seaLight(WATER.deepLight.fullFromDeg, kind, visibilityMiles, false)');
    expect(src).toContain('seaLight(sunAltitudeDeg, kind, visibilityMiles, true) / ref');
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
