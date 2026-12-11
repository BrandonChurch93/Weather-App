import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RAIN } from '../src/world/weather/settings';
import { sweepBornX, sweepNow } from '../src/world/weather/births';
import { rainUniforms, updateRainWeather } from '../src/world/weather/setup';
import { RAIN_VERT } from '../src/world/weather/shaders';

// The hurricane's sweep (MOTION 3.20: "the densest shaft sweeps along beneath the arm once per loop"), a first form:
// gathered and not added, by the share of the loop each drop is born on.
const WIDE = RAIN.areaM[0], MID = RAIN.areaMidM[0];
const on = sweepNow(RAIN.sweep.kind), lineAt = (born: number) => MID + (born * RAIN.sweep.turns - Math.floor(born * RAIN.sweep.turns) - 0.5) * WIDE;

describe('the hurricane\'s sweep', () => {
  it('stands for the hurricane alone, and moves no drop of another kind', () => {
    expect(RAIN.sweep.kind).toBe('hurricane');
    expect(on[0]).toBeCloseTo(1 - 1 / RAIN.sweep.rateK, 9);
    expect(on[1]).toBeCloseTo(RAIN.sweep.wide * WIDE, 9);
    for (const kind of ['heavy_rain', 'tornado', 'rain', null, undefined]) {
      expect(sweepNow(kind)[0]).toBe(0);
      for (const x of [-0.2, -0.05, 0.11]) expect(sweepBornX(x, 0.3, sweepNow(kind))).toBe(x);
    }
  });

  it('goes along the width once a loop, and a drop keeps one place for every loop', () => {
    expect(Math.abs(RAIN.sweep.turns)).toBe(1);
    expect(lineAt(0.25) - lineAt(0)).toBeCloseTo(Math.sign(RAIN.sweep.turns) * WIDE / 4, 9);
    // The line's place is the slot's own share of the loop: no clock is read, so the place is the same in every loop.
    for (const born of [0, 0.2, 0.5, 0.93]) expect(sweepBornX(lineAt(born), born, on)).toBeCloseTo(lineAt(born), 9);
  });

  it('stands the births on the line as many times denser as its setting, and never folds one drop past another', () => {
    const born = 0.5, line = lineAt(born), step = 1e-4;
    expect((2 * step) / (sweepBornX(line + step, born, on) - sweepBornX(line - step, born, on))).toBeCloseTo(RAIN.sweep.rateK, 2);
    let last = -Infinity;
    for (let i = -99; i <= 99; i++) { const place = sweepBornX(line + (i / 100) * WIDE / 2, born, on); expect(place).toBeGreaterThan(last); last = place; }
  });

  it('draws every drop toward the line and none past it, so none is born outside the area', () => {
    for (const born of [0, 0.25, 0.5, 0.999]) {
      const line = lineAt(born);
      for (let i = -100; i <= 100; i++) {
        const x = MID + (i / 100) * WIDE / 2, place = sweepBornX(x, born, on);
        expect(Math.abs(place - line)).toBeLessThanOrEqual(Math.abs(x - line));
        expect(Math.sign(place - line)).toBe(Math.sign(x - line));
        expect(Math.abs(place - MID)).toBeLessThanOrEqual(WIDE / 2 + 1e-12);
      }
    }
  });

  it('is read by the rain\'s own vertex text through one uniform, written from the frame\'s kind', () => {
    expect(RAIN_VERT).toContain('uniform vec3 uSweep;');
    expect(RAIN_VERT).toContain('born.x -= openBy * sweepDraw(born.x, aSlot.x);');
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    expect(u.uSweep.value.x).toBe(0);
    updateRainWeather(u, undefined, { bars: 0, loopSeconds: 8, kind: RAIN.sweep.kind });
    expect(u.uSweep.value.toArray()).toEqual([...on]);
    updateRainWeather(u, undefined, { bars: 0, loopSeconds: 8, kind: 'heavy_rain' });
    expect(u.uSweep.value.x).toBe(0);
    expect(readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8')).toContain('loopSeconds: loopSec, kind: frame.air.kind, reducedMotion');
  });
});
