// Part 2, `home`: frames 549 to 1096. The phone, one step nearer on the cut
// and held by nothing; its screen lights through bar 5, the home screen
// wakes, a glint crosses the icon labelled `app.shortName`, the thumb presses
// it and it swells until its blue fills the pane (a join, not a cut).

import { cueFrame, shotAt } from '../timeline';
import { APP_FRAMES, HOME_DISTANCE_M, HOME_LENS_MM, HOME_SCREEN, HOME_MOTION } from '../settings';
import { BAR_FRAMES, BEAT_FRAMES, drift, emptyLayer, lerp, paneHeightAt, phoneBody, phonePane, share, state, swell, type Rect, type ShotState } from './common';
import { streetFrame } from './street';
import { walkAt } from '../street';
import { handFor } from './bodies';

/** The pane of shot 2 on a frame: 0.55 m away, with the slow push from the press. */
export function homePane(frame: number): Rect {
  // The fallback: no hand brings the phone up. It is there on the cut, one step nearer, and keeps the walk's movement.
  return phonePane(paneHeightAt(HOME_LENS_MM, HOME_DISTANCE_M) * drift(frame, cueFrame('home:tap')), walkAt(frame));
}

/** The cloud's breath on a frame (HOME_MOTION.breathBeats): 0 before and after, `breathSize` at its largest, `breathLead` beats before `opens:arrive`; no step at either end. */
export function cloudBreathAt(frame: number): number {
  const half = (BEAT_FRAMES * HOME_MOTION.breathBeats) / 2;
  const largest = cueFrame('opens:arrive') - BEAT_FRAMES * HOME_MOTION.breathLead;
  return HOME_MOTION.breathSize * Math.sin(Math.PI * share(frame, largest - half, largest + half)) ** 2;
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
  const glintAt = (frame - cueFrame('home:glint')) / (BEAT_FRAMES * HOME_MOTION.glintBeats);
  // The press: down on the frame of the tap's beat, deepest halfway through, whole again as the swell takes over.
  const pressed = (frame - cueFrame('home:tap')) / (BEAT_FRAMES * HOME_MOTION.pressBeats);
  const press = pressed >= 0 && pressed < 1 ? 1 - (1 - HOME_MOTION.pressScale) * Math.sin(Math.PI * pressed) : 1;
  const sheenAt = ((frame - cueFrame('home:wake')) / BAR_FRAMES) * HOME_MOTION.sheenIconsPerBar;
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
          press,
          cloudBreath: cloudBreathAt(frame),
        };
  const darkIcons = HOME_SCREEN.columns * HOME_SCREEN.rows - 1;
  layer.sheen = frame >= cueFrame('home:wake') && frame < cueFrame('home:tap') ? { icon: Math.floor(sheenAt) % darkIcons, share: sheenAt - Math.floor(sheenAt) } : null;
  // The ripple of the press runs for one beat from the tap and is then gone: it no longer stands on the plain blue
  // at the end of the swell (SEEN on the stills of Dec 12, 2026, frames 1082 to 1092).
  layer.touch = frame >= cueFrame('home:tap') && frame < cueFrame('home:tap') + BEAT_FRAMES ? { kind: 'tap', share: share(frame, cueFrame('home:tap'), cueFrame('home:tap') + BEAT_FRAMES) } : null;
  // The thumb: from rest to the icon over the beat before the tap, down through the press, back over the next beat.
  const tap = cueFrame('home:tap');
  const pressEnd = tap + BEAT_FRAMES * HOME_MOTION.pressBeats;
  const reach = frame < tap ? swell(share(frame, tap - BEAT_FRAMES, tap)) : frame < pressEnd ? 1 : 1 - swell(share(frame, pressEnd, pressEnd + BEAT_FRAMES));
  layer.bodies = handFor(phoneBody(pane), pane, { x: rest.x + rest.width / 2, y: rest.y + rest.height / 2 }, reach);
  layer.standIns = [...layer.street.standIns, 'home screen', 'icon sheen', 'icon glint', 'icon press', 'hand box', 'thumb point'];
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
