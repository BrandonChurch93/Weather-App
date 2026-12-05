// The opening on the interface (MOTION 9.3; SCREENS R47): which share of the runtime's read a part follows.
import { describe, expect, it } from 'vitest';
import { arrivalOf, arrivedShare, controlsShare, openingView } from '../src/ui/frame/opening';
import { openingAt } from '../src/motion/opening';

const at = (beats: number, data = true) => openingView(openingAt({ form: 'first', beats, dataAtBeats: data ? 0 : null }));

describe('the opening on the interface', () => {
  it('reads which arrival a part follows from its group and name', () => {
    expect(arrivalOf({ name: 'place' })).toBeNull();
    expect(arrivalOf({ name: 'hero' })).toBeNull();
    for (const name of ['reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun', 'own:readings']) expect(arrivalOf({ name })).toBe('readings');
    expect(arrivalOf({ name: 'hour:3', group: 'hours' })).toBe('hours');
    expect(arrivalOf({ name: 'own:hours' })).toBe('hours');
    expect(arrivalOf({ name: 'hour:5' })).toBe('hours');
    expect(arrivalOf({ name: 'day:6' })).toBe('week');
    expect(arrivalOf({ name: 'day:0', group: 'days' })).toBe('week');
    expect(arrivalOf({ name: 'own:line', arrives: 'condition' })).toBe('condition');
  });

  it('with no opening every part stands', () => {
    expect(arrivedShare({ name: 'reading:wind' }, null)).toBe(1);
    expect(controlsShare(null)).toBe(1);
    expect(openingView(null)).toBeNull();
    expect(openingView({ state: 'done' })).toBeNull();
  });

  it('on beat 1 of a first launch the place and the temperature stand and nothing else has come', () => {
    const view = at(0.5);
    expect(view).not.toBeNull();
    expect(view?.numbers).toBe(true);
    expect(arrivedShare({ name: 'place' }, view)).toBe(1);
    expect(arrivedShare({ name: 'hero' }, view)).toBe(1);
    expect(arrivedShare({ name: 'reading:wind' }, view)).toBe(0);
    expect(arrivedShare({ name: 'day:0', group: 'days' }, view)).toBe(0);
    expect(controlsShare(view)).toBe(0);
  });

  it('the parts arrive in the order of R47, the tab pill last, and all stand before the opening ends', () => {
    const view = at(5.25);
    const shares = [arrivedShare({ name: 'x', arrives: 'condition' }, view), arrivedShare({ name: 'reading:wind' }, view), arrivedShare({ name: 'own:hours' }, view), arrivedShare({ name: 'day:0', group: 'days' }, view), controlsShare(view)];
    for (let n = 1; n < shares.length; n += 1) expect(shares[n]).toBeLessThan(shares[n - 1]);
    expect(shares[0]).toBeGreaterThan(0);
    const late = at(7.5);
    if (late !== null) expect(controlsShare(late)).toBe(1);
    expect(openingAt({ form: 'first', beats: 8, dataAtBeats: 0 })).toBeNull();
  });

  it('with no data nothing arrives', () => {
    const view = at(6, false);
    expect(view?.state).toBe('first-open');
    expect(arrivedShare({ name: 'reading:wind' }, view)).toBe(0);
    expect(controlsShare(view)).toBe(0);
  });
});
