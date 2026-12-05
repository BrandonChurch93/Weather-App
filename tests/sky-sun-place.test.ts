// `sun-place` (kit/03-METHOD.md, part 4), as far as it can be asked without a drawn picture: the sun's direction
// handed to the sky is the astronomy module's own answer, turned into stage space and back within 0.25 degrees, at the
// three instants of kit/spec/DATA.md section 5 that this file can name; and the panorama keeps a direction's place.
// The drawn form (the centre of the drawn sun and moon found in the picture and turned back through the camera) is
// the todo at the foot: the sky draws a disc for the sun, and no moon yet.
import { describe, expect, it } from 'vitest';
import { sunPosition } from '../src/data/astro';
import { sunInStage } from '../src/world/light/bodies';
import { panoramaDirection, panoramaUv } from '../src/world/sky/panorama';

const DEG = 180 / Math.PI;
const angleDeg = (a: readonly number[], b: readonly number[]) => Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * DEG;

const INSTANTS = [
  { name: 'Denver, the Showcase moment', ms: Date.UTC(2026, 5, 19, 1, 42, 0), place: { latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609 } },
  { name: 'Denver, Dec 4, 2026, 23:21 UTC', ms: Date.UTC(2026, 11, 4, 23, 21, 0), place: { latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609 } },
  { name: 'Seattle, Dec 21, 2026, 20:00 UTC', ms: Date.UTC(2026, 11, 21, 20, 0, 0), place: { latDeg: 47.6062, lonDeg: -122.3321, heightM: 50 } },
];

describe('sun-place: the sky is handed the sun where the astronomy says it stands', () => {
  for (const at of INSTANTS) {
    for (const headingDeg of [0, 332, 117]) {
      it(`${at.name}, heading ${headingDeg}`, () => {
        const sun = sunInStage(at.ms, at.place, headingDeg);
        const truth = sunPosition(at.ms, at.place);
        // Back from stage space: height from y, bearing from x and z and the heading.
        const altitudeDeg = Math.asin(sun.direction[1]) * DEG;
        const azimuthDeg = (((Math.atan2(sun.direction[0], -sun.direction[2]) * DEG + headingDeg) % 360) + 360) % 360;
        expect(Math.abs(altitudeDeg - truth.altitudeDeg)).toBeLessThan(0.25);
        const turn = Math.abs(((azimuthDeg - truth.azimuthDeg + 540) % 360) - 180) * Math.cos(truth.altitudeDeg / DEG);
        expect(turn).toBeLessThan(0.25);
        // The panorama puts that direction where it reads it back from.
        const [across, up] = panoramaUv(sun.direction);
        expect(angleDeg(panoramaDirection(across, up), sun.direction)).toBeLessThan(0.25);
      });
    }
  }

  it('the two instants of DATA section 5 give the table\'s own figures', () => {
    const denver = sunPosition(INSTANTS[1].ms, INSTANTS[1].place);
    expect(denver.altitudeDeg).toBeCloseTo(1.88, 1);
    expect(denver.azimuthDeg).toBeCloseTo(238.86, 1);
    const seattle = sunPosition(INSTANTS[2].ms, INSTANTS[2].place);
    expect(seattle.altitudeDeg).toBeCloseTo(18.98, 1);
    expect(seattle.azimuthDeg).toBeCloseTo(178.17, 1);
  });

  it.todo('the drawn form: the centre of the drawn sun and of the drawn moon, found in the picture and turned back through the camera, within 0.25 degrees; needs a draw read back, and the moon is not built');
});
