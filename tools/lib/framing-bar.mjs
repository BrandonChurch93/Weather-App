// The Map's bar. The four Map pictures (rows 09 to 12) share one staged slab and one box in the config, and the pictures
// themselves do not hold the land at one place (on iPad the right sides of 10 to 12 lie 7 to 14 px inside Map Rain's). The
// lead's ruling of Dec 8, 2026, 12:24 PM MT: the bar stays ONE picture, Map Rain, the config's; the tool says the other
// three pictures' spread as a note under the row, never as a failure. Pure: rows as tools/framing.mjs makes them.

/** The row whose picture is the Map's bar: 09 Map Rain. */
export const MAP_BAR_ROW = 9;

const SIDES = ['x0', 'x1', 'y0', 'y1'];
const NOTE = '  note, never a failure:';
const firm = (row, side) => ['firm', 'hand'].includes(row?.counted?.boxHow?.[side]) && Number.isFinite(row.counted.box?.[side]);
const signed = (n) => (n > 0 ? `+${n}` : `${n}`);
const round = (n) => Math.round(n * 10) / 10;

/** A Map row's own picture sides minus the bar's: `{ x0, x1, y0, y1 }`, a side null where either picture does not hold it firm. Null for the bar itself and where either has no counted box. */
export function minusBar(row, bar) {
  if (!row?.counted?.box || !bar?.counted?.box || row.n === bar.n) return null;
  return Object.fromEntries(SIDES.map((side) => [side, firm(row, side) && firm(bar, side) ? round(row.counted.box[side] - bar.counted.box[side]) : null]));
}

/** The note under a Map row that is not the bar; null where `minusBar` is. */
export function barNote(row, bar) {
  const minus = minusBar(row, bar);
  if (minus === null) return null;
  return `${NOTE} this picture's own sides minus the bar's (${String(bar.n).padStart(2, '0')} ${bar.screen}, the config's picture): ${SIDES.map((side) => `${side} ${minus[side] === null ? 'not firm on both' : signed(minus[side])}`).join(', ')}`;
}

/** The Map rows' firm sides, side by side: `{ x0: { least, most, firm }, ... }`; least and most null where no picture holds the side firm. */
export function spread(rows) {
  return Object.fromEntries(SIDES.map((side) => {
    const at = rows.filter((row) => firm(row, side)).map((row) => row.counted.box[side]);
    return [side, at.length ? { least: Math.min(...at), most: Math.max(...at), firm: at.length } : { least: null, most: null, firm: 0 }];
  }));
}

/** The note under the last Map row of a layout: the spread of all its Map pictures. */
export function spreadNote(rows) {
  const by = spread(rows);
  const apart = SIDES.some((side) => by[side].firm > 0 && by[side].most !== by[side].least);
  const bar = rows.find((row) => row.n === MAP_BAR_ROW);
  return `${NOTE} the ${rows.length} Map pictures ${apart ? 'do not hold the land at one place' : 'hold the land at one place where their sides are firm'}; their firm sides lie ${SIDES.map((side) => (by[side].firm === 0 ? `${side} none firm` : `${side} ${by[side].least}..${by[side].most} (${round(by[side].most - by[side].least)} px, ${by[side].firm} firm)`)).join(', ')}; the bar is ${String(MAP_BAR_ROW).padStart(2, '0')} ${bar?.screen ?? 'Map Rain'} alone`;
}
