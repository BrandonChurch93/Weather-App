// `pole-star` (kit/03-METHOD.md, part 4). The stars are not built, so Polaris itself cannot be asked yet (the todo at
// the foot). What stands today and the stars will be put into: the stage's own frame. The pole of the sky, due north
// at a height equal to the latitude, lands in stage space where the heading says north is, at that height, for
// Denver and for Miami.
import { describe, expect, it } from 'vitest';
import { skyDirection } from '../src/data/astro';
import { toStage } from '../src/world/light/bodies';
import { panoramaDirection, panoramaUv } from '../src/world/sky/panorama';

const DEG = 180 / Math.PI;
const PLACES = [{ name: 'Denver', latDeg: 39.7392 }, { name: 'Miami', latDeg: 25.7617 }];

describe('pole-star: the frame the stars will stand in', () => {
  for (const place of PLACES) {
    for (const headingDeg of [0, 332, 90]) {
      it(`${place.name}, heading ${headingDeg}: the sky's pole is north, as high as the latitude`, () => {
        const pole = toStage(skyDirection(place.latDeg, 0), headingDeg);
        expect(Math.abs(Math.asin(pole[1]) * DEG - place.latDeg)).toBeLessThan(1);
        const bearingDeg = (((Math.atan2(pole[0], -pole[2]) * DEG + headingDeg) % 360) + 360) % 360;
        expect(Math.min(bearingDeg, 360 - bearingDeg)).toBeLessThan(1);
        const [across, up] = panoramaUv(pole);
        const back = panoramaDirection(across, up);
        expect(Math.acos(Math.min(1, back[0] * pole[0] + back[1] * pole[1] + back[2] * pole[2])) * DEG).toBeLessThan(0.25);
      });
    }
  }

  it.todo('Polaris itself: within 1 degree of north at a height equal to the latitude, for Denver and for Miami; needs the stars, which are a later piece');
});
