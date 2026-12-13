// Named settings of the `storm` stand-in stage. The slab's height and turn
// and the rod's width are read off kit/spec/MOTION.md 12.8 and the table of
// 12.6, which give them no config key; the rest are starting numbers.

import type { Layout } from '../../core/config';

/** The slab's top face over the resting water, metres (MOTION 12.8). */
export const SLAB_TOP_M = 0.03;
/**
 * The slab is a piece of the map and is not square to the frame (MOTION 12.8): "its near edge falls to the right by about 4 degrees
 * on desktop and on iPad (93 px across the frame on desktop, 80 on iPad)". That is the fall SEEN, in px across the frame; it is not
 * the turn in the world. (Until Dec 6, 2026 this file turned the slab 4 degrees in the world, which is seen as about 30 px across
 * the Desktop frame: a misreading, mended under the lead's ruling a of 6:14 AM MT.)
 *
 * The lead's ruling 1 of Dec 6, 2026, 7:35 AM MT: the slab is ONE box (rigid glass, SP35), and its lie, where it is placed and how
 * far it is turned, is set per layout, as a camera is. The eye reads the near edge, so on each layout the near edge of the top face
 * is laid on that layout's own picture, and the far edge is what the one rigid box then gives.
 *
 * The rows the top face's two long edges cross the frame's left and right columns on, CSS px, MEASURED with a grid on the approved
 * 13 Storm of each layout at full size: Desktop about 3 px either way, iPad about 4, iPhone about 6 (its near edge is the map's
 * broken coast and the row is a line laid through it). The kit's 93 and 80 px are starting numbers read by eye; these are the
 * pictures' own (Desktop 99, iPad 84).
 */
export const SLAB_ROWS: Readonly<Record<Layout, { near: readonly [left: number, right: number]; far: readonly [left: number, right: number] }>> = {
  desktop: { near: [649, 748], far: [447, 482] },
  ipad: { near: [608, 692], far: [422, 458] },
  iphone: { near: [641, 671], far: [426, 423] },
};
/**
 * The one box's depth, metres, near edge to far edge square to them. FITTED: with each layout's near edge on its picture, the depth
 * at which the far edge's misses on the layouts of `SLAB_DEPTH_FITTED_ON`, at the frame's two side columns, are least by squares,
 * to a centimetre (`tests/map-slab.test.ts` holds it to that). Desktop and iPad share the make (the lead's ruling 1); iPhone takes
 * the same box and what it gives.
 */
export const SLAB_DEPTH_FITTED_ON: readonly Layout[] = ['desktop', 'ipad'];
export const SLAB_DEPTH_M = 3.4;
/** The step the depth is fitted to, metres. */
export const SLAB_DEPTH_STEP_M = 0.01;
/**
 * The slab's width as a multiple of the widest frame at its far edge on the axis, so both side edges cut it on every layout of
 * `SLAB_LAYOUTS` however it is turned (the sculpture's axis is not the frame's middle column on Desktop and iPad).
 */
export const SLAB_OVERRUN = 2;
export const SLAB_LAYOUTS: readonly Layout[] = ['desktop', 'ipad', 'iphone'];

/**
 * The rod's top mark, feet (SCREENS, the Storm page: the rod is marked 10,000 to 50,000 ft; approved 13). The rod's height
 * (config `camera.heroes.rod.heightM`) over this is the stage's measure of the storm, and of the ground under it (./land.ts).
 */
export const ROD_TOP_FT = 50_000;

/** The rod's width in metres: 27 CSS px seen on desktop at 1.06 m (MOTION 12.6). */
export const ROD_WIDTH_M = 0.027;
/**
 * The rod's marks (kit/spec/SCREENS.md section 4 and R28, the same rule the Storm page's type is placed by, held equal to it by
 * `tests/stage-rod.test.ts`): the rod's foot is 0 ft and its top the storm's top (`storm.top`, feet); a mark at the top, then one
 * at every `ROD_MARK_STEP_FT` under it down to the first, without a round mark closer than `ROD_MARK_CLEAR_FT` to the top. The
 * stage hands them on the rod as `values.marks`, heights as shares of the rod's height from its foot, rising. No value, no marks.
 */
export const ROD_TOP_VALUE = 'storm.top';
export const ROD_MARK_STEP_FT = 10000;
export const ROD_MARK_CLEAR_FT = 4000;

/**
 * The sculpture, a named stand-in in three boxes of the one part (the lead's ruling c of 6:14 AM MT, Dec 6, 2026): the anvil top,
 * the tower under it and the base disc, by the footprint of the approved picture, so that air shows where the picture has air.
 * Each box's width is a share of the sculpture's width and its height a share of the sculpture's height, top to bottom; the three
 * heights add to 1.
 *
 * Rigid glass (SP35): Desktop and iPad share one make, and iPhone has its own (the lead's ruling 4 of 7:35 AM MT, Dec 6, 2026: the
 * picture wins, and the pin's makes give iPhone its own make).
 *
 * `SCULPTURE_MAKE_WIDE`, MEASURED on Desktop 13 at full size with a grid, about 4 px either way: the whole 592 px wide (571 to 1163)
 * and 444 tall (133 to 577); the top its whole width over rows 133 to 258; the tower about 180 px wide (742 to 925 at its head, 770
 * to 905 at its waist) over rows 258 to 535; the base disc about 240 px wide (720 to 960) over rows 535 to 577.
 *
 * `SCULPTURE_MAKE_IPHONE`, MEASURED on iPhone 13 Storm and iPhone 14 Warning (the one cloud, the same rows on both; the sheet cuts
 * 14 from row 375) at full size with a grid, about 4 px either way: the whole 268 px wide (22 to 290) and 275 tall (234 to 509);
 * the top its whole width, its crown at row 232 and its lobes' under side at about 320; the tower 95 px wide at its head (105 to
 * 200 at row 330), 80 at its waist (113 to 193 at row 400) and 61 at its foot (122 to 183 at row 480), over rows 320 to 486; the
 * base disc 106 px wide (101 to 207) over rows 485 to 507. So the top is a taller share of the whole than on Desktop and the tower
 * a shorter one: the low wide mushroom of the phone's picture.
 */
export interface SculptureBox { readonly name: 'top' | 'tower' | 'base'; readonly widthShare: number; readonly heightShare: number }
export const SCULPTURE_MAKE_WIDE: readonly SculptureBox[] = [
  { name: 'top', widthShare: 1, heightShare: 0.28 },
  { name: 'tower', widthShare: 0.3, heightShare: 0.625 },
  { name: 'base', widthShare: 0.405, heightShare: 0.095 },
];
export const SCULPTURE_MAKE_IPHONE: readonly SculptureBox[] = [
  { name: 'top', widthShare: 1, heightShare: 0.312 },
  { name: 'tower', widthShare: 0.3, heightShare: 0.604 },
  { name: 'base', widthShare: 0.396, heightShare: 0.084 },
];
export const SCULPTURE_BOXES: Readonly<Record<Layout, readonly SculptureBox[]>> = { desktop: SCULPTURE_MAKE_WIDE, ipad: SCULPTURE_MAKE_WIDE, iphone: SCULPTURE_MAKE_IPHONE };
/**
 * What the sculpture's three boxes are named by, before the piece's own name: one word where two layouts share a make, another
 * for iPhone's (the lead's ruling of Dec 7, 2026, 11:29 PM MT). So a step of size between the two makes is the one leaving and
 * the other arriving, each whole in its own boxes, and never one object whose box glides from the one make to the other: the
 * tower's meshes are made to their boxes (src/world/stage/tower.ts), and a box between the two was a new tower every frame.
 * Between the two the tower clouds over and clears into the other make, as in a change of kind (kit/spec/MOTION.md 12.8
 * SP33, line 1460): the mover's pair of makes (src/motion/travellers.ts, `MAKES`, which names these two words).
 */
export const SCULPTURE_ID: Readonly<Record<Layout, string>> = { desktop: 'storm.sculpture', ipad: 'storm.sculpture', iphone: 'storm.sculpture.iphone' };

/** A sculpture box's depth, and the rain curtain's width and depth, as shares of the sculpture's width (the box's own for its depth). */
export const SCULPTURE_DEPTH_SHARE = 0.5;
export const CURTAIN_WIDTH_SHARE = 0.5;
export const CURTAIN_DEPTH_SHARE = 0.25;

/**
 * The curtain's rain rate, `values.rateMmH` on `storm.curtain`: A NAMED STAND-IN (the lead's ruling 1 of Dec 6, 2026, 8:43 AM MT).
 * The aim is the kit's own source (kit/spec/MOTION.md 2.2, line 189, and kit/spec/DATA.md 4.4): the map's rain field at the storm's
 * point, 38.0 mm/h at Atlanta's storm at the showcase moment (MEASURED on the shipped field, Dec 6, 2026), told by a value
 * `storm.rain`. No value states a rate today, so until one does the curtain takes the config's rate of this kind, the Storm
 * sculpture's relative (MOTION 8.3): `kinds.thunderstorm.rateMmH`. It is not the kind in view's rate, which is Denver's air.
 */
export const CURTAIN_RATE_KIND = 'thunderstorm';

/**
 * THE HURRICANE ON THE STORM PAGE, a first form (Dec 11, 2026; the lead's order of 4:12 PM MT, (5); Brandon's order of that day: the
 * missing parts first, each as a first form that runs). With the kind `hurricane` in view the page said HURRICANE WARNING, Miami, and
 * showed the thunderstorm's tower. Now the glass spiral of Now's hurricane (the part `hurricane-spiral`, src/world/glass/hurricane.ts,
 * with the vapour's bands that ride it) stands upright on the sculpture's axis, facing the camera as on Now, in the place of the three
 * boxes of the tower: `widthShare` of the sculpture's width wide, its height its width times Now's own share
 * (src/scenes/hurricane/settings.ts, `SCULPTURE_HEIGHT_SHARE`) but no taller than the tower's whole height, its foot where the dish's
 * is, `depthShare` of its width deep. The rod, the slab and the curtain of rain stay. Starting numbers set by eye on one still a
 * layout; no approved picture shows a hurricane on Storm.
 */
export const STORM_HURRICANE = { kind: 'hurricane', id: 'storm.hurricane', part: 'hurricane-spiral', widthShare: 1, depthShare: 0.5 } as const;

/**
 * THE STORM ON A SHORT PHONE (`stormFraming`, ./framing.ts; KEEPER's, Dec 12, 2026, the stage's row (b) by the lead's ruling of
 * 2:13 PM MT: "Storm's tower on the heading at 393x660 and 360x640"), rows of the 393 x 852 iPhone reference frame.
 * THE ROOM, `topPx` to `footPx`: under the heading, over the facts. The heading block stands from row 119 to row 189 on the
 * reference frame (src/ui/screens/storm.tsx: its top at 120, its block 69.8 px from 1 px over it; its lines keep their places with
 * a line left out, and a data note stands on its last line) and the facts' labels begin at row 713.5 (their top at 715.5, the
 * block from 2 px over it). With the room a mark keeps from type, 12 px: 201 and 701.
 * THE BAND is not here: it is the config's own, from the sculpture's seen top to the rod's foot on the slab
 * (`camera.screens.storm.iphone`: `box.y0` 234 and `contactY` 533; the rod's top mark stands at 241.85 with half a line, 234.7).
 * `leastShare`: the picture is never smaller than this share of its reference size (the instruments' own, ../instruments.settings.ts).
 * MEASURED before, by the page's own sums at the fitted framing (the reference picture's middle on the frame's): at 393 x 660 the
 * sculpture's top stood at row 138 and at 360 x 640 at row 128, with the heading's foot at row 150 on a frame with no top inset.
 * NOT KNOWN TO THE WORLD: the frame's top inset. A frame with none has its heading 40 px higher than the room's top says, so the
 * tower stands that much clearer of it than it must; the room is the reference's own and never too large.
 */
export const STORM_PHONE_ROOM = { topPx: 201, footPx: 701, leastShare: 0.35 } as const;
