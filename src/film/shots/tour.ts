// Part 6, `tour`: frames 2469 to 3290. Three shots: the night ahead on iPad,
// the week on desktop, and the shot `tour:map` on a recorded day, which alone
// carries the real-data line (kit/spec/FILM.md, The real-data line).

import { cue, cueFrame, shotAt } from '../timeline';
import { filmBlock, realDataDay } from '../config';
import { REAL_DATA_SCREEN, STAGE } from '../settings';
import { APP_STAND_IN, BEAT_FRAMES, WHOLE_FRAME, addressOf, emptyLayer, fillsHeight, share, sizeOf, state, type FilmLayer, type ShotState } from './common';

/** The strength of the real-data line on a frame, 0 to 1: up over the half beat before `tour:dataline`, full to the cut. */
export function realDataLineStrength(frame: number): number {
  const line = cue('tour:dataline');
  const from = line.fade_from_frame ?? line.frame;
  const until = line.until_frame ?? shotAt(line.frame).to_frame;
  if (frame < from || frame >= until) return 0;
  return frame >= line.frame ? 1 : (frame - from) / (line.frame - from);
}

/** The address of the shot `tour:map`: the recorded day, when one is on disk. */
export function realDataAddress(frame: number): string {
  const day = realDataDay();
  // The time bar: one hour step a beat from `tour:play`, the second hour on `tour:steps`. A step is the Map's own query.
  const step = REAL_DATA_SCREEN === 'map' && frame >= cueFrame('tour:play') ? 1 + Math.floor((frame - cueFrame('tour:play')) / BEAT_FRAMES) : null;
  return addressOf(REAL_DATA_SCREEN, { step, recorded: day, size: 'desktop' });
}

function lineAt(frame: number, address: string): FilmLayer['line'] {
  const opacity = realDataLineStrength(frame);
  // The line is true of the frames it stands on: it is drawn only where the address plays a recorded day.
  if (opacity <= 0 || !/[?&]recorded=/.test(address)) return null;
  return { textKey: 'film.realDataLine', text: filmBlock().realDataLine, opacity };
}

export function shotState(frame: number): ShotState {
  const shot = shotAt(frame);
  const layer = emptyLayer();
  layer.standIns = [APP_STAND_IN];
  const hold = { move: 'hold' as const, lensMm: null, distanceM: null, share: share(frame, shot.from_frame, shot.to_frame - 1) };
  if (shot.starts_on === 'tour:night') {
    // The iPad's frame is narrower than the film's: the frosted stage of Part 5 stands round it, with the iPad's
    // corner, and not the bare black of the page (round R4, fault 20).
    const size = sizeOf('ipad');
    const pane = fillsHeight(size.width, size.height);
    layer.stage = { corner: STAGE.corner.ipad * (pane.height / size.height) };
    layer.standIns = ['frosted stage', APP_STAND_IN];
    return state(frame, 'tour', shot.shot, {
      address: addressOf('tonight', { size: 'ipad' }),
      appFrame: size,
      camera: { ...hold, pane },
      layer,
    });
  }
  if (shot.starts_on === 'tour:week') {
    return state(frame, 'tour', shot.shot, { address: addressOf('week', { size: 'desktop' }), appFrame: sizeOf('desktop'), camera: { ...hold, pane: WHOLE_FRAME }, layer });
  }
  const address = realDataAddress(frame);
  layer.line = lineAt(frame, address);
  return state(frame, 'tour', shot.shot, { address, appFrame: sizeOf('desktop'), camera: { ...hold, pane: WHOLE_FRAME }, layer });
}
