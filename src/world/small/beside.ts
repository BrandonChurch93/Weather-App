// The NOW mark's place by an hour's seat (settings: RING_MARK.beside; fault row 578; the lead's D1149 and D1168 of Dec 13, 2026).
// One rule seats the ball (./index.ts, the ring's draw) and the word NOW (src/ui/screens/now/ring.tsx, `nowSeat`), so this file is
// pure and draws nothing: it reads the settings alone, and any one unit serves (metres of the world, px of the frame; y up or down).
import { RING_MARK } from './settings';

/** The path's numbers (settings: RING_MARK.beside): `reach` and `clear` in shares of the hour's span, `power` the path's squareness. */
export type Beside = { readonly reach: number; readonly clear: number; readonly power: number };

/**
 * The path's numbers for the icon on the nearest seat (settings: RING_MARK.extent; the lead's D1168 (b)): an icon whose extent is
 * entered is passed on a round path that clears it by `gap`; any other keeps the settings' reach.
 */
export function besideOf(code?: string | null): Beside {
  const B = RING_MARK.beside, extent = code == null ? undefined : RING_MARK.extent[code];
  if (extent === undefined) return B;
  const reach = Math.max(B.reach, extent + B.gap);
  return { reach, clear: Math.max(B.clear, reach), power: B.round };
}

/**
 * How far toward the ring's middle the mark stands off the tube's line when its place on the tube is `d` from the middle of the
 * nearest hour's seat. `span` is the hour's box, `r` the ball's radius, all in one unit. Outside the reach: 0. At the hour:
 * `span * clear + r`.
 */
export function markInward(d: number, span: number, r: number, B: Beside = RING_MARK.beside): number {
  const a = span * B.reach + r;
  return d >= a ? 0 : (span * B.clear + r) * (1 - (d / a) ** B.power) ** (1 / B.power);
}

/**
 * The same by the clock: `face` is where the mark is on the face in hours (0 to 12, 10.25 at a quarter past ten), `radius` the
 * radius of the ring's centre line. The hours' seats are the twelve whole hours, and the mark's place on the tube is a chord from
 * the nearest one.
 */
export function markInwardAt(face: number, radius: number, span: number, r: number, B: Beside = RING_MARK.beside): number {
  return markInward(2 * radius * Math.sin((Math.PI / 12) * Math.abs(face - Math.round(face))), span, r, B);
}

/**
 * The mark's place: within `reach` of the seat's middle it leaves the tube's line toward the ring's `middle`, at its own clock
 * angle, and at the hour stands `clear` from the seat's middle, so it is never before the hour's icon nor behind it. Outside the
 * reach it is the place given, the same array. `p` is its place on the tube and `seat` the nearest hour's; a third number rides along.
 */
export function markBeside<P extends readonly [number, number, ...number[]]>(p: P, seat: readonly [number, number, ...number[]], middle: readonly [number, number], span: number, r: number, B: Beside = RING_MARK.beside): P {
  const e = markInward(Math.hypot(seat[0] - p[0], seat[1] - p[1]), span, r, B);
  if (!(e > 0)) return p;
  const mx = p[0] - middle[0], my = p[1] - middle[1], R = Math.hypot(mx, my) || 1;
  return [p[0] - (mx / R) * e, p[1] - (my / R) * e, ...p.slice(2)] as unknown as P;
}
