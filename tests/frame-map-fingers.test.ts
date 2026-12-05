// The Map's fingers: what the frame tells the runtime's hand for the Map's view (the shape agreed with the keeper).
import { describe, expect, it } from 'vitest';
import { createMapFingers, type MapHand } from '../src/app/mapFingers';
import { createPointerHand, type PointerLike } from '../src/app/pointer';
import { createStore, type StoreHost } from '../src/app/store';
import type { AppConfig } from '../src/core/config';
import { readJson } from './helpers';

type Call = ['drag', number, number, number, { x: number; y: number } | null] | ['letGo'] | ['nudge', number, number, number, { x: number; y: number } | null];
const made = (read: () => ReturnType<MapHand['read']> = () => null) => {
  const calls: Call[] = [];
  const hand: MapHand = {
    drag: (px, scale, about) => calls.push(['drag', px.x, px.y, scale, about]),
    letGo: () => calls.push(['letGo']),
    nudge: (pan, zoom, about) => calls.push(['nudge', pan.x, pan.y, zoom, about]),
    read,
  };
  return { calls, fingers: createMapFingers(() => hand) };
};
const last = (calls: Call[]) => calls[calls.length - 1];

describe('the Map\'s fingers', () => {
  it('tells a one pointer drag as travel since the press, scale 1, about the pointer, and lets go when it lifts', () => {
    const { calls, fingers } = made();
    fingers.down(1, 100, 100);
    fingers.move(1, 130, 90);
    expect(last(calls)).toEqual(['drag', 30, -10, 1, { x: 130, y: 90 }]);
    expect(fingers.held()).toBe(true);
    fingers.up(1);
    expect(last(calls)).toEqual(['letGo']);
    expect(fingers.held()).toBe(false);
  });

  it('never jumps when a second pointer lands or one of two lifts', () => {
    const { calls, fingers } = made();
    fingers.down(1, 100, 100);
    fingers.move(1, 140, 100);
    fingers.down(2, 340, 100);
    // The second finger landing moves nothing: the travel stands, the scale is 1, about the middle of the two.
    expect(last(calls)).toEqual(['drag', 40, 0, 1, { x: 240, y: 100 }]);
    // The two spread to twice the distance about the same middle: the scale doubles, the travel stands.
    fingers.move(1, 40, 100);
    fingers.move(2, 440, 100);
    expect(last(calls)).toEqual(['drag', 40, 0, 2, { x: 240, y: 100 }]);
    // Both move right by 20: the travel of the middle.
    fingers.move(1, 60, 100);
    fingers.move(2, 460, 100);
    expect(last(calls)).toEqual(['drag', 60, 0, 2, { x: 260, y: 100 }]);
    // One lifts: the travel and the scale do not jump, the scale stays where the pinch left it; about the finger left.
    fingers.up(2);
    expect(last(calls)).toEqual(['drag', 60, 0, 2, { x: 60, y: 100 }]);
    fingers.move(1, 70, 110);
    expect(last(calls)).toEqual(['drag', 70, 10, 2, { x: 70, y: 110 }]);
    fingers.up(1);
    expect(last(calls)).toEqual(['letGo']);
    // A new press starts from nothing.
    fingers.down(3, 10, 10);
    expect(last(calls)).toEqual(['drag', 0, 0, 1, { x: 10, y: 10 }]);
  });

  it('ignores a pointer it never saw go down', () => {
    const { calls, fingers } = made();
    fingers.move(9, 5, 5);
    fingers.up(9);
    expect(calls).toEqual([]);
  });

  it('nudges by the wheel, a double tap and the keys', () => {
    const { calls, fingers } = made();
    fingers.wheel(-100, 300, 200);
    expect(last(calls)).toEqual(['nudge', 0, 0, 1, { x: 300, y: 200 }]);
    fingers.wheel(50, 300, 200);
    expect(last(calls)).toEqual(['nudge', 0, 0, -0.5, { x: 300, y: 200 }]);
    fingers.wheel(0, 300, 200);
    expect(calls.length).toBe(2);
    fingers.doubleTap(10, 20);
    expect(last(calls)).toEqual(['nudge', 0, 0, 1, { x: 10, y: 20 }]);
    expect(fingers.key('+')).toBe(true);
    expect(last(calls)).toEqual(['nudge', 0, 0, 1, null]);
    expect(fingers.key('-')).toBe(true);
    expect(last(calls)).toEqual(['nudge', 0, 0, -1, null]);
    expect(fingers.key('ArrowLeft')).toBe(true);
    expect(last(calls)).toEqual(['nudge', -1, 0, 0, null]);
    expect(fingers.key('ArrowDown')).toBe(true);
    expect(last(calls)).toEqual(['nudge', 0, 1, 0, null]);
    expect(fingers.key('a')).toBe(false);
    expect(calls.length).toBe(7);
  });

  it('writes the view when it has rested half a beat and nothing holds it', () => {
    let read: ReturnType<MapHand['read']> = null;
    const { fingers } = made(() => read);
    expect(fingers.rested()).toBeNull();
    read = { view: '39.7,-105,20', held: true, restedBeats: 0 };
    expect(fingers.rested()).toBeNull();
    expect(fingers.unwritten()).toBe('39.7,-105,20');
    read = { view: '39.7,-105,20', held: false, restedBeats: 0.49 };
    expect(fingers.rested()).toBeNull();
    read = { view: '39.7,-105,20', held: false, restedBeats: 0.5 };
    expect(fingers.rested()).toBe('39.7,-105,20');
    fingers.down(1, 0, 0);
    expect(fingers.rested()).toBeNull();
  });

  it('does nothing while the runtime has no hand', () => {
    const fingers = createMapFingers(() => null);
    fingers.down(1, 0, 0);
    fingers.move(1, 5, 5);
    fingers.up(1);
    fingers.wheel(10, 0, 0);
    expect(fingers.key('+')).toBe(true);
    expect(fingers.rested()).toBeNull();
    expect(fingers.unwritten()).toBeNull();
  });
});

// The pointer hand hands the Map's drags to the fingers, and the store writes a view not yet written on the way off the Map.

describe('a press on the Map\'s scene', () => {
  const SCENE = { scene: true };
  const setUp = (on: boolean) => {
    const calls: string[] = [];
    const told = made();
    const hand = createPointerHand({
      view: () => ({ drag: (across, down) => void calls.push(`view.drag ${across} ${down}`), release: () => void calls.push('view.release') }),
      onScene: (target) => target === SCENE,
      frame: () => ({ left: 100, top: 40 }),
      opening: () => false,
      endOpening: () => undefined,
      map: { on: () => on, fingers: told.fingers },
    });
    return { hand, calls, map: told.calls };
  };
  const at = (x: number, y: number, more: Partial<PointerLike> = {}): PointerLike => ({ pointerId: 1, pointerType: 'touch', clientX: x, clientY: y, target: SCENE, button: 0, ...more });

  it('is the map\'s while the Map is on: it pans in the frame\'s CSS px and the view is not turned', () => {
    const { hand, calls, map } = setUp(true);
    hand.down(at(300, 240));
    expect(hand.pressed()).toBe(true);
    hand.move(at(330, 250));
    expect(last(map)).toEqual(['drag', 30, 10, 1, { x: 230, y: 210 }]);
    hand.down(at(500, 250, { pointerId: 2 }));
    expect(last(map)).toEqual(['drag', 30, 10, 1, { x: 315, y: 210 }]);
    hand.up({ pointerId: 2 });
    hand.up({ pointerId: 1 });
    expect(last(map)).toEqual(['letGo']);
    expect(hand.pressed()).toBe(false);
    expect(calls).toEqual([]);
  });

  it('turns the view as before while the Map is not on, and tells the map nothing', () => {
    const { hand, calls, map } = setUp(false);
    hand.down(at(300, 240));
    hand.move(at(330, 250));
    hand.up({ pointerId: 1 });
    expect(calls).toEqual(['view.drag 30 10', 'view.release']);
    expect(map).toEqual([]);
  });

  it('leaves a press on a control alone', () => {
    const { hand, map } = setUp(true);
    hand.down(at(300, 240, { target: {} }));
    hand.move(at(330, 250, { target: {} }));
    expect(map).toEqual([]);
  });
});

describe('the Map\'s view on the way off the Map', () => {
  const config = readJson<AppConfig>('config/showcase.json');
  const hosted = (start: string) => {
    const history = [start];
    const host: StoreHost = {
      href: () => new URL(history[history.length - 1], 'http://host.test').href,
      push: (url) => void history.push(url),
      replace: (url) => { history[history.length - 1] = url; },
      listen: () => () => undefined,
    };
    return { host, history };
  };

  it('is written into the Map\'s own entry first, and the Map reopens on it', () => {
    const { host, history } = hosted('/#/map?layer=wind');
    const store = createStore(config, host, 'hash', '/');
    let held: string | null = '41.5,-98,20';
    store.onMapView(() => held);
    store.nav.go('places');
    expect(history.length).toBe(2);
    expect(history[0]).toContain('view=41.5');
    expect(store.address().route).toBe('places');
    held = null;
    store.nav.go('map');
    expect(store.address().view).toBe('41.5,-98,20');
    expect(store.address().layer).toBe('wind');
  });

  it('changes nothing with no view held, with the address\'s own view, or with a word that is no view', () => {
    for (const held of [null, '39,-100,30', 'not a view']) {
      const { host, history } = hosted('/#/map?view=39,-100,30');
      const store = createStore(config, host, 'hash', '/');
      const before = history[0];
      store.onMapView(() => held);
      store.nav.go('places');
      expect(history[0]).toBe(before);
    }
  });
});
