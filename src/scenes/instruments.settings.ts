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

/**
 * LAB (cell arch, the lead's order of Dec 10, 2026, 3:54 PM MT: form before dress; NOT PASSED, no head). The arch's line and its tube,
 * read on approved Desktop 07 at 1 px. THE LINE: a half circle on two short straight legs, not a half ellipse. MEASURED, the tube's
 * middle line against both through the same feet and crown (px, picture / half ellipse / half circle on legs): row 450 left 562 /
 * 572.3 / 563; row 550 left 525.25 / 529.4 / 525; row 600 left 518.75 / 518.7 / 518.6; column 700 row 316.75 / 323.5 / 319.5; column
 * 1000 row 319.75 / 320.2 / 316.5. The width and the height stay the config's (the box is not moved).
 * `LAB_ARCH_TUBE_M`: the tube's thickness, metres, one for each make (SP29: the two makes are two bodies). MEASURED on the pictures:
 * the wide make at five stations of Desktop 07's arch, 716 px wide for 1.68 m: crown 34 px, left shoulder about 33.5, right shoulder
 * about 35, left leg 38.5 to 40, right leg 45 to 46 (the picture's arch is not one thickness; no one tube is all five): their middle,
 * 37.4 px, 0.0877 m (iPad 07 reads 36 at the crown and 38.5 on the left leg: the same make). The narrow make at three stations of
 * iPhone 07's arch, 284 px wide for 0.95 m: crown 17.5 px, legs 21 and 21.5: their middle, 20 px, 0.067 m. Neither one share of the
 * width (0.0522 and 0.0704) nor one thickness holds both; turn 3 took Desktop's share for both and iPhone's tube stood 14 px thin.
 * `ARCH_LEG_SHARE` (0.06) and `ARCH_DEPTH_SHARE` stay as they were, unread in the lab.
 * `LAB_ARCH_UNDER_SHARE`: how far each leg runs on under the resting water, as a share of the tube's thickness, so that the tube's end
 * (a point, the small icons' `tube`) is never seen: the body is cut at the water by the glass's own `waterCut`.
 */
export const LAB_ARCH_TUBE_M = { wide: 0.0877, narrow: 0.067 } as const;
export const LAB_ARCH_UNDER_SHARE = 1;

/**
 * LAB (cell arch, turn 5; the lead's ruling D416 of Dec 10, 2026, 4:55 PM MT: the arch stands flat on, and what carries the picture is
 * the tube's own thickness BY STATION). The arch's two outlines at five stations for each make, evenly round the half turn from the
 * right foot (0 degrees) over the crown (90) to the left foot (180): each row [the outer outline's radius, the inner outline's radius]
 * about the round's middle, as shares of the arch's half width (the config's box is not moved: the round's middle stays at the
 * arch's height less its half width over the water). Between two stations both run on the cubic through them; under the round's
 * middle each leg stands straight with its foot station's two numbers. The tube's middle line is the mean of the two and its
 * thickness their difference. READ on approved Desktop 07 and iPhone 07 beside the lab's turn 4 by one ruler (rays from the round's
 * middle, the first strong step from inside and from outside, the median of a fan of 6 degrees), px at 1 to 1, picture's outer and
 * inner: wide 356.2 and 310.8, 348.2 and 310.2, 354 and 317.5, 355.5 and 317.2, 357.5 and 317.8 (the lab's one tube read 359.6 and
 * 320.6 for 0.84 m and 0.7523 m); narrow 141.8 and 119, 141 and 119, 142.2 and 121.2, 141 and 117.8, 141 and 118.8 (the lab's read
 * 142.1 and 121.6 for 0.475 m and 0.408 m). The picture's tube carries a dark line 3.5 to 4 px inside its inner outline's pale rim;
 * turn 4's crown numbers (34 and 17.5 px) were read to that line, these are read to the rim's edge. The wide left foot's outer is a
 * mean: the picture's leg stands at 355.8 at row 600 and at 358.8 from row 620 down.
 * `LAB_ARCH_TUBE_M` stays as the base of the tick marks' line only (turn 6 is theirs).
 */
export const LAB_ARCH_OUTLINE = {
  wide: [[0.9907, 0.8681], [0.9684, 0.8664], [0.9845, 0.8867], [0.9887, 0.8859], [0.9943, 0.8876]],
  narrow: [[0.998, 0.8408], [0.9924, 0.8408], [1, 0.8563], [0.9924, 0.8323], [0.9924, 0.8394]],
} as const;

/**
 * LAB (cell arch, turn 8; the lead's ruling of Dec 10, 2026, 5:16 PM MT, point 4: iPhone's right leg by its picture). How far a leg
 * stands IN toward the arch's middle below the round's middle, both outlines alike (a lean: the tube keeps its thickness): for each
 * make and leg, stations evenly down the leg from the round's middle (the first) to the resting water (the last), each a share of
 * the arch's half width; between two the cubic through them; under the water the last one's. None: the leg stands straight, as before.
 * READ on approved iPhone 07 beside the lab's turn 6b by one ruler (rows from the round's middle column, the first strong step from
 * inside and from outside, the median of 5 rows), px at 1 to 1 from column 194.8: the picture's right leg stands at 142.0 and 119.2
 * (outer, inner) down to row 562, then 141.2 and 118.5 at row 568, 140.8 and 117.5 at 580, 140.2 and 117.0 at 586, 139.8 and 116.5
 * at 592, 139.0 and 115.8 at 598, where the lab's stood at 142.0 and 119.2 all the way to the water at row 605: both lines 0, 0, 0,
 * 1.05, 2.25 px in at rows 526, 542, 558, 573 and 589 and, on the straight run on, 3.9 px at the water. The left leg reads 141.2
 * to 142.5 against the lab's 141.2 and is not moved; the wide make's legs are not moved. Starting numbers.
 */
export const LAB_ARCH_LEG_IN = { wide: { right: [0], left: [0] }, narrow: { right: [0, 0, 0, 0.0074, 0.0159, 0.0275], left: [0] } } as const;

/**
 * LAB (cell arch, turns 3 and 4): the arch's tick marks, read on the approved pictures at 1 px. They stand inside the tube on one line
 * a little inside its middle line, each pointing across it: round the crown on a circle about the round's own middle, the middle one
 * at the top, and on the narrow make on down the straight legs at the same distance from one to the next. MEASURED. Wide (Desktop
 * 07): 29 round the crown, one at the top and 14 either side, 5.6 to 6.2 degrees apart (6 taken), the last about 82 degrees down;
 * none on the legs; their middles' circle 293 px against the tube's middle line's 335. Narrow (iPhone 07): 27 round the crown, 13
 * either side down to the level of the round's middle, 6.5 to 7.4 degrees apart (180 / 26 taken), and 4 more on each leg, 12.5 to 13
 * px apart as on the round; their circle 109.5 px against 130.9. `round`: how many stand on the round; `stepDeg`: the turn from one
 * to the next; `legs`: how many stand on each leg under the round; `radiusShare`: their line as a share of the tube's middle line's
 * radius.
 * TURN 6, the ticks' form, each make from its own picture at 6 to 1: `plain`, `top` (the one at the crown) and `ends` (the first
 * and the last of the round) are each [length, width at the outer end, width at the inner end] as shares of the arch's width; a
 * tick longer than the plain one keeps its inner end on the others' line. READ, px at 1 to 1. Wide (Desktop 07; iPad 07 is the
 * same painting of the arch and reads alike): slivers 11.5 to 15 long (13.5 taken), 3.5 wide at a round outer end and 2.6 at the
 * inner; the one nearest the crown 16 long and 3.7 wide; the first and the last plain. Narrow (iPhone 07): hairs 6 to 8 long (7
 * taken) and about two thirds of turn 4's width (0.9 and 0.7 taken for 1.2); the crown's one a tear 10.5 long, 2.2 wide at its
 * bulb and 1.2 at the inner end; the two at the level of the round's middle tears 8.8 long, 1.7 and 0.8 wide. Starting numbers.
 * TURN 6b (the lead's rulings of Dec 10, 2026, 5:31 and 5:36 PM MT), a place and a length, no form and no dress: `gap`: from the
 * tube's inner outline in to a tick's outer end, a share of the arch's width; the ticks' line follows that outline at this one gap
 * (a longer tick reaches further in; before, they stood on turn 4's circle and the gap ran from 15 px on the left to 6 on the right).
 * READ by one ruler on the pictures and on the lab's turn 6: wide 10.8 to 14.2 px (12.3 taken, less the 1.1 px by which a drawn
 * round end reads short: 11.2); narrow 3.0 to 4.4 px (3.8 taken, less 0.3: 3.5). THE LENGTHS' MEND: the drawn slivers read short
 * of the pictures' by 1.3 px on the wide make and 0.7 px on the narrow, so each length is that much more (wide 0.0188, 0.0223, 0.0188
 * before; narrow 0.0247, 0.037, 0.031 before). `radiusShare` stays as the base of the step down the legs only.
 */
export const LAB_ARCH_TICKS = {
  wide: { round: 29, stepDeg: 6, legs: 0, radiusShare: 0.875, gap: 0.0156, plain: [0.0206, 0.0049, 0.0036], top: [0.0241, 0.0052, 0.0039], ends: [0.0206, 0.0049, 0.0036] },
  narrow: { round: 27, stepDeg: 180 / 26, legs: 4, radiusShare: 0.836, gap: 0.0123, plain: [0.0272, 0.0045, 0.0035], top: [0.0395, 0.0078, 0.0042], ends: [0.0335, 0.006, 0.0028] },
} as const;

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
export const ARCH_SUN_UP_SHARE = 0.43;
/**
 * The path's two ends and its top (the lead's D691 and D707, Dec 12, 2026). `ARCH_SUN_ENDS_SHARE`: the share of the day, at each
 * end, over which the sun comes down from resting whole on the water to its middle on the water line (0.05 of the made day's 898
 * minutes is 45 minutes: 7:42 PM, 0.947 of the day, stands outside it, so approved 07's place holds). `ARCH_SUN_UP_SHARE` was 0.39:
 * MEASURED at 1:00 PM from the top mark's lower end to the sun's middle, in sun widths: 0.66 Desktop, 0.67 iPad, 1.16 iPhone at
 * 0.39; 0.55 Desktop and 1.0 iPhone at 0.43, the top ray's tip just under the marks' line; at 0.47 the upper rays stood among the
 * marks. At 7:42 PM 0.43 lifts the sun about 5 px of Desktop's 2816, inside the 6 px either way of the grid approved 07 was read on.
 */
export const ARCH_SUN_ENDS_SHARE = 0.05;
/**
 * The sun at night (./sun/index.ts, THE SUN UNDER THE WATER): how far under the water line its middle rests, a share of its width.
 * The family draws the sun 1.06 of the box across with its rays, so 0.6 puts the highest ray tip 0.07 of the width under the line
 * and its small hover never lifts a tip over it. A starting number.
 */
export const ARCH_SUN_UNDER_SHARE = 0.6;
/**
 * The minutes after sunset, and before sunrise, over which the sun eases between the water line and its rest under it (fault row
 * 477, Dec 12, 2026). 30: with its rays the sun is 1.06 of its box across, so its last ray tip goes under about 25 minutes after
 * sunset, and a step of the hour that crosses sunset at its half still ends whole under the line. A starting number.
 */
export const ARCH_SUN_UNDER_MINUTES = 30;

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
/**
 * Wind on Short (row 648; the lead's D1730 (3) of Dec 14, 2026, 6:19 AM MT): the share of its own size the figure of streams is
 * drawn at, about its own middle, on a frame the page says is Short and on no other (1 there: the figure as it was, to the bit).
 * WHY: the page's letters are type, and type is not drawn smaller where the picture is (src/ui/screens/reading/marks.tsx), so on
 * Short a letter stands nearer the ring, measured in the ring's own size, than on the reference frame. FOUND on stills of main
 * 304ddf4d at 640 by 360 and 667 by 375 (at 2): the tip of the middle stream's tail, which ends 1.21 of the ring's radius from
 * the middle, lies on the W's upper right corner. At this share it ends 1.03 of the radius out. It was 0.9 (1.09 of the radius):
 * the W's right edge stood 4.5 to 5 px from the tail's tip at 640 by 360, 667 by 375 and 852 by 393 (stills at 8 times); at 0.85
 * about 8 px, the clearance the screens keep about their own marks (src/ui/screens/reading/marks.tsx, `SHORT_MARK_CLEAR`); the
 * lead's D1773 (4) of Dec 14, 2026, 8:17 AM MT. The whole figure is drawn smaller,
 * tails, curls, lights and bubbles (the lights and the bubbles read its box), so nothing of it is cut and its curls do not come
 * nearer the arrow's head. FIRST TRIED, moving the figure on along the wind's way by 0.12 of the radius: the tails cleared the W
 * and the curls stood 2 px from the arrow's head (stills at 640 by 360); not kept. START: read on stills, not from a page of the kit.
 */
export const SHORT_FIGURE_SHARE = 0.85;
/**
 * Wind: the arrow's swing about its heading (kit/spec/MOTION.md 6.1, Supporting: "The arrow swings gently about its heading"; Numbers and data:
 * "Arrow swing: ±(2 degrees + 0.5 degree for each mph the gusts exceed the wind) (start); at 9 mph gusting 17 that is ±6 degrees, once per
 * 4 beats"; Reduced motion: "Arrow steady on its heading"). A line of the small things' builder, Dec 12, 2026 (./wind/swing.ts), DECIDED BY
 * THE SMALL THINGS' BUILDER with the lead on hold and the stage's builder idle; the stage's row wind-arrow said "no swing of its own".
 * `baseDeg` and `perMphDeg`: the kit's two numbers; `beats`: the beats of one swing there and back; `mostDeg`: the widest swing either way,
 * NOT the kit's (the kit names no end: a gale gusting 40 mph over its wind would swing ±22 degrees and the direction would no longer be
 * clear before the letter is read), a starting number. A `gust` doubles it (WIND_GUST below). NOT MADE: the 2 beats to a new hour's values.
 */
export const ARROW_SWING = { baseDeg: 2, perMphDeg: 0.5, beats: 4, mostDeg: 12 } as const;
/**
 * THE WIND SCREEN'S `gust` (kit/spec/MOTION.md 6.1, Loop and events: "`gust`: 2 per schedule when gusts are at least 1.5 times the wind, else none; 2 beats;
 * the streams gain exactly one extra pass and the swing doubles"; Reduced motion: "No `gust`"). A FIRST FORM by the small things' builder, Dec 12, 2026
 * (./wind/gust.ts), DECIDED BY THE SMALL THINGS' BUILDER with the lead on hold and the stage's builder idle. `ratio`, `perSchedule`, `beats`, `swing`: the
 * kit's numbers; `scheduleBars`: the schedule's length (the page's, 8 bars); `atBeat`: the beat of a schedule the first gust starts on, the others evenly
 * after it (my number: bar 3, beat 3, so a gust never stands in the first loop after the page opens); `ends`: the share of a gust over which the wider
 * swing comes and goes (mine). WRONG FIRST: the gusts stand on these fixed beats of the motion time, not on the page's seeded schedule of events
 * (src/motion/events.ts: no screen line for Wind exists), so the film cannot cue one and a kind's own `gust` (the falling weather's) is not the same moment.
 */
export const WIND_GUST = { ratio: 1.5, perSchedule: 2, scheduleBars: 8, beats: 2, atBeat: 10, swing: 2, ends: 0.25 } as const;

/** Pressure (SCREENS R20): the needle stands straight up at this pressure, turns this many degrees an inch, and stops this far either way. */
export const NEEDLE_UP_INHG = 29.92;
export const NEEDLE_DEG_PER_INHG = 60;
export const NEEDLE_STOP_DEG = 75;
/**
 * Pressure: the needle's quiver (kit/spec/MOTION.md 6.3, Leading: "The needle. It rests on its mark and is never dead still"; Numbers and data: "The needle
 * quivers ±0.4 degree (start), once per 2 beats"; Reduced motion: "Needle steady"). A line of the small things' builder, Dec 12, 2026 (./pressure/alive.ts),
 * DECIDED BY THE SMALL THINGS' BUILDER with the lead on hold and the stage's builder idle; the stage's row pressure-needle said "no swing or settle of its own".
 * `deg`: how far either way; `beats`: the beats of one quiver there and back. `needle.tap` on arrival: NEEDLE_TAP below. The tip's glow once a loop with reduced motion: src/world/small/settings.ts, NEEDLE_TIP.
 */
export const NEEDLE_QUIVER = { deg: 0.4, beats: 2 } as const;
/**
 * Pressure: the needle's tap on arrival (kit/spec/MOTION.md 6.3, Loop and events: "`needle.tap`: on arrival and each time the reading changes ..., never on
 * its own schedule; 2 beats; the needle passes its new mark by 3 degrees and settles back once"; Reduced motion: a fade to the new angle, so on arrival
 * nothing). A line of the small things' builder, Dec 12, 2026 (./pressure/alive.ts, `needleTapDeg`, `needleTapped`), DECIDED BY THE SMALL THINGS' BUILDER with
 * the lead on hold: a first form. It begins on the frame the move that brought the page ends (the opening is one) and is over `beats` later.
 * `deg`: how far past the mark; `beats`: its length; `out`: the share of its length at which it stands farthest (a tap is quick out and slow home).
 * WHEN THE READING CHANGES ON THE PAGE (new data, a new time shown; `needleHeld`, `needleChangeDeg` there): the needle goes from where it stands to `deg`
 * past its new mark the way it came, and settles back, in the same `beats`. `least`: the least change of the mark, in degrees, that is a change of the
 * reading (half of a hundredth of an inch of mercury at 60 degrees an inch).
 * NOT MADE: a cue of the film for it (`needle.tap` is no event name of the clock).
 */
export const NEEDLE_TAP = { deg: 3, beats: 2, out: 0.25, least: 0.3 } as const;
/**
 * Pressure: the tap with reduced motion (kit/spec/MOTION.md 6.3, Reduced motion: "`needle.tap` becomes a 1-beat fade to the new angle"). A line of the
 * small things' builder, Dec 12, 2026 (./pressure/alive.ts, `needleFadeShare`, `needleFaded`), DECIDED BY THAT BUILDER: a first form. When the reading
 * changes on the page the needle does not move: a needle on the new mark comes as the needle on the old mark goes, both over `beats`, so nothing travels.
 * On arrival nothing (there is no angle before). A change told while a fade runs begins from the dial as it stands (the lead's term, Dec 12, 2026,
 * 5:28 PM MT): every needle seen then goes from its own share as the newest comes. `gone`: the share under which a going needle is dropped.
 * The tip's light goes and comes with its needle: src/world/small/settings.ts, NEEDLE_TIP.fade.
 */
export const NEEDLE_FADE = { beats: 1, gone: 0.004 } as const;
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
/**
 * The stars' widths as the pictures show them: shares of the ball's width at the ball's front face on Desktop 08 (the comment above).
 * `MOON_STAR_SIZE_SHARE`: the share of those the one real size is (the lead's ruling D649 of Dec 12, 2026, 6:07 PM MT): the stars stand
 * nearer than the front face (`MOON_STARS_NEARER_SHARE`), where one real size is seen wider, by 6.3 percent on Desktop, 4.3 on iPad
 * and 2.8 on iPhone; at 0.959 the three layouts' seen widths stand 1.9 percent over, level with and 1.4 percent under what they were
 * at the front face (tests/stage-star.test.ts holds each within 2 percent). One size on every layout still (SP35).
 */
export const MOON_STAR_SEEN_WIDTHS = [0.151, 0.146, 0.115] as const;
export const MOON_STAR_SIZE_SHARE = 0.959;
/** The front face, a share of the ball's width nearer the camera than its middle: where `MOON_STAR_SEEN_WIDTHS` were fit. */
export const MOON_STAR_FIT_SHARE = 0.5;
const MOON_STAR_WIDTHS = [MOON_STAR_SEEN_WIDTHS[0] * MOON_STAR_SIZE_SHARE, MOON_STAR_SEEN_WIDTHS[1] * MOON_STAR_SIZE_SHARE, MOON_STAR_SEEN_WIDTHS[2] * MOON_STAR_SIZE_SHARE] as const;
export const MOON_STARS: readonly MoonStar[] = [
  { across: -0.11, up: 0.1, width: MOON_STAR_WIDTHS[0] },
  { across: -0.31, up: -0.01, width: MOON_STAR_WIDTHS[1] },
  { across: -0.17, up: -0.18, width: MOON_STAR_WIDTHS[2] },
];
/** One star of the Moon's ball: its middle and its width, shares of the ball's width. */
export type MoonStar = { across: number; up: number; width: number };
/**
 * How far nearer the camera than the ball's middle the stars stand, a share of the ball's width (`src/scenes/moon/index.ts`: each star
 * is drawn along the camera's line to its place in the ball's plane, so it is seen where the table puts it, at its table's width).
 * 0.6, one number at every phase and on both tables (the lead's ruling of Dec 12, 2026, 5:28 PM MT on the lab's sheet). It was 0.5,
 * the ball's front face: the ball's lit part is drawn nearer than that face (the family's, tests/family-moon-screen.test.ts), so
 * READ in lab stills at lit 0.80 and 1.00 it hid the upper star and cut the two others, on Desktop and on iPhone; at 0.6 the three
 * stand whole at lit 0.20, 0.50, 0.80 and 1.00 on both. THE COST: a star of one real size, standing nearer, is wider on the frame than at
 * 0.5: 6.3 percent on Desktop (the eye 1.42 m from the ball's middle), 4.3 on iPad (1.91 m), 2.8 on iPhone (2.69 m); its middle
 * keeps its place on the frame. The one real size is made smaller for it (`MOON_STAR_SIZE_SHARE`, D649).
 */
export const MOON_STARS_NEARER_SHARE = 0.6;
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

/**
 * LAB (cell humidity; NOT PASSED, no head). The drop's water (kit/spec/MOTION.md 6.2: the water's height is the humidity in
 * percent of the marked height). `floorShare` and `fullShare`: where 0 and 100 stand, shares of the box's height from its lowest
 * point. MEASURED on approved Desktop 05: the box rows 164 to 709, the inside floor near row 685 (0.044), the water's top at row
 * 426 (0.519) with the reading at 71; so 100 stands at 0.044 + (0.519 - 0.044) / 0.71 = 0.713. `noValuePct`: the level drawn
 * where no reading has come.
 */
export const LAB_DROP_WATER = { floorShare: 0.044, fullShare: 0.713, noValuePct: 50 } as const;

/**
 * THE INSTRUMENTS ON A SHORT PHONE (`instrumentFraming`, ./instruments.ts; the keeper's line, Dec 12, 2026), rows of the 393 x 852
 * iPhone reference frame.
 * THE ROOM, `topPx` to `footPx`: under the facts' foot, over the hour chart's numbers. MEASURED on a capture of main 5ef1a8bc at
 * 393 x 660 (no top inset: the page's top is 20, the reference's 60): the facts' values end at row 251 and the chart's numbers begin
 * at row 460; on the reference frame that is 291 and 652. With the type's foot and a fact whose label takes two lines (360 px
 * wide), and the room a mark keeps from type: 304 and 644.
 * THE BAND, `bandTopPx` to `bandFootPx`: the rows the five figures and their marks take, from the config's boxes
 * (`camera.screens.<screen>.iphone`): Humidity's drop from 321; the Sun arch's foot at 606 and its two times 22 px under it with
 * half their line, 634. One band for the five: the pages share one camera and a change of tab holds it (MOTION 12.6).
 * `leastShare`: the picture is never smaller than this share of its reference size (at 393 x 640 the share is 0.42).
 * NOT KNOWN TO THE WORLD: the frame's top inset. A frame with none has its facts 40 px higher than the room's top says, so the
 * figure stands that much clearer of them than it must; the room is the reference's own and never too large.
 */
export const INSTRUMENT_PHONE_ROOM = { topPx: 304, footPx: 644, bandTopPx: 321, bandFootPx: 634, leastShare: 0.35 } as const;
