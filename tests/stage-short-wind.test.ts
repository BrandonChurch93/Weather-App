// WIND'S FIGURE ON SHORT (row 648, the lead's D1730 (3) of Dec 14, 2026; src/scenes/instruments.settings.ts, `SHORT_FIGURE_SHARE`):
// on a Short frame the figure of streams is drawn at a share of its size about its own middle, so the tips of its tails end clear of
// the page's letters; on every frame that is not Short it is staged as it was, and nothing else of the page changes on Short.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { CameraConfig } from '../src/scenes/camera';
import { RING_DEPTH_SHARE, SHORT_FIGURE_SHARE } from '../src/scenes/instruments.settings';
import { STREAMS } from '../src/world/stage/streams';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const ring = (config.camera as unknown as CameraConfig).heroes.instrumentRing;
const SIZES = [{ width: 560, height: 320 }, { width: 568, height: 320 }, { width: 640, height: 360 }, { width: 667, height: 375 }, { width: 704, height: 396 }, { width: 844, height: 390 }, { width: 852, height: 393 }];
/** The bearings the wind comes from that are tried: the four the letters stand on, and one between. */
const FROM = [0, 90, 180, 270, 225];
/** The W on the reference frame: its ink's near edge stands this share of the ring's half width from the ring's middle (src/ui/screens/reading/places.ts: dx -271.5 of a ring 488 px wide), READ and not owned here. */
const W_NEAR_SHARE = 271.5 / 244;

function frameOf(size: { width: number; height: number }, short: boolean, fromDeg: number | null): WorldFrame {
  const values = fromDeg === null ? null : new Map([['wind.deg', { raw: fromDeg }]]);
  return stageFrame({
    address: parseAddress('/wind', config),
    format: { layout: 'desktop', ...size, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, ...(short ? { short: true } : {}) },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: values as never,
    config,
  });
}
const byId = (frame: WorldFrame, id: string): WorldObject => frame.objects.find((o) => o.id === id)!;

describe('Wind on Short: the figure of streams is drawn smaller about its own middle, clear of the letters (row 648, D1730 (3))', () => {
  it('the share is a named setting; at it the longest of the tails that can meet a letter ends inside the W\'s near edge', () => {
    expect(SHORT_FIGURE_SHARE).toBeGreaterThan(0.8);
    expect(SHORT_FIGURE_SHARE).toBeLessThan(1);
    // The middle stream's tail is the one at the letters' height (its tail 0.02 of the radius off the arrow's line): its tip's reach, drawn at the share.
    const middle = STREAMS.lines[1].lead[0];
    expect(Math.hypot(middle[0], middle[1])).toBeGreaterThan(W_NEAR_SHARE);
    expect(Math.hypot(middle[0], middle[1]) * SHORT_FIGURE_SHARE).toBeLessThan(W_NEAR_SHARE);
  });

  it('on Short the figure\'s box is that share of the ring\'s and it says the share; its place and its turn are as they were', () => {
    for (const size of SIZES) for (const from of FROM) {
      const was = byId(frameOf(size, false, from), 'wind.figure'), now = byId(frameOf(size, true, from), 'wind.figure');
      expect(was.box, `${size.width} from ${from}`).toEqual([ring.widthM, ring.heightM, ring.widthM * RING_DEPTH_SHARE]);
      expect(was.values.drawnShare).toBeUndefined();
      expect(now.box).toEqual([ring.widthM * SHORT_FIGURE_SHARE, ring.heightM * SHORT_FIGURE_SHARE, ring.widthM * RING_DEPTH_SHARE * SHORT_FIGURE_SHARE]);
      expect(now.values.drawnShare).toBe(SHORT_FIGURE_SHARE);
      expect(now.at).toEqual(was.at);
      // Every other value it carries is as it was.
      const { drawnShare: _share, ...rest } = now.values as Record<string, unknown>;
      expect(rest).toEqual(was.values);
    }
  });

  it('nothing else of the page changes on Short: the ring, its marks and the arrow are staged as on a frame that is not Short', () => {
    for (const size of SIZES) {
      const was = frameOf(size, false, 270), now = frameOf(size, true, 270);
      expect(now.objects.length).toBe(was.objects.length);
      for (const object of was.objects) {
        if (object.id === 'wind.figure') continue;
        const other = byId(now, object.id);
        expect(other.at, `${size.width} ${object.id}`).toEqual(object.at);
        expect(other.box, `${size.width} ${object.id}`).toEqual(object.box);
        expect(other.values, `${size.width} ${object.id}`).toEqual(object.values);
      }
    }
  });
});
