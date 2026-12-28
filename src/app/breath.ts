// The page's pause for long reads (`Breath`, src/data/regions.ts): a read that has held the page for
// `BREATH_AFTER_SECONDS` waits one turn of the browser's task queue, so a frame and a tap can pass, and goes on.
// Counted on the injected live clock; the turn is a message to a channel of its own (no timer: `no-wall-clock`).
import type { InjectedClock } from '../core/time';
import type { Breath } from '../data/regions';

/** A read gives way after this long: half a 60 Hz frame. */
export const BREATH_AFTER_SECONDS = 0.008;

/** Runs `run` in a later task of the page (after any frame or input that is due). */
export function nextTurn(run: () => void): void {
  const channel = new MessageChannel();
  channel.port1.onmessage = () => {
    channel.port1.close();
    run();
  };
  channel.port2.postMessage(null);
}

export function createBreath(clock: InjectedClock, turn: (run: () => void) => void = nextTurn, after = BREATH_AFTER_SECONDS): Breath {
  // When the page was last given a turn: a read that begins long after it gives way at once, which costs one turn.
  let since: number | null = null;
  let waiting: Promise<void> | null = null;
  return () => {
    if (waiting !== null) return waiting;
    const now = clock.seconds();
    since ??= now;
    if (now - since < after) return null;
    waiting = new Promise<void>((resolve) => {
      turn(() => {
        waiting = null;
        since = clock.seconds();
        resolve();
      });
    });
    return waiting;
  };
}
