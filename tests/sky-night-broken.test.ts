// The night's broken cloud (PARTS row partly-cloudy-night-sky-cloud; MOTION 3.23: "night cloud in the sky billows
// with silver edges; sky stars twinkle where the cloud leaves them clear"). Small cloud in one thin layer, a term
// of the one sky's program by one uniform. It stands in `partly_cloudy_night` alone and at night alone; it is in
// the sharp sky alone, so no mirror and no light takes it; it hides what is behind it by its own share.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SKY, SKY_PARTS, setSky, skyUniforms } from '../src/world/sky';
import { AURORA, NIGHT, NIGHT_BROKEN } from '../src/world/sky/constants';
import showcase from '../config/showcase.json';

const RAD = Math.PI / 180;
const at = (deg: number): [number, number, number] => [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)];
const amount = (kind: string, sunDeg: number, loop01 = 0): number => {
  const u = skyUniforms();
  setSky(u, { sunDirection: at(sunDeg), sunAltitudeDeg: sunDeg, loop01, kind, layout: 'desktop' });
  return u.uNightBroken.value as number;
};

describe('the night\'s broken cloud', () => {
  it('stands in partly_cloudy_night alone: 0 in every other kind, and 0 before a kind is set', () => {
    expect(Object.keys(NIGHT_BROKEN.byKind)).toEqual(['partly_cloudy_night']);
    for (const kind of Object.keys(showcase.kinds)) for (const deg of [-30, 0, 60]) {
      if (kind === 'partly_cloudy_night') continue;
      expect(amount(kind, deg), `${kind} ${deg}`).toBe(0);
    }
    expect(skyUniforms().uNightBroken.value).toBe(0);
    expect(amount('partly_cloudy_night', -30)).toBe(1);
    // The loop does not change how much of it there is: the billow is the field's own, read at the loop's place.
    expect(amount('partly_cloudy_night', -30, 0.25)).toBe(1);
    // It is a kind of broken cloud by night already (NIGHT.partKinds), not a clear one: the veil stays as it stood.
    expect(NIGHT.partKinds).toContain('partly_cloudy_night');
    expect(NIGHT.clearKinds).not.toContain('partly_cloudy_night');
  });

  it('is one term of the sharp sky alone, as the stars are: no mirror, no blurred copy and no light reads it', () => {
    const sharpAt = SKY.indexOf('vec3 skySharp(vec3 d){');
    expect(SKY.split('if(uNightBroken > 0.0 && d.y > 0.0){').length - 1).toBe(1);
    expect(SKY.indexOf('if(uNightBroken > 0.0 && d.y > 0.0){')).toBeGreaterThan(sharpAt);
    // Before the sharp sky the program only declares it; the panorama and the water's program do not name it.
    expect(SKY.slice(0, sharpAt).split('uNightBroken').length - 1).toBe(1);
    expect(SKY.split('uNightBroken').length - 1).toBe(3);
    expect(readFileSync('src/world/sky/panorama.ts', 'utf8')).not.toContain('uNightBroken');
    expect(readFileSync('src/world/water/shaders.ts', 'utf8')).not.toContain('uNightBroken');
    expect(SKY_PARTS['partly-cloudy-night-sky-cloud']).toBe('NIGHT_BROKEN');
  });

  it('comes with the night\'s own share and hides what is behind it by its own share', () => {
    const from = SKY.indexOf('if(uNightBroken > 0.0 && d.y > 0.0){');
    const term = SKY.slice(from, SKY.indexOf('float open = 0.0;', from));
    // By day the night's own share is 0, so nothing of the day's sky is taken or added.
    expect(term).toContain('shred * uNightBroken * skyNightOwn());');
    expect(term).toContain('col = mix(col, vec3(');
    // The slow field that says where the cloud gathers is read in the term and stands still. The pieces' field is
    // one function of its own, read twice: at the place and a step higher, so a piece's upper side is known.
    expect(term.split('texture(uNoise, ').length - 1).toBe(1);
    expect(term).toContain(', 0.5)).r');
    expect(term.split('uLoop').length - 1).toBe(0);
    expect(term.split('skyNightPiece(').length - 1).toBe(2);
    expect(term).toContain('piece - skyNightPiece(q + vec2(0.0, ');
    expect(SKY.split('float skyNightPiece(vec2 q){').length - 1).toBe(1);
    const piece = SKY.slice(SKY.indexOf('float skyNightPiece(vec2 q){')).split('\n')[0];
    expect(piece.split('texture(uNoise, ').length - 1).toBe(1);
    // MOTION 2.3's table, sky cloud in motion time: "Billows: edges and inner shading change by a stream that
    // returns each loop; no drift". The field moves through its depth and back by the loop's sine, under one small
    // cell of the noise (12 to the tile), and the place it is read at across and up does not move with the loop.
    expect(piece).toContain(' * sin(6.28318530718 * uLoop))).g;');
    expect(piece.split('uLoop').length - 1).toBe(1);
    expect(piece).toMatch(/vec3\(q\.x \* [0-9.]+, q\.y \/ [0-9.]+, 0\.5 \+ /);
    expect(NIGHT_BROKEN.swell).toBeGreaterThan(0);
    expect(NIGHT_BROKEN.swell).toBeLessThanOrEqual(1 / 12);
    // The sky's turn (fault 180): the cloud stands in the sky's rest frame, as the deck and the stars do.
    expect(term).toContain('vec3 up = skyTurn(d);');
    expect(term).not.toMatch(/\b(pow|normalize|asin|acos|atan)\(/);
  });

  it('is a low far band of small pieces by named settings: most of the sky clear, the line clear, pale', () => {
    // METHOD part 4: the sky's own clouds stand between 1.5 and 4 km.
    expect(NIGHT_BROKEN.baseKm[0]).toBeGreaterThanOrEqual(1.5);
    expect(NIGHT_BROKEN.topKm[1]).toBeLessThanOrEqual(4);
    expect(NIGHT_BROKEN.baseKm[0]).toBeLessThan(NIGHT_BROKEN.baseKm[1]);
    expect(NIGHT_BROKEN.baseKm[1]).toBeLessThanOrEqual(NIGHT_BROKEN.topKm[0]);
    expect(NIGHT_BROKEN.topKm[0]).toBeLessThan(NIGHT_BROKEN.topKm[1]);
    // The place (the lead's orders of 10:43 PM MT, Dec 7, 2026 and 1:00 AM MT, Dec 8): the pieces at the picture's 4
    // to 10 degrees up, clear of the sea's line and of the tabs on Desktop Now. The band's top at its distance, the
    // round earth counted, stands under 11 degrees up and its base over 3; the tabs stand 19 degrees up there
    // (MEASURED by a marker round on the built page).
    const topDeg = Math.atan((NIGHT_BROKEN.topKm[1] - (NIGHT_BROKEN.farKm * NIGHT_BROKEN.farKm) / (2 * AURORA.earthKm)) / NIGHT_BROKEN.farKm) / RAD;
    expect(topDeg).toBeLessThan(11);
    expect(topDeg).toBeGreaterThan(8);
    expect(Math.atan((NIGHT_BROKEN.baseKm[0] - (NIGHT_BROKEN.farKm * NIGHT_BROKEN.farKm) / (2 * AURORA.earthKm)) / NIGHT_BROKEN.farKm) / RAD).toBeGreaterThan(3);
    // Whole tiles round the horizon, so the round has no seam; a piece is many times smaller than a gathering.
    for (const n of NIGHT_BROKEN.round) expect(Number.isInteger(n)).toBe(true);
    expect(NIGHT_BROKEN.round[1] / NIGHT_BROKEN.round[0]).toBeGreaterThan(5);
    // The slow field takes from a piece under a level over its middle, so more of the sky is clear than clouded.
    expect(NIGHT_BROKEN.gatherFrom).toBeGreaterThan(0.5);
    expect(NIGHT_BROKEN.gather).toBeGreaterThan(1);
    expect(NIGHT_BROKEN.fine[0]).toBeGreaterThan(0);
    expect(NIGHT_BROKEN.fine[0]).toBeLessThan(NIGHT_BROKEN.fine[1]);
    expect(NIGHT_BROKEN.fine[1]).toBeLessThan(1);
    // Pale and blue grey: every channel far under a day cloud's light, the blue the most.
    expect(Math.max(...NIGHT_BROKEN.lit)).toBeLessThan(0.1);
    expect(NIGHT_BROKEN.lit[2]).toBeGreaterThan(NIGHT_BROKEN.lit[1]);
    expect(NIGHT_BROKEN.lit[1]).toBeGreaterThan(NIGHT_BROKEN.lit[0]);
    expect(NIGHT_BROKEN.rim).toBeGreaterThan(0);
    // The lit side: the upper side sends more than the plain light and the under side less; a gathering's deep
    // middle keeps a share of it, never none, at a level over a piece's body.
    expect(NIGHT_BROKEN.dim).toBeGreaterThan(0);
    expect(NIGHT_BROKEN.dim).toBeLessThan(1);
    expect(NIGHT_BROKEN.stepKm).toBeGreaterThan(0);
    expect(NIGHT_BROKEN.stepKm).toBeLessThan(NIGHT_BROKEN.tallKm[1]);
    expect(NIGHT_BROKEN.gain).toBeGreaterThan(0);
    expect(NIGHT_BROKEN.thick).toBeGreaterThan(0);
    expect(NIGHT_BROKEN.thick).toBeLessThan(1);
    expect(NIGHT_BROKEN.core).toBeGreaterThan(NIGHT_BROKEN.fine[1]);
  });
});
