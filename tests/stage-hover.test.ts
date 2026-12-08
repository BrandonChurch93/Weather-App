// `hover` CARRIED ONCE, AT THE STAGE'S SEAT (kit/spec/MOTION.md 2.4, line 261: "The whole sculpture rises and sinks 1% of its
// height, 1 cycle per loop"; the lead's ruling of Dec 8, 2026, 4:18 PM MT, point 1).
//   - A hero part of a kind on Now rises and sinks by 1% of its piece's height either way, a sine, one cycle a loop.
//   - The parts of one piece (one start in the loop) move as one: glass is rigid (MOTION 2.4, line 257).
//   - The world's cloud (the part `glass`) keeps its own lines and is not moved here: no object is moved twice.
//   - The kit's pairs go by rule: Partly Cloudy's sun a quarter loop from its cloud (MOTION 3.2, line 344).
//   - The ring, the plates, their icons and the world's own parts are not moved.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { loopBars } from '../src/motion/clock';
import { stageFrame } from '../src/scenes';
import { HOVER_OWN_PARTS, HOVER_START, hoverRest } from '../src/scenes/hover';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { MOTION } from '../src/world/shared/motion';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const TURN = 2 * Math.PI;

const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null });
function frameAt(layout: Layout, kind: string, loop: number): WorldFrame {
  const address = parseAddress(`/now?kind=${kind}`, config);
  return stageFrame({ address, format: formatOf(layout), motionBars: loop * loopBars(), worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
}
const yOf = (frame: WorldFrame, id: string): number => frame.objects.find((one) => one.id === id)!.at.position[1];
const tallOf = (frame: WorldFrame, id: string): number => { const one = frame.objects.find((o) => o.id === id)!; return one.box[1] * one.at.scale[1]; };
const LOOPS = [0, 0.12, 0.25, 0.37, 0.5, 0.62, 0.75, 0.87];

describe('hover at the stage\'s seat (MOTION 2.4)', () => {
  it('Sunny: the three parts of the one sun rise and sink together, 1% of the piece\'s height either way, one cycle a loop', () => {
    for (const layout of LAYOUTS) {
      const rest = hoverRest(frameAt(layout, 'sunny', 0).objects, 0);
      const tall = Math.max(...['now.sculpture', 'now.orb', 'now.core'].map((id) => tallOf(frameAt(layout, 'sunny', 0), id)));
      const lifts: number[] = [];
      for (const loop of LOOPS) {
        const frame = frameAt(layout, 'sunny', loop);
        const want = MOTION.hoverShare * tall * Math.sin(TURN * (loop + HOVER_START));
        for (const id of ['now.sculpture', 'now.orb', 'now.core']) expect(yOf(frame, id) - rest.find((one) => one.id === id)!.at.position[1]).toBeCloseTo(want, 9);
        lifts.push(want);
      }
      expect(Math.max(...lifts)).toBeGreaterThan(0.9 * MOTION.hoverShare * tall);
      expect(Math.min(...lifts)).toBeLessThan(-0.9 * MOTION.hoverShare * tall);
      // One cycle a loop: the loop's end meets its start.
      expect(yOf(frameAt(layout, 'sunny', 1), 'now.orb')).toBeCloseTo(yOf(frameAt(layout, 'sunny', 0), 'now.orb'), 9);
    }
  });
  it('Partly Cloudy: the sun rides a quarter loop from the cloud; the world\'s cloud is not moved here', () => {
    expect(HOVER_OWN_PARTS).toContain('glass');
    for (const layout of LAYOUTS) {
      const rest = hoverRest(frameAt(layout, 'partly_cloudy', 0).objects, 0);
      const sunRest = rest.find((one) => one.id === 'now.sun')!.at.position[1];
      const tall = tallOf(frameAt(layout, 'partly_cloudy', 0), 'now.sun');
      for (const loop of LOOPS) {
        const frame = frameAt(layout, 'partly_cloudy', loop);
        expect(yOf(frame, 'now.sculpture')).toBe(rest.find((one) => one.id === 'now.sculpture')!.at.position[1]);
        expect(yOf(frame, 'now.sun') - sunRest).toBeCloseTo(MOTION.hoverShare * tall * Math.sin(TURN * (loop + HOVER_START + 0.25)), 9);
      }
    }
  });
  it('nothing but a kind\'s own hero parts moves: the ring, the plates, their icons and the world\'s parts stand', () => {
    for (const layout of LAYOUTS) for (const kind of ['sunny', 'partly_cloudy', 'rain', 'full_moon']) {
      const a = frameAt(layout, kind, 0), b = frameAt(layout, kind, 0.37);
      for (const one of a.objects) {
        if (/^now\.(ring|plate)\.|^world\./.test(one.id)) expect(b.objects.find((other) => other.id === one.id)!.at.position, `${layout} ${kind} ${one.id}`).toEqual(one.at.position);
      }
      // The rest seat (the rise taken off) is the same at every instant.
      const rested = hoverRest(b.objects, b.motionBars).map((one) => one.at.position), was = hoverRest(a.objects, a.motionBars).map((one) => one.at.position);
      rested.forEach((position, i) => position.forEach((value, k) => expect(value).toBeCloseTo(was[i][k], 12)));
    }
  });
});
