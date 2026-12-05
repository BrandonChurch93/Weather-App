// The pointer on the stage (kit/spec/MOTION.md 12.9, 12.10; the lead's ruling of Dec 5, 2026, 2:57 AM MT), in the
// shapes agreed with the runtime's keeper by message on Dec 5, 2026, 3:03 AM MT:
//   a press on the scene (not on a control or panel), then each move while pressed:
//     view.drag(acrossPx, downPx, pointer)   the travel from the press point, CSS px of the frame
//   the press ends:  view.release()
//   each mouse or pen move over the frame:  view.point(xPx, yPx)   CSS px from the frame's top left
//   the mouse or pen leaves the frame:      view.pointAway()
//   the first press or key while the opening runs:  endOpening()
// Hover and pressed (MOTION 9.6), in the shapes agreed with the keeper by message on Dec 5, 2026, 4:31 AM MT
// (`TouchHand` of src/capture/drawn.ts, on main since the ninth join):
//   a mouse or pen over the frame:  touch.hover(the panel under it, else touch.under(xPx, yPx)), once a frame,
//     when the pointer moved; over the review menu or the dim behind Search, and off the frame: touch.hover(null)
//   a press, mouse, pen or finger:  touch.press(the panel, else touch.under(xPx, yPx), xPx, yPx); none when neither
//   the press ends:                 touch.release()
// A panel's name is its `data-part`. A finger has no hover.
// This file holds no listener and no element: the app hands it plain events, so it is tested without a page.
// In capture the app wires none of it (a frame is its address alone).

import type { MapFingers } from './mapFingers';

/** The runtime's calls this hand makes (`ViewHand` of src/capture/drawn.ts). */
export interface ViewCalls {
  drag(acrossPx: number, downPx: number, pointer?: 'mouse' | 'touch'): void;
  release(): void;
  /** Since `agent/motion` `7a77ace`; a runtime without them is not pointed at. */
  point?(xPx: number, yPx: number): void;
  pointAway?(): void;
}

/** The runtime's calls for hover and pressed (`TouchHand` of src/capture/drawn.ts). */
export interface TouchCalls {
  under(xPx: number, yPx: number): string | null;
  hover(id: string | null): void;
  press(id: string, xPx: number, yPx: number): void;
  release(): void;
}

/** What the hand reads of a pointer event. */
export interface PointerLike {
  pointerId: number;
  /** 'mouse', 'pen' or 'touch', as the browser says. */
  pointerType: string;
  clientX: number;
  clientY: number;
  target: unknown;
  /** Mouse: 0 is the main button. A press of another button does not turn the view. */
  button?: number;
}

export interface PointerHandOptions {
  /** The runtime's view hand, or null while the picture does not exist. */
  view(): ViewCalls | null;
  /** True where the event's target is the scene: not a control, not a panel of the interface. */
  onScene(target: unknown): boolean;
  /** The frame's top left in the window, CSS px. */
  frame(): { left: number; top: number };
  /** True while the opening runs (`info().opening` is not null). */
  opening(): boolean;
  endOpening(): void;
  /** The runtime's touch hand, or null while the picture does not exist. Left out: no hover and no pressed. */
  touch?(): TouchCalls | null;
  /** The name of the panel the event's target is in (its `data-part`), or null: none. */
  partOf?(target: unknown): string | null;
  /**
   * The Map's fingers (src/app/mapFingers.ts). While `on()` (the Map is the screen shown and the runtime has a hand
   * for its view) a press on the scene is the map's: it pans or pinches, and the view is not turned (SCREENS R10).
   * Left out: every drag on the scene turns the view.
   */
  map?: { on(): boolean; fingers: Pick<MapFingers, 'down' | 'move' | 'up' | 'held'> };
}

export interface PointerHand {
  down(event: PointerLike): void;
  move(event: PointerLike): void;
  /** The pointer lifted or was cancelled. */
  up(event: Pick<PointerLike, 'pointerId'>): void;
  /** The pointer left the frame. */
  leave(event: Pick<PointerLike, 'pointerType'>): void;
  /** Any key went down. */
  key(): void;
  /** True while a press on the scene is held. */
  pressed(): boolean;
  /** Once a frame, before the picture is drawn: the hover follows where the pointer has come to since the last frame. */
  frame(): void;
}

/** A pen points as a mouse does; a finger has no hover. */
export const pointerKind = (pointerType: string): 'mouse' | 'touch' => (pointerType === 'touch' ? 'touch' : 'mouse');

export function createPointerHand(options: PointerHandOptions): PointerHand {
  let press: { id: number; x: number; y: number; kind: 'mouse' | 'touch' } | null = null;
  const endOpening = () => {
    if (options.opening()) options.endOpening();
  };
  // Hover and pressed (9.6). `pointed` is where a mouse or pen has come to and has not been answered yet.
  let pointed: { x: number; y: number; target: unknown } | 'away' | null = null;
  let hovered: string | null = null;
  let touching: number | null = null;
  /** The thing at a point: the panel the target is in; on the scene, the staged object in front; else none. */
  const thingAt = (touch: TouchCalls, x: number, y: number, target: unknown): string | null => {
    const part = options.partOf?.(target) ?? null;
    if (part !== null) return part;
    return options.onScene(target) ? touch.under(x, y) : null;
  };
  return {
    down(event) {
      endOpening();
      const touch = options.touch?.() ?? null;
      if (touch !== null && touching === null && (event.button ?? 0) === 0) {
        const frame = options.frame();
        const x = event.clientX - frame.left;
        const y = event.clientY - frame.top;
        const thing = thingAt(touch, x, y, event.target);
        if (thing !== null) {
          touching = event.pointerId;
          touch.press(thing, x, y);
        }
      }
      // On the Map the drag is the map's, with one pointer or two; the view is not turned.
      if (options.map && press === null && (event.button ?? 0) === 0 && options.map.on() && options.onScene(event.target)) {
        const frame = options.frame();
        options.map.fingers.down(event.pointerId, event.clientX - frame.left, event.clientY - frame.top);
        return;
      }
      // One press at a time: a second finger changes nothing. Only the main button, and only on the scene.
      if (press !== null || (event.button ?? 0) !== 0 || !options.onScene(event.target)) return;
      press = { id: event.pointerId, x: event.clientX, y: event.clientY, kind: pointerKind(event.pointerType) };
    },
    move(event) {
      if (pointerKind(event.pointerType) === 'mouse') {
        const frame = options.frame();
        pointed = { x: event.clientX - frame.left, y: event.clientY - frame.top, target: event.target };
      }
      if (options.map?.fingers.held()) {
        const frame = options.frame();
        options.map.fingers.move(event.pointerId, event.clientX - frame.left, event.clientY - frame.top);
      }
      const view = options.view();
      if (view === null) return;
      if (pointerKind(event.pointerType) === 'mouse') {
        const frame = options.frame();
        view.point?.(event.clientX - frame.left, event.clientY - frame.top);
      }
      if (press !== null && event.pointerId === press.id) view.drag(event.clientX - press.x, event.clientY - press.y, press.kind);
    },
    up(event) {
      if (touching !== null && event.pointerId === touching) {
        touching = null;
        options.touch?.()?.release();
      }
      options.map?.fingers.up(event.pointerId);
      if (press === null || event.pointerId !== press.id) return;
      press = null;
      options.view()?.release();
    },
    leave(event) {
      if (pointerKind(event.pointerType) !== 'mouse') return;
      pointed = 'away';
      options.view()?.pointAway?.();
    },
    frame() {
      const touch = options.touch?.() ?? null;
      if (touch === null || pointed === null) return;
      const thing = pointed === 'away' ? null : thingAt(touch, pointed.x, pointed.y, pointed.target);
      pointed = null;
      if (thing === hovered) return;
      hovered = thing;
      touch.hover(thing);
    },
    key() {
      endOpening();
    },
    pressed: () => press !== null || options.map?.fingers.held() === true,
  };
}

// ---- scroll (MOTION 9.7) ----

/** A finger's speed in px a second as the runtime takes it, px a beat: a bar is four beats and lasts `barSeconds`. */
export function pxPerBeat(pxPerSecond: number, barSeconds: number): number {
  return (pxPerSecond * barSeconds) / 4;
}

// ---- the opening (MOTION 9.3) ----

/** After this long away the app opens as a later launch does; come back to sooner, it has no opening (MOTION 9.3, 4.2). */
export const OPENING_AWAY_MS = 30 * 60 * 1000;

/**
 * Which launch this is. `lastVisitMs` is the instant the device last had the app open, or null when it never had
 * (or the device keeps nothing): a first launch. Within 30 minutes: no opening. Else a later launch.
 */
export function openingFor(lastVisitMs: number | null, nowMs: number): 'first' | 'later' | null {
  if (lastVisitMs === null || !Number.isFinite(lastVisitMs)) return 'first';
  return nowMs - lastVisitMs <= OPENING_AWAY_MS && nowMs >= lastVisitMs ? null : 'later';
}
