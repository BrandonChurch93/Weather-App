// Type in a role of `src/ui/type/`, set on a line of its own height so a
// screen can place it by px of the reference frame.
import type { CSSProperties, ReactNode } from 'react';
import { typeClass, unitClass, type TypeRoleName } from '../../type';
import type { Ink } from '../../frame/ink';
import type { FrameLayout } from '../contract';
import { splitUnit } from './words';

export interface TypeProps {
  role: TypeRoleName;
  lit?: boolean;
  /** True for the words that name the screen: they are set as its heading. */
  heading?: boolean;
  style?: CSSProperties;
  /** In a move between two places (shared/move.tsx, `placeMarks`): `same`, the word's text is the same at both places and it stands; `value`, it differs and it dips. */
  dip?: 'same' | 'value';
  children?: ReactNode;
}

/** One line of type in a role. */
export function T({ role, lit, heading, style, dip, children }: TypeProps) {
  const Tag = heading ? 'h1' : 'span';
  return <Tag className={typeClass(role, { lit })} data-dip={dip} style={{ display: 'block', margin: 0, lineHeight: 1, whiteSpace: 'nowrap', ...style }}>{children}</Tag>;
}

/** A written value with its unit set small after it: "9" then "mph". `before` is a word set before the number ("W"). The unit is inside the figure's own type, so it goes and stands with it (`dip`). */
export function WithUnit({ text, before, role = 'value', dip }: { text: string; before?: string; role?: TypeRoleName; dip?: 'same' | 'value' }) {
  const { number, unit, percent } = splitUnit(text);
  return (
    <T role={role} dip={dip}>
      {before ? `${before} ` : ''}
      {number}
      {unit !== '' ? <span className={unitClass({ percent })} style={{ lineHeight: 1 }}>{unit}</span> : null}
    </T>
  );
}

/** The inks `WithUnit` draws a written value in, for the limit its block carries (src/ui/frame/ink.ts): the role's, and the unit's where the value has one. */
export function inksWithUnit(text: string, role: TypeRoleName = 'value'): Ink[] {
  return [role, splitUnit(text).unit !== '' ? 'unit' : null];
}

export type Align = 'left' | 'centre' | 'right';
const SHIFT: Record<Align, string | undefined> = { left: undefined, centre: 'translateX(-50%)', right: 'translateX(-100%)' };

/** Puts one thing at (x, y) of its part, in px of the reference frame. `align` says which point of it stands on x. */
export function Put({ frame, x = 0, y = 0, align = 'left', children }: { frame: FrameLayout; x?: number; y?: number; align?: Align; children?: ReactNode }) {
  return <span style={{ position: 'absolute', left: frame.px(x), top: frame.px(y), transform: SHIFT[align] }}>{children}</span>;
}

/** The box a part's pieces are put in. With no size it is a point at the part's top left. */
export function Box({ children, fill = false }: { children?: ReactNode; fill?: boolean }) {
  return <span style={{ position: 'relative', display: 'block', width: fill ? '100%' : 0, height: fill ? '100%' : 0 }}>{children}</span>;
}

/** The screen's heading when nothing is there to show as one: read aloud and given the focus, not drawn. */
export function Unseen({ children }: { children?: ReactNode }) {
  return <h1 style={{ position: 'absolute', width: 1, height: 1, margin: 0, padding: 0, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' }}>{children}</h1>;
}

/** The words of the state in force (SCREENS.md 5), one element to a line, marked for the slot they stand in. */
export function StateWords({ slot, role, children }: { slot: string; role: TypeRoleName; children: string }) {
  return <span data-state-words={slot} style={{ display: 'block' }}><T role={role}>{children}</T></span>;
}

/** The data note of R49 after a line: the raised dot, then the note. With no line before it the note stands alone. */
export function Noted({ line, note, separator }: { line: string; note: string | null; separator: string }) {
  if (note === null) return <>{line}</>;
  return <>{line}{line !== '' ? separator : ''}<span data-state-note="">{note}</span></>;
}
