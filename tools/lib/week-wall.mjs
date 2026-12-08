// The ruler of the week row's icons on Now (tools/week-wall.mjs): one picture's cell read for three numbers, the same way
// whatever the picture (the approved one or our own still). Pure: a picture `{ width, height, data }` (RGBA) in, numbers out.
//
// HOW A CELL IS READ, all in the picture's own px (`times` px to a CSS px):
// - THE SEA of a row is the middle colour of the cell's outer strips (SEA_STRIP of the cell's width at each end), the left
//   strip for the left half and the right for the right. A pixel STANDS OUT where a channel departs from its sea by more
//   than STAND_OUT (of 255). THE ICON'S RUN of a row is the longest stretch of such pixels that reaches into the middle
//   half of the cell, gaps of GAP_SHARE of the cell's width joined: a clear body shows the sea through it, and a shade
//   inside a rim may be as dark as the sea (ours was, Dec 8, 2026, and the rim behind it was not reached). A run that
//   reaches one of the strips is no icon's (something crosses the cell's edge there: a rainbow, a field of splashes),
//   and that row has no run.
// - A row is THICK as far as its run is shared by every row within THICK_SHARE of the cell's width above and below it: so
//   a sun's ray, a drop or a bolt, thin things, are no body.
// - THE BELLY is the unbroken rows about the widest thick row whose thick stretch is BELLY of the widest or more. THE ROWS
//   READ are those about the belly's middle row, BAND_SHARE of the cell's width each way: a wall differs along an
//   outline, so both pictures are read at the same place of the body, over many rows.
// - A STEP is the change from one pixel of a row to the next, the largest of the three channels' (of 255). On each row
//   read, THE BODY'S END of a side is put on the glass's outline: the first step from the run's end inward, as far as the
//   run's middle, that is STEP or more and a third of the steepest step there or more, and on the steepest pixel of that
//   one climb (as the framing finder puts a hero's outline, tools/lib/framing-count.mjs). A glow is soft along a row; the
//   outline is hard. No such step: the run's end stands, and the side has no wall.
// - THE WALL of a side is the glass from the body's end inward to the LAST HARD STEP within WALL_REACH of the run's width:
//   a step of STEP or more and of half the steepest step in that reach. A wall is bounded by hard edges (its inner face);
//   a soft shade in the body is not one. No such step in the reach: no wall, 0. THE MIDDLE COLOUR is the middle value, a
//   channel, of the middle third between the two ends.
// - The numbers are the middle values over the rows read: wall left, wall right (px, each with the wall's own mean colour),
//   and the body's middle colour.
// MEASURED by hand on the rows the family read (Dec 8, 2026): approved Desktop 01, TODAY, row 1171 of the picture: sea to
// 330, cream 331 to 337, paler to 341, the body about 130 from 342; our still of tree db66466d, row 1178: sea to 333, a
// bright line 334 to 335, grey-blue 336 to 339, then a soft shade of 25 px into the body.
// It judges nothing. A cell where no body stands out (a dark cloud on a dark sea) says so and gives no number.
// WHERE IT MISREADS, seen on the stills of tree db66466d (Dec 8, 2026), and the ticks over each cell show it:
// - THE STORM (MON): a dark cloud on a dark sea with a rainbow behind it. Ours is read short or not at all.
// - A SUN: its "wall" is the clear shell about the amber core, or the edge of a ray that the rows read cross. NOT A
//   READING on any size (the guard, below): the widest rows are not the ball's middle, so the shell is crossed aslant.
// - A SUN BEHIND A CLOUD: the side toward the sun is read where cloud and sun meet, or on the sun.
// - A shade as dark as the sea and wider than GAP_SHARE of the cell still ends the body before its rim.
// What it reads as a hand does: the clouds (TODAY, TUE, and the cloud's free side on SAT and WED), within 1 px of the
// hand's rows on Desktop (TODAY ours 6 | 9 at row 1178, TUE ours 6 | 7).
// So the sides it misreads are NOT READ by a table, never a number: THE GUARD, below (`NOT_READ`, `guarded`).

/** kit/spec/SCREENS.md, the Week row of Now: the first column's centre, the columns' pitch, the plates' row, CSS px. iPad's
 *  first centre is not written there: seven columns 136 apart about the frame's middle (1194 / 2 - 3 * 136). */
export const ROWS = {
  desktop: { first: 212, pitch: 163.9, row: 643 },
  ipad: { first: 189, pitch: 136, row: 715 },
  iphone: { first: 40, pitch: 53.6, row: 698 },
};
export const DAYS = ['TODAY', 'FRI', 'SAT', 'SUN', 'MON', 'TUE', 'WED'];
/** A cell is a pitch wide and stands over the plates' row: from CELL_TOP of the pitch above it to CELL_FOOT above it. */
const CELL_TOP = 0.7;
const CELL_FOOT = 0.08;
const SEA_STRIP = 0.06;
const STAND_OUT = 24;
const GAP_SHARE = 0.08;
const THICK_SHARE = 0.04;
const BAND_SHARE = 0.04;
const BELLY = 0.9;
const WALL_REACH = 0.15;
const STEP = 12;

const median = (list) => { const sorted = [...list].sort((a, b) => a - b); return sorted[Math.floor(sorted.length / 2)]; };

/** The cell of day `index` (0 is TODAY) on a layout, `{ x0, x1, y0, y1 }` in the picture's own px, cut at the frame. */
export function cellOf(layout, index, times) {
  const { first, pitch, row } = ROWS[layout];
  const middle = first + index * pitch;
  return {
    x0: Math.max(0, Math.round((middle - pitch / 2) * times)), x1: Math.round((middle + pitch / 2) * times),
    y0: Math.round((row - CELL_TOP * pitch) * times), y1: Math.round((row - CELL_FOOT * pitch) * times),
  };
}

/** One cell read: `{ found, why, left, right, middle: [r, g, b], body: { x0, x1 }, rows: [first, last], walls: { left, right } }`, each wall
 *  `{ px, colour, least, most }` (its colour, and the least and most px over the rows read). */
export function wallOf(picture, cell, times) {
  const { width, data } = picture;
  const x0 = Math.max(0, cell.x0); const x1 = Math.min(width, cell.x1); const y0 = Math.max(0, cell.y0); const y1 = Math.min(picture.height, cell.y1);
  const wide = x1 - x0; const high = y1 - y0;
  const at = (x, y) => { const i = (y * width + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
  const none = (why) => ({ found: false, why, left: null, right: null, middle: null, body: null, rows: null, walls: null });
  // The step from pixel x - 1 to x of row y: the largest of the three channels'.
  const step = (x, y) => { const p = at(x, y); const q = at(x - 1, y); return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])); };
  const climb = Math.max(2, Math.round(2 * times));
  const strip = Math.max(2, Math.round(SEA_STRIP * wide));
  const gap = Math.max(1, Math.round(GAP_SHARE * wide));
  const half = x0 + wide / 2;
  // The icon's run on every row: [first pixel, one past the last], or null.
  const runs = [];
  for (let y = y0; y < y1; y += 1) {
    const sea = [0, 1].map((side) => [0, 1, 2].map((c) => median(Array.from({ length: strip }, (_, k) => at(side ? x1 - 1 - k : x0 + k, y)[c]))));
    const loud = (x) => { const p = at(x, y); const s = sea[x < half ? 0 : 1]; return Math.max(Math.abs(p[0] - s[0]), Math.abs(p[1] - s[1]), Math.abs(p[2] - s[2])) > STAND_OUT; };
    let icon = null; let start = null; let end = null; let quiet = 0;
    const close = () => { if (start !== null && end > x0 + wide / 4 && start < x1 - wide / 4 && (!icon || end - start > icon[1] - icon[0])) icon = [start, end]; start = null; };
    for (let x = x0; x < x1; x += 1) {
      if (loud(x)) { if (start === null) start = x; end = x + 1; quiet = 0; } else if (start !== null) { quiet += 1; if (quiet > gap) close(); }
    }
    close();
    // A run that reaches a strip of the cell's own sea is no icon's: something crosses the cell's edge on that row.
    runs.push(icon && icon[0] >= x0 + strip && icon[1] <= x1 - strip ? icon : null);
  }
  // How far each row is thick: what its run shares with every row within `reach` of it.
  const reach = Math.max(1, Math.round(THICK_SHARE * wide));
  let bestRow = null; let bestWide = 0; const widths = new Array(high).fill(0);
  for (let r = reach; r < high - reach; r += 1) {
    let a = -Infinity; let b = Infinity;
    for (let k = r - reach; k <= r + reach; k += 1) { const run = runs[k]; if (!run) { a = Infinity; break; } a = Math.max(a, run[0]); b = Math.min(b, run[1]); }
    widths[r] = b - a;
    if (b - a > bestWide) { bestWide = b - a; bestRow = r; }
  }
  if (bestRow === null || bestWide < wide * 0.1) return none('no body stands out of the sea in the cell');
  // The belly: the rows about the widest whose thick stretch is BELLY of it or more, unbroken; its middle row is read.
  { let top = bestRow; let foot = bestRow;
    while (top > 0 && widths[top - 1] >= BELLY * bestWide) top -= 1;
    while (foot < high - 1 && widths[foot + 1] >= BELLY * bestWide) foot += 1;
    bestRow = Math.round((top + foot) / 2); }
  const band = Math.max(1, Math.round(BAND_SHARE * wide));
  const read = [];
  for (let r = Math.max(0, bestRow - band); r <= Math.min(high - 1, bestRow + band); r += 1) {
    const run = runs[r]; if (!run) continue;
    const y = y0 + r; const [ra, rb] = run;
    const within = Math.max(2, Math.round(WALL_REACH * (rb - ra))); const far = Math.floor((rb - ra) / 2);
    // One side: `end` is the run's end pixel, `way` goes inward. `{ edge, px, colour }`, `edge` the body's end pixel.
    const sideOf = (end, way) => {
      // The step between the pixel n px inward of `end` and the one outward of it.
      const stepAt = (n) => { const x = way > 0 ? end + n : end - n + 1; return x > x0 && x < x1 ? step(x, y) : 0; };
      let most = 0;
      for (let n = -climb; n <= far; n += 1) most = Math.max(most, stepAt(n));
      const least = Math.max(STEP, most / 3);
      let found = null;
      for (let n = -climb; n <= far; n += 1) if (stepAt(n) >= least) { found = n; break; }
      if (found === null) return { edge: end, px: 0, colour: null };
      for (let n = found + 1, best = found; n <= far && stepAt(n) >= STEP; n += 1) if (stepAt(n) > stepAt(best)) { best = n; found = n; }
      const edge = end + way * found;
      let inner = 0;
      for (let n = 1; n <= within; n += 1) inner = Math.max(inner, stepAt(found + n));
      let last = null;
      for (let n = 1; n <= within; n += 1) if (stepAt(found + n) >= Math.max(STEP, inner / 2)) last = n;
      if (last === null) return { edge, px: 0, colour: null };
      const colour = [0, 1, 2].map((c) => { let sum = 0; for (let n = 0; n < last; n += 1) sum += at(edge + way * n, y)[c]; return Math.round(sum / last); });
      return { edge, px: last, colour };
    };
    const left = sideOf(ra, 1); const right = sideOf(rb - 1, -1);
    const a = left.edge; const b = right.edge + 1; if (b - a < wide * 0.1) continue;
    const third = (b - a) / 3;
    const middle = [0, 1, 2].map((c) => { const values = []; for (let x = Math.floor(a + third); x < Math.ceil(b - third); x += 1) values.push(at(x, y)[c]); return median(values); });
    read.push({ y, a, b, middle, left, right });
  }
  if (!read.length) return none('no body stands out of the sea in the cell');
  const side = (name) => {
    const px = median(read.map((one) => one[name].px));
    const colours = read.map((one) => one[name].colour).filter(Boolean);
    return { px, colour: px > 0 && colours.length ? [0, 1, 2].map((c) => median(colours.map((one) => one[c]))) : null, least: Math.min(...read.map((one) => one[name].px)), most: Math.max(...read.map((one) => one[name].px)) };
  };
  const left = side('left'); const right = side('right');
  return {
    found: true, why: null,
    left: left.px, right: right.px,
    middle: [0, 1, 2].map((c) => median(read.map((one) => one.middle[c]))),
    body: { x0: median(read.map((one) => one.a)), x1: median(read.map((one) => one.b)) },
    rows: [read[0].y, read[read.length - 1].y],
    walls: { left, right },
  };
}

/**
 * THE GUARD (the lead's ruling of Dec 8, 2026, 2:18 PM MT): a side the ruler does not read as a hand does prints NOT READ,
 * never a number. Decided by THE CELL'S NAME AND THE SIZE alone, never by a rule of brightness: the table is what was
 * found on the approved pictures of Now and on our stills of trees db66466d and 71aeffb0, each line with the hand's
 * reading that showed it. It holds for the week the showcase shows (TODAY rain, FRI sun, SAT a sun behind a cloud, SUN sun, MON
 * storm, TUE rain, WED a sun behind a cloud); a week of other weather, or icons drawn anew, wants the table read again.
 * A side not named here is read. `all` is every size.
 */
const STORM = 'the storm: a dark cloud on a dark sea with a rainbow behind it; ours is read short or not at all, the picture\'s was never read by a hand';
const SUN_SIDE = 'the sun\'s side: read where cloud and sun meet, or on the sun';
const SUN = 'a sun: the rows read are its widest, not its ball\'s centre, so its ring is crossed aslant and reads wide, and on the small sizes they cross its rays; read by hand from the centre';
const IN_CLOUD = 'ours on iPad: the body\'s end was read inside the cloud';
const BOTH = (why) => ({ left: why, right: why });
export const NOT_READ = {
  all: {
    MON: { picture: BOTH(STORM), ours: BOTH(STORM) },
    SAT: { picture: { right: SUN_SIDE }, ours: { right: SUN_SIDE } },
    WED: { picture: { right: SUN_SIDE }, ours: { right: SUN_SIDE } },
    // The suns, every size, both pictures. Desktop FRI on tree 71aeffb0, frame 600: the picture was read on rows 1201 to
    // 1227 for a ball's centre at row 1181, ours on rows 1178 to 1204 for a centre at 1188.6, and the ruler said 19 | 20
    // for 3 | 4 where a hand reads, straight out from the centre, a rim line of about 4.5 px for about 3. iPad: the
    // picture's SUN read 4 | 6 on a body of 78 px where its FRI, the same sun, read 20 | 18 on 105. iPhone FRI: the
    // picture 3 | 9, ours 5 | 10 on rows across the rays (74 px wide for a ball of about 56).
    FRI: { picture: BOTH(SUN), ours: BOTH(SUN) },
    SUN: { picture: BOTH(SUN), ours: BOTH(SUN) },
  },
  desktop: {},
  ipad: {
    // Ours read 110 and 115 px wide where Desktop's, to scale, give 126 and 125: the left end stood in the cloud.
    SAT: { ours: { left: IN_CLOUD } },
    WED: { ours: { left: IN_CLOUD } },
  },
  iphone: {},
};

/** The guard of one cell: `{ left, right }`, each the reason that side is not read, or null. `whose`: 'picture' or 'ours'. */
export function guardOf(layout, day, whose) {
  if (!ROWS[layout]) throw new Error(`no layout ${layout}: desktop, ipad or iphone`);
  if (!DAYS.includes(day)) throw new Error(`no day ${day}: ${DAYS.join(', ')}`);
  if (whose !== 'picture' && whose !== 'ours') throw new Error(`whose is 'picture' or 'ours', not ${whose}`);
  const lines = [NOT_READ.all[day]?.[whose], NOT_READ[layout][day]?.[whose]];
  const side = (name) => lines.map((line) => line?.[name]).find(Boolean) ?? null;
  return { left: side('left'), right: side('right') };
}

/** A read under its guard. Both sides guarded: the cell is not read at all (its body and middle were read at the same
 *  wrong place), `found` false and `why` the guard's. One side: that side's numbers are null (its wall, and the body's
 *  end on that side, so the body's width too) and `notRead` says why; the other side and the middle stand. A cell the
 *  ruler did not find keeps the ruler's word. */
export function guarded(read, guard) {
  if (!read.found || (!guard.left && !guard.right)) return read;
  if (guard.left && guard.right) {
    const why = guard.left === guard.right ? guard.left : `left, ${guard.left}; right, ${guard.right}`;
    return { found: false, why, left: null, right: null, middle: null, body: null, rows: null, walls: null };
  }
  const empty = { px: null, colour: null, least: null, most: null };
  return {
    ...read,
    left: guard.left ? null : read.left, right: guard.right ? null : read.right,
    walls: { left: guard.left ? empty : read.walls.left, right: guard.right ? empty : read.walls.right },
    body: { x0: guard.left ? null : read.body.x0, x1: guard.right ? null : read.body.x1 },
    notRead: { left: guard.left, right: guard.right },
  };
}

/** The seven cells of a layout, the picture's and ours read the same way and each under its guard. `ours` is the still
 *  read ACROSS; `oursHeight`, where given, the still whose rows are said (`twoOf`). */
export function cellsOf(layout, picture, ours, times, oursHeight = null) {
  return DAYS.map((day, index) => {
    const cell = cellOf(layout, index, times);
    const read = oursHeight ? twoOf(wallOf(ours, cell, times), wallOf(oursHeight, cell, times)) : wallOf(ours, cell, times);
    return { day, cell, picture: guarded(wallOf(picture, cell, times), guardOf(layout, day, 'picture')), ours: guarded(read, guardOf(layout, day, 'ours')) };
  });
}

/** The last line: the mean wall of each side over the cells where that side is read on both, and how many sides are not. */
export function totalOf(layout, cells) {
  const mean = (list) => (list.length ? Math.round((list.reduce((a, b) => a + b, 0) / list.length) * 10) / 10 : null);
  const side = (name) => {
    const both = cells.filter((one) => one.picture[name] !== null && one.ours[name] !== null);
    return `${name.toUpperCase()} over ${both.length} cell${both.length === 1 ? '' : 's'}: ${both.length ? `PICTURE ${mean(both.map((one) => one.picture[name]))} px, OURS ${mean(both.map((one) => one.ours[name]))} px` : 'no number'}`;
  };
  const lost = (whose) => cells.reduce((n, one) => n + (one[whose].left === null ? 1 : 0) + (one[whose].right === null ? 1 : 0), 0);
  return `${layout}: the wall's mean width over the sides read on both, ${side('left')} | ${side('right')}; NOT READ by the guard or the ruler: ${lost('picture')} of ${2 * cells.length} sides of the picture, ${lost('ours')} of ${2 * cells.length} of ours`;
}

const hex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const wallWords = (px, wall, why) => (px === null ? `NOT READ (${why})` : `${px} px${wall?.colour ? ` (${wall.colour.join(' ')})` : ''}`);
const words = (read) => (read.found
  ? `wall left ${wallWords(read.left, read.walls?.left, read.notRead?.left)}, right ${wallWords(read.right, read.walls?.right, read.notRead?.right)}, middle ${read.middle.join(' ')} (${hex(read.middle)}); body ${read.body.x0 === null || read.body.x1 === null ? 'NOT READ across' : `${read.body.x1 - read.body.x0} px wide`}, rows ${read.rows ? `${read.rows[0]} to ${read.rows[1]}` : `NOT READ (${read.rowsWhy})`}`
  : `NOT READ: ${read.why}`);

/** The frame a still was drawn at, read in the record beside it: a whole number, or null where the record names none.
 *  The row's drops are a loop (frame 0 shows one drop under TODAY's cloud, frame 600 three: the lead's ruling of Dec 8,
 *  2026, 2:31 PM MT), so a sheet and a line say the frame of ours; the approved picture has none. */
export const frameOf = (record) => (record && Number.isInteger(record.frame) && record.frame >= 0 ? record.frame : null);
export const frameWords = (frame) => (frame === null ? 'frame UNKNOWN' : `frame ${frame}`);
/** The two frames of a reading, `{ across, height }` (each `frameOf`), as every line says them. */
export const framesWords = (frames) => `across ${frameWords(frames.across)}, height ${frameWords(frames.height)}`;

/**
 * TWO FRAMES (the lead's order of Dec 8, 2026, 2:55 PM MT). The camera breathes (kit/spec/MOTION.md 12.10; in the code
 * src/motion/view.ts `breathing`): `camera.breathe.sideMm` (2) either way aside by the sine of the loop's turn and
 * `camera.breathe.heightMm` (1) in height by its cosine, once a loop of LOOP_BARS (MOTION 2.1). A still's record holds
 * its place in bars (`motionTime`; 240 frames a bar, so a loop is 480 frames). So at frame 600, a quarter of the loop, the
 * whole row stands the breath's full side (by the stage's sum about 6 px of the picture on Desktop, 7 on iPad, 5 on
 * iPhone) and no height; at frames 0 and 240 no side and the full height. What is read ACROSS (a wall, the body's ends,
 * the middle) is read on a still where the side is 0; what is read in HEIGHT (the rows) on one where the height's part is 0.
 */
export const LOOP_BARS = 2;
const REST = 0.02;   // of the breath's whole way: under a tenth of a px of the picture
/** The breath at a still, as shares of its whole way: `{ side, height }`, each -1 to 1; null where the record holds no bars. */
export function breathOf(record) {
  const bars = record?.motionTime;
  if (typeof bars !== 'number' || !Number.isFinite(bars) || bars < 0) return null;
  const turn = 2 * Math.PI * ((bars % LOOP_BARS) / LOOP_BARS);
  return { side: Math.sin(turn), height: Math.cos(turn) };
}
/** Why a still does not serve a reading `way` ('across' or 'height'), or null where it does. */
export function notFor(way, record) {
  if (way !== 'across' && way !== 'height') throw new Error(`a still is read across or height, not ${way}`);
  const part = way === 'across' ? 'side' : 'height';
  const breath = breathOf(record);
  if (!breath) return `${frameWords(frameOf(record))}: its record holds no bars, so whether the camera's breath is at rest ${way.toUpperCase()} is UNKNOWN`;
  if (Math.abs(breath[part]) <= REST) return null;
  return `${frameWords(frameOf(record))} is no frame for ${way.toUpperCase()}: the camera's breath stands ${breath[part].toFixed(2)} of its ${part} there (kit MOTION 12.10); ${way === 'across' ? 'the side is 0 at frames 0 and 240 of the loop\'s 480' : 'the height\'s part is 0 at frames 120 and 360 of the loop\'s 480 (600 is 120)'}`;
}
/** One read of two stills of the same cell: the ACROSS still's walls, body's ends and middle; the HEIGHT still's rows
 *  (`rows`; null and `rowsWhy` where its cell was not read). `rowsAcross` keeps the rows the walls were read on. */
export function twoOf(across, height) {
  if (!across.found) return across;
  return { ...across, rows: height.found ? height.rows : null, rowsAcross: across.rows, ...(height.found ? {} : { rowsWhy: height.why }) };
}

/** The one line of a day: the picture's three numbers and ours. A side or a cell not read says NOT READ and why.
 *  `frames`: the two frames of ours, `{ across, height }` (each `frameOf`; null says UNKNOWN); not given, the line names none. */
export const lineOf = (day, picture, ours, frames) => `${day}: PICTURE ${words(picture)} | OURS${frames === undefined ? '' : `, ${framesWords(frames)},`} ${words(ours)}`;
