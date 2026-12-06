// Part 9, `return`: frames 6171 to 6599. The phone in the hand, in the
// street; it sinks out of the frame (no hand); the bow is drawn over the plate; the shot
// holds through the ring-out and the world does not freeze.

import { cueFrame, shotAt } from '../timeline';
import { BODIES, FILM_GATE_HEIGHT_MM, FILM_PAGE, HAND_DISTANCE_M, HAND_LENS_MM, PHONE_LOWER_TO_CUE } from '../settings';
import { APP_STAND_IN, addressOf, emptyLayer, paneHeightAt, phoneBody, phonePane, share, sizeOf, state, swell, type ShotState } from './common';
import { streetFrame } from './street';
import { STREET } from '../street/settings';
import { handFor, walkerBoxes } from './bodies';
import { BEAT_FRAMES, lerp } from './common';

export function shotState(frame: number): ShotState {
  const shot = shotAt(frame);
  const down = cueFrame(PHONE_LOWER_TO_CUE);
  const lowered = swell(share(frame, cueFrame('return:hand'), down));
  const layer = emptyLayer();
  // The street comes sharp by degrees over the last beat before the phone is down (STREET.sharpensOverBeats).
  layer.street = streetFrame(frame, frame < down ? 1 - swell(share(frame, down - STREET.sharpensOverBeats * BEAT_FRAMES, down)) : 0);
  const camera = { lensMm: HAND_LENS_MM, distanceM: HAND_DISTANCE_M };
  if (frame >= down) {
    // The ring-out: the walker walks on up the street, away from the camera, under the bow. A box, with the walk's movement.
    const { fromM, toM, offsetM } = BODIES.walker.walksOn;
    const away = lerp(fromM, toM, share(frame, down, shot.to_frame - 1));
    // The walk's own movement: 3 cm of rise and fall on every beat, smaller with the distance like the walker.
    const pxPerM = (FILM_PAGE.height * HAND_LENS_MM) / (FILM_GATE_HEIGHT_MM * away);
    const bob = -0.03 * pxPerM * 0.5 * (1 - Math.cos((2 * Math.PI * (frame - down)) / BEAT_FRAMES));
    const boxes = walkerBoxes(HAND_LENS_MM, away, offsetM, bob);
    const shift = (BODIES.walker.walksOn.vanish.x - BODIES.walker.vanish.x) * FILM_PAGE.width;
    layer.bodies = { walker: boxes.map((rect) => ({ ...rect, x: rect.x + shift })), hand: [], thumb: null, opacity: 1 };
    layer.standIns = [...layer.street.standIns, 'walker box'];
    return state(frame, 'return', shot.shot, { camera: { ...camera, move: 'hold', share: share(frame, down, shot.to_frame - 1), pane: null }, layer });
  }
  const pane = phonePane(paneHeightAt(HAND_LENS_MM, HAND_DISTANCE_M), lowered * FILM_PAGE.height);
  layer.phone = { body: phoneBody(pane), pane, screen: 'app', wake: 1 };
  layer.bodies = handFor(phoneBody(pane), pane);
  layer.standIns = [...layer.street.standIns, 'hand box', 'thumb point', APP_STAND_IN];
  return state(frame, 'return', shot.shot, {
    address: addressOf('now', { kind: shot.kind ?? null, size: 'iphone' }),
    appFrame: sizeOf('iphone'),
    camera: { ...camera, move: 'lower', share: lowered, pane },
    layer,
  });
}
