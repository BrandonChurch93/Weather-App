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
//   - snow, driven (the blizzard's flecks) and the ice's fall: NOT READ. No setting of the rain's says how long one
//     is in the air, and this file guesses no method (asked of the rain's builder Dec 10, 2026, 8:20 PM MT).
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
import { flakesShown, snowBox } from '../src/world/weather/parts';
import { RAIN } from '../src/world/weather/settings';
import { buildFlakes, flakeFalls, snowAir } from '../src/world/weather/snow';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS = Object.keys(config.sizes) as Layout[];
const BEAT_S = config.motion.liveBeatSeconds, LOOP_S = MOTION.loopBars * MOTION.beatsPerBar * BEAT_S;
const SCREENS = (Object.keys(FALLS_ON) as (keyof typeof FALLS_ON)[]).filter((screen) => FALLS_ON[screen]);
const KINDS = Object.keys(config.kinds);
const flakes = buildFlakes(config.seed, LOOP_S);

function staged(address: string, layout: Layout): WorldFrame {
  const parsed = parseAddress(address, config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parsed, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}

/** One falling part's longest fall in beats, or why it is not read. */
function longestFall(frame: WorldFrame, object: WorldObject): { beats: number; by: string } | { notRead: string } {
  if (object.part === 'rain') return { beats: RAIN.births.airShownS / BEAT_S, by: 'RAIN.births.airShownS' };
  if (object.part === 'snow') {
    const air = snowAir(frame.air, frame.camera.headingDeg, typeof object.values.windMph === 'number' ? object.values.windMph : null);
    if (air.driving) return { notRead: 'the driven snow\'s flecks: no setting of the rain\'s says how long one is in the air' };
    const box = snowBox(object), shown = flakesShown(flakes, object, false, false, LOOP_S).list;
    if (shown.length === 0) return { notRead: 'the frame shows no flake of the list' };
    const falls = Math.min(...shown.map((flake) => flakeFalls(flake, LOOP_S, box.top, air.windMph).falls));
    return { beats: LOOP_S / falls / BEAT_S, by: `flakeFalls: ${falls} falls a loop of ${LOOP_S / BEAT_S} beats in a box ${+box.top.toFixed(4)} m high, ${shown.length} flakes shown` };
  }
  return { notRead: `the part ${object.part}: no setting of the rain's says how long its fall is in the air` };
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
        const where = `${kind} on ${screen}, ${layout}`, found = longestFall(frame, object);
        if ('notRead' in found) notRead.set(found.notRead, [...(notRead.get(found.notRead) ?? []), where]);
        else {
          const key = `${object.part}: ${found.beats.toFixed(3)} beats (${found.by})`;
          read.set(key, { beats: found.beats, where: [...(read.get(key)?.where ?? []), where] });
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
