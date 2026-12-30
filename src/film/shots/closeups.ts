// Part 8, `closeups`: frames 4389 to 6170. No interface: the storm cloud a
// hand's width away, then one kind a shot. The last shot starts close on the
// moment's cloud, pulls back from the bow's landing to desktop Now, narrows to
// the phone and pulls out of its screen (joins, not cuts).

import { cueFrame, shotAt } from '../timeline';
import { STAGE, CAMERA, CLOSEUP, CLOSE_VIEW_IN_THE_APP, EARLY_CLOSEUPS, FILM_PAGE, PHONE_FRAMING } from '../settings';
import { BAR_FRAMES,
  APP_STAND_IN, CENTRE, WHOLE_FRAME, addressOf, beatFrame, emptyLayer, framed, framingThroughSizes, lerp, placed, share, sizeOf, state, stepFall, swell, widening,
  type Rect, type ShotState,
} from './common';

/** The frame the bow lands on in the last shot: 43.3. From it the frame pulls back. */
export const PULL_BACK_FROM = '43.3';

/** The shots of the fast run on bar 40: one beat each, pushed 2% a beat. */
const RUN = ['closeups:run', 'closeups:run2', 'closeups:run3', 'closeups:run4'];

/** How far a close-up's one move has come: a push of 4% a bar from the shot's first frame, 2% a beat in the run (starting numbers). */
export function closePush(frame: number, fromFrame: number, startsOn: string | null = null): number {
  const perBar = startsOn !== null && RUN.includes(startsOn) ? CAMERA.closeup.runPushPerBeat * 4 : CAMERA.closeup.pushPerBar;
  return 1 + (perBar * Math.max(0, frame - fromFrame)) / BAR_FRAMES;
}

/** The close framing of the desktop pane, with the shot's push from its first frame. */
export function closePane(frame: number, fromFrame: number, startsOn: string | null = null): Rect {
  const scale = CLOSEUP.scale * closePush(frame, fromFrame, startsOn);
  return placed(FILM_PAGE.width * scale, FILM_PAGE.height * scale, CLOSEUP.centre, CENTRE);
}

/** True on the frames the world's own close view draws (CLOSE_VIEW_IN_THE_APP): the shots of one kind between two cuts. */
export function closeViewAt(frame: number): boolean {
  if (!CLOSE_VIEW_IN_THE_APP) return false;
  const shot = shotAt(frame);
  const ofKind = shot.kind !== undefined && shot.kind !== null;
  // FILM SHOWCASE R37: the close-ups moved up into bars 7 and 17 (EARLY_CLOSEUPS) are drawn by the same close view.
  if (EARLY_CLOSEUPS.includes(shot.starts_on)) return ofKind;
  if (frame < cueFrame('closeups:first') || frame >= cueFrame('closeups:back')) return false;
  return ofKind;
}

/** The world's own close view on the film frame: whole, with the shot's push from its first frame about the centre. */
export function ownClosePane(frame: number, fromFrame: number, startsOn: string | null = null): Rect {
  const scale = closePush(frame, fromFrame, startsOn);
  return placed(FILM_PAGE.width * scale, FILM_PAGE.height * scale);
}

/** The stand-in's name on the frames whose close view is still the Desktop frame enlarged by the film's layer. */
export const ENLARGED_STAND_IN = 'close view by the Desktop frame enlarged';

/**
 * FILM SHOWCASE R37 (EARLY_CLOSEUPS): a shot of one kind, close, in a part before the close-ups (`home`, `sizes`). The
 * same frame as a close-up of bars 34 to 42: the world's own close view, the close-ups' slow push from the shot's
 * first frame, no interface.
 */
export function kindCloseState(frame: number, part: string): ShotState {
  const shot = shotAt(frame);
  if (shot.kind === undefined || shot.kind === null) throw new Error(`The shot of ${shot.starts_on} names no kind (frame ${frame}).`);
  const layer = emptyLayer();
  layer.standIns = closeViewAt(frame) ? [APP_STAND_IN] : [ENLARGED_STAND_IN, APP_STAND_IN];
  return state(frame, part, shot.shot, {
    address: addressOf('now', { kind: shot.kind, size: 'desktop' }),
    appFrame: sizeOf('desktop'),
    interface: false,
    camera: { move: 'close', lensMm: CAMERA.closeup.lensMm, distanceM: CAMERA.closeup.distanceM / closePush(frame, shot.from_frame, shot.starts_on), share: share(frame, shot.from_frame, shot.to_frame - 1), pane: closeViewAt(frame) ? ownClosePane(frame, shot.from_frame, shot.starts_on) : closePane(frame, shot.from_frame, shot.starts_on) },
    layer,
  });
}

export function shotState(frame: number): ShotState {
  const shot = shotAt(frame);
  const layer = emptyLayer();
  // Named until `closeups:desktop`, where the pane is the Desktop frame at its own size again.
  layer.standIns = closeViewAt(frame) || frame >= cueFrame('closeups:desktop') ? [APP_STAND_IN] : [ENLARGED_STAND_IN, APP_STAND_IN];

  // The end of shot 7: the dive has ended on the storm cloud.
  if (shot.kind === undefined || shot.kind === null) {
    return state(frame, 'closeups', shot.shot, {
      address: addressOf('now', { kind: 'thunderstorm', size: 'desktop' }),
      appFrame: sizeOf('desktop'),
      interface: false,
      camera: { move: 'close', lensMm: CAMERA.closeup.lensMm, distanceM: CAMERA.closeup.distanceM / closePush(frame, cueFrame('closeups:first')), share: share(frame, cueFrame('closeups:first'), shot.to_frame - 1), pane: closePane(frame, cueFrame('closeups:first')) },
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
      camera: { move: 'close', lensMm: CAMERA.closeup.lensMm, distanceM: CAMERA.closeup.distanceM / closePush(frame, shot.from_frame, shot.starts_on), share: share(frame, shot.from_frame, (last ? landing : shot.to_frame) - 1), pane: closeViewAt(frame) ? ownClosePane(frame, shot.from_frame, shot.starts_on) : closePane(frame, shot.from_frame, shot.starts_on) },
      layer,
    });
  }

  const desktop = cueFrame('closeups:desktop');
  const iphone = cueFrame('closeups:iphone');
  if (frame < desktop) {
    // The pull back: 85 mm widening to 50 mm, to the framing of desktop Now.
    const t = swell(share(frame, landing, desktop));
    const scale = Math.exp(lerp(Math.log(CLOSEUP.scale * closePush(landing, shot.from_frame)), 0, t));
    const pane = placed(FILM_PAGE.width * scale, FILM_PAGE.height * scale, { x: 0.5, y: lerp(CLOSEUP.centre.y, 0.5, t) }, CENTRE);
    return state(frame, 'closeups', shot.shot, {
      address: addressOf('now', { kind: shot.kind, size: 'desktop' }),
      appFrame: sizeOf('desktop'),
      interface: false,
      camera: { move: 'pull back', lensMm: lerp(CAMERA.closeup.lensMm, 50, t), distanceM: null, share: share(frame, landing, desktop), pane },
      layer,
    });
  }
  if (frame < iphone) {
    // The pane narrows: iPad size on `closeups:ipad`, the phone's on `closeups:iphone`.
    const u = 1 - swell(share(frame, desktop, iphone));
    const at = frame === cueFrame('closeups:ipad') ? 0.5 : u;
    const size = widening(at);
    // D1922: from the iPad on the frame closes in as the pane narrows, to the ruled framing of iPhone Now.
    const pane = framed(size.width, size.height, framingThroughSizes(at, PHONE_FRAMING.end));
    if (frame > desktop) {
      // The frosted stage shows round the pane again as it narrows; its corner goes from the desktop's to the phone's.
      layer.stage = { corner: (lerp(STAGE.corner.desktop, STAGE.corner.iphone, share(frame, desktop, iphone)) * pane.height) / size.height, line: pane.height > FILM_PAGE.height + 0.5 ? 0 : 1, fall: stepFall('closeups', frame) };
      layer.standIns = ['frosted stage', APP_STAND_IN];
    }
    return state(frame, 'closeups', shot.shot, {
      address: addressOf('now', { kind: shot.kind, size: size.size }),
      appFrame: { width: size.width, height: size.height },
      camera: { move: frame === desktop ? 'hold' : 'narrow', lensMm: null, distanceM: null, share: share(frame, desktop, iphone), pane: frame === desktop ? WHOLE_FRAME : pane },
      layer,
    });
  }
  // LAB, street-free (D1815): the pane stays in the frame at iPhone size, on the frosted stage, to `return:hand`. No phone, no street.
  const size = sizeOf('iphone');
  const pane = framed(size.width, size.height, PHONE_FRAMING.end);
  layer.stage = { corner: (STAGE.corner.iphone * pane.height) / size.height, line: 0 };
  layer.standIns = ['frosted stage', APP_STAND_IN];
  return state(frame, 'closeups', shot.shot, {
    address: addressOf('now', { kind: shot.kind, size: 'iphone' }),
    appFrame: size,
    camera: { move: 'hold', lensMm: null, distanceM: null, share: share(frame, iphone, cueFrame('return:hand')), pane },
    layer,
  });
}
