// The title block of a screen under the Back pill: the screen's title, the
// place, and a sentence on two lines at most.
import { copy, SEPARATOR } from '../../copy';
import { limitUnder } from '../../frame/ink';
import type { CSSProperties } from 'react';
import { roleHigh, roleWide } from '../../frame/typeBox';
import { typeScale } from '../../type/ease';
import { TEXT_SIZE_VARIABLE } from '../../type/settings';
import { textSizeIn, textSizeNow } from './textSize';
import type { Place, ScreenPart, ScreenProps } from '../contract';
import { Box, Noted, Put, T } from './Type';
import { twoLines } from './words';
import { PLACE_LINE_INK, inkStyle } from '../../type';

export interface TitleRows {
  /** Tops inside the block, reference px: the title, the place line, the first sentence line, and the step to the second. */
  title: number;
  place: number;
  sentence: number;
  step: number;
}

export const TITLE_ROWS: Record<'desktop' | 'ipad' | 'iphone', TitleRows> = {
  desktop: { title: 2, place: 39.5, sentence: 76, step: 22 },
  ipad: { title: 2, place: 39.5, sentence: 75.5, step: 22 },
  iphone: { title: 2, place: 31.5, sentence: 61.5, step: 19 },
};

/**
 * The phone: the text size factor the sentence takes in the window. Its type does not narrow with the window
 * (`typeScale`), so on a narrow one a line at the root's factor can end past the right margin; there the sentence
 * keeps the largest factor at which its widest line ends on the margin, never under 1. FOUND Dec 14, 2026 at
 * 320 x 640 at 1.3 on Today: the first line was cut at the window's edge.
 */
export function sentenceGrow(lines: readonly string[], frame: Pick<ScreenProps['frame'], 'layout' | 'W' | 'margin' | 's'>, left: number, f: number = textSizeNow()): number {
  if (frame.layout !== 'iphone' || lines.length === 0) return f;
  return textSizeIn(Math.max(...lines.map((line) => roleWide(line, 'sentence', 'iphone'))) * typeScale('iphone', frame.s), frame.W - frame.margin - left, f);
}

/** Two parts: `title` (the title over the place line, carrying the screen's title) and `headline` (the sentence). */
export function titleBlock(props: ScreenProps, at: Place, rows: TitleRows, title: string, sentence: 'tonight.summary' | 'week.summary' | null): ScreenPart[] {
  const { frame, values, state: view } = props;
  const name = values.get('place.name');
  const state = values.get('place.state');
  const place = name ? (state ? copy.place.canonical(name.text, state.text) : copy.place.short(name.text)) : '';
  const written = sentence && !view.bare ? values.get(sentence) : undefined;
  const layout = frame.layout;
  const scale = at.space === 'frame' ? frame.s : 1;
  const placeLine = `${place}${view.note !== null ? `${place !== '' ? SEPARATOR : ''}${view.note}` : ''}`;
  const lines = written ? twoLines(written.text) : [];
  const out: ScreenPart[] = [
    {
      name: 'title',
      at,
      title: true,
      // The box of its type, for the scene's shade (`block`, contract.ts): the title over the place line, from 1 px over the block.
      block: { y: -1 * scale, width: Math.max(roleWide(title, 'headline', layout), roleWide(placeLine, 'body', layout)) * scale, height: (1 + (placeLine !== '' ? rows.place + roleHigh('body', layout) : rows.title + roleHigh('headline', layout))) * scale, limit: limitUnder('headline', placeLine !== '' ? PLACE_LINE_INK.white : null) },
      content: (
        <Box>
          <Put frame={frame} y={rows.title}><T role="headline" heading>{title}</T></Put>
          {place !== '' || view.note !== null ? <Put frame={frame} y={rows.place}><T role="body" style={inkStyle(PLACE_LINE_INK)}><Noted line={place} note={view.note} separator={SEPARATOR} /></T></Put> : null}
        </Box>
      ),
    },
  ];
  if (written) {
    const grow = sentenceGrow(lines, frame, at.space === 'frame' ? at.x : at.x * frame.s);
    const held = grow < textSizeNow() ? ({ display: 'contents', [TEXT_SIZE_VARIABLE]: grow } as CSSProperties) : null;
    const drawn = lines.map((line, i) => (
      <Put key={line} frame={frame} y={i * rows.step}><T role="sentence">{line}</T></Put>
    ));
    out.push({
      name: 'headline',
      at: { ...at, y: at.y + rows.sentence * scale },
      // The sentence's one or two lines, from 2 px over the first.
      block: { y: -2 * scale, width: Math.max(...lines.map((line) => roleWide(line, 'sentence', layout))) * scale, height: (2 + (lines.length - 1) * rows.step + roleHigh('sentence', layout)) * scale },
      content: (
        <Box>
          {held ? <span data-held-f="" style={held}>{drawn}</span> : drawn}
        </Box>
      ),
    });
  }
  return out;
}
