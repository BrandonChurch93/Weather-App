// NOTHING OF A LAYER CHANGES HANDS IN ONE FRAME (a first form, Dec 11, 2026; the lead's order of 2:25 PM MT: every move
// that still cuts in one frame). The Map's layers were told to the land by one word of the slab, which changes whole on
// the frame a visitor picks another layer: the Temperature's colour and the Wind's marks came and went in that frame.
// A cross is a share that goes toward 1 while its thing is shown and toward 0 while it is not, `lengthBars` of the
// motion's own time from end to end, eased; the frame's motion time alone moves it (no clock). The first frame a cross
// sees, a frame that is told `atOnce` (a capture page, whose one frame is whole) and a frame whose time went back are
// whole at once.

/**
 * A cross: `(shown, bars, atOnce)` gives the share to draw at, 0 to 1. `shown` may be a share of its own (the number the
 * stage glides over a move, src/scenes/map/land.ts `mapNumber`): the cross then follows it, never faster than its own
 * pace, and IS it on a frame told `atOnce`, so a capture page's frame is the move's own and the same drawn alone.
 */
export function crossOf(lengthBars: number): (shown: boolean | number, bars: number, atOnce: boolean) => number {
  let at: number | null = null, last = 0;
  return (shown, bars, atOnce) => {
    const to = typeof shown === 'number' ? Math.min(1, Math.max(0, shown)) : shown ? 1 : 0, step = (bars - last) / lengthBars;
    at = at === null || atOnce || !(step >= 0) ? to : to > at ? Math.min(to, at + step) : Math.max(to, at - step);
    last = bars;
    return at * at * (3 - 2 * at);
  };
}

/**
 * BETWEEN TWO HOURS. The Map's slab carries the hours the time bar stands past now (`hours`, src/scenes/map/index.ts), a number
 * the stage glides through a step's move. What is read by the whole hour (the Temperature picture, the Wind's marks) is then
 * the hour left's and the hour asked's, each by its share of the way: `lo` and `hi` are the two whole hours, `share` how far
 * from `lo` to `hi` the slab stands (0 on a whole hour, where the two are one).
 */
export function hourSpan(object: { values?: Record<string, unknown> }): { lo: number; hi: number; share: number } {
  const past = object.values?.hours, hours = typeof past === 'number' && Number.isFinite(past) ? past : 0, lo = Math.floor(hours);
  return { lo, hi: Math.ceil(hours), share: hours - lo };
}

/** The slab as it stands at a whole hour: itself where that is its hour (or it has none and the hour is now), else a copy with that hour alone changed. */
export function atHour<T extends { values?: Record<string, unknown> }>(object: T, hour: number): T {
  const past = object.values?.hours;
  if (past === hour || (hour === 0 && typeof past !== 'number')) return object;
  return { ...object, values: { ...object.values, hours: hour } };
}

/**
 * HOW MUCH OF THE LAND IS HERE BY THE STAGE'S WORD (a first form, Dec 11, 2026; the lead's order of 4:41 PM MT: "the Storm
 * page's slab and the land's arrivals"). In a move between two screens the stage hands the slab of the screen left with an
 * arrival that leaves (`unform`) and the slab of the screen arrived at with one that comes (`form`); the land read neither
 * and stood whole until the frame it was gone, and whole from the frame it was there: MEASURED on Map to Storm, one frame
 * at the move's half. The share is the land's rise: 1 whole in its place, 0 all of it under the sea (`comeDropM`), so it
 * goes down and comes up as a rigid whole (kit/spec/MOTION.md 2.4) and never in one frame. A change under vapour, a fade
 * and no arrival: whole (the fade is the opacity's, not a rise).
 */
export function standsBy(arrival: { way: string; share: number } | undefined): number {
  if (!arrival) return 1;
  const share = Math.min(1, Math.max(0, arrival.share));
  return arrival.way === 'form' ? share : arrival.way === 'unform' ? 1 - share : 1;
}

/**
 * The share of its rise from which the Storm page's top is whole over the water: MEASURED Dec 11, 2026, capture, Desktop,
 * Map to Storm, the top comes out of the sea between 0.875 and 0.9375 bars of the move (the arrival's share 0.75 to 0.875).
 */
export const TOP_OUT_FROM = 0.875;
/**
 * The share of a slab's lines by how far it stands (`standsBy`): the valleys' lines lie on the top and are not cut at the
 * water, so under it they would be threads over the sea. None until the top is out, then grown over what is left of the way.
 */
export function linesBy(stands: number): number {
  return Math.min(1, Math.max(0, (stands - TOP_OUT_FROM) / (1 - TOP_OUT_FROM)));
}
