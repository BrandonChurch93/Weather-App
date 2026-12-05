// The pointer on the stage (kit/spec/MOTION.md 12.9, 12.10; the lead's ruling of Dec 5, 2026, 2:57 AM MT), in the
// shapes agreed with the runtime's keeper by message on Dec 5, 2026, 3:03 AM MT:
//   a press on the scene (not on a control or panel), then each move while pressed:
//     view.drag(acrossPx, downPx, pointer)   the travel from the press point, CSS px of the frame
//   the press ends:  view.release()
//   each mouse or pen move over the frame:  view.point(xPx, yPx)   CSS px from the frame's top left
//   the mouse or pen leaves the frame:      view.pointAway()
//   the first press or key while the opening runs:  endOpening()
// This file holds no listener and no element: the app hands it plain events, so it is tested without a page.
// In capture the app wires none of it (a frame is its address alone).

/** The runtime's calls this hand makes (`ViewHand` of src/capture/drawn.ts). */
export interface ViewCalls {
  drag(acrossPx: number, downPx: number, pointer?: 'mouse' | 'touch'): void;
  release(): void;
  /** Since `agent/motion` `7a77ace`; a runtime without them is not pointed at. */
  point?(xPx: number, yPx: number): void;
  pointAway?(): void;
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
}

/** A pen points as a mouse does; a finger has no hover. */
export const pointerKind = (pointerType: string): 'mouse' | 'touch' => (pointerType === 'touch' ? 'touch' : 'mouse');

export function createPointerHand(options: PointerHandOptions): PointerHand {
  let press: { id: number; x: number; y: number; kind: 'mouse' | 'touch' } | null = null;
  const endOpening = () => {
    if (options.opening()) options.endOpening();
  };
  return {
    down(event) {
      endOpening();
      // One press at a time: a second finger changes nothing. Only the main button, and only on the scene.
      if (press !== null || (event.button ?? 0) !== 0 || !options.onScene(event.target)) return;
      press = { id: event.pointerId, x: event.clientX, y: event.clientY, kind: pointerKind(event.pointerType) };
    },
    move(event) {
      const view = options.view();
      if (view === null) return;
      if (pointerKind(event.pointerType) === 'mouse') {
        const frame = options.frame();
        view.point?.(event.clientX - frame.left, event.clientY - frame.top);
      }
      if (press !== null && event.pointerId === press.id) view.drag(event.clientX - press.x, event.clientY - press.y, press.kind);
    },
    up(event) {
      if (press === null || event.pointerId !== press.id) return;
      press = null;
      options.view()?.release();
    },
    leave(event) {
      if (pointerKind(event.pointerType) === 'mouse') options.view()?.pointAway?.();
    },
    key() {
      endOpening();
    },
    pressed: () => press !== null,
  };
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
