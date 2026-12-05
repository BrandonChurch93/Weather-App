// Type in a role of `src/ui/type/`, set on a line of its own height so a
// screen can place it by px of the reference frame.
import type { CSSProperties, ReactNode } from 'react';
import { typeClass, unitClass, type TypeRoleName } from '../../type';
import type { FrameLayout } from '../contract';
import { splitUnit } from './words';

export interface TypeProps {
  role: TypeRoleName;
  lit?: boolean;
  /** True for the words that name the screen: they are set as its heading. */
  heading?: boolean;
  style?: CSSProperties;
  children?: ReactNode;
}

/** One line of type in a role. */
export function T({ role, lit, heading, style, children }: TypeProps) {
  const Tag = heading ? 'h1' : 'span';
  return <Tag className={typeClass(role, { lit })} style={{ display: 'block', margin: 0, lineHeight: 1, whiteSpace: 'nowrap', ...style }}>{children}</Tag>;
}

/** A written value with its unit set small after it: "9" then "mph". `before` is a word set before the number ("W"). */
export function WithUnit({ text, before, role = 'value' }: { text: string; before?: string; role?: TypeRoleName }) {
  const { number, unit, percent } = splitUnit(text);
  return (
    <T role={role}>
      {before ? `${before} ` : ''}
      {number}
      {unit !== '' ? <span className={unitClass({ percent })} style={{ lineHeight: 1 }}>{unit}</span> : null}
    </T>
  );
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
