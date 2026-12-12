// The devices' mirror picture in the desk's top: each device, its foot and the monitor's stand are seen again,
// upside down and faint, below the line on which they stand (`references/approved/film/Weather App - Desk Scene -
// 2816x1584.png`: a dark polished top). A first form: the box's own picture turned over by the browser
// (`-webkit-box-reflect`), strongest at the line and gone `DESK_ROOM.mirror.reach` film px below it.
import { DESK_ROOM } from './settings';
import type { Rect } from './shots/common';

const px = (n: number) => `${Math.round(n * 1000) / 1000}px`;

/**
 * The style that shows `rect` again in the desk. `line`: the page y on which the thing stands (its foot's lower
 * edge). `scale`: page px to one film px of the desk at rest. Empty when the box ends too far above the line for any
 * of its picture to be seen.
 */
export function mirrorCss(rect: Rect, line: number, scale: number): string {
  const { strength, reach } = DESK_ROOM.mirror;
  const gap = Math.max(0, line - (rect.y + rect.height));
  const far = reach * scale;
  if (strength <= 0 || far <= 0 || gap >= far) return '';
  // A point of the box `d` above the line is seen `d` below it, at `strength * (1 - d / far)^2` (two straight runs).
  const at = (d: number) => strength * Math.max(0, 1 - d / far) ** 2;
  const from = rect.height + gap - far; // the box's y, from its top, where the picture is gone
  const mid = rect.height + gap - far / 2;
  const stop = (y: number, d: number) => `rgba(0,0,0,${at(d).toFixed(4)}) ${px(y)}`;
  return `-webkit-box-reflect:below ${px(2 * gap)} linear-gradient(to bottom,rgba(0,0,0,0) ${px(from)},${stop(mid, far / 2)},${stop(rect.height, gap)});`;
}
