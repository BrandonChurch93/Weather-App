// Screen 3, This week (kit/spec/SCREENS.md 4): the title block and four rows
// of type under each pillar: day, high, low, chance of rain. The pillars and
// their icons are the world's. A day is not a control (R17).
import { copy } from '../copy';
import type { ScreenDefinition, ScreenPart, ScreenProps } from './contract';
import { limitUnder } from '../frame/ink';
import { DayColumn, dayColumnInks } from './shared/DayColumn';
import { TITLE_ROWS, titleBlock } from './shared/TitleBlock';
import { moved } from './shared/move';
import { stagedFrame } from './shared/staged';

type Size = 'desktop' | 'ipad' | 'iphone';

/** The columns of type, reference px: first centre, step, top of the rows, width, and the tops of the four rows inside. Each day's type is centred on its own plate as the approved pictures draw it. */
const COLUMNS: Record<Size, { first: number; step: number; y: number; width: number; rows: readonly [number, number, number, number] }> = {
  desktop: { first: 234.8, step: 156.4, y: 668, width: 110, rows: [2, 19, 40.5, 58.5] },
  ipad: { first: 181, step: 138.7, y: 716, width: 100, rows: [2, 19, 40.5, 58.5] },
  iphone: { first: 42, step: 51.3, y: 699, width: 48, rows: [1.5, 16.5, 36, 52] },
};
/** Short: a day's column, px of the frame at s 1: the iPhone's width and rows, and the height the four rows take. */
export const SHORT_COLUMN = { width: COLUMNS.iphone.width, height: 68, rows: COLUMNS.iphone.rows } as const;
const BLOCK: Record<Size, readonly [number, number]> = { desktop: [50, 124], ipad: [44, 118], iphone: [20, 120] };

function parts(props: ScreenProps): ScreenPart[] {
  const { frame, values } = props;
  const layout = frame.layout;
  if (layout === 'short' || layout === 'glance') {
    const out = titleBlock(props, { x: frame.margin, y: frame.top + frame.px(layout === 'short' ? 56 : 0), space: 'frame' }, TITLE_ROWS.iphone, copy.title.thisWeek, layout === 'short' ? 'week.summary' : null);
    if (layout === 'glance' || props.state.bare) return out;
    // Short: the four rows of each day along the foot, each under its own pillar where the stage draws it, at the iPhone sizes.
    const { as, laid } = stagedFrame(frame);
    const under = COLUMNS[as];
    const col = SHORT_COLUMN;
    const y = Math.min(laid.y(under.y, 'middle'), frame.H - frame.margin - col.height * frame.s);
    for (let d = 0; d < 7 && d < values.count('day'); d += 1) {
      const name = values.get(`day[${d}].name`);
      if (!name) continue;
      const day = { high: values.get(`day[${d}].high`), low: values.get(`day[${d}].low`), pop: values.get(`day[${d}].pop`), lit: d === 0, rows: col.rows };
      out.push({
        name: `day:${d}`,
        group: 'days',
        at: { x: laid.x(under.first + d * under.step, 'centre') - (col.width * frame.s) / 2, y, width: col.width * frame.s, height: col.height * frame.s, space: 'frame' },
        block: { limit: limitUnder(...dayColumnInks(day)) },
        content: <DayColumn frame={frame} name={name} {...day} width={col.width} form="stack" rows={col.rows} />,
      });
    }
    return out;
  }
  const out = titleBlock(props, { x: BLOCK[layout][0], y: BLOCK[layout][1] }, TITLE_ROWS[layout], copy.title.thisWeek, 'week.summary');
  if (props.state.bare) return out;
  const col = COLUMNS[layout];
  for (let d = 0; d < 7 && d < values.count('day'); d += 1) {
    const name = values.get(`day[${d}].name`);
    if (!name) continue;
    const day = { high: values.get(`day[${d}].high`), low: values.get(`day[${d}].low`), pop: values.get(`day[${d}].pop`), lit: d === 0, rows: col.rows };
    out.push({
      name: `day:${d}`,
      group: 'days',
      at: { x: col.first + d * col.step - col.width / 2, y: col.y, width: col.width, height: 74, from: ['centre', 'middle'] },
      block: { limit: limitUnder(...dayColumnInks(day)) },
      content: <DayColumn frame={frame} name={name} {...day} width={col.width} form="stack" rows={col.rows} />,
    });
  }
  return out;
}

const week: ScreenDefinition = {
  route: 'week',
  title: copy.screen.thisWeek,
  standIn: false,
  parts,
};

export default moved(week);
