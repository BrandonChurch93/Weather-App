// The thermometer's liquid on arrival (kit/spec/MOTION.md 3.17 and 3.18, the event `mercury.set`: "the liquid climbs from the bulb to its level over 2 beats, passes it by 3% and settles in 1
// beat"; the film's cue `closeups:mercury`): a first form (Brandon's order of Dec 11, 2026: the missing parts first). Before it the liquid stood at its level and the event drew nothing.
import { describe, expect, it } from 'vitest';
import { EVENT_FORMS } from '../src/motion/eventLines';
import { arrivalEventsAt } from '../src/motion/events';
import { mercuryLevel } from '../src/world/family/motion';
import { MERCURY } from '../src/world/family/settings';

const LEVEL = 0.8;
const at = (share: number, waiting = false) => mercuryLevel(LEVEL, [{ name: MERCURY.event, share, waiting }]);

describe('family-mercury: the liquid runs up on arrival', () => {
  it('the event is the runtime\'s: its name and its 3 beats, the overshoot on beat 2', () => {
    const line = EVENT_FORMS[MERCURY.event];
    expect(line.lengthBeats).toBe(MERCURY.climbBeats + MERCURY.settleBeats);
    expect(line.instants?.overshoot).toBe(MERCURY.climbBeats);
    expect(MERCURY.pastShare).toBe(0.03);
  });
  it('with no such event the level is the stage\'s, unchanged: a still page draws as before', () => {
    expect(mercuryLevel(LEVEL, undefined)).toBe(LEVEL);
    expect(mercuryLevel(LEVEL, [])).toBe(LEVEL);
    expect(mercuryLevel(LEVEL, [{ name: 'flare', share: 0.5 }])).toBe(LEVEL);
  });
  it('held off by a cue the liquid stands in the bulb; it starts there and ends at its level', () => {
    expect(at(0.4, true)).toBe(0);
    expect(at(0)).toBe(0);
    expect(at(1)).toBeCloseTo(LEVEL, 12);
  });
  it('climbs without a step back to 3% past its level on beat 2, then settles without a step up', () => {
    const climb = MERCURY.climbBeats / (MERCURY.climbBeats + MERCURY.settleBeats);
    expect(at(climb)).toBeCloseTo(LEVEL * 1.03, 12);
    let before = -1;
    for (let k = 0; k <= 100; k += 1) { const now = at((climb * k) / 100); expect(now).toBeGreaterThanOrEqual(before); before = now; }
    for (let k = 0; k <= 100; k += 1) { const now = at(climb + ((1 - climb) * k) / 100); expect(now).toBeLessThanOrEqual(before + 1e-12); expect(now).toBeGreaterThanOrEqual(LEVEL - 1e-12); before = now; }
  });
  it('while the move that brings Hot still runs the event waits (the liquid in the bulb while the glass forms), runs from the move\'s end, and is gone after its 3 beats; no other event of arrival waits', () => {
    const move = { startBars: 10, endBars: 11, spec: {} as never, fromKind: 'sunny', toKind: 'hot', reduced: false };
    expect(arrivalEventsAt(move, 9.9)).toEqual([]);
    const during = arrivalEventsAt(move, 10.5);
    expect(during.map((one) => [one.name, one.waiting, one.share])).toEqual([[MERCURY.event, true, 0]]);
    expect(mercuryLevel(LEVEL, during)).toBe(0);
    const after = arrivalEventsAt(move, 11.25);
    expect(after.length).toBe(1); expect(after[0].waiting).toBeUndefined(); expect(after[0].share).toBeCloseTo(1 / 3, 9);
    expect(arrivalEventsAt(move, 11.75)).toEqual([]);
    // Reduced motion: no event, the thermometer arrives as it is after it.
    expect(arrivalEventsAt({ ...move, reduced: true }, 10.5)).toEqual([]);
    for (const kind of ['tornado', 'ice', 'blizzard', 'snow']) expect(arrivalEventsAt({ ...move, toKind: kind }, 10.5).filter((one) => one.waiting)).toEqual([]);
  });
  it('never leaves the tube: a level near the top is held at the top', () => {
    for (let k = 0; k <= 50; k += 1) { const now = mercuryLevel(0.99, [{ name: MERCURY.event, share: k / 50 }]); expect(now).toBeGreaterThanOrEqual(0); expect(now).toBeLessThanOrEqual(1); }
  });
});
