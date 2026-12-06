// Part 1, `street`: frames 0 to 548. The kit's named fallback: the phone, dark,
// held by nothing, against the still street plate; the first drops land on its
// glass on `street:drops`. What the street shows is `streetFrame` of
// `src/film/street/`; this file places it in the shot.

import { cueFrame, partAt, shotAt } from '../timeline';
import { streetFrame } from '../street';
import { STREET } from '../street/settings';
import { BODIES } from '../settings';
import { emptyLayer, lerp, share, state, swell, type ShotState } from './common';
import { handFor, walkerBoxes } from './bodies';

export { streetFrame };

export function shotState(frame: number): ShotState {
  const part = partAt(frame);
  const layer = emptyLayer();
  const street = streetFrame(frame);
  layer.street = street;
  layer.phone = street.phone ? { body: street.phone.body, pane: street.phone.pane, screen: 'asleep', wake: 0 } : null;
  // The person: over the walker's shoulder, the hand holding the dark phone. Boxes, named in the stand-ins.
  const walker = walkerBoxes(STREET.lensMm, BODIES.walker.street.distanceM, BODIES.walker.street.offsetM, 2 * street.walk);
  layer.bodies = street.phone ? { ...handFor(street.phone.body, street.phone.pane), walker } : { walker, hand: [], thumb: null, opacity: 1 };
  layer.standIns = [...street.standIns, 'walker box', ...(street.phone ? ['hand box', 'thumb point'] : [])];
  const rising = frame >= cueFrame('street:pocket');
  return state(frame, part.id, shotAt(frame).shot, {
    camera: {
      move: rising ? 'rise' : 'follow',
      lensMm: STREET.lensMm,
      distanceM: lerp(STREET.distanceM, STREET.rise.toDistanceM, swell(share(frame, cueFrame('street:pocket'), part.to_frame))),
      share: share(frame, part.from_frame, part.to_frame - 1),
      pane: null,
    },
    layer,
  });
}
