// The night side's faint shade (LAB; the lead's D1455 and D1480; kit/FAULTS.md rows 628 and 635): a Map cloud whose
// frame's sun is down holds its bright lines down and takes a fill of the night's, and the land's relief keeps a share
// of its shade on the night side, with no step in the frame where the sun crosses the horizon.
import { describe, expect, it } from 'vitest';
import { glassFrag } from '../src/world/glass/shaders';
import { cloudNight } from '../src/world/land/clouds';
import { landSunOver, sunOverStage } from '../src/world/land/night';
import { CLOUD_NIGHT, CLOUD_NIGHT_FILL, CLOUD_NIGHT_FULL_DEG, CLOUD_NIGHT_RIM, MAP_CLOUDS, NIGHT, NIGHT_RELIEF } from '../src/world/land/settings';

/** A number as the program's text writes it. */
const written = (n: number): string => (Number.isInteger(n) ? n.toFixed(1) : String(n));

describe("the night side's faint shade", () => {
  it('a cloud is wholly in the night just under the line, wholly out of it at the day side, and between by one way', () => {
    expect(cloudNight(CLOUD_NIGHT.fromDeg, CLOUD_NIGHT)).toBe(1);
    expect(cloudNight(-40, CLOUD_NIGHT)).toBe(1);
    expect(cloudNight(CLOUD_NIGHT.toDeg, CLOUD_NIGHT)).toBe(0);
    expect(cloudNight(73.7, CLOUD_NIGHT)).toBe(0);
    let last = 1;
    for (let deg = CLOUD_NIGHT.fromDeg; deg <= CLOUD_NIGHT.toDeg; deg += 0.25) { const now = cloudNight(deg, CLOUD_NIGHT); expect(now).toBeLessThanOrEqual(last); last = now; }
    // No step where the sun crosses the horizon: a tenth of a degree moves it by little.
    expect(Math.abs(cloudNight(0.05, CLOUD_NIGHT) - cloudNight(-0.05, CLOUD_NIGHT))).toBeLessThan(0.01);
  });
  it('the numbers are the named ones: the day side from its own stop, the lines held down, the fill no second day', () => {
    expect(CLOUD_NIGHT).toEqual({ fromDeg: CLOUD_NIGHT_FULL_DEG, toDeg: NIGHT.dayDeg, rim: CLOUD_NIGHT_RIM, fill: CLOUD_NIGHT_FILL });
    expect(MAP_CLOUDS.cloud.night).toBe(CLOUD_NIGHT);
    expect(MAP_CLOUDS.cell.night).toBeNull();
    expect(CLOUD_NIGHT.fromDeg).toBeLessThan(0);
    expect(CLOUD_NIGHT.fromDeg).toBeGreaterThan(NIGHT.bandEndDeg);
    expect(CLOUD_NIGHT.rim).toBeGreaterThan(0);
    expect(CLOUD_NIGHT.rim).toBeLessThan(1);
    // Less of the sea's share than of the zenith's: the undersides stand darker than by day's fill.
    expect(CLOUD_NIGHT.fill[2]).toBeLessThan(CLOUD_NIGHT.fill[0]);
  });
  it("the relief's shade in the slab top's light is written with the named numbers, and by one line for a sun up or down", () => {
    const text = glassFrag(0, false, 'solid', false, { small: true, slabTop: true, slabLight: true });
    const r = NIGHT_RELIEF;
    expect(text).toContain(`float stLitRaw = mix(1.0, stSlope, max(smoothstep(0.0, ${written(r.sunUp)}, L.sunDir.y), mix(${written(r.least)}, 1.0, smoothstep(${written(r.fromShare)}, ${written(r.toShare)}, stLight.a))));`);
    // No fork on the sun's sign is left in the shade: that fork was the step.
    expect(text).not.toContain('float stLitRaw = L.sunDir.y > 0.0 ?');
    expect(r.fromShare).toBe(NIGHT.line[3]);
    expect(r.toShare).toBe(NIGHT.pink[3]);
    expect(r.least).toBeGreaterThan(0);
    expect(r.least).toBeLessThan(1);
    expect(r.sunUp).toBeGreaterThan(0);
  });

  it("a cloud's night goes by the sun over its own place: the land on a renderer names it, none where no land has", () => {
    const one = {}, other = {};
    expect(Number.isNaN(sunOverStage(one, 0, 0))).toBe(true);
    // West of the stage's middle the sun is still up, east of it down (a land's own answer stands in).
    landSunOver(one, (x) => (x < 0 ? 12 : -6));
    expect(sunOverStage(one, -1, 0)).toBe(12);
    expect(sunOverStage(one, 1, 0)).toBe(-6);
    expect(Number.isNaN(sunOverStage(other, -1, 0))).toBe(true);
    // The same cloud kind is the day's over the day side and the night's over the night side in one frame.
    expect(cloudNight(sunOverStage(one, -1, 0), CLOUD_NIGHT)).toBe(0);
    expect(cloudNight(sunOverStage(one, 1, 0), CLOUD_NIGHT)).toBe(1);
  });
});
