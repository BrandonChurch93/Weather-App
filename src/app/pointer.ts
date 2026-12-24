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

/**
 * The tap's slop, CSS px: a press let go within this far of where it went down is a tap; one that travels farther is
 * a drag. The one slop of every press in the app (the lead's ruling D264, Dec 5, 2026, 9:34 PM MT, where the kit is
 * silent: SCREENS 13, "Moving the map", names no starting point for a drag and speaks of a tap on a chip only). The
 * code held no slop before it. Read today by the press that goes down on a place chip of the Map.
 */
export const TAP_SLOP_PX = 8;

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
  /**
   * The press is lifted. `over`: the thing a mouse is still over as it lifts, which goes back to its hover within the
   * frame; null for a finger, or over nothing (`TouchHand.release` of src/capture/drawn.ts; the lead's order of
   * Dec 5, 2026, 7:06 PM MT). The time is the runtime's own.
   */
  release(atBars?: number, over?: string | null): void;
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
  scenePresented?(): boolean;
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
  /**
   * True where the event's target is a place chip of the Map (D264). While the Map's fingers are on, a press that
   * goes down on a chip and is let go within `TAP_SLOP_PX` is a tap on the chip; one that travels past it becomes
   * the map's drag, from where it went down, and does not select the chip; a second finger down while the first is
   * on a chip makes a pinch. A chip never makes the map dead under a finger. Left out: a chip is a control only.
   */
  onMapChip?(target: unknown): boolean;
}

export interface PointerHand {
  down(event: PointerLike): void;
  move(event: PointerLike): void;
  /** The pointer lifted or was cancelled. */
  up(event: Pick<PointerLike, 'pointerId'> & Partial<PointerLike>): void;
  /** The pointer left the frame. */
  leave(event: Pick<PointerLike, 'pointerType'>): void;
  /** Any key went down. */
  key(): void;
  /** True while a press on the scene is held. */
  pressed(): boolean;
  /** Once a frame, before the picture is drawn: the hover follows where the pointer has come to since the last frame. */
  frame(): void;
  /**
   * Asked at each click: true, once, when the press that ends in this click became the map's drag or pinch (D264),
   * so the click is not the chip's. The app stops such a click before a control hears it.
   */
  clickTaken(): boolean;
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
  // Presses that went down on a place chip of the Map and have not travelled past the slop (D264), by pointer, in
  // px of the frame; and whether the press now ending was taken from a chip by the map.
  const onChip = new Map<number, { x: number; y: number }>();
  let taken = false;
  /** The chip's presses become the map's fingers, each from where it went down; the runtime's pressed look is let go. */
  const mapTakes = (): void => {
    if (!options.map || onChip.size === 0) return;
    for (const [id, at] of onChip) {
      options.map.fingers.down(id, at.x, at.y);
      if (touching === id) {
        touching = null;
        options.touch?.()?.release();
      }
    }
    onChip.clear();
    taken = true;
  };
  /** The thing at a point: the panel the target is in; on the scene, the staged object in front; else none. */
  const thingAt = (touch: TouchCalls, x: number, y: number, target: unknown): string | null => {
    const part = options.partOf?.(target) ?? null;
    if (part !== null) return part;
    return options.onScene(target) ? touch.under(x, y) : null;
  };
  return {
    down(event) {
      if (options.scenePresented?.() === false) return;
      endOpening();
      // A new press, none held: the last one's click, if it never came, is forgotten.
      if (onChip.size === 0 && options.map?.fingers.held() !== true) taken = false;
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
      if (options.map && press === null && (event.button ?? 0) === 0 && options.map.on()) {
        const frame = options.frame();
        const x = event.clientX - frame.left;
        const y = event.clientY - frame.top;
        const chip = options.onMapChip?.(event.target) === true;
        if (options.onScene(event.target) || (chip && (options.map.fingers.held() || onChip.size > 0))) {
          // A finger more while one is on a chip, or a finger on a chip while the map is held: a pinch (D264).
          if (chip) onChip.set(event.pointerId, { x, y });
          mapTakes();
          if (!chip) options.map.fingers.down(event.pointerId, x, y);
          return;
        }
        if (chip) {
          // A press on a chip: a tap until it travels past the slop.
          onChip.set(event.pointerId, { x, y });
          return;
        }
      }
      // One press at a time: a second finger changes nothing. Only the main button, and only on the scene.
      if (press !== null || (event.button ?? 0) !== 0 || !options.onScene(event.target)) return;
      press = { id: event.pointerId, x: event.clientX, y: event.clientY, kind: pointerKind(event.pointerType) };
    },
    move(event) {
      if (options.scenePresented?.() === false) return;
      if (pointerKind(event.pointerType) === 'mouse') {
        const frame = options.frame();
        pointed = { x: event.clientX - frame.left, y: event.clientY - frame.top, target: event.target };
      }
      const waits = onChip.get(event.pointerId);
      if (waits) {
        const frame = options.frame();
        if (Math.hypot(event.clientX - frame.left - waits.x, event.clientY - frame.top - waits.y) > TAP_SLOP_PX) mapTakes();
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
        const touch = options.touch?.() ?? null;
        if (touch !== null) {
          // A mouse is still over something as it lifts: that thing is told, and goes back to its hover within the
          // frame. A finger is over nothing once it has lifted.
          let over: string | null = null;
          if (event.pointerType !== undefined && pointerKind(event.pointerType) === 'mouse' && event.clientX !== undefined && event.clientY !== undefined) {
            const frame = options.frame();
            over = thingAt(touch, event.clientX - frame.left, event.clientY - frame.top, event.target);
          }
          touch.release(undefined, over);
          // The thing it lifts over is the thing hovered from here on, so the frame the pointer leaves it tells so:
          // a mouse that pressed where it lay, with no move told before, would else leave its hover standing.
          if (over !== null && over !== hovered) {
            hovered = over;
            touch.hover(over);
          }
        }
      }
      onChip.delete(event.pointerId);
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
      if (options.scenePresented?.() === false) return;
      endOpening();
    },
    pressed: () => press !== null || onChip.size > 0 || options.map?.fingers.held() === true,
    clickTaken() {
      const was = taken;
      taken = false;
      return was;
    },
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
