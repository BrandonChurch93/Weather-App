import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';
import { RAIN_FIELD, fieldTurns, rainFieldNow } from '../src/world/water/field';
import { BIRTHS_WHOLE, veilShare, type RainBirths } from '../src/world/weather/births';
import { RAIN } from '../src/world/weather/settings';

// The rings that leave the rain's field on the sea (the approved showcases Rain, Heavy Rain, Showers). A first form:
// one train of level rings drawn by the sea's own text, from the rim of the fall's box outward.
describe('the rings that leave the rain\'s field', () => {
  const loopSec = 4;
  const rain = { part: 'rain', at: { position: [0.2, 0.5, -0.1] as const, scale: [1, 1, 1] as const }, box: [1.2, 1.0, 0.6] as const };

  it('is drawn by the sea\'s own text after the bead\'s ring, read only with a rain, none on a storm\'s sea', () => {
    const src = backgroundFrag(WATER.trains);
    const bead = src.indexOf('if(uBeadRing.w > 0.0){'), field = src.indexOf('if(uRainField.z > 0.0){');
    expect(bead).toBeGreaterThan(0);
    expect(field).toBeGreaterThan(bead);
    expect(src).toContain('uniform vec4 uRainField;');
    expect(src.slice(field, field + 1600)).toContain('sl += field; slow += field;');
    expect(src.slice(field, field + 1600)).toContain('(1.0 - uStorm)');
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('bgMat.uniforms.uRainField = { value: rainFieldOwn.u };');
    expect(pipeline.indexOf('rainFieldOwn.set(rain, rainBirthsNow, envU.uLoop.value, loopSec);')).toBeGreaterThan(pipeline.indexOf('sRing.visible = sCrown.visible = rainBirthsNow.atSea !== false;'));
  });

  it('dies away toward each plate, so a plate\'s own image in the water is not pushed into a second rim', () => {
    const src = backgroundFrag(WATER.trains), field = src.indexOf('if(uRainField.z > 0.0){'), text = src.slice(field, field + 1600);
    expect(RAIN_FIELD.clearM).toBeGreaterThan(0);
    expect(text).toContain(`for(int i = 0; i < ${WATER.platesMost}; i++){`);
    expect(text).toContain(`fClear = min(fClear, smoothstep(0.0, ${RAIN_FIELD.clearM.toFixed(4)}, length(p.xz - uPlates[i].xy) - uPlates[i].z));`);
    expect(text).toContain('* fIn * fPatch * fClear * sin(');
  });

  it('stands at the rim of the fall\'s own box and is whole under a whole rain', () => {
    const [halfW, halfD, strength] = rainFieldNow(rain, BIRTHS_WHOLE, 0.3, loopSec);
    expect(halfW).toBeCloseTo((1.2 * RAIN_FIELD.inner) / 2, 9);
    expect(halfD).toBeCloseTo((0.6 * RAIN_FIELD.inner) / 2, 9);
    expect(strength).toBe(1);
  });

  it('is nothing with no rain and with a rain that lands on its box\'s floor', () => {
    expect(rainFieldNow(undefined, BIRTHS_WHOLE, 0.3, loopSec)).toEqual([0, 0, 0, 0]);
    expect(rainFieldNow(rain, { ...BIRTHS_WHOLE, atSea: false }, 0.3, loopSec)[2]).toBe(0);
  });

  it('gathers and thins with the veil and never cuts: nothing at the first frame of a rain, whole once its veil stands', () => {
    const at = (births: RainBirths) => rainFieldNow(rain, births, 0.3, loopSec)[2];
    expect(at({ ...BIRTHS_WHOLE, startedS: 0 })).toBe(0);
    expect(at({ ...BIRTHS_WHOLE, stoppedS: RAIN.births.airShownS })).toBe(0);
    let last = 0;
    for (let i = 0; i <= 20; i += 1) {
      const births = { ...BIRTHS_WHOLE, startedS: (i / 20) * RAIN.births.airShownS }, now = at(births);
      expect(now).toBeCloseTo(veilShare(births), 9);
      expect(now - last).toBeLessThanOrEqual(1 / 20 + 1e-9);
      expect(now).toBeGreaterThanOrEqual(last);
      last = now;
    }
    expect(last).toBe(1);
  });

  it('is fewer under fewer drops and keeps its share under reduced motion', () => {
    const at = (births: RainBirths) => rainFieldNow(rain, births, 0.3, loopSec)[2];
    expect(at({ ...BIRTHS_WHOLE, countK: 0.25 })).toBeCloseTo(0.5, 9);
    expect(at({ ...BIRTHS_WHOLE, countK: 2.5 })).toBe(1);
    expect(at({ ...BIRTHS_WHOLE, reduced: true })).toBeCloseTo(RAIN_FIELD.reduced, 9);
  });

  it('closes the loop: a whole number of turns, the same turn at the loop\'s two ends, outward in between', () => {
    const turns = fieldTurns(loopSec);
    expect(Number.isInteger(turns)).toBe(true);
    expect(turns).toBeGreaterThanOrEqual(1);
    expect(rainFieldNow(rain, BIRTHS_WHOLE, 0, loopSec)[3]).toBeCloseTo(0, 9);
    const near = rainFieldNow(rain, BIRTHS_WHOLE, 1 - 1e-9, loopSec)[3];
    expect(Math.min(near, 1 - near)).toBeLessThan(1e-6);
    expect(rainFieldNow(rain, BIRTHS_WHOLE, 0.1 / turns, loopSec)[3]).toBeCloseTo(0.1, 9);
  });
});
