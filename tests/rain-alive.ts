// The drops falling in a frame, for tests alone (kit/spec/MOTION.md 12.12 and law M11: "the count of falling drops never
// falls to zero" in a recorded sweep; the lead's ruling of Dec 8, 2026, 2:42 PM MT). Nothing of the product reads this file.
// A drop is counted where the rain's own text counts it: its slot is in use on the frame's layout and level (`slotInUse`),
// it was born while the births went on (`rainBirths` of the frame's rain object through the rain's own frame update, then
// `slotBorn`), and at the frame's place in the loop it has let go and has not landed: its age is past its hang and under
// its hang and its fall (the open rain's fall from the belly to the sea, `Slot.fallShownS`; a boxed rain's through its
// box's height, `boxedAirShare`). The slot list is the page's: the config's seed, the cloud's lobes fitted to the config's
// width and low line, the layout's and the level's count. The glass's hover and a stage's own stretch of the cloud are not
// read: they move a fall's length by a few hundredths and no birth.
//
// How to call it, from a test:
//   import { dropsFalling, leastFalling } from './rain-alive';
//   dropsFalling({ objects, layout, level, motionBars, loopSeconds, reducedMotion })   the count on one frame
//   leastFalling(frames)                                                                the least over a record's frames
// `objects` is the frame's list as the page gives it (the rain's object of part `rain` with its `values`, `at`, `box` and
// `arrival`, and whatever else stands: a box's cloud, a funnel, the hour ring). A frame that holds no rain object counts 0.
import config from '../config/showcase.json';
import type { WorldObject } from '../src/core/frame';
import { CLOUD_LOBES, GLASS } from '../src/world/glass/settings';
import { fitLobes, type Lobe } from '../src/world/glass/shape';
import { MOTION } from '../src/world/shared/motion';
import { slotAgeS, slotBorn } from '../src/world/weather/births';
import { RAIN } from '../src/world/weather/settings';
import { boxedAirShare, rainUniforms, updateRainUniforms, updateRainWeather } from '../src/world/weather/setup';
import { buildSlots, slotInUse, type Slot } from '../src/world/weather/slots';

export type AliveLayout = keyof typeof RAIN.layoutCount;
export type AliveLevel = keyof typeof RAIN.levelCount;
/** One frame of a record: what the page says of it. `motionBars` is the frame's motion time in bars, `loopSeconds` the loop's shown seconds. */
export interface AliveFrame { objects: readonly WorldObject[]; layout: AliveLayout; level: AliveLevel; motionBars: number; loopSeconds: number; reducedMotion?: boolean }

/** The page's slot list and its count in use for a layout and a level: the pipeline's own two lines (`countAt`), built once for each. */
const LISTS = new Map<string, { list: Slot[]; count: number; inUse: number }>();
function slotsOf(layout: AliveLayout, level: AliveLevel, loopSeconds: number): { list: Slot[]; count: number; inUse: number } {
  const key = `${layout} ${level} ${loopSeconds}`, held = LISTS.get(key);
  if (held) return held;
  const countK = RAIN.layoutCount[layout] * RAIN.levelCount[level];
  const count = Math.round(RAIN.bornPerShownSecond * loopSeconds * Math.max(1, countK)), inUse = Math.round(RAIN.bornPerShownSecond * loopSeconds * countK);
  const lobes = fitLobes(CLOUD_LOBES as unknown as Lobe[], GLASS.smoothK, config.world.sculptureWidthM, config.world.sculptureLowM);
  const made = { list: buildSlots(config.seed, count, lobes, GLASS.smoothK, RAIN, MOTION.g, MOTION.S, RAIN.rate.poolMmH).list, count, inUse };
  LISTS.set(key, made);
  return made;
}

/** How many drops are falling on the frame: let go of what they hang from and not yet landed. */
export function dropsFalling(frame: AliveFrame): number {
  const rain = frame.objects.find((object) => object.part === 'rain');
  if (!rain) return 0;
  const u = rainUniforms({ shutterS: MOTION.shutterS, minDrawPx: 2, focalPx: 1000 });
  updateRainUniforms(u, { visibilityM: null, windFromDeg: null, windMph: null, headingDeg: null, objects: [...frame.objects] });
  const said = updateRainWeather(u, rain, { bars: frame.motionBars, loopSeconds: frame.loopSeconds, reducedMotion: frame.reducedMotion === true });
  // `atSea` false says where a drop lands (its box's floor, or under the ring's band), not that none falls: the fall is counted.
  // A rain boxed whole (uBox.z at 1) falls through its box's height (uBox.x); through a move it is counted by the open fall.
  const boxed = u.uBox.value.z >= 1, births = { ...said, atSea: undefined };
  const { list, count, inUse } = slotsOf(frame.layout, frame.level, frame.loopSeconds);
  const loop = (((frame.motionBars / MOTION.loopBars) % 1) + 1) % 1;
  const boxedAirS = boxed ? (boxedAirShare(u.uBox.value.x, frame.loopSeconds) - RAIN.flight.marginShare) * frame.loopSeconds : 0;
  let falling = 0;
  list.forEach((slot, id) => {
    if (!slotInUse(id, inUse, count) || !slotBorn(slot, loop, frame.loopSeconds, births)) return;
    const age = slotAgeS(slot, loop, frame.loopSeconds);
    if (age >= RAIN.hangShownS && age < (boxed ? boxedAirS : RAIN.hangShownS + slot.fallShownS)) falling += 1;
  });
  return falling;
}

/** The least count of falling drops over a record's frames (Infinity for no frame): MOTION 12.12's test asks it over 0. */
export const leastFalling = (frames: readonly AliveFrame[]): number => frames.reduce((least, frame) => Math.min(least, dropsFalling(frame)), Infinity);
