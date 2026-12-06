// Part 4, `hand`: frames 1509 to 2056. Closer on the phone, over the thumb;
// the thumb turns the hour ring and taps NOW; then the push into the screen,
// which arrives on `sizes:phone` (a join, not a cut).

import { cueFrame, shotAt } from '../timeline';
import { FILM_PAGE, HAND_DISTANCE_M, HAND_HOURS, HAND_LENS_MM } from '../settings';
import { APP_STAND_IN, addressOf, drift, emptyLayer, lerp, paneHeightAt, phoneBody, phonePane, share, sizeOf, state, swell, type FilmLayer, type ShotState } from './common';
import { streetFrame } from './street';
import { handFor, touchPlace } from './bodies';
import { BEAT_FRAMES } from './common';

/** The hours the ring stands ahead of now: carried 3 hours on by the thumb, then run back over the bar from the tap. */
export function hoursAhead(frame: number): number {
  if (frame < cueFrame('hand:turn')) return HAND_HOURS * share(frame, cueFrame('hand:close'), cueFrame('hand:turn'));
  if (frame < cueFrame('hand:now')) return HAND_HOURS;
  return HAND_HOURS * (1 - swell(share(frame, cueFrame('hand:now'), cueFrame('hand:gust'))));
}

function touchAt(frame: number): FilmLayer['touch'] {
  if (frame < cueFrame('hand:turn')) return { kind: 'drag', share: share(frame, cueFrame('hand:close'), cueFrame('hand:turn')) };
  if (frame >= cueFrame('hand:now') && frame < cueFrame('hand:bow')) return { kind: 'tap', share: share(frame, cueFrame('hand:now'), cueFrame('hand:bow')) };
  return null;
}

export function shotState(frame: number): ShotState {
  const push = cueFrame('hand:push');
  const held = paneHeightAt(HAND_LENS_MM, HAND_DISTANCE_M);
  const pushed = swell(share(frame, push, cueFrame('sizes:phone')));
  const height = frame < push ? held * drift(frame, cueFrame('hand:close')) : lerp(held * drift(push, cueFrame('hand:close')), FILM_PAGE.height, pushed);
  const pane = phonePane(height);
  const layer = emptyLayer();
  layer.street = streetFrame(frame, true);
  layer.phone = { body: phoneBody(pane), pane, screen: 'app', wake: 1 };
  layer.touch = touchAt(frame);
  // The thumb: down on the ring's point from the cut and carried with it; off on `hand:turn`; down on NOW on `hand:now`.
  const [close, turn, now] = [cueFrame('hand:close'), cueFrame('hand:turn'), cueFrame('hand:now')];
  const half = BEAT_FRAMES / 2;
  let to = touchPlace(pane, null, share(frame, close, turn));
  let reach = 1;
  if (frame >= turn && frame < now - half) reach = 1 - swell(share(frame, turn, turn + half));
  else if (frame >= now - half) {
    to = touchPlace(pane, null, 0);
    reach = frame < now ? swell(share(frame, now - half, now)) : frame < now + half ? 1 : 1 - swell(share(frame, now + half, now + 2 * half));
  }
  layer.bodies = handFor(phoneBody(pane), pane, to, reach, 1 - pushed, frame < now - half ? 'ring' : 'now');
  layer.frost = frame < push ? null : pushed;
  layer.standIns = [...layer.street.standIns.filter((name) => name !== 'phone solid'), 'phone solid', 'hand box', 'thumb point', APP_STAND_IN];
  return state(frame, 'hand', shotAt(frame).shot, {
    address: addressOf('now', { size: 'iphone' }),
    appFrame: sizeOf('iphone'),
    hoursAhead: hoursAhead(frame),
    camera: {
      move: frame < push ? 'drift' : 'push',
      lensMm: HAND_LENS_MM,
      distanceM: frame < push ? HAND_DISTANCE_M : lerp(HAND_DISTANCE_M, (HAND_DISTANCE_M * held) / FILM_PAGE.height, pushed),
      share: frame < push ? share(frame, cueFrame('hand:close'), push) : share(frame, push, cueFrame('sizes:phone')),
      pane,
    },
    layer,
  });
}
