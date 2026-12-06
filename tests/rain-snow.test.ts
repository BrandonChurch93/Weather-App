// The falling snow (kit/spec/MOTION.md 3.9) and the blizzard's driving snow (3.10) as one part: every flake is a slot
// of one seeded list and a formula of the share of the loop. "Light 15, moderate 28, heavy 50"; "No two flakes share
// speed, sway and rotation"; "at least three depths"; "No flake travels in a straight line"; under reduced motion
// "half the flakes, no rotation". Driving "when wind is 35 mph or more".
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { crystal, flakesMesh, flakeTriangles, grainTriangles, hubTriangles, streakTriangles } from '../src/world/weather/flake';
import { flakesShown, snowBox } from '../src/world/weather/parts';
import { SNOW } from '../src/world/weather/settings';
import { buildFlakes, fallShare, flakeAt, flakeFalls, snowAir, snowCount, snowCountMost, snowLeanTan, type SnowBox } from '../src/world/weather/snow';

const LOOP_S = 8, S = 0.5;
const flakes = buildFlakes(7, LOOP_S);
const box: SnowBox = { x: 0, z: 0, w: 0.6, d: 0.3, top: 0.23 };
const still = { across: 0, windMph: 0, driving: false };
const snow = (values: Record<string, unknown>, more: Partial<WorldObject> = {}): WorldObject =>
  ({ id: 'world.snow', part: 'snow', unit: 'm', at: { position: [0, 0.115, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [0.6, 0.23, 0.3], values, ...more }) as unknown as WorldObject;

describe('the snow', () => {
  it('keeps the count its word asks, two small flakes to a large one, and half of them under reduced motion', () => {
    expect([snowCount('light'), snowCount('moderate'), snowCount('heavy')]).toEqual([15, 28, 50]);
    expect(snowCount(null)).toBe(28); expect(snowCount('sleet')).toBe(28); expect(snowCountMost()).toBe(50);
    for (const word of ['light', 'moderate', 'heavy']) {
      const whole = flakesShown(flakes, snow({ snowWord: word }), false, false, LOOP_S).list;
      expect(whole.filter((flake) => flake.large).length).toBe(snowCount(word));
      expect(whole.filter((flake) => !flake.large).length).toBe(snowCount(word) * SNOW.smallPer);
      const half = flakesShown(flakes, snow({ snowWord: word }), false, true, LOOP_S).list;
      expect(half.filter((flake) => flake.large).length).toBe(Math.round(snowCount(word) * 0.5));
    }
    // A lighter snow is the first flakes of a heavier one, and an object half born shows half.
    const light = flakesShown(flakes, snow({ snowWord: 'light' }), false, false, LOOP_S).list, heavy = flakesShown(flakes, snow({ snowWord: 'heavy' }), false, false, LOOP_S).list;
    expect(light.filter((flake) => flake.large).every((flake) => heavy.includes(flake))).toBe(true);
    expect(flakesShown(flakes, snow({ snowWord: 'heavy', born: 0.5 }), false, false, LOOP_S).list.filter((flake) => flake.large).length).toBe(25);
  });

  it('is the same list from the same seed, and no two flakes share speed, sway and spin', () => {
    expect(buildFlakes(7, LOOP_S)).toEqual(flakes);
    expect(buildFlakes(8, LOOP_S)).not.toEqual(flakes);
    const keys = new Set(flakes.map((flake) => `${flakeFalls(flake, LOOP_S, box.top).falls}/${flake.speed01.toFixed(6)}/${flake.swayTurns}/${flake.swayPhase.toFixed(6)}/${flake.spinTurns}`));
    expect(keys.size).toBe(flakes.length);
    // The speeds are spread through the whole range, not gathered.
    const speeds = flakes.filter((flake) => flake.large).slice(0, 15).map((flake) => flake.speed01).sort((a, b) => a - b);
    expect(speeds[speeds.length - 1]! - speeds[0]!).toBeGreaterThan(0.8);
    for (const flake of flakes) { expect(Math.abs(flake.spinTurns)).toBeGreaterThanOrEqual(1); expect(Number.isInteger(flake.spinTurns)).toBe(true); }
  });

  it('stands at three depths or more, large before and behind, small farther back', () => {
    const large = flakes.filter((flake) => flake.large).slice(0, 28), thirds = new Set<number>();
    for (const flake of large) thirds.add(Math.min(2, Math.floor(((flakeAt(flake, 0.31, LOOP_S, box, still, S).z / box.d - SNOW.large.depth[0]) / (SNOW.large.depth[1] - SNOW.large.depth[0])) * 3)));
    expect(thirds.size).toBe(3);
    for (const flake of flakes) {
      const z = flakeAt(flake, 0.31, LOOP_S, box, still, S).z / box.d, depth = flake.large ? SNOW.large.depth : SNOW.small.depth;
      expect(z).toBeGreaterThanOrEqual(depth[0] - 1e-9); expect(z).toBeLessThanOrEqual(depth[1] + 1e-9);
    }
  });

  it('falls at its own steady speed inside the named range, never in a straight line, and closes the loop', () => {
    for (const flake of flakes.slice(0, 40)) {
      const fall = flakeFalls(flake, LOOP_S, box.top);
      expect(Number.isInteger(fall.falls)).toBe(true);
      expect(fall.speedMS).toBeGreaterThan(SNOW.fallMS[0] * 0.85); expect(fall.speedMS).toBeLessThan(SNOW.fallMS[1] * 1.15);
      // The loop closes: the share 1 is the share 0.
      const a = flakeAt(flake, 0, LOOP_S, box, still, S), b = flakeAt(flake, 1, LOOP_S, box, still, S);
      expect(b.x).toBeCloseTo(a.x, 9); expect(b.y).toBeCloseTo(a.y, 9); expect(Math.cos(b.turn)).toBeCloseTo(Math.cos(a.turn), 9); expect(Math.sin(b.rock)).toBeCloseTo(Math.sin(a.rock), 9);
      // Inside one fall the height falls steadily and the flake sways off the straight line by its size.
      const u0 = (1 - flake.phase) / fall.falls, step = 1 / fall.falls / 16, xs: number[] = [], ys: number[] = [];
      for (let i = 1; i < 16; i++) { const now = flakeAt(flake, (u0 + i * step) % 1, LOOP_S, box, still, S); xs.push(now.x); ys.push(now.y); }
      for (let i = 1; i < ys.length; i++) expect(ys[i]! - ys[i - 1]!).toBeCloseTo(-box.top / 16, 9);
      expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(0);
      expect(flake.swayTurns).toBeGreaterThanOrEqual(Math.round(LOOP_S / SNOW.sway.periodS[1])); expect(flake.swayTurns).toBeLessThanOrEqual(Math.round(LOOP_S / SNOW.sway.periodS[0]));
      expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(SNOW.sway.perSize * flake.sizeM * 2 + 1e-9);
    }
    expect(SNOW.sway.perSize).toBeGreaterThan(0);
  });

  it('grows in at the top and melts at the water, and does not spin under reduced motion', () => {
    const flake = flakes[0]!, fall = flakeFalls(flake, LOOP_S, box.top), u0 = (1 - flake.phase) / fall.falls, at = (u: number, reduced = false) => flakeAt(flake, (u0 + u / fall.falls) % 1, LOOP_S, box, still, S, reduced);
    expect(at(1e-6).grown).toBeLessThan(0.01); expect(at(0.5).grown).toBe(1); expect(at(1 - 1e-6).grown).toBeLessThan(0.01);
    expect(at(1e-6).y).toBeCloseTo(box.top, 4); expect(at(1 - 1e-6).y).toBeCloseTo(0, 4);
    expect(at(0.5).turn).not.toBe(flake.turn0);
    expect(at(0.2, true).turn).toBe(flake.turn0); expect(at(0.7, true).turn).toBe(flake.turn0);
    expect(Math.abs(flake.turn0)).toBeLessThanOrEqual((SNOW.restTurnDeg * Math.PI) / 180);
  });

  it('leans by the wind over its fall, never past the cap, by the named share of the path', () => {
    expect(snowLeanTan(0, 0.3, S)).toBe(0);
    const calm = snowLeanTan(0.2, 0.3, S), cap = Math.tan((SNOW.lean.mostDeg * Math.PI) / 180) * SNOW.lean.share;
    expect(calm).toBeGreaterThan(0); expect(calm).toBeLessThan(cap);
    expect(snowLeanTan(0.4, 0.3, S)).toBeCloseTo(calm * 2, 12);
    expect(snowLeanTan(SNOW.lean.calmMph, 0.3, S)).toBeCloseTo(cap, 12); // the picture's wind: the law at its cap, by the share
    // From there to the driving snow's wind the lean goes to the driving snow's own path with no jump (the lead's ruling of Dec 6, 4:27 PM MT).
    const driven = Math.tan(((90 - (SNOW.driving.dropDeg[0] + SNOW.driving.dropDeg[1]) / 2) * Math.PI) / 180);
    expect(snowLeanTan(SNOW.driving.fromMph, 0.3, S)).toBeCloseTo(driven, 9); expect(snowLeanTan(60, 0.3, S)).toBeCloseTo(driven, 9);
    for (let mph = 0; mph < 40; mph += 0.25) {
      const stepDeg = (Math.atan(snowLeanTan(mph + 0.25, 0.3, S)) - Math.atan(snowLeanTan(mph, 0.3, S))) * (180 / Math.PI);
      expect(stepDeg).toBeGreaterThanOrEqual(-1e-9); expect(stepDeg).toBeLessThan(2);
    }
    expect(SNOW.lean.share).toBeGreaterThan(0); expect(SNOW.lean.share).toBeLessThanOrEqual(1);
    // The wind's side is the across-screen share of the wind against the heading, as the rain's lean has it.
    expect(snowAir({ windFromDeg: 270, windMph: 10 }, 0, null).across).toBeCloseTo(1, 12);
    expect(snowAir({ windFromDeg: 90, windMph: 10 }, 0, null).across).toBeCloseTo(-1, 12);
    expect(snowAir({ windFromDeg: null, windMph: null }, 0, null)).toEqual({ across: 0, windMph: 0, driving: false });
    const flake = flakes[0]!, fall = flakeFalls(flake, LOOP_S, box.top), u0 = (1 - flake.phase) / fall.falls, loop = (u0 + 0.5 / fall.falls) % 1;
    const windy = flakeAt(flake, loop, LOOP_S, box, { across: 1, windMph: 6, driving: false }, S), none = flakeAt(flake, loop, LOOP_S, box, still, S);
    expect(windy.x - none.x).toBeCloseTo(snowLeanTan(6, fall.speedMS, S) * 0.5 * box.top, 9);
  });

  it('drives across its box with the wind from 35 mph, dropping under the level and scattering in depth', () => {
    expect(SNOW.driving.fromMph).toBe(35);
    expect(snowAir({ windFromDeg: 270, windMph: 38 }, 0, 34.9).driving).toBe(false);
    expect(snowAir({ windFromDeg: 270, windMph: 38 }, 0, 35).driving).toBe(true);
    expect(snowAir({ windFromDeg: 270, windMph: 38 }, 0, null).driving).toBe(false);
    const wide: SnowBox = { x: 0, z: -1, w: 6, d: 1, top: 1.3 }, air = { across: 1, windMph: 38, driving: true };
    const shown = flakesShown(flakes, snow({ windMph: 38 }), true, false, LOOP_S).list;
    expect(shown.length).toBe(SNOW.driving.count);
    expect(flakesShown(flakes, snow({ windMph: 38 }), true, true, LOOP_S).list.length).toBe(SNOW.driving.count / 2);
    for (const flake of shown.slice(0, 40)) {
      const a = flakeAt(flake, 0.2, LOOP_S, wide, air, S), b = flakeAt(flake, 0.2 + 1 / (LOOP_S * 60), LOOP_S, wide, air, S);
      expect(Math.abs(a.x)).toBeLessThanOrEqual(3 + 1e-9);
      expect(a.sizeM).toBeGreaterThanOrEqual(SNOW.driving.sizeM[0]); expect(a.sizeM).toBeLessThanOrEqual(SNOW.driving.sizeM[1]);
      if (b.x > a.x) { // the same crossing: with the wind, and down by 5 to 15 degrees under the level but for its sway
        const speed = (b.x - a.x) * 60;
        expect(speed).toBeGreaterThan(SNOW.driving.speedMS * (38 / 35) * (1 - SNOW.driving.vary) * 0.9);
        expect(speed).toBeLessThan(SNOW.driving.speedMS * (38 / 35) * (1 + SNOW.driving.vary) * 1.1);
      }
      // Its path in the picture's plane: with the wind, 5 to 15 degrees under the level; its speed the box's width a whole number of times a loop.
      expect(-a.pathRad * (180 / Math.PI)).toBeGreaterThanOrEqual(SNOW.driving.dropDeg[0] - 1e-9); expect(-a.pathRad * (180 / Math.PI)).toBeLessThanOrEqual(SNOW.driving.dropDeg[1] + 1e-9);
      expect(Number.isInteger(Math.round((a.speedMS * LOOP_S) / wide.w * 1e9) / 1e9)).toBe(true);
      const back = flakeAt(flake, 0.2, LOOP_S, wide, { ...air, across: -1 }, S);
      expect(back.x).toBeCloseTo(-a.x, 9);
      const c = flakeAt(flake, 0, LOOP_S, wide, air, S), d = flakeAt(flake, 1, LOOP_S, wide, air, S);
      expect(d.x).toBeCloseTo(c.x, 9); expect(d.y).toBeCloseTo(c.y, 9); expect(d.z).toBeCloseTo(c.z, 9);
    }
  });

  it('places each fall by the flake\'s own number alone, the same on any frame asked alone', () => {
    expect(fallShare(12345, 0)).toBe(fallShare(12345, 0));
    expect(fallShare(12345, 0)).not.toBe(fallShare(12345, 1));
    const shares = Array.from({ length: 400 }, (_, n) => fallShare(987654321, n));
    expect(Math.min(...shares)).toBeGreaterThanOrEqual(0); expect(Math.max(...shares)).toBeLessThan(1);
    expect(shares.reduce((sum, share) => sum + share, 0) / shares.length).toBeCloseTo(0.5, 1);
  });

  it('reads its box from the frame\'s object: the middle, the width and depth, the top over the water', () => {
    expect(snowBox(snow({}))).toEqual({ x: 0, z: 0, w: 0.6, d: 0.3, top: 0.23 });
    const moved = snowBox(snow({}, { at: { position: [0.1, 0.65, -1], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [6, 1.3, 1] } as Partial<WorldObject>));
    expect(moved.x).toBe(0.1); expect(moved.z).toBe(-1); expect(moved.w).toBe(6); expect(moved.d).toBe(1); expect(moved.top).toBeCloseTo(1.3, 12);
  });

  it('is a closed body of six arms with a plate at the middle, its faces flat and turned outward; the small snow is round grains', () => {
    const closed = (triangles: number[][][]) => {
      const edges = new Map<string, number>(), key = (p: number[]) => p.map((v) => v.toFixed(9)).join(',');
      for (const triangle of triangles) for (let i = 0; i < 3; i++) {
        const a = key(triangle[i]!), b = key(triangle[(i + 1) % 3]!);
        edges.set(`${a}|${b}`, (edges.get(`${a}|${b}`) ?? 0) + 1);
      }
      for (const [edge, count] of edges) { const [a, b] = edge.split('|'); expect(count).toBe(1); expect(edges.get(`${b}|${a}`)).toBe(1); }
    };
    for (const barbs of [false, true]) {
      const size = 0.03, triangles = flakeTriangles(size, barbs), crystals = SNOW.shape.arms * 8 * (barbs ? 1 + SNOW.shape.barbs.length * 2 : 1);
      expect(triangles.length).toBe(crystals + (barbs ? SNOW.shape.arms * 2 : 0));
      // Each crystal is closed, and the plate: every edge is walked once each way.
      for (let from = 0; from < crystals; from += 8) closed(triangles.slice(from, from + 8));
      if (barbs) closed(triangles.slice(crystals));
      // Tip to tip it is its size, in one plane but for its thickness.
      const xs = triangles.flat().map((p) => p[0]!), zs = triangles.flat().map((p) => p[2]!);
      expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(size, 9);
      expect(Math.max(...zs)).toBeCloseTo((SNOW.shape.thick * size) / 2, 12);
    }
    expect(hubTriangles(0.03).length).toBe(12);
    const one = crystal([0, 0], [1, 0], 0.1, 0.05, 0.3);
    expect(one.length).toBe(8);
    const streak = streakTriangles(0.02), sx = streak.flat().map((p) => p[0]!), sy = streak.flat().map((p) => p[1]!);
    expect(streak.length).toBe(8); expect(Math.max(...sx) - Math.min(...sx)).toBeCloseTo(0.02, 12); expect(Math.max(...sy) - Math.min(...sy)).toBeCloseTo(0.02 * SNOW.driving.wide, 12);
    expect(flakesMesh(0.02, 'driving', SNOW.perDraw).indices.length).toBe(24 * SNOW.perDraw);
    // A grain: twenty faces each split into four by the named count, closed, every corner half its size from its middle, every face looking out.
    const grain = grainTriangles(0.007), faces = 20 * 4 ** SNOW.shape.grainSplit;
    expect(grain.length).toBe(faces); closed(grain);
    for (const triangle of grain) for (const corner of triangle) expect(Math.hypot(corner[0]!, corner[1]!, corner[2]!)).toBeCloseTo(0.0035, 12);
    expect(flakesMesh(0.007, 'small', SNOW.perDraw).indices.length).toBe(faces * 3 * SNOW.perDraw);
    const mesh = flakesMesh(0.03, 'large', SNOW.perDraw), each = flakeTriangles(0.03, true).length * 3;
    expect(mesh.positions.length).toBe(each * 3 * SNOW.perDraw); expect(mesh.indices.length).toBe(each * SNOW.perDraw);
    expect(mesh.piece![0]).toBe(0); expect(mesh.piece![each]).toBe(1); expect(mesh.piece![mesh.piece!.length - 1]).toBe(SNOW.perDraw - 1);
    for (const [make, size] of [['large', 0.03], ['small', 0.007]] as const) {
      const body = flakesMesh(size, make, 1);
      for (let i = 0; i < body.indices.length; i += 3) { // unit normals, the same at a face's three corners, looking away from the flake's plane (or the grain's middle)
        const n = [body.normals[i * 3]!, body.normals[i * 3 + 1]!, body.normals[i * 3 + 2]!];
        expect(Math.hypot(n[0]!, n[1]!, n[2]!)).toBeCloseTo(1, 6);
        for (let c = 1; c < 3; c++) for (let k = 0; k < 3; k++) expect(body.normals[(i + c) * 3 + k]).toBe(n[k]);
        const mid = [0, 1, 2].map((k) => (body.positions[i * 3 + k]! + body.positions[(i + 1) * 3 + k]! + body.positions[(i + 2) * 3 + k]!) / 3);
        if (make === 'large') expect(Math.sign(n[2]!)).toBe(Math.sign(mid[2]!));
        else expect(n[0]! * mid[0]! + n[1]! * mid[1]! + n[2]! * mid[2]!).toBeGreaterThan(0);
      }
    }
  });
});
