// THE MAP'S FALL GOES BY DENVER'S CLOUD (kit/FAULTS.md 146; the lead's order and rulings of Dec 6, 2026, 6:31 PM and
// 6:46 PM MT; kit/spec/MOTION.md 9.1, 9.2, law M11: "The object's own weather starts as the glass clears").
// On the Map what falls of the kind in view (`world.rain`, and snow or sleet where a kind stages them) is the fall of
// the cloud over Denver. That cloud rides the slab (./land.ts, `ridingAt`): where the land comes late it is not drawn
// before the land at its place is over the water, and its weather is born at `weatherBorn` of its `form`. So the
// fall is born then and not before: a rain staged whole from the first frame fell onto open sea with no cloud over it.
//
// HOW IT IS SAID: through the three words every fall's drawer reads (`born`, `bornStoppedBeats`, `bornStartedBeats`
// of ../settings.ts, the ones `withFallsHeld` writes). No uniform of the rain is touched and no new share is kept:
// the birth is the riders' own `weatherBorn`, heard by the land's hearer.
//
// WHAT IS REMEMBERED, in the hearer alone (./land.ts, `mapFallHeard`): which of five states the fall is in, and with
// two of them ONE MOMENT in motion bars read off the frame the hearer heard (never wall time):
//   - `stopped.atBars`: the frame of the land's first late word, or the last frame that still showed a fall the stage
//     had not said the word on. The drops in the air then finish their fall (MOTION 9.2: "Nothing in the air is
//     removed") and none is born after it. In a move the screen left says the same word from the frame after
//     (THE WAY BACK, below), so the stop is seen from then and not first when the move's words change hands.
//   - `started.atBars`: the frame in which the cloud's weather was born. The first drops leave then and land their
//     fall's time later; a share alone could not say this once the land is whole.
// Each is dropped when its use is past (`FALL_HELD_BEATS` after it), when a frame with nothing falling is drawn off
// the Map, and when a frame's bars are under it (the bars began again or were sought back). Left for a screen with a
// fall, it goes on to its end there. A hearer that never heard a share under 1 holds neither.
// A capture page, a judged still and the film have a whole land in every frame: there the fall is as staged.
//
// ONE LIVE FRAME LATE: the world reads the frame's rain before the land speaks in that frame (src/world/pipeline.ts),
// so a frame is staged by what the hearer heard in the frame before it.

import type { WorldAir, WorldObject } from '../../core/frame';
import { BEATS_PER_BAR } from '../../core/settings';
import { BORN_STARTED_VALUE, BORN_STOPPED_VALUE, BORN_VALUE, FALL_HELD_BEATS, WORLD_ID_START } from '../settings';
import type { Layout } from '../../core/config';
import { FALL_BOXED, FALL_BOXED_VALUE, FALL_DEPTH_M, FALL_DRIVEN_VALUE, FALL_FOOT_M, FALL_GAP_VALUE, FALL_HEIGHT_SHARE, FALL_OPEN, FALL_PARTS, FALL_SPANNED_VALUE, FALL_TOWARD_EYE_M, FALL_UNSPANNED, FALL_WIDTH_SHARE, MAP_WIND_MPH } from './settings';

/**
 * What the hearer holds of the Map's fall.
 * `unheard`: no frame with the slab was heard since a frame with nothing falling in it (or none at all). In a live frame
 *   the fall is held back, since nothing says the land is there; the land's first word decides.
 * `whole`: as staged. The land is whole, or the frame before held a fall in the air and the land has not spoken yet.
 * `stopped`: the land came late; nothing is born since `atBars` and what was in the air lands.
 * `none`: the land is late, the cloud's weather is not born, and nothing is left in the air.
 * `started`: the cloud's weather was born at `atBars`; the fall builds from its first drops.
 */
export type FallHeard =
  | { is: 'unheard' }
  | { is: 'whole' }
  | { is: 'none' }
  | { is: 'stopped'; atBars: number }
  | { is: 'started'; atBars: number };

export const FALL_UNHEARD: FallHeard = { is: 'unheard' };
export const FALL_WHOLE: FallHeard = { is: 'whole' };
export const FALL_NONE: FallHeard = { is: 'none' };

/**
 * The land's word in one frame: the share of it there, whether its riders' weather is born at that share, the frame's
 * bars, and `seen`: whether the frame's falling parts carried what the stage said of them (`fallSeenIn`). Left out: seen.
 */
export interface LandWord { share: number; born: boolean; bars: number; seen?: boolean }

/** Beats of motion time from a remembered moment to `bars`. */
const beatsSince = (bars: number, atBars: number): number => (bars - atBars) * BEATS_PER_BAR;

/** A falling part of the world: one of the world's own that carries `born` (D48; the rule of `withFallsHeld`, ../index.ts). */
export const fallsOfWorld = (object: WorldObject): boolean => object.id.startsWith(WORLD_ID_START) && typeof object.values[BORN_VALUE] === 'number';

/**
 * THE FALL'S OWN BOX ON THE MAP (`FALL_WIDTH_SHARE` and THE FALL'S BOX BY THE PICTURE of ./settings.ts say the rulings and the measures): the world's rain, snow
 * or sleet (`FALL_PARTS`) under Denver's cloud, a driven fall (`FALL_DRIVEN_VALUE`, the blizzard's snow) with them, its wind kept. `under`: the middle of the cloud's under face; `cloudWidthM`: the cloud's width. The box's top is the
 * cloud's under face; its height is the layout's share (`FALL_HEIGHT_SHARE`) of the gap down to `FALL_FOOT_M`, so its floor stands over the land; it is `FALL_DEPTH_M` deep and
 * its middle stands `FALL_TOWARD_EYE_M` toward the eye of the cloud's; and it carries its own height as the rain's gap. The same object under the same id, so a move holds it as one; any other object
 * is handed back as it is. `more`: LAB, LOOK ONLY (D2093 item 4 b): how many times the layout's share the box is high (`MAP_SHOWCASE.fallMore` where the showcase itself is the cloud, else 1).
 */
export function fallUnderCloud(object: WorldObject, under: readonly [number, number, number], cloudWidthM: number, layout: Layout, more: number): WorldObject {
  if (!fallsOfWorld(object) || !FALL_PARTS.includes(object.part)) return object;
  const high = (under[1] - FALL_FOOT_M) * FALL_HEIGHT_SHARE[layout] * more;
  return {
    ...object,
    at: { ...object.at, position: [under[0], under[1] - high / 2, under[2] + FALL_TOWARD_EYE_M] },
    box: [cloudWidthM * FALL_WIDTH_SHARE, high, FALL_DEPTH_M],
    values: { ...object.values, [FALL_GAP_VALUE]: high, [FALL_BOXED_VALUE]: FALL_BOXED, [FALL_SPANNED_VALUE]: FALL_UNSPANNED },
  };
}

/**
 * THE MAP'S AIR (`MAP_WIND_MPH` of ./settings.ts says the ruling): the kind's air with the wind's speed still, so what falls under Denver's cloud is plumb; the
 * direction, the gusts and every other word as the kind has them. A frame that holds a driven fall (`FALL_DRIVEN_VALUE`: the blizzard's snow, which stands in the Map's box
 * as the others do) keeps the kind's air whole: its flecks are driven by the frame's wind in the box too (src/world/weather/parts.ts, the boxed driven snow).
 */
export function mapAir(air: WorldAir, objects: readonly WorldObject[]): WorldAir {
  const driven = objects.some((object) => fallsOfWorld(object) && FALL_PARTS.includes(object.part) && typeof object.values[FALL_DRIVEN_VALUE] === 'number');
  return driven ? air : { ...air, windMph: MAP_WIND_MPH };
}

/**
 * A fall of the world (`FALL_PARTS`) as every screen but the Map stages it: open, and saying so by the carry's word (`FALL_BOXED_VALUE` of
 * ./settings.ts), so a fold with the Map's boxed rain has the number on both sides and eases it. A rain that says the word
 * already (the Map's) and any other object are handed back as they are. A fall that does not say whether it is kept across
 * its box (`FALL_SPANNED_VALUE`) says here that it is not, for the same reason: Tornado's alone says that it is.
 */
export function fallOpen(object: WorldObject): WorldObject {
  if (!fallsOfWorld(object) || !FALL_PARTS.includes(object.part)) return object;
  const unsaid = (word: string): boolean => typeof object.values[word] !== 'number';
  if (!unsaid(FALL_BOXED_VALUE) && !unsaid(FALL_SPANNED_VALUE)) return object;
  return { ...object, values: { [FALL_BOXED_VALUE]: FALL_OPEN, [FALL_SPANNED_VALUE]: FALL_UNSPANNED, ...object.values } };
}

/** What the hearer holds after a frame with the slab in which the land said `word`. */
export function fallHeardNext(heard: FallHeard, word: LandWord): FallHeard {
  // A frame under the remembered moment: the moment is dropped and the word is heard as a first one.
  const was = (heard.is === 'stopped' || heard.is === 'started') && word.bars < heard.atBars ? FALL_UNHEARD : heard;
  const born = word.share >= 1 || word.born;
  // THE FRAME DID NOT SHOW WHAT THE STAGE SAID: a fold's other side lacked the word (src/motion/stageMove.ts,
  // `objectBetween`: a word one side lacks is the side left's until the words change hands), which is so while nothing
  // is heard (`unheard` is said on the Map alone). To the eye nothing has stopped yet. With the cloud's weather born
  // nothing needs to; else the stop is this frame's, so the frame in which the word is first shown stops the births one
  // frame back and every drop in the air lands. A stop counted from an earlier frame took its drops out of the air at once.
  if (word.seen === false) return born ? FALL_WHOLE : { is: 'stopped', atBars: word.bars };
  if (was.is === 'whole') return born ? was : { is: 'stopped', atBars: word.bars };
  if (was.is === 'unheard') return word.share >= 1 ? FALL_WHOLE : born ? { is: 'started', atBars: word.bars } : FALL_NONE;
  if (was.is === 'none') return born ? { is: 'started', atBars: word.bars } : was;
  if (was.is === 'stopped') {
    // What is in the air lands first, also where a birth came sooner than a fall's hold (it cannot on a rise from under the
    // water: tests/map-fall-cloud.test.ts pins the birth no sooner than the hold after the rise began).
    if (beatsSince(word.bars, was.atBars) < FALL_HELD_BEATS) return was;
    return born ? { is: 'started', atBars: word.bars } : FALL_NONE;
  }
  if (!born) return { is: 'stopped', atBars: word.bars };
  return beatsSince(word.bars, was.atBars) >= FALL_HELD_BEATS ? FALL_WHOLE : was;
}

/**
 * What the hearer holds after a frame with no slab (the Map is left). A frame with nothing falling: nothing heard. A frame
 * with a fall: whole, unless the hearer holds a moment of it (THE WAY BACK, below): then the screen come to has its own cloud
 * over its fall, whole and with its weather born, and the moment goes on by the Map's own rule under that word
 * (`fallHeardNext`): what is in the air lands, then the fall begins from its first drops and is whole a hold later.
 */
export function fallHeardLeft(objects: readonly WorldObject[], heard: FallHeard = FALL_UNHEARD, bars = 0): FallHeard {
  if (!objects.some(fallsOfWorld)) return FALL_UNHEARD;
  return heldMoment(heard) ? fallHeardNext(heard, { share: 1, born: true, bars }) : FALL_WHOLE;
}

/**
 * THE WAY BACK (the lead's order of Dec 6, 2026, 7:56 PM MT). THE RULE: while the hearer holds a moment of the fall (a stop,
 * none born, or a start), every screen's stage says that same word on the world's falls (../index.ts, `withFallsHeld`), so a
 * fold of the Map and another screen has it on both sides and no word changes hands (src/motion/stageMove.ts: a word one
 * side lacks is the other's in one frame, which put Now's whole rain in the air at once). `unheard` is not a moment: off the
 * Map nothing has been said of the land, and a fall is as staged.
 */
export const heldMoment = (heard: FallHeard): boolean => heard.is === 'stopped' || heard.is === 'none' || heard.is === 'started';

/**
 * Whether a frame as it was drawn shows what the stage said of the fall under `heard`: every falling part of the world
 * in it carries the word `fallByCloud` wrote. A frame with nothing falling shows nothing else.
 */
export function fallSeenIn(objects: readonly WorldObject[], heard: FallHeard): boolean {
  if (heard.is === 'whole') return true;
  const word = heard.is === 'started' ? BORN_STARTED_VALUE : BORN_STOPPED_VALUE;
  return objects.filter(fallsOfWorld).every((object) => typeof object.values[word] === 'number');
}

/**
 * A staged object of the Map as the fall heard has it at `bars`: a falling part of the world with its three words, any
 * other object as it is. `live` false (capture) is always as staged: the land is whole there in every frame.
 */
export function fallByCloud(object: WorldObject, heard: FallHeard, bars: number, live: boolean): WorldObject {
  if (!live || heard.is === 'whole' || !fallsOfWorld(object)) return object;
  if (heard.is === 'started') {
    const beats = Math.max(0, beatsSince(bars, heard.atBars));
    return beats >= FALL_HELD_BEATS ? object : { ...object, values: { ...object.values, [BORN_STARTED_VALUE]: beats } };
  }
  // A stop as long ago as the hold draws nothing: `none` and `unheard` say it at once, `stopped` when its drops have landed.
  // `born` stays as staged: the stop is in its beats (the births draw a stop by its time and never by the count,
  // src/world/weather/births.ts), and a `born` of 0 here was eased against the screen left's in a move, which thinned the
  // drops in the air by their rank instead of letting them land.
  const beats = heard.is === 'stopped' ? Math.min(Math.max(0, beatsSince(bars, heard.atBars)), FALL_HELD_BEATS) : FALL_HELD_BEATS;
  return { ...object, values: { ...object.values, [BORN_STOPPED_VALUE]: beats } };
}

// THE ONE CELL the hearer writes and the Map's stage reads. It stands here and not in ./land.ts because the stage's
// own file reads it and ./land.ts brings the world's drawers with it; ./land.ts hands the reader on (`mapFallHeard`).
// One for the app: a world has one Map and one hearer of its land.
let heardNow: FallHeard = FALL_UNHEARD;
/** What the Map's hearer holds of the fall, as of the last frame it heard. */
export const mapFallHeard = (): FallHeard => heardNow;
/** The hearer's own line (./land.ts, `came` and `ahead`): nobody else writes the cell. */
export function hearFall(next: FallHeard): void { heardNow = next; }
