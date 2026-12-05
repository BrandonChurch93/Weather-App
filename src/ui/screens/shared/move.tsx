// What a screen's parts show of the move the frame is in (kit/spec/MOTION.md 9; `props.move`): how much of a
// part is there at this instant. A pure function of the move, so a frame of a move is the same frame however it
// was reached; no part keeps a timer or a transition of its own.
//
// Type is not glass. Where glass arrives by `form` (vapour gathers, then the glass clears), the type that sits
// on it comes up as the glass clears: over the second half of the window. Where it leaves by `unform`, the type
// goes as the glass clouds over: over the first half. START, a reading: the kit says so of
// the Warning sheet (8.4, "the sheet's text fades up over the second beat") and gives no other rule for type.
import type { ReactNode } from 'react';
import type { MoveNow } from '../../../motion';
import type { Route, ScreenPart, ScreenProps } from '../contract';

/** The screens whose numbers are the place's: a change of place fades them. On the others (the Map, Places, Search, Storm, Warning, Sources) the parts stay. */
const OF_THE_PLACE: readonly Route[] = ['now', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon'];

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

/** A traveller's state by name, with the word the move gives it. */
function traveller(move: MoveNow, name: string): { share: number; clearing: number; word: string } | null {
  const spec = move.move.travels.find((one) => one.name === name);
  const state = move.state.travels.find((one) => one.name === name);
  if (!spec || !state) return null;
  // `form`: the glass's own clearing where the move gives it, else the second half of the window.
  return { share: clamp01(state.share), clearing: clamp01(state.glass ? state.glass.glass : 2 * state.share - 1), word: spec.word };
}

/** The two ends of a move as a screen needs them, and the one being drawn. */
type Ends = Pick<MoveNow['from'], 'route' | 'place'>;

/**
 * How much of the part is there, 0 to 1, in the frame being drawn. `drawn` is the address the screen is drawn
 * for: in capture the interface stands on the address the move leaves until its half and on the one it arrives
 * at from there (src/app/main.tsx, `setMove`), so a screen is asked for both sides and each fades its own way.
 * 1 with no move, and for every move that changes nothing a screen draws (the kind, the hour, the Map's layer,
 * a size, a hover).
 *
 * - Screen to screen, 1 bar: the screen left goes as its glass clouds over (beat 1), the one arrived at comes
 *   up as its glass clears (beat 4).
 * - Instrument to instrument, 2 beats: the old page goes through beat 1, the new comes through beat 2.
 * - Search's list and the Warning's sheet, 2 beats: their type comes up over the second beat and goes over the
 *   first; the screen under them stays.
 * - Place to place, 1 bar: the numbers of the place left go through beat 2 and those of the new place come up
 *   through beat 3, as its glass clears. Only on the screens whose numbers are the place's.
 * - Reduced motion, the 1-beat fade: out over the first half, in over the second, with no order.
 * The opening is not a move a screen reads: the frame brings a screen's parts in itself (`ScreenPart.arrives`,
 * `props.opening`).
 */
export function partShown(move: MoveNow | null | undefined, drawn?: Ends | null): number {
  if (!move || move.state.done || !move.state.running) return 1;
  const routes = move.from.route !== move.to.route;
  const places = move.from.place !== move.to.place;
  // The side being drawn: the one the move leaves only where the address says so.
  const leaving = drawn ? (routes ? drawn.route === move.from.route : places ? drawn.place === move.from.place : false) : false;
  const route = leaving ? move.from.route : move.to.route;

  const fade = traveller(move, 'fade');
  if (fade) {
    if (!routes && !(places && OF_THE_PLACE.includes(route))) return 1;
    return leaving ? 1 - clamp01(2 * fade.share) : clamp01(2 * fade.share - 1);
  }
  if (routes) {
    // The rest of the two screens: the move forms one and unforms the other (going back swaps them).
    for (const rest of ['new-rest', 'old-rest']) {
      const one = traveller(move, rest);
      if (one && one.word === (leaving ? 'unform' : 'form')) return one.clearing;
    }
    // A list or a sheet over a screen: only its own type comes and goes.
    const list = traveller(move, 'search-list');
    if (list) return route === 'search' ? list.clearing : 1;
    const sheet = traveller(move, 'warning-sheet');
    if (sheet) return route !== 'warning' ? 1 : leaving ? 1 - clamp01(2 * sheet.share) : clamp01(2 * sheet.share - 1);
    // Instrument to instrument.
    const goes = traveller(move, 'old-clouds-over');
    const comes = traveller(move, 'new-clears');
    if (goes && comes) return leaving ? 1 - goes.share : comes.share;
    return 1;
  }
  if (places && OF_THE_PLACE.includes(route)) {
    const numbers = traveller(move, 'numbers');
    const clears = traveller(move, 'new-glass-clears');
    if (leaving) return numbers ? 1 - numbers.share : 1;
    return clears ? clears.share : 1;
  }
  return 1;
}

/** One part's content, with how much of it is there. The box is always drawn, so nothing inside is made again when a move starts or ends. */
function Shown({ shown, inControl, children }: { shown: number; inControl: boolean; children: ReactNode }) {
  // Inside a control (the frame draws the part as a button) the box is a span; elsewhere a div, so a heading may sit in it.
  const Box = inControl ? 'span' : 'div';
  return (
    <Box data-shown={shown < 1 ? Math.floor(shown * 1000 + 0.5) / 1000 : undefined} style={{ display: 'block', width: '100%', height: '100%', opacity: shown < 1 ? shown : undefined }}>
      {children}
    </Box>
  );
}

/** The screen's parts as the move has them. Every screen hands its list through this. */
export function inMove(props: ScreenProps, parts: ScreenPart[]): ScreenPart[] {
  const move = props.move ?? null;
  return parts.map((part) => ({ ...part, content: <Shown shown={partShown(move, props.address)} inControl={part.press !== undefined}>{part.content}</Shown> }));
}

/** A screen whose parts follow the move. */
export function moved<T extends { parts(props: ScreenProps): ScreenPart[] }>(screen: T): T {
  return { ...screen, parts: (props: ScreenProps) => inMove(props, screen.parts(props)) };
}
