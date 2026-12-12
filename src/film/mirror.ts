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

/**
 * The box that softens the mirror pictures: the desk's top from just below the lowest foot to the end of the reach,
 * blurring what lies under it by `DESK_ROOM.mirror.soft` film px (the key's top is polished, and shows a smear of
 * each screen's light, never its letters). It comes in over a few px so no line shows where it begins. Null when
 * nothing is to be softened.
 */
export function mirrorSoft(surface: Rect, feet: readonly Rect[], scale: number): { rect: Rect; css: string } | null {
  const { strength, reach, soft } = DESK_ROOM.mirror;
  if (strength <= 0 || soft <= 0 || feet.length === 0) return null;
  const line = Math.max(...feet.map((foot) => foot.y + foot.height));
  const top = line + scale;
  const rect = { x: surface.x, y: top, width: surface.width, height: (reach + 2 * soft) * scale };
  const blur = `blur(${px(soft * scale)})`;
  const comes = `linear-gradient(to bottom,rgba(0,0,0,0) 0px,rgba(0,0,0,1) ${px(2 * soft * scale)})`;
  return { rect, css: `-webkit-backdrop-filter:${blur};backdrop-filter:${blur};-webkit-mask-image:${comes};mask-image:${comes};` };
}
