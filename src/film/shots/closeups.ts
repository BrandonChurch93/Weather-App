// Part 8, `closeups`: frames 4389 to 6170. No interface: the storm cloud a
// hand's width away, then one kind a shot. The last shot starts close on the
// moment's cloud, pulls back from the bow's landing to desktop Now, narrows to
// the phone and pulls out of its screen (joins, not cuts).

import { cueFrame, shotAt } from '../timeline';
import { CLOSEUP, FILM_PAGE, HAND_DISTANCE_M, HAND_LENS_MM } from '../settings';
import {
  APP_STAND_IN, CENTRE, WHOLE_FRAME, addressOf, beatFrame, drift, emptyLayer, fillsHeight, lerp, paneHeightAt, phoneBody, phonePane, placed, share, sizeOf, state, swell, widening,
  type Rect, type ShotState,
} from './common';
import { streetFrame } from './street';

/** The frame the bow lands on in the last shot: 43.3. From it the frame pulls back. */
export const PULL_BACK_FROM = '43.3';

/** The close framing of the desktop pane, with the slow push from the shot's first frame. */
export function closePane(frame: number, fromFrame: number): Rect {
  const scale = CLOSEUP.scale * drift(frame, fromFrame);
  return placed(FILM_PAGE.width * scale, FILM_PAGE.height * scale, CLOSEUP.centre, CENTRE);
}

export function shotState(frame: number): ShotState {
  const shot = shotAt(frame);
  const layer = emptyLayer();
  layer.standIns = [APP_STAND_IN];

  // The end of shot 7: the dive has ended on the storm cloud.
  if (shot.kind === undefined || shot.kind === null) {
    return state(frame, 'closeups', shot.shot, {
      address: addressOf('now', { kind: 'thunderstorm', size: 'desktop' }),
      appFrame: sizeOf('desktop'),
      interface: false,
      camera: { move: 'close', lensMm: null, distanceM: null, share: share(frame, cueFrame('closeups:first'), shot.to_frame - 1), pane: closePane(frame, cueFrame('closeups:first')) },
      layer,
    });
  }

  const landing = beatFrame(PULL_BACK_FROM);
  const last = shot.starts_on === 'closeups:back';
  if (!last || frame < landing) {
    return state(frame, 'closeups', shot.shot, {
      address: addressOf('now', { kind: shot.kind, size: 'desktop' }),
      appFrame: sizeOf('desktop'),
      interface: false,
      camera: { move: 'close', lensMm: last ? 85 : null, distanceM: null, share: share(frame, shot.from_frame, (last ? landing : shot.to_frame) - 1), pane: closePane(frame, shot.from_frame) },
      layer,
    });
  }

  const desktop = cueFrame('closeups:desktop');
  const iphone = cueFrame('closeups:iphone');
  if (frame < desktop) {
    // The pull back: 85 mm widening to 50 mm, to the framing of desktop Now.
    const t = swell(share(frame, landing, desktop));
    const scale = Math.exp(lerp(Math.log(CLOSEUP.scale * drift(landing, shot.from_frame)), 0, t));
    const pane = placed(FILM_PAGE.width * scale, FILM_PAGE.height * scale, { x: 0.5, y: lerp(CLOSEUP.centre.y, 0.5, t) }, CENTRE);
    return state(frame, 'closeups', shot.shot, {
      address: addressOf('now', { kind: shot.kind, size: 'desktop' }),
      appFrame: sizeOf('desktop'),
      interface: false,
      camera: { move: 'pull back', lensMm: lerp(85, 50, t), distanceM: null, share: share(frame, landing, desktop), pane },
      layer,
    });
  }
  if (frame < iphone) {
    // The pane narrows: iPad size on `closeups:ipad`, the phone's on `closeups:iphone`.
    const u = 1 - swell(share(frame, desktop, iphone));
    const size = frame === cueFrame('closeups:ipad') ? widening(0.5) : widening(u);
    return state(frame, 'closeups', shot.shot, {
      address: addressOf('now', { kind: shot.kind, size: size.size }),
      appFrame: { width: size.width, height: size.height },
      camera: { move: frame === desktop ? 'hold' : 'narrow', lensMm: null, distanceM: null, share: share(frame, desktop, iphone), pane: frame === desktop ? WHOLE_FRAME : fillsHeight(size.width, size.height) },
      layer,
    });
  }
  // Out of the phone's screen, to 0.40 m from the phone on `return:hand`.
  const out = swell(share(frame, iphone, cueFrame('return:hand')));
  const pane = phonePane(lerp(FILM_PAGE.height, paneHeightAt(HAND_LENS_MM, HAND_DISTANCE_M), out));
  layer.street = streetFrame(frame, true);
  layer.phone = { body: phoneBody(pane), pane, screen: 'app', wake: 1 };
  layer.standIns = [...layer.street.standIns.filter((name) => name !== 'phone box'), 'phone box', APP_STAND_IN];
  return state(frame, 'closeups', shot.shot, {
    address: addressOf('now', { kind: shot.kind, size: 'iphone' }),
    appFrame: sizeOf('iphone'),
    camera: { move: 'pull out', lensMm: HAND_LENS_MM, distanceM: lerp((HAND_DISTANCE_M * paneHeightAt(HAND_LENS_MM, HAND_DISTANCE_M)) / FILM_PAGE.height, HAND_DISTANCE_M, out), share: share(frame, iphone, cueFrame('return:hand')), pane },
    layer,
  });
}
