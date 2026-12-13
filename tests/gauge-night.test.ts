// THE GAUGE BY NIGHT (the lead's ruling D805 of Dec 12, 2026, 9:20 PM MT: the pale body's own light about 8 times by night, the needle held to its amber).
// Lines of the small things' builder, Dec 12, 2026 (src/world/small/index.ts, `gaugeNightFill`; settings: GAUGE_NIGHT).

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { gaugeNightFill } from '../src/world/small/index';
import { FROST, GAUGE_NIGHT, NIGHT_LINE, ONE_DRAW } from '../src/world/small/settings';

describe("the gauge's pale body by night", () => {
  it("is the frost's own fill from the horizon up, exactly, so the day's gauge is the one that was measured against the picture", () => {
    for (const sunDeg of [0, 0.01, 12, 60, undefined]) expect(gaugeNightFill(sunDeg)).toEqual([...FROST.fill]);
  });

  it('stands 8 times at full night, by the height of the sun as the night line goes, with no step', () => {
    expect(GAUGE_NIGHT).toEqual({ code: 'gauge', fill: 8 });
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
    expect(text).toContain('if (code === GAUGE_NIGHT.code) { const fill = gaugeNightFill(pass.shared.light?.sunAltitudeDeg as number); dressed.forEach((one) => one?.dress.milkLight(FROST.bright, FROST.cover, FROST.sun, 0, fill)); }');
    // The needle wears the one draw's colour and none of its pale mass (ONE_DRAW.amber), so the lift is the band's and the lines'.
    expect(ONE_DRAW.amber[0]).toBe(0);
    expect(text).toContain('], [GAUGE.lineLook, J.amber, GAUGE.plateLook]);');
  });
});
