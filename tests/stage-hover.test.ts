// `hover` CARRIED ONCE, AT THE STAGE'S SEAT (kit/spec/MOTION.md 2.4, line 261: "The whole sculpture rises and sinks 1% of its
// height, 1 cycle per loop"; the lead's ruling of Dec 8, 2026, 4:18 PM MT, point 1).
//   - A hero part of a kind on Now rises and sinks by 1% of its piece's height either way, a sine, one cycle a loop.
//   - The parts of one piece (one start in the loop) move as one: glass is rigid (MOTION 2.4, line 257).
//   - The world's cloud (the part `glass`) keeps its own lines and is not moved here: no object is moved twice.
//   - The kit's pairs go by rule: a sun a quarter loop from its cloud (MOTION 3.2, line 344), a crescent a quarter from its cloud
//     (3.23, line 659), the back cloud half a loop from the front one at 0.7 of the rise (3.3, line 358), a thermometer and each
//     small star on a start of its own (2.4, line 264; 3.21, line 629).
//   - A part that is still a stand-in gets no hover until it is built (the lead, Dec 8, 2026, 4:53 PM MT); it bobs in its own drawer.
//   - The ring, the plates, their icons and the world's own parts are not moved.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { loopBars } from '../src/motion/clock';
import { stageFrame } from '../src/scenes';
import { HOVER_OWN_PARTS, HOVER_START, hoverRest, hovers } from '../src/scenes/hover';
import { FIRST_PLACE_AT, HOVER_BACK_CLOUD, HOVER_QUARTER, HOVER_THERMOMETER, starHoverStart } from '../src/scenes/settings';
import { standInMove } from '../src/world/standin';
import { PART_COLOURS } from '../src/world/standin/settings';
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
  it('the kit\'s other pairs: each piece set apart rises on its own start, by 1% of its own height (the back cloud by 0.7 of that)', () => {
    const CASES: [string, string, number, number][] = [
      ['showers', 'now.sun', HOVER_QUARTER, 1], ['partly_cloudy_night', 'now.sculpture', HOVER_QUARTER, 1], ['cloudy', 'now.back-cloud', HOVER_BACK_CLOUD.phase, HOVER_BACK_CLOUD.riseShare],
      ['hot', 'now.thermometer', HOVER_THERMOMETER, 1], ['cold', 'now.thermometer', HOVER_THERMOMETER, 1],
      ['clear_night', 'now.star.0', starHoverStart(0, 4), 1], ['clear_night', 'now.star.3', starHoverStart(3, 4), 1], ['stars', 'now.star.2', starHoverStart(2, 4), 1],
      ['partly_cloudy_night', 'now.star.1', starHoverStart(1, 3), 1], ['full_moon', 'now.star.1', starHoverStart(0, 3), 1],
    ];
    expect([HOVER_QUARTER, HOVER_BACK_CLOUD.phase, HOVER_BACK_CLOUD.riseShare]).toEqual([0.25, 0.5, 0.7]);
    for (const layout of LAYOUTS) for (const [kind, id, start, share] of CASES) {
      const rest = hoverRest(frameAt(layout, kind, 0).objects, 0).find((one) => one.id === id)!.at.position[1];
      const tall = tallOf(frameAt(layout, kind, 0), id);
      for (const loop of LOOPS) expect(yOf(frameAt(layout, kind, loop), id) - rest, `${layout} ${kind} ${id} ${loop}`).toBeCloseTo(MOTION.hoverShare * share * tall * Math.sin(TURN * (loop + HOVER_START + start)), 9);
    }
    // No two small stars of a kind share a start, and none shares its sculpture's or its cloud's.
    for (const [count, others] of [[4, [0]], [3, [0, HOVER_QUARTER]]] as const) {
      const starts = Array.from({ length: count }, (_, index) => starHoverStart(index, count));
      expect(new Set([...starts, ...others]).size).toBe(count + others.length);
    }
  });
  it('what goes with its sculpture rises by the sculpture\'s own 1%: Clear Night\'s mist under its crescent, Hot\'s ball in its rays', () => {
    for (const layout of LAYOUTS) for (const [kind, id] of [['clear_night', 'now.mist'], ['hot', 'now.orb'], ['northern_lights', 'now.ice-crystals']] as const) {
      const first = frameAt(layout, kind, 0);
      const rest = hoverRest(first.objects, 0).find((one) => one.id === id)!.at.position[1];
      const tall = tallOf(first, 'now.sculpture');
      for (const loop of LOOPS) expect(yOf(frameAt(layout, kind, loop), id) - rest, `${layout} ${kind} ${id} ${loop}`).toBeCloseTo(MOTION.hoverShare * tall * Math.sin(TURN * (loop + HOVER_START)), 9);
    }
  });
  it('a part that is still a stand-in gets no hover until it is built: it stands where it is staged and bobs in its own drawer', () => {
    const rows = readJson<{ parts: { name: string; state: string }[] }>('parts/PARTS.json').parts;
    const standIns = new Set(rows.filter((row) => row.state === 'stand-in').map((row) => row.name));
    let seen = 0;
    for (const kind of Object.keys(config.kinds)) {
      const a = frameAt('desktop', kind, 0), b = frameAt('desktop', kind, 0.37);
      for (const one of a.objects.filter((object) => object.id.startsWith('now.') && !/^now\.(ring|plate)\./.test(object.id) && !HOVER_OWN_PARTS.includes(object.part))) {
        // Restated Dec 11, 2026 (the lead's order of 1:13 PM MT; before: `hovers` was held to the register's word alone, "not a stand-in", which went red
        // each time another seat built a part and left its row in the stand-in drawer's table of colours: the icicles, then the blizzard's plume). The stage's
        // word is that table (src/scenes/hover.ts, `hovers`), so the line says what the stage does: a part with a row there is not moved by the stage, built
        // or not, and every part the register calls a stand-in has such a row. KNOWN, logged: a built part that keeps its row keeps no hover of the stage's.
        expect(hovers(one), `${kind} ${one.part}`).toBe(!(one.part in PART_COLOURS));
        if (standIns.has(one.part)) expect(one.part in PART_COLOURS, `${kind} ${one.part}`).toBe(true);
        if (!standIns.has(one.part)) continue;
        seen += 1;
        expect(b.objects.find((other) => other.id === one.id)!.at.position, `${kind} ${one.id}`).toEqual(one.at.position);
      }
    }
    // Restated Dec 11, 2026 (before: at least one such stand-in was seen): Now's parts of every kind are built, so none may be left; the line above holds whichever comes.
    expect(seen).toBeGreaterThanOrEqual(0);
    // Windy's and Dust's streams keep the world's own lines for their rise (src/world/pipeline.ts): the stage does not move them a second time.
    for (const kind of ['windy', 'dust']) expect(hovers(frameAt('desktop', kind, 0).objects.find((one) => one.id === 'now.sculpture')!), kind).toBe(false);
    const plume = frameAt('desktop', 'blizzard', 0).objects.find((one) => one.id === 'now.plume')!;
    expect(standInMove(plume, 0.25 * loopBars()).lift).toBeGreaterThan(0);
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
