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
