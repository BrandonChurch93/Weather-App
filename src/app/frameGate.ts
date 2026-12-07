// The frame gate of a live page (the lead's ruling of Dec 5, 2026, 7:17 AM MT; O10 in kit/PROGRESS.md).
// A browser starts the next animation frame while the card is still drawing the last one, so on a slow card two
// world frames are in flight at once and a picture reaches the page two frame times after its tick (MEASURED,
// tests/live-cost.mjs). The gate lets a tick start no world frame while the last one's fence has not ended:
// one frame in flight, and the picture one frame time after its tick. A tick that is held back draws nothing and
// reads no time: the next frame drawn reads the clock at its own tick, so its instant is the page's.
// Capture has no tick and no gate: there a frame is drawn when it is asked for, one at a time.
// This file holds no page and no clock: it is handed the card's fence and the injected clock's seconds.

/**
 * `off`: every tick draws. `wait`: a tick draws only when every frame's fence has ended. `auto`: as `wait` while
 * the card itself is slow (the last frame measured took it longer than `slowSeconds`) or the frame longest in
 * flight has stood longer than that; else every tick draws (a card that keeps up is left alone).
 * Until one frame has been measured `auto` is `wait` too (the gate's start, Dec 7, 2026): at the second tick
 * nothing is measured yet and the first frame's fence, set at the end of its own draw, has stood a few ms, so
 * neither reason could hold there and a slow card had two heavy frames in flight at once at the start.
 */
export type FrameGate = 'off' | 'wait' | 'auto';
export const FRAME_GATES: readonly FrameGate[] = ['off', 'wait', 'auto'];

/** The card's side, as the app hands it (WebGL2's `fenceSync`, `getSyncParameter`, `deleteSync`). */
export interface FenceCalls<Fence> {
  /** A fence after everything asked of the card so far. */
  set(): Fence;
  /** True once the card has finished everything before the fence. */
  ended(fence: Fence): boolean;
  drop(fence: Fence): void;
}

export interface FrameGateRead {
  mode: FrameGate;
  /** The frames whose fence has not been seen ended. */
  inFlight: number;
  /**
   * The card's own time for the last frame measured, seconds: from its tick, or from the tick that saw the frame
   * before it ended when that came later, to the tick that first saw its fence ended. Null until one is.
   * A fence is read at a tick, so this comes in whole display frames.
   */
  tookSeconds: number | null;
  /** The ticks held back so far. */
  held: number;
}

export interface FrameGateHand {
  /** At a tick's start: true when this tick may draw a world frame. */
  mayDraw(): boolean;
  /** After a tick has drawn one. */
  drew(): void;
  read(): FrameGateRead;
  /** The frames whose fence has been seen ended, in all (0 for good under `off`, which sets no fence): what the level's rule counts (src/app/level.ts). */
  ended(): number;
}

export function createFrameGate<Fence>(mode: FrameGate, slowSeconds: number, calls: FenceCalls<Fence>, seconds: () => number): FrameGateHand {
  /** Oldest first. */
  let standing: { fence: Fence; setAt: number }[] = [];
  let endSeenAt: number | null = null;
  let took: number | null = null;
  let held = 0;
  let endedInAll = 0;
  return {
    mayDraw() {
      if (mode === 'off') return true;
      const now = seconds();
      // Fences end in the order they were set: the ones seen ended at this tick share the time since the card was last seen free.
      let ended = 0;
      while (ended < standing.length && calls.ended(standing[ended]!.fence)) ended += 1;
      if (ended > 0) {
        const from = Math.max(standing[0]!.setAt, endSeenAt ?? standing[0]!.setAt);
        took = (now - from) / ended;
        endSeenAt = now;
        endedInAll += ended;
        standing.slice(0, ended).forEach((one) => calls.drop(one.fence));
        standing = standing.slice(ended);
      }
      if (standing.length === 0) return true;
      // Until one frame has been measured the card's speed is not known: `auto` waits as `wait` does.
      if (mode === 'wait' || took === null || took > slowSeconds || now - standing[0]!.setAt > slowSeconds) {
        held += 1;
        return false;
      }
      return true;
    },
    drew() {
      if (mode === 'off') return;
      standing.push({ fence: calls.set(), setAt: seconds() });
    },
    read: () => ({ mode, inFlight: standing.length, tookSeconds: took, held }),
    ended: () => endedInAll,
  };
}
