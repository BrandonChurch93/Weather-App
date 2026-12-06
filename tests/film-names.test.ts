// The capture-only address names the film gives the app, by frame number alone
// (agreed with the owner of src/app/address.ts: opening, ui, ahead, touch).
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
g.__FILM_RECORDED__ = ['20261205T0639Z'];

let names: typeof import('../src/film/names');
let timeline: typeof import('../src/film/timeline');
beforeAll(async () => {
  names = await import('../src/film/names');
  timeline = await import('../src/film/timeline');
});

describe('film-names', () => {
  it('the opening counts beats from its first frame and ends where the hand shot cuts in', () => {
    const arrive = timeline.cueFrame('opens:arrive');
    const close = timeline.cueFrame('hand:close');
    expect(names.captureNames(arrive - 1).opening).toBeNull();
    expect(names.captureNames(arrive).opening).toBe(0);
    expect(names.captureNames(timeline.cueFrame('opens:rain')).opening).toBeCloseTo(4, 1);
    expect(names.captureNames(close - 1).opening!).toBeGreaterThan(11.9);
    expect(names.captureNames(close).opening).toBeNull();
  });

  it('on the way back the interface is let through by degrees from closeups:desktop, never at once', () => {
    const back = timeline.cueFrame('closeups:desktop');
    expect(names.interfaceShown(back - 1)).toBe(0);
    expect(names.interfaceShown(back)).toBe(0);
    // No frame lets through more than a tenth more than the frame before it.
    for (let frame = back; frame < timeline.cueFrame('closeups:iphone'); frame += 1) {
      expect(names.interfaceShown(frame + 1) - names.interfaceShown(frame), `frame ${frame}`).toBeLessThan(0.1);
      expect(names.interfaceShown(frame + 1)).toBeGreaterThanOrEqual(names.interfaceShown(frame));
    }
    // Whole 2 beats on, which is the cue `closeups:ipad`, and from then on.
    expect(names.interfaceShown(timeline.cueFrame('closeups:ipad') + 1)).toBe(1);
    expect(names.interfaceShown(timeline.cueFrame('return:hand'))).toBe(1);
    // Everywhere before the close views the app's interface is whole; in them there is none.
    expect(names.interfaceShown(timeline.cueFrame('hand:close'))).toBe(1);
    expect(names.interfaceShown(timeline.cueFrame('closeups:first'))).toBe(0);
  });

  it('the ring is carried 3 hours on by the drag and stands on now again after the tap', () => {
    const close = timeline.cueFrame('hand:close');
    const turn = timeline.cueFrame('hand:turn');
    expect(names.captureNames(close).touch).toEqual({ control: 'ring', state: 'down' });
    expect(names.captureNames(close + 1).touch).toEqual({ control: 'ring', state: 'drag' });
    expect(names.captureNames(close).ahead).toBeNull();
    expect(names.captureNames(turn).ahead).toBe(3);
    expect(names.captureNames(turn).touch).toBeNull();
    expect(names.captureNames(timeline.cueFrame('hand:now')).touch).toEqual({ control: 'now', state: 'down' });
    expect(names.captureNames(timeline.cueFrame('hand:push')).ahead).toBeNull();
  });

  it('no interface is asked through the close-ups and nowhere before them', () => {
    expect(names.captureNames(timeline.cueFrame('closeups:first')).noInterface).toBe(true);
    expect(names.captureNames(timeline.cueFrame('closeups:back') - 1).noInterface).toBe(true);
    expect(names.captureNames(timeline.cueFrame('desk:dive')).noInterface).toBe(false);
    expect(names.captureNames(0).noInterface).toBe(false);
  });

  it('the names are added to the address in one order, and an address with none is left as it is', () => {
    expect(names.withCaptureNames('/now?size=iphone', timeline.cueFrame('opens:arrive'))).toBe('/now?size=iphone&opening=0');
    // The hours are the scripted hand's (HAND_SCRIPT_IN_THE_APP): `ahead=` is left out and the touch alone is named.
    expect(names.captureNames(timeline.cueFrame('hand:turn') - 1).ahead).toBeGreaterThan(2.9);
    expect(names.withCaptureNames('/now?size=iphone', timeline.cueFrame('hand:turn') - 1)).toBe('/now?size=iphone&touch=ring,drag');
    expect(names.withCaptureNames('/now?size=desktop', timeline.cueFrame('tour:map'))).toBe('/now?size=desktop');
  });
});
