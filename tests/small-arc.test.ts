import { describe, expect, it } from 'vitest';
import { ringMesh, triangleCount } from '../src/world/family/geometry';
import { arcTubeMesh, edgeRingMesh, ringTicksMesh } from '../src/world/small/geometry';
import { arcAt, arcStepOf } from '../src/world/small/index';
import { RING, RING_ARC } from '../src/world/small/settings';

// LAB (the lead's order of Dec 9, 2026, 12:46 PM MT): the ring's tube drawn round its circle as one arc from the NOW seat, by the share `drawn`.
const TURN = 2 * Math.PI, R = 1, TUBE = R * RING.tubeShare, TOP = Math.PI / 2;
/** How far round the way the clock runs an angle is from the top, 0 to a turn. */
const behind = (t: number): number => ((((TOP - t + 1e-6) % TURN) + TURN) % TURN) - 1e-6;

const RAD = Math.PI / 180, CAP = RING.tubeShare, WAVE = RING_ARC.waveDeg * RAD;
/** How far the arc's head (the cap's foremost point) has come at a step: the cap and the ticks' wave past home at the last. */
const headAt = (step: number): number => ((TURN + 3 * CAP + WAVE) * step) / RING_ARC.steps;

describe('the ring drawn round its circle (lab: RING_ARC)', () => {
  it('nothing is drawn at 0; at the first step a round bead, whole at the NOW seat (the lead\'s ruling of 3:40 PM MT)', () => {
    expect(arcAt(TOP, 0).body).toBe(0);
    const one = arcAt(TOP, 1), head = headAt(1);
    // The bead: the tube's full width from the seat, a round cap in front, never longer than what is drawn.
    expect(one.cap).toBeCloseTo(Math.min(CAP, head), 9);
    expect(one.body + one.cap).toBeCloseTo(head, 9);
    expect(one.closes).toBe(1);
    // Its lines: the cap's own round it while it is no longer than its cap; from then the ring's lines stand behind the cap from the seat on.
    expect(arcAt(TOP, 4).lined(TOP)).toBe(1);
  });
  it('the head stands where `drawn` says, at every step, round the way the clock runs from the NOW seat; the tube keeps its full width to its end and the cap is a half ball of its own radius: half a width long, well under the ruling\'s 1.5', () => {
    let last = -1;
    for (let step = 1; step < RING_ARC.steps; step++) {
      const arc = arcAt(TOP, step), head = headAt(step);
      expect(arc.body).toBeCloseTo(Math.min(TURN, Math.max(0, head - CAP)), 9);
      expect(arc.body).toBeGreaterThanOrEqual(last);
      last = arc.body;
      expect(arc.cap).toBeLessThanOrEqual(CAP + 1e-12);
      expect(arc.cap / (2 * RING.tubeShare)).toBeLessThanOrEqual(1.5);
    }
  });
  it('the close does not pop: the cap\'s lines fall to nothing as the cap runs into the tube\'s own start, and at the last step before the whole ring the tube is whole at home and every tick is whole', () => {
    let last = 1;
    for (let step = 1; step < RING_ARC.steps; step++) { const c = arcAt(TOP, step).closes; expect(c).toBeLessThanOrEqual(last); last = c; }
    const arc = arcAt(TOP, RING_ARC.steps - 1), gap = TURN / RING.ticks.count;
    expect(arc.body).toBeCloseTo(TURN, 9);
    expect(arc.cap).toBe(0);
    expect(arc.closes).toBe(0);
    for (let k = 0; k < RING.ticks.count; k++) expect(arc.grown(k * gap)).toBeGreaterThan(0.99);
  });
  it('the tube lies on the ring\'s own circle from the NOW seat to its end at its full width, with rings at the tree\'s own steps and one at each exact end; past its end a half ball closes it', () => {
    const arc = arcAt(TOP, 100), open = arcTubeMesh(R, TUBE, RING.steps, RING.sides, arc.from, -arc.body, [false, false], RING_ARC.capRings), mesh = arcTubeMesh(R, TUBE, RING.steps, RING.sides, arc.from, -arc.body, [false, true], RING_ARC.capRings);
    const rings = open.positions.length / 3 / RING.sides, step = TURN / RING.steps;
    for (let v = 0; v < open.positions.length; v += 3) {
      const [x, y, z] = [open.positions[v], open.positions[v + 1], open.positions[v + 2]];
      expect(behind(Math.atan2(y, x))).toBeLessThanOrEqual(arc.body + 1e-5);
      expect(Math.hypot(Math.hypot(x, y) - R, z)).toBeCloseTo(TUBE, 6);
    }
    let between = 0;
    for (let i = 0; i < RING.steps; i++) { const d = behind(i * step); if (d > 1e-6 && d < arc.body - 1e-6) between++; }
    expect(rings).toBe(between + 2);
    expect(triangleCount(open)).toBe((rings - 1) * RING.sides * 2);
    // The cap: `capRings` rings more, every point of them the tube's radius from the middle of the tube's end, none behind the end.
    expect(mesh.positions.length / 3 / RING.sides).toBe(rings + RING_ARC.capRings);
    const end = TOP - arc.body, ex = Math.cos(end) * R, ey = Math.sin(end) * R;
    let far = 0;
    for (let v = 0; v < RING_ARC.capRings * RING.sides * 3; v += 3) {
      const [x, y, z] = [mesh.positions[v], mesh.positions[v + 1], mesh.positions[v + 2]], along = (x - ex) * Math.sin(end) - (y - ey) * Math.cos(end);
      expect(Math.hypot(x - ex, y - ey, z)).toBeCloseTo(TUBE, 6);
      expect(along).toBeGreaterThan(0);
      far = Math.max(far, along);
    }
    expect(far).toBeCloseTo(TUBE, 6);
  });
  it('a whole turn of it is the family\'s ring: the same points, ring for ring', () => {
    const whole = arcTubeMesh(R, TUBE, RING.steps, RING.sides, 0, TURN, [false, false]), tree = ringMesh(R, TUBE, RING.steps, RING.sides);
    expect(whole.positions.length).toBe(tree.positions.length + RING.sides * 3);
    for (let v = 0; v < tree.positions.length; v++) expect(whole.positions[v]).toBeCloseTo(tree.positions[v], 6);
  });
  it('the ticks come as a wave (the lead\'s ruling of 2:35 PM MT): each grows behind the whole glass\'s end over the wave\'s length, eased, so a wave\'s length of them over a tick\'s gap are growing at once, and none stands before the whole glass', () => {
    const gap = TURN / RING.ticks.count, most = Math.ceil(WAVE / gap);
    // No tick before the arc is RING_ARC.ticks.from of the turn long; the ticks' front then runs from the seat to the tube's end (never past it, never back).
    let front = 0;
    for (let step = 1; step < RING_ARC.steps; step++) {
      const arc = arcAt(TOP, step), back = headAt(step) - 3 * CAP, part = step / RING_ARC.steps;
      let grown = 0;
      for (let k = 0; k < RING.ticks.count; k++) { const g = arc.grown(k * gap); if (part <= RING_ARC.ticks.from) expect(g).toBe(0); if (behind(k * gap) >= back) expect(g).toBe(0); grown += g; }
      expect(grown).toBeGreaterThanOrEqual(front - 1e-9); front = grown;
    }
    for (const step of [60, 120, 180]) {
      const arc = arcAt(TOP, step), back = headAt(step) - 3 * CAP;
      let growing = 0;
      for (let k = 0; k < RING.ticks.count; k++) { const at = behind(k * gap), g = arc.grown(k * gap); if (at >= back) expect(g).toBe(0); if (at <= back - WAVE) expect(g).toBe(1); if (g > 0 && g < 1) growing++; }
      expect(growing).toBeGreaterThanOrEqual(most - 1);
      expect(growing).toBeLessThanOrEqual(most);
      expect(arc.grown(TOP - (back - WAVE / 2))).toBeCloseTo(0.5, 6);
    }
    // A tick half grown is half as long: its far end stands half way from the tube to its whole length.
    const far = (mesh: { positions: Float32Array }): number => { let least = Infinity; for (let v = 0; v < mesh.positions.length; v += 3) least = Math.min(least, Math.hypot(mesh.positions[v], mesh.positions[v + 1])); return least; };
    const one = { ...RING.ticks, count: 1, every: 2 }, whole = far(ringTicksMesh(R, one)), half = far(ringTicksMesh(R, one, () => 0.5));
    expect(RING.ticks.from - half).toBeCloseTo((RING.ticks.from - whole) / 2, 2);
    // At rest (no share handed) a tick is the tree's own, to the bit.
    expect(Array.from(ringTicksMesh(R, RING.ticks, () => 1).positions)).toEqual(Array.from(ringTicksMesh(R, RING.ticks).positions));
  });
  it('the two edge lines run round the end and meet (the lead\'s ruling of 3:40 PM MT): past the last ring at the tube\'s end each line turns a quarter round the cap to its foremost point on the ring\'s own circle', () => {
    const arc = arcAt(TOP, 100), sunny = { x: 0, y: 1 }, steps = RING.core.steps * RING_ARC.lineSteps, n = RING.edge.widths.length + 1, at = (((arc.from - arc.body) % TURN) + TURN) % TURN;
    const line = edgeRingMesh(R, TUBE, RING.edge, sunny, false, steps, 2 * TUBE * RING.core.fade, RING.edge.low, RING.core.facing.high, { x: 0, y: 0 }, arc.lined, { at, part: arc.closes, rings: RING_ARC.capRings });
    expect(line.positions.length / 3).toBe((steps + 1 + RING_ARC.capRings) * n);
    const ex = Math.cos(at) * R, ey = Math.sin(at) * R, row = (ring: number, j: number): [number, number] => [line.positions[(ring * n + j) * 3], line.positions[(ring * n + j) * 3 + 1]];
    for (let j = 0; j < n; j++) {
      // The ring at the tube's end is exact, and each row keeps its own distance from the middle of the tube's end all the way round: a half circle's quarter.
      const [x0, y0] = row(steps, j), reach = Math.hypot(x0 - ex, y0 - ey);
      expect(Math.hypot(Math.cos(Math.atan2(y0, x0)) - Math.cos(at), Math.sin(Math.atan2(y0, x0)) - Math.sin(at))).toBeLessThan(1e-6);
      for (let k = 1; k <= RING_ARC.capRings; k++) { const [x, y] = row(steps + k, j); expect(Math.hypot(x - ex, y - ey)).toBeCloseTo(reach, 6); }
      // At the last ring the row stands on the ring's own circle, `reach` in front of the end: where the other line's row meets it.
      const [xl, yl] = row(steps + RING_ARC.capRings, j);
      expect((xl - ex) * Math.sin(at) - (yl - ey) * Math.cos(at)).toBeCloseTo(reach, 6);
      expect(Math.abs((xl - ex) * Math.cos(at) + (yl - ey) * Math.sin(at))).toBeLessThan(1e-6);
    }
    // No line in front of the tube's end but the cap's: every regular ring past the end is cut.
    expect(arc.lined(TOP - arc.body + 1e-4)).toBe(1);
    expect(arc.lined(TOP - arc.body - 1e-4)).toBe(0);
    // At rest (no share, no end) the line is the tree's own, to the bit.
    const rest = (extra: boolean) => Array.from(extra ? edgeRingMesh(R, TUBE, RING.edge, sunny, false, RING.core.steps, 2 * TUBE * RING.core.fade, RING.edge.low, RING.core.facing.high, { x: 0, y: 0 }, () => 1) .positions : edgeRingMesh(R, TUBE, RING.edge, sunny, false, RING.core.steps, 2 * TUBE * RING.core.fade, RING.edge.low, RING.core.facing.high).positions);
    expect(rest(true)).toEqual(rest(false));
  });
  it('the close (row 353, cell A): once the head is within a cap of the round end at the seat the ring is whole and has no round end left; before that the lines stand on the ring\'s own steps with rows of their own at the arc\'s two ends only', () => {
    let joined = false;
    for (let step = 1; step < RING_ARC.steps; step++) {
      const arc = arcAt(TOP, step);
      // Once joined, joined to the last step; and it is joined exactly from where the two round ends would be less than a cap apart.
      expect(arc.joined).toBe(headAt(step) >= TURN - 2 * CAP);
      if (joined) expect(arc.joined).toBe(true);
      joined = arc.joined;
      // No pinch: while the arc still has its two ends, the head's foremost point is a cap or more short of the seat's round end.
      if (!arc.joined) expect(TURN - CAP - headAt(step)).toBeGreaterThan(CAP);
    }
    // No line across the tube from 0.94 of the way on (the lead's bar): the tube there is the ring's own.
    for (let step = Math.floor(0.94 * RING_ARC.steps); step < RING_ARC.steps; step++) expect(arcAt(TOP, step).joined).toBe(true);
    expect(RING_ARC.lineSteps).toBe(1);
    const arc = arcAt(TOP, 100), sunny = { x: 0, y: 1 }, n = RING.edge.widths.length + 1, at = (((arc.from - arc.body) % TURN) + TURN) % TURN, fade = 2 * TUBE * RING.core.fade;
    const whole = edgeRingMesh(R, TUBE, RING.edge, sunny, false, RING.core.steps, fade, RING.edge.low, RING.core.facing.high), line = edgeRingMesh(R, TUBE, RING.edge, sunny, false, RING.core.steps, fade, RING.edge.low, RING.core.facing.high, { x: 0, y: 0 }, arc.lined, { at, part: arc.closes, rings: RING_ARC.capRings }, arc.rows.edge);
    expect(line.positions.length / 3).toBe((RING.core.steps + arc.rows.edge.length + 1 + RING_ARC.capRings) * n);
    // Every row of the closed ring's line that the arc has reached stands in the arc's line, to the bit.
    const rows = new Set<string>(); let reached = 0; for (let v = 0; v < line.positions.length; v += 3 * n) rows.add(Array.from(line.positions.subarray(v, v + 3 * n)).join(','));
    for (let i = 0; i < RING.core.steps; i++) if (arc.lined((TURN * i) / RING.core.steps) === 1) { reached += 1; expect(rows.has(Array.from(whole.positions.subarray(i * 3 * n, (i + 1) * 3 * n)).join(','))).toBe(true); }
    expect(reached).toBeGreaterThan(RING.core.steps / 3);
    // The core's own rows: its start (nothing at the seat, whole a quarter cap on) and its end (whole an eighth of a cap behind the tube's end, nothing an eighth past it).
    expect(arc.rows.core.length).toBe(11);
    expect(arc.shown(arc.rows.core[0])).toBeLessThan(1e-3);
    expect(arc.shown(arc.rows.core[4])).toBeCloseTo(1, 5);
    expect(arc.shown(arc.rows.core[5])).toBeCloseTo(1, 5);
    expect(arc.shown(arc.rows.core[10])).toBeLessThan(1e-3);
  });
  it('the lit core ends inside the cap, round: full an eighth of a cap behind the tube\'s end, nothing an eighth of the way into the cap, and it begins round at the seat', () => {
    const arc = arcAt(TOP, 120), back = headAt(120) - CAP;
    expect(arc.shown(TOP - 0.1)).toBe(1);
    expect(arc.shown(TOP - (back - CAP / 4))).toBeCloseTo(1, 6);
    expect(arc.shown(TOP - (back - CAP / 8))).toBeCloseTo(1, 6);
    expect(arc.shown(TOP - (back + CAP / 8))).toBeCloseTo(0, 5);
    expect(arc.shown(TOP)).toBeCloseTo(0, 5);
    expect(arc.shown(TOP - CAP / 8)).toBeCloseTo(Math.sqrt(0.75), 6);
    expect(arc.shown(TOP - CAP / 4)).toBeCloseTo(1, 6);
    expect(arc.shown(TOP - back)).toBeCloseTo(Math.sqrt(0.75), 6);
    expect(arc.shown(TOP - (back + CAP / 4))).toBeCloseTo(0, 5);
    expect(arc.shown(TOP - back - CAP)).toBe(0);
    expect(arc.shown(TOP + 0.2)).toBe(0);
  });
  it('the head stands at the handed share to a sixteenth of a step, not on the nearest whole step (lab, row 353, cell C: the lead\'s ruling of Dec 10, 2026, 1:37 PM MT)', () => {
    expect(RING_ARC.fine).toBe(16);
    // The handed share to the step: never further than half a `fine`th of a step from where the stage's clock puts it, the ends exact.
    expect(arcStepOf(0)).toBe(0); expect(arcStepOf(1)).toBe(RING_ARC.steps); expect(arcStepOf(-1)).toBe(0); expect(arcStepOf(2)).toBe(RING_ARC.steps); expect(arcStepOf(1 / RING_ARC.steps)).toBe(1);
    for (let k = 0; k <= 1000; k++) { const drawn = k / 1000; expect(Math.abs(arcStepOf(drawn) - drawn * RING_ARC.steps)).toBeLessThanOrEqual(0.5 / RING_ARC.fine + 1e-9); }
    // The tube's end at a part step stands between its whole steps' places, by the part: the head's angle is the handed one.
    let last = -1;
    for (let step = 1; step < RING_ARC.steps - 1; step += 0.3125) {
      const arc = arcAt(TOP, step), head = headAt(step);
      expect(arc.body).toBeCloseTo(Math.min(TURN, Math.max(0, head - Math.min(CAP, head))), 9);
      if (head - CAP < TURN) expect(arc.body + arc.cap).toBeCloseTo(head, 9);
      expect(arc.body).toBeGreaterThanOrEqual(last);
      last = arc.body;
      expect(arc.joined).toBe(head >= TURN - 2 * CAP);
    }
    // The first bead is told by "no more than one step": below it the bead is the head's own length, never longer than what is drawn.
    for (const step of [0.25, 0.5, 1]) { const arc = arcAt(TOP, step); expect(arc.body).toBe(0); expect(arc.cap).toBeCloseTo(headAt(step), 12); }
  });
});
