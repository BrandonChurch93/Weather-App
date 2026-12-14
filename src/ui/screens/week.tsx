// Screen 3, This week (kit/spec/SCREENS.md 4): the title block and four rows
// of type under each pillar: day, high, low, chance of rain. The pillars and
// their icons are the world's. A day is not a control (R17).
import { copy } from '../copy';
import type { ScreenDefinition, ScreenPart, ScreenProps } from './contract';
import { limitUnder } from '../frame/ink';
import { DayColumn, dayColumnInks } from './shared/DayColumn';
import { TITLE_ROWS, titleBlock } from './shared/TitleBlock';
import { dayItem, listParts, shownOf } from './shared/list';
import { moved, placeMarks } from './shared/move';
import { stagedOn } from './shared/staged';
import { loadConfig } from '../../core/config';
import { narrowShare, screenRest } from '../../scenes/camera';

type Size = 'desktop' | 'ipad' | 'iphone';

/** The columns of type, reference px: first centre, step, top of the rows, width, and the tops of the four rows inside. Each day's type is centred on its own plate as the approved pictures draw it. */
const COLUMNS: Record<Size, { first: number; step: number; y: number; width: number; rows: readonly [number, number, number, number] }> = {
  desktop: { first: 234.8, step: 156.4, y: 668, width: 110, rows: [2, 19, 40.5, 58.5] },
  ipad: { first: 181, step: 138.7, y: 716, width: 100, rows: [2, 19, 40.5, 58.5] },
  iphone: { first: 42, step: 51.3, y: 699, width: 48, rows: [1.5, 16.5, 36, 52] },
};
/**
 * Short: a day's column, px of the frame at s 1: its width (the widest day's word and number at the iPhone sizes), the least room
 * between two, the height the four rows take, and the iPhone's rows. The room is under 0: two columns' boxes may lap by 4 px, so the
 * least step is 40. The type inside is centred and narrower than its box, so no two words meet (MEASURED in the page, Dec 12, 2026:
 * TODAY, the widest, 40.2 px, 6 px from "MON" beside it; two highs 14.8 px apart; two chances of "40%" 13.4 px). At 48 (room 4,
 * before) the row of a 560 px frame stood 48 px left of its pillars' middle and a 667 px frame's days stood off their pillars.
 */
export const SHORT_COLUMN = { width: 44, room: -4, height: 68, rows: COLUMNS.iphone.rows } as const;
const BLOCK: Record<Size, readonly [number, number]> = { desktop: [50, 124], ipad: [44, 118], iphone: [20, 120] };

function laid(props: ScreenProps): ScreenPart[] {
  const { frame, values } = props;
  const layout = frame.layout;
  if (layout === 'short' || layout === 'glance') {
    const out = titleBlock(props, { x: frame.margin, y: frame.top + frame.px(layout === 'short' ? 56 : 0), space: 'frame' }, TITLE_ROWS.iphone, copy.title.thisWeek, layout === 'short' ? 'week.summary' : null);
    if (layout === 'glance' || props.state.bare) return out;
    // Short: the four rows of each day under its own pillar where the stage draws it, at the iPhone sizes. Where the
    // pillars stand nearer than a column's width and its room, the row keeps their middle and their order and takes
    // the room its type needs, inside the frame.
    const staged = stagedOn(frame, 'week');
    const under = COLUMNS[staged.as];
    const col = SHORT_COLUMN;
    const width = col.width * frame.s;
    const step = Math.max(under.step * staged.scale, width + col.room * frame.s);
    const span = 6 * step + width;
    const middle = staged.x(under.first + 3 * under.step);
    const left = Math.max(frame.margin, Math.min(middle - span / 2, frame.W - frame.margin - span));
    const y = Math.min(staged.y(under.y), frame.H - frame.margin - col.height * frame.s);
    for (let d = 0; d < 7 && d < values.count('day'); d += 1) {
      const name = values.get(`day[${d}].name`);
      if (!name) continue;
      const day = { high: values.get(`day[${d}].high`), low: values.get(`day[${d}].low`), pop: values.get(`day[${d}].pop`), lit: d === 0, rows: col.rows };
      out.push({
        name: `day:${d}`,
        group: 'days',
        at: { x: left + d * step, y, width, height: col.height * frame.s, space: 'frame' },
        block: { limit: limitUnder(...dayColumnInks(day)) },
        content: <DayColumn frame={frame} name={name} {...day} marks={placeMarks(props, `day:${d}`)} width={col.width} form="stack" rows={col.rows} />,
      });
    }
    return out;
  }
  const out = titleBlock(props, { x: BLOCK[layout][0], y: BLOCK[layout][1] }, TITLE_ROWS[layout], copy.title.thisWeek, 'week.summary');
  if (props.state.bare) return out;
  const col = COLUMNS[layout];
  // A short phone (R03: a block stays with the edge it is nearest): on an iPhone frame lower than its scaled reference the days'
  // words keep their distance from the frame's foot, as the tab pill under them does, and the world lays its pillars by the same
  // rule (`footFraming`, src/scenes/camera.ts). On every other frame they stand about the middle, as the fitted picture does.
  const down = layout === 'iphone' && frame.H < frame.reference.height * frame.s ? 'bottom' : 'middle';
  // A narrow phone (the stage's line in this file, Dec 12, 2026; `narrowFraming`, src/scenes/camera.ts): on an iPhone frame narrower
  // than its reference the world lays the row of pillars smaller about the frame's middle column, so each day's words close up
  // toward that column by the same share and stand under their own pillar, inside the frame. Share 1 on every other frame.
  const narrow = layout === 'iphone' ? narrowShare(loadConfig(), { layout, width: frame.W, height: frame.H }, screenRest(loadConfig(), 'week', layout).box) : 1;
  const middle = frame.reference.width / 2;
  for (let d = 0; d < 7 && d < values.count('day'); d += 1) {
    const name = values.get(`day[${d}].name`);
    if (!name) continue;
    const day = { high: values.get(`day[${d}].high`), low: values.get(`day[${d}].low`), pop: values.get(`day[${d}].pop`), lit: d === 0, rows: col.rows };
    out.push({
      name: `day:${d}`,
      group: 'days',
      at: { x: middle + (col.first + d * col.step - middle) * narrow - col.width / 2, y: col.y, width: col.width, height: 74, from: ['centre', down] },
      block: { limit: limitUnder(...dayColumnInks(day)) },
      content: <DayColumn frame={frame} name={name} {...day} marks={placeMarks(props, `day:${d}`)} width={col.width} form="stack" rows={col.rows} />,
    });
  }
  return out;
}

/** The name of the part that reads the days aloud as a list. */
export const DAYS_LIST = 'own:said-days';

/** The page's parts, and "This week" as a list read aloud: the days it shows, at the place of the first (SCREENS 9). */
function parts(props: ScreenProps): ScreenPart[] {
  const out = laid(props);
  const days = shownOf(out, 'day');
  const first = out.find((part) => part.name === `day:${days[0]}`);
  return [...out, ...listParts(DAYS_LIST, copy.readAloud.week, days.map((d) => dayItem(props.values, d)), first?.at)];
}

const week: ScreenDefinition = {
  route: 'week',
  title: copy.screen.thisWeek,
  standIn: false,
  parts,
};

export default moved(week);
