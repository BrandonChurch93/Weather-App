// Part 1, `street`: frames 0 to 548. A flat card, named as a stand-in. The
// generated walk is being proved by another agent; `streetFrame` is the one
// function it replaces.

import { cueFrame, partAt, shotAt } from '../timeline';
import { STREET_DISTANCE_M, STREET_LENS_MM } from '../settings';
import { emptyLayer, lastCue, share, state, type ShotState, type StreetFrame } from './common';

const STREET_CUES = ['street:open', 'street:drops', 'street:rain', 'street:pocket'] as const;

/**
 * What the street shows on a film frame. Today: a stand-in card. The street is seen in the part `street`,
 * soft behind the phone from `home:phone` to `sizes:phone`, and again from `closeups:iphone` to the last frame.
 */
export function streetFrame(frame: number, soft = false): StreetFrame {
  const from = frame < cueFrame('sizes:phone') ? 0 : cueFrame('closeups:iphone');
  const to = frame < cueFrame('sizes:phone') ? cueFrame('sizes:phone') : shotAt(frame).to_frame;
  return {
    standIn: true,
    name: 'street',
    label: 'Street (stand-in card)',
    cue: frame < cueFrame('home:phone') ? lastCue(frame, STREET_CUES) : partAt(frame).id,
    soft,
    share: share(frame, from, to - 1),
  };
}

export function shotState(frame: number): ShotState {
  const part = partAt(frame);
  const layer = emptyLayer();
  layer.street = streetFrame(frame);
  layer.standIns = ['street card'];
  return state(frame, part.id, shotAt(frame).shot, {
    camera: { move: 'follow', lensMm: STREET_LENS_MM, distanceM: STREET_DISTANCE_M, share: share(frame, part.from_frame, part.to_frame - 1), pane: null },
    layer,
  });
}
