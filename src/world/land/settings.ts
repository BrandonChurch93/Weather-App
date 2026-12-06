// The land's named settings (kit/03-METHOD.md part 13). Each is a start, tuned by the pictures; none is a config key.

/** METHOD 13: the relief is raised this many times over the land's own east to west scale. */
export const RELIEF_TIMES = 30;

/**
 * The mesh's lattice inland: one node every this many texels of the country's 2048 x 1206 picture. The body is a Large object
 * (kit/03-METHOD.md line 243: at most 120,000 triangles); what the mesh cannot carry at that size is carried by the picture
 * on the top (the normal and the lines).
 */
export const MESH_STEP_TEXELS = 8;

/**
 * The lattice along the coast: `innerTimes` finer than inland (a power of 2), over the bevel and `bandTexels` further in, so
 * the wall follows the shore's line. `rootTimes` (a power of 2): the widest square of the foot, which is flat, in fine nodes.
 */
export const LATTICE = { innerTimes: 4, rootTimes: 64, bandTexels: 0 } as const;

/**
 * The outline is softened under a bell this wide before the mesh is made (texels, about 2.6 km each): a cast coast, not every
 * inlet. At 3 the arm of Cape Cod was lost and Maine's corner fell 4 px short on Desktop; at 1.2 the islands and channels of
 * Puget Sound and the Cape stood as blades of wall a pixel wide (both MEASURED by a look, Dec 6, 2026).
 */
export const SOFTEN = { coastTexels: 2 } as const;

/**
 * The relief's kind (the lead's ruling of 8:36 AM, Dec 6, against Desktop 09): basins flat, ridges narrow and crisp. The top
 * is a broad base (the ground under a bell `baseTexels` wide) kept by `baseShare`, plus the ridges (the ground less itself
 * under a bell `ridgeOverTexels` wide, above `floorM` metres with a knee `kneeM` wide) kept by `ridgeShare` and softened
 * under `ridgeTexels`. The mesh carries the top softened under `meshTexels`. Each is a start, tuned by the pictures; the
 * baked files keep the ground.
 */
export const RELIEF_KIND = { baseTexels: 14, baseShare: 0.35, ridgeOverTexels: 8, ridgeShare: 1.5, floorM: 80, kneeM: 150, ridgeTexels: 1, meshTexels: 3 } as const;

/** The whole reading, as the baked land's samplers take it. */
export const LAND_READING = { ...RELIEF_KIND, coastTexels: SOFTEN.coastTexels } as const;

/**
 * The picture on the top (asked of the glass as `slabTop`): the top's normal and its lines, the country's own size. In the
 * picture a state line is a soft bell `stateTexels` wide and the shore's line a bell `shoreTexels` wide standing
 * `shoreAtTexels` in from the outline, so both are read between texels with no beads; as drawn a line is that bell cut
 * between the two shares of `lineCore` (none under the first, whole over the second). `tilt`: below the first upward part of the mesh's normal a face
 * is not a top, above the second it wholly is.
 * The line carries its own steady pale light and is not lit as relief (the lead's ruling of 8:53 AM, Dec 6): `lineColour` is
 * that light as the display has it (linear, after the exposure, before the tone curve) and `lineShare` how far a line's
 * middle is taken to it.
 * By the approved Desktop 09 and 10 (MEASURED Dec 6, 2026): a state line 1.9 to 2.6 device px wide at half its light, near
 * white (253, 233, 231 of 255 in the rose west; 238, 229, 244 east).
 */
export const TOP_PICTURE = { stateTexels: 1, shoreAtTexels: 1.5, shoreTexels: 0.8, tilt: [0.2, 0.5], lineColour: [6, 5.6, 5.8], lineShare: 0.8, lineCore: [0.5, 0.9] } as const;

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

/**
 * How the slab is dressed: one solid of cast glass at the full grade, a slab between its top and its foot, with the glass's own
 * slab options. Each number is a start from the first look (Dec 6, 2026), to be tuned against Desktop 09:
 * `slabMirror` the least share of the sky's mirror on a face that looks up; `slabFill` the shares of the zenith's and the
 * horizon's light the top scatters; `slabDew` the share of the dome it scatters; `glint` the sun mirrored on the relief, wide
 * and low so a slope turned to a low sun is lit as a face and not as a point; `slabEdge` the light the wall leads out;
 * `slabLine` the two bright lines of the rim.
 */
export const LAND_GLASS = {
  body: 'solid', grade: 'full',
  slabMirror: 0.6, slabFill: [0.2, 0.35, 0], slabDew: 0.1,
  glint: { gain: 3, tight: 5 },
  slabEdge: { share: 0.7, footShare: 0.3, times: 1.5, fill: [11, 0.8, 0] },
  slabLine: { share: 2.5, tilt: 0.5, width: 0.1, footTilt: -0.75, warm: 0.5 },
} as const;

/** The addresses of the baked files, from the app's own address (public/land/ in the repo). */
export const LAND_FILES = { sheet: 'land/land.json', folder: 'land/' } as const;
