// 5. `readout(name, motionBars)` (kit/05-ARCHITECTURE.md, The frame
// interface): the numbers the tests of kit/spec/MOTION.md, 11 need, by name.
// Every one is a pure function of motion time and `config/showcase.json`.

import { BEATS_PER_BAR } from '../core/settings';
import { splitBars, type MotionBars } from '../core/time';
import { beatsOfBars, liveBeatSeconds, liveSecondsOfBars, loopBars, loopPhase, scheduleBars, timeBarStep } from './clock';
import { breathing } from './view';

const READERS = {
  /** Motion time itself, in bars. */
  'motion.bars': (bars: MotionBars) => bars,
  /** The whole bars passed. */
  bar: (bars: MotionBars) => splitBars(bars).bar,
  /** The beat inside the bar, 0 up to 4. */
  beat: (bars: MotionBars) => splitBars(bars).share * BEATS_PER_BAR,
  /** Beats since motion time 0. */
  beats: (bars: MotionBars) => beatsOfBars(bars),
  /** How far past a whole beat, 0 up to 1. 0 on a beat (M4). */
  'beat.offset': (bars: MotionBars) => { const beats = beatsOfBars(bars); return beats - Math.floor(beats); },
  /** Loop phase p of the 2-bar loop (M5). */
  'loop.phase': (bars: MotionBars) => loopPhase(bars),
  'loop.bars': () => loopBars(),
  'loop.index': (bars: MotionBars) => Math.floor(bars / loopBars()),
  /** Phase of the 8-bar schedule of events (M5, M6). */
  'schedule.phase': (bars: MotionBars) => loopPhase(bars, scheduleBars()),
  'schedule.bars': () => scheduleBars(),
  'schedule.beat': (bars: MotionBars) => loopPhase(bars, scheduleBars()) * scheduleBars() * BEATS_PER_BAR,
  /** The live bar and beat, from `motion.liveBeatSeconds`. */
  'live.beatSeconds': () => liveBeatSeconds(),
  'live.barSeconds': () => liveSecondsOfBars(1),
  'live.seconds': (bars: MotionBars) => liveSecondsOfBars(bars),
  /** Breathing (12.10). */
  'breathe.sideMm': (bars: MotionBars) => breathing(bars).sideMm,
  'breathe.heightMm': (bars: MotionBars) => breathing(bars).heightMm,
  /** The Map's play (kit/spec/SCREENS.md, R27), counted as if play was pressed at motion time 0. */
  'map.play.phase': (bars: MotionBars) => loopPhase(bars, loopBars('map.play')),
  'map.play.step': (bars: MotionBars) => timeBarStep(beatsOfBars(bars)),
  'map.play.fallback.step': (bars: MotionBars) => timeBarStep(beatsOfBars(bars), true),
} satisfies Record<string, (bars: MotionBars) => number>;

export type ReadoutName = keyof typeof READERS;
export const READOUT_NAMES = Object.keys(READERS) as readonly ReadoutName[];

/** A named number at a motion time. A name the module does not carry throws: a test never reads a silent 0. */
export function readout(name: ReadoutName | (string & {}), motionBars: MotionBars): number {
  const reader = (READERS as Record<string, (bars: MotionBars) => number>)[name];
  if (!reader) throw new Error(`The motion module has no readout named ${name}.`);
  return reader(motionBars);
}
