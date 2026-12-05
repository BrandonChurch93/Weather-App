// The shell: one frame element with the world's canvas in it and the
// interface (src/ui/frame/) laid over the canvas.

import type { CSSProperties, ReactNode } from 'react';
import styles from './Shell.module.css';

export interface ShellProps {
  /** CSS px of the frame, or null for the whole window. */
  width: number | null;
  height: number | null;
  onCanvas: (canvas: HTMLCanvasElement | null) => void;
  /** Plain text laid over the frame: the probe's report, or why nothing can be drawn. */
  note: string | null;
  /** The interface, laid over the canvas. */
  children?: ReactNode;
}

export function Shell({ width, height, onCanvas, note, children }: ShellProps) {
  const sized: CSSProperties | undefined = width !== null && height !== null ? { width, height } : undefined;
  return (
    <div className={sized ? styles.frameSized : styles.frameWhole} style={sized} data-frame="app">
      <canvas ref={onCanvas} className={styles.world} />
      {children}
      {note !== null ? <pre className={styles.note}>{note}</pre> : null}
    </div>
  );
}
