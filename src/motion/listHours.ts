// The hours of the hours list as seats of a move (kit/spec/MOTION.md, 9.4, Now to Tonight: "The hour sculptures (from the ring
// on iPad and iPhone; from the hours list on desktop, growing from list size to medium) travel to their places above the
// ribbon"). On the Desktop the list's icons are icon boxes of the interface's face (`WorldIcon`, CSS px of the frame) and the
// stage holds no object for them, so the stager (stageMove.ts) cannot know where they stand. Here each one is given a seat:
// an object of the stage that is seen where the icon is and at its size through Now's camera at rest, and is never drawn.
// The stager pairs a seat with the hour of Tonight that shows the same hour of the values (travellers.ts, `MATCHED`) and the
// traveller goes from the seat to its place under Tonight's name; the runtime (src/capture/drawn.ts) leaves the icons that
// travel out of the face while the move runs, and takes every seat out of the frame it hands the world.
//
// Pure: the runtime hands in Now's face at rest, Now's camera at rest and Tonight's staging.

import type { WorldIcon, WorldObject } from '../core/frame';
import { pointOfFrame, pointOnFrame, type PointerCamera } from './touch';
import { CARRIED, numberIn } from './travellers';

/** The start of a seat's id; its number is the k of `hour[k]`. */
export const LIST_SEAT_START = 'now.list.hour.';
/** The two screens of the move the list's hours travel in: the list's, and the one they go to. */
export const LIST_HOURS_HOME = 'now';
export const LIST_HOURS_TO = 'tonight';
/** The value that marks a seat that is a place alone: `true` on it. Nothing with it is ever handed to the world. */
export const SEAT_ONLY = 'seatOnly';
/** The value both ends say the hour they show by (src/scenes/now/stage.ts; src/scenes/tonight/index.ts). */
export const HOUR_SHOWN = 'k';
/** An hour's icon in the list, by the interface's own id (src/ui/screens/icons.ts): `hour:<k>:icon`. */
const LIST_ICON = /^hour:(\d+):icon$/;
/** The k of an hour's icon of the list; null for any other icon. */
export function listIconHour(id: string): number | null {
  const found = LIST_ICON.exec(id);
  return found ? Number(found[1]) : null;
}

/**
 * The seats of the list's hours: one for each icon of `icons` that is an hour's and whose hour one of `hours` shows too (and is no other traveller's). Each is
 * that hour's own object (its part, its unit, its turn), on the plane of its place, where the icon's middle is seen through
 * `camera`, its box as large as the icon's box is seen there (the stager gives the traveller the box it is seen as large in as the icon: travellers.ts, `fill`).
 */
export function listSeats(icons: readonly WorldIcon[], camera: PointerCamera, heightPx: number, hours: readonly WorldObject[]): WorldObject[] {
  const HALF = 0.5;
  const seats: WorldObject[] = [];
  for (const icon of icons) {
    const k = listIconHour(icon.id);
    // An hour that is an end of a pair carried is that pair's (the first hour is the showcase's: travellers.ts, `CARRIED`): it has no seat in the list.
    const hour = k === null ? undefined : hours.find((one) => one.values[HOUR_SHOWN] === k && !CARRIED.some((pair) => numberIn(pair.one, one.id) !== null || numberIn(pair.other, one.id) !== null));
    if (k === null || !hour) continue;
    const at = pointOfFrame(icon.rect.x + icon.rect.width * HALF, icon.rect.y + icon.rect.height * HALF, camera, heightPx, hour.at.position[2]);
    const seen = at ? pointOnFrame(at, camera, heightPx) : null;
    if (!at || !seen) continue;
    // A length of the stage at that depth is seen `focalPx / depthM` px long.
    const side = (icon.rect.width * seen.depthM) / camera.focalPx;
    seats.push({
      id: `${LIST_SEAT_START}${k}`, part: hour.part, unit: hour.unit,
      at: { position: at, rotation: hour.at.rotation, scale: hour.at.scale },
      box: [side / hour.at.scale[0], side / hour.at.scale[1], side / hour.at.scale[2]],
      values: { [HOUR_SHOWN]: k, [SEAT_ONLY]: true },
    });
  }
  return seats;
}

/** The hours that travel from the list in a staging of a move: the k of every seat whose hour the other end shows whole. */
export function listHoursCarried(seats: readonly WorldObject[], carried: readonly WorldObject[]): number[] {
  return seats.map((seat) => seat.values[HOUR_SHOWN] as number).filter((k) => carried.some((one) => one.values[HOUR_SHOWN] === k && !one.arrival));
}
