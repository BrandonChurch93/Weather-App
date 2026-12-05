// One function for the whole body: the state of a film frame, from the part
// that holds it (the lead's D29).

import { partAt } from '../timeline';
import type { ShotState } from './common';
import { shotState as street } from './street';
import { shotState as home } from './home';
import { shotState as opens } from './opens';
import { shotState as hand } from './hand';
import { shotState as sizes } from './sizes';
import { shotState as tour } from './tour';
import { shotState as desk } from './desk';
import { shotState as closeups } from './closeups';
import { shotState as back } from './return';

export const SHOT_STATES: Readonly<Record<string, (frame: number) => ShotState>> = { street, home, opens, hand, sizes, tour, desk, closeups, return: back };

/** The state of body frame `frame`: the app's address, the camera's move and the film's layer. */
export function shotState(frame: number): ShotState {
  const part = partAt(frame);
  const found = SHOT_STATES[part.id];
  if (!found) throw new Error(`The film has no shots for the part ${part.id}.`);
  return found(frame);
}

export type { ShotState, FilmLayer, FilmCamera, Rect, StreetFrame } from './common';
export { streetFrame } from './street';
export { promptState, promptClock, type PromptState } from './prompt';
