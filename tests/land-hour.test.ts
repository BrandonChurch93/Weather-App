// The Map's hour (a first form, Dec 11, 2026): a step of the time bar alone is a move of one beat, in which the slab's numbers
// glide (the hours past now, a layer's share), the land's instant with them, and the interface does not wait for the half.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import { MAP_STEP_BEATS } from '../src/motion/settings';
import { mapNumber, mapShownMs } from '../src/scenes/map/land';

const config = loadConfig();
const shown = (path: string): motion.Shown => ({ address: parseAddress(`${path}${path.includes('?') ? '&' : '?'}mode=capture`, config), layout: 'desktop' });
const slab = (values: WorldObject['values']): WorldObject => ({ id: 'map.slab', part: 'map-slab', unit: 'map', at: { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [1, 1, 1], values } as WorldObject);

describe('the Map\'s hour', () => {
  it('a step of the time bar alone is a move of one beat with no traveller, and no other change is', () => {
    const move = motion.moveBetween(shown('/map?step=2'), shown('/map?step=3'));
    expect(move?.name).toBe('hour-to-hour');
    expect(move?.lengthBeats).toBe(MAP_STEP_BEATS);
    expect(move?.travels).toEqual([]);
    expect([move?.from, move?.to]).toEqual(['2', '3']);
    expect(motion.moveBetween(shown('/map'), shown('/map?step=12'))?.lengthBeats).toBe(MAP_STEP_BEATS);
    expect(motion.moveBetween(shown('/map?step=2'), shown('/map?layer=wind&step=3'))?.name).toBe('tab-to-tab');
    expect(motion.moveBetween(shown('/map?step=2'), shown('/map?step=2'))).toBeNull();
  });
  it('the interface stands on the step asked from the move\'s first frame: only a step alone is told so', () => {
    const at = (path: string) => shown(path).address;
    expect(motion.mapStepAlone(at('/map?step=2'), at('/map?step=3'))).toBe(true);
    expect(motion.mapStepAlone(at('/map?step=2'), at('/map?step=2'))).toBe(false);
    expect(motion.mapStepAlone(at('/map?step=2'), at('/map?layer=wind&step=3'))).toBe(false);
    expect(motion.mapStepAlone(at('/map?step=2'), at('/map?place=boise-id&step=3'))).toBe(false);
    expect(motion.mapStepAlone(at('/now'), at('/map?step=3'))).toBe(false);
  });
  it('the land\'s instant is the frame\'s and the hours on the slab, a part of an hour too', () => {
    const frame = { worldMs: 1_000_000_000_000, unit: 'map' } as WorldFrame;
    expect(mapShownMs(frame, slab({}))).toBe(1_000_000_000_000);
    expect(mapShownMs(frame, slab({ hours: 6 }))).toBe(1_000_000_000_000 + 6 * 3600000);
    expect(mapShownMs(frame, slab({ hours: 0.25 }))).toBe(1_000_000_000_000 + 900000);
    expect(mapNumber(slab({ temperature: 0.5 }), 'temperature')).toBe(0.5);
    expect(mapNumber(slab({ layer: 'wind' }), 'wind')).toBe(0);
  });
});
