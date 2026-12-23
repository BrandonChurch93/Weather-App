// The width of a line of type from the font's own advance widths, with no page to measure on: the Map's
// chips are placed by it (kit/spec/SCREENS.md 4, R24), in a test as in the page. The numbers are the advance
// widths of public/fonts/InterVariable.woff2 at the optical size a browser gives type of 14 px and under,
// in thousandths of the type's size, read from the file's own tables, the figures in their tabular form as every piece of type sets them (no kerning: a pair's kerning moves a
// word by under 1 px at these sizes). A character outside the table is taken at the mean width.

// ASCII advances occupy slots 0–94. Keep the four extra glyphs in table order.
function glyphIndex(char: string): number {
  const code = char.charCodeAt(0)
  if (code < 127) return code - 32
  const extra = '°’éñ'.indexOf(char)
  return extra < 0 ? -1 : 95 + extra
}
const ADVANCE: Readonly<Record<500 | 600, readonly number[]>> = {
  500: [267, 304, 494, 639, 646, 993, 653, 313, 369, 369, 521, 667, 303, 462, 303, 370, 648, 648, 648, 648, 648, 648, 648, 648, 648, 648, 303, 315, 667, 667, 667, 527, 982, 709, 657, 733, 722, 603, 589, 748, 745, 272, 575, 688, 565, 913, 756, 767, 642, 769, 648, 646, 653, 740, 709, 1003, 701, 696, 641, 369, 370, 369, 477, 463, 337, 568, 618, 577, 618, 587, 379, 620, 602, 252, 252, 559, 252, 888, 602, 604, 618, 618, 387, 539, 340, 602, 575, 829, 557, 575, 559, 440, 346, 440, 667, 457, 277, 587, 602],
  600: [252, 321, 523, 644, 650, 1004, 663, 326, 373, 373, 540, 673, 319, 465, 319, 379, 647, 647, 647, 647, 647, 647, 647, 647, 647, 647, 319, 329, 673, 673, 673, 543, 999, 728, 659, 737, 722, 605, 588, 749, 746, 277, 580, 703, 565, 922, 759, 769, 645, 773, 652, 650, 660, 736, 728, 1020, 720, 713, 652, 373, 379, 373, 481, 469, 351, 574, 624, 583, 624, 591, 389, 625, 612, 262, 262, 569, 262, 900, 612, 609, 624, 624, 397, 549, 353, 612, 587, 839, 569, 588, 566, 455, 359, 455, 673, 458, 294, 591, 612],
};
const MEAN = 580;
const PER_EM = 1000;

/** The weights the table holds: the `second line` and `unit` roles' 500 and the `value` role's 600. */
export type MeasuredWeight = keyof typeof ADVANCE;

/** The width of `text` in px at a type size in px and one of the two weights. */
export function typeWidth(text: string, size: number, weight: MeasuredWeight): number {
  let sum = 0;
  for (const char of text) {
    const at = glyphIndex(char);
    sum += at < 0 ? MEAN : ADVANCE[weight][at]!;
  }
  return (sum * size) / PER_EM;
}

/**
 * The title's own advances at the font's largest optical size (32), at the title's weight (560), in the order of
 * `CHARS`, read from the same file the same way. A browser sets type over 14 px at the optical size of its px, up to
 * 32, and the font goes straight between its two ends, so a title's advance at any size lies on that line.
 */
const TITLE_32: readonly number[] = [231, 234, 440, 613, 635, 894, 629, 263, 316, 316, 504, 642, 233, 438, 233, 346, 645, 645, 645, 645, 645, 645, 645, 645, 645, 645, 233, 235, 642, 642, 642, 547, 991, 685, 642, 724, 696, 595, 569, 733, 713, 247, 549, 662, 547, 877, 718, 748, 622, 748, 642, 635, 624, 704, 681, 975, 673, 668, 625, 316, 346, 316, 451, 465, 270, 537, 583, 540, 583, 550, 341, 583, 567, 227, 228, 530, 227, 863, 567, 566, 583, 583, 349, 499, 342, 567, 534, 788, 523, 534, 502, 414, 323, 414, 642, 430, 209, 550, 567];
/** The font's two optical sizes, px. */
const OPTICAL = [14, 32] as const;
/** The title's weight between the table's two: 560 is this far from 500 toward 600. */
const TITLE_WEIGHT_SHARE = 0.6;

/**
 * The width of a line of the title's type, px, at `px` of the page with its letters spaced by `trackingEm`: what
 * the page draws to under 1 px (no kerning, as above). The "Add" pill beside a place name is placed by it, on the
 * page as on the canvas (src/ui/screens/now/desktop.tsx).
 */
export function titleWidth(text: string, px: number, trackingEm = 0): number {
  const far = Math.min(1, Math.max(0, (px - OPTICAL[0]) / (OPTICAL[1] - OPTICAL[0])));
  let sum = 0;
  let count = 0;
  for (const char of text) {
    const at = glyphIndex(char);
    count += 1;
    if (at < 0) {
      sum += MEAN;
      continue;
    }
    const near = ADVANCE[500][at]! + (ADVANCE[600][at]! - ADVANCE[500][at]!) * TITLE_WEIGHT_SHARE;
    sum += near + (TITLE_32[at]! - near) * far;
  }
  return (sum / PER_EM + count * trackingEm) * px;
}
