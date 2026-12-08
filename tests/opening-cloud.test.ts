// The opening's glass cloud as a staged object (kit/spec/MOTION.md 9.3, Opening first launch; kit/spec/SCREENS.md R47 and `first-open`):
// `openingCloud(input)` gives the cloud and the id of the object of the same staging it becomes.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { openingCloud, stageFrame } from '../src/scenes';
import type { SceneInput } from '../src/scenes/contract';
import { SCULPTURE_ID } from '../src/scenes/plates';
import { OPENING_CLOUD_ID, OPENING_CLOUD_PART, SHOWCASE_KIND } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** CSS px: how far from the frame's middle the cloud's middle is seen on iPhone, the layout an installed app launches on. */
const IPHONE_FROM_MIDDLE_PX = 12;
/** Every screen but Search (which shows the screen underneath). */
const ROUTES = ['now', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'storm', 'warning', 'places', 'sources'];

function inputOf(route: string, layout: Layout): SceneInput {
  const size = config.sizes[layout];
  return {
    address: parseAddress(route, config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: null,
    config,
  };
}

describe('the opening\'s glass cloud', () => {
  for (const layout of LAYOUTS) {
    it(`on the showcase kind's Now it is that kind's own glass, not moved, and becomes it (${layout})`, () => {
      const input = inputOf(`/#/now?kind=${SHOWCASE_KIND}`, layout);
      const { cloud, becomes } = openingCloud(input);
      const glass = stageFrame(input).objects.find((object) => object.id === SCULPTURE_ID)!;
      expect(becomes).toBe(SCULPTURE_ID);
      expect(cloud.id).toBe(OPENING_CLOUD_ID);
      expect(cloud.part).toBe(OPENING_CLOUD_PART);
      expect(cloud.part).toBe(glass.part);
      expect(cloud.unit).toBe(glass.unit);
      expect(cloud.at).toEqual(glass.at);
      expect(cloud.box).toEqual(glass.box);
      expect(cloud.arrival).toBeUndefined();
    });

    it(`it hangs whole over the resting water and is the same cloud on every screen and kind (${layout})`, () => {
      const first = openingCloud(inputOf(`/#/now?kind=${SHOWCASE_KIND}`, layout)).cloud;
      expect(first.at.position[1] - first.box[1] / 2).toBeCloseTo(config.world.sculptureLowM, 9);
      for (const route of ROUTES) {
        const input = inputOf(`/#/${route}`, layout);
        const { cloud, becomes } = openingCloud(input);
        const own = stageFrame(input);
        expect(cloud.at).toEqual(first.at);
        expect(cloud.box).toEqual(first.box);
        expect(cloud.unit).toBe(own.stagedBy);
        expect(own.objects.some((object) => object.id === OPENING_CLOUD_ID)).toBe(false);
        const same = own.objects.find((object) => object.id === SCULPTURE_ID && object.part === OPENING_CLOUD_PART);
        expect(becomes).toBe(same ? SCULPTURE_ID : null);
      }
      for (const kind of Object.keys(config.kinds)) {
        const input = inputOf(`/#/now?kind=${kind}`, layout);
        const { cloud, becomes } = openingCloud(input);
        const sculpture = stageFrame(input).objects.find((object) => object.id === SCULPTURE_ID);
        // Where the kind hangs its own sculpture as the same part (`rainbow`, and `thunderstorm` since Dec 6, 2026), the cloud takes
        // that object's place and box, so nothing moves in the turn; otherwise it is the showcase kind's.
        const same = sculpture && sculpture.part === OPENING_CLOUD_PART ? sculpture : null;
        expect(cloud.at).toEqual((same ?? first).at);
        expect(cloud.box).toEqual((same ?? first).box);
        expect(becomes).toBe(same ? SCULPTURE_ID : null);
        if (becomes !== null) expect(stageFrame(input).objects.some((object) => object.id === becomes)).toBe(true);
      }
    });
  }

  it('needs no values and is pure', () => {
    const input = inputOf('/#/now', 'iphone');
    expect(openingCloud(input)).toEqual(openingCloud({ ...input }));
    expect(JSON.stringify(openingCloud(input))).toBe(JSON.stringify(openingCloud(input)));
  });

  it('on iPhone it is seen at the frame\'s middle, where the launch picture holds the icon', () => {
    const input = inputOf('/#/now', 'iphone');
    const { cloud } = openingCloud(input);
    const camera = stageFrame(input).camera;
    const depth = camera.position[2] - cloud.at.position[2];
    const x = camera.axisX + (cloud.at.position[0] * camera.focalPx) / depth;
    const y = camera.horizonY! - ((cloud.at.position[1] - camera.position[1]) * camera.focalPx) / depth;
    expect(Math.hypot(x - input.format.width / 2, y - input.format.height / 2)).toBeLessThan(IPHONE_FROM_MIDDLE_PX);
  });
});
