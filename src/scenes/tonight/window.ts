// TONIGHT'S HOURS STAND WHOLE IN THE WINDOW (LAB, Dec 14, 2026; the lead's order of 11:59 AM MT on the screens seat's find).
// The iPhone layout's scale is held at 1.00 and over (kit/spec/SCREENS.md R03, line 48), so on a window narrower than the pictures'
// (the layout goes down to 320 px) the fitted picture is cut by both side edges: the tube is made to be cut there (MOTION 12.6), an
// hour's sculpture is not. MEASURED on main f21aa1e8a at 320 x 640: the last hour's sun cut by the right edge, the first hour's cloud
// by the left. The outer sculptures move in along the tube by the least that keeps them whole and the hours between close up with
// them in one pitch (./index.ts; D1821 (2)); the tube and every frame as wide as the pictures stay as they were, to the bit. Pure: the stage (./index.ts) reads it.

import type { AppConfig } from '../../core/config';
import type { WorldFormat } from '../../core/frame';
import { cameraConfig, fitFraming, metresPerPx, screenRest, shortFraming } from '../camera';
import { HOUR_POINTS, HOURS } from './settings';

/**
 * `seenShare`: the share of an hour sculpture's box its drawn body takes across at the most. MEASURED on main f21aa1e8a, iPhone
 * 393 x 852 at 3 to 1: the sun with its rays 51 px of a box 70.8 px wide (the cloud 45.7 px, the stars under that).
 * `edgePx`: the least room a sculpture keeps from the window's side, px of the frame; the same room the page keeps for an hour's
 * words (src/ui/screens/tonight.tsx on the screens seat's lab, 4 px), so the words and the sculpture of an outer hour end together.
 */
export const HOUR_IN_WINDOW = { seenShare: 0.72, edgePx: 4 } as const;

/**
 * How far an hour's sculpture moves in from its column so its drawn body stands whole in the window with the edge's room, px of
 * the frame; 0 where it has its room. `at`: its centre's column in the frame; `wide`: its box's width in the frame; `frameWide`:
 * the window's width. A window narrower than one sculpture and its room keeps the sculpture on its middle.
 */
export function hourIn(at: number, wide: number, frameWide: number): number {
  const half = (wide * HOUR_IN_WINDOW.seenShare) / 2 + HOUR_IN_WINDOW.edgePx;
  if (2 * half > frameWide) return frameWide / 2 - at;
  return Math.max(half - at, 0) + Math.min(frameWide - half - at, 0);
}

/**
 * THE HOURS' PITCH AS THE ROW CLOSES UP (LAB, Dec 14, 2026; the lead's D1830 (4): the gaps between the hours at 320 wide read
 * 66, 71, 63 and 61 px, the pictures' own rhythm carried into a row it was not drawn for). `evenByPx`: the outer two hours'
 * moves in, summed, px of the frame, at which the row stands on one even pitch; under it the row is that share of the way
 * from the pictures' rhythm to the even pitch, so a window a px narrower moves no hour by a step.
 */
export const HOURS_PITCH = { evenByPx: 16 } as const;

/**
 * How far each hour moves in from its label's column, px of the frame: the outer two by the least that keeps their sculptures
 * whole in the window (`hourIn`), the hours between closing up with them, toward one even pitch as the row closes (`HOURS_PITCH`).
 * Every move is 0, to the bit, where the outer two have their room. `columns`: the hours' label columns in the frame, west to
 * east; `wide`: a sculpture's box in the frame; `frameWide`: the window's width. The page's words read the same moves
 * (src/ui/screens/tonight.tsx), so an hour's words stand over its own sculpture.
 */
export function hoursIn(columns: readonly number[], wide: number, frameWide: number): number[] {
  const count = columns.length;
  if (count === 0) return [];
  const first = columns[0]!, last = columns[count - 1]!;
  const firstIn = hourIn(first, wide, frameWide), lastIn = hourIn(last, wide, frameWide);
  if ((firstIn === 0 && lastIn === 0) || last === first) return columns.map((_, index) => (index === 0 ? firstIn : index === count - 1 ? lastIn : 0));
  const even = Math.min(1, (Math.abs(firstIn) + Math.abs(lastIn)) / HOURS_PITCH.evenByPx);
  const from = first + firstIn, to = last + lastIn;
  return columns.map((column, index) => {
    if (index === 0) return firstIn;
    if (index === count - 1) return lastIn;
    const rhythm = column + firstIn + ((lastIn - firstIn) * (column - first)) / (last - first);
    const pitched = from + ((to - from) * index) / (count - 1);
    return rhythm + (pitched - rhythm) * even - column;
  });
}

/**
 * The hours' moves in on a window, px of the frame, west to east (`hoursIn` fed the labels' columns under the framing the
 * camera is laid by): one reading for the stage (./index.ts) and for the page's words (src/ui/screens/tonight.tsx).
 */
export function tonightHoursIn(config: AppConfig, format: Pick<WorldFormat, 'layout' | 'width' | 'height' | 'short'>): number[] {
  const layout = format.layout, rest = screenRest(config, 'tonight', layout);
  const framing = shortFraming(config, format, rest.box) ?? fitFraming(config, format);
  const wide = (cameraConfig(config).heroes.hourSculpture.widthM / metresPerPx(config, layout, rest.distanceM)) * framing.scale;
  return hoursIn(HOUR_POINTS[layout].slice(0, HOURS[layout]).map(([column]) => column * framing.scale + framing.shiftX), wide, format.width);
}
