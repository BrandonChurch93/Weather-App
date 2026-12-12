// THE SLICES BY A BUDGET OF TIME (the lead's ruling 3 of Dec 6, 2026, 4:10 PM MT; kit/FAULTS.md 128; ./baked.ts, WORK IN
// SLICES). A live frame gives the land's work a share of the time the last frame took: a slow frame, where two slices
// were a small part of it, does more of them and the land is there in fewer frames; a fast frame does what it did before.
//
//   - the budget of a frame is `budgetShare` of the last frame's time, and never under `budgetFloorMs`;
//   - a slice is begun while the slices of this frame have taken less than the budget, so a frame always does one and
//     goes over by no more than the end of one slice;
//   - AT THE FLOOR (a fast frame) no more slices are done than were allowed by count (`allow`: the settings' slices of a
//     frame that shows the land, and of the work ahead), so a fast frame does no more than it did before the budget;
//   - the last frame's time is counted to `frameMostMs` at most, or to the time of the frame before it where that was
//     longer: a page that slept is not a slow frame (one long frame after a short one), and a machine whose every frame
//     is long has its share of each (MEASURED Dec 6, 2026: a page drawing a frame every 2.8 s was given 25 ms of each).
//
// The clock is the app's one live clock, handed by the stage (never read here, and never in a capture: a capture's frame
// does its work whole and reads no clock). With no clock the count alone rules, as before.
import type { InjectedClock } from '../../core/time';
import { WARM } from './settings';

export interface SliceBudgetSet { budgetShare: number; budgetFloorMs: number; frameMostMs: number }

export interface SliceBudget {
  /** A live frame begins: the last frame's time is read from the clock, and nothing is allowed or spent yet. */
  begin(): void;
  /** `count` more slices may be done in this frame where the count rules (a fast frame, or no clock). */
  allow(count: number): void;
  /**
   * The frame in hand SHOWS a body that is not made yet (a visitor looks at bare water where the land belongs): this
   * frame's budget of time is `share` of the last frame's time where that is more than it had. No clock: nothing changes.
   */
  press(share: number): void;
  /** Does slices of `step` (true: nothing is left of it) while the frame's budget lasts. */
  spend(step: () => boolean): void;
  /** The frame in hand: the last frame's time as counted, its budget, the slices done and the time they took (ms). */
  info(): { clock: boolean; frameMs: number; budgetMs: number; slices: number; spentMs: number };
}

/** The budget of the land's slices in live frames (see the head of this file). */
export function sliceBudget(clock: InjectedClock | null, set: SliceBudgetSet = WARM): SliceBudget {
  let lastAt: number | null = null, frameMs = 0, beforeMs = 0, budgetMs = set.budgetFloorMs, allowed = 0, done = 0, spentMs = 0;
  return {
    begin() {
      allowed = 0; done = 0; spentMs = 0;
      if (!clock) return;
      const now = clock.seconds();
      const tookMs = lastAt === null ? 0 : Math.max(0, (now - lastAt) * 1000);
      frameMs = Math.min(tookMs, Math.max(set.frameMostMs, beforeMs));
      beforeMs = tookMs;
      lastAt = now;
      budgetMs = Math.max(set.budgetFloorMs, set.budgetShare * frameMs);
    },
    allow(count) { allowed += count; },
    press(share) { if (clock) budgetMs = Math.max(budgetMs, share * frameMs); },
    spend(step) {
      for (;;) {
        const byCount = !clock || budgetMs <= set.budgetFloorMs;
        if (byCount && done >= allowed) return;
        if (clock && done > 0 && spentMs >= budgetMs) return;
        const from = clock ? clock.seconds() : 0;
        const ended = step();
        done += 1;
        if (clock) spentMs += Math.max(0, (clock.seconds() - from) * 1000);
        if (ended) return;
      }
    },
    info: () => ({ clock: clock !== null, frameMs, budgetMs, slices: done, spentMs }),
  };
}
