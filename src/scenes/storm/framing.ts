// The Storm page's framing on a phone lower than the reference frame (KEEPER's, Dec 12, 2026; the stage's row (b), by the
// lead's ruling of 2:13 PM MT and the stage's yes). The page's heading keeps its distance from the top and its four facts
// theirs from the foot (SCREENS R03, line 53), and the fitted framing lays the reference picture's middle on the frame's
// middle: on a frame 192 px lower the tower stood 96 px higher and its anvil lay on the heading (FRAME's still at
// 393 x 660; the same at 360 x 640). Here the tower, the rod and its marks stand in the room between the two blocks.

import type { AppConfig } from '../../core/config';
import type { WorldFormat } from '../../core/frame';
import { roomFraming, screenRest, type FitFrame, type Framing, type PhoneRoom } from '../camera';
import { STORM_PHONE_ROOM } from './settings';

/** The scene's unit and the layout whose reference frame the room is read on. */
const UNIT = 'storm';
const PHONE = 'iphone';

/**
 * The room and the band on the iPhone reference frame: the room from the settings (`STORM_PHONE_ROOM`), the band from the
 * config's own measures of the picture, the sculpture's seen top to the rod's foot on the slab (the sculpture's own foot where
 * the config names no contact row).
 */
export function stormPhoneRoom(config: AppConfig): PhoneRoom {
  const rest = screenRest(config, UNIT, PHONE);
  const contact = rest.seen.contactY;
  // A contact row the config gives as a pair is taken at its lower end.
  const foot = contact === null || contact === undefined ? rest.box.y1 : typeof contact === 'number' ? contact : Math.max(...contact);
  return { topPx: STORM_PHONE_ROOM.topPx, footPx: STORM_PHONE_ROOM.footPx, bandTopPx: rest.box.y0, bandFootPx: foot, leastShare: STORM_PHONE_ROOM.leastShare };
}

/**
 * The framing: the band where the fitted framing lays it while it stands in the room, moved into the room where it does not,
 * and the picture smaller where the room is lower than the band (../camera.ts, `roomFraming`). Null on the reference frame,
 * on a taller phone, on every other layout and on a Short or a Glance frame: the caller keeps Short's framing or the fitted one,
 * to the bit.
 */
export function stormFraming(config: AppConfig, format: FitFrame & Pick<WorldFormat, 'short' | 'glance'>): Framing | null {
  // A Short or a Glance frame staged as the phone has no heading over the tower and no facts under it: it keeps its own framing.
  if (format.layout !== PHONE || format.short === true || format.glance === true) return null;
  return roomFraming(config, format, stormPhoneRoom(config));
}
