// The title block of a screen under the Back pill: the screen's title, the
// place, and a sentence on two lines at most.
import { copy, SEPARATOR } from '../../copy';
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

/** Two parts: `title` (the title over the place line, carrying the screen's title) and `headline` (the sentence). */
export function titleBlock(props: ScreenProps, at: Place, rows: TitleRows, title: string, sentence: 'tonight.summary' | 'week.summary' | null): ScreenPart[] {
  const { frame, values, state: view } = props;
  const name = values.get('place.name');
  const state = values.get('place.state');
  const place = name ? (state ? copy.place.canonical(name.text, state.text) : copy.place.short(name.text)) : '';
  const written = sentence && !view.bare ? values.get(sentence) : undefined;
  const out: ScreenPart[] = [
    {
      name: 'title',
      at,
      title: true,
      content: (
        <Box>
          <Put frame={frame} y={rows.title}><T role="headline" heading>{title}</T></Put>
          {place !== '' || view.note !== null ? <Put frame={frame} y={rows.place}><T role="body" style={inkStyle(PLACE_LINE_INK)}><Noted line={place} note={view.note} separator={SEPARATOR} /></T></Put> : null}
        </Box>
      ),
    },
  ];
  if (written) {
    const scale = at.space === 'frame' ? frame.s : 1;
    out.push({
      name: 'headline',
      at: { ...at, y: at.y + rows.sentence * scale },
      content: (
        <Box>
          {twoLines(written.text).map((line, i) => (
            <Put key={line} frame={frame} y={i * rows.step}><T role="sentence">{line}</T></Put>
          ))}
        </Box>
      ),
    });
  }
  return out;
}
