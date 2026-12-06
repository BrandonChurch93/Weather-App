// The night's own ground (fault 91): the day's formula falls with the twilight to nothing, so the night sky has a
// ground of its own as named settings. It is exactly nothing while the sun is over the end of civil twilight, it
// comes in without a step, and it reaches the picture after everything else in the sky's body.
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { NIGHT } from '../src/world/sky/constants';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const share = (sunSine: number): number => 1 - smooth(NIGHT.full, NIGHT.from, sunSine);
const kinds = showcase.kinds as unknown as Record<string, { testTime: string; headingDeg: number }>;

describe('the night sky\'s own ground', () => {
  it('comes in between the ends of civil and of astronomical twilight', () => {
    expect(NIGHT.from).toBeCloseTo(Math.sin(-6 * RAD), 3);
    expect(NIGHT.full).toBeCloseTo(Math.sin(-18 * RAD), 3);
  });

  it('is exactly nothing at the end of civil twilight and over it, and whole from the end of astronomical twilight', () => {
    for (const s of [NIGHT.from, NIGHT.from + 1e-6, -0.05, 0, 0.3, 1]) expect(share(s)).toBe(0);
    for (const s of [NIGHT.full, NIGHT.full - 1e-6, -0.5, -1]) expect(share(s)).toBe(1);
  });

  it('is nothing in every kind whose sun is over the end of civil twilight', () => {
    let day = 0;
    for (const kind of Object.values(kinds)) {
      const sun = sunInStage(Date.parse(kind.testTime), SHOWCASE_PLACE, kind.headingDeg);
      if (sun.altitudeDeg > -6) { day += 1; expect(share(sun.direction[1])).toBe(0); }
    }
    expect(day).toBeGreaterThan(10);
  });

  it('has no step in time: a minute of the sun moves it by less than a thirtieth of itself', () => {
    // The sun sinks at most a quarter of a degree a minute; the steepest minute of the way in is its middle.
    let most = 0;
    for (let deg = -19; deg < -5; deg += 0.01) most = Math.max(most, Math.abs(share(Math.sin((deg - 0.25) * RAD)) - share(Math.sin(deg * RAD))));
    expect(most).toBeLessThan(1 / 30);
    expect(share(Math.sin(-6.25 * RAD))).toBeLessThan(0.002);
  });

  it('is dark overhead and brighter on the horizon, bluest of all, and small beside the day', () => {
    for (let i = 0; i < 3; i += 1) {
      expect(NIGHT.zenith[i]).toBeGreaterThan(0);
      expect(NIGHT.horizon[i]).toBeGreaterThan(NIGHT.zenith[i]);
      expect(NIGHT.glow[i]).toBeGreaterThan(0);
      expect(NIGHT.horizon[i] + NIGHT.glow[i]).toBeLessThan(0.05);
    }
    for (const c of [NIGHT.zenith, NIGHT.horizon, NIGHT.glow]) { expect(c[2]).toBeGreaterThan(c[1]); expect(c[1]).toBeGreaterThan(c[0]); }
    expect(NIGHT.bandUp).toBeGreaterThan(0);
    expect(NIGHT.glowUp).toBeGreaterThan(0);
    expect(NIGHT.glowUp).toBeLessThan(NIGHT.bandUp);
  });

  it('lays most of the glow as a thin line on the horizon, about a degree high', () => {
    expect(NIGHT.glowLine).toBeGreaterThan(0.5);
    expect(NIGHT.glowLine).toBeLessThan(1);
    expect(Math.asin(NIGHT.glowLineUp) / RAD).toBeGreaterThan(0.5);
    expect(Math.asin(NIGHT.glowLineUp) / RAD).toBeLessThan(1.5);
    expect(NIGHT.glowLineUp).toBeLessThan(NIGHT.glowUp / 4);
    // The glow two degrees up is under half of the glow on the horizon; eight degrees up, about a tenth.
    const low = (deg: number): number => { const h = Math.sin(deg * RAD); return NIGHT.glowLine * Math.exp(-h / NIGHT.glowLineUp) + (1 - NIGHT.glowLine) * Math.exp(-h / NIGHT.glowUp); };
    expect(low(0)).toBeCloseTo(1, 9);
    expect(low(2)).toBeLessThan(0.5);
    expect(low(8)).toBeLessThan(0.16);
  });

  it('has its stronger side on the right of the view and little of it on the left', () => {
    const side = (deg: number): number => Math.exp(-NIGHT.glowTight * (1 - Math.cos((deg - NIGHT.glowBearingDeg) * RAD)));
    expect(NIGHT.glowBearingDeg).toBeGreaterThan(0);
    expect(side(30)).toBeGreaterThan(0.8);
    expect(side(-30)).toBeLessThan(0.1);
    expect(side(30) / side(-30)).toBeGreaterThan(8);
  });

  it('is written once, with held maths, and added last in the body of the sky', () => {
    expect(SKY).toContain('vec3 skyNight(vec3 up){');
    expect(SKY).toContain('float share = 1.0 - smoothstep(');
    expect(SKY).toContain('float h = max(up.y, 0.0);');
    expect(SKY).toContain('safeNormalize2(up.xz)');
    expect(SKY.split('skyNight(').length - 1).toBe(2);
    expect(SKY).toContain('* foot + night, cloud.a);');
    const body = SKY.slice(SKY.indexOf('vec3 skyNight(vec3 up){'), SKY.indexOf('vec3 skyMany('));
    expect(body).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(|uCloud|uBreak/);
  });
});
