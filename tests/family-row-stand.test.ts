// The week row's icons over their plates (the lead's rulings of Dec 8, 2026, 2:56 and 2:58 PM MT, on the tools' hand measures of the three approved pictures at frame 600):
// SIZE (the lead's ruling of Dec 8, 2026, 3:51 PM MT, way (i), over the 2:56 PM one): the icon's span is 0.68 of its plate on every layout (iPad's clouds the picture's width again), and the lone sun alone
// takes a size by layout: Desktop's ball is the picture's 110 px, iPad's the picture's 80 px (it stood 86.4 at the stage's box of 0.64);
// LOW: the icon's foot stands over its plate's top face by the layout's own share of the plate's width, the picture's by the ruler.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { codeOf, plateAt, sunLights } from '../src/world/family';
import { ICON, PLACES, SUN } from '../src/world/family/settings';
import { withRowCodes } from './family-row';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
/** iPad's still is this wide in px (Desktop's is 2816). */
const IPAD_STILL_PX = 2388;
function staged(layout: (typeof LAYOUTS)[number]) {
  const address = parseAddress('/', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  // Restated Dec 11, 2026: the row's seven codes are given by the test (tests/family-row.ts); the family no longer fills them in for a frame with no values.
  return { ...withRowCodes(stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config })), reducedMotion: true };
}
/** Each lone sun of the row (I01) with its plate and its light, at rest (reduced motion: no hover, no bob). */
function suns(layout: (typeof LAYOUTS)[number]) {
  const frame = staged(layout), plates = frame.objects.filter((object) => object.part === 'platforms'), lights = sunLights(frame);
  return frame.objects.filter((object) => object.part === 'small-icons' && codeOf(object) === 'I01').map((icon) => {
    const plate = plates.find((object) => object.id === icon.id.replace(/\.icon$/, ''))!, light = lights.reduce((a, b) => (Math.abs(b.centreM[0] - icon.at.position[0]) < Math.abs(a.centreM[0] - icon.at.position[0]) ? b : a));
    const floats = plateAt(plate, frame, plates.length);
    return { frame, icon, light, side: floats.widthM * ICON.spanShare, floats };
  });
}

describe('family-row-stand: the week row\'s icon is the box\'s size and stands as the picture\'s', () => {
  for (const layout of LAYOUTS) {
    it(`${layout}: the drawn span is 0.68 of its plate, and the lone sun is its own share of it by layout`, () => {
      const all = suns(layout);
      expect(all.length).toBeGreaterThan(0);
      expect(ICON.spanShare).toBe(0.68);
      // The ball's radius is the lone sun's share of the span the drawer and the lights take (one line each, the same), times the layout's own.
      for (const { light, side } of all) expect(light.radiusM / (SUN.aloneShare * SUN.aloneTimes[layout] * SUN.ballShare)).toBeCloseTo(side, 9);
    });
    it(`${layout}: the icon's foot stands over its plate's top face by the layout's share`, () => {
      for (const { light, side, floats } of suns(layout)) expect((light.centreM[1] - PLACES.I01.sun[1] * side - side / 2 - floats.restTopY) / floats.widthM).toBeCloseTo(ICON.gapShares[layout], 9);
    });
  }
  it('the shares are the lab cell\'s (sheets 75a to 75c): Desktop 0.065, iPhone 0.05, and iPad 0.055: the cell\'s 0.075 at the stage\'s box of 0.64, less the half of the 0.04 the span grew by (way (i)), so the middle stands where the cell put it', () => {
    expect(ICON.gapShares).toEqual({ desktop: 0.065, ipad: 0.055, iphone: 0.05 });
    expect(ICON.gapShares.ipad + ICON.spanShare / 2).toBeCloseTo(0.075 + 0.64 / 2, 9); // 0.64 is the lab cell's box of sheets 75a to 75c, kept as a number: the icon's middle at rest stands where that cell put it, whatever the stage's own side is today.
  });
  /** A lone sun's ball across, in px of the layout's still (`wide` px wide), by the ball's own radius. */
  const ballPx = (layout: (typeof LAYOUTS)[number], wide: number) => {
    const [{ frame, light }] = suns(layout), eye = frame.camera.position;
    return ((2 * light.radiusM * frame.camera.focalPx) / Math.hypot(light.centreM[0] - eye[0], light.centreM[1] - eye[1], light.centreM[2] - eye[2])) * (wide / config.sizes[layout].width);
  };
  it('Desktop\'s lone sun: the ball\'s outline is the picture\'s 56.25 px in radius in the frame, within 2 px (the lead\'s term of Dec 8, 2026, 10:58 PM MT, item 4 (i), and his ruling of Dec 9, 2:22 AM MT: both rulers and the eye)', () => {
    // The rulers, FRI, frame 600, the still 2816 px wide, picture (approved Desktop 01 Now) | ours: lab/family/ball_exit.py (where the amber ends) 56.25 | 54.50; lab/family/ball_light.py (the
    // outline by light) 55.00 | 57.13. By the eye at 4x the picture's outline lies on its 56.25 circle and ours on the same circle. Our still's outline read 57.13 where this number (the ball's
    // own radius by its distance, not its depth: the ball stands 18 degrees off the lens's axis) is 53.25 px. Old | new: (ballPx / 2) * (57.0 / 55.7), the amber's end | this, the outline.
    // Dec 9, 2026, 2:56 AM MT, the lead's item 1: the ball 0.985 of that (`SUN.aloneTimes.desktop`), so this number is 52.45 and the outline 56.27 by the same share (57.13 over 53.25, read at 1).
    const px = (ballPx('desktop', 2816) / 2) * (57.13 / 53.25);
    expect(px).toBeGreaterThan(56.25 - 2); expect(px).toBeLessThan(56.25 + 2);
  });
  it('iPad\'s lone sun: the ball\'s outline is the picture\'s 41.75 px in radius, within 2 px (it was "78 to 82 px across" by 0.70 of Desktop\'s), and iPad\'s span is the plate\'s 0.68, not the stage\'s box', () => {
    // The same rulers on approved iPad 01 Now, the still 2388 px wide, picture | ours: ball_exit.py 41.75 | 39.75 (ours drawn aside by the row's gold halo: not a size); ball_light.py 42.50 |
    // 41.76; the eye at 4x: ours on the picture's circle. Our still's outline read 41.76 where this number is 40.44 px. Old | new: (ballPx / 2) * (41.5 / 41.8) | this.
    const px = (ballPx('ipad', IPAD_STILL_PX) / 2) * (41.76 / 40.44);
    expect(px).toBeGreaterThan(41.75 - 2); expect(px).toBeLessThan(41.75 + 2);
    // iPhone's picture reads 31.00 (ball_exit.py) and 32.00 (ball_light.py), our still 31.75 and 32.10. Old | new: { desktop: 1, ipad: 0.89, iphone: 1.035 } | this (Desktop alone moved: the lead's 0.985 of 2:56 AM MT, by the eye at 3x and lab/family/ball_light.py's 57.13 on approved Desktop 01 Now's 56.25).
    expect(SUN.aloneTimes).toEqual({ desktop: 0.985, ipad: 0.89, iphone: 1.035 });
  });
  it('I03 stands lower on the row (the lead\'s ruling of Dec 8, 2026, 4:18 PM MT, item 2), as fitted on the grid at 1 to 1: cloud and sun down 0.085 of the span from -0.07 and 0.1, the sun behind 0.79 of the span (0.875 while the ball was 0.27 of the sun\'s width; 0.30 since 6:31 PM MT)', () => {
    expect(PLACES.I03.sun[1]).toBeCloseTo(0.015, 9); expect(PLACES.I03.cloud[1]).toBeCloseTo(-0.155, 9); expect(SUN.behindShare).toBe(0.79);
  });
});
