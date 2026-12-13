// Wind's arrow (the lead's order of Dec 5, 2026, 6:20 PM MT, item 5): its length and its head by the measure on approved Desktop 04
// (`src/scenes/instruments.settings.ts`), the head at the end the wind is going to and inside the arrow's own length. The shaft
// (`wind.arrow`) ends at the head's base (the lead's fault of Dec 7, 2026, 11:44 AM MT: it ran on to the tip, seen through the cone).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { cameraConfig } from '../src/scenes/camera';
import type { SceneValues } from '../src/scenes/contract';
import { ARROW_HEAD_LENGTH_SHARE, ARROW_HEAD_WIDTH_SHARE, ARROW_HUB_EAST_SHARE, ARROW_LENGTH_SHARE } from '../src/scenes/instruments.settings';
import { FIRST_PLACE_AT, KIND_VALUE, SHOWCASE_KIND } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** The arrow on approved Desktop 04, CSS px: its length and its head's length and width, and how near the staged ones must come. */
const APPROVED_PX = { length: 328, headLength: 62, headWidth: 47, ringWidth: 479 };
const WITHIN_PX = 4;

const partsOf = (layout: Layout, fromDeg: number | null) => {
  const address = parseAddress('/wind', config);
  // RESTATED Dec 12, 2026 (the stage's builder; src/scenes/settings.ts, `NO_WEATHER.reads`). OLD: the fixture's values hold no kind. NEW: they hold
  // the showcase's kind: a Live page with no kind and none of the values Wind reads has no weather known and stages no ring, no arrow and no figure.
  const values = { get: (name: string) => (name === KIND_VALUE ? { raw: SHOWCASE_KIND } : name === 'wind.deg' && fromDeg !== null ? { raw: fromDeg } : undefined), ids: () => [], count: () => 0 } as unknown as SceneValues;
  const frame = stageFrame({ address, format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values, config });
  const find = (id: string) => frame.objects.find((object) => object.id === id)!;
  return { ring: find('wind.ring'), arrow: find('wind.arrow'), head: find('wind.arrow.head') };
};

describe('Wind\'s arrow', () => {
  it('is as long as the picture has it, with a head of the picture\'s size, as shares of the ring\'s width', () => {
    const ring = cameraConfig(config).heroes.instrumentRing.widthM;
    const px = APPROVED_PX.ringWidth / ring;
    for (const layout of LAYOUTS) {
      const { arrow, head } = partsOf(layout, 270);
      // The whole arrow, tail to tip: the shaft and the head on its end.
      expect(Math.abs((arrow.box![1] + head.box![1]) * px - APPROVED_PX.length), layout).toBeLessThanOrEqual(WITHIN_PX);
      expect(Math.abs(head.box![1] * px - APPROVED_PX.headLength), layout).toBeLessThanOrEqual(WITHIN_PX);
      expect(Math.abs(head.box![0] * px - APPROVED_PX.headWidth), layout).toBeLessThanOrEqual(WITHIN_PX);
      expect(arrow.box![1] + head.box![1]).toBeCloseTo(ring * ARROW_LENGTH_SHARE, 12);
      expect(head.box).toEqual([ring * ARROW_HEAD_WIDTH_SHARE, ring * ARROW_HEAD_LENGTH_SHARE, arrow.box![2]]);
    }
  });

  it('turns about the ring\'s hub where the pictures have it: west of the outline\'s middle on Desktop and iPad, on it on iPhone', () => {
    /** The hub (the arrow's middle) east of the outline's middle on approved 04, px, and the outline's width there. */
    const approved: Record<Layout, { east: number; ring: number }> = { desktop: { east: -27.5, ring: 479 }, ipad: { east: -29, ring: 495 }, iphone: { east: 0, ring: 216 } };
    const ringWidth = cameraConfig(config).heroes.instrumentRing.widthM;
    for (const layout of LAYOUTS) {
      for (const fromDeg of [270, 0, null]) {
        const { ring, arrow, head } = partsOf(layout, fromDeg);
        // The hub is the whole arrow's middle: half way from the shaft's tail to the head's tip.
        const turn = (arrow.at.rotation[2] * Math.PI) / 180, span = (arrow.box![1] + head.box![1]) / 2;
        const tail = [arrow.at.position[0] + Math.sin(turn) * (arrow.box![1] / 2), arrow.at.position[1] - Math.cos(turn) * (arrow.box![1] / 2)];
        const hubAt = [tail[0] - Math.sin(turn) * span, tail[1] + Math.cos(turn) * span];
        const east = hubAt[0] - ring.at.position[0];
        expect(east, layout).toBeCloseTo(ringWidth * ARROW_HUB_EAST_SHARE[layout], 12);
        expect(Math.abs((east / ringWidth) * approved[layout].ring - approved[layout].east), layout).toBeLessThanOrEqual(WITHIN_PX);
        expect(hubAt[1], layout).toBeCloseTo(ring.at.position[1], 12);
        expect(arrow.at.position[2], layout).toBe(ring.at.position[2]);
      }
    }
  });

  it('carries its head on the shaft\'s end, at the end the wind is going to, turned as the shaft is; no shaft inside the head', () => {
    const cases: [number | null, number, number][] = [[270, 1, 0], [180, 0, 1], [90, -1, 0], [0, 0, -1], [null, 0, 1]];
    for (const [fromDeg, east, up] of cases) {
      const { arrow, head } = partsOf('desktop', fromDeg);
      // The head's base is the shaft's end: their middles are half of each apart.
      const out = (arrow.box![1] + head.box![1]) / 2;
      expect(head.at.position[0] - arrow.at.position[0], String(fromDeg)).toBeCloseTo(east * out, 9);
      expect(head.at.position[1] - arrow.at.position[1], String(fromDeg)).toBeCloseTo(up * out, 9);
      expect(head.at.position[2]).toBe(arrow.at.position[2]);
      expect(head.at.rotation).toEqual(arrow.at.rotation);
      expect(head.values.towardDeg).toBe(arrow.values.towardDeg);
      expect(head.part).toBe(arrow.part);
    }
  });
});
