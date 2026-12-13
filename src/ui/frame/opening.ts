// The opening on the interface (kit/spec/MOTION.md 9.3; kit/spec/SCREENS.md R47): the place and the
// temperature stand from the first frame; the rest arrives a quarter beat apart in the order condition,
// readings, hours, week, the tab pill last. The runtime owns the beats (`drawn.info().opening.parts`, each a
// share from 0 to 1); this file only says which share a part of a screen follows.
//
// START: a part of type arrives by its share as its strength (a fade). The kit gives `form` for glass and no
// separate rule for type.

import type { OpeningPartName, OpeningView, ScreenPart } from '../screens/contract';

/** What is read of a part: its name, its group and the arrival it names. */
export type ArrivingPart = { name: string; group?: string; arrives?: ScreenPart['arrives'] };

/** The arrival a part follows: the one it names, else by its group and its name; null when it stands from the first frame. */
export function arrivalOf(part: ArrivingPart): OpeningPartName | null {
  if (part.arrives) return part.arrives;
  if (part.group === 'hours' || part.name.startsWith('hour:') || part.name === 'own:hours' || part.name === 'own:now-mark') return 'hours';
  if (part.group === 'days' || part.name.startsWith('day:')) return 'week';
  if (part.name.startsWith('reading:') || part.name === 'own:readings') return 'readings';
  return null;
}

const clamp01 = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 1);

/** How far a part of a screen has arrived, 0 to 1; 1 when no opening runs. */
export function arrivedShare(part: ArrivingPart, opening: OpeningView | null | undefined): number {
  if (!opening) return 1;
  const arrival = arrivalOf(part);
  return arrival === null ? 1 : clamp01(opening.parts[arrival]);
}

/**
 * WHAT IS NOT SEEN TAKES NO FINGER (the lead's D656, Dec 12, 2026): while the opening runs, or is held behind the
 * cover before its first frame, a part that has not arrived is drawn at a strength under this and is inert: a visitor
 * cannot aim at what is not drawn, and a tap on bare sky must not turn the page. From this strength up it answers.
 */
export const UNSEEN_BELOW = 0.5;

/**
 * Whether a part drawn at `opacity` (its own inline strength as the page wrote it; '' where it stands whole) is
 * inert: only while an opening runs, and only under `UNSEEN_BELOW`. A fade of a move is not the opening's: there the
 * part keeps its finger and the focus it holds. Pure.
 */
export function unseenInOpening(opacity: string, openingRuns: boolean): boolean {
  if (!openingRuns || opacity === '') return false;
  const strength = Number(opacity);
  return Number.isFinite(strength) && strength < UNSEEN_BELOW;
}

/** How far the frame's own controls have arrived: with the tab pill, the last. */
export function controlsShare(opening: OpeningView | null | undefined): number {
  return opening ? clamp01(opening.parts['tab-pill']) : 1;
}

/** The runtime's read, checked, as the screens take it; null when no opening runs or the read is not one. */
export function openingView(read: unknown): OpeningView | null {
  if (typeof read !== 'object' || read === null) return null;
  const { state, parts, numbers, words } = read as Record<string, unknown>;
  if ((state !== 'opening' && state !== 'first-open') || typeof parts !== 'object' || parts === null) return null;
  const from = parts as Record<string, unknown>;
  const share = (name: OpeningPartName) => (typeof from[name] === 'number' ? clamp01(from[name] as number) : 1);
  return {
    state,
    parts: { condition: share('condition'), readings: share('readings'), hours: share('hours'), week: share('week'), 'tab-pill': share('tab-pill') },
    numbers: numbers !== false,
    words: words === true,
  };
}
