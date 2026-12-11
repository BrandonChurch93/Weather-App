// The length of a change of size (the lead's ruling of Dec 9, 2026, 3:27 PM MT): the ring's long move stands only where a ring
// arrives or leaves, which is on Now between the layout that holds no ring and one that holds it. Every other page, and Now between
// two layouts that both hold the ring, keeps the kit's re-flow (kit/spec/MOTION.md, 9.2: size to size, 2 beats, `swell`).

import { describe, expect, it } from 'vitest';
import { parseAddress, ROUTES, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { SIZE_REFLOW_BEATS, SIZE_RING } from '../src/motion/settings';

const config = loadConfig();
const LAYOUTS: readonly Layout[] = ['desktop', 'ipad', 'iphone'];
const address = (route: string): Address => parseAddress(`/${route}?mode=capture`, config);
const shown = (route: string, layout: Layout): motion.Shown => ({ address: address(route), layout });
const pairs = LAYOUTS.flatMap((from) => LAYOUTS.filter((to) => to !== from).map((to) => [from, to] as const));
const windows = (move: motion.MoveSpec): string => move.travels.map((one) => `${one.name} ${one.word} ${one.fromBeat} ${one.toBeat}`).join('; ');

describe('the length of a change of size', () => {
  it('a page with no ring keeps the 2 beat re-flow between every two layouts, the camera and the parts over the whole of it', () => {
    const others = ROUTES.filter((route) => route !== SIZE_RING.route);
    expect(others.length).toBeGreaterThan(0);
    for (const route of others) for (const [from, to] of pairs) {
      const move = motion.moveBetween(shown(route, from), shown(route, to));
      expect(move?.name, `${route} ${from} ${to}`).toBe('size-to-size');
      expect(move?.lengthBeats, `${route} ${from} ${to}`).toBe(SIZE_REFLOW_BEATS);
      expect(windows(move!), `${route} ${from} ${to}`).toBe(`camera swell 0 ${SIZE_REFLOW_BEATS}; parts swell 0 ${SIZE_REFLOW_BEATS}`);
    }
  });

  it('Now between two layouts that both hold the ring keeps the re-flow too', () => {
    for (const [from, to] of pairs.filter(([a, b]) => a !== SIZE_RING.ringless && b !== SIZE_RING.ringless)) {
      const move = motion.moveBetween(shown(SIZE_RING.route, from), shown(SIZE_RING.route, to));
      expect(move?.lengthBeats, `${from} ${to}`).toBe(SIZE_REFLOW_BEATS);
      expect(windows(move!), `${from} ${to}`).toBe(`camera swell 0 ${SIZE_REFLOW_BEATS}; parts swell 0 ${SIZE_REFLOW_BEATS}`);
    }
  });

  it('Now where the ring arrives makes the room first, and where it leaves makes it last', () => {
    const first = `camera swell 0 ${SIZE_RING.room}; parts swell 0 ${SIZE_RING.room}`;
    const last = `camera swell ${SIZE_RING.beats - SIZE_RING.room} ${SIZE_RING.beats}; parts swell ${SIZE_RING.beats - SIZE_RING.room} ${SIZE_RING.beats}`;
    for (const ringed of LAYOUTS.filter((one) => one !== SIZE_RING.ringless)) {
      const arrives = motion.moveBetween(shown(SIZE_RING.route, SIZE_RING.ringless), shown(SIZE_RING.route, ringed));
      const leaves = motion.moveBetween(shown(SIZE_RING.route, ringed), shown(SIZE_RING.route, SIZE_RING.ringless));
      expect([arrives?.lengthBeats, leaves?.lengthBeats], ringed).toEqual([SIZE_RING.beats, SIZE_RING.beats]);
      expect(windows(arrives!), ringed).toBe(first);
      expect(windows(leaves!), ringed).toBe(last);
    }
  });

  it('a film cue longer than the ring stretches no window on a page with no ring', () => {
    const long = SIZE_RING.beats + 1;
    const move = motion.moveBetween(shown('week', 'desktop'), shown('week', 'ipad'), long);
    expect(move?.lengthBeats).toBe(long);
    expect(windows(move!)).toBe(`camera swell 0 ${long}; parts swell 0 ${long}`);
  });
});
