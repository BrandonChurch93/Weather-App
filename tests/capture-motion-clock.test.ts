// The seam of the page's motion clock (src/capture/drawn.ts, `RuntimeOptions.motionClock`; fault 139, the lead's grant of
// Dec 6, 2026, 4:00 PM MT): live, the bars motion stands on are read from the page's own motion clock where one is given,
// and with the member left out they are the clock's, as before it was there.
import { describe, expect, it } from 'vitest';
import { liveMotionBarsOf } from '../src/capture/drawn';
import { loadConfig } from '../src/core/config';
import { motionAtSeconds } from '../src/core/time';

const beat = loadConfig().motion.liveBeatSeconds;
const at = (seconds: number) => ({ seconds: () => seconds });

describe('the seam of the motion clock', () => {
  it('gives the clock\'s own bars with the member left out, as before it was there', () => {
    for (const seconds of [0, 0.016, 0.1, 1, 2.69, 7.075, 61.5, 3600.25]) {
      expect(liveMotionBarsOf(at(seconds), undefined, beat)).toBe(motionAtSeconds(seconds, beat));
      expect(liveMotionBarsOf(at(seconds), null, beat)).toBe(motionAtSeconds(seconds, beat));
    }
  });
  it('reads the motion clock where one is given, and never the other', () => {
    expect(liveMotionBarsOf(at(900), at(2.5), beat)).toBe(motionAtSeconds(2.5, beat));
    expect(liveMotionBarsOf(at(900), at(0), beat)).toBe(0);
  });
});
