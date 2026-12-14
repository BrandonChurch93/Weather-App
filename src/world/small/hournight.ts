// LAB ONLY (the lead's ruling D1765, Dec 14, 2026, 7:54 AM MT): the hour's own night flag for a small icon, made here
// because none reaches this drawer (a staged hour carries `hour, of, hoursAhead, k, code`; a `WorldIcon` its id and code).
// The rule is the data's own (src/data/values.ts: `isDay(start + listOn, ...)`; DATA 4.2, D10): the sky at the instant the
// hour's label names. The bar starts at the whole hour nearest the frame's instant and names hour[1]; hour[k] is k - 1
// hours on; hour[0] is NOW, the instant itself. Pure: no clock of the machine is read.
import type { WorldPlace } from '../../core/frame';
import { isDay } from '../../data/astro';
import { HAZE_NIGHT } from './settings';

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
