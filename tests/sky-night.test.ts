// The night's own ground (fault 91): the day's formula falls with the twilight to nothing, so the night sky has a
// ground of its own as named settings. It is exactly nothing while the sun is over the end of civil twilight, it
// comes in without a step, and it reaches the picture after everything else in the sky's body.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { DUSK, FILL, NIGHT, NIGHT_FLOOR } from '../src/world/sky/constants';
import { exposureOf, fills, nightAround, nightFloorLift, nightOverhead, nightRing, nightSea, nightShare } from '../src/world/sky/air';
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
    expect(SKY).toContain('float skyNightOwn(){ return 1.0 - smoothstep(');
    expect(SKY).toContain('float skyNightShare(){ return max(skyNightOwn(), uDusk); }');
    expect(SKY).toContain('float share = skyNightShare();');
    expect(SKY).toContain('float h = max(up.y, 0.0);');
    expect(SKY).toContain('safeNormalize2(up.xz)');
    expect(SKY.split('skyNight(').length - 1).toBe(2);
    expect(SKY).toContain('* foot + night, cloud.a);');
    const body = SKY.slice(SKY.indexOf('vec3 skyNight(vec3 up){'), SKY.indexOf('vec3 skyMany('));
    expect(body).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(|uCloud|uBreak/);
  });
});
describe('what stands before the night\'s ground hides it and sends the ground\'s own light', () => {
  it('lets the sky\'s cloud hide the ground by its cover and send the mean of the ground in its place', () => {
    expect(SKY).toMatch(/vec3 around = skyNightShare\(\) \* vec3\([0-9.e-]+, [0-9.e-]+, [0-9.e-]+\);/);
    // A deck shut all round (DECK_SHUT) shades that light by its under side's relief; every other kind takes it whole.
    expect(SKY).toMatch(/night = mix\(night, around \* [0-9.]+ \* relief, cloud\.a \* uNightCloud\.x\);/);
    expect(SKY).toContain('vec3 relief = uNightCloud.y > 0.0 ? skyDeckRelief(up, soft) : vec3(1.0);');
    // A clear kind shows no cloud by night, a part clouded kind a share, every other kind the whole.
    for (const k of ['clear_night', 'stars', 'full_moon', 'sunny']) expect(NIGHT.clearKinds).toContain(k);
    for (const k of ['thunderstorm', 'cloudy', 'rain', 'fog']) { expect(NIGHT.clearKinds).not.toContain(k); expect(NIGHT.partKinds).not.toContain(k); }
    expect(NIGHT.partCloud).toBeGreaterThan(0);
    expect(NIGHT.partCloud).toBeLessThan(1);
    expect(NIGHT.cloudLit).toBeGreaterThanOrEqual(1); // lit from below: never a black shape on the sky
    expect(NIGHT.cloudLit).toBeLessThanOrEqual(10); // the amplification measured over a town
  });

  it('takes the mean of the ground between its zenith and its brightest place', () => {
    const m = /vec3 around = skyNightShare\(\) \* vec3\(([0-9.e-]+), ([0-9.e-]+), ([0-9.e-]+)\);/.exec(SKY)!;
    for (let i = 0; i < 3; i += 1) {
      expect(Number(m[i + 1])).toBeGreaterThan(NIGHT.zenith[i]!);
      expect(Number(m[i + 1])).toBeLessThan(NIGHT.horizon[i]! + NIGHT.glow[i]!);
    }
  });

  it('draws the fog\'s veil by the haze over a clear night\'s only, so a clear night keeps its fitted ground', () => {
    expect(SKY).toMatch(/night = mix\(night, around \* [0-9.]+, 1\.0 - exp\(-max\(uHaze - vec3\([0-9.e-]+, [0-9.e-]+, [0-9.e-]+\), vec3\(0\.0\)\) \* skyHazeMass\(up\.y\)\)\);/);
    expect(NIGHT.fogLit).toBeGreaterThan(0.5);
    expect(NIGHT.fogLit).toBeLessThanOrEqual(1);
  });

  it('is nothing by day: both mixes run on the night\'s share alone', () => {
    const body = SKY.slice(SKY.indexOf('vec3 night = skyNight(up);'), SKY.indexOf('* foot + night, cloud.a);'));
    expect(body.split('skyNightShare()').length - 1).toBe(1);
    expect(body).not.toMatch(/uSunCol|uSunSeen|uSunBand/);
  });
});

describe('the night\'s own light in the fills: overhead, the horizon\'s ring and the sea (Q54, Q55 a)', () => {
  const H = SHOWCASE_PLACE.heightM;
  const luma = (c: readonly number[]): number => 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;

  it('reads the night\'s share as the shader does: nothing over 6 degrees under, whole from 18 under', () => {
    for (const alt of [60, 10, 0, -3, -5.9]) expect(nightShare(alt)).toBe(0);
    expect(nightShare(-6)).toBeLessThan(1e-6);
    for (const alt of [-18, -21, -40, -90]) expect(nightShare(alt)).toBe(1);
    for (const alt of [-8, -12, -16]) expect(nightShare(alt)).toBeCloseTo(share(Math.sin(alt * RAD)), 12);
    expect(nightShare(-9)).toBeLessThan(nightShare(-12));
  });

  it('gives the sky overhead and the horizon\'s ring the ground\'s mean over their own heights at full night', () => {
    const f = fills(-21, H);
    for (let i = 0; i < 3; i += 1) {
      expect(f.zenith[i]!).toBeGreaterThanOrEqual(nightOverhead[i]!);
      expect(f.zenith[i]!).toBeLessThan(nightOverhead[i]! * 1.01);
      expect(f.horizon[i]!).toBeGreaterThanOrEqual(nightRing[i]!);
      expect(f.horizon[i]!).toBeLessThan(nightRing[i]! * 1.01);
      expect(nightOverhead[i]!).toBeLessThan(nightAround[i]!);
      expect(nightRing[i]!).toBeGreaterThan(nightAround[i]!);
      expect(Math.abs(fills(-30, H).zenith[i]! / f.zenith[i]! - 1)).toBeLessThan(1e-4);
    }
  });

  it('lights the sea by those two by the day\'s albedo and the day\'s shares, NIGHT.seaLit times over', () => {
    const f = fills(-21, H);
    expect(NIGHT.seaLit).toBeGreaterThanOrEqual(1);
    for (let i = 0; i < 3; i += 1) {
      expect(nightSea[i]!).toBeCloseTo(FILL.seaAlbedo * NIGHT.seaLit * (0.75 * nightOverhead[i]! + 0.25 * nightRing[i]!), 15);
      expect(f.seaUp[i]!).toBe(nightSea[i]!);
    }
  });

  it('never lets a fill stand under the night\'s own, at any sun height: no dip in the twilight', () => {
    const night = fills(-40, H);
    for (let alt = 10; alt >= -30; alt -= 0.5) {
      const f = fills(alt, H);
      for (let i = 0; i < 3; i += 1) {
        expect(f.zenith[i]!).toBeGreaterThanOrEqual(nightOverhead[i]!);
        expect(f.horizon[i]!).toBeGreaterThanOrEqual(nightRing[i]!);
        expect(f.seaUp[i]!).toBeGreaterThanOrEqual(night.seaUp[i]! * (1 - 1e-6));
      }
    }
  });

  it('falls from sunset into the night without rising again: the sea\'s light never grows as the sun sinks', () => {
    let last = Infinity;
    for (let alt = 0; alt >= -30; alt -= 0.5) {
      const now = luma(fills(alt, H).seaUp);
      // Row 619 (lab): while the night's floor comes in (NIGHT_FLOOR.comeDeg) it may take the sea up by a hundredth
      // in half a degree (MEASURED 1.0137 at most, at 3.5 under); outside that span it never grows.
      const coming = alt < NIGHT_FLOOR.comeDeg[0] && alt >= NIGHT_FLOOR.comeDeg[1];
      expect(now).toBeLessThanOrEqual(last * (coming ? 1.015 : 1));
      last = now;
    }
  });

  it('shows the night\'s floor at its night level from NIGHT_FLOOR.comeDeg[1] down, and leaves day, Snow\'s hour and night alone (row 619, lab)', () => {
    const level = DUSK.fallDeg[1], [from, whole] = NIGHT_FLOOR.comeDeg;
    for (const alt of [60, 7.54, 0, -1.776, from, level, -13.46, -30]) expect(nightFloorLift(alt)).toBe(1);
    const night = nightOverhead[0]! * exposureOf(level);
    for (let alt = whole; alt >= level; alt -= 0.25) expect((nightOverhead[0]! * nightFloorLift(alt) * exposureOf(alt)) / night).toBeCloseTo(1, 9);
    let last = 1;
    for (let alt = from - 0.1; alt > whole; alt -= 0.1) {
      const shown = (nightOverhead[0]! * nightFloorLift(alt) * exposureOf(alt)) / night;
      expect(nightFloorLift(alt)).toBeGreaterThan(1);
      expect(shown).toBeLessThanOrEqual(1 + 1e-9);
      last = shown;
    }
    expect(last).toBeGreaterThan(0.97);
  });

  it('leaves the day\'s fills as they were, to the bit, while the day\'s light is over the night\'s', () => {
    const src = readFileSync(new URL('../src/world/sky/air.ts', import.meta.url), 'utf8');
    expect(src).toContain('Math.max(v, nightOverhead[i]! * lift)');
    expect(src).toContain('Math.max(v, nightRing[i]! * lift)');
    expect(src).toContain('Math.max(v, nightSea[i]! * lift)');
    for (const alt of [60, 20, 4, 0]) {
      const f = fills(alt, H);
      for (let i = 0; i < 3; i += 1) {
        expect(f.zenith[i]!).toBeGreaterThan(nightOverhead[i]! * 5);
        expect(f.seaUp[i]!).toBeGreaterThan(fills(-40, H).seaUp[i]! * 5);
      }
    }
  });

  it('keeps the night\'s fill out of the sky\'s own cloud: the ring it reads is the day\'s, held at nothing or more', () => {
    expect(SKY).toMatch(/vec3 ringDay = max\(uHorizonLight - skyNightShare\(\) \* vec3\([0-9.e-]+, [0-9.e-]+, [0-9.e-]+\), vec3\(0\.0\)\);/);
    const cloud = SKY.slice(SKY.indexOf('vec3 ringDay = '), SKY.indexOf('// The low veil (D140)'));
    expect(cloud.split('uHorizonLight').length - 1).toBe(1);
    expect(cloud.split('ringDay').length - 1).toBeGreaterThanOrEqual(5);
  });

  it('adds exactly nothing while the sun is over the end of civil twilight', () => {
    expect(nightShare(-5.9)).toBe(0);
    expect(nightShare(20)).toBe(0);
  });

  it('stands at full night at the water\'s old floor or over it, so the floor can go (Q54)', () => {
    const ratio = luma(fills(-21, H).seaUp) / luma(fills(0, H).seaUp);
    expect(ratio).toBeGreaterThanOrEqual(0.045);
    expect(ratio).toBeLessThan(0.2);
  });
});
