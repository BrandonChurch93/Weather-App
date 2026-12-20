// THE SEAM OF THE MAP'S TIME BAR between NOW and the hours after (lab/sources/step-seam.md; the lead's word of Dec 11,
// 2026, 4:04 PM MT). NOW is a reading (a station's for a saved place, the newest hour's field for any other city and
// for the Temperature layer's colour) and the steps are a forecast made hours before, so the two disagree on the same
// hour and the map jumped when the bar stepped. ONE RULE for the chips and for the colour:
//   step k shows forecast(k) + (shown at NOW - the forecast's own word on the hour of NOW) x (1 - k / STEP_SEAM_HOURS)
// ONLY ON A FRESH READING: a station's reading that is not stale (DATA 3.2: under 90 minutes old), a `now` field valid
// within STEP_SEAM_FRESH_MS of the instant. With no fresh reading the forecast stands as it is.
import { cellHeld, cellsIn, type LayerRead, type Picture } from './fields';

/** The hours over which the reading of NOW is let go into the forecast's own. */
export const STEP_SEAM_HOURS = 6;
/** How old the reading of NOW may be and still carry into the steps: the station ladder's own 90 minutes (DATA 3.2). */
export const STEP_SEAM_FRESH_MS = 90 * 60000;

/** The share of the forecast's error at NOW a step still carries: 1 at NOW, 0 from STEP_SEAM_HOURS on. */
export const seamShare = (step: number): number => Math.max(0, Math.min(1, 1 - step / STEP_SEAM_HOURS));

/** Whether a field read for NOW is a fresh reading: of the `now` family, valid within STEP_SEAM_FRESH_MS of the instant. */
export const freshField = (read: { validMs?: number; family?: 'now' | 'forecast' } | null | undefined, instantMs: number): boolean =>
  read?.family === 'now' && typeof read.validMs === 'number' && Math.abs(instantMs - read.validMs) <= STEP_SEAM_FRESH_MS;

/**
 * A step's temperature eased from NOW, a whole degree. With no fresh reading at NOW (`shownNow` not a number, or
 * `fresh` false), or no forecast for the hour of NOW, it is the forecast's value as it stands.
 */
export function easedTemp(forecastF: number, shownNow: unknown, forecastNow: number | undefined, step: number, fresh = true): number {
  if (!fresh || typeof shownNow !== 'number' || !Number.isFinite(shownNow) || typeof forecastNow !== 'number') return forecastF;
  return Math.round(forecastF + (shownNow - forecastNow) * seamShare(step));
}

/**
 * The Temperature layer's picture of a step by the same rule, cell by cell: `at` the forecast's picture of the step,
 * `base` the forecast's picture of the hour of NOW, `now` the field shown at NOW. A cell where any of the three holds
 * no data keeps the forecast's own, and so does a cell where any of the three is outside the bounds of the layer
 * (`cellHeld`, 12.3). With grids that differ, or past the seam, it is `at`'s picture itself. Until Dec 19, 2026 the
 * three were read as they came: a field of NOW whose meta's offset was wrong by 1,000,000,000 put every cell of the
 * steps inside the seam at the top of the scale, 130 degrees across the country.
 */
export function easedTempPicture(at: LayerRead, base: LayerRead, now: LayerRead, step: number): Picture {
  const share = seamShare(step), L = at.meta.layers.temp, B = base.meta.layers.temp, N = now.meta.layers.temp;
  if (!(share > 0) || !L || !B || !N) return at.picture;
  const alike = (a: { columns: number; rows: number }, p: Picture): boolean => a.columns === L.columns && a.rows === L.rows && p.width === at.picture.width && p.height === at.picture.height;
  if (!alike(B, base.picture) || !alike(N, now.picture) || JSON.stringify(now.meta.grid) !== JSON.stringify(at.meta.grid) || JSON.stringify(base.meta.grid) !== JSON.stringify(at.meta.grid)) return at.picture;
  const data = new Uint8Array(at.picture.data), most = 256 ** L.bytes - 1, { width, channels } = at.picture;
  // No further than the picture: a cell past it is absent (`cellsIn`).
  const walk = cellsIn(L, at.picture);
  for (let row = 0; row < walk.rows; row += 1) {
    for (let column = 0; column < walk.columns; column += 1) {
      const f = cellHeld('temp', L, at.picture, column, row), b = cellHeld('temp', B, base.picture, column, row), n = cellHeld('temp', N, now.picture, column, row);
      if (f === null || b === null || n === null) continue;
      let stored = Math.max(0, Math.min(most, Math.round((f + (n - b) * share - L.offset) / L.step)));
      if (stored === L.noData) stored += stored > 0 ? -1 : 1;
      const cell = ((L.rows - 1 - row) * width + column) * channels;
      for (let k = L.bytes - 1; k >= 0; k -= 1) { data[cell + k] = stored % 256; stored = Math.floor(stored / 256); }
    }
  }
  return { ...at.picture, data };
}
