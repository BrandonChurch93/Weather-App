// The `tonight` unit's staging (kit/spec/MOTION.md 7.3 and 12.6): a long
// glass tube across the sea, cut by both side edges, with an hour sculpture
// over each hour. The tube is one round glass body (the stage's part `ribbon`)
// and each hour is the family's own icon by staging; the glow at the sunrise is
// still a named stand-in. The tube runs where the approved pictures have it and
// each hour hovers over it under its label, not yet on the night's temperatures.

import { defineScene, iconCodeOf, type WorldObject } from '../contract';
import { cameraConfig, metresPerPx, restCamera, screenRest } from '../camera';
import { airOf, box, kindOf, worldOf } from '../shared';
import { HOUR_ICON_PART, HOUR_OVER_TUBE_PX, HOUR_POINTS, LAB_BORROWED, LAB_HOUR_WIDTHS, HOURS, HOURS_AHEAD, OVERRUN_SHARE, PIECE_HALVINGS, PIECE_M, SUNRISE_GLOW_SHARE, SUNRISE_NO_VALUE_HOUR_SHARE, TOP_UNDER_LABEL_PX, TUBE_ROWS } from './settings';

const UNIT = 'tonight';

const MS_PER_HOUR = 3600000;
const HOURS_PER_DAY = 24;
const DEG_PER_RAD = 180 / Math.PI;

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'ribbon', HOUR_ICON_PART, 'sunrise-glow'],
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
    const rows = TUBE_ROWS[layout];
    const width = config.sizes[layout].width;
    const knots: (readonly [number, number])[] = [[0, rows.left], ...points.slice(0, count).map(([column], index) => [column, rows.under[index]] as const), [width, rows.right]];
    // THE LINE IS SMOOTH (LAB, cell ribbon; the lead's order of Dec 10, 2026, 3:54 PM MT: the ribbon's true body). It was straight
    // between two knots, so it had a corner at every hour. It goes through every knot still, by a cubic whose slope at a knot is
    // its two neighbours' (the two ends: the one neighbour's), and level past the edges.
    const slopes = knots.map((_, at) => { const a = knots[Math.max(0, at - 1)], b = knots[Math.min(knots.length - 1, at + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); });
    const rowAt = (column: number): number => {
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
    for (let column = 0; column <= width; column += 1) lowestRow = Math.max(lowestRow, rowAt(column));
    const columnOf = (x: number) => rest.axisX + x / mPerPx;
    const tubeY = (x: number) => hover + tube / 2 + (lowestRow - rowAt(columnOf(x))) * mPerPx;
    // Each hour object stands on its label's column, clear of the tube and of its label: its middle is midway between the line under
    // its label and the line over the tube.
    const centres = Array.from({ length: count }, (_, index) => {
      const [column, labelTop] = points[index];
      const x = xOf(column);
      return { x, y: (yOf(labelTop + TOP_UNDER_LABEL_PX[layout]) + tubeY(x) + tube / 2 + HOUR_OVER_TUBE_PX[layout] * mPerPx) / 2 };
    });

    const objects: WorldObject[] = worldOf(input);
    // Rigid glass (SP35, MOTION 12.15): the tube's straight pieces are one length on the three layouts (`PIECE_M`), laid end to end
    // along the layout's own line from the run's west end; as many as fit in the run, so a narrower frame has fewer of them.
    const runEnd = (frameWidthM * OVERRUN_SHARE) / 2;
    const pieces: { from: number; to: number }[] = [];
    for (let from = -runEnd; ; ) {
      // The step east whose chord along the line is one piece long: the chord grows with the step, so it is found by halving.
      let [least, most] = [0, PIECE_M];
      for (let halving = 0; halving < PIECE_HALVINGS; halving += 1) {
        const step = (least + most) / 2;
        if (Math.hypot(step, tubeY(from + step) - tubeY(from)) < PIECE_M) least = step;
        else most = step;
      }
      const to = from + (least + most) / 2;
      if (to > runEnd) break;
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
      // LAB, cell ribbon, turn 3 (the lead's order of Dec 10, 2026, 3:54 PM MT: "hang what the hour ring already draws at the seats
      // as a first look; make no new icons"): the family's own icon part, by staging only, with the hour's own code. The NOW seat
      // stands in for the nearest whole hour h0 (kit/spec/SCREENS.md line 278), which is `hour[1]`; `hour[k]` is the whole hour k - 1
      // after it (src/data/README.md). It read `hour[0]`, the instant's own code, until the small icons' line of Dec 11, 2026, 1:10 PM MT:
      // on the showcase night that drew the cloud with the bow where the picture has the rain cloud.
      const hoursOn = HOURS_AHEAD[layout][index];
      const own = iconCodeOf(input.values, `hour[${hoursOn + 1}].icon`);
      // Turn 5 (the lead's rulings of Dec 10, 2026, 4:17 PM MT, (a) and (b)): a code the family does not build borrows a body that
      // stands (`LAB_BORROWED`), and the seat's width is the picture's for its kind over what the family fills of a box
      // (`LAB_HOUR_WIDTHS`, the family's to own); a kind the table does not hold keeps the kit's width.
      const code = own === null ? null : (LAB_BORROWED[own] ?? own);
      const kind = code === null ? undefined : LAB_HOUR_WIDTHS.find((row) => row.codes.includes(code));
      const side = kind ? kind.pictureM / kind.fill : hour;
      objects.push(box(UNIT, `tonight.hour.${index}`, HOUR_ICON_PART, [x, y, 0], [side, side, side], { index, of: count, phase: index / count, code }));
    }
    // The warm glow at the time of sunrise, a named stand-in on the tube. The first hour shown is the whole hour nearest the instant
    // (`hour[1]`, src/data/README.md); the sunrise is the value's (`sun.rise`), moved on by whole days until it is ahead (a stand-in for the
    // next sunrise's own time). A sunrise later than the ribbon's run is held at the run's end with `held` true; with no value it stands at
    // the last hour shown with `hoursAhead` null.
    const riseRaw = input.values?.get('sun.rise')?.raw;
    const nearest = Math.floor((input.worldMs + MS_PER_HOUR / 2) / MS_PER_HOUR) * MS_PER_HOUR;
    let hours: number | null = null;
    if (typeof riseRaw === 'number') {
      hours = (riseRaw - nearest) / MS_PER_HOUR;
      hours -= Math.floor(hours / HOURS_PER_DAY) * HOURS_PER_DAY;
    }
    const glow = hour * SUNRISE_GLOW_SHARE;
    // It stands in the tube itself, about the tube's centre line, so it is clear of the hour objects over the tube.
    const end = (frameWidthM * OVERRUN_SHARE) / 2 - glow / 2;
    // The sunrise stands between the two labelled points its time falls between, by the hours each shows.
    const ahead = HOURS_AHEAD[layout];
    const columnAt = (hoursAhead: number): number => {
      let at = 0;
      while (at < count - 2 && hoursAhead > ahead[at + 1]) at += 1;
      const share = (hoursAhead - ahead[at]) / (ahead[at + 1] - ahead[at]);
      return centres[at].x + (centres[at + 1].x - centres[at].x) * share;
    };
    const wanted = hours === null ? centres[Math.round((count - 1) * SUNRISE_NO_VALUE_HOUR_SHARE)].x : columnAt(hours);
    const glowX = Math.min(end, Math.max(-end, wanted));
    objects.push(box(UNIT, 'tonight.sunrise', 'sunrise-glow', [glowX, tubeY(glowX), 0], [glow, glow, glow], { hoursAhead: hours, held: glowX !== wanted, phase: 0 }));
    return { camera: restCamera(config, format, rest, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
