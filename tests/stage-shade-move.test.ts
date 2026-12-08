// The shade of a frame in a move (src/scenes/shade.ts, `shadeInMove`; kit/spec/MOTION.md, D58, R04 and law M11): the keep-out is the
// sculpture's seen box under the camera and the glass of the instant, the depth is the number carried, and the blocks and the
// fall-off stay the arrived state's. With the instant's own camera, glass and depth it is the state drawn alone, to the last figure.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { shadeInMove, stageFrame } from '../src/scenes';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const DENVER = { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 };
/** The showcase's own instant: the sun up over Denver, so a bright kind's shade is deep. */
const DAY_MS = Date.parse(config.showcase.moment);
/** A depth no end carries, so the test sees the number given and not an end's. */
const CARRIED = 0.123;

function frameOf(layout: Layout, address: string): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(address, config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: DAY_MS,
    place: DENVER,
    values: null,
    config,
  });
}

describe('the shade of a frame in a move', () => {
  it('is the state drawn alone where the camera, the glass and the depth are the state\'s own', () => {
    for (const layout of LAYOUTS) {
      for (const address of ['/now?kind=snow', '/now?kind=rain', '/wind?kind=sunny', '/week?kind=fog']) {
        const frame = frameOf(layout, address);
        expect(shadeInMove(frame.shade, frame.format, frame, frame.shade!.depth), `${layout} ${address}`).toEqual(frame.shade);
      }
    }
  });

  it('keeps the sculpture as the instant stages it, carries the depth given, and leaves the blocks and the fall-off the arrived state\'s', () => {
    for (const layout of LAYOUTS) {
      const arrived = frameOf(layout, '/now?kind=snow'), left = frameOf(layout, '/wind?kind=snow');
      const first = shadeInMove(arrived.shade, arrived.format, left, CARRIED)!;
      expect(first.keep, layout).toEqual(left.shade!.keep);
      expect(first.keep, layout).not.toEqual(arrived.shade!.keep);
      expect(first.depth, layout).toBe(CARRIED);
      expect(first.blocks, layout).toBe(arrived.shade!.blocks);
      expect(first.fallPx, layout).toBe(arrived.shade!.fallPx);
      // The arrived shade is not written on.
      expect(arrived.shade!.depth, layout).not.toBe(CARRIED);
    }
  });

  it('a frame with no shade stays with none', () => {
    const frame = frameOf('desktop', '/now?kind=snow');
    expect(shadeInMove(null, frame.format, frame, CARRIED)).toBeNull();
    expect(shadeInMove(undefined, frame.format, frame, CARRIED)).toBeUndefined();
  });
});
