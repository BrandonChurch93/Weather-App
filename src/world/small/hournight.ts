// LAB ONLY (the lead's ruling D1765, Dec 14, 2026, 7:54 AM MT): the hour's own night flag for a small icon, made here
// because none reaches this drawer (a staged hour carries `hour, of, hoursAhead, k, code`; a `WorldIcon` its id and code).
// The rule is the data's own (src/data/values.ts: `isDay(start + listOn, ...)`; DATA 4.2, D10): the sky at the instant the
// hour's label names. The bar starts at the whole hour nearest the frame's instant and names hour[1]; hour[k] is k - 1
// hours on; hour[0] is NOW, the instant itself. Pure: no clock of the machine is read.
import type { WorldFrame, WorldPlace } from '../../core/frame';
import { isDay } from '../../data/astro';
import { HAZE_NIGHT, HOUR_NIGHT } from './settings';

const HOUR_MS = 3600000;

/** The instant hour[k]'s label names, for a frame at `worldMs`. */
export function hourLabelMs(worldMs: number, k: number): number {
  return k <= 0 ? worldMs : Math.floor((worldMs + HOUR_MS / 2) / HOUR_MS) * HOUR_MS + (k - 1) * HOUR_MS;
}

/** The k of an hour icon's id on the list (`hour:<k>:icon`, also where a face names it with its own word before it: src/ui/frame/face.ts); null for any other id. */
export function hourOfId(id: string): number | null {
  const found = /(?:^|[^a-z])hour:(\d+):icon$/.exec(id);
  return found ? Number(found[1]) : null;
}

/** The code an hour is drawn by: Haze (`HAZE_NIGHT.of`) by the hour's own night is `HAZE_NIGHT.code`; every other code, and Haze by day or with no hour named, as given. */
export function hourCode(code: string, worldMs: number, place: WorldPlace, k: number | null): string {
  if (code !== HAZE_NIGHT.of || k === null) return code;
  return isDay(hourLabelMs(worldMs, k), place) ? code : HAZE_NIGHT.code;
}

/** What tells an hour's own sky: an instant and a place. */
export type HourSky = Pick<WorldFrame, 'worldMs' | 'place'>;
/**
 * The instant and the place an hour's icon takes its night by (D1784, 2: in a move each face's icon takes its own address's). At rest and in a move whose sky does not cross over: the
 * frame's own. In a cross-over (`WorldFrame.skyEnds`): the end the icon's face stands on, whole. `side`: `from` and `to` name the end (a ring's hour leaving is `unform`, arriving `form`);
 * `own` is the face the interface stands on and `other` the one beside it (ids that start `other:`, src/ui/frame/cross.ts): the interface stands on the address left until the move's half
 * and on the one arrived at from there (D120), and the half is read off the leaving sky's part of the mix (`HOUR_NIGHT.half`), the one number of the move the frame carries.
 */
export function hourSky(frame: Pick<WorldFrame, 'worldMs' | 'place' | 'skyEnds'>, side: 'own' | 'other' | 'from' | 'to'): HourSky {
  const ends = frame.skyEnds;
  if (!ends) return frame;
  if (side === 'from' || side === 'to') return ends[side];
  return (side === 'own') === ends.share > HOUR_NIGHT.half ? ends.from : ends.to;
}
/** The side an icon's id names: `other` where the id starts with the cross's word, `own` for every other. */
export const sideOfId = (id: string): 'own' | 'other' => (id.startsWith(HOUR_NIGHT.other) ? 'other' : 'own');
/** The code a list's hour icon is drawn by in a frame: `hourCode` at the sky of the icon's own face. */
export function boxHourCode(frame: Pick<WorldFrame, 'worldMs' | 'place' | 'skyEnds'>, code: string, id: string): string {
  if (code !== HAZE_NIGHT.of) return code;
  const sky = hourSky(frame, sideOfId(id));
  return hourCode(code, sky.worldMs, sky.place, hourOfId(id));
}
/** The code a ring's hour is drawn by in a frame: `hourCode` at the sky of the end the hour belongs to (`way`: its arrival's, where it has one). */
export function ringHourCode(frame: Pick<WorldFrame, 'worldMs' | 'place' | 'skyEnds'>, code: string, k: number | null, way: string | undefined): string {
  if (code !== HAZE_NIGHT.of) return code;
  const sky = hourSky(frame, way === 'unform' ? 'from' : way === 'form' ? 'to' : 'own');
  return hourCode(code, sky.worldMs, sky.place, k);
}
