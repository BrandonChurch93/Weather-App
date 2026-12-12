// The Map's fingers (SCREENS, "Moving the map"): what the pointers, the wheel, a double tap and the keys on the Map
// tell the runtime's hand for the Map's view, and when the view is written into the address. The hand and all of
// its motion are the runtime's (`MapHand`, the shape agreed with the keeper, Dec 5, 2026, 9:24 AM MT); this file
// holds no view and moves nothing.
//   drag: one or two pointers down on the Map's scene, mouse and finger alike. The travel and the scale are since
//     the first press and never jump: when a second pointer lands or one of two lifts, this file re-bases, so the
//     travel goes on as the travel of the pointers' middle and the scale stays where the pinch left it.
//     `about` is the pointers' middle in px of the frame, with one pointer the pointer itself.
//   nudge: the wheel (a step each MAP_WHEEL_PX_PER_STEP), a double tap (one step in, about the point), the + and -
//     keys (one step, about the frame's middle), the arrow keys (one step of pan).
//   rest: after a frame, the view to write by `replace`: the hand's, once no gesture holds it and it has stood
//     still MAP_REST_BEATS.
// The page's events reach this through src/app/pointer.ts (the pointers) and src/app/main.tsx (the wheel, a double
// tap, the keys, the rest); a view not yet written goes into the Map's own address on the way off the Map
// (src/app/store.ts, `onMapView`). Until the runtime has the hand (`Runtime.map`), nothing here is called.

import { MAP_REST_BEATS, MAP_WHEEL_PX_PER_STEP } from './settings';

/** A point of the frame, CSS px. */
export interface FramePoint { x: number; y: number }

/** The runtime's hand for the Map's view, as agreed. Null from `read()`: the view is the address's own. */
export interface MapHand {
  drag(px: FramePoint, scale: number, about: FramePoint | null): void;
  letGo(): void;
  nudge(pan: FramePoint, zoom: number, about: FramePoint | null): void;
  read(): { view: string; held: boolean; restedBeats: number } | null;
}

export interface MapFingers {
  down(id: number, x: number, y: number): void;
  move(id: number, x: number, y: number): void;
  up(id: number): void;
  wheel(deltaY: number, x: number, y: number): void;
  doubleTap(x: number, y: number): void;
  /** A key while the map has focus. True: the key was the map's, and the page does nothing else with it. */
  key(key: string): boolean;
  /** Whether a pointer holds the map. */
  held(): boolean;
  /** After a frame: the view to write into the address now, or null. */
  rested(): string | null;
  /** On leaving the Map: the view the hand holds and the address does not yet, or null. */
  unwritten(): string | null;
}

/** The map's own labels among the interface's parts: a city's chip. A wheel over one zooms the map as over the land. */
export const MAP_LABEL = '[data-part^="chip:"]';

/**
 * The address the interface is laid by. `view` is the Map's view in the picture drawn last (the hand's `read().view`),
 * null where the address's own stands. On the Map the cities are laid by that view, so they follow the land through
 * a zoom or a drag; the address itself takes the view once the hand has rested (`rested`). Off the Map, and where the
 * two agree, the address is handed back as it came.
 */
export function laidBy<A extends { route: string; view?: string | null }>(address: A, view: string | null): A {
  if (address.route !== 'map' || view === null || view === (address.view ?? null)) return address;
  return { ...address, view };
}

const ARROWS: Record<string, FramePoint> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};
const ZOOM_KEYS: Record<string, number> = { '+': 1, '=': 1, '-': -1, _: -1 };
const NO_PAN: FramePoint = { x: 0, y: 0 };

/** `hand` is asked at each call: null while the runtime has none (and in capture, where nothing is called). */
export function createMapFingers(hand: () => MapHand | null): MapFingers {
  const pointers = new Map<number, FramePoint>();
  // The gesture since its first press: what was travelled and scaled before the pointers last changed, and where they stood then.
  let travelled: FramePoint = { x: 0, y: 0 };
  let scaled = 1;
  let anchor: FramePoint = { x: 0, y: 0 };
  let spread = 0;
  let about: FramePoint | null = null;

  const middle = (): FramePoint => {
    let x = 0;
    let y = 0;
    for (const at of pointers.values()) {
      x += at.x;
      y += at.y;
    }
    return { x: x / pointers.size, y: y / pointers.size };
  };
  /** The distance of the first two pointers; 0 with fewer. */
  const distance = (): number => {
    const [a, b] = [...pointers.values()];
    return a && b ? Math.hypot(b.x - a.x, b.y - a.y) : 0;
  };
  const now = (): { px: FramePoint; scale: number } => {
    const at = middle();
    const wide = distance();
    return {
      px: { x: travelled.x + at.x - anchor.x, y: travelled.y + at.y - anchor.y },
      scale: spread > 0 && wide > 0 ? (scaled * wide) / spread : scaled,
    };
  };
  /** The pointers changed: what stood until now is kept, and the count goes on from where they now stand. */
  const rebase = (change: () => void) => {
    if (pointers.size > 0) {
      const stood = now();
      travelled = stood.px;
      scaled = stood.scale;
    }
    change();
    if (pointers.size === 0) return;
    anchor = middle();
    spread = distance();
    about = anchor;
  };
  const tell = () => {
    const stood = now();
    // The point the gesture is about is where the pointers are: their middle, with one pointer the pointer itself
    // (asked by the keeper, Dec 5, 2026, 10:34 AM MT: the Map is seen at a slant, and the earth under one finger
    // follows it one for one only when the runtime is told where the finger is).
    about = middle();
    hand()?.drag(stood.px, stood.scale, about);
  };

  return {
    down(id, x, y) {
      if (pointers.size === 0) {
        travelled = { x: 0, y: 0 };
        scaled = 1;
        about = null;
      }
      rebase(() => pointers.set(id, { x, y }));
      tell();
    },
    move(id, x, y) {
      if (!pointers.has(id)) return;
      pointers.set(id, { x, y });
      tell();
    },
    up(id) {
      if (!pointers.has(id)) return;
      rebase(() => pointers.delete(id));
      if (pointers.size === 0) hand()?.letGo();
      else tell();
    },
    wheel(deltaY, x, y) {
      if (deltaY === 0) return;
      hand()?.nudge(NO_PAN, -deltaY / MAP_WHEEL_PX_PER_STEP, { x, y });
    },
    doubleTap(x, y) {
      hand()?.nudge(NO_PAN, 1, { x, y });
    },
    key(key) {
      const pan = ARROWS[key];
      const zoom = ZOOM_KEYS[key];
      if (pan === undefined && zoom === undefined) return false;
      hand()?.nudge(pan ?? NO_PAN, zoom ?? 0, null);
      return true;
    },
    held: () => pointers.size > 0,
    rested() {
      const read = hand()?.read() ?? null;
      return read !== null && !read.held && pointers.size === 0 && read.restedBeats >= MAP_REST_BEATS ? read.view : null;
    },
    unwritten: () => hand()?.read()?.view ?? null,
  };
}
