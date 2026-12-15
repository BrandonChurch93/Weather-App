// The dusk's own ground (DUSK, fault 116): between civil and astronomical twilight the sky is a deep blue, not black,
// and neither the day nor a night fitted deeper than the span moves by it.
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { DUSK, NIGHT } from '../src/world/sky/constants';
import { duskShare, exposureOf, nightShare } from '../src/world/sky/air';
import { setSky, skyUniforms } from '../src/world/sky';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
/** The ground's share as the shader reads it: the greater of the night's and the dusk's. */
const seen = (deg: number): number => Math.max(nightShare(deg), duskShare(deg));

describe('the dusk\'s own ground', () => {
  // Restated Dec 12, 2026 (the hole in civil twilight, tests/sky-dusk-gap.test.ts): it was 0 to the end of civil
  // twilight (-3, -5.99 and -6 stood here) and came in with the night's own share; it now comes in from just under
  // the Snow's and the Ice's own hour, which stands at 1.78 under.
  it('is exactly 0 by day, to its upper height, and from the end of its span down', () => {
    for (const deg of [90, 73.68, 20, 7.5, 0, -1.78, DUSK.riseDeg[0]]) expect(duskShare(deg)).toBe(0);
    for (const deg of [-13.4, -13.46, -15, -18, -40, -90]) expect(duskShare(deg)).toBe(0);
    // It comes in before the night's own share does, and under the Snow's and the Ice's own hour.
    expect(Math.sin(DUSK.riseDeg[0] * RAD)).toBeGreaterThan(NIGHT.from);
    expect(DUSK.riseDeg[0]).toBeLessThan(-1.78);
    expect(DUSK.fallDeg[1]).toBeLessThan(DUSK.fallDeg[0]);
    expect(DUSK.fallDeg[0]).toBeLessThan(DUSK.riseDeg[1]);
    expect(DUSK.riseDeg[1]).toBeLessThan(DUSK.riseDeg[0]);
  });

  it('moves no kind at its own test hour in Denver whose night was fitted (the sun 13.46 degrees under)', () => {
    // The fitted nights stand under the span's end: the storm and the clear night at 13.46 under.
    expect(duskShare(-13.46)).toBe(0);
    expect(seen(-13.46)).toBe(nightShare(-13.46));
  });

  it('is not black with the sun 9.24 degrees under (the storm\'s own place at the showcase moment)', () => {
    // What reaches the screen of the ground is its share times the exposure. Before, 9.24 under stood at a fifth of
    // the clear night's (0.18 by 3.4 against 0.69 by 4.6); now it stands near the clear night's, and the dusk's own
    // colour and its brighter horizon are laid on that.
    const light = (deg: number): number => seen(deg) * exposureOf(deg);
    expect(nightShare(-9.24) * exposureOf(-9.24)).toBeLessThan(0.25 * light(-13.46));
    expect(light(-9.24)).toBeGreaterThan(0.8 * light(-13.46));
    // From 8 to 11 degrees under it never stands under half of the clear night's, and from the end of civil twilight
    // down it never stands under the night's own share.
    for (let deg = -6; deg >= -18; deg -= 0.25) expect(seen(deg), String(deg)).toBeGreaterThanOrEqual(nightShare(deg));
    for (let deg = -8; deg >= -11; deg -= 0.25) expect(light(deg), String(deg)).toBeGreaterThan(0.5 * light(-13.46));
  });

  it('reaches the sky as one number, and the panorama carries it', () => {
    const u = skyUniforms();
    expect(u.uDusk.value).toBe(0);
    setSky(u, { sunDirection: [0.3, Math.sin(-9.24 * RAD), -0.93], sunAltitudeDeg: -9.24, loop01: 0, visibilityMiles: 9, kind: null });
    expect(u.uDusk.value).toBe(duskShare(-9.24));
    expect(u.uDusk.value).toBeGreaterThan(0.5);
    for (const kind of Object.keys(showcase.kinds)) {
      setSky(u, { sunDirection: [0.3, Math.sin(-13.46 * RAD), -0.93], sunAltitudeDeg: -13.46, loop01: 0, visibilityMiles: 9, kind });
      expect(u.uDusk.value, kind).toBe(0);
    }
    expect(SKY).toContain('uniform float uDusk;');
    expect(SKY).toMatch(/float skyNightOwn\(\)\{ return 1\.0 - smoothstep\([-0-9.]+, [-0-9.]+, uSunDir\.y\); \}/);
    // Restated Dec 15, 2026 (NIGHT_KEPT, tests/sky-night-kept.test.ts): it read max(skyNightOwn(), uDusk); the ground's least share before the night pictures' hour is the third.
    expect(SKY).toContain('float skyNightShare(){ return max(max(skyNightOwn(), uDusk), uNightHeld); }');
    // The stars come out by the night's own share: the dusk's ground does not brighten them.
    expect(SKY).toContain('float night = skyNightOwn() * stars;');
  });

  it('takes the blue hour\'s colour, a horizon brighter on the sun\'s side and a lilac toward the sun\'s own bearing, and nothing when the dusk is out', () => {
    const body = SKY.slice(SKY.indexOf('vec3 night = skyNight(up);'), SKY.indexOf('* foot + night, cloud.a);'));
    const dusk = body.slice(body.indexOf('if(uDusk > 0.0){'));
    expect(dusk.length).toBeGreaterThan(100);
    // Every line of it stands inside the one branch, after both mixes: with the dusk out the body is as it was.
    // Restated Dec 15, 2026 (DUSK.lowOut): it stood at 3; the brighter horizon now reads the share too, inside the same branch.
    expect(body.split('uDusk').length - 1).toBe(4);
    expect(dusk).toContain('night *= mix(vec3(1.0), vec3(');
    expect(dusk).not.toMatch(/\bpow\(|\bnormalize\(|\batan\(/);
    // The blue hour: less red than green, and no channel made brighter by more than a tenth.
    expect(DUSK.tint[0]).toBeLessThan(DUSK.tint[1]);
    expect(DUSK.tint[0]).toBeLessThan(DUSK.tint[2]);
    for (const share of DUSK.tint) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1.1); }
    expect(DUSK.low).toBeGreaterThan(0);
    expect(DUSK.lowUp).toBeGreaterThan(0);
    // The low brightening stands on the sun's side and falls with the bearing away from it.
    expect(DUSK.lowTight).toBeGreaterThan(0);
    expect(dusk).toContain('float toward = dot(safeNormalize2(up.xz), safeNormalize2(skySun().xz));');
    // The last of the sun's colour is a lilac and no red band (the picture's dusk keeps its blue over its red
    // everywhere): its red over its green, and its blue not under its red.
    expect(DUSK.rose[0]).toBeGreaterThan(DUSK.rose[1]);
    expect(DUSK.rose[2]).toBeGreaterThanOrEqual(DUSK.rose[0]);
    expect(DUSK.roseUp).toBeGreaterThan(0);
    expect(DUSK.roseTight).toBeGreaterThan(0);
  });

  it('lets the brighter horizon go out with the dusk\'s last share, and keeps it whole at every other height', () => {
    // It stood at its whole gain while the share was over 0 at all: the frame dropped in one minute as the dusk ended.
    expect(SKY).toContain(`* (1.0 + ${DUSK.low.toFixed(1)} * min(uDusk * ${DUSK.lowOut.toFixed(1)} + step(skyNightOwn(), 0.0), 1.0) * exp(-low / `);
    const part = (deg: number): number => Math.min(duskShare(deg) * DUSK.lowOut + (nightShare(deg) > 0 ? 0 : 1), 1);
    // Whole while the dusk comes in (the night's own ground is not in yet) and from there to where the dusk's share
    // is 1 / lowOut (restated Dec 15, 2026: lowOut stood at 5 and this height at 12.4 under; at 2 it is 11.69 under).
    for (let deg = DUSK.riseDeg[0] - 0.01; deg >= -11.69; deg -= 0.01) expect(part(deg), String(deg)).toBe(1);
    // Then down with the share, with no step, to nothing at the dusk's end.
    let before = 1;
    for (let deg = -11.69; deg >= DUSK.fallDeg[1]; deg -= 0.01) { const now = part(deg); expect(now, String(deg)).toBeLessThanOrEqual(before); expect(before - now, String(deg)).toBeLessThan(0.02); before = now; }
    expect(part(DUSK.fallDeg[1] + 0.01)).toBeLessThan(0.001);
    expect(part(-11.8)).toBeLessThan(1);
    // The night's own share is in before the dusk's falls, so the two readings never meet.
    expect(nightShare(DUSK.riseDeg[1])).toBe(0);
    expect(nightShare(DUSK.fallDeg[0])).toBeGreaterThan(0);
  });
});
