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
