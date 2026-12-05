// The frame's reduced-motion word (law M10; the lead's order of Dec 5, 2026, 1:19 PM MT): `WorldFrame.reducedMotion`
// is false unless the stage is told, on every layout, and is carried as it is. No staging reads it: a frame staged
// with it true is the same frame but for the word. What the world receives from the runtime is checked on the built
// app by tests/reduced-motion.mjs.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { Layout } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const WORLD_MS = Date.parse(config.showcase.moment);
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const ADDRESSES = ['/', '/map', '/places', '/tonight', '/?kind=snow'];

const frameOf = (layout: Layout, address: string, reducedMotion?: boolean): WorldFrame =>
  stageFrame({
    address: parseAddress(address, config),
    format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: WORLD_MS,
    place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
    ...(reducedMotion === undefined ? {} : { reducedMotion }),
  });

describe('the frame`s reduced-motion word', () => {
  it('is false by default on the three layouts', () => {
    for (const layout of LAYOUTS) for (const address of ADDRESSES) expect(frameOf(layout, address).reducedMotion).toBe(false);
  });

  it('is carried as told, and nothing else of the frame moves with it', () => {
    for (const layout of LAYOUTS) {
      for (const address of ADDRESSES) {
        const plain = frameOf(layout, address);
        const reduced = frameOf(layout, address, true);
        expect(reduced.reducedMotion).toBe(true);
        expect(frameOf(layout, address, false)).toEqual(plain);
        expect({ ...reduced, reducedMotion: false }).toEqual(plain);
      }
    }
  });
});
