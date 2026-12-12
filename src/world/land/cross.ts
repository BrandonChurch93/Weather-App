// NOTHING OF A LAYER CHANGES HANDS IN ONE FRAME (a first form, Dec 11, 2026; the lead's order of 2:25 PM MT: every move
// that still cuts in one frame). The Map's layers were told to the land by one word of the slab, which changes whole on
// the frame a visitor picks another layer: the Temperature's colour and the Wind's marks came and went in that frame.
// A cross is a share that goes toward 1 while its thing is shown and toward 0 while it is not, `lengthBars` of the
// motion's own time from end to end, eased; the frame's motion time alone moves it (no clock). The first frame a cross
// sees, a frame that is told `atOnce` (a capture page, whose one frame is whole) and a frame whose time went back are
// whole at once.

/**
 * A cross: `(shown, bars, atOnce)` gives the share to draw at, 0 to 1. `shown` may be a share of its own (the number the
 * stage glides over a move, src/scenes/map/land.ts `mapNumber`): the cross then follows it, never faster than its own
 * pace, and IS it on a frame told `atOnce`, so a capture page's frame is the move's own and the same drawn alone.
 */
export function crossOf(lengthBars: number): (shown: boolean | number, bars: number, atOnce: boolean) => number {
  let at: number | null = null, last = 0;
  return (shown, bars, atOnce) => {
    const to = typeof shown === 'number' ? Math.min(1, Math.max(0, shown)) : shown ? 1 : 0, step = (bars - last) / lengthBars;
    at = at === null || atOnce || !(step >= 0) ? to : to > at ? Math.min(to, at + step) : Math.max(to, at - step);
    last = bars;
    return at * at * (3 - 2 * at);
  };
}

/**
 * BETWEEN TWO HOURS. The Map's slab carries the hours the time bar stands past now (`hours`, src/scenes/map/index.ts), a number
 * the stage glides through a step's move. What is read by the whole hour (the Temperature picture, the Wind's marks) is then
 * the hour left's and the hour asked's, each by its share of the way: `lo` and `hi` are the two whole hours, `share` how far
 * from `lo` to `hi` the slab stands (0 on a whole hour, where the two are one).
 */
export function hourSpan(object: { values?: Record<string, unknown> }): { lo: number; hi: number; share: number } {
  const past = object.values?.hours, hours = typeof past === 'number' && Number.isFinite(past) ? past : 0, lo = Math.floor(hours);
  return { lo, hi: Math.ceil(hours), share: hours - lo };
}

/** The slab as it stands at a whole hour: itself where that is its hour (or it has none and the hour is now), else a copy with that hour alone changed. */
export function atHour<T extends { values?: Record<string, unknown> }>(object: T, hour: number): T {
  const past = object.values?.hours;
  if (past === hour || (hour === 0 && typeof past !== 'number')) return object;
  return { ...object, values: { ...object.values, hours: hour } };
}

/**
 * HOW MUCH OF THE LAND IS HERE BY THE STAGE'S WORD (a first form, Dec 11, 2026; the lead's order of 4:41 PM MT: "the Storm
 * page's slab and the land's arrivals"). In a move between two screens the stage hands the slab of the screen left with an
 * arrival that leaves (`unform`) and the slab of the screen arrived at with one that comes (`form`); the land read neither
 * and stood whole until the frame it was gone, and whole from the frame it was there: MEASURED on Map to Storm, one frame
 * at the move's half. The share is the land's rise: 1 whole in its place, 0 all of it under the sea (`comeDropM`), so it
 * goes down and comes up as a rigid whole (kit/spec/MOTION.md 2.4) and never in one frame. A change under vapour, a fade
 * and no arrival: whole (the fade is the opacity's, not a rise).
 */
export function standsBy(arrival: { way: string; share: number } | undefined): number {
  if (!arrival) return 1;
  const share = Math.min(1, Math.max(0, arrival.share));
  return arrival.way === 'form' ? share : arrival.way === 'unform' ? 1 - share : 1;
}

/**
 * The share of its rise from which the Storm page's top is whole over the water: MEASURED Dec 11, 2026, capture, Desktop,
 * Map to Storm, the top comes out of the sea between 0.875 and 0.9375 bars of the move (the arrival's share 0.75 to 0.875).
 */
export const TOP_OUT_FROM = 0.875;
/**
 * The share of a slab's lines by how far it stands (`standsBy`): the valleys' lines lie on the top and are not cut at the
 * water, so under it they would be threads over the sea. None until the top is out, then grown over what is left of the way.
 */
export function linesBy(stands: number): number {
  return Math.min(1, Math.max(0, (stands - TOP_OUT_FROM) / (1 - TOP_OUT_FROM)));
}

/**
 * THE CARRY (kit/spec/MOTION.md 9.4, Map to Storm: "The slab under the cell becomes the Storm page's slab"; the lead's
 * ruling of Dec 11, 2026, 6:00 PM MT, item 5: the stage carries the ride, the land gives the bodies). The Storm's piece
 * is the Map's own ground grown about the storm's place (src/scenes/storm/land.ts), so one growth about one point lays
 * the two bodies on each other. The stage's ride hands it on a slab's values, five numbers, and the land draws the body
 * so: `carryGrow` times its rest size (its relief too, the sea's level kept), the body's point that stood at
 * (`carryFromX`, `carryFromZ`) at rest now at (`carryX`, `carryZ`), stage metres. Null where the slab is not carried
 * (a number missing, or a growth that is no size): the body as it rests.
 */
export interface Carried { grow: number; from: readonly [number, number]; to: readonly [number, number] }
export function carriedBy(object: { values?: Record<string, unknown> }): Carried | null {
  const v = object.values, read = (name: string): number | null => { const n = v?.[name]; return typeof n === 'number' && Number.isFinite(n) ? n : null; };
  const grow = read('carryGrow'), x = read('carryX'), z = read('carryZ'), fromX = read('carryFromX'), fromZ = read('carryFromZ');
  if (grow === null || !(grow > 0) || x === null || z === null || fromX === null || fromZ === null) return null;
  return { grow, from: [fromX, fromZ], to: [x, z] };
}
/**
 * A body's sixteen numbers (a column-major matrix of the stage, as three's `Matrix4.elements`) laid under a carry: every
 * point of it grown about `from` and moved to `to`; heights grown about the sea's level (0).
 */
export function carryInto(elements: number[], carried: Carried): void {
  const g = carried.grow, shift = [carried.to[0] - g * carried.from[0], 0, carried.to[1] - g * carried.from[1]];
  for (let column = 0; column < 4; column++) for (let row = 0; row < 3; row++) {
    const i = column * 4 + row;
    elements[i] = g * elements[i]! + (column === 3 ? shift[row]! : 0);
  }
}

/**
 * THE TOP'S PICTURES UNDER A CARRY. The glass reads a slab's top (its relief, its lines, its light) by the stage's metres
 * (`uSlabTopUv`: a stage point's x and z to u and v), so a body grown and moved by `carryInto` alone kept its pictures
 * where they lay at rest: the body grew and the country's lines stood still under it (READ on the move's frames, Dec 11,
 * 2026). The matrix's nine numbers (column-major, as three's `Matrix3.elements`) are therefore the rest's with the carry
 * undone first: a stage point is taken back to where it stood at rest, then read. With no carry they are the rest's own.
 * The rest's numbers are kept the first time a matrix is seen (it is built once, with its body).
 */
const restOfTop = new WeakMap<object, readonly number[]>();
export function carryTop(uv: { elements: number[] } | null | undefined, carried: Carried | null): void {
  if (!uv) return;
  let rest = restOfTop.get(uv);
  if (!rest) { if (!carried) return; rest = [...uv.elements]; restOfTop.set(uv, rest); }
  for (let i = 0; i < 9; i++) uv.elements[i] = rest[i]!;
  if (!carried) return;
  const g = carried.grow, shiftX = carried.to[0] - g * carried.from[0], shiftZ = carried.to[1] - g * carried.from[1];
  for (let row = 0; row < 2; row++) {
    const byX = rest[row]! / g, byZ = rest[3 + row]! / g;
    uv.elements[row] = byX; uv.elements[3 + row] = byZ; uv.elements[6 + row] = rest[6 + row]! - byX * shiftX - byZ * shiftZ;
  }
}

/**
 * THE COUNTRY ROUND THE PIECE IN A CARRY (a first form). The stage holds both slabs in the frame about the move's half
 * and tells how far the way is on both (`carryShare`: 0 at the Map's rest, 1 at the Storm's). The Storm's piece stands
 * whole from the frame it is in (a quarter of the way); it lies inside the Map's grown ground there, so it is not seen
 * until the country round it goes. The Map's land stands whole to `sinksFrom` of the way and is all under the sea at
 * `goneAt` (the way at which the stage takes it out of the frame), as a rigid whole (kit/spec/MOTION.md 2.4): the low ground about the piece goes under first and the piece is
 * what is left under the cell (`carryDropM`). READ on stills of Dec 11, 2026: sunk from the half the country still filled
 * the frame when the stage took it out, and the piece under it came in one frame; from a quarter it does not.
 * 1 where the stage tells no share.
 * READ again the same day on stills of Map to Storm, Desktop: the share is the traveller's eased way, so the quarter is
 * bars 0.38 of the move and `goneAt` about bars 0.62. Going from the quarter with the low ground in the middle of it the
 * country was sea by bars 0.48 and the piece stood alone on an empty sea to the move's end. So it stands whole to
 * `sinksFrom`, comes down to the level its body was built to by the half, and the water climbs the low ground (the first
 * `low.overM` over that level: MEASURED, the plain round the piece floods between 0.001 and 0.003 over it) from the half
 * to bars 0.59; the ranges go in what is left. MEASURED at 240 frames a bar, bars 0.60 to 0.654: 2.9 of 255 or less
 * between two frames (a trial with the water held 0.004 under that level to the band: 10.4 in one frame at the flood).
 * THE WHOLE WAY (the same day, 10:24 PM MT, with the stage's builder): the stage took the country out at share 0.75, bars
 * 0.62, and the piece stood alone on the Storm's dark sea to bars 0.76. Both slabs are now in the frame all the way and
 * these numbers alone say what stands: the country whole to `sinksFrom` (bars 0.52), at its built level by share 0.69
 * (bars 0.59), the low ground flooded by 0.9 (bars 0.71), the ranges gone at `goneAt` (bars 0.76, where the horizon
 * comes into the frame). MEASURED at 100 stills a bar, bars 0.70 to 0.83: 8.5 of 255 or less between two stills.
 */
export const CARRY = { sinksFrom: 0.55, goneAt: 0.95, pieceFrom: 0.25, chart: [0.1, 0.4], low: { underM: 0, overM: 0.004, from: 0.35, to: 0.875 } } as const;
/**
 * Whether the Storm's piece is drawn in a carry. Both slabs are in the frame all the way of the move (the stage's door,
 * src/motion/travellers.ts, `GROUND_CARRIED`); under `pieceFrom` of the share the piece is a speck inside the Map's
 * country and is not drawn. True where the stage tells no share.
 */
export function pieceIn(object: { values?: Record<string, unknown> }): boolean {
  const s = object.values?.carryShare;
  return typeof s !== 'number' || !Number.isFinite(s) || s > CARRY.pieceFrom;
}
/**
 * THE LOW GROUND COMES AND GOES SLOWLY. The country rises out of the sea and sinks into it as a rigid whole (kit/spec/
 * MOTION.md 12, Now to Map), and it is a wide plain with its ranges on it: by a drop that runs evenly the water crosses
 * the plain in two or three frames of 240 a bar, and half the country is there or gone at once (SEEN Dec 11, 2026: Map to
 * Places, bars 0.262 to 0.274, the east of the country gone in three frames; Now to Map, bars 0.455 to 0.4675, the same
 * coming). `RISE.low` is `CARRY.low`'s reading on any drop told to the land (the stage's ride of its slab, an arrival's
 * share, the land's own late rise): the wall under by `from` of the drop's way, the plain crossed slowly to `overM` over
 * it by `to`, the ranges in what is left. The body stays rigid; only when it is how deep changes.
 * READ on stills of Map to Places the same day, with the band to 0.8 and the rest run evenly: the east went slowly (bars
 * 0.17 to 0.29) and the high ground of the west, a second wide level a little over the plain, went in five frames (bars
 * 0.355 to 0.38). So the band ends at 0.7 and what is left runs by its square: slowly over the high ground just over the
 * plain, quickly over the few peaks.
 */
export const RISE = { low: { underM: 0, overM: 0.004, from: 0.3, to: 0.7 } } as const;
/**
 * A drop told to the land (metres, 0 or less; `deepM`: the drop at which all of it is under), slow through the low
 * ground (`lowM`: the top the body was built to). A drop of `deepM` or more, and a body with no ground over its plain,
 * is as told.
 */
export function slowThroughLowM(dropM: number, deepM: number, lowM: number, set: { underM: number; overM: number; from: number; to: number } = RISE.low): number {
  if (!(dropM < 0) || -dropM >= deepM || !(deepM > lowM + set.overM) || !(lowM > 0)) return dropM;
  const t = -dropM / deepM, first = Math.max(0, lowM - set.underM), second = lowM + set.overM;
  if (t < set.from) return -first * (t / set.from);
  if (t < set.to) return -(first + (second - first) * ((t - set.from) / (set.to - set.from)));
  const x = (t - set.to) / (1 - set.to);
  return -(second + (deepM - second) * x * x);
}
/**
 * THE FALL UNDER A GLASS CLOUD AS THE HOUR'S PICTURE COMES. `near`: the rain the picture tells about the fall's place, 0 to 1,
 * or null with no picture held yet; `cross`: how far the rain's own light on the land has crossed in, 0 to 1. None with no
 * picture, so a live visitor is not shown a rain the picture then takes away in one frame; then with the rain's light.
 */
export function fallThere(near: number | null, cross: number, staged = 0): number {
  return Math.max(Math.min(1, Math.max(0, staged)), near === null ? 0 : near * Math.min(1, Math.max(0, cross)));
}
/**
 * The stage's own words for a fall, written here once more since this file reads no scene: the parts of what falls under a
 * glass cloud (`FALL_PARTS`, src/scenes/map/settings.ts), the two values a held fall says and the hold in beats
 * (`BORN_STARTED_VALUE`, `BORN_STOPPED_VALUE`, `FALL_HELD_BEATS`, src/scenes/settings.ts). tests/land-fall.test.ts holds each
 * equal to the stage's.
 */
export const FALL_STAGED = { parts: ['rain', 'snow', 'ice-fall'], started: 'bornStartedBeats', stopped: 'bornStoppedBeats', heldBeats: 1.875 } as const;
/**
 * THE FALL STAGED IN A FRAME (fault of Dec 12, 2026: since `fallThere` gives none with no picture, a glass cloud whose
 * frame holds no rain picture, the kinds Rain, Snow, Ice and Blizzard on the Map, stood with its rain or snow in the air
 * and no light and no specks on the land under it). The stage itself tells the fall: an object of one of `FALL_STAGED.parts`
 * in the frame is the rain, the snow or the sleet under the place's cloud (src/scenes/map/index.ts, `fallOf`). 0 with none,
 * 1 with one as staged; a fall the stage holds back says its beats (`started`, `stopped`: src/scenes/map/fall.ts,
 * `fallByCloud`), and the land's share comes and goes over the same hold, so it does not cut in one frame where the fall
 * itself does not. `fallThere` takes it as its third: the land under a glass cloud shows what falls on it, picture or none.
 */
export function fallStaged(objects: readonly { part: string; values?: Readonly<Record<string, unknown>> }[], set: { parts: readonly string[]; started: string; stopped: string; heldBeats: number } = FALL_STAGED): number {
  let most = 0;
  for (const object of objects) {
    if (!set.parts.includes(object.part)) continue;
    const started = object.values?.[set.started], stopped = object.values?.[set.stopped];
    const share = typeof stopped === 'number' ? 1 - stopped / set.heldBeats : typeof started === 'number' ? started / set.heldBeats : 1;
    most = Math.max(most, Math.min(1, Math.max(0, share)));
  }
  return most;
}
/**
 * How much of the Map's chart light (the Rain layer's fall on the land's light) stands in a carry: whole to the first of
 * `CARRY.chart`, none from the second. The fall is a picture of the land's light, 320 texels across the country; the
 * camera falls toward the cell and a few of its texels came to fill a third of the frame as a pale patch with stepped
 * edges (SEEN Dec 11, 2026, bars 0.44 to 0.62 of Map to Storm). It goes with the cell's own glass, before it is that near.
 */
export function chartStands(object: { values?: Record<string, unknown> }): number {
  const s = object.values?.carryShare;
  if (typeof s !== 'number' || !Number.isFinite(s)) return 1;
  const t = Math.min(1, Math.max(0, (s - CARRY.chart[0]) / (CARRY.chart[1] - CARRY.chart[0])));
  return 1 - t * t * (3 - 2 * t);
}
export function countryStands(object: { values?: Record<string, unknown> }): number {
  const s = object.values?.carryShare;
  if (typeof s !== 'number' || !Number.isFinite(s)) return 1;
  return 1 - Math.min(1, Math.max(0, (s - CARRY.sinksFrom) / (CARRY.goneAt - CARRY.sinksFrom)));
}
/**
 * How far under its place the country stands in a carry, metres at rest (0 or less), by `stands` (`countryStands`). The
 * country is a wide low ground with its ranges on it: sunk evenly, the water crossed the low ground in two frames of 240
 * a bar and the frame went from land to sea at once (MEASURED Dec 11, 2026: 20.05 of 255 between two frames, 3.8 beside
 * them). So the water is brought quickly to just under the low ground (`lowM`, the top the body was built to, less
 * `low.underM`) in the first `low.from` of the going, climbs slowly through the low ground to `low.overM` over it until
 * `low.to`, and takes the ranges (to `highestM` and `underM` more) in what is left.
 */
export function carryDropM(stands: number, lowM: number, highestM: number, underM: number, set: typeof CARRY.low = CARRY.low): number {
  const t = 1 - Math.min(1, Math.max(0, stands));
  if (t <= 0) return 0;
  const first = Math.max(0, lowM - set.underM), second = Math.min(highestM + underM, lowM + set.overM), last = highestM + underM;
  if (t < set.from) return -first * (t / set.from);
  if (t < set.to) return -(first + (second - first) * ((t - set.from) / (set.to - set.from)));
  return -(second + (last - second) * ((t - set.to) / (1 - set.to)));
}
