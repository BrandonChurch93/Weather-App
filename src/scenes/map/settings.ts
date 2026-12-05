// Named settings of the `map` stand-in stage. The figures marked MOTION are
// read off kit/spec/MOTION.md 12.7, which gives them no config key; the rest
// are starting numbers, none measured.

import type { Layout } from '../../core/config';

/** The slab's depth, north to south, as a share of its width coast to coast (MOTION 12.7: a top face about 415 px deep under a camera looking down 45 degrees). */
export const SLAB_DEPTH_SHARE = 0.47;
/** The slab's thickness in metres: a near wall of 15 to 20 px on desktop (MOTION 12.7). It stands on the resting water's level. */
export const SLAB_THICK_M = 0.07;
/** The slab's far edge falls to the right by about 25 px in 400 (MOTION 12.7): the map's own turn, not a roll of the camera. */
export const SLAB_TURN_DEG = -4;

/**
 * Where Denver stands on the slab: its share of the way from the west coast
 * to the east, and from the north edge to the south. With the depth above,
 * fitted to the rows of the slab's box on the desktop and iPad pictures
 * together; the two pictures do not agree on one slab closer than about 20 px.
 */
export const DENVER_ON_SLAB = { east: 0.34, south: 0.42 } as const;

/** The column where Denver is seen on the reference frame, CSS px: read on iPhone (MOTION 12.7); on the others it follows from the slab's seen box. */
export const DENVER_SEEN_X: Readonly<Record<Layout, number | null>> = { desktop: null, ipad: null, iphone: 196 };

/** The glass cloud over Denver: how high its box hangs over the slab, and its height and depth as shares of its width. */
export const CLOUD_OVER_SLAB_M = 0.12;
export const CLOUD_HEIGHT_SHARE = 0.45;
export const CLOUD_DEPTH_SHARE = 0.5;
