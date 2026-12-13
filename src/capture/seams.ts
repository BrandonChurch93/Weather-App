// What the page hands the runtime for a state staged, as pure functions of the options (src/capture/drawn.ts,
// `RuntimeOptions`): the address the interface draws for an address asked, and the interface's own places on the frame
// that go to the stage in the format (src/core/frame.ts, `WorldFormat.ring`, `week`, `places`).
import type { Address } from '../app/address';
import type { WorldPlaces, WorldRing, WorldWeek } from '../core/frame';
import type { MotionBars } from '../core/time';
import { moveNow, moverAt, moverFollow, type Mover, type Shown } from '../motion';
import type { FaceInstant, FaceSize, RuntimeOptions } from './drawn';

/** The address the runtime stages for one asked: the page's `staged` word for it, or the address as it stands. */
export function addressStaged(asked: Address, staged: RuntimeOptions['staged']): Address {
  return staged ? staged(asked) : asked;
}

/**
 * The mover for a frame of the live window. The mover is seated when the runtime is made, on the state the address
 * had then; values that come before the world's first picture can change the state the interface draws (a Storm link
 * with no storm warned is the Map). The window's first frame has no picture before it to move from, so it stages the
 * state as it stands, at rest: a visitor never sees a screen that was never drawn give way to the one asked. Every
 * later frame follows a change as a move, from this frame's motion time.
 * A CARD THAT CANNOT PLAY A MOVE CUTS IT (`cut`, the page's word: src/app/hold.ts, `createSlowCard`). Motion time takes
 * no more than its cap from any one frame (kit/spec/MOTION.md line 111), so where a frame costs seconds a move's beats
 * are counted in frames, and the interface, which stands on the address a move leaves until its half (D120), stood on
 * the screen left for most of a minute after a press. There the state asked is staged at rest in the same frame: the
 * picture and the words of the screen asked come together, one frame after the press. Pure.
 */
export function moverOfLiveFrame(mover: Mover, next: Shown, nowBars: MotionBars, first: boolean, options: { underFinger?: boolean; cut?: boolean } = {}): Mover {
  if (first) return moverAt(next, mover.reducedMotion);
  const followed = moverFollow(mover, next, nowBars, options);
  return options.cut === true && moveNow(followed, nowBars) !== null ? moverAt(next, mover.reducedMotion) : followed;
}

/** The format's seams from the page: each is on the format only where the page hands its option. */
export interface FormatSeams { ring?: WorldRing | null; week?: WorldWeek | null; places?: WorldPlaces | null }

/**
 * The seams of one state staged. `instant` is asked only where `places` is handed (it reads the move and the opening).
 * `ring` and `week` are asked with the size first, `places` with the address first and the instant last, as `face` is:
 * the orders the page hands them in (src/app/main.tsx).
 */
export function formatSeams(options: Pick<RuntimeOptions, 'ring' | 'week' | 'places'>, address: Address, size: FaceSize, instant: () => FaceInstant): FormatSeams {
  return {
    ...(options.ring ? { ring: options.ring(size, address) } : {}),
    ...(options.week ? { week: options.week(size, address) } : {}),
    ...(options.places ? { places: options.places(address, size, instant()) } : {}),
  };
}
