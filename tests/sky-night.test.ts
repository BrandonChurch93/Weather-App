// The night's own ground (fault 91): the day's formula falls with the twilight to nothing, so the night sky has a
// ground of its own as named settings. It is exactly nothing while the sun is over the end of civil twilight, it
// comes in without a step, and it reaches the picture after everything else in the sky's body.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { DUSK, EXPOSURE_CURVE, FILL, NIGHT, NIGHT_HELD } from '../src/world/sky/constants';
import { airLit, duskShare, exposureOf, fills, nightAround, nightCourse, nightFloorHeld, nightHold, nightHue, nightMeet, nightOverhead, nightRing, nightSea, nightShare, nightShareOf } from '../src/world/sky/air';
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
    expect(SKY).toContain('float skyNightShare(){ return max(max(skyNightOwn(), uDusk), uNightHeld); }');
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
      expect(now).toBeLessThanOrEqual(last);
      last = now;
    }
  });

  it('leaves the day\'s fills as they were, to the bit, while the day\'s light is over the night\'s', () => {
    const src = readFileSync(new URL('../src/world/sky/air.ts', import.meta.url), 'utf8');
    // Restated with the lab's lit row (AIR_HELD.lit): the day's part is times lit, and lit is exactly 1 with no kind
    // named, at every height of the sun, so the fills this test reads are the day's own, to the bit.
    expect(src).toContain('Math.max(v * lit, nightOverhead[i]! * lift * hue[i]!)');
    expect(src).toContain('Math.max(v * lit, nightRing[i]! * lift * hue[i]!)');
    for (const deg of [60, 20, 4, 0, -4, -8.16, -12, -20, -40]) for (const kind of [null, undefined]) expect(airLit(kind, deg)).toBe(1);
    expect(src).toContain('Math.max(v, nightSea[i]! * seaLift * hue[i]!)');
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

// LAB (the lead's D1661, D1699, D1700): the night as it is SHOWN (a share times the exposure) never falls under the
// settled night on the way to it: it falls to it evenly down a course, in the dusk's blue, for every kind.
describe('the settled night met from above (NIGHT_HELD, lab)', () => {
  const settled = EXPOSURE_CURVE[0]![1], last = EXPOSURE_CURVE[0]![0];
  const [from, whole] = NIGHT_HELD.meetDeg, [fallFrom, fallTo] = NIGHT_HELD.fallDeg;
  const KINDS = ['rain', 'sunny', 'stars', 'northern_lights', 'clear_night', 'partly_cloudy_night', 'thunderstorm'];

  it('changes nothing by day, at Snow\'s hour, over the first height and in the settled night', () => {
    for (const kind of KINDS) {
      for (const alt of [60, 7.54, 0, -1.776, from, last, last - 0.01, -30, -56]) {
        expect(nightMeet(kind, alt)).toBe(0);
        expect(nightHold(kind, alt)).toBe(0);
        expect(nightFloorHeld(kind, alt)).toBe(1);
        expect(nightFloorHeld(kind, alt, true)).toBe(1);
        expect(nightHue(kind, alt)).toEqual([1, 1, 1]);
        expect(nightShareOf(kind, alt)).toBe(nightShare(alt));
        expect(fills(alt, 1600, undefined, undefined, 0, 0, [0, 0, 0], kind)).toEqual(fills(alt, 1600));
      }
    }
  });

  it('leaves the frame with no kind as it was', () => {
    for (let alt = 10; alt >= -40; alt -= 0.25) {
      expect(nightMeet(null, alt)).toBe(0);
      expect(nightFloorHeld(null, alt)).toBe(1);
      expect(nightHue(null, alt)).toEqual([1, 1, 1]);
      expect(nightShareOf(null, alt)).toBe(nightShare(alt));
    }
  });

  it('is one law for every kind with no row of its own: the kinds whose picture stands at 10 PM follow it too (D1700)', () => {
    for (const kind of KINDS) {
      for (let alt = 10; alt >= -40; alt -= 0.25) {
        expect(nightMeet(kind, alt)).toBe(nightMeet('rain', alt));
        expect(nightFloorHeld(kind, alt)).toBe(nightFloorHeld('rain', alt));
        expect(nightShareOf(kind, alt)).toBe(nightShareOf('rain', alt));
        expect(nightHold(kind, alt)).toBe(nightHold('rain', alt));
        expect(nightHue(kind, alt)).toEqual(nightHue('rain', alt));
      }
    }
    // The sun of the showcase's 10 PM (13.458 under): the floor is shown at the settled night's level or over it.
    expect(nightFloorHeld('clear_night', -13.458) * exposureOf(-13.458)).toBeGreaterThanOrEqual(settled);
    expect(nightFloorHeld('clear_night', -13.458) * exposureOf(-13.458)).toBeLessThan(settled * 1.05);
  });

  it('gives Snow its own rows: the night comes in straight from under its own hour, at its own level, with its own blue (D1744, D1790)', () => {
    const row = NIGHT_HELD.byKind.snow!;
    const [meetFrom, meetWhole] = row.meetDeg, [rowFrom, rowTo] = row.fallDeg;
    expect(Object.keys(NIGHT_HELD.byKind)).toEqual(['snow']);
    expect(meetFrom).toBeLessThan(-1.776); // under the sun of Snow's own hour: the picture is not touched
    expect(meetWhole).toBeLessThan(meetFrom);
    expect(row.even).toBe(true);
    expect(rowFrom).toBe(meetFrom);
    // The rows end where the frame is shown at the settled night's level: 14.65 under, no lower than the exposure's first row.
    expect(rowTo).toBe(-14.65);
    expect(rowTo).toBeGreaterThanOrEqual(last);
    expect(rowTo).toBeLessThan(meetWhole);
    for (const r of [row.course, row.sea, row.hue!]) expect(r.length).toBe(9);
    for (const v of [...row.course, ...row.sea]) { expect(v).toBeGreaterThan(0); expect(v).toBeLessThanOrEqual(1); }
    for (const v of row.hue!) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); }
    for (let alt = 10; alt >= meetFrom; alt -= 0.25) {
      expect(nightMeet('snow', alt)).toBe(0);
      expect(nightFloorHeld('snow', alt)).toBe(1);
      expect(nightHold('snow', alt)).toBe(0);
      expect(nightHue('snow', alt)).toEqual([1, 1, 1]);
    }
    for (let alt = meetFrom; alt >= meetWhole; alt -= 0.05) {
      expect(nightMeet('snow', alt)).toBeCloseTo((alt - meetFrom) / (meetWhole - meetFrom), 12); // straight: no curve
    }
    const mean = (NIGHT_HELD.hue[0] + NIGHT_HELD.hue[1] + NIGHT_HELD.hue[2]) / 3;
    for (let alt = meetWhole; alt > last; alt -= 0.25) {
      expect(nightMeet('snow', alt)).toBe(1);
      for (const layout of [undefined, 'ipad', 'iphone']) {
        expect(nightFloorHeld('snow', alt, false, layout) * exposureOf(alt)).toBeCloseTo(settled * nightCourse(alt, false, layout, 'snow'), 9);
        expect(nightFloorHeld('snow', alt, true, layout) * exposureOf(alt)).toBeCloseTo(settled * nightCourse(alt, true, layout, 'snow'), 9);
      }
      expect(nightShareOf('snow', alt) * exposureOf(alt)).toBeCloseTo(settled * nightCourse(alt, true, undefined, 'snow'), 9);
      const hue = nightHue('snow', alt);
      expect((hue[0] + hue[1] + hue[2]) / 3).toBeCloseTo(1, 12); // the blue takes no level
      expect(hue[2]).toBeGreaterThanOrEqual(hue[0]);
    }
    // Each row's numbers stand at even steps down the fall, and the rows end on 1, 1 and nothing.
    for (let i = 0; i < 9; i++) {
      const alt = rowFrom + ((rowTo - rowFrom) * i) / 9;
      expect(nightCourse(alt, false, undefined, 'snow')).toBeCloseTo(row.course[i]!, 9);
      expect(nightCourse(alt, true, undefined, 'snow')).toBeCloseTo(row.sea[i]!, 9);
      if (alt <= meetWhole) expect(nightHue('snow', alt)[2]).toBeCloseTo(1 + row.hue![i]! * (NIGHT_HELD.hue[2] / mean - 1), 9);
    }
    expect(nightCourse(last + 1e-6, false, undefined, 'snow')).toBeCloseTo(1, 4);
    expect(nightCourse(last + 1e-6, true, undefined, 'snow')).toBeCloseTo(1, 4);
    expect(nightHue('snow', last + 1e-6)[2]).toBeCloseTo(1, 4);
    let before = nightFloorHeld('snow', meetFrom) * exposureOf(meetFrom);
    for (let alt = meetFrom - 0.05; alt > last; alt -= 0.05) {
      const now = nightFloorHeld('snow', alt) * exposureOf(alt);
      expect(Math.abs(now - before)).toBeLessThan(settled * 0.05); // no step in the level shown
      before = now;
    }
    for (const alt of [last, last - 0.01, -30, -56]) {
      expect(nightMeet('snow', alt)).toBe(0);
      expect(nightFloorHeld('snow', alt)).toBe(1);
      expect(nightShareOf('snow', alt)).toBe(nightShare(alt));
    }
  });

  it('shows the ground, the floor and the night\'s share at the course\'s level from the second height down', () => {
    for (let alt = whole; alt > last; alt -= 0.25) {
      expect(nightMeet('rain', alt)).toBe(1);
      expect(nightFloorHeld('rain', alt) * exposureOf(alt)).toBeCloseTo(settled * nightCourse(alt), 9);
      expect(nightFloorHeld('rain', alt, true) * exposureOf(alt)).toBeCloseTo(settled * nightCourse(alt, true), 9);
      expect(nightShareOf('rain', alt) * exposureOf(alt)).toBeCloseTo(settled * nightCourse(alt, true), 9);
      const kept = 1 + Math.min(duskShare(alt) / DUSK.most, 1) * ((DUSK.tint[0] + DUSK.tint[1] + DUSK.tint[2]) / 3 - 1);
      expect(nightHold('rain', alt) * exposureOf(alt) * kept).toBeCloseTo(settled * nightCourse(alt), 9);
    }
  });

  it('falls down its course to the settled level and is never under it in the sky (D1699)', () => {
    expect(NIGHT_HELD.course.length).toBe(NIGHT_HELD.sea.length);
    for (const v of NIGHT_HELD.course.slice(1)) expect(v).toBeGreaterThanOrEqual(1);
    for (const v of NIGHT_HELD.sea) expect(v).toBeGreaterThan(0.5);
    let before = nightCourse(fallFrom), seaBefore = nightCourse(fallFrom, true);
    expect(before).toBe(NIGHT_HELD.course[0]);
    expect(seaBefore).toBe(NIGHT_HELD.sea[0]);
    for (let alt = fallFrom; alt >= fallTo - 1; alt -= 0.05) {
      const now = nightCourse(alt), sea = nightCourse(alt, true);
      if (alt <= whole) expect(now).toBeGreaterThanOrEqual(1);
      expect(Math.abs(now - before)).toBeLessThan(0.02); // no step
      expect(Math.abs(sea - seaBefore)).toBeLessThan(0.02);
      before = now; seaBefore = sea;
    }
    for (const alt of [fallTo, fallTo - 0.01, -15, -17.99]) {
      expect(nightCourse(alt)).toBe(1);
      expect(nightCourse(alt, true)).toBe(1);
      expect(nightFloorHeld('rain', alt) * exposureOf(alt)).toBeCloseTo(settled, 9);
    }
    for (const alt of [0, fallFrom + 1]) expect(nightCourse(alt)).toBe(NIGHT_HELD.course[0]);
  });

  it('gives a layout its own row down the same fall and the one row to every other (D1737)', () => {
    const one = NIGHT_HELD.course;
    for (const [layout, row] of Object.entries(NIGHT_HELD.courseByLayout)) {
      expect(row.length).toBe(one.length);
      expect(row[0]).toBe(one[0]);
      expect(row[row.length - 1]).toBe(one[one.length - 1]);
      row.forEach((v, k) => { if (k > 0) expect(v).toBeGreaterThanOrEqual(1); expect(v).toBeLessThanOrEqual(one[k]!); });
      let before = nightCourse(fallFrom, false, layout);
      for (let alt = fallFrom; alt >= fallTo - 1; alt -= 0.05) {
        const now = nightCourse(alt, false, layout);
        expect(now).toBeLessThanOrEqual(nightCourse(alt) + 1e-12);
        expect(Math.abs(now - before)).toBeLessThan(0.02); // no step
        expect(nightCourse(alt, true, layout)).toBe(nightCourse(alt, true)); // the sea's row is one for all
        if (alt <= whole) expect(nightFloorHeld('rain', alt, false, layout) * exposureOf(alt)).toBeCloseTo(settled * now, 9);
        before = now;
      }
      for (const alt of [fallTo, -15, -17.99]) expect(nightCourse(alt, false, layout)).toBe(1);
    }
    for (const layout of ['desktop', 'showcase', null, undefined]) for (const alt of [-6, -9, -13]) expect(nightCourse(alt, false, layout)).toBe(nightCourse(alt));
  });

  it('keeps the dusk\'s blue down the fall and is the settled night\'s own hue at its end (D1699)', () => {
    let before = nightHue('rain', from);
    expect(before).toEqual([1, 1, 1]);
    let most = 0;
    for (let alt = from; alt >= fallTo; alt -= 0.05) {
      const hue = nightHue('rain', alt);
      expect(hue[0] + hue[1] + hue[2]).toBeCloseTo(3, 9); // the level is the course's; the hue only turns it
      expect(hue[2]).toBeGreaterThanOrEqual(hue[1]);
      expect(hue[1]).toBeGreaterThanOrEqual(hue[0]);
      for (let i = 0; i < 3; i++) expect(Math.abs(hue[i]! - before[i]!)).toBeLessThan(0.02);
      most = Math.max(most, hue[2] / hue[0]);
      before = hue;
    }
    expect(most).toBeGreaterThan(1.3);
    // Still the dusk's blue half way down the fall, and gone at its end and under it.
    const half = nightHue('rain', (fallFrom + fallTo) / 2);
    expect(half[2] / half[0]).toBeGreaterThan(1 + (most - 1) * 0.6);
    for (const alt of [fallTo, fallTo - 0.5, -17.9]) expect(nightHue('rain', alt)).toEqual([1, 1, 1]);
  });

  it('comes in without a step and never takes the ground under its own', () => {
    let before = 0;
    for (let alt = from; alt >= whole; alt -= 0.05) {
      const meet = nightMeet('rain', alt);
      expect(meet).toBeGreaterThanOrEqual(before);
      expect(meet - before).toBeLessThan(0.04);
      before = meet;
      if (meet > 0) expect(nightHold('rain', alt)).toBeGreaterThanOrEqual(Math.max(duskShare(alt), nightShare(alt)));
    }
    expect(nightMeet('rain', whole)).toBe(1);
    expect(nightMeet('rain', from)).toBe(0);
  });

  it('holds the ground with no kind falling evenly between its two heights (B1)', () => {
    const [a, b] = NIGHT_HELD.holdDeg;
    const first = Math.max(duskShare(a), nightShare(a)) * exposureOf(a), end = nightShare(b) * exposureOf(b);
    let shownBefore = first;
    for (let alt = a - 0.05; alt > b; alt -= 0.05) {
      const shown = nightHold(null, alt) * exposureOf(alt);
      expect(shown).toBeLessThanOrEqual(shownBefore + 1e-9);
      expect(shown).toBeGreaterThanOrEqual(end - 1e-9);
      shownBefore = shown;
    }
  });
});
