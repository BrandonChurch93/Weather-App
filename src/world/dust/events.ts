// Dust's two events as the dust's parts read them (MOTION 3.15, Events: `gust`, x 1.5 for 3 beats, the plume lengthens;
// `lull`, x 0.5 for 4 beats, the glass shows clear). A first form. The stream is a loop of whole pattern lengths and the
// grains are slots, and a drawer keeps nothing from frame to frame, so an event may not leave the stream at a place the
// cycle alone would not give: over its whole length an event carries the stream a WHOLE number of pattern lengths (of ways,
// for the grains) more or fewer, the nearest to what its speed asks, and so the frame after it is the frame the cycle gives.
// Pure: the frame's running events in, numbers out.
import { MOTION } from '../shared/motion';
import { DUST_EVENTS } from './settings';

type Running = { name: string; share: number; waiting?: boolean };
type Form = { speed: number; beats: number; ease: number };

const unit = (x: number): number => Math.min(Math.max(Number.isFinite(x) ? x : 0, 0), 1);
const smooth = (x: number): number => { const u = unit(x); return u * u * (3 - 2 * u); };
/** The smooth step's own sum from 0 to u. */
const summed = (u: number): number => u * u * u - 0.5 * u * u * u * u;

/** How strongly an event stands at a share of its length: it rises over `ease` of it, holds, and falls over `ease`. */
export function eventStands(share: number, ease: number): number {
  const s = unit(share);
  return smooth(s / ease) * smooth((1 - s) / ease);
}

/** The share of an event's whole extra way that is gone at a share of its length: the sum of `eventStands`; 0 at its start, 1 at its end, level at both. */
export function eventGone(share: number, ease: number): number {
  const s = unit(share), whole = 1 - ease;
  const at = s < ease ? ease * summed(s / ease) : s <= 1 - ease ? 0.5 * ease + (s - ease) : whole - ease * summed((1 - s) / ease);
  return at / whole;
}

/**
 * The whole lengths an event adds to a stream that goes `count` whole lengths a cycle (fewer where it is a lull): the nearest
 * whole number to what its speed asks over its beats, and never so many fewer that the stream would run backward at the
 * event's slowest instant.
 */
export function eventWhole(count: number, form: Form): number {
  const loops = form.beats / (MOTION.loopBars * MOTION.beatsPerBar), want = (form.speed - 1) * loops * count;
  let whole = Math.sign(want) * Math.round(Math.abs(want));
  while (whole < 0 && count + whole / ((1 - form.ease) * loops) < 0) whole++;
  return whole === 0 ? 0 : whole;
}

export interface DustEventsNow {
  /** How much longer the plume stands, as a share of its length (0: as the wind alone gives it). */
  plume: number;
  /** The share of the dust on the glass that is gone (0: none). */
  clear: number;
  /** How much more dust runs, as a share of it (0: as the wind alone gives it). */
  more: number;
  /** The share of a running lull's length that is gone (0: none runs). */
  through: number;
  /** How many lengths ahead of the cycle's own place a stream of `count` whole lengths a cycle stands (behind where less than 0). */
  ahead: (count: number) => number;
}

/** What the frame's running events ask of the dust. Under reduced motion no gust is read (MOTION 3.15), should one be given. */
export function dustEvents(events: readonly Running[] | undefined, reducedMotion: boolean): DustEventsNow {
  const E = DUST_EVENTS, running = (events ?? []).filter((event) => !event.waiting && (event.name === E.lull.name || (event.name === E.gust.name && !reducedMotion)));
  let plume = 0, clear = 0, more = 0, through = 0;
  for (const event of running) {
    if (event.name === E.gust.name) { const stands = eventStands(event.share, E.gust.ease); plume = Math.max(plume, E.gust.plume * stands); more = Math.max(more, E.gust.more * stands); }
    else { clear = Math.max(clear, E.lull.clear * eventStands(event.share, E.lull.ease)); through = Math.max(through, unit(event.share)); }
  }
  const ahead = (count: number): number => running.reduce((sum, event) => {
    const form = event.name === E.gust.name ? E.gust : E.lull;
    return sum + eventWhole(count, form) * eventGone(event.share, form.ease);
  }, 0);
  return { plume, clear, more, through, ahead };
}
