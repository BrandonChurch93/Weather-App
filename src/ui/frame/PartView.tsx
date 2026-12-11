// Draws one named part of a screen where its Place says. One element per
// part name, keyed by that name under one parent, so a part keeps its
// identity when the layout changes (R05) and a move can be built on it.

import type { CSSProperties } from 'react';
import { Press, useLookWorn } from '../controls/Press';
import { LOOK_VARIABLE, LOOK_WHITE_VARIABLE } from '../type';
import type { FrameLayout, Place, ScreenPart } from '../screens/contract';
import { arrivalOf } from './opening';
import { slidStyle, type Slid } from './slide';
import { wordFadeStyle } from '../type/wordFade';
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

/**
 * `arrived`: how far the part has come in the opening, 0 to 1 (src/ui/frame/opening.ts); 1 or left out, it stands.
 * `hover`, `press`: how far the hover and the press of the staged thing the control is one with have come (src/ui/frame/touched.ts); 0 or left out, none.
 * `slid`: the part's pose in a step of layout's slide (src/ui/frame/slide.ts); null or left out, it stands at its place.
 */
export function PartView({ part, frame, stop = true, arrived = 1, hover = 0, press = 0, slid = null }: { part: ScreenPart; frame: FrameLayout; stop?: boolean; arrived?: number; hover?: number; press?: number; slid?: Slid | null }) {
  const placed = slidStyle(placeStyle(part.at, frame), slid);
  // The look of the control the part wears (`wears`): the same two properties the control writes on itself, so the
  // part's type takes the hover and the pressed looks with it. At rest nothing is written, as on a control.
  const worn = useLookWorn(part.wears);
  const looked: CSSProperties = worn.share === 0 ? placed : { ...placed, [LOOK_WHITE_VARIABLE as string]: worn.white, [LOOK_VARIABLE as string]: worn.share };
  // LAB (the type's lines for the frame, Dec 10, 2026, 2:34 AM MT, written here by the frame): a ring hour word that fades inside a move between two
  // sizes wears the gain of its shadow (src/ui/type/wordFade.ts); the opening and a change of route keep their own fade.
  const style = arrived < 1 ? { ...looked, opacity: arrived, ...(slid !== null ? wordFadeStyle(part.name, arrived) : null) } : looked;
  const arriving = arrived < 1 ? arrived.toFixed(3) : undefined;
  // The arrival of the opening the part follows (R47), by its own word or its group and name: on the page for a check to read.
  const arrives = arrivalOf(part) ?? undefined;
  if (part.press) {
    return (
      <div className={styles.part} style={style} data-part={part.name} data-group={part.group} data-arriving={arriving} data-arrives={arrives}>
        <Press onPress={part.press} spoken={part.spoken} role={part.role} part={part.name} stop={stop} hoverShared={hover} pressShared={press} style={{ width: '100%', height: '100%', display: 'block', textAlign: 'inherit' }}>
          {part.content}
        </Press>
      </div>
    );
  }
  return (
    <div className={styles.part} style={style} data-part={part.name} data-group={part.group} data-arriving={arriving} data-arrives={arrives} data-wears={part.wears} role={part.role} aria-label={part.spoken} tabIndex={part.title ? -1 : undefined} data-title={part.title ? '' : undefined}>
      {part.content}
    </div>
  );
}
