// THE CARRY'S FALL (the lead's order of Dec 7, 2026, 1:00 AM MT, THE FALL (c); kit/spec/MOTION.md 9.2, law M11, and 9.4, Now to
// Map: "The showcase sculpture is seen smaller and smaller and becomes the map's cloud").
//   - The world's rain says one word beside its gap, `FALL_BOXED_VALUE`: 0 wherever it is staged open, 1 on the Map.
//   - The snow and the sleet say it as the rain does (the lead's word of Dec 7, 2026, 9:10 AM MT), and the blizzard's driven snow
//     too, its wind kept (his word of Dec 8, 2026, 8:29 AM MT: the Map's driven fall travels by the model's scale).
//   - It is ONE object through Now to the Map and back; on every frame a rain is in the air under the travelling cloud's under
//     face, and the word goes from one end to the other with no step.
// Held on real frames (`stageFrame`), folded by the mover's own `stageMove`.
import { beforeEach, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame, WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { moveEndBars, moveState, screenMove } from '../src/motion/moves';
import { stageMove } from '../src/motion/stageMove';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FALL_WHOLE, hearFall } from '../src/scenes/map/fall';
import { FALL_BOXED, FALL_BOXED_VALUE, FALL_DRIVEN_VALUE, FALL_GAP_VALUE, FALL_OPEN, FALL_TOWARD_EYE_M, HURRICANE, SLAB_THICK_M } from '../src/scenes/map/settings';
import { BORN_STARTED_VALUE, BORN_STOPPED_VALUE, BORN_VALUE, FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
/** The kinds whose world holds a rain (src/scenes/now/world.ts). */
const RAINS = ['rain', 'showers', 'rainbow', 'heavy_rain', 'thunderstorm', 'tornado', 'hurricane'];
const SCULPTURE = 'now.sculpture', CLOUD = 'map.cloud.denver', RAIN = 'world.rain', CURTAIN = 'storm.curtain';
/** The other falls of the world and the kinds that hold each (src/scenes/now/world.ts): the snow and the sleet. */
const SNOW = 'world.snow', SLEET = 'world.sleet';
const OTHER_FALLS: readonly (readonly [string, string])[] = [['snow', SNOW], ['ice', SLEET]];
const FALLS: readonly string[] = [RAIN, SNOW, SLEET];
// A live frame's step: a sixtieth of a second, in bars (a beat is the config's second).
const FRAME_BARS = 1 / 60 / config.motion.liveBeatSeconds / BEATS_PER_BAR;
// The move begins a quarter of a beat past a beat, as a press does that is not on the beat (it is lengthened to end on one).
const START_BARS = 3 + 0.25 / BEATS_PER_BAR;
const NEAR = 1e-9;
/** `swell`'s steepest slope (3x^2 - 2x^3 at its half), and the room over it a frame's step of the word may take. */
const SWELL_STEEPEST = 1.5, STEP_ROOM = 1.01;
/**
 * The box's top less Now's belly, metres, on every layout: the two numbers sent to the rain (Dec 7, 2026, 3:16 AM MT). It was told
 * as one number, 0.21, when the slab was 0.07 m thick; it is the slab's thickness and 0.14 m over the land's top, and it is told so
 * here (Dec 15, 2026) since the box rides on the land: on a slab of 0.07 m this asks the same 0.21 as before.
 */
const TOP_RISES_OVER_LAND_M = 0.14, TOP_RISES_M = SLAB_THICK_M + TOP_RISES_OVER_LAND_M;

const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const staged = (path: string, bars: number, layout: Layout): WorldFrame => {
  const address = parseAddress(path, config);
  return stageFrame({ address, format: formatOf(layout), motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
const asStaged = (frame: WorldFrame): Staged => ({ camera: frame.camera, air: frame.air, objects: [...frame.objects] });
/** Every frame of the move between two addresses, from its first to the one before its end, as the mover folds it. */
function framesOf(fromPath: string, toPath: string, layout: Layout): { bars: number; objects: readonly WorldObject[] }[] {
  const move = screenMove(parseAddress(fromPath, config).route, parseAddress(toPath, config).route);
  const end = moveEndBars(move, START_BARS);
  const frames: { bars: number; objects: readonly WorldObject[] }[] = [];
  for (let bars = START_BARS; bars < end - NEAR; bars += FRAME_BARS) {
    frames.push({ bars, objects: stageMove(asStaged(staged(fromPath, bars, layout)), asStaged(staged(toPath, bars, layout)), moveState(move, START_BARS, bars)).objects });
  }
  return frames;
}
const named = (objects: readonly WorldObject[], id: string): WorldObject | undefined => objects.find((one) => one.id === id);
const topOf = (object: WorldObject): number => object.at.position[1] + (object.box[1] * object.at.scale[1]) / 2;
const lowOf = (object: WorldObject): number => object.at.position[1] - (object.box[1] * object.at.scale[1]) / 2;

beforeEach(() => hearFall(FALL_WHOLE));

describe('the carry\'s word at rest', () => {
  it('the world\'s rain says it open on Now and boxed on the Map beside its gap, under every kind that rains, on every layout', () => {
    for (const layout of LAYOUTS) for (const kind of RAINS) {
      const now = named(staged(`/?kind=${kind}`, START_BARS, layout).objects, RAIN)!, map = named(staged(`/map?kind=${kind}`, START_BARS, layout).objects, RAIN)!;
      expect(now.values[FALL_BOXED_VALUE], `${layout} ${kind} Now`).toBe(FALL_OPEN);
      expect(now.values[FALL_GAP_VALUE], `${layout} ${kind} Now's gap`).toBeUndefined();
      expect(map.values[FALL_BOXED_VALUE], `${layout} ${kind} Map`).toBe(FALL_BOXED);
      expect(map.values[FALL_GAP_VALUE], `${layout} ${kind} Map's gap`).toBeCloseTo(map.box[1], 12);
      // The hurricane's rain begins under its own body over its own place, not under Denver's cloud (a first form, Dec 11, 2026).
      if (kind === HURRICANE.kind) expect(topOf(map), `${layout} ${kind} top`).toBeCloseTo(named(staged(`/map?kind=${kind}`, START_BARS, layout).objects, 'map.hurricane')!.at.position[1] - HURRICANE.thickM / 2, 9);
      else expect(topOf(map) - topOf(now), `${layout} ${kind} top`).toBeCloseTo(TOP_RISES_M, 9);
    }
  });

  it('the snow and the sleet say it too: open on Now, and on the Map boxed in the rain\'s own box under Denver\'s cloud, on every layout', () => {
    for (const layout of LAYOUTS) for (const [kind, id] of OTHER_FALLS) {
      const now = named(staged(`/?kind=${kind}`, START_BARS, layout).objects, id)!, onMap = staged(`/map?kind=${kind}`, START_BARS, layout).objects;
      const map = named(onMap, id)!, cloud = named(onMap, CLOUD)!, rain = named(staged('/map?kind=rain', START_BARS, layout).objects, RAIN)!;
      expect(now.values[FALL_BOXED_VALUE], `${layout} ${kind} Now`).toBe(FALL_OPEN);
      expect(now.values[FALL_GAP_VALUE], `${layout} ${kind} Now's gap`).toBeUndefined();
      expect(map.values[FALL_BOXED_VALUE], `${layout} ${kind} Map`).toBe(FALL_BOXED);
      expect(map.values[FALL_GAP_VALUE], `${layout} ${kind} Map's gap`).toBeCloseTo(map.box[1], 12);
      expect(topOf(map), `${layout} ${kind} top`).toBeCloseTo(lowOf(cloud), 9);
      expect(map.at.position, `${layout} ${kind} place`).toEqual(rain.at.position);
      expect(map.box, `${layout} ${kind} box`).toEqual(rain.box);
    }
  });

  it('the blizzard\'s driven snow says it too (the lead\'s word of Dec 8, 2026, 8:29 AM MT: the Map\'s driven fall travels by the model\'s scale): open on Now, and on the Map boxed in the rain\'s own box under Denver\'s cloud with its wind kept, on every layout', () => {
    for (const layout of LAYOUTS) {
      const now = named(staged('/?kind=blizzard', START_BARS, layout).objects, SNOW)!, onMap = staged('/map?kind=blizzard', START_BARS, layout).objects;
      const map = named(onMap, SNOW)!, cloud = named(onMap, CLOUD)!, rain = named(staged('/map?kind=rain', START_BARS, layout).objects, RAIN)!;
      expect(now.values[FALL_BOXED_VALUE], `${layout} Now`).toBe(FALL_OPEN);
      expect(now.values[FALL_GAP_VALUE], `${layout} Now's gap`).toBeUndefined();
      expect(map.values[FALL_BOXED_VALUE], `${layout} Map`).toBe(FALL_BOXED);
      expect(map.values[FALL_GAP_VALUE], `${layout} Map's gap`).toBeCloseTo(map.box[1], 12);
      expect(topOf(map), `${layout} top`).toBeCloseTo(lowOf(cloud), 9);
      expect(map.at.position, `${layout} place`).toEqual(rain.at.position);
      expect(map.box, `${layout} box`).toEqual(rain.box);
      expect(typeof now.values[FALL_DRIVEN_VALUE], `${layout} Now's wind`).toBe('number');
      expect(map.values[FALL_DRIVEN_VALUE], `${layout} Map's wind`).toBe(now.values[FALL_DRIVEN_VALUE]);
    }
  });

  it('nothing else says it: no part but the three falls, and Storm\'s curtain keeps its gap alone (a boxed rain with no word stays as it is)', () => {
    for (const path of ['/?kind=snow', '/map?kind=snow', '/?kind=ice', '/map?kind=ice', '/?kind=blizzard', '/map?kind=blizzard', '/storm', '/?kind=sunny']) {
      for (const object of staged(path, START_BARS, 'desktop').objects) if (!FALLS.includes(object.id)) expect(object.values[FALL_BOXED_VALUE], `${path} ${object.id}`).toBeUndefined();
    }
    const curtain = named(staged('/storm', START_BARS, 'desktop').objects, CURTAIN)!;
    expect(typeof curtain.values[FALL_GAP_VALUE]).toBe('number');
    expect(curtain.values[FALL_BOXED_VALUE]).toBeUndefined();
  });
});

describe('the carry\'s fall through the move', () => {
  for (const [from, to, first, last, fall] of [['/?kind=rainbow', '/map?kind=rainbow', FALL_OPEN, FALL_BOXED, RAIN], ['/map?kind=rainbow', '/?kind=rainbow', FALL_BOXED, FALL_OPEN, RAIN], ['/?kind=thunderstorm', '/map?kind=thunderstorm', FALL_OPEN, FALL_BOXED, RAIN], ['/?kind=snow', '/map?kind=snow', FALL_OPEN, FALL_BOXED, SNOW], ['/map?kind=snow', '/?kind=snow', FALL_BOXED, FALL_OPEN, SNOW], ['/?kind=ice', '/map?kind=ice', FALL_OPEN, FALL_BOXED, SLEET]] as const) {
    it(`${from} to ${to}: on every frame one fall (${fall}) is in the air under the travelling cloud's under face, and the word has no step`, () => {
      for (const layout of LAYOUTS) {
        const frames = framesOf(from, to, layout);
        const mostStep = (SWELL_STEEPEST / frames.length) * STEP_ROOM;
        let before: number = first;
        frames.forEach(({ objects }, n) => {
          const at = `${layout} frame ${n}`;
          const rains = objects.filter((one) => one.id === fall);
          expect(rains.length, at).toBe(1);
          const rain = rains[0]!, cloud = (named(objects, SCULPTURE) ?? named(objects, CLOUD))!;
          // In the air: born whole, no stop and no start said.
          expect(rain.values[BORN_VALUE], at).toBe(1);
          expect(rain.values[BORN_STOPPED_VALUE], at).toBeUndefined();
          expect(rain.values[BORN_STARTED_VALUE], at).toBeUndefined();
          // Under the cloud's under face: its top meets it, its middle is under the cloud's across, and it is no wider. In depth its
          // middle goes from under the cloud's (Now) to `FALL_TOWARD_EYE_M` toward the eye of it (the Map; the lead's ruling of
          // Dec 7, 2026, 7:13 PM MT), never further, and the cloud's middle stays over its box, so the rain finds its cloud.
          expect(topOf(rain), at).toBeCloseTo(lowOf(cloud), 9);
          expect(rain.at.position[0], at).toBeCloseTo(cloud.at.position[0], 9);
          const toEye = rain.at.position[2] - cloud.at.position[2];
          expect(toEye, at).toBeGreaterThanOrEqual(-NEAR);
          expect(toEye, at).toBeLessThanOrEqual(FALL_TOWARD_EYE_M + NEAR);
          expect(toEye, at).toBeLessThan((rain.box[2] * rain.at.scale[2]) / 2);
          expect(rain.box[0], at).toBeLessThanOrEqual(cloud.box[0] * cloud.at.scale[0]);
          // The word: a number on every frame, between its ends, one way, no step.
          const word = rain.values[FALL_BOXED_VALUE] as number;
          expect(typeof word, at).toBe('number');
          expect(Math.abs(word - before), at).toBeLessThanOrEqual(mostStep);
          expect((word - before) * (last - first), at).toBeGreaterThanOrEqual(0);
          before = word;
        });
        expect(Math.abs(last - before), `${layout} the last step`).toBeLessThanOrEqual(mostStep);
      }
    });
  }

  // The driven fall (the blizzard's snow) hangs from no cloud on Now and stands under Denver's on the Map: one object on every
  // frame of the move, born whole, its wind kept, and the word between its ends, one way, with no step.
  for (const [from, to, first, last] of [['/?kind=blizzard', '/map?kind=blizzard', FALL_OPEN, FALL_BOXED], ['/map?kind=blizzard', '/?kind=blizzard', FALL_BOXED, FALL_OPEN]] as const) {
    it(`${from} to ${to}: on every frame one driven fall (${SNOW}) is in the air with its wind, and the word has no step`, () => {
      for (const layout of LAYOUTS) {
        const frames = framesOf(from, to, layout);
        const mostStep = (SWELL_STEEPEST / frames.length) * STEP_ROOM;
        let before: number = first;
        frames.forEach(({ objects }, n) => {
          const at = `${layout} frame ${n}`;
          const snows = objects.filter((one) => one.id === SNOW);
          expect(snows.length, at).toBe(1);
          const snow = snows[0]!;
          expect(snow.values[BORN_VALUE], at).toBe(1);
          expect(snow.values[BORN_STOPPED_VALUE], at).toBeUndefined();
          expect(snow.values[BORN_STARTED_VALUE], at).toBeUndefined();
          expect(snow.values[FALL_DRIVEN_VALUE], at).toBe(config.kinds.blizzard.windMph);
          const word = snow.values[FALL_BOXED_VALUE] as number;
          expect(typeof word, at).toBe('number');
          expect(Math.abs(word - before), at).toBeLessThanOrEqual(mostStep);
          expect((word - before) * (last - first), at).toBeGreaterThanOrEqual(0);
          before = word;
        });
        expect(Math.abs(last - before), `${layout} the last step`).toBeLessThanOrEqual(mostStep);
      }
    });
  }
});
