// THE GAUGE BY NIGHT (the lead's ruling D805 of Dec 12, 2026, 9:20 PM MT: the pale body's own light about 8 times by night, the needle held to its amber).
// Lines of the small things' builder, Dec 12, 2026 (src/world/small/index.ts, `gaugeNightFill`; settings: GAUGE_NIGHT).
// THE GAUGE AS GLASS BY NIGHT (the lead's ruling D930 of Dec 13, 2026, 12:50 AM MT; fault row 502): 16 times, the lines' and the plates' looks and a warm tint by night.

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { gaugeNightFill, gaugeNightLook, gaugeNightTint } from '../src/world/small/index';
import { FROST, GAUGE, GAUGE_NIGHT, NIGHT_LINE, ONE_DRAW } from '../src/world/small/settings';

describe("the gauge's pale body by night", () => {
  it("is the frost's own fill from the horizon up, exactly, so the day's gauge is the one that was measured against the picture", () => {
    for (const sunDeg of [0, 0.01, 12, 60, undefined]) expect(gaugeNightFill(sunDeg)).toEqual([...FROST.fill]);
  });

  it('stands 16 times at full night, by the height of the sun as the night line goes, with no step', () => {
    expect(GAUGE_NIGHT).toEqual({ code: 'gauge', fill: 16, line: [1, 0], plate: [0.1, 0], tint: [1, 0.85, 0.6], tintDay: [1, 1, 1] });
    const lit = FROST.fill.findIndex((share) => share > 0);
    expect(lit).toBeGreaterThanOrEqual(0);
    for (const sunDeg of [NIGHT_LINE.fullDeg, -20, -90]) expect(gaugeNightFill(sunDeg)).toEqual(FROST.fill.map((share) => share * GAUGE_NIGHT.fill));
    // Dusk, the sun 3 degrees under: half way.
    expect(gaugeNightFill(NIGHT_LINE.fullDeg / 2)[lit]).toBeCloseTo(FROST.fill[lit] * (1 + (GAUGE_NIGHT.fill - 1) / 2), 12);
    let last: number = FROST.fill[lit];
    for (let n = 1; n <= 60; n += 1) {
      const now = gaugeNightFill((NIGHT_LINE.fullDeg * n) / 60)[lit];
      expect(now).toBeGreaterThan(last);
      expect(now - last).toBeLessThan((FROST.fill[lit] * GAUGE_NIGHT.fill) / 50);
      last = now;
    }
  });

  it('is told to the gauge alone, each draw, and leaves the needle no pale mass to lift', () => {
    const text = readFileSync('src/world/small/index.ts', 'utf8');
    expect(text).toContain('if (code === GAUGE_NIGHT.code) { const fill = gaugeNightFill(pass.shared.light?.sunAltitudeDeg as number), tint = gaugeNightTint(pass.shared.light?.sunAltitudeDeg as number); dressed.forEach((one) => one?.dress.milkLight(FROST.bright, FROST.cover, FROST.sun, 0, fill, tint)); }');
    // The needle wears the one draw's colour and none of its pale mass (ONE_DRAW.amber), so the lift is the band's and the lines'.
    expect(ONE_DRAW.amber[0]).toBe(0);
    expect(text).toContain('], [GAUGE.lineLook, J.amber, GAUGE.plateLook]);');
  });

  it('keeps the day\'s looks and no tint from the horizon up, exactly', () => {
    for (const sunDeg of [0, 0.01, 12, 60, undefined]) {
      expect(gaugeNightTint(sunDeg)).toEqual([1, 1, 1]);
      // The very look handed in, not a copy of it.
      for (const [key, look] of [['gauge', GAUGE.lineLook], ['needle', ONE_DRAW.amber], ['gauge-plate', GAUGE.plateLook]] as const) expect(gaugeNightLook(key, look, sunDeg)).toBe(look);
    }
  });

  it('goes to the night\'s lines, plates and tint by the height of the sun, with no step, and leaves the needle its own look', () => {
    for (const sunDeg of [NIGHT_LINE.fullDeg, -20, -90]) {
      expect(gaugeNightTint(sunDeg)).toEqual([...GAUGE_NIGHT.tint]);
      expect(gaugeNightLook('gauge', GAUGE.lineLook, sunDeg)).toEqual([...GAUGE_NIGHT.line]);
      expect(gaugeNightLook('gauge-plate', GAUGE.plateLook, sunDeg)).toEqual([...GAUGE_NIGHT.plate]);
      expect(gaugeNightLook('needle', ONE_DRAW.amber, sunDeg)).toBe(ONE_DRAW.amber);
    }
    // Dusk, the sun 3 degrees under: half way.
    const half = NIGHT_LINE.fullDeg / 2;
    expect(gaugeNightTint(half)[2]).toBeCloseTo((GAUGE_NIGHT.tintDay[2] + GAUGE_NIGHT.tint[2]) / 2, 12);
    expect(gaugeNightLook('gauge', GAUGE.lineLook, half)[0]).toBeCloseTo((GAUGE.lineLook[0] + GAUGE_NIGHT.line[0]) / 2, 12);
    expect(gaugeNightLook('gauge-plate', GAUGE.plateLook, half)[0]).toBeCloseTo((GAUGE.plateLook[0] + GAUGE_NIGHT.plate[0]) / 2, 12);
    let last = gaugeNightLook('gauge', GAUGE.lineLook, 0)[0];
    for (let n = 1; n <= 60; n += 1) {
      const now = gaugeNightLook('gauge', GAUGE.lineLook, (NIGHT_LINE.fullDeg * n) / 60)[0];
      expect(now).toBeGreaterThan(last);
      expect(now - last).toBeLessThan(GAUGE_NIGHT.line[0] / 50);
      last = now;
    }
  });

  it('names the day\'s tint on the gauge\'s one dress, which is what makes the night\'s tint live (the glass tints only a dress that names one), and tells the looks each frame', () => {
    const text = readFileSync('src/world/small/index.ts', 'utf8');
    expect(text).toContain('return joined({ ...pale, ...(pale.milk ? { milk: { ...pale.milk, tint: GAUGE_NIGHT.tintDay } } : {}), absorbPerM:');
    expect(text).toContain('looks.push(code === GAUGE_NIGHT.code ? gaugeNightLook(piece.key, look, moment.sunDeg as number) : look);');
    expect(readFileSync('src/world/glass/dress.ts', 'utf8')).toContain('if (tint && own.uMilkTint)');
  });

  it('draws the edge line 0.014 and the ticks 0.012 of the span', () => {
    expect(GAUGE.tube).toBe(0.014);
    expect(GAUGE.tickTube).toBe(0.012);
  });
});
