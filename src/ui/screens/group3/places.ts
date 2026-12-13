// Where the parts of Storm and Warning sit (kit/spec/SCREENS.md, section 4,
// screens 13 and 14). Every number is CSS px of the reference frame of its
// layout, measured on the approved pictures (Desktop 13 and 14, iPad 13 and
// 14, iPhone 13 and 14) unless section 4 gives it.

export type Group3Layout = 'desktop' | 'ipad' | 'iphone';

/** The violet of a warning's dot, read from Desktop 13; after the storm has ended it is 60% white (section 5). */
export const WARNING_DOT_COLOUR = 'rgb(200 183 254)';
export const WARNING_DOT_ENDED = 'rgb(255 255 255 / 0.6)';

/**
 * The place line is set a little tighter than the `condition` role's own
 * tracking: the drawings behind the pictures set it at -0.018 em, where
 * "Atlanta, Georgia" runs 198.6 px on Desktop 13 and 159.2 px on iPhone 13
 * (204.5 and 163.7 at the role's tracking).
 */
export const PLACE_TRACKING_EM = -0.018;

export interface HeadingPlaces {
  /** The dot's width and the space before the warning's name. */
  dot: number;
  dotGap: number;
  /** The tops of the three lines from the top of the block: the warning line, the place, the end line. */
  event: number;
  place: number;
  until: number;
  /** The height of the block, to the foot of the end line. */
  height: number;
}

/**
 * The Storm heading block (section 4: left 50, top 124; left 44, top 118; left 20, top 120). The warning's name
 * starts 14 px from the block's left on Desktop, iPad and iPhone 13 and 14: the dot's 6 and a gap of 8, by the ink.
 */
export const HEADING: Record<Group3Layout, HeadingPlaces> = {
  desktop: { dot: 6, dotGap: 8, event: 2.4, place: 25.7, until: 63.4, height: 80 },
  ipad: { dot: 6, dotGap: 8, event: 2.4, place: 25.7, until: 63.4, height: 80 },
  iphone: { dot: 6, dotGap: 8, event: 1.5, place: 21.7, until: 51.9, height: 65 },
};

export interface StormPlaces {
  left: number;
  top: number;
  /** The top left of each fact's place, in the order they are filled: a fact with no value gives its place to the next. */
  facts: readonly (readonly [number, number])[];
  /** The tops of the value and of the third line under the label's top. */
  value: number;
  third: number;
}

export const STORM_PLACES: Record<Group3Layout, StormPlaces> = {
  desktop: { left: 50, top: 124, facts: [[50, 235.4], [183.2, 235.4], [290.2, 235.4], [425.1, 235.4]], value: 17.8, third: 40.4 },
  ipad: { left: 44, top: 118, facts: [[44, 229.4], [178.9, 229.4], [44, 301.2], [178.9, 301.2]], value: 17.8, third: 40.4 },
  iphone: { left: 20, top: 120, facts: [[20, 715.5], [134, 715.5], [206, 715.5], [304, 715.5]], value: 14, third: 36.6 },
};

/**
 * The marks of the measuring rod (section 4: "marks at x 1216", 1077, 309),
 * placed from `camera.screens.storm.<layout>.rodBox` of the config: a short
 * rule, then the height. The top mark stands `topDrop` under the top of the
 * rod's box and 0 ft stands `footLift` over its foot; the marks between are
 * evenly spaced, as measured on the three pictures.
 */
export interface RodPlaces {
  /** From the right edge of the rod's box to the left of the rule. */
  out: number;
  rule: number;
  ruleGap: number;
  topDrop: number;
  footLift: number;
}

export const ROD: Record<Group3Layout, RodPlaces> = {
  desktop: { out: 3, rule: 10, ruleGap: 5, topDrop: 1.35, footLift: 2.6 },
  ipad: { out: 4.5, rule: 10, ruleGap: 5, topDrop: 0.45, footLift: 1.3 },
  iphone: { out: 3, rule: 8, ruleGap: 5, topDrop: 0.85, footLift: 14.9 },
};

/**
 * Short: the rod's marks keep the type's own size while the picture is drawn smaller, so the rule and its gaps are
 * given in px of the frame. START: no page of the kit gives them; chosen on live stills at 852 x 393 and 932 x 430.
 */
export const SHORT_ROD = { out: 3, rule: 6, ruleGap: 4 } as const;
/** Short: the room a rod mark keeps from the frame's edge and from a control (section 9). */
export const SHORT_ROD_CLEAR = 8;
/**
 * Short: the room a mark at the left of the rod keeps under the search button. Its line box stands some 3 px over
 * its capitals, so 6 px of box is 9 px of ink. START: chosen so 630 to 690 x 320 keep their top mark.
 */
export const SHORT_ROD_UNDER_BUTTON = 6;
/**
 * Short: the top mark at the left of the rod lies on the anvil where the foot of its number stands lower under the
 * anvil's top than this share of the anvil's height (the spheres at the anvil's end stand that far under its
 * crown), and the room its number then keeps over the rod's top, px of the frame. START: SEEN on stills Dec 12,
 * 2026: on the spheres at 568 x 320, 560 x 320 and 600 x 320 (0.21, 0.22 and 0.20 of the height), touching them at
 * 640 x 360 (0.177), a pixel off their rim at 667 x 375 and 700 x 350 (0.167, 0.168), clear of them at 1024 x 600
 * (0.114). `rest`: the share a top mark kept at the left is raised to; where the button over it leaves no room for
 * that the number is left out. MEASURED on stills Dec 13, 2026, the number's lowest ink to the nearest pixel of the
 * spheres under it: at 0.12 it stood 2 px clear at 700 x 350, 740 x 360 and 620 x 430 (ruling D1215: 3 px or out).
 */
export const SHORT_ROD_TOP = { onAnvil: 0.17, over: 3, rest: 0.1 } as const;

/** iPhone: the room a rod mark keeps from the frame's right edge on a phone narrower than the reference frame. START: chosen so 390 px keeps "ft". */
export const PHONE_ROD_CLEAR = 6;

/** Section 4: rod marks stand every 10,000 ft from 10,000 up. */
export const ROD_STEP_FT = 10000;
/** R28: a round mark closer than this to the top mark is left out. */
export const ROD_CLEAR_FT = 4000;

/**
 * The Warning sheet (section 4, screen 14). `box` is the sheet in the
 * reference frame as section 4 gives it; the rest is measured on Desktop 14,
 * iPad 14 and iPhone 14, from the sheet's own top left.
 */
export interface SheetPlaces {
  box: { left: number; top: number; width: number; height: number };
  /** The space between the sheet's edge and its type at the left and right. */
  pad: number;
  /** The top of the heading block. */
  heading: number;
  /** The tops of the two rows of facts, and the left of the second column. */
  rows: readonly [number, number];
  second: number;
  /** The rule under the facts, and the top of the first line of text under it. */
  rule: number;
  text: number;
  /** The width kept for a label that stands beside its text ("HAZARD", "SOURCE", "IMPACT"). */
  labelColumn: number;
  /** The space between the sheet's right edge and its text under the rule (Desktop 14: no line runs past x 444). */
  textIn: number;
  /** The widest the opening text runs, where it is narrower than the rest (iPhone 14: three lines, the longest 265 px, and the first would take its next word at 278 px). */
  opening?: number;
  /** The space over a part that follows the opening text, over a part that follows another, over a part whose label stands above it, and between that label and its text. */
  afterText: number;
  between: number;
  beforeStacked: number;
  underLabel: number;
  /** The size and the pitch of the lines of text: 15 px on every size, iPhone 14 too, where the `body` role is 14. */
  textSize: number;
  pitch: number;
  /** The round close button: its width, and how far in it stands from the sheet's top right (section 4: 20 px). */
  close: number;
  closeIn: number;
  corner: number;
  /** iPhone: the grab bar (section 4: 36 x 5 px) and its top. */
  grab?: { width: number; height: number; top: number };
}

export const SHEET: Record<Group3Layout, SheetPlaces> = {
  desktop: { box: { left: 50, top: 108, width: 430, height: 634 }, pad: 28, heading: 28, rows: [133.4, 201.9], second: 215, rule: 279.5, text: 302.4, labelColumn: 76, textIn: 36, afterText: 22, between: 10.5, beforeStacked: 24, underLabel: 7, textSize: 15, pitch: 22, close: 32, closeIn: 20, corner: 28 },
  ipad: { box: { left: 44, top: 108, width: 430, height: 682 }, pad: 28, heading: 28, rows: [139.4, 210.9], second: 215, rule: 294.5, text: 323.4, labelColumn: 76, textIn: 36, afterText: 28, between: 13.5, beforeStacked: 30, underLabel: 9, textSize: 15, pitch: 22, close: 32, closeIn: 20, corner: 28 },
  iphone: { box: { left: 0, top: 371, width: 393, height: 481 }, pad: 20, heading: 30.5, rows: [124.7, 188.5], second: 196.6, rule: 264.3, text: 292.2, labelColumn: 62, textIn: 20, opening: 272, afterText: 25, between: 13, beforeStacked: 25, underLabel: 7, textSize: 15, pitch: 22, close: 32, closeIn: 20, corner: 28, grab: { width: 36, height: 5, top: 7 } },
};

/** The sheet's glass and its rule, read from Desktop 14. */
export const SHEET_GLASS = 'rgb(20 21 42 / 0.8)';
export const SHEET_EDGE = 'rgb(255 255 255 / 0.14)';
export const SHEET_RULE = 'rgb(255 255 255 / 0.12)';
/** The strip at the head of the iPhone sheet that takes the drag, px of the reference frame. It ends left of the close button. */
export const SHEET_GRIP = { height: 44, rightIn: 64 };
