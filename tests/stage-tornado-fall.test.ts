// Tornado's fall (the lead's rulings of Dec 8, 2026, 3:57 and 4:32 AM MT, on the rain's measure of the approved picture): "the
// fall stands under the cloud's right edge at the picture's share of the cloud's width (0.14 by the rain's measure) by the
// cloud's whole depth"; the depth ruled again at 5:27 AM MT, 0.11 of the cloud's width (0.066 m on Desktop: at the whole 0.3 m the
// 15 mm/h row gave about 88 marks in the picture's band against the picture's 29, at 0.066 m 32, the rain's measure). "State that box for the rain": settled with the rain's seat (4:30 AM MT), the rain stays OPEN, so it
// lands on the sea with its rings and keeps its row's density, and says one word of its own, `FALL_SPANNED_VALUE`: 1 where the
// open rain is kept across its box (Tornado), 0 on every other fall of the world, so a move from kind to kind eases it.
// The rule is pinned by the staged cloud's own box; the one number is the setting's.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { fallsOfWorld } from '../src/scenes/map/fall';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { FALL_BOXED_VALUE, FALL_GAP_VALUE, FALL_OPEN, FALL_PARTS, FALL_SPANNED, FALL_SPANNED_VALUE, FALL_UNSPANNED } from '../src/scenes/map/settings';
import { RAIN_DEPTH_SHARE, RAIN_WIDTH_SHARE } from '../src/scenes/tornado/settings';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const frameOf = (address: string, layout: Layout): WorldFrame => {
  const parsed = parseAddress(address, config);
  return stageFrame({
    address: parsed,
    format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config,
  });
};

describe("Tornado's fall", () => {
  for (const layout of LAYOUTS) {
    const frame = frameOf('/now?mode=capture&kind=tornado', layout);
    const cloud = frame.objects.find((o) => o.id === 'now.sculpture')!, rain = frame.objects.find((o) => o.id === 'world.rain')!;
    it(`${layout}: stands under the cloud's right edge, ${RAIN_WIDTH_SHARE} of the cloud's width, ${RAIN_DEPTH_SHARE} of it deep`, () => {
      expect(cloud.part).toBe('glass'); expect(rain.part).toBe('rain');
      expect(rain.box[0]).toBeCloseTo(RAIN_WIDTH_SHARE * cloud.box[0], 9);
      expect(rain.box[2]).toBeCloseTo(RAIN_DEPTH_SHARE * cloud.box[0], 9); // the lead's ruling of Dec 8, 2026, 5:27 AM MT: 0.066 m, not the cloud's whole 0.3 m
      expect(rain.at.position[0] + rain.box[0] / 2).toBeCloseTo(cloud.at.position[0] + cloud.box[0] / 2, 9); // its right face is the cloud's
      expect(rain.at.position[2]).toBeCloseTo(cloud.at.position[2], 9);
    });
    it(`${layout}: reaches from the water to the cloud's under face`, () => {
      expect(rain.at.position[1] - rain.box[1] / 2).toBeCloseTo(0, 9);
      expect(rain.at.position[1] + rain.box[1] / 2).toBeCloseTo(cloud.at.position[1] - cloud.box[1] / 2, 9);
    });
    it(`${layout}: stays open, with no gap said, and says it is kept across its box`, () => {
      expect(rain.values[FALL_BOXED_VALUE]).toBe(FALL_OPEN);
      expect(rain.values[FALL_GAP_VALUE]).toBeUndefined();
      expect(rain.values[FALL_SPANNED_VALUE]).toBe(FALL_SPANNED);
    });
    it(`${layout}: every other fall of the world says the word at ${FALL_UNSPANNED}, on Now and on the Map; Tornado's own says it there on the Map`, () => {
      let falls = 0;
      for (const kind of Object.keys(config.kinds)) for (const screen of ['now', 'map']) {
        for (const fall of frameOf(`/${screen}?mode=capture&kind=${kind}`, layout).objects.filter((o) => fallsOfWorld(o) && FALL_PARTS.includes(o.part))) {
          falls += 1;
          expect(fall.values[FALL_SPANNED_VALUE], `${kind} ${screen} ${fall.id}`).toBe(kind === 'tornado' && screen === 'now' ? FALL_SPANNED : FALL_UNSPANNED);
        }
      }
      expect(falls).toBeGreaterThan(Object.keys(config.kinds).length / 4);
    });
  }
  it('the shares are the picture\'s by the rain\'s measure', () => { expect(RAIN_WIDTH_SHARE).toBe(0.14); expect(RAIN_DEPTH_SHARE).toBe(0.11); });
});
