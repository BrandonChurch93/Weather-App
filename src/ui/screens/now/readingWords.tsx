// The words of one reading on Now, on every layout: its label, its value and, on Desktop, its third line. Each layout
// seats the same pieces in its own arrangement (a row on iPhone, the label over the value on iPad, beside the glyph on
// Desktop); in a move between two layouts each piece goes from its old seat to its new one (shared/reflow.tsx).
import type { FrameLayout } from '../contract';
import type { TypeLayout } from '../../type/roles';
import { roomFirst, roomLast, Seated, Sized, turned, type Flow, type Seat } from '../shared/reflow';
import { Box, T, WithUnit } from '../shared/Type';
import type { ReadingLines, ReadingName } from './desktop';

/** How wide a reading's box is on each layout, px of its reference frame. */
export const READING_WIDE: Record<TypeLayout, number> = { desktop: 140, ipad: 110, iphone: 140 };
/** iPad: the right column's two are set from the box's right edge. */
export const IPAD_FROM_RIGHT: Record<ReadingName, boolean> = { wind: false, humidity: true, pressure: false, sun: true };
/** Desktop: the words begin after the glyph, the world's, in the first 40 px. */
const AFTER_GLYPH = 40;

/** The seats of a reading's pieces on a layout, from its box's left top; `third` is null where the layout shows no third line. */
export function readingSeats(layout: TypeLayout, name: ReadingName): { label: Seat; value: Seat; third: Seat | null } {
  if (layout === 'desktop') return { label: { x: AFTER_GLYPH, y: 2 }, value: { x: AFTER_GLYPH, y: 18.5 }, third: { x: AFTER_GLYPH, y: 41.5 } };
  if (layout === 'ipad') {
    const right = IPAD_FROM_RIGHT[name];
    const x = right ? READING_WIDE.ipad : 0;
    const align = right ? 'right' : 'left';
    return { label: { x, y: 2, align }, value: { x, y: 20, align }, third: null };
  }
  return { label: { x: 0, y: 6.5 }, value: { x: READING_WIDE.iphone, y: 3, align: 'right' }, third: null };
}

export function ReadingWords({ frame, layout, reading, flow }: { frame: FrameLayout; layout: TypeLayout; reading: ReadingLines; flow: Flow | null }) {
  const here = readingSeats(layout, reading.name);
  const was = flow ? readingSeats(flow.from, reading.name) : null;
  // Desktop's glyph stands in the first 40 px, where the other layouts have the words: arriving at Desktop the words
  // make room over the first half and the glyph comes over the second; leaving it the glyph goes first.
  const seated = flow === null ? null : layout === 'desktop' ? roomFirst(flow) : flow.from === 'desktop' ? roomLast(flow) : flow;
  // iPhone sets the value beside the label, the others under it: the value turns (reflow.tsx, `turned`), down first
  // and then under the label on the way out of the row, out from under it first and then up on the way into the row.
  const turn = seated === null || (layout === 'iphone') === (flow?.from === 'iphone') ? null : turned(seated, layout === 'iphone' ? 'column' : 'line');
  return (
    <Sized flow={flow}>
      <Box fill>
        <Seated frame={frame} flow={seated} was={was?.label ?? null} here={here.label}><T role="label" dip={reading.marks?.label}>{reading.label}</T></Seated>
        <Seated frame={frame} flow={turn ? turn.across : seated} rise={turn?.rise} was={was?.value ?? null} here={here.value}><WithUnit text={reading.value.text} before={reading.before} dip={reading.marks?.value} /></Seated>
        {reading.third ? <Seated frame={frame} flow={flow} was={was?.third ?? null} here={here.third}><T role="secondLine" dip={reading.marks?.third}>{reading.third}</T></Seated> : null}
      </Box>
    </Sized>
  );
}
