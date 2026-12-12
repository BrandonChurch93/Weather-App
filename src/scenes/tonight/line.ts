// TONIGHT'S TUBE ON THE NIGHT'S TEMPERATURE LINE (kit/spec/MOTION.md 7.3, Numbers and data). A first form, Dec 12, 2026, by the
// small things' builder; the rule and its numbers are told in ./settings.ts (`TUBE_TEMPS`). Pure: the stage (./index.ts) lays the
// tube by it and the page (src/ui/screens/tonight.tsx) stands each hour's label by it, from the same values, so they agree.

import type { Layout } from '../../core/config';
import { HOUR_POINTS, HOURS_AHEAD, TITLE_HOURS, TUBE_ROWS, TUBE_TEMPS } from './settings';

/** The value each labelled point's temperature is read from, as the page writes it: NOW's own, then the hours shown. */
export const tubeTempNames = (layout: Layout): ('now.temp' | `hour[${number}].temp`)[] => HOURS_AHEAD[layout].map((ahead, index) => (index === 0 ? 'now.temp' : (`hour[${ahead + 1}].temp` as const)));

/** The tube's line for a night: its rows as `TUBE_ROWS` gives them, and `lift`, how far over the pictures' row each hour's tube stands, reference px (its label rides by as much). */
export interface TubeLine { left: number; right: number; under: number[]; lift: number[] }

/**
 * The tube's rows under the labelled hours from their temperatures, degrees Fahrenheit. With a temperature missing, or on a night that
 * writes the pictures' own degrees, the pictures' measured line. Else the coolest hour at the pictures' lowest row and a straight
 * rise a degree: no hour warmer than another stands lower, and equal hours stand level.
 */
export function tubeLine(layout: Layout, temps: readonly (number | null | undefined)[]): TubeLine {
  const picture = TUBE_ROWS[layout], rows = picture.under, shown = TUBE_TEMPS[layout];
  const asPictured: TubeLine = { left: picture.left, right: picture.right, under: [...rows], lift: rows.map(() => 0) };
  const known = temps.slice(0, rows.length).filter((temp): temp is number => typeof temp === 'number' && Number.isFinite(temp));
  if (known.length < rows.length || known.every((temp, index) => Math.round(temp) === shown[index])) return asPictured;
  const low = Math.max(...rows), top = Math.min(...rows), coolest = Math.min(...known);
  const tops = HOUR_POINTS[layout].map((point) => point[1]), highest = Math.min(...tops);
  // The highest row an hour's tube may stand at: its label, riding with it, stops at the pictures' highest label top (the first hours: at their own).
  const ceiling = rows.map((row, index) => Math.max(top, row - (index < TITLE_HOURS[layout] ? 0 : tops[index] - highest)));
  let perDegree = (low - top) / (Math.max(...shown) - Math.min(...shown));
  known.forEach((temp, index) => { if (temp > coolest) perDegree = Math.min(perDegree, (low - ceiling[index]) / (temp - coolest)); });
  const under = known.map((temp) => low - (temp - coolest) * perDegree);
  return { left: under[0] + picture.left - rows[0], right: under[under.length - 1] + picture.right - rows[rows.length - 1], under, lift: under.map((row, index) => rows[index] - row) };
}
