// The film's own bodies as named stand-ins (the lead's order on round R4's second report, Dec 5, 2026, 4:05 PM MT):
// a walker box, a hand box and a thumb point, so the story street, person, phone is on the screen of the blockout.
// They carry no words. The final bodies are the plan's (generated video on the street, a layered photograph of the
// hand, a 3D phone); none of that is here. Pure: rects in, rects out.

import { BODIES, FILM_GATE_HEIGHT_MM, FILM_PAGE } from '../settings';
import { lerp, type FilmLayer, type Rect } from './common';

type Bodies = NonNullable<FilmLayer['bodies']>;

/** Where a touch lands on the phone's pane: on the icon for the press, on the lower pane for the ring. */
export function touchPlace(pane: Rect, icon: Rect | null, touchShare: number): { x: number; y: number } {
  if (icon) return { x: icon.x + icon.width / 2, y: icon.y + icon.height / 2 };
  return { x: pane.x + pane.width * (0.5 + 0.22 * touchShare), y: pane.y + pane.height * 0.72 };
}

/**
 * The hand that holds the phone, behind it: a palm box that shows at both sides and under the phone, and a forearm box
 * down to the frame's bottom edge. The thumb is a point at rest on the pane's lower right; `reach` (0 to 1) carries it to `to`.
 */
export function handFor(body: Rect, pane: Rect, to: { x: number; y: number } | null = null, reach = 0, opacity = 1, on: 'ring' | 'now' | null = null): Bodies {
  const { palm, arm, thumb } = BODIES.hand;
  const palmRect: Rect = { x: body.x - palm.side * body.width, y: body.y + palm.from * body.height, width: body.width * (1 + 2 * palm.side), height: body.height * (1 + palm.under - palm.from) };
  const armTop = palmRect.y + palmRect.height - 4;
  const armRect: Rect = { x: body.x + arm.left * body.width, y: armTop, width: arm.width * body.width, height: Math.max(0, FILM_PAGE.height + 40 - armTop) };
  const rest = { x: pane.x + pane.width * thumb.rest.x, y: pane.y + pane.height * thumb.rest.y };
  const at = to ? { x: lerp(rest.x, to.x, reach), y: lerp(rest.y, to.y, reach) } : rest;
  return { walker: [], hand: armRect.height > 0 ? [armRect, palmRect] : [palmRect], thumb: { ...at, radius: pane.width * thumb.radius, rest, reach: to ? reach : 0, on: to ? on : null }, opacity };
}

/**
 * The walker from behind as two boxes, shoulders and head, seen through `lensMm` from `distanceM`, standing `offsetM`
 * to the right of the point the street runs to; `bob` is the walk's movement in film px.
 */
export function walkerBoxes(lensMm: number, distanceM: number, offsetM: number, bob = 0): Rect[] {
  const { shouldersM, heightM, headM, eyeM, vanish } = BODIES.walker;
  const pxPerM = (FILM_PAGE.height * lensMm) / (FILM_GATE_HEIGHT_MM * distanceM);
  const cx = vanish.x * FILM_PAGE.width + offsetM * pxPerM;
  const shouldersY = vanish.y * FILM_PAGE.height + (eyeM - (heightM - headM.height - headM.neck)) * pxPerM + bob;
  const body: Rect = { x: cx - (shouldersM / 2) * pxPerM, y: shouldersY, width: shouldersM * pxPerM, height: (heightM - headM.height - headM.neck) * pxPerM };
  const head: Rect = { x: cx - (headM.width / 2) * pxPerM, y: shouldersY - (headM.height + headM.neck) * pxPerM, width: headM.width * pxPerM, height: headM.height * pxPerM };
  return [body, head];
}
