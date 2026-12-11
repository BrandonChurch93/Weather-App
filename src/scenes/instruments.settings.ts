// Named settings the instrument pages' stand-ins share. Starting numbers.

import type { Layout } from '../core/config';

/** A stand-in ring's depth as a share of its width. */
export const RING_DEPTH_SHARE = 0.08;

/**
 * The arch's legs and its beam, as shares of the arch's width, and its depth. The leg is MEASURED on approved 07 at the water, about
 * 3 px either way: Desktop 40 and 47 px (left and right) on an arch 714 px wide, iPad 41 and 50 on 728. The pictures see the arch
 * turned, its right leg nearer and so wider; the stand-in faces the camera and has one width, between the two (it was 0.05, 36 px).
 */
export const ARCH_LEG_SHARE = 0.06;
export const ARCH_DEPTH_SHARE = 0.05;
/** The straight pieces the stand-in arch's half ellipse is made of. */
export const ARCH_PIECES = 24;

// The objects of kit/spec/SCREENS.md section 4 staged as named stand-ins (kit/sheets/stage.md section 11). Starting numbers, none measured,
// but the three of R20, which are the ruling's own.

/**
 * Sun: the glass sun's width as a share of the arch's width, and the share of the day it stands at when no value says (the top of its
 * path). Its path is a half ellipse inside the arch: `ARCH_SUN_ACROSS_SHARE` of the arch's half width either way and `ARCH_SUN_UP_SHARE`
 * of the arch's height up from the sun resting on the water. MEASURED on Desktop 07 with a grid, about 10 px either way (the floor round
 * R4 blockout, fault 15): an arch 717 px wide and 385 px high about column 856, the sun 153 px wide with its rays at (1076, 558), which
 * is 0.61 of the half width across and 0.25 of the height up at 0.947 of the day. The width is the sun's with its rays, read again on
 * a grid of 10 px (about 3 px either way): 155 px of 714 on Desktop 07 and 159 of 728 on iPad 07 (its body alone 86); it was 0.2.
 */
export const ARCH_SUN_SHARE = 0.215;
export const ARCH_SUN_NO_VALUE_SHARE = 0.5;
export const ARCH_SUN_ACROSS_SHARE = 0.62;
export const ARCH_SUN_UP_SHARE = 0.39;

/**
 * Wind: the arrow's length and its shaft's thickness as shares of the ring's width, and its head's length and width the same way; it
 * lies in the ring's plane, north up and east to the right. MEASURED on approved Desktop 04 on a grid of 50 px, about 4 px either way:
 * the ring's outer edges at 610 and 1089 (479 px), the arrow from 657 to the head's tip at 985 (328 px), the shaft about 5 px thick, the
 * head 62 px long and 47 px wide. They were 0.56 and 0.05 (268 and 24 px), starting numbers, with no head.
 */
export const ARROW_LENGTH_SHARE = 0.685;
export const ARROW_THICK_SHARE = 0.012;
export const ARROW_HEAD_LENGTH_SHARE = 0.13;
export const ARROW_HEAD_WIDTH_SHARE = 0.098;
/** The head's far end as a share of its width: 0, a point (approved 04). The stage's drawer of rods narrows a body by the value `tip` (src/world/stage/settings.ts, ROD.tipValue). */
export const ARROW_HEAD_TIP_SHARE = 0;
/**
 * Wind: where the arrow's middle (the ring's hub, which it turns about) stands east of the middle of the ring's outline, as a share of
 * the ring's width. The pictures see the ring turned on Desktop and iPad, its near side at the right, so its hub is drawn west of its
 * outline's middle; the stand-in ring faces the camera, so the arrow is moved and the ring is not. MEASURED on approved 04, about 4 px
 * either way: Desktop the outline 610 to 1089 and the hub at 822 (27.5 px west of 849.5), iPad the outline 585 to 1080 and the arrow
 * 635 to 972 (its middle 29 px west of 832.5), iPhone the ring face on (87 to 303) and the arrow about its middle.
 */
export const ARROW_HUB_EAST_SHARE: Readonly<Record<Layout, number>> = { desktop: -0.057, ipad: -0.058, iphone: 0 };

/** Pressure (SCREENS R20): the needle stands straight up at this pressure, turns this many degrees an inch, and stops this far either way. */
export const NEEDLE_UP_INHG = 29.92;
export const NEEDLE_DEG_PER_INHG = 60;
export const NEEDLE_STOP_DEG = 75;
/** Pressure: the needle's length and thickness as shares of the ring's width. */
export const NEEDLE_LENGTH_SHARE = 0.36;
export const NEEDLE_THICK_SHARE = 0.025;
/** The needle's far end as a share of its thickness at the hub (approved 06: it narrows to its end); the value `tip`, as the arrow's head. A starting number, by eye. */
export const NEEDLE_TIP_SHARE = 0.2;
/** Pressure's hub (approved 06: the ribbed disc at the needle's foot): how far across it is as a share of the ring's height, and its depth as a share of that. Starting numbers, READ BY EYE on approved 06 at half size (the disc about 156 px across where the ring is about 500 px high). */
export const HUB_SHARE = 0.31;
export const HUB_DEPTH_SHARE = 0.1;
/**
 * THE RING'S MARKS on Wind and on Pressure (approved 04 and 06; the lead's ruling of Dec 7, 2026, 3:34 PM MT): hair marks round the
 * ring in its plane, one each `TICK_STEP_DEG` (on Pressure a mark each 0.1 in, by `NEEDLE_DEG_PER_INHG`), each `TICK_LONG_EVERY`th
 * longer, none at the four quarters, where the ring's pointed marks stand: 56. As shares of the ring's width: a mark's length
 * (`TICK_LENGTH_SHARE`, the longer `TICK_LONG_SHARE`) and its thickness (`TICK_THICK_SHARE`). `TICK_RADIUS_SHARE`: how far out the
 * marks' outer ends stand, as a share of the ring's width at the sides and of its height at the top and the foot.
 * MEASURED on approved Desktop 06 at full size, device px: a mark 22.3 to 23.1 long and 3.3 to 5.5 wide, each fifth 38.2 long, its
 * outer end 11 inside the ring's inner edge. The radius is set to that gap against the stand-in ring as it stands; the built
 * ring's head sets it again. The measures of the three sizes are in kit/sheets/stage.md.
 */
export const TICK_LENGTH_SHARE = 0.023;
export const TICK_LONG_SHARE = 0.038;
export const TICK_LONG_EVERY = 5;
export const TICK_THICK_SHARE = 0.0045;
export const TICK_RADIUS_SHARE = 0.408;
export const TICK_STEP_DEG = 6;

/**
 * Moon: the glass stars inside the ball, each by its middle (across and up from the ball's middle) and its width, as shares of the ball's
 * width. THE WIDTH IS THE STAR'S, TIP TO TIP ACROSS (its level rays): the box is a cube of that side, and the picture's stars stand taller
 * than wide (1.07, 1.16 and 1.30 of their widths on Desktop 08), which is the star's own form and not the box's. The middles MEASURED on
 * Desktop 08 with a grid, about 10 px either way (the floor round R4 blockout, fault 11): a disc 482 px wide about (853, 445) with three
 * stars at (800, 395), (705, 450) and (770, 530), at half the picture's size. The widths MEASURED again on Dec 7, 2026 (the family's
 * measure and the stage's own, about 6 px either way, at the picture's full size): 187, 180 and 142 px on Desktop 08, where the first
 * reading (55 to 70 px at half size) stood them at 127, 139 and 108. They stand this share of the ball's width nearer the camera than the
 * ball's middle, so the stand-in ball, which is not clear, does not hide them. The widths are real sizes, one on every layout (SP35), set
 * so that nearer the camera they are seen at Desktop 08's widths; iPad 08 draws them 190, 181 and 145 px (ours 177, 171 and 135) and
 * iPhone 08 draws three other stars, 129, 119 and 137 px, its lowest the widest (ours 110, 107 and 84): one table cannot give both.
 * The widths were set again on Dec 8, 2026, when the ball's width went from 0.66 to 0.648 m (its outline as seen on the kit's box):
 * 0.148, 0.143 and 0.113 of the ball became 0.151, 0.146 and 0.115, the same real sizes within 0.3 percent (ours 187, 181 and 142 px
 * on Desktop). The middles are shares of the ball still: with its middle 4.4 px lower on Desktop they stand 3 to 5 px lower.
 */
const MOON_STAR_WIDTHS = [0.151, 0.146, 0.115] as const;
export const MOON_STARS: readonly MoonStar[] = [
  { across: -0.11, up: 0.1, width: MOON_STAR_WIDTHS[0] },
  { across: -0.31, up: -0.01, width: MOON_STAR_WIDTHS[1] },
  { across: -0.17, up: -0.18, width: MOON_STAR_WIDTHS[2] },
];
/** One star of the Moon's ball: its middle and its width, shares of the ball's width. */
export type MoonStar = { across: number; up: number; width: number };
export const MOON_STARS_NEARER_SHARE = 0.5;
/**
 * The stars on iPhone, where approved iPhone 08 draws them in other places than Desktop 08 and iPad 08 (the lead's rulings of Dec 9, 2026,
 * 12:13 AM and 12:51 AM MT). The three's middles MEASURED on iPhone 08 with a grid, about 10 px either way: the ball 654 px wide about
 * (585, 1438), the stars at (525, 1335), (432, 1470) and (595, 1540). Their widths are `MOON_STARS`' own, the one list `MOON_STAR_WIDTHS`
 * (kit/spec/MOTION.md line 1523: one real size on every layout). NOT STAGED YET: iPhone 08's fourth star, at the right before the crescent
 * (MEASURED on a grid at six times, about 3 px either way: a star not facing the camera, 76 px across and 54 tall about (699, 1408), its
 * long line 9 degrees down to the right, where the three are 129, 119 and 137 px across). The star's body is not made to be seen from its
 * side: turned so, it drew as a broken shape (the stage's look of 1:43 AM MT, Dec 9), so it waits for the body.
 */
export const MOON_STARS_PHONE: readonly MoonStar[] = [
  { across: -0.092, up: 0.157, width: MOON_STAR_WIDTHS[0] },
  { across: -0.234, up: -0.049, width: MOON_STAR_WIDTHS[1] },
  { across: 0.015, up: -0.156, width: MOON_STAR_WIDTHS[2] },
];
/** The moon's lit share as its value says it (`moon.lit`, kit/spec/DATA.md 3.12): a percent, so the whole moon is this. The ball is handed it as a share, 0 to 1. */
export const MOON_LIT_WHOLE = 100;
