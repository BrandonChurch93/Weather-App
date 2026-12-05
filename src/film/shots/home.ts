// Part 2, `home`: frames 549 to 1096. The phone, one step nearer on the cut
// and held by nothing; its screen lights through bar 5, the home screen
// wakes, a glint crosses the icon labelled `app.shortName`, the thumb presses
// it and it swells until its blue fills the pane (a join, not a cut).

import { cueFrame, shotAt } from '../timeline';
import { APP_FRAMES, HOME_DISTANCE_M, HOME_LENS_MM, HOME_SCREEN } from '../settings';
import { BEAT_FRAMES, drift, emptyLayer, lerp, paneHeightAt, phoneBody, phonePane, share, state, swell, type Rect, type ShotState } from './common';
import { streetFrame } from './street';
import { walkAt } from '../street';

/** The pane of shot 2 on a frame: 0.55 m away, with the slow push from the press. */
export function homePane(frame: number): Rect {
  // The fallback: no hand brings the phone up. It is there on the cut, one step nearer, and keeps the walk's movement.
  return phonePane(paneHeightAt(HOME_LENS_MM, HOME_DISTANCE_M) * drift(frame, cueFrame('home:tap')), walkAt(frame));
}

/** The app's icon at rest on a pane, in film px. */
export function iconRect(pane: Rect): Rect {
  const k = pane.height / APP_FRAMES.iphone.height;
  const { appIcon, left, top, iconSize, gapX, gapY } = HOME_SCREEN;
  return {
    x: pane.x + (left + appIcon.column * (iconSize + gapX)) * k,
    y: pane.y + (top + appIcon.row * (iconSize + gapY)) * k,
    width: iconSize * k,
    height: iconSize * k,
  };
}

export function shotState(frame: number): ShotState {
  const pane = homePane(frame);
  const wake = share(frame, cueFrame('home:wake'), cueFrame('home:wake') + BEAT_FRAMES);
  const grow = swell(share(frame, cueFrame('home:tap'), cueFrame('opens:arrive')));
  const rest = iconRect(pane);
  const glintAt = (frame - cueFrame('home:glint')) / BEAT_FRAMES;
  const layer = emptyLayer();
  layer.street = streetFrame(frame, true);
  layer.phone = { body: phoneBody(pane), pane, screen: frame < cueFrame('home:wake') ? 'asleep' : 'home', wake };
  layer.icon =
    frame < cueFrame('home:wake')
      ? null
      : {
          rect: {
            x: lerp(rest.x, pane.x, grow),
            y: lerp(rest.y, pane.y, grow),
            width: lerp(rest.width, pane.width, grow),
            height: lerp(rest.height, pane.height, grow),
          },
          labelKey: 'app.shortName',
          glint: glintAt >= 0 && glintAt < 1 ? glintAt : 0,
          swell: grow,
        };
  layer.touch = frame >= cueFrame('home:tap') ? { kind: 'tap', share: share(frame, cueFrame('home:tap'), cueFrame('opens:arrive')) } : null;
  layer.standIns = [...layer.street.standIns, 'home screen'];
  const moving = false;
  return state(frame, 'home', shotAt(frame).shot, {
    camera: {
      move: moving ? 'rise' : frame < cueFrame('home:tap') ? 'hold' : 'drift',
      lensMm: HOME_LENS_MM,
      distanceM: HOME_DISTANCE_M,
      share: share(frame, cueFrame('home:phone'), cueFrame('opens:arrive') - 1),
      pane: null,
    },
    layer,
  });
}
