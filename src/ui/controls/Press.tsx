// One control: a real button with a touch target of at least 44 x 44 px
// centred on what is drawn (SCREENS.md 9), the focus ring, Enter and Space.

import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import styles from './controls.module.css';

export interface PressProps {
  onPress: () => void;
  /** The name read aloud. */
  spoken?: string;
  /** True for the lit word of a row: read as the current one. */
  current?: boolean;
  /** False takes the control out of the Tab order; its group moves to it with the arrow keys. */
  stop?: boolean;
  role?: string;
  style?: CSSProperties;
  className?: string;
  part?: string;
  children?: ReactNode;
}

export function Press({ onPress, spoken, current, stop = true, role, style, className, part, children }: PressProps) {
  return (
    <button
      type="button"
      role={role}
      className={`${styles.press}${className ? ` ${className}` : ''}`}
      style={style}
      aria-label={spoken}
      aria-current={current ? 'page' : undefined}
      tabIndex={stop ? 0 : -1}
      data-control={part ?? ''}
      onClick={onPress}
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
