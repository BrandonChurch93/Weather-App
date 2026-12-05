// Part 7, `desk`: frames 3291 to 4388. The dark room and three devices; the
// sky on them changes kind twice; then the dive into the monitor. Stand-in:
// the monitor carries the app, the iPad and the phone are flat boxes.

import { cueFrame, shotAt } from '../timeline';
import { CLOSEUP, DESK, DIVE_FILLS_AT_CUE, FILM_PAGE } from '../settings';
import { APP_STAND_IN, CENTRE, addressOf, emptyLayer, lerp, placed, share, sizeOf, state, type Rect, type ShotState } from './common';

/** The kind on the three screens: one clear night, the northern lights, the thunderstorm. */
export function deskKind(frame: number): string {
  if (frame < cueFrame('desk:lights')) return 'clear_night';
  return frame < cueFrame('desk:gather') ? 'northern_lights' : 'thunderstorm';
}

const MONITOR_SCALE = DESK.monitor.width / FILM_PAGE.width;
const MONITOR_CENTRE = { x: DESK.monitor.x + DESK.monitor.width / 2, y: DESK.monitor.y + DESK.monitor.height / 2 };

/** The monitor's pane through the dive: slowly, then faster; it fills the frame on `desk:glow3` and ends at the close-up's size. */
export function divePane(frame: number): { pane: Rect; share: number } {
  const from = cueFrame('desk:dive');
  const fills = cueFrame(DIVE_FILLS_AT_CUE);
  const to = cueFrame('closeups:first');
  if (frame <= from) return { pane: { ...DESK.monitor }, share: 0 };
  // The size runs evenly in its logarithm, so the dive reads as one speed toward the glass, eased in at its start.
  const first = Math.pow(share(frame, from, fills), 1.6);
  const second = share(frame, fills, to);
  const scale = frame < fills ? Math.exp(lerp(Math.log(MONITOR_SCALE), 0, first)) : Math.exp(lerp(0, Math.log(CLOSEUP.scale), second));
  const hold = { x: 0.5, y: frame < fills ? 0.5 : lerp(0.5, CLOSEUP.centre.y, second) };
  const at = frame < fills ? { x: lerp(MONITOR_CENTRE.x, CENTRE.x, first), y: lerp(MONITOR_CENTRE.y, CENTRE.y, first) } : CENTRE;
  return { pane: placed(FILM_PAGE.width * scale, FILM_PAGE.height * scale, hold, at), share: share(frame, from, to) };
}

/** A box of the desk carried by the same move as the monitor's pane. */
function carried(box: Rect, pane: Rect): Rect {
  const k = pane.width / DESK.monitor.width;
  return { x: pane.x + (box.x - DESK.monitor.x) * k, y: pane.y + (box.y - DESK.monitor.y) * k, width: box.width * k, height: box.height * k };
}

export function shotState(frame: number): ShotState {
  const { pane, share: dive } = divePane(frame);
  const layer = emptyLayer();
  layer.room = true;
  layer.devices = [
    { name: 'ipad', rect: carried(DESK.ipad, pane), address: addressOf('now', { kind: deskKind(frame), size: 'ipad' }), size: sizeOf('ipad') },
    { name: 'iphone', rect: carried(DESK.iphone, pane), address: addressOf('now', { kind: deskKind(frame), size: 'iphone' }), size: sizeOf('iphone') },
  ];
  layer.standIns = ['desk boxes', APP_STAND_IN];
  const diving = frame >= cueFrame('desk:dive');
  return state(frame, 'desk', shotAt(frame).shot, {
    address: addressOf('now', { kind: deskKind(frame), size: 'desktop' }),
    appFrame: sizeOf('desktop'),
    camera: { move: diving ? 'dive' : 'hold', lensMm: null, distanceM: null, share: diving ? dive : share(frame, cueFrame('desk:dark'), cueFrame('desk:dive')), pane },
    layer,
  });
}
