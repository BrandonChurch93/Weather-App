// A plate whose value has not come carries no icon (Dec 11, 2026): the family's list of codes for a frame staged without values (rain, sun and thunder nobody had forecast, a flagged
// stand-in) is ended. Such a frame's icons hold NO_CODE, the family makes nothing for it, and no sun's light is entered for a sun that is not there.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { codeOf, makeOf, sunLights } from '../src/world/family';
import { NO_CODE, ROW_DAYS } from '../src/world/family/settings';
import { ROW_CODES, withRowCodes } from './family-row';

const config = loadConfig();
function staged(layout: 'desktop' | 'ipad' | 'iphone') {
  const address = parseAddress('/', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}

describe('family-no-code: a plate without its value stands alone', () => {
  for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
    it(`${layout}: a frame staged without values hands every icon of the row no code, and the family makes none and lights none`, () => {
      const frame = staged(layout), icons = frame.objects.filter((object) => object.part === 'small-icons');
      expect(icons.length).toBe(ROW_DAYS);
      for (const icon of icons) { expect(codeOf(icon)).toBe(NO_CODE); expect(makeOf(codeOf(icon))).toBeNull(); }
      expect(sunLights(frame)).toEqual([]);
    });
  }
  it('can fail: the same frame given the row\'s seven codes makes every icon and lights its suns', () => {
    const frame = withRowCodes(staged('desktop')), icons = frame.objects.filter((object) => object.part === 'small-icons');
    expect(ROW_CODES.length).toBe(ROW_DAYS);
    for (const icon of icons) expect(makeOf(codeOf(icon))).not.toBeNull();
    expect(sunLights(frame).length).toBeGreaterThan(0);
  });
});
