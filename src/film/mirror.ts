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
export function mirrorCss(rect: Rect, line: number, scale: number, end?: number): string {
  const { strength, reach } = DESK_ROOM.mirror;
  const gap = Math.max(0, line - (rect.y + rect.height));
  const far = reach * scale;
  // `end`: the page y where the desk's top ends toward the camera; the picture is cut there (a top has no picture past its edge).
  const cut = end === undefined ? far : Math.min(far, end - line);
  if (strength <= 0 || far <= 0 || gap >= cut) return '';
  // A point of the box `d` above the line is seen `d` below it, at `strength * (1 - d / far)^2` (two straight runs).
  const at = (d: number) => strength * Math.max(0, 1 - d / far) ** 2;
  const y = (d: number) => rect.height + gap - d; // the box's y, from its top, of the point seen `d` below the line
  const stop = (d: number) => `rgba(0,0,0,${at(d).toFixed(4)}) ${px(y(d))}`;
  const stops = cut < far ? [`rgba(0,0,0,0) ${px(y(cut))}`, stop(cut)] : [`rgba(0,0,0,0) ${px(y(far))}`];
  if (far / 2 < cut) stops.push(stop(far / 2));
  stops.push(stop(gap));
  return `-webkit-box-reflect:below ${px(2 * gap)} linear-gradient(to bottom,${stops.join(',')});`;
}

/**
 * The desk's front: the box that ends the desk's top toward the camera, `DESK_ROOM.front.depth` film px from its far
 * edge, dark below (the key: the top is 96 px deep at the key's scale, lit to its front edge, and under that edge the
 * picture is 4,4,4). It comes in over `soft` film px. `surface`: the desk's top on the page; `scale`: page px to one
 * film px of the desk at rest. Null when the edge lies below the surface's own end.
 */
export function deskFront(surface: Rect, scale: number): { rect: Rect; css: string } | null {
  const { depth, colour, soft } = DESK_ROOM.front;
  const top = surface.y + (depth - soft) * scale;
  const height = surface.y + surface.height - top;
  if (depth <= 0 || height <= 0) return null;
  return { rect: { x: surface.x, y: top, width: surface.width, height }, css: `background:linear-gradient(to bottom,rgba(${colour},0) 0px,rgba(${colour},1) ${px(soft * scale)});` };
}

/**
 * The box that softens the mirror pictures: the desk's top from just below the lowest foot to the end of the reach,
 * blurring what lies under it by `DESK_ROOM.mirror.soft` film px (the key's top is polished, and shows a smear of
 * each screen's light, never its letters). It comes in over a few px so no line shows where it begins. Null when
 * nothing is to be softened.
 */
export function mirrorSoft(surface: Rect, feet: readonly Rect[], scale: number, end?: number): { rect: Rect; css: string } | null {
  const { strength, reach, soft } = DESK_ROOM.mirror;
  if (strength <= 0 || soft <= 0 || feet.length === 0) return null;
  const line = Math.max(...feet.map((foot) => foot.y + foot.height));
  const top = line + scale;
  // To the end of the reach, or to the desk's front edge (`end`).
  // Past the edge by the edge's own softness and no more (Dec 12, 2026: by twice the blur, the dark under the edge
  // was drawn up into the top's last px once the blur was 12).
  const height = Math.min((reach + 2 * soft) * scale, end === undefined ? Infinity : end - top + DESK_ROOM.front.soft * scale);
  if (height <= 0) return null;
  const rect = { x: surface.x, y: top, width: surface.width, height };
  const blur = `blur(${px(soft * scale)})`;
  const comes = `linear-gradient(to bottom,rgba(0,0,0,0) 0px,rgba(0,0,0,1) ${px(2 * soft * scale)})`;
  return { rect, css: `-webkit-backdrop-filter:${blur};backdrop-filter:${blur};-webkit-mask-image:${comes};mask-image:${comes};` };
}
