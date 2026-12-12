// THIS WEEK'S PILLARS BY THE HIGHS (kit/spec/SCREENS.md, This week: "Pillar height follows the high. Test: for any two
// days, the pillar of the warmer high is not shorter."). A first form, Dec 12, 2026. Until then the stage stood the seven
// pillars at seven fixed shares measured on the approved Desktop picture, so a real week (a Live page) drew the made
// day's heights whatever its highs were: a day at 50° stood shortest beside a day at 50° standing tallest.
//
// The rule is read off that same picture. The made day's highs are 84, 86, 88, 91, 85, 74 and 79° and its measured
// shares 0.73, 0.82, 0.88, 1, 0.78, 0.34 and 0.54 (about 0.02 either way): the warmest day stands whole, and each degree
// under it takes `PER_DEGREE` of the tallest off, a straight line through the picture's seven. A week whose highs lie
// further apart than the picture's 17° is drawn in less a degree, so its coolest day stands at `LEAST` and never under it.

/** The share of the tallest the coolest pillar of a wide week stands at: the approved picture's shortest (74° beside 91°). */
export const PILLAR_LEAST_SHARE = 0.34;
/** The share of the tallest one degree Fahrenheit under the warmest takes off: the approved picture's (1 - 0.34) over 17°. */
export const PILLAR_SHARE_PER_DEGREE = (1 - PILLAR_LEAST_SHARE) / 17;

/**
 * Each day's pillar as a share of the tallest, from the days' highs in degrees Fahrenheit. A day with no high stands at
 * the least share. Null with no high at all: the caller keeps what it stood before.
 */
export function pillarShares(highs: readonly (number | null | undefined)[]): number[] | null {
  const known = highs.filter((high): high is number => typeof high === 'number' && Number.isFinite(high));
  if (known.length === 0) return null;
  const warmest = Math.max(...known), spread = warmest - Math.min(...known);
  const perDegree = spread > 0 ? Math.min(PILLAR_SHARE_PER_DEGREE, (1 - PILLAR_LEAST_SHARE) / spread) : 0;
  return highs.map((high) => (typeof high === 'number' && Number.isFinite(high) ? 1 - (warmest - high) * perDegree : PILLAR_LEAST_SHARE));
}
