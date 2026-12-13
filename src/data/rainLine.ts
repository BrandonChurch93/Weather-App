// THE RAIN LINE (kit/FAULTS.md rows 555 and 579; the lead's D1137 of Dec 13, 2026: "ONE named draw-line number"). One
// number says where an hour's rain begins, for every reader of the hour's rain picture: the rate the data tells the stage
// for the place in view (./fieldDoor.ts, `map.rain_rate`: 0 under the line, so no rain is staged), the light the land
// draws where rain falls (src/world/land/settings.ts, `FIELD.rain.least`), and the word on the place's chip at a step
// (./hourWord.ts). A LAB FORM: numbers by one look, no picture's.
//
// No import here: the land's settings read this file.

/** A rate under this, millimetres an hour, is no rain: nothing is staged, nothing is lit, no word says rain. */
export const RAIN_LINE_MM_HR = 0.1;
/** The rate from which the picture's rain is plain and no longer light, and from which it is heavy (0.10 and 0.30 inches an hour). */
export const RAIN_PLAIN_MM_HR = 2.5;
export const RAIN_HEAVY_MM_HR = 7.6;
/** What falls is snow at or under this temperature of the same hour's picture, degrees F. */
export const SNOW_AT_OR_UNDER_F = 34;
/** A share of cloud under this is a clear sky: the stage's own line (src/scenes/map/settings.ts, `CLOUD_BY_HOUR.clearUnder`). */
export const CLEAR_UNDER_SHARE = 0.125;

/** Whether a rate, millimetres an hour, is rain. */
export const rainsAt = (rateMmHr: number | null | undefined): boolean => typeof rateMmHr === 'number' && rateMmHr >= RAIN_LINE_MM_HR;
