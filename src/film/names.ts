// The capture-only address names the film gives the app, frame by frame: the first-launch opening, no interface,
// the hours the ring stands ahead, and the touch. The names were agreed with the frame's builder, the owner of
// src/app/address.ts (Dec 5, 2026): `opening=<beats>`, `ui=0`, `ahead=<hours>`, `touch=<control>,<state>`.
// Pure: the names of a frame are a function of its number alone. They are added to the address only when
// ADDRESS_NAMES_IN_THE_APP is true (src/film/settings.ts), which waits for the app to carry them.

import { cueFrame, shotAt } from './timeline';
import { motionBars } from './moves';
import { shotState } from './shots';
import { BARE_WORLD, CLOSE_VIEW_SHARE, CLOSE_VIEW_WORDS, HAND_SCRIPT_IN_THE_APP, INTERFACE_LEAVES, INTERFACE_RETURNS, OPENING_STARTS } from './settings';
import { closeViewAt } from './shots/closeups';
import { openingShare } from './shots/street';

const BEATS_PER_BAR = 4;
const round = (value: number) => Math.round(value * 1000) / 1000;

export interface CaptureNames {
  /** The beat of the app's first-launch opening the frame stands on, while it plays from `opens:arrive` (`openingBeat`); else null. */
  opening: number | null;
  /** True where the world's own close view draws the frame (`diag=closeup`): the close shots of one kind. */
  closeView: boolean;
  /** How far the app's own close view has travelled (`closeup=<share>`, Q47), 1 the close-up to 0 the screen's own frame: the opening, bars 1 to 8. Null where the close view is whole or there is none. */
  closeShare: number | null;
  /** True where the cut list asks for no interface (the close-ups). */
  noInterface: boolean;
  /** How far the interface has come back on the way back (INTERFACE_RETURNS), over 0 and under 1; null where it is whole or there is none. The app forms its glass and icons by it (`ui=<share>`). */
  interfaceShare: number | null;
  /** Hours the hour ring stands ahead of now; null when it stands on now. */
  ahead: number | null;
  /** The control touched and the touch's state, in the words of src/app/address.ts; null when nothing is touched. */
  touch: { control: 'ring' | 'now'; state: 'down' | 'drag' | 'up' } | null;
}

/**
 * The beat of the app's first-launch opening shown `beats` film beats after `opens:arrive` (OPENING_STARTS): from
 * `beat` on the cue, evenly to the opening's own beat `joins` on the film's beat `joins`, and one to one from there.
 * Never falls. Pure.
 */
export function openingBeat(beats: number): number {
  const { beat, joins } = OPENING_STARTS;
  return beats >= joins ? beats : beat + (Math.max(0, beats) * (joins - beat)) / joins;
}

/** The share of the app's own close view asked for the frame's kind (CLOSE_VIEW_SHARE); null where the close-up is asked whole or there is no close view. */
function kindShare(frame: number): number | null {
  if (!closeViewAt(frame)) return null;
  const kind = shotAt(frame).kind;
  return kind ? CLOSE_VIEW_SHARE[kind] ?? null : null;
}

export function captureNames(frame: number): CaptureNames {
  const state = shotState(frame);
  const arrive = cueFrame('opens:arrive');
  const inOpening = frame >= arrive && frame < cueFrame('hand:close');
  // The ring that closes on NOW before the tap (`gather`) and the letting go of the point (`release`) are the film's only: no control is touched there.
  const touch = state.part === 'hand' && state.layer.touch && state.layer.touch.kind !== 'gather' && state.layer.touch.kind !== 'release' ? state.layer.touch : null;
  return {
    opening: inOpening ? round(openingBeat((motionBars(frame) - motionBars(arrive)) * BEATS_PER_BAR)) : null,
    closeView: closeViewAt(frame) || openingShare(frame) !== null,
    closeShare: openingShare(frame) ?? kindShare(frame),
    noInterface: state.address !== null && (!state.interface || interfaceShown(frame) === 0),
    interfaceShare: state.address !== null && state.interface && interfaceShown(frame) > 0 && interfaceShown(frame) < 1 ? interfaceShown(frame) : null,
    ahead: state.hoursAhead > 0 ? round(state.hoursAhead) : null,
    touch: touch ? { control: touch.kind === 'drag' ? 'ring' : 'now', state: touch.kind === 'drag' ? (frame === cueFrame('hand:close') ? 'down' : 'drag') : 'down' } : null,
  };
}

/** The address of a frame with its capture-only names added, in a fixed order. */
export function withCaptureNames(address: string, frame: number): string {
  const names = captureNames(frame);
  const added: string[] = [];
  if (names.opening !== null) added.push(`opening=${names.opening}`);
  if (names.closeView) added.push(CLOSE_VIEW_WORDS);
  if (names.closeShare !== null) added.push(`closeup=${names.closeShare}`);
  if (names.noInterface) added.push('ui=0');
  else if (names.interfaceShare !== null) added.push(`ui=${names.interfaceShare}`);
  // With the hours handed to the runtime's scripted hand, `ahead=` is left out: the two would add.
  if (names.ahead !== null && !HAND_SCRIPT_IN_THE_APP) added.push(`ahead=${names.ahead}`);
  if (names.touch) added.push(`touch=${names.touch.control},${names.touch.state}`);
  return added.length === 0 ? address : `${address}${address.includes('?') ? '&' : '?'}${added.join('&')}`;
}

/**
 * How much of the app's interface the film lets through on a frame, 0 to 1: none where the cut list asks for none,
 * all elsewhere; in the dive (INTERFACE_LEAVES) a swell down that ends on the cue, and none from there; on the way
 * back (INTERFACE_RETURNS) a swell from the cue over its beats. Pure.
 */
export function interfaceShown(frame: number): number {
  const state = shotState(frame);
  if (state.address === null || !state.interface) return 0;
  // LAB, street-free (D1815, D1816): from the last kick the interface leaves by the app's own `unform` (`ui=<share>`);
  // the share stops just over 0, so the app is not asked to change `ui` itself on the way (settings: INTERFACE_RETURNS).
  const last = cueFrame('return:hand');
  if (frame >= last) {
    const left = Math.max(1 - ((motionBars(frame) - motionBars(last)) * BEATS_PER_BAR) / BARE_WORLD.leavesBeats, 0);
    return Math.max(BARE_WORLD.share, round(left * left * (3 - 2 * left)));
  }
  const back = cueFrame(INTERFACE_RETURNS.cue);
  if (frame < back) {
    const gone = cueFrame(INTERFACE_LEAVES.cue);
    if (frame >= gone) return 0;
    const left = Math.min(((motionBars(gone) - motionBars(frame)) * BEATS_PER_BAR) / INTERFACE_LEAVES.beats, 1);
    return round(left * left * (3 - 2 * left));
  }
  const t = Math.min(((motionBars(frame) - motionBars(back)) * BEATS_PER_BAR) / INTERFACE_RETURNS.beats, 1);
  return round(t * t * (3 - 2 * t));
}
