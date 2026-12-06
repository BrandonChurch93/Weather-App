// The land's named settings (kit/03-METHOD.md part 13). Each is a start, tuned by the pictures; none is a config key.

/** METHOD 13: the relief is raised this many times over the land's own east to west scale. */
export const RELIEF_TIMES = 30;

/** The mesh's lattice: one node every this many texels of the country's 2048 x 1206 picture. */
export const MESH_STEP_TEXELS = 2;

/** How far under the resting water the slab's foot lies, metres, so its wall meets the sea with no gap under a wave's trough. */
export const FOOT_UNDER_M = 0.02;

/**
 * The bevel at the coast: the top falls by `dropM` over `widthM` in from the outline (a round-over that ends level), so the
 * straight wall begins `dropM` under the land's own height at the coast.
 */
export const BEVEL = { widthM: 0.007, dropM: 0.006 } as const;

/** A state line: a groove `depthM` deep at its middle and `halfWidthM` to each side, with round shoulders. */
export const GROOVE = { halfWidthM: 0.0042, depthM: 0.0016 } as const;

/** A lake: a flat at its own level (the bake lays it), sunk by `sinkM` with a shore `shoreM` wide, so the shore catches the light. */
export const LAKE = { sinkM: 0.0008, shoreM: 0.003 } as const;

/** The radius the glass is told for a face it should read as flat (a slab's face, not a ball's): the family's own figure. */
export const FLAT_RADIUS_M = 100;

/** How the slab is dressed: one solid of cast glass at the full grade. */
export const LAND_GLASS = { body: 'solid', grade: 'full' } as const;

/** The addresses of the baked files, from the app's own address (public/land/ in the repo). */
export const LAND_FILES = { sheet: 'land/land.json', folder: 'land/' } as const;
