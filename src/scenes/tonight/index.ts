// The `tonight` unit's staging (kit/spec/MOTION.md 7.3 and 12.6): a long
// glass tube across the sea, cut by both side edges, with an hour sculpture
// over each hour. The tube is one round glass body (the stage's part `ribbon`);
// the hours are the small icons' part `hour-sculptures`, handed each hour's own
// code; the glow at the sunrise is gold light inside the tube. The tube runs where
// the approved pictures have it on the showcase night and by the hours' temperatures
// on any other (./line.ts); each hour hovers over it under its label.

import { defineScene, iconCodeOf, type WorldObject } from '../contract';
import { cameraConfig, fitFraming, metresPerPx, restCamera, screenRest, shortFraming } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import { HOUR_OVER_TUBE_PX, HOUR_POINTS, HOURS, HOURS_AHEAD, OVERRUN_SHARE, PIECE_HALVINGS, PIECE_M, PAST_LEVEL_SHARE, RUN_PAST_LEAST_PX, SUNRISE_GLOW_SHARE, SUNRISE_NO_VALUE_HOUR_SHARE, TOP_UNDER_LABEL_PX } from './settings';
import { tubeLine, tubeTempNames } from './line';
import { hourIn } from './window';

const UNIT = 'tonight';

const MS_PER_HOUR = 3600000;
const HOURS_PER_DAY = 24;
const DEG_PER_RAD = 180 / Math.PI;

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'ribbon', 'hour-sculptures', 'sunrise-glow'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const heroes = cameraConfig(config).heroes;
    const rest = screenRest(config, UNIT, layout);
    const mPerPx = metresPerPx(config, layout, rest.distanceM);
    const tube = heroes.ribbon.tubeM;
    const hour = heroes.hourSculpture.widthM;
    const hover = heroes.ribbon.hoverM[layout];
    const frameWidthM = config.sizes[layout].width * mPerPx;
    // A column and a row of the reference frame, in metres at the ribbon's distance: the lowest row of the seen box is the hover.
    const xOf = (column: number) => (column - rest.axisX) * mPerPx;
    const yOf = (row: number) => hover + (rest.box.y1 - row) * mPerPx;
    // The tube's centre line is the approved pictures' (`TUBE_ROWS`): a row at each side edge of the frame and one under each labelled
    // hour, straight between two neighbours and level past the edges (the tube is cut by both edges, MOTION 12.6). Its lowest point
    // stands at the hover.
    const points = HOUR_POINTS[layout];
    const count = HOURS[layout];
    // THE NIGHT'S OWN LINE (./line.ts, a line of the small things' builder, Dec 12, 2026): the rows follow the hours' temperatures; with
    // one missing, and on the showcase night, they are the pictures' (`TUBE_ROWS`). An hour's label rides with its tube (`lift`).
    const rows = tubeLine(layout, tubeTempNames(layout).map((name) => { const raw = input.values?.get(name)?.raw; return typeof raw === 'number' ? raw : null; }));
    const width = config.sizes[layout].width;
    // The framing is the one the camera is laid by (`restCamera`); what the window sees past the picture's side is read from it (below,
    // CUT BY THE WINDOW'S OWN SIDES).
    const framing = shortFraming(config, format, rest.box) ?? fitFraming(config, format);
    const pastOf = (metres: number): number => (metres > RUN_PAST_LEAST_PX * mPerPx ? metres : 0);
    const seenPast = { west: pastOf(xOf(0) - xOf((0 - framing.shiftX) / framing.scale)), east: pastOf(xOf((format.width - framing.shiftX) / framing.scale) - xOf(width)) };
    const knots: (readonly [number, number])[] = [[0, rows.left], ...points.slice(0, count).map(([column], index) => [column, rows.under[index]] as const), [width, rows.right]];
    // THE LINE IS SMOOTH (LAB, cell ribbon; the lead's order of Dec 10, 2026, 3:54 PM MT: the ribbon's true body). It was straight
    // between two knots, so it had a corner at every hour. It goes through every knot still, by a cubic whose slope at a knot is
    // its two neighbours' (the two ends: the one neighbour's), and level past the edges.
    const slopes = knots.map((_, at) => { const a = knots[Math.max(0, at - 1)], b = knots[Math.min(knots.length - 1, at + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); });
    // EASES LEVEL PAST A SEEN SIDE (LAB, Dec 15, 2026, the stage's builder; lab only, not passed): level from the picture's very side
    // put a CORNER in the frame where a window sees past that side (SEEN on lab dacc6426a at 768 x 1024, both sides). Past a seen side
    // the line keeps the slope it had at the side and loses it over `PAST_LEVEL_SHARE` of the picture's width, so it comes level with no corner; past a side
    // the window does not see past it is level from the side, as it was, to the bit.
    const levelOver = width * PAST_LEVEL_SHARE;
    const pastRow = (edgeRow: number, slope: number, past: number): number => edgeRow + slope * Math.sign(past) * levelOver * (1 - Math.exp(-Math.abs(past) / levelOver));
    const rowAt = (column: number): number => {
      if (column < 0 && seenPast.west > 0) return pastRow(knots[0][1], slopes[0], column);
      if (column > width && seenPast.east > 0) return pastRow(knots[knots.length - 1][1], slopes[slopes.length - 1], column - width);
      const c = Math.min(width, Math.max(0, column));
      let at = 0;
      while (at < knots.length - 2 && c > knots[at + 1][0]) at += 1;
      const [fromColumn, fromRow] = knots[at];
      const [toColumn, toRow] = knots[at + 1];
      const span = toColumn - fromColumn, t = (c - fromColumn) / span, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * fromRow + (t3 - 2 * t2 + t) * span * slopes[at] + (-2 * t3 + 3 * t2) * toRow + (t3 - t2) * span * slopes[at + 1];
    };
    // The lowest row of the smooth line, read a px at a time: it may lie between two knots.
    let lowestRow = knots[0][1];
    for (let column = -Math.ceil(seenPast.west / mPerPx); column <= width + Math.ceil(seenPast.east / mPerPx); column += 1) lowestRow = Math.max(lowestRow, rowAt(column));
    const columnOf = (x: number) => rest.axisX + x / mPerPx;
    const tubeY = (x: number) => hover + tube / 2 + (lowestRow - rowAt(columnOf(x))) * mPerPx;
    // Each hour object stands on its label's column, clear of the tube and of its label: its middle is midway between the line under
    // its label and the line over the tube.
    // WHOLE IN THE WINDOW (LAB, ./window.ts): on a window narrower than the pictures' the fitted picture is cut by both side edges, and
    // an outer hour's sculpture with it. An outer hour's column moves in by the least that keeps its drawn body in the window; 0 on every frame as
    // wide as the pictures, where the column is the label's own, to the bit. The framing is the one the camera is laid by (`restCamera`).
    const hourWidePx = (hour / mPerPx) * framing.scale;
    // ONE PITCH (the lead's ruling D1821 (2), Dec 14, 2026, 12:25 PM MT: an even pitch across the hours at narrow widths): the hours
    // between take their share of the outer two's moves by their labels' own columns, so the row closes up as one and keeps the
    // pictures' own rhythm, where the outer two alone moving in left the outer gaps pinched.
    const firstColumn = points[0][0], lastColumn = points[count - 1][0];
    const inPx = (column: number): number => hourIn(column * framing.scale + framing.shiftX, hourWidePx, format.width);
    const firstIn = inPx(firstColumn), lastIn = inPx(lastColumn);
    const columnIn = (column: number): number => {
      if (firstIn === 0 && lastIn === 0) return column;
      const share = lastColumn === firstColumn ? 0 : (column - firstColumn) / (lastColumn - firstColumn);
      return column + (firstIn + (lastIn - firstIn) * share) / framing.scale;
    };
    const centres = Array.from({ length: count }, (_, index) => {
      const [pointColumn, pictured] = points[index], labelTop = pictured - rows.lift[index];
      const column = columnIn(pointColumn);
      const x = xOf(column);
      return { x, y: (yOf(labelTop + TOP_UNDER_LABEL_PX[layout]) + tubeY(x) + tube / 2 + HOUR_OVER_TUBE_PX[layout] * mPerPx) / 2 };
    });

    const objects: WorldObject[] = worldOf(input);
    // Rigid glass (SP35, MOTION 12.15): the tube's straight pieces are one length on the three layouts (`PIECE_M`), laid end to end
    // along the layout's own line from the run's west end; as many as fit in the run, so a narrower frame has fewer of them.
    const runEnd = (frameWidthM * OVERRUN_SHARE) / 2;
    // CUT BY THE WINDOW'S OWN SIDES (LAB, Dec 15, 2026, the stage's builder, DECIDED BY THE STAGE under order 278; lab only, not passed):
    // the run was the pictures' width and a share over, so on a window wider for its height than its layout's picture the fitted
    // picture stands with room either side and BOTH ENDS OF THE TUBE stood in the frame, in mid air (SEEN on main b29e9fffa at
    // 768 x 1024: the tube from 12% to 86% of the window's width; MOTION 12.6 has it cut by both edges). What the window sees past
    // the picture's side, metres at the tube's distance, is added to that side's run with the same share over; nothing on a window
    // no wider than the picture, where the run is as it was, to the bit.
    // Under `RUN_PAST_LEAST_PX` of the picture it counts as nothing (a fitted frame's shift is a rounding's breadth off zero).
    const runWest = -runEnd - seenPast.west * OVERRUN_SHARE, runEast = runEnd + seenPast.east * OVERRUN_SHARE;
    const pieces: { from: number; to: number }[] = [];
    for (let from = runWest; ; ) {
      // The step east whose chord along the line is one piece long: the chord grows with the step, so it is found by halving.
      let [least, most] = [0, PIECE_M];
      for (let halving = 0; halving < PIECE_HALVINGS; halving += 1) {
        const step = (least + most) / 2;
        if (Math.hypot(step, tubeY(from + step) - tubeY(from)) < PIECE_M) least = step;
        else most = step;
      }
      const to = from + (least + most) / 2;
      if (to > runEast) break;
      pieces.push({ from, to });
      from = to;
    }
    pieces.forEach(({ from, to }, index) => {
      const rise = tubeY(to) - tubeY(from);
      // Each straight piece lies along the line: turned about the depth axis by its rise.
      objects.push(box(UNIT, `tonight.ribbon.${index}`, 'ribbon', [(from + to) / 2, (tubeY(from) + tubeY(to)) / 2, 0], [PIECE_M, tube, tube], { index, of: pieces.length }, [0, 0, Math.atan2(rise, to - from) * DEG_PER_RAD]));
    });
    for (let index = 0; index < count; index += 1) {
      const { x, y } = centres[index];
      objects.push(box(UNIT, `tonight.hour.${index}`, 'hour-sculptures', [x, y, 0], [hour, hour, hour], { index, of: count, phase: index / count, code: iconCodeOf(input.values, `hour[${HOURS_AHEAD[layout][index] + 1}].icon`) }));
    }
    // The warm glow at the time of sunrise: where the tube's gold begins (the stage's part `sunrise-glow`, src/world/stage/index.ts,
    // `ribbonGlow`: light inside the tube, no body). It was a named stand-in ball on the tube. The first hour shown is the whole hour nearest the instant
    // (`hour[1]`, src/data/README.md); the sunrise is the value's (`sun.rise`), moved on by whole days until it is ahead (a stand-in for the
    // next sunrise's own time). A sunrise later than the ribbon's run is held at the run's end with `held` true; with no value it stands at
    // the last hour shown with `hoursAhead` null.
    // NO SUNRISE IN REACH (KEEPER, Dec 12, 2026; the stage's row (b), told to the stage, not asked): the values say the sun event
    // waited for (`sun.next`) and give no `sun.rise` when no sunrise falls within 24 hours (far northern Alaska, src/data/values.ts,
    // "sun and moon"). SCREENS.md, screen 3: "a warm glow that stands on the ribbon at the time of sunrise": with no such time
    // there is no glow. Until now this fell to the no-value place, so the ribbon's east third stood gold through a polar night
    // (Utqiagvik in December). The object is still handed, at the run's very end (past the last piece, outside the frame) and `held`, which the stage draws no gold for
    // (src/world/stage/index.ts, `ribbonGlow`) and the water reads as gold from the run's end on (src/world/water/tube.ts).
    const riseRaw = input.values?.get('sun.rise')?.raw;
    const noSunrise = typeof riseRaw !== 'number' && input.values?.get('sun.next') !== undefined;
    const nearest = Math.floor((input.worldMs + MS_PER_HOUR / 2) / MS_PER_HOUR) * MS_PER_HOUR;
    let hours: number | null = null;
    if (typeof riseRaw === 'number') {
      hours = (riseRaw - nearest) / MS_PER_HOUR;
      hours -= Math.floor(hours / HOURS_PER_DAY) * HOURS_PER_DAY;
    }
    const glow = hour * SUNRISE_GLOW_SHARE;
    // It stands in the tube itself, about the tube's centre line, so it is clear of the hour objects over the tube.
    // The run's two ends are the run's own (LAB, Dec 15, 2026: on a window that sees past the picture's side the run is longer, above,
    // and a glow held at the picture's run's end stood inside it, so the water's copy had gold east of it on a polar night). On a
    // window no wider than the picture these are the ends they were, to the bit.
    const end = runEast - glow / 2, westEnd = runWest + glow / 2;
    // The sunrise stands between the two labelled points its time falls between, by the hours each shows.
    const ahead = HOURS_AHEAD[layout];
    const columnAt = (hoursAhead: number): number => {
      let at = 0;
      while (at < count - 2 && hoursAhead > ahead[at + 1]) at += 1;
      const share = (hoursAhead - ahead[at]) / (ahead[at + 1] - ahead[at]);
      // By the labels' own columns: the sunrise's place on the tube is its time's, whether or not an outer sculpture has moved in.
      return xOf(points[at][0]) + (xOf(points[at + 1][0]) - xOf(points[at][0])) * share;
    };
    const wanted = hours === null ? xOf(points[Math.round((count - 1) * SUNRISE_NO_VALUE_HOUR_SHARE)][0]) : columnAt(hours);
    const glowX = noSunrise ? runEast : Math.min(end, Math.max(westEnd, wanted));
    objects.push(box(UNIT, 'tonight.sunrise', 'sunrise-glow', [glowX, tubeY(glowX), 0], [glow, glow, glow], { hoursAhead: hours, held: noSunrise || glowX !== wanted, phase: 0 }));
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
