// Draws one named part of a screen where its Place says. One element per
// part name, keyed by that name under one parent, so a part keeps its
// identity when the layout changes (R05) and a move can be built on it.

import type { CSSProperties } from 'react';
import { Press } from '../controls/Press';
import type { FrameLayout, Place, ScreenPart } from '../screens/contract';
import styles from './Frame.module.css';

const SHIFT = { left: '0', centre: '-50%', right: '-100%', top: '0', middle: '-50%', bottom: '-100%' } as const;

/** A Place as CSS: left and top in px of the frame, and the hang as a shift of the part's own box. */
export function placeStyle(at: Place, frame: FrameLayout): CSSProperties {
  const [across, down] = at.from ?? ['left', 'top'];
  const [hangX, hangY] = at.hang ?? ['left', 'top'];
  const inFrame = at.space === 'frame';
  const scale = inFrame ? 1 : frame.s;
  return {
    left: inFrame ? at.x : frame.x(at.x, across),
    top: inFrame ? at.y : frame.y(at.y, down),
    width: at.width === undefined ? undefined : at.width * scale,
    height: at.height === undefined ? undefined : at.height * scale,
    transform: hangX === 'left' && hangY === 'top' ? undefined : `translate(${SHIFT[hangX]}, ${SHIFT[hangY]})`,
  };
}

export function PartView({ part, frame, stop = true }: { part: ScreenPart; frame: FrameLayout; stop?: boolean }) {
  const style = placeStyle(part.at, frame);
  if (part.press) {
    return (
      <div className={styles.part} style={style} data-part={part.name} data-group={part.group}>
        <Press onPress={part.press} spoken={part.spoken} role={part.role} part={part.name} stop={stop} style={{ width: '100%', height: '100%', display: 'block', textAlign: 'inherit' }}>
          {part.content}
        </Press>
      </div>
    );
  }
  return (
    <div className={styles.part} style={style} data-part={part.name} data-group={part.group} role={part.role} aria-label={part.spoken} tabIndex={part.title ? -1 : undefined} data-title={part.title ? '' : undefined}>
      {part.content}
    </div>
  );
}
