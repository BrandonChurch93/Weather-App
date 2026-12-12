// The live window's first frame (src/capture/seams.ts, `moverOfLiveFrame`; src/capture/drawn.ts, `drawLive`). The
// mover is seated when the runtime is made; live values that come before the world's first picture can change the
// screen the interface draws (a Storm link with no storm warned is the Map: src/ui/frame/states.ts, `addressDrawn`).
// The first frame stages that screen at rest; MEASURED before this (LIVE WINDOW, live data, Desktop, #/storm, Dec 12,
// 2026): the world's first frames were a move from /storm to /map, Storm's tower under the Map's words.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { moverOfLiveFrame } from '../src/capture/seams';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';

const config = loadConfig();
const address = (path: string): Address => parseAddress(path, config);
const shown = (path: string, layout: Layout = 'desktop'): motion.Shown => ({ address: address(path), layout });

describe("the live window's first frame", () => {
  it('stages the state as it stands, at rest: no move from the state the runtime was made with', () => {
    const made = motion.moverAt(shown('/storm'));
    const first = moverOfLiveFrame(made, shown('/map'), 0, true);
    expect(first.legs).toEqual([]);
    expect(first.queued).toBeNull();
    expect(motion.sameShown(first.shown, shown('/map'))).toBe(true);
    expect(motion.moveNow(first, 0)).toBeNull();
  });

  it('keeps the same state when nothing changed, and keeps reduced motion as it was asked', () => {
    const first = moverOfLiveFrame(motion.moverAt(shown('/now'), true), shown('/now'), 4, true);
    expect(first.legs).toEqual([]);
    expect(first.reducedMotion).toBe(true);
    expect(motion.sameShown(first.shown, shown('/now'))).toBe(true);
  });

  it('a layout that changed before the first frame is staged at rest too', () => {
    const first = moverOfLiveFrame(motion.moverAt(shown('/now', 'desktop')), shown('/now', 'ipad'), 0, true);
    expect(first.legs).toEqual([]);
    expect(first.shown.layout).toBe('ipad');
  });

  it('every later frame follows a change as a move from that frame, as before', () => {
    const made = motion.moverAt(shown('/storm'));
    const later = moverOfLiveFrame(made, shown('/map'), 2, false);
    expect(later).toEqual(motion.moverFollow(made, shown('/map'), 2));
    expect(later.legs.length).toBe(1);
    expect(later.legs[0]!.startedAtBars).toBe(2);
    const held = moverOfLiveFrame(made, shown('/map'), 2, false, { underFinger: true });
    expect(held).toEqual(motion.moverFollow(made, shown('/map'), 2, { underFinger: true }));
  });
});
