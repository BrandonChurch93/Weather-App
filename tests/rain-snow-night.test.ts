// The falling flake by night. Its cream body was fit at Snow's own hour (dawn, the sun just under the horizon); by
// night the picture's exposure is several times that hour's and the light is less blue, so the flakes stood yellow
// and as bright as at their hour over a dark sky. Under the fit's sun height the frost's light falls as the exposure
// rises and its body keeps more of the light's own colour; at the fit's height and over, both are as fit, to the bit.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../src/core/config';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { lightOf } from '../src/world/light/frame';
import { exposureOf } from '../src/world/sky/air';
import { flakeNight } from '../src/world/weather/parts';
import { SNOW } from '../src/world/weather/settings';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const frost = SNOW.glass.frost;
const sunAt = (iso: string): number => lightOf({ worldMs: Date.parse(iso), place: { id: 'first', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 } as never, camera: { headingDeg: 0 } }).sunAltitudeDeg;

describe('the flake by night', () => {
  it('is as fit, to the bit, at Snow\'s own hour and at every higher sun', () => {
    expect(frost.night).toEqual({ fitSunDeg: -2, fall: 0.75, white: 1 });
    const own = sunAt((config.kinds as unknown as Record<string, { testTime: string }>).snow!.testTime);
    expect(own).toBeGreaterThan(frost.night.fitSunDeg); expect(own).toBeLessThan(0);
    for (const sunDeg of [own, frost.night.fitSunDeg, 0, 7.5, 28, 73]) {
      const now = flakeNight(sunDeg);
      expect(now.bright).toBe(frost.bright); expect(now.tint).toEqual([...frost.tint]);
    }
  });

  it('under the fit\'s height loses light as the exposure rises and keeps more of the light\'s own colour, step by step', () => {
    let before = flakeNight(frost.night.fitSunDeg);
    for (const sunDeg of [-4, -6, -9, -13.46, -20]) {
      const now = flakeNight(sunDeg), share = exposureOf(frost.night.fitSunDeg) / exposureOf(sunDeg);
      expect(share).toBeLessThan(1);
      expect(now.bright).toBeCloseTo(frost.bright * share ** frost.night.fall, 12);
      expect(now.bright).toBeLessThan(before.bright);
      // The body's blue comes up to the white's and its red and green down to it: never past it.
      expect(now.tint[2]).toBeGreaterThan(before.tint[2]); expect(now.tint[2]).toBeLessThan(frost.night.white);
      expect(now.tint[0]).toBeLessThan(before.tint[0]); expect(now.tint[0]).toBeGreaterThan(frost.night.white);
      before = now;
    }
    // Full night: the exposure rises no more, and neither does the fall. The light is under half the hour's and over a fifth of it.
    const night = flakeNight(-55), deep = flakeNight(-80);
    expect(deep).toEqual(night);
    expect(night.bright / frost.bright).toBeGreaterThan(0.2); expect(night.bright / frost.bright).toBeLessThan(0.5);
    // The picture's light on the flake (exposure times its light): under the hour's own at every hour of the night.
    for (const sunDeg of [-6, -13.46, -30, -55]) expect(flakeNight(sunDeg).bright * exposureOf(sunDeg)).toBeLessThan(frost.bright * exposureOf(frost.night.fitSunDeg) * 2.5);
  });

  it('is handed to the falling flake and the grain alone, through the glass\'s own word: the driven fleck is as it stood', () => {
    const drawer = readFileSync('src/world/weather/parts.ts', 'utf8'), dress = readFileSync('src/world/glass/dress.ts', 'utf8');
    expect(drawer).toContain("if (typeof make !== 'number') { const night = flakeNight(lightOf(pass.frame).sunAltitudeDeg, make === 'far' ? SNOW.gap.fleck.fall : undefined), k = make === 'far' ? SNOW.gap.fleck.light : 1, fill = SNOW.glass.frost.fill; dress.milkLight(night.bright * k, SNOW.glass.frost.cover, SNOW.glass.frost.sun, 0, k === 1 ? fill : [fill[0] * k, fill[1] * k, fill[2] * k], night.tint); }");
    expect(dress).toContain('if (tint && own.uMilkTint) {');
    // No lamp and no clock: the sun's height of the frame's own light.
    expect(drawer.match(/flakeNight\(/g)!.length).toBe(2);
  });
});
