// The whole world follows the hour the Map's time bar shows (the lead's order of 4:17 PM MT, Dec 11, 2026; kit/spec/MOTION.md 8.1:
// "The time shown (the knob on the time bar) decides where clouds, rain, storms, colours and the edge of night are"). The hours
// past now are a number on the slab; the sky and the sea take their light for the frame's instant with those hours added
// (src/scenes/map/shown.ts, read by the pipeline's one call of `state`). What a page draws is the sheet's to show.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { SLAB_PART } from '../src/scenes/map/settings';
import { SHOWN_HOUR_MS, shownHoursOf, worldShownMs } from '../src/scenes/map/shown';
import { lightOf } from '../src/world/light/frame';
import { config } from './camera-shared';

const DENVER = { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 };
const NOW_MS = Date.parse(config.showcase.moment);
const slab = (values: WorldObject['values']): WorldObject => ({ id: 'map.slab', part: SLAB_PART, unit: 'map', position: [0, 0, 0], box: [1, 1, 1], values } as unknown as WorldObject);
const frame = (objects: WorldObject[]): Pick<WorldFrame, 'worldMs' | 'objects'> => ({ worldMs: NOW_MS, objects });
const sunUp = (ms: number): number => lightOf({ worldMs: ms, place: DENVER, camera: { headingDeg: 0 } }).sunAltitudeDeg;

describe('the instant the Map shows', () => {
  it('is the frame\'s own where the bar stands at NOW, where the slab names no hours and where the frame has no slab', () => {
    expect(worldShownMs(frame([slab({ hours: 0 })]))).toBe(NOW_MS);
    expect(worldShownMs(frame([slab({ layer: 'rain' })]))).toBe(NOW_MS);
    expect(worldShownMs(frame([slab({ hours: 'six' as never })]))).toBe(NOW_MS);
    expect(worldShownMs(frame([]))).toBe(NOW_MS);
  });

  it('is the hours of the bar past it, and glides with the number through a step', () => {
    expect(shownHoursOf(frame([slab({ hours: 6 })]))).toBe(6);
    expect(worldShownMs(frame([slab({ hours: 6 })]))).toBe(NOW_MS + 6 * SHOWN_HOUR_MS);
    expect(worldShownMs(frame([slab({ hours: 6.25 })]))).toBe(NOW_MS + 6.25 * SHOWN_HOUR_MS);
  });

  it('puts the sun where that hour has it: from the showcase dusk, night at 6 hours and morning at 12', () => {
    const dusk = sunUp(worldShownMs(frame([slab({ hours: 0 })])));
    const night = sunUp(worldShownMs(frame([slab({ hours: 6 })])));
    const morning = sunUp(worldShownMs(frame([slab({ hours: 12 })])));
    expect(night).toBeLessThan(dusk);
    expect(night).toBeLessThan(-6);
    expect(morning).toBeGreaterThan(10);
  });

  it('is what the pipeline hands the sky and the sea: its one call of state takes it', () => {
    const text = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(text.match(/\bstate\(frame\.motionBars, ([^,]+),/)?.[1]).toBe('worldShownMs(frame)');
  });
});
