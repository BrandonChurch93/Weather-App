// The hurricane on the Storm page, a first form (src/scenes/storm/, `STORM_HURRICANE`; the lead's order of Dec 11, 2026, 4:12 PM
// MT, (5)). Held here: under the kind `hurricane` the page stages Now's glass spiral in the tower's place and no piece of the
// tower; the spiral stands on the sculpture's axis inside the tower's whole box; the rod, the slab and the curtain stay; under any
// other kind the page is as it was.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { cameraConfig, onLayout } from '../src/scenes/camera';
import { SCULPTURE_HEIGHT_SHARE } from '../src/scenes/hurricane/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import storm from '../src/scenes/storm/index';
import { stormHurricane, stormSculpture } from '../src/scenes/storm/sculpture';
import { SLAB_TOP_M, STORM_HURRICANE } from '../src/scenes/storm/settings';
import { builtParts } from '../src/world';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;

function staged(layout: (typeof LAYOUTS)[number], query: string) {
  const address = parseAddress(`/storm?mode=capture${query}`, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}

describe('the hurricane on the Storm page', () => {
  it('stands in the tower\'s place under the kind hurricane, and nowhere else', () => {
    for (const layout of LAYOUTS) {
      const frame = staged(layout, '&kind=hurricane');
      expect(frame.objects.filter((object) => object.part === 'storm-sculpture'), layout).toEqual([]);
      expect(frame.objects.filter((object) => object.part === STORM_HURRICANE.part), layout).toEqual([stormHurricane(config, layout)]);
      for (const kept of ['storm.slab', 'storm.curtain', 'storm.rod']) expect(frame.objects.some((object) => object.id === kept), `${layout} ${kept}`).toBe(true);
      for (const query of ['', '&kind=thunderstorm', '&kind=tornado']) {
        const other = staged(layout, query);
        expect(other.objects.filter((object) => object.part === STORM_HURRICANE.part), `${layout} ${query}`).toEqual([]);
        expect(other.objects.filter((object) => object.part === 'storm-sculpture'), `${layout} ${query}`).toEqual(stormSculpture(config, layout));
      }
    }
  });

  it('is Now\'s spiral by its shape, on the axis, inside the tower\'s whole box, its foot at the dish\'s', () => {
    for (const layout of LAYOUTS) {
      const hero = cameraConfig(config).heroes.storm;
      const one = stormHurricane(config, layout);
      expect(one.id).toBe(STORM_HURRICANE.id);
      expect(one.at.position[0]).toBe(0);
      expect(one.at.position[2]).toBe(0);
      expect(one.box[1] / one.box[0]).toBeCloseTo(SCULPTURE_HEIGHT_SHARE, 12);
      expect(one.box[0]).toBeLessThanOrEqual(onLayout(hero.widthM, layout) + 1e-12);
      expect(one.box[1]).toBeLessThanOrEqual(hero.heightM + 1e-12);
      expect(one.at.position[1] - one.box[1] / 2).toBeCloseTo(SLAB_TOP_M + hero.hoverM, 12);
    }
  });

  it('is a part the scene names and the world has built', () => {
    expect(storm.parts).toContain(STORM_HURRICANE.part);
    expect(builtParts()).toContain(STORM_HURRICANE.part);
  });
});
