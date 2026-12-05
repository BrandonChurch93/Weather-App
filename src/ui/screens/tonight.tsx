// Screen 2, Tonight (kit/spec/SCREENS.md 4): the title block and the labelled
// points above the ribbon. The ribbon and the hour sculptures are the world's.
// The points are not controls.
import { copy } from '../copy';
import type { ScreenDefinition, ScreenPart, ScreenProps } from './contract';
import { Point } from './shared/Point';
import { TITLE_ROWS, titleBlock } from './shared/TitleBlock';
import { hourOfDay } from './shared/words';

type Size = 'desktop' | 'ipad' | 'iphone';

/** Which hours are labelled: NOW, then every second hour on Desktop and iPad, every third on iPhone. */
const HOURS: Record<Size, readonly number[]> = {
  desktop: [0, 2, 4, 6, 8, 10, 12, 14, 16],
  ipad: [0, 2, 4, 6, 8, 10, 12, 14, 16],
  iphone: [0, 5, 8, 11, 14],
};

/** Where each point's type stands, reference px: centre x and the label's top, as the approved pictures set them above the ribbon. */
const POINTS: Record<Size, readonly (readonly [number, number])[]> = {
  desktop: [[116, 311], [287, 335], [457, 375], [608, 375], [747, 375], [890, 375], [1036, 359], [1173, 304], [1313, 251]],
  ipad: [[99, 316], [244, 338], [388, 374], [504, 362], [629, 362], [756, 362], [875, 357], [993, 310], [1112, 264]],
  iphone: [[55, 411.5], [128, 443.5], [206, 452.5], [276, 432.5], [343, 372.5]],
};
const BLOCK: Record<Size, readonly [number, number]> = { desktop: [50, 124], ipad: [44, 118], iphone: [20, 120] };
const WIDTH: Record<Size, number> = { desktop: 72, ipad: 72, iphone: 56 };

/** R15: "Tonight" when the nearest whole hour is from 4 PM to 3 AM, "Today" from 4 AM to 3 PM. */
function titleWord(props: ScreenProps): string {
  const first = props.values.get('hour[1].label');
  const hour = first ? hourOfDay(first.text) : null;
  return hour !== null && hour >= 4 && hour <= 15 ? copy.title.today : copy.title.tonight;
}

function parts(props: ScreenProps): ScreenPart[] {
  const { frame, values } = props;
  const layout = frame.layout;
  if (layout === 'short' || layout === 'glance') {
    return titleBlock(props, { x: frame.margin, y: frame.top + frame.px(layout === 'short' ? 56 : 0), space: 'frame' }, TITLE_ROWS.iphone, titleWord(props), layout === 'short' ? 'tonight.summary' : null);
  }
  const out = titleBlock(props, { x: BLOCK[layout][0], y: BLOCK[layout][1] }, TITLE_ROWS[layout], titleWord(props), 'tonight.summary');
  if (props.state.bare) return out;
  HOURS[layout].forEach((k, i) => {
    if (k >= values.count('hour')) return;
    const label = values.get(`hour[${k}].label`);
    const temp = k === 0 ? values.get('now.temp') : values.get(`hour[${k}].temp`);
    const at = POINTS[layout][i];
    if (!label || !temp || !at) return;
    out.push({
      name: `hour:${k}`,
      group: 'hours',
      at: { x: at[0], y: at[1], width: WIDTH[layout], hang: ['centre', 'top'] },
      content: <Point frame={frame} label={label.text} value={temp.text} lit={k === 0} />,
    });
  });
  return out;
}

const tonight: ScreenDefinition = {
  route: 'tonight',
  title: copy.screen.tonight,
  standIn: false,
  parts,
};

export default tonight;
