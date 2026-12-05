// The capture-only address names the film gives the app, frame by frame: the first-launch opening, no interface,
// the hours the ring stands ahead, and the touch. The names were agreed with the frame's builder, the owner of
// src/app/address.ts (Dec 5, 2026): `opening=<beats>`, `ui=0`, `ahead=<hours>`, `touch=<control>,<state>`.
// Pure: the names of a frame are a function of its number alone. They are added to the address only when
// ADDRESS_NAMES_IN_THE_APP is true (src/film/settings.ts), which waits for the app to carry them.

import { cueFrame } from './timeline';
import { motionBars } from './moves';
import { shotState } from './shots';
import { HAND_SCRIPT_IN_THE_APP } from './settings';

const BEATS_PER_BAR = 4;
const round = (value: number) => Math.round(value * 1000) / 1000;

export interface CaptureNames {
  /** Beats since the first frame of the first-launch opening (`opens:arrive`), while it plays; else null. */
  opening: number | null;
  /** True where the cut list asks for no interface (the close-ups). */
  noInterface: boolean;
  /** Hours the hour ring stands ahead of now; null when it stands on now. */
  ahead: number | null;
  /** The control touched and the touch's state, in the words of src/app/address.ts; null when nothing is touched. */
  touch: { control: 'ring' | 'now'; state: 'down' | 'drag' | 'up' } | null;
}

export function captureNames(frame: number): CaptureNames {
  const state = shotState(frame);
  const arrive = cueFrame('opens:arrive');
  const inOpening = frame >= arrive && frame < cueFrame('hand:close');
  const touch = state.part === 'hand' ? state.layer.touch : null;
  return {
    opening: inOpening ? round((motionBars(frame) - motionBars(arrive)) * BEATS_PER_BAR) : null,
    noInterface: state.address !== null && !state.interface,
    ahead: state.hoursAhead > 0 ? round(state.hoursAhead) : null,
    touch: touch ? { control: touch.kind === 'drag' ? 'ring' : 'now', state: touch.kind === 'drag' ? (frame === cueFrame('hand:close') ? 'down' : 'drag') : 'down' } : null,
  };
}

/** The address of a frame with its capture-only names added, in a fixed order. */
export function withCaptureNames(address: string, frame: number): string {
  const names = captureNames(frame);
  const added: string[] = [];
  if (names.opening !== null) added.push(`opening=${names.opening}`);
  if (names.noInterface) added.push('ui=0');
  // With the hours handed to the runtime's scripted hand, `ahead=` is left out: the two would add.
  if (names.ahead !== null && !HAND_SCRIPT_IN_THE_APP) added.push(`ahead=${names.ahead}`);
  if (names.touch) added.push(`touch=${names.touch.control},${names.touch.state}`);
  return added.length === 0 ? address : `${address}${address.includes('?') ? '&' : '?'}${added.join('&')}`;
}
