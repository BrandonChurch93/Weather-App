// The bare shell: one frame element with the world's canvas in it. The
// interface is laid over the canvas later; nothing here is a screen yet.

import type { CSSProperties } from 'react';
import styles from './Shell.module.css';

export interface ShellProps {
  /** CSS px of the frame, or null for the whole window. */
  width: number | null;
  height: number | null;
  onCanvas: (canvas: HTMLCanvasElement | null) => void;
  /** Plain text laid over the frame: the probe's report, or why nothing can be drawn. */
  note: string | null;
}

export function Shell({ width, height, onCanvas, note }: ShellProps) {
  const sized: CSSProperties | undefined = width !== null && height !== null ? { width, height } : undefined;
  return (
    <div className={sized ? styles.frameSized : styles.frameWhole} style={sized} data-frame="app">
      <canvas ref={onCanvas} className={styles.world} />
      {note !== null ? <pre className={styles.note}>{note}</pre> : null}
    </div>
  );
}
