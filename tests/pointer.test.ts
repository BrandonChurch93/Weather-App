// The pointer on the stage, against the shapes agreed with the runtime's keeper (Dec 5, 2026, 3:03 AM MT):
// view.drag / release / point / pointAway, endOpening, and which launch the opening is (MOTION 9.3).
import { describe, expect, it } from 'vitest';
import { OPENING_AWAY_MS, createPointerHand, openingFor, pointerKind, type PointerLike } from '../src/app/pointer';
import { ringTouchPoint } from '../src/app/touch';
import { loadConfig } from '../src/core/config';
import { ringPointAt } from '../src/scenes/ring';

const config = loadConfig();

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

describe('a runtime that turns the view but does not yet answer the pointer (main at 4a332a9)', () => {
  it('drag and release are called; pointing is left out without a throw', () => {
    const calls: string[] = [];
    const hand = createPointerHand({
      view: () => ({ drag: (across, down, pointer) => void calls.push(`drag ${across} ${down} ${pointer}`), release: () => void calls.push('release') }),
      onScene: () => true,
      frame: () => ({ left: 0, top: 0 }),
      opening: () => false,
      endOpening: () => undefined,
    });
    hand.move(at(10, 10));
    hand.down(at(10, 10));
    hand.move(at(40, 30));
    hand.leave({ pointerType: 'mouse' });
    hand.up({ pointerId: 1 });
    expect(calls).toEqual(['drag 30 20 mouse', 'release']);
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

describe('the film\'s touch on the hour ring (touch=ring)', () => {
  const format = (layout: 'desktop' | 'ipad' | 'iphone', width: number, height: number) => ({ layout, width, height, pixelRatio: 2 });
  const whole = (layout: 'desktop' | 'ipad' | 'iphone', width: number, height: number) => ({ ...format(layout, width, height), tier: 'final' as const, capture: true, diagnostic: null });
  it('is the stage\'s own point for the hour the light stands at; with the hand at rest, the time now', () => {
    const nowHour = 19.7;
    for (const [layout, width, height] of [['ipad', 1194, 834], ['iphone', 393, 852]] as const) {
      const rest = ringTouchPoint(config, { format: format(layout, width, height), nowHour, shownHour: null });
      const ahead = ringTouchPoint(config, { format: format(layout, width, height), nowHour, shownHour: nowHour + 1.5 });
      const stage = ringPointAt(config, whole(layout, width, height), nowHour * 60, 1.5)!;
      expect(rest).toEqual({ x: ringPointAt(config, whole(layout, width, height), nowHour * 60, 0)!.x, y: ringPointAt(config, whole(layout, width, height), nowHour * 60, 0)!.y });
      expect(ahead).toEqual({ x: stage.x, y: stage.y });
      expect(ahead).not.toEqual(rest);
      expect(ahead!.x).toBeGreaterThan(0);
      expect(ahead!.x).toBeLessThan(width);
      expect(ahead!.y).toBeGreaterThan(0);
      expect(ahead!.y).toBeLessThan(height);
    }
  });
  it('Desktop has no ring: no point', () => {
    expect(ringTouchPoint(config, { format: format('desktop', 1408, 792), nowHour: 19.7, shownHour: 21 })).toBeNull();
  });
});

describe('the stand-in drawer by address', () => {
  it('is asked for only by `drawer=standins` in a capture address', async () => {
    const { drawerOf } = await import('../src/app/address');
    expect(drawerOf('/index.html?mode=capture&drawer=standins#/')).toBe('standins');
    expect(drawerOf('/index.html?mode=capture#/map?drawer=standins')).toBe('standins');
    expect(drawerOf('/index.html?drawer=standins#/')).toBeNull();
    expect(drawerOf('/index.html?mode=autopilot&drawer=standins')).toBeNull();
    expect(drawerOf('/index.html?mode=capture&drawer=pipeline')).toBeNull();
    expect(drawerOf('/index.html?mode=capture')).toBeNull();
    expect(drawerOf('/')).toBeNull();
  });
});

describe('hover and pressed (MOTION 9.6), as the runtime\'s touch hand takes them', () => {
  const PANEL = { part: 'own:hours' };
  const MENU = { menu: true };
  const touchSetUp = (under: string | null = 'sculpture') => {
    const calls: string[] = [];
    const touch = {
      under: (x: number, y: number) => {
        calls.push(`under ${x} ${y}`);
        return under;
      },
      hover: (id: string | null) => void calls.push(`hover ${id}`),
      press: (id: string, x: number, y: number) => void calls.push(`press ${id} ${x} ${y}`),
      release: () => void calls.push('release'),
    };
    const hand = createPointerHand({
      view: () => null,
      onScene: (target) => target === SCENE,
      frame: () => ({ left: 100, top: 40 }),
      opening: () => false,
      endOpening: () => undefined,
      touch: () => touch,
      partOf: (target) => (target === PANEL ? PANEL.part : null),
    });
    return { hand, calls };
  };

  it('a mouse over the scene hovers the object in front, asked once a frame and only when it moved', () => {
    const { hand, calls } = touchSetUp();
    hand.move(at(300, 240));
    hand.move(at(310, 250));
    expect(calls).toEqual([]);
    hand.frame();
    expect(calls).toEqual(['under 210 210', 'hover sculpture']);
    hand.frame();
    expect(calls).toHaveLength(2);
    hand.move(at(312, 250));
    hand.frame();
    // The same thing: it is not hovered a second time.
    expect(calls).toEqual(['under 210 210', 'hover sculpture', 'under 212 210']);
  });
  it('over a panel the panel is hovered by its name, and the scene is not asked', () => {
    const { hand, calls } = touchSetUp();
    hand.move(at(300, 240, { target: PANEL }));
    hand.frame();
    expect(calls).toEqual(['hover own:hours']);
  });
  it('over the review menu, and off the frame, nothing is hovered', () => {
    const { hand, calls } = touchSetUp();
    hand.move(at(300, 240));
    hand.frame();
    hand.move(at(300, 240, { target: MENU }));
    hand.frame();
    expect(calls.slice(-1)).toEqual(['hover null']);
    hand.move(at(300, 240));
    hand.frame();
    hand.leave({ pointerType: 'mouse' });
    hand.frame();
    expect(calls.slice(-1)).toEqual(['hover null']);
  });
  it('a finger has no hover', () => {
    const { hand, calls } = touchSetUp();
    hand.move(at(300, 240, { pointerType: 'touch' }));
    hand.frame();
    expect(calls).toEqual([]);
  });
  it('a press is told with its point in the frame, on a panel or on an object, and its lift releases', () => {
    const { hand, calls } = touchSetUp();
    hand.down(at(300, 240, { pointerType: 'touch', target: PANEL }));
    expect(calls).toEqual(['press own:hours 200 200']);
    // A second finger changes nothing, and its lift does not release.
    hand.down(at(400, 240, { pointerType: 'touch', pointerId: 2 }));
    hand.up({ pointerId: 2 });
    expect(calls).toHaveLength(1);
    hand.up({ pointerId: 1 });
    expect(calls).toEqual(['press own:hours 200 200', 'release']);
    hand.down(at(300, 240));
    expect(calls.slice(-2)).toEqual(['under 200 200', 'press sculpture 200 200']);
  });
  it('a mouse that pressed where it lay, no move told before, and lifts there: the thing is the one hovered, and leaving it is told', () => {
    const { hand, calls } = touchSetUp();
    hand.down(at(300, 240, { target: PANEL }));
    hand.frame();
    hand.up(at(300, 240, { target: PANEL }));
    expect(calls).toEqual(['press own:hours 200 200', 'release', 'hover own:hours']);
    // Still over it: not hovered a second time.
    hand.move(at(302, 240, { target: PANEL }));
    hand.frame();
    expect(calls).toHaveLength(3);
    // Off it, over nothing: told, so the hover does not stand for ever.
    hand.move(at(500, 240, { target: MENU }));
    hand.frame();
    expect(calls.slice(-1)).toEqual(['hover null']);
    // A finger's lift hovers nothing.
    hand.down(at(300, 240, { pointerType: 'touch', target: PANEL }));
    hand.up(at(300, 240, { pointerType: 'touch', target: PANEL }));
    expect(calls.slice(-2)).toEqual(['press own:hours 200 200', 'release']);
  });
  it('the lift tells what a mouse is still over, a panel or the object in front, and null for a finger', () => {
    const lifts: Array<[number | undefined, string | null | undefined]> = [];
    const touch = { under: () => 'sculpture', hover: () => undefined, press: () => undefined, release: (atBars?: number, over?: string | null) => void lifts.push([atBars, over]) };
    const hand = createPointerHand({
      view: () => null,
      onScene: (target) => target === SCENE,
      frame: () => ({ left: 100, top: 40 }),
      opening: () => false,
      endOpening: () => undefined,
      touch: () => touch,
      partOf: (target) => (target === PANEL ? PANEL.part : null),
    });
    // A mouse lifted on the panel it pressed: the panel.
    hand.down(at(300, 240, { target: PANEL }));
    hand.up(at(300, 240, { target: PANEL }));
    // A mouse pressed on a panel and lifted over the scene: the object in front there.
    hand.down(at(300, 240, { target: PANEL }));
    hand.up(at(500, 240));
    // A mouse lifted over the review menu: nothing.
    hand.down(at(300, 240, { target: PANEL }));
    hand.up(at(500, 240, { target: MENU }));
    // A finger: nothing, wherever it lifts.
    hand.down(at(300, 240, { pointerType: 'touch', target: PANEL }));
    hand.up(at(300, 240, { pointerType: 'touch', target: PANEL }));
    // A lift told by its pointer alone: nothing.
    hand.down(at(300, 240, { target: PANEL }));
    hand.up({ pointerId: 1 });
    expect(lifts).toEqual([[undefined, 'own:hours'], [undefined, 'sculpture'], [undefined, null], [undefined, null], [undefined, null]]);
  });
  it('a press on nothing, or with another button, is not told', () => {
    const none = touchSetUp(null);
    none.hand.down(at(300, 240));
    none.hand.up({ pointerId: 1 });
    expect(none.calls).toEqual(['under 200 200']);
    const other = touchSetUp();
    other.hand.down(at(300, 240, { button: 2 }));
    expect(other.calls).toEqual([]);
  });
  it('a finger\'s speed in px a second is px a beat by the bar: a quarter of a bar\'s seconds', async () => {
    const { pxPerBeat } = await import('../src/app/pointer');
    expect(pxPerBeat(800, 4)).toBe(800);
    expect(pxPerBeat(800, 2)).toBe(400);
  });
});
