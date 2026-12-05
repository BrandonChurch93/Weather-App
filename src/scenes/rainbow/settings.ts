// Named settings of the `rainbow` stand-in stage: the sizes of its own boxes
// that no config key gives. Starting numbers, chosen by eye on the three Now
// pictures; none is measured. They go when the built parts bring their own shapes.

/** The rain's box under the sculpture: its width and depth as shares of the sculpture's. */
export const RAIN_WIDTH_SHARE = 0.5;
export const RAIN_DEPTH_SHARE = 0.25;

/**
 * The sculpture's height as a share of its width: one real size on the three
 * layouts (the lead's ruling D53, MOTION 12.15 `rigid-glass`). The three boxes
 * of MOTION 12.2 ask 0.610, 0.627 and 0.625; this is the share that makes the
 * largest miss against them smallest (3.0 CSS px at the top on desktop and
 * iPad, under 2 on iPhone).
 */
export const SCULPTURE_HEIGHT_SHARE = 0.618;
