// The pointer on the stage, against the shapes agreed with the runtime's keeper (Dec 5, 2026, 3:03 AM MT):
// view.drag / release / point / pointAway, endOpening, and which launch the opening is (MOTION 9.3).
import { describe, expect, it } from 'vitest';
import { OPENING_AWAY_MS, createPointerHand, openingFor, pointerKind, type PointerLike } from '../src/app/pointer';

const SCENE = { scene: true };
const CONTROL = { scene: false };
const setUp = (given: { opening?: boolean; view?: boolean } = {}) => {
  const calls: string[] = [];
  let opening = given.opening ?? false;
  const view = {
    drag: (across: number, down: number, pointer?: string) => void calls.push(`drag ${across} ${down} ${pointer}`),
    release: () => void calls.push('release'),
    point: (x: number, y: number) => void calls.push(`point ${x} ${y}`),
    pointAway: () => void calls.push('pointAway'),
  };
  const hand = createPointerHand({
    view: () => (given.view === false ? null : view),
    onScene: (target) => target === SCENE,
    frame: () => ({ left: 100, top: 40 }),
    opening: () => opening,
    endOpening: () => {
      calls.push('endOpening');
      opening = false;
    },
  });
  return { hand, calls };
};
const at = (x: number, y: number, more: Partial<PointerLike> = {}): PointerLike => ({ pointerId: 1, pointerType: 'mouse', clientX: x, clientY: y, target: SCENE, button: 0, ...more });

describe('the pointer on the stage', () => {
  it('a mouse over the frame points in CSS px from the frame\'s top left; leaving the frame points away', () => {
    const { hand, calls } = setUp();
    hand.move(at(300, 240));
    hand.leave({ pointerType: 'mouse' });
    expect(calls).toEqual(['point 200 200', 'pointAway']);
  });
  it('a press on the scene, then moves: drag takes the travel from the press point, not the step; the lift releases', () => {
    const { hand, calls } = setUp();
    hand.down(at(300, 240));
    expect(calls).toEqual([]);
    hand.move(at(310, 238));
    hand.move(at(350, 230));
    hand.up({ pointerId: 1 });
    expect(calls).toEqual(['point 210 198', 'drag 10 -2 mouse', 'point 250 190', 'drag 50 -10 mouse', 'release']);
    expect(hand.pressed()).toBe(false);
    hand.move(at(360, 230));
    expect(calls.at(-1)).toBe('point 260 190');
  });
  it('a press on a control or a panel does not turn the view', () => {
    const { hand, calls } = setUp();
    hand.down(at(300, 240, { target: CONTROL }));
    hand.move(at(340, 240, { target: CONTROL }));
    hand.up({ pointerId: 1 });
    expect(calls).toEqual(['point 240 200']);
  });
  it('a finger drags as touch and never points; a pen is a mouse', () => {
    expect(pointerKind('touch')).toBe('touch');
    expect(pointerKind('pen')).toBe('mouse');
    const { hand, calls } = setUp();
    hand.move(at(300, 240, { pointerType: 'touch', pointerId: 7 }));
    hand.down(at(300, 240, { pointerType: 'touch', pointerId: 7 }));
    hand.move(at(280, 260, { pointerType: 'touch', pointerId: 7 }));
    hand.leave({ pointerType: 'touch' });
    hand.up({ pointerId: 7 });
    expect(calls).toEqual(['drag -20 20 touch', 'release']);
  });
  it('one press at a time: a second finger neither drags nor releases; another mouse button does not press', () => {
    const { hand, calls } = setUp();
    hand.down(at(300, 240, { pointerType: 'touch', pointerId: 7 }));
    hand.down(at(100, 100, { pointerType: 'touch', pointerId: 8 }));
    hand.move(at(120, 100, { pointerType: 'touch', pointerId: 8 }));
    hand.up({ pointerId: 8 });
    expect(calls).toEqual([]);
    expect(hand.pressed()).toBe(true);
    hand.up({ pointerId: 7 });
    expect(calls).toEqual(['release']);
    hand.down(at(300, 240, { button: 2 }));
    expect(hand.pressed()).toBe(false);
  });
  it('the first press or key ends the opening, once; with no opening nothing is ended', () => {
    const quiet = setUp();
    quiet.hand.down(at(300, 240));
    quiet.hand.key();
    expect(quiet.calls).toEqual([]);
    const byPress = setUp({ opening: true });
    byPress.hand.down(at(300, 240, { target: CONTROL }));
    byPress.hand.down(at(300, 240, { target: CONTROL }));
    byPress.hand.key();
    expect(byPress.calls).toEqual(['endOpening']);
    const byKey = setUp({ opening: true });
    byKey.hand.key();
    byKey.hand.key();
    expect(byKey.calls).toEqual(['endOpening']);
  });
  it('before the picture exists nothing is called and nothing throws', () => {
    const { hand, calls } = setUp({ view: false });
    hand.down(at(300, 240));
    hand.move(at(320, 240));
    hand.leave({ pointerType: 'mouse' });
    hand.up({ pointerId: 1 });
    expect(calls).toEqual([]);
  });
});

describe('which launch the opening is (MOTION 9.3)', () => {
  const now = Date.UTC(2026, 5, 19, 1, 42);
  it('a device that never had the app open: a first launch', () => {
    expect(openingFor(null, now)).toBe('first');
    expect(openingFor(Number.NaN, now)).toBe('first');
  });
  it('come back to within 30 minutes: no opening; after more: a later launch', () => {
    expect(OPENING_AWAY_MS).toBe(30 * 60 * 1000);
    expect(openingFor(now - 60 * 1000, now)).toBeNull();
    expect(openingFor(now - OPENING_AWAY_MS, now)).toBeNull();
    expect(openingFor(now - OPENING_AWAY_MS - 1, now)).toBe('later');
    expect(openingFor(now - 3 * 24 * 3600 * 1000, now)).toBe('later');
  });
  it('a kept instant that lies after now (a clock set back) is a later launch, not none', () => {
    expect(openingFor(now + 5000, now)).toBe('later');
  });
});
