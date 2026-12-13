// The windy day's high cloud (PARTS row windy-high-cloud; the lead's ruling of 11:16 AM MT, Dec 7, 2026; MOTION 3.16).
// Streaks of ice cloud in one thin layer far over the deck's, a term of the one sky's program by one uniform. They
// stand in `windy` alone and with the sun high alone; they are in the sharp sky alone, so no mirror and no light takes
// them; where type stands there is none of them; and where they stand is the deck's own streak field read again, not a second text of it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SKY, SKY_PARTS, setSky, skyUniforms } from '../src/world/sky';
import { CIRRUS, CLEAR_DAY, DECK } from '../src/world/sky/constants';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
const at = (deg: number): [number, number, number] => [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)];
const streaks = (kind: string, sunDeg: number, loop01 = 0): number => {
  const u = skyUniforms();
  setSky(u, { sunDirection: at(sunDeg), sunAltitudeDeg: sunDeg, loop01, kind, layout: 'desktop' });
  return u.uCirrus.value as number;
};

describe('the windy day\'s high cloud', () => {
  it('stands in windy alone: 0 in every other kind at every height of the sun, and 0 before a kind is set', () => {
    expect(Object.keys(CIRRUS.byKind)).toEqual(['windy']);
    for (const kind of Object.keys(showcase.kinds)) for (const deg of [-30, 0, 7.5, 30, 60, 73.7]) {
      if (kind === 'windy') continue;
      expect(streaks(kind, deg), `${kind} ${deg}`).toBe(0);
    }
    expect(skyUniforms().uCirrus.value).toBe(0);
  });

  it('comes and goes with the clear day\'s blue: whole with the sun high, none at dusk and none at night', () => {
    for (const deg of [CLEAR_DAY.sunDeg[1], 60, 73.7, 90]) expect(streaks('windy', deg), `${deg}`).toBe(1);
    for (const deg of [-90, -18, -6, 0, 3, CLEAR_DAY.sunDeg[0]]) expect(streaks('windy', deg), `${deg}`).toBe(0);
    // The loop does not change how much of it there is: the billow is the field's own, read at the loop's place.
    expect(streaks('windy', 60, 0.25)).toBe(1);
  });

  it('is one term of the sharp sky alone, as the stars are: no mirror, no blurred copy and no light reads it', () => {
    const sharpAt = SKY.indexOf('vec3 skySharp(vec3 d){');
    expect(SKY.split('if(uCirrus > 0.0 && d.y > 0.0){').length - 1).toBe(1);
    expect(SKY.indexOf('if(uCirrus > 0.0 && d.y > 0.0){')).toBeGreaterThan(sharpAt);
    // Before the sharp sky the program only declares it; the panorama and the water's program do not name it.
    expect(SKY.slice(0, sharpAt).split('uCirrus').length - 1).toBe(1);
    expect(SKY.split('uCirrus').length - 1).toBe(3);
    expect(readFileSync('src/world/sky/panorama.ts', 'utf8')).not.toContain('uCirrus');
    expect(readFileSync('src/world/water/shaders.ts', 'utf8')).not.toContain('uCirrus');
    expect(SKY_PARTS['windy-high-cloud']).toBe('CIRRUS');
  });

  it('reads the deck\'s own streak field and the sky\'s own noise, and billows by the loop alone', () => {
    // One more call of the streaks' one function (its text and the deck's call of it stand as they stood).
    expect(SKY.split('float skyStreakTop(').length - 1).toBe(1);
    expect(SKY.split('skyStreakTop(').length - 1).toBe(3);
    const from = SKY.indexOf('if(uCirrus > 0.0 && d.y > 0.0){');
    const term = SKY.slice(from, SKY.indexOf('if(wisp > 0.0', from));
    // Two reads of the one noise: the slow field that bows the streaks, which stands still, and the fibres at the loop's place.
    expect(term.split('texture(uNoise, ').length - 1).toBe(2);
    expect(term.split('uLoop').length - 1).toBe(1);
    expect(term).toContain('uLoop)).g');
    expect(term).not.toMatch(/\b(pow|normalize|asin|acos|atan)\(/);
    // Where type stands there is none of it: the shade's own blocks and the switch's column, the same two lines a
    // day sheet's lit masses read, asked only on a streak in a frame with a block: the close view keeps every streak.
    const whole = SKY.slice(from, SKY.indexOf('float open = 0.0;', from));
    expect(whole).toContain('if(wisp > 0.0 && uSoftShadeBlockCount > 0){');
    expect(whole).toContain('if(uSoftShadeBlockCount > 0) stands = softShadeStands(p);');
    expect(whole).toContain('if(uSoftShadeDepth > 0.0 && uSoftShadePool.z > 0.0) stands = max(stands, (1.0 - uSoftShadeGone) * softShadeNear(');
    expect(whole).toContain('wisp *= 1.0 - stands;');
    // It only adds light: nothing of the sky behind it is taken away.
    expect(whole).toContain('col += uSunSeen * (');
  });

  it('is a high thin layer by named settings: over the deck, narrow and long, soft, clear on the right, out of the low air', () => {
    expect(CIRRUS.highKm).toBeGreaterThan(DECK.topKm);
    // A streak is many times as long as it is wide: the deck's cell is streakBodyAcrossKm by streakBodyAlongKm.
    expect((DECK.streakBodyAlongKm / CIRRUS.alongTimes) / (DECK.streakBodyAcrossKm / CIRRUS.acrossTimes)).toBeGreaterThan(5);
    expect(CIRRUS.fibre[1] / CIRRUS.fibre[0]).toBeGreaterThan(10);
    expect(CIRRUS.fibre[0]).toBeLessThan(DECK.streakBodyAcrossKm / CIRRUS.acrossTimes);
    expect(CIRRUS.soft).toBeGreaterThan(0);
    expect(CIRRUS.soft).toBeLessThan(1);
    // The bow is less than a streak's own cell across, so the streaks keep their lie.
    expect(CIRRUS.bend[1]).toBeLessThan(DECK.streakBodyAcrossKm / CIRRUS.acrossTimes);
    expect(CIRRUS.side[0]).toBeLessThan(CIRRUS.side[1]);
    expect(CIRRUS.side[0]).toBeGreaterThanOrEqual(-1);
    expect(CIRRUS.side[1]).toBeLessThan(0);
    expect(CIRRUS.lowUp[0]).toBeGreaterThan(0);
    expect(CIRRUS.lowUp[0]).toBeLessThan(CIRRUS.lowUp[1]);
    // Thin ice cloud: the sky shows between its fibres, and a streak adds no more than the clear day's cloud heads.
    expect(CIRRUS.fibreLeast).toBeGreaterThan(0);
    expect(CIRRUS.fibreLeast).toBeLessThan(1);
    expect(CIRRUS.white).toBeLessThanOrEqual(0.8);
  });
});
