// LAB (cell 3, NIGHT_KEPT): the night kept at the level of its approved pictures. From the night pictures' hour down
// the night's ground and the fills' night floor are shown as at that hour; before it, from the dusk's fall, the
// ground is never shown under that level. The exposure's curve, the stars and the Moon are not in it.
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { DUSK, EXPOSURE_CURVE, NIGHT_KEPT } from '../src/world/sky/constants';
import { duskShare, exposureOf, fills, nightFloorKept, nightHeld, nightKept, nightOverhead, nightRing, nightSea, nightShare } from '../src/world/sky/air';
import { setSky, skyUniforms } from '../src/world/sky';
import { sunPosition } from '../src/data/astro';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const kinds = showcase.kinds as Record<string, { testTime: string }>;
const place = { latDeg: SHOWCASE_PLACE.latDeg, lonDeg: SHOWCASE_PLACE.lonDeg, heightM: SHOWCASE_PLACE.heightM };
const sunAt = (kind: string): number => sunPosition(Date.parse(kinds[kind]!.testTime), place as never).altitudeDeg;
const H = NIGHT_KEPT.fromDeg, HOLD = NIGHT_KEPT.holdDeg;
/** The ground's share as the shader reads it, and the level it is shown at. */
const share = (deg: number, kind: string): number => Math.max(nightShare(deg), duskShare(deg), nightHeld(deg, kind));
const shown = (deg: number, kind: string): number => share(deg, kind) * nightKept(deg, kind) * exposureOf(deg);
const DEEPS = [-13.48, -13.6, -14, -15, -16.5, -18, -20, -26.38, -40, -73];

describe('the night kept at the level of its pictures (NIGHT_KEPT, lab cell 3)', () => {
  it('stands close over and under the night pictures\' own hour, read from the kit\'s test times', () => {
    for (const kind of ['clear_night', 'partly_cloudy_night', 'thunderstorm']) {
      expect(kinds[kind]!.testTime, kind).toBe('2026-06-19T04:00:00Z');
      expect(sunAt(kind) - H, kind).toBeGreaterThan(0.005);
      expect(HOLD - sunAt(kind), kind).toBeGreaterThan(0.005);
    }
    expect(HOLD - H).toBeCloseTo(0.02, 12);
    // Across the gap the ground's own level rises by less than half a hundredth of itself.
    expect((nightShare(H) * exposureOf(H)) / (nightShare(HOLD) * exposureOf(HOLD))).toBeLessThan(1.005);
    expect(HOLD).toBeLessThan(DUSK.fallDeg[1]);
    expect(H).toBeGreaterThan(EXPOSURE_CURVE[0]![0]);
  });

  it('moves no kind at its own test hour: 1, 1 and 0 there, and the fills are those of no kind to the bit', () => {
    for (const kind of Object.keys(kinds)) {
      const deg = sunAt(kind);
      expect(nightKept(deg, kind), kind).toBe(1);
      expect(nightFloorKept(deg, kind), kind).toBe(1);
      expect(nightHeld(deg, kind), kind).toBe(0);
      expect(fills(deg, SHOWCASE_PLACE.heightM, undefined, undefined, 0, 0, [0, 0, 0], kind), kind).toEqual(fills(deg, SHOWCASE_PLACE.heightM));
    }
  });

  it('names as deeper exactly the kinds whose own hour stands under it, and never keeps them or a sky with no kind', () => {
    const deeper = Object.keys(kinds).filter((kind) => sunAt(kind) < H).sort();
    expect([...NIGHT_KEPT.deeper].sort()).toEqual(deeper);
    for (const kind of [...NIGHT_KEPT.deeper, null, undefined]) for (const deg of [-10.5, -12, ...DEEPS]) {
      expect(nightKept(deg, kind)).toBe(1);
      expect(nightFloorKept(deg, kind)).toBe(1);
      expect(nightHeld(deg, kind)).toBe(0);
    }
  });

  it('shows the ground from its hour down at the level of that hour, in every kept kind', () => {
    for (const kind of ['thunderstorm', 'clear_night', 'partly_cloudy_night', 'rainbow', 'sunny', 'snow', 'dust']) {
      const level = nightShare(H) * exposureOf(H);
      expect(shown(H, kind), kind).toBeCloseTo(level, 12);
      for (const deg of DEEPS) expect(shown(deg, kind), `${kind} ${deg}`).toBeCloseTo(level, 12);
      // On main it went on to the exposure's deep end: 6.0 against 3.18.
      expect(level).toBeLessThan(0.54 * EXPOSURE_CURVE[0]![1]);
    }
  });

  it('never shows the ground under that level between the dusk\'s fall and its hour, and holds nothing over the fall or by day', () => {
    const level = nightShare(HOLD) * exposureOf(HOLD);
    for (let deg = DUSK.fallDeg[0] - 0.01; deg >= HOLD; deg -= 0.05) {
      expect(shown(deg, 'rainbow'), String(deg)).toBeGreaterThanOrEqual(level - 1e-12);
      // The hold alone shows the level itself, so the ground comes down to it and no further.
      expect(nightHeld(deg, 'rainbow') * exposureOf(deg), String(deg)).toBeCloseTo(level, 12);
    }
    // Without the hold the ground fell under it there (the dip: 2.14 against 3.18 at 12 under).
    expect(Math.max(nightShare(-12), duskShare(-12)) * exposureOf(-12)).toBeLessThan(0.7 * level);
    for (const deg of [90, 20, 0, -1.78, -6, -9.24, DUSK.fallDeg[0]]) expect(nightHeld(deg, 'rainbow'), String(deg)).toBe(0);
    for (const deg of [HOLD - 0.001, -13.46, H, ...DEEPS]) expect(nightHeld(deg, 'rainbow'), String(deg)).toBe(0);
    // And from the hold to the deep night the shown ground never falls and never rises by more than the gap's own.
    let last = shown(HOLD, 'rainbow');
    for (let deg = HOLD; deg >= -30; deg -= 0.002) { const now = shown(deg, 'rainbow'); expect(now).toBeGreaterThanOrEqual(last - 1e-12); last = now; }
    expect(last / shown(HOLD, 'rainbow')).toBeLessThan(1.005);
  });

  it('shows the fills\' night floor from its hour down as at that hour, and leaves it whole over it', () => {
    const at = (deg: number, kind: string | null) => fills(deg, SHOWCASE_PLACE.heightM, undefined, undefined, 0, 0, [0, 0, 0], kind);
    for (const deg of [-18, -26.38, -40]) {
      const f = at(deg, 'clear_night'), main = at(deg, null), k = exposureOf(H) / exposureOf(deg);
      for (let i = 0; i < 3; i++) {
        expect(f.zenith[i]!).toBeCloseTo(nightOverhead[i]! * k, 12);
        expect(f.horizon[i]!).toBeCloseTo(nightRing[i]! * k, 12);
        expect(f.seaUp[i]!).toBeCloseTo(nightSea[i]! * k, 12);
        expect(main.zenith[i]!).toBeGreaterThanOrEqual(nightOverhead[i]!);
        expect(main.seaUp[i]!).toBeGreaterThanOrEqual(nightSea[i]!);
      }
    }
    for (const deg of [20, 0, -6, -12, H]) expect(at(deg, 'clear_night')).toEqual(at(deg, null));
  });

  it('hands the two numbers to the shader, which reads them on the ground alone', () => {
    const u = skyUniforms();
    const set = (deg: number, kind: string) => setSky(u, { sunDirection: [0, Math.sin((deg * Math.PI) / 180), -Math.cos((deg * Math.PI) / 180)], sunAltitudeDeg: deg, loop01: 0, kind } as never);
    set(-20, 'thunderstorm');
    expect(u.uNightKept.value).toBe(nightKept(-20, 'thunderstorm'));
    expect(u.uNightKept.value as number).toBeLessThan(0.55);
    expect(u.uNightHeld.value).toBe(0);
    set(-12, 'thunderstorm');
    expect(u.uNightKept.value).toBe(1);
    expect(u.uNightHeld.value).toBe(nightHeld(-12, 'thunderstorm'));
    expect(u.uNightHeld.value as number).toBeGreaterThan(nightShare(-12));
    set(-26.38, 'stars');
    expect(u.uNightKept.value).toBe(1);
    expect(u.uNightHeld.value).toBe(0);
    expect(SKY).toContain('uniform float uNightHeld, uNightKept;');
    expect(SKY).toContain('float skyNightShare(){ return max(max(skyNightOwn(), uDusk), uNightHeld); }');
    expect(SKY.split('uNightKept').length - 1).toBe(3);
    // LAB (cell 4): the stars come out by the night's own share alone, and from the night pictures' hour down they are shown as at that hour, as the ground is (it read 2 and nothing on the stars).
    expect(SKY).toContain('float night = skyNightOwn() * stars;');
    const main = SKY.slice(SKY.indexOf('float night = skyNightOwn() * stars;'));
    expect(main.indexOf('night *= uNightKept;')).toBeLessThan(main.indexOf('col += night * skyStars(up)'));
    expect(main.indexOf('night *= uNightKept;')).toBeGreaterThan(0);
    // What a star is shown at from the hour down: its share, the exposure and the keep, level.
    for (const deg of DEEPS) expect(nightShare(deg) * exposureOf(deg) * nightKept(deg, 'clear_night')).toBeCloseTo(nightShare(H) * exposureOf(H), 12);
    const body = SKY.slice(SKY.indexOf('vec4 skyBody('));
    expect(body.indexOf('night *= uNightKept;')).toBeGreaterThan(body.indexOf('if(uDusk > 0.0){'));
    expect(body.indexOf('night *= uNightKept;')).toBeLessThan(body.indexOf('if(uAurora.x > 0.0) night += skyAurora(up)'));
  });
});
