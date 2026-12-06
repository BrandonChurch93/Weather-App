// The first picture waits for the scene in view (fault 128; the lead's order of Dec 6, 2026, 1:32 PM MT;
// kit/05-ARCHITECTURE.md, Load order: "behind the preloader, the scene of the screen and kind in view"). A part of
// the world that is read from a file (the Map's land) draws nothing until the file has come, so a page opened at the
// Map drew its first frames as a sea. The page now draws its first frame unseen (that frame asks for what the scene
// needs), then holds: no frame is drawn, no time is read and the page is not shown until every part of that frame
// that asked can draw (src/ui/frame/land.ts, `sceneInHand`), or until the longest hold has run out. The first frame
// shown then has its land, and the opening counts from it (the runtime counts the opening from the second frame a
// live page draws, and the page draws none while it holds).
//
// A page whose scene asks for nothing (every screen but the Map today) is never held: its first frame is shown as
// before. A page told `gate=off` is never held either: there every tick draws (a page whose time a check steps).
// This file holds no page and no clock: it is handed whether the scene is in hand and the injected clock's seconds.

export interface OpeningHoldRead {
  /** True while the page waits and nothing is shown. */
  held: boolean;
  /** The seconds the page waited, so far or in all; 0 where it never did. */
  heldSeconds: number;
  /** The ticks at which it was still waiting. */
  ticks: number;
  /** True where the longest hold ran out and the page went on without what it had asked for. */
  ranOut: boolean;
}

export interface OpeningHold {
  /** True once the page shows what it draws: never held, or the hold has ended. */
  open(): boolean;
  /** True once the first frame has been drawn and looked at: from then a tick that still waits draws nothing. */
  asked(): boolean;
  /**
   * A look, after the page's first frame was drawn and at each tick from then: `inHand` is whether the scene in view
   * has what it asked. True while the page still waits; false from the look that ends the hold.
   */
  waits(inHand: boolean): boolean;
  read(): OpeningHoldRead;
}

/** `limitSeconds`: the longest hold; 0 or `off` true: the page is never held. */
export function createOpeningHold(limitSeconds: number, seconds: () => number, off = false): OpeningHold {
  let began: number | null = null;
  let ended: number | null = null;
  let ticks = 0;
  let ranOut = false;
  let done = off || !(limitSeconds > 0);
  return {
    open: () => done,
    asked: () => began !== null,
    waits(inHand) {
      if (done) return false;
      const now = seconds();
      if (began === null) began = now;
      if (inHand || now - began >= limitSeconds) {
        ranOut = !inHand;
        ended = now;
        done = true;
        return false;
      }
      ticks += 1;
      return true;
    },
    read: () => ({ held: !done && began !== null, heldSeconds: began === null ? 0 : (ended ?? seconds()) - began, ticks, ranOut }),
  };
}
