// FALL_AFTER_BEATS against the longest fall of any kind (the lead's ruling of Dec 10, 2026, 7:55 PM MT, (e)).
// A move that ends a fall or begins one keeps the fall's two words on the frame for FALL_AFTER_BEATS past its end
// (src/motion/settings.ts: "as long as a drop born before the end can still be in the air or the new fall is not yet
// full"). That holds only while FALL_AFTER_BEATS is no less than the longest any drop or flake is in the air. Found
// Dec 10: the snow fell slower from tree 36 on (SNOW.fallMS), and the page test that asked the move's end to be the
// arrived address went red by one flake (tests/motion-held.mjs).
//
// Nothing is typed here twice. The kinds are config/showcase.json's own; the screens are those a fall of the world
// is shown on (FALLS_ON); each is staged on the three layouts as the app stages it, and the parts that fall there
// (WORLD_FALLING) are read with the rain's own settings and functions:
//   - rain: RAIN.births.airShownS, "the longest a drop of the list is in the air on any layout", the rain's own word;
//   - snow, falling: the longest fall of the flakes the frame shows, each by `flakeFalls` in the box the stage gives;
//   - snow, driven (the blizzard's flecks): the longest round of the flecks the frame shows, each by `drivenFalls`
//     (the rain's word of Dec 10, 2026, on the lead's D442: the crossings of the seen stream a loop, or the falls
//     down its box), with the box, the air, the list and the box's share taken as the part itself takes them
//     (src/world/weather/parts.ts, the snow's `place`); the open stream and the box under a cloud each on its own line;
//   - the ice's fall: the longest age at which a slot of the list still has a body, by `iceRound().lastS` (a pellet
//     that lands on the plate bounces, skitters, lies and melts there: after a stop the fall is not the fall at rest
//     until that age is past), with the list by `iceShown` and the plate by `icePlateOf`, as the part takes them.
//   - any other falling part: NOT READ, and this file guesses no method.
// The ONE line is red where a fall that is read is longer than FALL_AFTER_BEATS, and red where a fall is NOT READ:
// "no less than the longest fall of any kind" is not said of a kind nobody read.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { FALL_AFTER_BEATS } from '../src/motion/settings';
import { stageFrame } from '../src/scenes';
import { WORLD_FALLING } from '../src/scenes/now/world';
import { FALLS_ON, FIRST_PLACE_AT } from '../src/scenes/settings';
import { MOTION } from '../src/world/shared/motion';
import { buildIceFall, iceRound } from '../src/world/weather/ice';
import { drivingCount, flakesShown, iceCountMost, icePlateOf, iceShown, snowBox, snowView } from '../src/world/weather/parts';
import { RAIN, SNOW } from '../src/world/weather/settings';
import { buildFlakes, drivenFalls, flakeFalls, snowAir } from '../src/world/weather/snow';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS = Object.keys(config.sizes) as Layout[];
const BEAT_S = config.motion.liveBeatSeconds, LOOP_S = MOTION.loopBars * MOTION.beatsPerBar * BEAT_S;
const SCREENS = (Object.keys(FALLS_ON) as (keyof typeof FALLS_ON)[]).filter((screen) => FALLS_ON[screen]);
const KINDS = Object.keys(config.kinds);
const flakes = buildFlakes(config.seed, LOOP_S);
const slots = buildIceFall(config.seed, iceCountMost());
const num = (value: unknown): number | null => (typeof value === 'number' ? value : null);

function staged(address: string, layout: Layout): WorldFrame {
  const parsed = parseAddress(address, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parsed, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}

type Found = { beats: number; by: string } | { notRead: string };

/** One falling part's longest falls in beats (a driven snow under a cloud has two: the open stream and its box), or why one is not read. */
function longestFalls(frame: WorldFrame, object: WorldObject, layout: Layout): Found[] {
  if (object.part === 'rain') return [{ beats: RAIN.births.airShownS / BEAT_S, by: 'RAIN.births.airShownS' }];
  if (object.part === 'snow') {
    const box = snowBox(object);
    const air = { ...snowAir(frame.air, frame.camera.headingDeg, num(object.values.windMph)), eye: frame.camera.position, view: snowView(frame) };
    if (!air.driving) {
      const shown = flakesShown(flakes, object, false, false, LOOP_S).list;
      if (shown.length === 0) return [{ notRead: 'the frame shows no flake of the list' }];
      const falls = Math.min(...shown.map((flake) => flakeFalls(flake, LOOP_S, box.top, air.windMph).falls));
      return [{ beats: LOOP_S / falls / BEAT_S, by: `flakeFalls: ${falls} falls a loop of ${LOOP_S / BEAT_S} beats in a box ${+box.top.toFixed(4)} m high, ${shown.length} flakes shown` }];
    }
    // The driven snow, as the part's own `place` takes it: the open stream, the box under a cloud, or both by the box's share.
    const boxed = num(object.values[RAIN.box.share]) ?? 0;
    return (boxed > 0 ? (boxed < 1 ? [false, true] : [true]) : [false]).map((inBox): Found => {
      const shown = flakesShown(flakes, object, !inBox, false, LOOP_S, drivingCount(layout, 'final'), inBox ? SNOW.driving.boxed.times.high : 1).list;
      if (shown.length === 0) return { notRead: `the frame shows no fleck of the driven snow${inBox ? ' in its box' : ''}` };
      const falls = Math.min(...shown.map((flake) => drivenFalls(flake, LOOP_S, box, air, inBox)));
      return { beats: LOOP_S / falls / BEAT_S, by: `drivenFalls, ${inBox ? 'the box under a cloud' : 'the open stream'}: ${falls} rounds a loop of ${LOOP_S / BEAT_S} beats, ${shown.length} flecks shown` };
    });
  }
  if (object.part === 'ice-fall') {
    const shown = iceShown(slots, object, false, LOOP_S).list;
    if (shown.length === 0) return [{ notRead: 'the frame shows no slot of the ice\'s list' }];
    const plate = icePlateOf(frame.objects), box = snowBox(object);
    const rounds = shown.map((slot) => ({ slot, round: iceRound(slot, LOOP_S, box, plate, MOTION.S) }));
    const last = rounds.reduce((most, one) => (one.round.lastS > most.round.lastS ? one : most));
    const kind = last.slot.pellet ? 'a pellet' : last.slot.rain ? 'a drop' : 'a drip';
    return [{ beats: last.round.lastS / BEAT_S, by: `iceRound().lastS, the last age with a body: ${kind}, ${plate.r > 0 ? 'a plate under the fall' : 'no plate'}; the longest round ${(Math.max(...rounds.map((one) => one.round.roundS)) / BEAT_S).toFixed(3)} beats, ${shown.length} slots shown` }];
  }
  return [{ notRead: `the part ${object.part}: no setting of the rain's says how long its fall is in the air` }];
}

describe('the fall past a move\'s end', () => {
  it('FALL_AFTER_BEATS is no less than the longest fall of any kind, in beats, by the rain\'s own settings', () => {
    const read = new Map<string, { beats: number; where: string[] }>(), notRead = new Map<string, string[]>();
    let stagedCount = 0, falling = 0;
    for (const kind of KINDS) for (const screen of SCREENS) for (const layout of LAYOUTS) {
      const frame = staged(`/${screen}?kind=${kind}`, layout);
      stagedCount += 1;
      for (const object of frame.objects.filter((one) => WORLD_FALLING.includes(one.id))) {
        falling += 1;
        const where = `${kind} on ${screen}, ${layout}`;
        for (const found of longestFalls(frame, object, layout)) {
          if ('notRead' in found) notRead.set(found.notRead, [...(notRead.get(found.notRead) ?? []), where]);
          else {
            const key = `${object.part}: ${found.beats.toFixed(3)} beats (${found.by})`;
            read.set(key, { beats: found.beats, where: [...(read.get(key)?.where ?? []), where] });
          }
        }
      }
    }
    const few = (list: string[]) => `${list.slice(0, 3).join('; ')}${list.length > 3 ? ` and ${list.length - 3} more` : ''}`;
    const lines = [...read].sort((a, b) => b[1].beats - a[1].beats).map(([key, one]) => `${one.beats > FALL_AFTER_BEATS ? 'LONGER ' : 'fits   '} ${key}: ${few(one.where)}`);
    const unread = [...notRead].map(([why, where]) => `NOT READ ${why}: ${few(where)}`);
    console.log([`fall-after: FALL_AFTER_BEATS ${FALL_AFTER_BEATS} beats (${FALL_AFTER_BEATS / BEATS_PER_BAR} bars); ${stagedCount} frames staged (${KINDS.length} kinds, ${SCREENS.length} screens a fall is shown on, ${LAYOUTS.length} layouts), ${falling} falling parts on them`, ...lines, ...unread].join('\n'));
    // The staging is what it reads: a table with no falling part would pass by reading nothing.
    expect(falling).toBeGreaterThan(0);
    expect(read.size).toBeGreaterThan(0);
    const wrong = [...lines.filter((line) => line.startsWith('LONGER')), ...unread];
    expect(wrong, `FALL_AFTER_BEATS is ${FALL_AFTER_BEATS} beats`).toEqual([]);
  });
});
