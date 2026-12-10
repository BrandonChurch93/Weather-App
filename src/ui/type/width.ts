// The width of a line of type from the font's own advance widths, with no page to measure on: the Map's
// chips are placed by it (kit/spec/SCREENS.md 4, R24), in a test as in the page. The numbers are the advance
// widths of public/fonts/InterVariable.woff2 at the optical size a browser gives type of 14 px and under,
// in thousandths of the type's size, read from the file's own tables, the figures in their tabular form as every piece of type sets them (no kerning: a pair's kerning moves a
// word by under 1 px at these sizes). A character outside the table is taken at the mean width.

const CHARS = ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~°’éñ';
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
    const at = CHARS.indexOf(char);
    sum += at < 0 ? MEAN : ADVANCE[weight][at]!;
  }
  return (sum * size) / PER_EM;
}

/**
 * Where the BROWSER sets the letters' line under the top of a line of Inter set on its own height (a line of 1), real px
 * at a size in real px, by the font's own rise 0.96875 and fall 0.2412 (the day's pair, screens/shared/DayColumn.tsx):
 * it rounds the font's rise and fall to whole px at the size and floors the half lead, so the line is on a whole px and
 * not at the true share (MEASURED Dec 9, 2026, by what the true share left over: 0.40 px at 15 and 12 px, where this rule
 * says 3 px and the share 2.59; 0.45 px at 17 and 13 px, 3 px against 3.455). A size is taken to the browser's 1/64 px first.
 */
export function lettersLineDrawn(size: number): number {
  const px = Math.round(size * 64) / 64;
  const rise = Math.round(0.96875 * px), fall = Math.round(0.2412 * px);
  return rise + Math.floor((px - rise - fall) / 2);
}
