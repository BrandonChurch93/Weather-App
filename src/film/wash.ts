// The light on the wall behind the desk's devices (`references/approved/film/Weather App - Desk Scene -
// 2816x1584.png`): a strip of cool light low on the wall, as wide as the group, strongest on the line where the desk
// begins and falling away up the wall. It is carried by the camera with the desk.
import { DESK_ROOM } from './settings';
import type { Rect } from './shots/common';

const px = (n: number) => `${Math.round(n * 1000) / 1000}px`;

/**
 * The wash's box and style. `surface`: the desk's top as the camera carries it; `scale`: page px to one film px of
 * the desk at rest; `glow`: the glow's strength for the frame (1 at its middle).
 */
export function wallWash(surface: Rect, scale: number, glow: number): { rect: Rect; css: string } {
  const { colour, strength, rise, across } = DESK_ROOM.wash;
  const heart = surface.x + (DESK_ROOM.glow.core.centre.x - DESK_ROOM.surface.x) * scale;
  const high = rise[rise.length - 1][0] * scale;
  const wide = across[across.length - 1][0] * scale;
  const rect = { x: heart - wide, y: surface.y - high, width: 2 * wide, height: high };
  const lit = (share: number) => Math.min(1, strength * glow * share).toFixed(4);
  // Up the wall from the desk's far edge.
  const up = rise.map(([above, share]) => `rgba(${colour},${lit(share)}) ${px(above * scale)}`).join(',');
  // To each side of the heart: whole between the first stops, gone at the last.
  const left = [...across].reverse().map(([from, share]) => `rgba(0,0,0,${share.toFixed(4)}) ${px(wide - from * scale)}`);
  const right = across.map(([from, share]) => `rgba(0,0,0,${share.toFixed(4)}) ${px(wide + from * scale)}`);
  const sides = `linear-gradient(to right,${[...left, ...right].join(',')})`;
  return { rect, css: `background:linear-gradient(to top,${up});-webkit-mask-image:${sides};mask-image:${sides};` };
}

/** A point of the room at rest, carried by the camera with the desk. */
export function carriedPoint(point: { x: number; y: number }, surface: Rect, scale: number): { x: number; y: number } {
  return { x: surface.x + (point.x - DESK_ROOM.surface.x) * scale, y: surface.y + (point.y - DESK_ROOM.surface.y) * scale };
}
