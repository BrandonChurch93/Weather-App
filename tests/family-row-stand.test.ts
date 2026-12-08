// The week row's icons over their plates (the lead's rulings of Dec 8, 2026, 2:56 and 2:58 PM MT, on the tools' hand measures of the three approved pictures at frame 600):
// SIZE: under a plate too the icon is as wide as the stage's box (`ICON_SIDE_SHARES`, by layout: iPad's 0.64), and Desktop's lone sun's ball is the picture's 110 px;
// LOW: the icon's foot stands over its plate's top face by the layout's own share of the plate's width, the picture's by the ruler.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { ICON_SIDE_SHARES } from '../src/scenes/now/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { codeOf, plateAt, sunLights } from '../src/world/family';
import { ICON, PLACES, SUN } from '../src/world/family/settings';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
function staged(layout: (typeof LAYOUTS)[number]) {
  const address = parseAddress('/', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  return { ...stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config }), reducedMotion: true };
}
/** Each lone sun of the row (I01) with its plate and its light, at rest (reduced motion: no hover, no bob). */
function suns(layout: (typeof LAYOUTS)[number]) {
  const frame = staged(layout), plates = frame.objects.filter((object) => object.part === 'platforms'), lights = sunLights(frame);
  return frame.objects.filter((object) => object.part === 'small-icons' && codeOf(object) === 'I01').map((icon) => {
    const plate = plates.find((object) => object.id === icon.id.replace(/\.icon$/, ''))!, light = lights.reduce((a, b) => (Math.abs(b.centreM[0] - icon.at.position[0]) < Math.abs(a.centreM[0] - icon.at.position[0]) ? b : a));
    return { frame, icon, light, side: icon.box[0] * icon.at.scale[0], floats: plateAt(plate, frame, plates.length) };
  });
}

describe('family-row-stand: the week row\'s icon is the box\'s size and stands as the picture\'s', () => {
  for (const layout of LAYOUTS) {
    it(`${layout}: the drawn span is the box's side, the layout's own share of its plate`, () => {
      const all = suns(layout);
      expect(all.length).toBeGreaterThan(0);
      for (const { light, side, floats } of all) {
        expect(side / floats.widthM).toBeCloseTo(ICON_SIDE_SHARES[layout], 9);
        // The ball's radius is the lone sun's share of the span the drawer and the lights take (one line each, the same).
        expect(light.radiusM / (SUN.aloneShare * SUN.ballShare)).toBeCloseTo(side, 9);
      }
    });
    it(`${layout}: the icon's foot stands over its plate's top face by the layout's share`, () => {
      for (const { light, side, floats } of suns(layout)) expect((light.centreM[1] - PLACES.I01.sun[1] * side - side / 2 - floats.restTopY) / floats.widthM).toBeCloseTo(ICON.gapShares[layout], 9);
    });
  }
  it('the shares are the lab cell\'s (sheets 75a to 75c): Desktop 0.065, iPad 0.075 at its smaller box, iPhone 0.05', () => {
    expect(ICON.gapShares).toEqual({ desktop: 0.065, ipad: 0.075, iphone: 0.05 });
  });
  it('Desktop\'s lone sun: the ball is the picture\'s 110 px across in the frame (it was 103.8 by the tools\' hand measure)', () => {
    const [{ frame, light }] = suns('desktop'), eye = frame.camera.position;
    // In px of the still's frame (2816 wide) by the ball's own radius, where the tree's was 100.5 and the tools' hand read 103.8: the picture's 110 is 106.5 here.
    const px = ((2 * light.radiusM * frame.camera.focalPx) / Math.hypot(light.centreM[0] - eye[0], light.centreM[1] - eye[1], light.centreM[2] - eye[2])) * (2816 / config.sizes.desktop.width);
    expect(px * (103.8 / 100.47)).toBeGreaterThan(109.5); expect(px * (103.8 / 100.47)).toBeLessThan(110.5);
  });
});
