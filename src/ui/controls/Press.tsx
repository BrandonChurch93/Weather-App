// One control: a real button with a touch target of at least 44 x 44 px
// centred on what is drawn (SCREENS.md 9), the focus ring, Enter and Space.

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { LOOK_VARIABLE, LOOK_WHITE_VARIABLE } from '../type';
import styles from './controls.module.css';
import { GLASS_LOOK_HOVER_VARIABLE, GLASS_LOOK_PRESS_VARIABLE, glassLookOf, HOVER_GLASS_LOOK, HOVER_LOOK, LOOK_AT_REST, lookAt, lookOf, lookTo, PRESSED_GLASS_LOOK, PRESSED_LOOK, wornAt, wornWith, type Look, type LookMove, type PressState } from './look';

export type { PressState } from './look';

/**
 * Motion time, in bars, of the frame the interface is drawn for. The frame hands it down so a control's look is
 * read from motion time each frame (D74), never from a clock or a CSS transition.
 */
export const LookTime = createContext<number>(0);

/**
 * The look of a control under the pointer and while pressed (D24; kit/spec/MOTION.md 9.6). It is a state
 * the app sets from the pointer and the keys, never the browser's own hover, so a recorded frame shows
 * exactly what the state says. The look itself eases by motion time (look.ts): hover in half a beat, pressed
 * within one frame, the release in 1 beat. The control writes `--look-white` and `--look` on itself; the type
 * inside reads them (src/ui/type/css.ts). A glass control writes two more, `--look-glass-hover` and
 * `--look-glass-press`, which its own brightening reads where the page lays the glass (look.ts `glassLookOf`).
 */

export interface PressProps {
  onPress: () => void;
  /** The name read aloud. */
  spoken?: string;
  /** True for the lit word of a row: read as the current one. */
  current?: boolean;
  /** Given, the control is one of a set where one is chosen (a tab of a `tablist`): written as `aria-selected`, true or false. */
  selected?: boolean;
  /** False takes the control out of the Tab order; its group moves to it with the arrow keys. */
  stop?: boolean;
  role?: string;
  style?: CSSProperties;
  className?: string;
  part?: string;
  /** True where the control is itself a glass panel (the Back pill, the round search button): the glass brightens with it. */
  glass?: boolean;
  /**
   * How far the hover of a thing the control is one with has come, 0 to 1, read from the app's own state at the
   * frame being drawn (the staged plate under a day's label: src/ui/frame/touched.ts). The control wears the
   * larger of this and its own hover. 0 or left out: its own alone.
   */
  hoverShared?: number;
  /** The same for the press of that thing, 0 to 1 and whole while it is held: the control dims as under its own press (D295). */
  pressShared?: number;
  /**
   * True while the control cannot act (the Map's play control with no connection: SCREENS.md 5, row `offline`,
   * "the map does not play"). It keeps its place and its Tab stop and is read aloud as unavailable; a press does
   * nothing and it wears neither hover nor press.
   */
  off?: boolean;
  children?: ReactNode;
}

/**
 * The control that wears the focus ring in a capture frame, by its `part` (the address's `focus=<control>`); null
 * live, where the ring is the keyboard's own. The frame provides it; a control reads it and marks itself.
 */
export const FocusShown = createContext<string | null>(null);

/**
 * The control that wears its hover or its pressed look in a capture frame, whole, by its `part` (the address's
 * `look=<control>,<state>`); null live, where the look is the pointer's and the keys' own.
 */
export const LookShown = createContext<{ control: string; state: 'hover' | 'pressed' } | null>(null);

/**
 * The looks the controls wear, by the control's `part`: a control writes its own look's move here as its state
 * changes, and a part that wears a control's look (`ScreenPart.wears`, src/ui/screens/contract.ts) reads it and
 * hears of each change, so the two are drawn with one look in one frame. The frame holds one and provides it.
 */
export interface LookBook {
  read(control: string): LookMove;
  write(control: string, move: LookMove | null): void;
  listen(heard: () => void): () => void;
}
export function createLookBook(): LookBook {
  const moves = new Map<string, LookMove>();
  const hearers = new Set<() => void>();
  return {
    read: (control) => moves.get(control) ?? LOOK_AT_REST,
    write(control, move) {
      if (move === null) moves.delete(control);
      else moves.set(control, move);
      for (const heard of hearers) heard();
    },
    listen(heard) {
      hearers.add(heard);
      return () => void hearers.delete(heard);
    },
  };
}
export const LooksWorn = createContext<LookBook | null>(null);
const NOT_HEARD = (): (() => void) => () => undefined;

/**
 * The look a part wears from the control named (`ScreenPart.wears`): the control's own at this frame, by the same
 * move at the same motion time, and whole where a capture frame shows the control's look (`look=<control>,<state>`).
 * With no control named, or outside a frame's book: the look at rest.
 */
export function useLookWorn(control: string | undefined): Look {
  const book = useContext(LooksWorn);
  const bars = useContext(LookTime);
  const shown = useContext(LookShown);
  const read = (): LookMove => (book !== null && control !== undefined ? book.read(control) : LOOK_AT_REST);
  const move = useSyncExternalStore(book !== null && control !== undefined ? book.listen : NOT_HEARD, read, read);
  if (control !== undefined && shown !== null && shown.control === control) return shown.state === 'pressed' ? PRESSED_LOOK : HOVER_LOOK;
  return lookAt(move, bars);
}

export function Press({ onPress, spoken, current, selected, stop = true, role, style, className, part, glass = false, hoverShared = 0, pressShared = 0, off = false, children }: PressProps) {
  const [state, setPressState] = useState<PressState>('rest');
  const bars = useContext(LookTime);
  const focusShown = useContext(FocusShown);
  const book = useContext(LooksWorn);
  const move = useRef<LookMove>(LOOK_AT_REST);
  const at = useRef({ state, bars });
  at.current = { state, bars };
  const setState = (next: PressState | ((now: PressState) => PressState)): void => {
    // A control that is off wears nothing: whatever touches it next brings it to rest.
    const to = off ? 'rest' : typeof next === 'function' ? next(at.current.state) : next;
    if (to === at.current.state) return;
    move.current = lookTo(move.current, at.current.bars, to);
    at.current = { state: to, bars: at.current.bars };
    // What wears this control's look hears of it in the same frame.
    if (part !== undefined) book?.write(part, move.current);
    setPressState(to);
  };
  // A control that goes takes its look out of the book.
  useEffect(() => () => {
    if (part !== undefined) book?.write(part, null);
  }, [book, part]);
  const lookShown = useContext(LookShown);
  const worn = lookShown !== null && lookShown.control === part ? lookShown.state : null;
  // What the control wears at this frame: its own, with the hover and the press of the thing it is one with where they are the larger.
  const wornNow = wornWith(wornAt(move.current, bars), hoverShared, pressShared);
  const look = worn === 'pressed' ? PRESSED_LOOK : worn === 'hover' ? HOVER_LOOK : lookOf(wornNow);
  const glassLook = !glass ? null : worn === 'pressed' ? PRESSED_GLASS_LOOK : worn === 'hover' ? HOVER_GLASS_LOOK : glassLookOf(wornNow);
  const looked: CSSProperties | undefined = look.share === 0 ? style : { ...style, [LOOK_WHITE_VARIABLE as string]: look.white, [LOOK_VARIABLE as string]: look.share, ...(glassLook ? { [GLASS_LOOK_HOVER_VARIABLE as string]: glassLook.hover, [GLASS_LOOK_PRESS_VARIABLE as string]: glassLook.press } : null) };
  const key = (event: KeyboardEvent<HTMLElement>): boolean => event.key === 'Enter' || event.key === ' ';
  return (
    <button
      type="button"
      role={role}
      className={`${styles.press}${className ? ` ${className}` : ''}`}
      style={looked}
      aria-label={spoken}
      aria-current={current ? 'page' : undefined}
      aria-selected={selected}
      aria-disabled={off ? true : undefined}
      tabIndex={stop ? 0 : -1}
      data-control={part ?? ''}
      data-state={worn ?? state}
      data-glass={glass ? '' : undefined}
      data-focus={focusShown !== null && focusShown === part ? '' : undefined}
      onClick={off ? undefined : onPress}
      // Under a mouse the control is in `hover`; a finger has no hover, so it goes from `rest` to `pressed` and back.
      onPointerEnter={(event) => event.pointerType === 'mouse' && setState((now) => (now === 'pressed' ? now : 'hover'))}
      onPointerLeave={() => setState('rest')}
      onPointerDown={() => setState('pressed')}
      onPointerUp={(event) => setState(event.pointerType === 'mouse' ? 'hover' : 'rest')}
      onPointerCancel={() => setState('rest')}
      onKeyDown={(event) => key(event) && setState('pressed')}
      onKeyUp={(event) => key(event) && setState('rest')}
      onBlur={() => setState('rest')}
    >
      {children}
      <span className={styles.target} data-target="" />
    </button>
  );
}

/** Arrow keys inside a group: the group keeps one Tab stop (SCREENS.md 9, Keyboard). */
export function arrowKeys(event: KeyboardEvent<HTMLElement>): void {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  const all = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button'));
  const at = all.indexOf(event.target as HTMLElement);
  if (at < 0) return;
  const next = all[(at + (event.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length];
  next.focus();
  event.preventDefault();
}

export interface Candidate<T> {
  control: T;
  /** The drawn part's box and its touch target's box, in the same px. */
  drawn: { left: number; top: number; width: number; height: number };
  target: { left: number; top: number; width: number; height: number };
}

/**
 * Where two targets overlap, the tap goes to the control whose drawn centre
 * is nearest (SCREENS.md 9, Touch and pointer). Null when no target holds the point.
 */
export function nearestControl<T>(x: number, y: number, candidates: readonly Candidate<T>[]): T | null {
  let best: T | null = null;
  let least = Infinity;
  for (const { control, drawn, target } of candidates) {
    if (x < target.left || x > target.left + target.width || y < target.top || y > target.top + target.height) continue;
    const distance = Math.hypot(x - (drawn.left + drawn.width / 2), y - (drawn.top + drawn.height / 2));
    if (distance < least) {
      least = distance;
      best = control;
    }
  }
  return best;
}
