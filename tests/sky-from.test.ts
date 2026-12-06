// Two skies in one frame (O27, the lead's ruling of Dec 5, 2026): `WorldFrame.skyFrom` is the leaving sky of a cross-over, the
// runtime's word. The stage passes it through untouched and reads none of it; absent, the frame has no such field.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame, WorldSkyFrom } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { SceneInput } from '../src/scenes/contract';
import { airOf } from '../src/scenes/shared';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const PATHS = ['/', '/?kind=thunderstorm', '/tonight', '/wind', '/map', '/storm', '/places', '/search'];

const frameOf = (path: string, layout: Layout, more: Partial<SceneInput> = {}): WorldFrame => {
  const parsed = parseAddress(path, config);
  return stageFrame({
    address: parsed,
    format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 2,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
    ...more,
  });
};

/** A leaving sky: another place, another instant, another heading and another kind's air. */
const leaving: WorldSkyFrom = {
  place: { id: 'nampa-id', latDeg: 43.54, lonDeg: -116.56, utcOffsetMinutes: -420 } as WorldSkyFrom['place'],
  worldMs: Date.parse(config.showcase.moment) - 5 * 3600 * 1000,
  headingDeg: 135,
  air: airOf(parseAddress('/?kind=snow', config), config),
  share: 0.625,
};

describe('the leaving sky of a cross-over', () => {
  it('absent, the frame has no such field', () => {
    for (const layout of LAYOUTS) for (const path of PATHS) expect('skyFrom' in frameOf(path, layout), `${layout} ${path}`).toBe(false);
  });

  it('given, it is on the frame as it was handed, the same object, and null stays null', () => {
    for (const layout of LAYOUTS) for (const path of PATHS) {
      const before = JSON.stringify(leaving);
      const frame = frameOf(path, layout, { skyFrom: leaving });
      expect(frame.skyFrom, `${layout} ${path}`).toBe(leaving);
      expect(JSON.stringify(leaving)).toBe(before);
      expect(frameOf(path, layout, { skyFrom: null }).skyFrom, `${layout} ${path}`).toBeNull();
    }
  });

  it('nothing else of the frame reads it: the instant, the place, the camera, the air and the objects are the frame\'s own', () => {
    for (const layout of LAYOUTS) for (const path of PATHS) {
      const plain = frameOf(path, layout);
      const { skyFrom, ...rest } = frameOf(path, layout, { skyFrom: leaving });
      expect(skyFrom).toBe(leaving);
      expect(rest, `${layout} ${path}`).toEqual(plain);
    }
  });

  it('an icon keeps its `panel` (the lead\'s ruling A: the interface names the panel an icon stands on; the stage hands the icons on whole)', () => {
    const icons = [
      { id: 'tab:now', rect: { x: 300, y: 20, width: 20, height: 20 }, code: 'I01', state: 'rest', phase: 1, panel: 'tabs' },
      { id: 'under:search', rect: { x: 900, y: 20, width: 20, height: 20 }, code: 'I05', state: 'rest', phase: 1, panel: null },
      { id: 'hour:1', rect: { x: 100, y: 400, width: 20, height: 20 }, code: 'I09', state: 'rest', phase: 1 },
    ];
    for (const layout of LAYOUTS) for (const path of PATHS) {
      const frame = frameOf(path, layout, { icons });
      expect(frame.icons, `${layout} ${path}`).toEqual(icons);
      expect(frame.icons[0].panel).toBe('tabs');
      expect('panel' in frame.icons[2]).toBe(false);
    }
  });
});
