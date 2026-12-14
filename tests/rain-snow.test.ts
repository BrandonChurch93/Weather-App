// The falling snow (kit/spec/MOTION.md 3.9) and the blizzard's driving snow (3.10) as one part: every flake is a slot
// of one seeded list and a formula of the share of the loop. "Light 15, moderate 28, heavy 50"; "No two flakes share
// speed, sway and rotation"; "at least three depths"; "No flake travels in a straight line"; under reduced motion
// "half the flakes, no rotation". Driving "when wind is 35 mph or more".
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { fleckTriangles, flakesMesh, flakeTriangles, grainTriangles, hubTriangles, ringed } from '../src/world/weather/flake';
import { drivingCount, fleckNear, flakesShown, snowBox, snowView } from '../src/world/weather/parts';
import { ICE, SNOW } from '../src/world/weather/settings';
import { buildFlakes, drivingLayer, fallShare, flakeAt, flakeFalls, snowAir, snowCount, snowCountMost, snowFallMS, snowLeanTan, type SnowBox } from '../src/world/weather/snow';

const LOOP_S = 8, S = 0.5;
const flakes = buildFlakes(7, LOOP_S);
const box: SnowBox = { x: 0, z: 0, w: 0.6, d: 0.3, top: 0.23 };
const still = { across: 0, windMph: 0, driving: false };
// The blizzard as the stage stages it (config/showcase.json, the layout's own size): its snow, its box, its air and its eye, as the drawer reads them.
const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const blizzardOf = (layout: Layout) => {
  const parsed = parseAddress('/?kind=blizzard', config);
  const frame: WorldFrame = stageFrame({
    address: parsed, format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config,
  });
  const object = frame.objects.find((o) => o.part === 'snow')!, glass = frame.objects.find((o) => o.part === 'glass')!;
  const air = { ...snowAir(frame.air, frame.camera.headingDeg, Number(object.values.windMph)), eye: frame.camera.position, view: snowView(frame) };
  return { frame, object, glass, box: snowBox(object), air };
};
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
      const u0 = (1 - (flake.large ? flake.start : flake.phase)) / fall.falls, step = 1 / fall.falls / 16, xs: number[] = [], ys: number[] = [];
      for (let i = 1; i < 16; i++) { const now = flakeAt(flake, (u0 + i * step) % 1, LOOP_S, box, still, S); xs.push(now.x); ys.push(now.y); }
      for (let i = 1; i < ys.length; i++) expect(ys[i]! - ys[i - 1]!).toBeCloseTo(-box.top / 16, 9);
      expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(0);
      expect(flake.swayTurns).toBeGreaterThanOrEqual(Math.round(LOOP_S / SNOW.sway.periodS[1])); expect(flake.swayTurns).toBeLessThanOrEqual(Math.round(LOOP_S / SNOW.sway.periodS[0]));
      expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(SNOW.sway.perSize * flake.sizeM * 2 + 1e-9);
    }
    expect(SNOW.sway.perSize).toBeGreaterThan(0);
  });

  it('grows in at the top and melts at the water, and does not spin under reduced motion', () => {
    const flake = flakes[0]!, fall = flakeFalls(flake, LOOP_S, box.top), u0 = (1 - (flake.large ? flake.start : flake.phase)) / fall.falls, at = (u: number, reduced = false) => flakeAt(flake, (u0 + u / fall.falls) % 1, LOOP_S, box, still, S, reduced);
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
    const flake = flakes[0]!, fall = flakeFalls(flake, LOOP_S, box.top), u0 = (1 - (flake.large ? flake.start : flake.phase)) / fall.falls, loop = (u0 + 0.5 / fall.falls) % 1;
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
    // The flecks a layout keeps at a level (the table of draws a frame is law): Desktop's at `high` where none is named, half under reduced motion.
    expect(shown.length).toBe(SNOW.driving.count.desktop);
    expect(flakesShown(flakes, snow({ windMph: 38 }), true, true, LOOP_S).list.length).toBe(SNOW.driving.count.desktop / 2);
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      expect(drivingCount(layout, 'final')).toBe(SNOW.driving.count[layout]); expect(drivingCount(layout, 'high')).toBe(SNOW.driving.count[layout]);
      for (const level of ['medium', 'low'] as const) {
        expect(drivingCount(layout, level)).toBe(Math.round(SNOW.driving.count[layout] * SNOW.driving.levelCount[layout][level]));
        expect(flakesShown(flakes, snow({ windMph: 38 }), true, false, LOOP_S, drivingCount(layout, level)).list.length).toBe(drivingCount(layout, level));
      }
      expect(drivingCount(layout, 'low')).toBeLessThan(drivingCount(layout, 'medium')); expect(drivingCount(layout, 'medium')).toBeLessThan(drivingCount(layout, 'high'));
    }
    // The table of draws a frame (config tiers.budgets, maxDrawCalls) is law: the snow's draws (a layer's flecks, SNOW.perDraw a draw, and no more
    // than SNOW.driving.drawsMost: fault 163, tests/rain-snow-draws.test.ts) with the frame's other draws are within the table. The frame without
    // the snow, MEASURED by the tools' counter (`npm run draws`) on live pages of Now in the kind blizzard, Dec 8, 2026, 7:48 PM MT, at high, medium
    // and low: 95 on Desktop at every level; 92, 70 and 70 on iPad; 67 on iPhone. (Dec 6: 86, 121 and 121; the counts were sized on those.)
    const table = (JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { tiers: { budgets: Record<string, Record<string, { maxDrawCalls: number }>> } }).tiers.budgets;
    const without = { desktop: { high: 95, medium: 95, low: 95 }, ipad: { high: 92, medium: 70, low: 70 }, iphone: { high: 67, medium: 67, low: 67 } };
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      for (const level of ['high', 'medium', 'low'] as const) {
        // As the drawer draws them (fault 156): a layer's flecks nearer the eye than the box apart from its others, each lot SNOW.perDraw a draw; the most over the loop.
        const staged = blizzardOf(layout), list = flakesShown(flakes, staged.object, true, false, LOOP_S, drivingCount(layout, level)).list;
        const draws = Math.max(...[0, 0.13, 0.37, 0.61, 0.88].map((loop) => {
          const lots = new Map<string, number>();
          for (const flake of list) { const lot = `${drivingLayer(flake)} ${fleckNear(flakeAt(flake, loop, LOOP_S, staged.box, staged.air, S).z, staged.box)}`; lots.set(lot, (lots.get(lot) ?? 0) + 1); }
          return [...lots.values()].reduce((sum, n) => sum + Math.ceil(n / SNOW.perDraw), 0);
        })), room = table[layout]![level]!.maxDrawCalls - without[layout][level];
        expect(Math.min(draws, SNOW.driving.drawsMost[level]), `${layout} ${level}`).toBeLessThanOrEqual(room);
        // The line cuts only Desktop's count: on iPad and iPhone the count's own draws are within the room.
        if (layout !== 'desktop') expect(draws, `${layout} ${level}`).toBeLessThanOrEqual(room);
        expect(drivingCount(layout, level)).toBeGreaterThanOrEqual(36); // the least that reads as a snowfall
      }
    }
    expect(SNOW.driving.passes).toEqual(['glass']); // a fleck is drawn in the glass's one pass: not in the mirror, not as a back face
    for (const flake of shown.slice(0, 40)) {
      const a = flakeAt(flake, 0.2, LOOP_S, wide, air, S), b = flakeAt(flake, 0.2 + 1 / (LOOP_S * 60), LOOP_S, wide, air, S);
      expect(Math.abs(a.x)).toBeLessThanOrEqual(3 + 1e-9);
      expect(a.sizeM).toBeGreaterThanOrEqual(SNOW.driving.sizeM[0]); expect(a.sizeM).toBeLessThanOrEqual(SNOW.driving.sizeM[1]);
      if (b.x > a.x) { // the same crossing: with the wind, and down by the named degrees under the level but for its sway
        const speed = (b.x - a.x) * 60;
        expect(speed).toBeGreaterThan(SNOW.driving.speedMS * (38 / 35) * (1 - SNOW.driving.vary) * 0.9);
        expect(speed).toBeLessThan(SNOW.driving.speedMS * (38 / 35) * (1 + SNOW.driving.vary) * 1.1);
      }
      // Its path in the picture's plane: with the wind, the named degrees under the level; its speed the box's width a whole number of times a loop.
      expect(-a.pathRad * (180 / Math.PI)).toBeGreaterThanOrEqual(SNOW.driving.dropDeg[0] - 1e-9); expect(-a.pathRad * (180 / Math.PI)).toBeLessThanOrEqual(SNOW.driving.dropDeg[1] + 1e-9);
      expect(Number.isInteger(Math.round((a.speedMS * LOOP_S) / wide.w * 1e9) / 1e9)).toBe(true);
      const back = flakeAt(flake, 0.2, LOOP_S, wide, { ...air, across: -1 }, S);
      expect(back.x).toBeCloseTo(-a.x, 9);
      const c = flakeAt(flake, 0, LOOP_S, wide, air, S), d = flakeAt(flake, 1, LOOP_S, wide, air, S);
      expect(d.x).toBeCloseTo(c.x, 9); expect(d.y).toBeCloseTo(c.y, 9); expect(d.z).toBeCloseTo(c.z, 9);
    }
  });

  it('draws no fleck before the glass that stands in front of any of it: the near ones go after the glass, far to near (fault 156)', () => {
    // The fault: the stage stands the blizzard's box behind the sculpture, so the world draws the snow before the cloud;
    // a fleck in front of the cloud wrote its depth over its whole outline and cut a hole of its shape in the glass.
    const one: SnowBox = { x: 0, z: -0.6, w: 3.6, d: 0.6, top: 0.767 };
    expect(fleckNear(-0.3, one)).toBe(false); expect(fleckNear(-0.9, one)).toBe(false); expect(fleckNear(-0.2999, one)).toBe(true); expect(fleckNear(0.5, one)).toBe(true);
    expect(SNOW.driving.nearPass).toBe('front'); // the pass after the glass's, into the same picture
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const { object, glass, box, air } = blizzardOf(layout);
      expect(air.driving).toBe(true);
      // The sculpture's whole body, the stage's own box of it: nothing drawn with the snow's far lot stands in front of its back.
      const back = glass.at.position[2] - (glass.box[2] * glass.at.scale[2]) / 2;
      let near = 0, far = 0;
      for (const flake of flakesShown(flakes, object, true, false, LOOP_S, SNOW.driving.count[layout]).list) for (const loop of [0.05, 0.3, 0.55, 0.8]) {
        const now = flakeAt(flake, loop, LOOP_S, box, air, S);
        if (fleckNear(now.z, box)) near++; else { far++; expect(now.z).toBeLessThanOrEqual(back); }
      }
      expect(near).toBeGreaterThan(0); expect(far).toBeGreaterThan(0); // both lots hold snow: the far lot is still seen through the glass
    }
    // A falling flake (no wind's drive) in the open air is never of the near lot: the open fall is drawn as it was.
    const code = readFileSync('src/world/weather/parts.ts', 'utf8');
    expect(code).toContain('const of = inBox || (air.driving && fleckNear(now.z, box)) ? nearGroups : groups'); // and every fleck in a box (the Map), driven or falling: it stands under the cloud's glass and before it
    expect(code).toContain('passes: [...GLASS_PASSES, SNOW.driving.nearPass],');
    expect(code).toContain("(typeof a === 'number' && typeof b === 'number' ? b - a : 0)"); // the layers far to near: the nearest is laid last
  });

  it('flies in six layers about the eye, no wider than the eye sees, far ones slow, and comes in again at the top where it meets the water', () => {
    const layers = SNOW.driving.layers, set = SNOW.driving.view, RAD = Math.PI / 180;
    expect(layers.atM.length).toBe(6); // MOTION 3.10: "6 depth layers"
    for (const list of [layers.share, layers.sharp, layers.opacity, layers.blurM]) expect(list.length).toBe(layers.atM.length);
    expect(layers.share.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    // Each layer holds its share of the list, and of any first part of it.
    for (const some of [flakes, flakes.slice(0, 300)]) layers.share.forEach((share, k) => expect(Math.abs(some.filter((flake) => drivingLayer(flake) === k).length / some.length - share)).toBeLessThan(0.03));
    // The blizzard's own box and eye on Desktop, and what its frame sees: half the frame across, its top over the horizon.
    const wide: SnowBox = { x: 0, z: -0.6, w: 3.6, d: 0.6, top: 0.767 }, eye = [0, 0.098, 1.41] as const, view = [704 / 1046, 492 / 1046, 0] as const;
    const air = { across: 1, windMph: 38, driving: true, eye, view };
    // A flake's own distance from the eye, from where it is: its depth less what its scatter has added on its way across.
    const atM = (now: { x: number; z: number }, flake: (typeof flakes)[number], mid = 0): number => eye[2] - now.z + (now.x - mid) * Math.tan(SNOW.driving.scatterDeg * RAD * flake.scatter);
    let seen = 0, all = 0;
    const turn: number[][] = layers.atM.map(() => []);
    for (const flake of flakes.slice(0, 400)) for (const loop of [0.1, 0.37, 0.81]) {
      const now = flakeAt(flake, loop, LOOP_S, wide, air, S), k = drivingLayer(flake), m = atM(now, flake), sway = SNOW.sway.perSize * now.sizeM;
      expect(now.layer).toBe(k);
      expect(m).toBeGreaterThanOrEqual(layers.atM[k]! * (1 - layers.deep) - 1e-9); expect(m).toBeLessThanOrEqual(layers.atM[k]! * (1 + layers.deep) + 1e-9);
      // No wider than the eye sees by the margin, never under the water, no higher than the frame's top by the margin.
      expect(Math.abs(now.x)).toBeLessThanOrEqual(m * view[0] * set.margin + 1e-9);
      expect(now.y).toBeGreaterThanOrEqual(-sway - 1e-9); expect(now.y).toBeLessThanOrEqual(eye[1] + m * view[1] * set.margin + sway + 1e-9);
      // It crosses its section a whole number of times a loop.
      expect(Number.isInteger(Math.round(((now.speedMS * LOOP_S) / Math.min(wide.w * m / (eye[2] - wide.z), 2 * m * view[0] * set.margin)) * 1e6) / 1e6)).toBe(true);
      turn[k]!.push(now.speedMS / m);
      all += 1; if (Math.abs(now.x) <= m * view[0] && now.y >= 0 && now.y <= eye[1] + m * view[1]) seen += 1;
      // The loop closes, and the turn of the view carries the stream with it where the box has the room.
      const c = flakeAt(flake, 0, LOOP_S, wide, air, S), d = flakeAt(flake, 1, LOOP_S, wide, air, S);
      expect(d.x).toBeCloseTo(c.x, 9); expect(d.y).toBeCloseTo(c.y, 9); expect(d.z).toBeCloseTo(c.z, 9);
      const turned = flakeAt(flake, loop, LOOP_S, wide, { ...air, view: [view[0], view[1], Math.tan(5 * RAD)] }, S);
      expect(turned.x - now.x).toBeCloseTo(-m * Math.tan(5 * RAD), 9); expect(turned.y).toBeCloseTo(now.y, 12);
    }
    // Every flake counts: four in five are in the frame at any instant (the margin and the ends take the rest).
    expect(seen / all).toBeGreaterThan(0.75);
    // "Far flakes cross the frame slowly because they are far": the nearest layer turns past the eye many times faster than the farthest.
    const mean = (list: number[]): number => list.reduce((a, b) => a + b, 0) / list.length;
    for (let k = 1; k < turn.length; k++) expect(mean(turn[k]!)).toBeLessThan(mean(turn[k - 1]!));
    expect(mean(turn[0]!)).toBeGreaterThan(8 * mean(turn[turn.length - 1]!));
    // A box narrower than the view keeps its stream: no flake past the box's own section at the flake's distance.
    const narrow: SnowBox = { ...wide, w: 0.36 };
    for (const flake of flakes.slice(0, 200)) {
      const now = flakeAt(flake, 0.3, LOOP_S, narrow, air, S);
      expect(Math.abs(now.x)).toBeLessThanOrEqual((narrow.w / 2) * (atM(now, flake) / (eye[2] - narrow.z)) + 1e-9);
    }
    // What a level eye sees of a frame; none where the eye is pitched (the Map).
    const frame = (pitchDeg: number, horizonY: number | null) => ({ camera: { pitchDeg, horizonY, axisX: 672, focalPx: 1046, yawDeg: 0 }, format: { width: 1408 } }) as unknown as Parameters<typeof snowView>[0];
    expect(snowView(frame(0, 492))).toEqual([736 / 1046, 492 / 1046, 0]);
    expect(snowView(frame(60, null))).toBeUndefined(); expect(snowView(frame(60, 492))).toBeUndefined();
  });

  it('in a box under a cloud (the Map) falls from the box\'s top to its floor at 35 degrees in the world, born over the upwind share alone: no fleck past either end', () => {
    const set = SNOW.driving.boxed, RAD = Math.PI / 180;
    expect(set.dropDeg).toBe(35); expect(set.size).toBe(0.277); expect(set.times).toEqual({ high: 2, medium: 2, low: 2 }); // low was 1: the lead's ruling of Dec 8, 2026, 9:16 PM MT, on the tools' read of the Map's frame (41 of 140 draws at low)
    // The open stream's drop is its own and stays (the lead's ruling of Dec 7, 2026, 11:17 PM MT).
    expect(SNOW.driving.dropDeg).toEqual([10, 22]);
    // The count by the snow's word, so many times at a level: 168 at every level (low was 84 until the same ruling), half under reduced motion.
    const word = snow({ windMph: 38, snowWord: 'moderate' }), most = snowCount('moderate') * (1 + SNOW.smallPer);
    expect(most).toBe(84);
    expect(flakesShown(flakes, word, false, false, LOOP_S, undefined, set.times.high).list.length).toBe(168);
    expect(flakesShown(flakes, word, false, false, LOOP_S, undefined, set.times.medium).list.length).toBe(168);
    expect(flakesShown(flakes, word, false, false, LOOP_S, undefined, set.times.low).list.length).toBe(168);
    expect(flakesShown(flakes, word, false, true, LOOP_S, undefined, set.times.high).list.length).toBe(84);
    const list = flakesShown(flakes, word, false, false, LOOP_S, undefined, set.times.high).list;
    // The Map's box as the stage stands it under Denver's cloud, by layout (src/scenes/map/settings.ts: 0.444 m wide, 0.075 m deep, its height 0.1147, 0.0999, 0.0814 m).
    for (const [high, share] of [[0.1147, 0.631], [0.0999, 0.679], [0.0814, 0.738]] as const) {
      const here: SnowBox = { x: 0.1, z: 0.21, w: 0.444, d: 0.075, top: 0.44, h: high }, run = high / Math.tan(set.dropDeg * RAD);
      // The upwind share of the top the births stand over: more than half on every size.
      expect((here.w - run) / here.w).toBeCloseTo(share, 3); expect((here.w - run) / here.w).toBeGreaterThan(0.5);
      for (const side of [1, -1]) {
        const air = { across: side, windMph: 38, driving: true, eye: [0, 1, 2] as const };
        let least = Infinity, mostX = -Infinity, low = Infinity, top = -Infinity, bornLeast = Infinity, bornMost = -Infinity, deep = 0, off = 0;
        for (const flake of list) for (let step = 0; step < 61; step++) {
          const now = flakeAt(flake, step / 61, LOOP_S, here, air, S, false, true), u = (here.top - now.y) / high, from = (now.x - here.x) * side - run * u;
          least = Math.min(least, (now.x - here.x) * side); mostX = Math.max(mostX, (now.x - here.x) * side); low = Math.min(low, now.y); top = Math.max(top, now.y);
          bornLeast = Math.min(bornLeast, from); bornMost = Math.max(bornMost, from); deep = Math.max(deep, Math.abs(now.z - here.z));
          if (Math.abs(now.pathRad - Math.atan2(-Math.tan(set.dropDeg * RAD), side)) > 1e-12 || !(now.grown >= 0 && now.grown <= 1)) off += 1;
        }
        // Born over the upwind share of the top and nowhere else, and down its path at the box's drop, with the wind.
        expect(bornLeast).toBeGreaterThanOrEqual(-here.w / 2 - 1e-9); expect(bornMost).toBeLessThanOrEqual(here.w / 2 - run + 1e-9);
        expect(bornLeast).toBeLessThan(-here.w / 2 + 0.01); expect(bornMost).toBeGreaterThan(here.w / 2 - run - 0.01);
        expect(off).toBe(0);
        expect(deep).toBeLessThan(here.d / 2 + (run * Math.tan(SNOW.driving.scatterDeg * RAD)) / 2 + 1e-9);
        // No fleck past either end of the box, none over its top or under its floor; the fall fills the box to both ends.
        expect(least).toBeGreaterThanOrEqual(-here.w / 2 - 1e-9); expect(mostX).toBeLessThanOrEqual(here.w / 2 + 1e-9);
        expect(least).toBeLessThan(-here.w / 2 + 0.01); expect(mostX).toBeGreaterThan(here.w / 2 - 0.01);
        expect(low).toBeGreaterThanOrEqual(here.top - high - 1e-9); expect(top).toBeLessThanOrEqual(here.top + 1e-9);
      }
    }
    // It travels by the box's scale (the lead's ruling of Dec 8, 2026, 5:04 AM MT; M8's form): between two frames 0.1 s apart a
    // tracked fleck in the air has gone the way its law gives (the stream's speed by the wind and its own share) times the
    // box's width over the stream's (the Map's 0.444 m of Now's 3.6 m), within 10 percent, down its path at the box's drop;
    // the speed it shows, which its dash is drawn by, stays the world's.
    expect(set.streamM).toBe(3.6);
    const air = { across: 1, windMph: 35, driving: true }, apartS = 0.1;
    let here: SnowBox = { x: 0, z: 0, w: 0.444, d: 0.075, top: 0.44, h: 0.1147 };
    const at = (flake: (typeof list)[number], loop: number) => flakeAt(flake, loop, LOOP_S, here, air, S, false, true);
    const inAir = (flake: (typeof list)[number]) => [...Array(4000).keys()].map((n) => n / 4000).find((loop) => { const a = at(flake, loop), b = at(flake, loop + apartS / LOOP_S); return b.y < a.y && a.grown > 0.9 && b.grown > 0.9; })!;
    for (const high of [0.1147, 0.0999, 0.0814]) {
      here = { ...here, h: high };
      for (const flake of list.slice(0, 40)) {
        const loop = inAir(flake), a = at(flake, loop), b = at(flake, loop + apartS / LOOP_S), went = Math.hypot(b.x - a.x, b.y - a.y);
        const law = SNOW.driving.speedMS * (air.windMph / SNOW.driving.atMph) * (1 + SNOW.driving.vary * flake.vary) * (here.w / set.streamM) * apartS;
        expect(Math.abs(went / law - 1), `went ${went} m for the law's ${law} m`).toBeLessThan(0.1);
        expect((a.y - b.y) / (b.x - a.x)).toBeCloseTo(Math.tan(set.dropDeg * RAD), 6);
        expect(a.speedMS * (here.w / set.streamM) * apartS).toBeCloseTo(went, 9);
        expect(a.speedMS).toBeGreaterThan(SNOW.driving.speedMS * (1 - SNOW.driving.vary) * 0.9); expect(a.speedMS).toBeLessThan(SNOW.driving.speedMS * (1 + SNOW.driving.vary) * 1.1);
      }
    }
    here = { ...here, h: 0.1147 };
    const flake = list[5]!, loop0 = inAir(flake), a = at(flake, loop0);
    // The same again a loop on, and the open stream untouched where no box is said.
    const again = at(flake, loop0 + 1);
    expect(again.x).toBeCloseTo(a.x, 9); expect(again.y).toBeCloseTo(a.y, 9); expect(again.z).toBeCloseTo(a.z, 9); expect(again.grown).toBeCloseTo(a.grown, 9);
    expect(flakeAt(flake, 0.3, LOOP_S, here, air, S)).toEqual(flakeAt(flake, 0.3, LOOP_S, { ...here, h: undefined }, air, S, false, false));
    // The drawer: the box's share by the carry's own word, the open stream beside it through a move, each by its share; a fleck in its box is drawn after the glass.
    const drawer = readFileSync('src/world/weather/parts.ts', 'utf8');
    expect(drawer).toContain('const boxed = boxShare(object), tier');
    expect(drawer).toContain('for (const inBox of boxed > 0 ? (boxed < 1 ? [false, true] : [true]) : [false])');
    expect(drawer).toContain('(inBox ? (air.driving ? set.size : SNOW.gap.size * SNOW.gap.layoutSize[frame.format.layout] * mix(SNOW.gap.fleck.sizes, Math.min(Math.max(((now.z - gapBox.z) / gapBox.d - SNOW.gap.depth[0]) / (SNOW.gap.depth[1] - SNOW.gap.depth[0]), 0), 1))) * boxed : 1 - boxed)');
  });

  it('comes down faster as the wind rises past the calm, to the driving snow\'s own way down at 35 mph', () => {
    const RAD = Math.PI / 180, down = Math.sin(((SNOW.driving.dropDeg[0] + SNOW.driving.dropDeg[1]) / 2) * RAD);
    for (const flake of flakes.slice(0, 60)) {
      const own = SNOW.fallMS[0] + (SNOW.fallMS[1] - SNOW.fallMS[0]) * flake.speed01;
      // Up to the calm wind it is the flake's own speed to the last bit: the snow's picture (6 mph) stands.
      for (const mph of [0, 3, SNOW.lean.calmMph]) { expect(snowFallMS(flake, mph)).toBe(own); expect(flakeFalls(flake, LOOP_S, box.top, mph)).toEqual(flakeFalls(flake, LOOP_S, box.top)); }
      // At the driving snow's wind and over it: the stream's speed at that wind, by the sine of its drop.
      for (const mph of [SNOW.driving.fromMph, 50]) expect(snowFallMS(flake, mph)).toBeCloseTo(SNOW.driving.speedMS * (mph / SNOW.driving.atMph) * (1 + SNOW.driving.vary * flake.vary) * down, 12);
      // No jump between: a quarter of a mile an hour never moves it by more than the named step.
      for (let mph = 0; mph < 40; mph += 0.25) expect(Math.abs(snowFallMS(flake, mph + 0.25) - snowFallMS(flake, mph))).toBeLessThan(0.06);
    }
  });

  it('places each fall by the flake\'s own number alone, the same on any frame asked alone', () => {
    expect(fallShare(12345, 0)).toBe(fallShare(12345, 0));
    expect(fallShare(12345, 0)).not.toBe(fallShare(12345, 1));
    const shares = Array.from({ length: 400 }, (_, n) => fallShare(987654321, n));
    expect(Math.min(...shares)).toBeGreaterThanOrEqual(0); expect(Math.max(...shares)).toBeLessThan(1);
    expect(shares.reduce((sum, share) => sum + share, 0) / shares.length).toBeCloseTo(0.5, 1);
  });

  it('reads its box from the frame\'s object: the middle, the width and depth, the top over the water, its height', () => {
    expect(snowBox(snow({}))).toEqual({ x: 0, z: 0, w: 0.6, d: 0.3, top: 0.23, h: 0.23 });
    const moved = snowBox(snow({}, { at: { position: [0.1, 0.65, -1], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [6, 1.3, 1] } as Partial<WorldObject>));
    expect(moved.x).toBe(0.1); expect(moved.z).toBe(-1); expect(moved.w).toBe(6); expect(moved.d).toBe(1); expect(moved.top).toBeCloseTo(1.3, 12);
  });

  it('lays the large flakes of the open fall by a table and no search: a lane and a start a flake, a fall moving it by the jitter alone; the driven fleck keeps its own start', () => {
    // The lead's ruling of Dec 9, 2026, 6:09 AM MT: at random places two alike flakes stood on one another and read as one doubled.
    for (const count of [15, 28, 50]) {
      const large = flakes.filter((flake) => flake.large).slice(0, count);
      large.forEach((flake, i) => {
        expect(flake.lane).toBeCloseTo((0.5 + (i + 1) * SNOW.lay.across) % 1, 12); expect(flake.start).toBeCloseTo((0.5 + (i + 1) * SNOW.lay.phase) % 1, 12);
        // Every fall of the loop it comes down its own lane, off it by half the jitter and its sway at most.
        const fall = flakeFalls(flake, LOOP_S, box.top), u0 = (1 - flake.start) / fall.falls;
        for (let n = 0; n < fall.falls; n++) {
          const now = flakeAt(flake, (u0 + (n + 0.5) / fall.falls) % 1, LOOP_S, box, still, S);
          expect(Math.abs(now.x / box.w - (flake.lane - 0.5))).toBeLessThanOrEqual(SNOW.lay.jitter / 2 + (SNOW.sway.perSize * flake.sizeM) / box.w + 1e-9);
        }
      });
      // The lanes of any count the kit names (MOTION line 452: 15, 28, 50 by the rate) stand apart: the nearest two by more than a quarter of an even share.
      const lanes = large.map((flake) => flake.lane).sort((a, b) => a - b);
      for (let i = 1; i < lanes.length; i++) expect(lanes[i]! - lanes[i - 1]!).toBeGreaterThan(1 / (4 * count));
    }
    // The driven fleck's start is the seeded one it had: no fleck's place reads the table (Blizzard is as it stood).
    const driven = { across: 1, windMph: 40, driving: true }, one = flakes.find((flake) => flake.large)!;
    expect(one.phase).not.toBe(one.start);
    expect(flakeAt({ ...one, lane: 0.9, start: 0.9 }, 0.3, LOOP_S, box, driven, S)).toEqual(flakeAt(one, 0.3, LOOP_S, box, driven, S));
  });

  it('is a closed body of six arms with a plate at the middle, its corners carrying a ridge\'s normals; the small snow is round grains, flat faced or a ball\'s where the snow asks', () => {
    const closed = (triangles: number[][][]) => {
      const edges = new Map<string, number>(), key = (p: number[]) => p.map((v) => v.toFixed(9)).join(',');
      for (const triangle of triangles) for (let i = 0; i < 3; i++) {
        const a = key(triangle[i]!), b = key(triangle[(i + 1) % 3]!);
        edges.set(`${a}|${b}`, (edges.get(`${a}|${b}`) ?? 0) + 1);
      }
      for (const [edge, count] of edges) { const [a, b] = edge.split('|'); expect(count).toBe(1); expect(edges.get(`${b}|${a}`)).toBe(1); }
    };
    for (const barbs of [false, true]) {
      // A body is a point at each end and its rings between: eight triangles a ring (form f4, the lead's rulings of Dec 9, 2026, 6:09 and 6:16 AM MT).
      const size = 0.03, triangles = flakeTriangles(size, barbs), arm = SNOW.shape.rings.length * 8, lobe = SNOW.shape.barbRings.length * 8, each = arm + (barbs ? SNOW.shape.barbs.length * 2 * lobe : 0), bodies = SNOW.shape.arms * each;
      expect(triangles.length).toBe(bodies + (barbs ? SNOW.shape.arms * 2 : 0));
      // Each body is closed, and the plate: every edge is walked once each way.
      for (let from = 0; from < bodies; from += each) {
        closed(triangles.slice(from, from + arm));
        for (let at = from + arm; at < from + each; at += lobe) closed(triangles.slice(at, at + lobe));
      }
      if (barbs) closed(triangles.slice(bodies));
      // Tip to tip it is its size, in one plane but for its thickness.
      const xs = triangles.flat().map((p) => p[0]!), zs = triangles.flat().map((p) => p[2]!);
      expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(size, 9);
      expect(Math.max(...zs)).toBeCloseTo((SNOW.shape.thick * size) / 2, 12);
    }
    expect(hubTriangles(0.03).length).toBe(12);
    const one = ringed([0, 0], [1, 0], 0.1, 0.05, [[0.3, 1]]);
    expect(one.length).toBe(8); closed(one);
    const three = ringed([0, 0], [1, 0], 0.1, 0.05, [[0.2, 1], [0.5, 0.8], [0.8, 0.4]]);
    expect(three.length).toBe(24); closed(three);
    // The driven flake's fleck: a flat blunt body of the named sides (no point at either end: its outline is the curve whose two shares, each raised to SNOW.driving.blunt, sum to 1), a face each way, each corner with the normal a ball has at its angle.
    const fleck = fleckTriangles(0.02), sides = SNOW.driving.sides;
    expect(fleck.length).toBe(2 * sides);
    for (const [mid, a, b] of fleck) {
      expect(mid!.at).toEqual([0, 0, 0]); expect(Math.abs(mid!.normal[2]!)).toBe(1);
      for (const rim of [a!, b!]) {
        expect(Math.abs(rim.at[0]! / 0.01) ** SNOW.driving.blunt + Math.abs(rim.at[1]! / 0.01) ** SNOW.driving.blunt).toBeCloseTo(1, 9); expect(rim.at[2]).toBe(0);
        expect(Math.hypot(rim.at[0]!, rim.at[1]!)).toBeGreaterThanOrEqual(0.01 - 1e-12); // never inside the round one: blunter, not smaller
        expect(Math.hypot(rim.normal[0]!, rim.normal[1]!)).toBeCloseTo(1, 12); expect(Math.sign(rim.normal[0]!) * Math.sign(rim.at[0]!)).toBeGreaterThanOrEqual(0); expect(Math.sign(rim.normal[1]!) * Math.sign(rim.at[1]!)).toBeGreaterThanOrEqual(0); expect(rim.normal[2]).toBe(0);
      }
      expect(Math.sign(a!.at[0]! * b!.at[1]! - a!.at[1]! * b!.at[0]!)).toBe(mid!.normal[2]); // the face looks the way its middle does
    }
    expect(SNOW.driving.blunt).toBeGreaterThan(2); // 2 is the round one, whose ends are points once it is drawn out along its path
    expect(flakesMesh(0.02, 'fleck', SNOW.perDraw).indices.length).toBe(6 * sides * SNOW.perDraw);
    // A grain: twenty faces each split into four by the named count, closed, every corner half its size from its middle, every face looking out.
    const grain = grainTriangles(0.007), faces = 20 * 4 ** SNOW.shape.grainSplit;
    expect(grain.length).toBe(faces); closed(grain);
    for (const triangle of grain) for (const corner of triangle) expect(Math.hypot(corner[0]!, corner[1]!, corner[2]!)).toBeCloseTo(0.0035, 12);
    expect(flakesMesh(0.007, 'small', SNOW.perDraw).indices.length).toBe(faces * 3 * SNOW.perDraw);
    const mesh = flakesMesh(0.03, 'large', SNOW.perDraw), each = flakeTriangles(0.03, true).length * 3;
    expect(mesh.positions.length).toBe(each * 3 * SNOW.perDraw); expect(mesh.indices.length).toBe(each * SNOW.perDraw);
    expect(mesh.piece![0]).toBe(0); expect(mesh.piece![each]).toBe(1); expect(mesh.piece![mesh.piece!.length - 1]).toBe(SNOW.perDraw - 1);
    // The lead's rulings of Dec 8, 2026, 4:35 and 4:41 PM MT (the dress's mend: flat faces drew stepped edges, for the glass's soft outline reads a corner's turn to the eye).
    for (const [make, size, ball] of [['large', 0.03, false], ['small', 0.007, false], ['small', 0.007, true]] as const) {
      const body = flakesMesh(size, make, 1, ball);
      for (let i = 0; i < body.indices.length; i += 3) {
        const at = [0, 1, 2].map((c) => [0, 1, 2].map((k) => body.positions[(i + c) * 3 + k]!)), n = [0, 1, 2].map((c) => [0, 1, 2].map((k) => body.normals[(i + c) * 3 + k]!));
        for (const one of n) expect(Math.hypot(one[0]!, one[1]!, one[2]!)).toBeCloseTo(1, 6); // unit normals
        if (make === 'large') { // a ridge's: ONE corner of each face off the flake's plane (TWO on a face between two rings, both the same way), looking straight out of it its own way; those in the plane look outward in it from under the ridge
          const tops = [0, 1, 2].filter((c) => at[c]![2] !== 0), top = at[tops[0]!]!;
          expect(tops.length === 1 || tops.length === 2).toBe(true);
          for (let c = 0; c < 3; c++) {
            if (tops.includes(c)) { expect(n[c]![2]).toBe(Math.sign(top[2]!)); expect(Math.sign(at[c]![2]!)).toBe(Math.sign(top[2]!)); expect(Math.hypot(n[c]![0]!, n[c]![1]!)).toBe(0); }
            else { expect(n[c]![2]).toBe(0); expect(n[c]![0]! * (at[c]![0]! - top[0]!) + n[c]![1]! * (at[c]![1]! - top[1]!)).toBeGreaterThan(0); }
          }
        } else if (ball) { // a ball's: each corner looks out from the grain's middle
          for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) expect(n[c]![k]).toBeCloseTo(at[c]![k]! / (size / 2), 5);
        } else { // flat: the same at a face's three corners, looking away from the grain's middle (the ice's bodies and the embers' stand on this)
          for (let c = 1; c < 3; c++) for (let k = 0; k < 3; k++) expect(n[c]![k]).toBe(n[0]![k]);
          const mid = [0, 1, 2].map((k) => (at[0]![k]! + at[1]![k]! + at[2]![k]!) / 3);
          expect(n[0]![0]! * mid[0]! + n[0]![1]! * mid[1]! + n[0]![2]! * mid[2]!).toBeGreaterThan(0);
        }
      }
    }
  });

  it('wears no glow and no bright line, is thin and sturdy, and leaves the ice and the embers as they stood', () => {
    // The lead's rulings of Dec 8, 2026, 4:35 and 4:41 PM MT. No glow: a body brighter than white is what the stage's bloom draws a halo about.
    expect(SNOW.glass.frost.bright).toBeLessThan(1); expect(SNOW.glass.rim).toBe(0); expect(SNOW.glass.glint.gain).toBe(0);
    // Edge on it is a thin line and no lump; its arms are slender with few leaves, as the approved Snow's (the lead's ruling of 9:16 PM MT the same day: at an eighth of the flake across it read as a fat star).
    // Form f4 (the lead's rulings of Dec 9, 2026, 6:09, 6:16 and 6:26 AM MT): stem and lobe 0.07 wide, so the least width stands at 0.07 (0.08 before); three pairs, the middle one the longest, a stem as stout as a lobe.
    expect(SNOW.shape.thick).toBeLessThanOrEqual(0.08); expect(SNOW.shape.wide).toBeGreaterThanOrEqual(0.07); expect(SNOW.shape.wide).toBeLessThanOrEqual(0.1); expect(SNOW.shape.barbs.length).toBe(3);
    expect(SNOW.shape.barbs[1][1]).toBeGreaterThan(Math.max(SNOW.shape.barbs[0][1], SNOW.shape.barbs[2][1])); expect(SNOW.shape.barbWide).toBe(SNOW.shape.wide);
    // The driven fleck's frost is as it stood (fault 157: no change to the flecks' colour): the falling flake's two moved, the fleck's did not.
    expect(SNOW.driving.layers.fill).toEqual([0, 70, 0]); expect(SNOW.driving.layers.facet).toBe(0.4);
    // The falling flake's body colour is a cream of its own (the lead's ruling of 9:42 PM MT the same day): it keeps more of the light's red and green than of its blue. The fleck names none.
    expect(SNOW.glass.frost.tint[0]).toBeGreaterThan(SNOW.glass.frost.tint[2] * 3); expect(SNOW.glass.frost.tint[1]).toBeGreaterThan(SNOW.glass.frost.tint[2] * 3); expect('tint' in SNOW.driving.layers).toBe(false);
    // The grain's soft outline is wider than the flake's (a round dot with a hard edge read as confetti).
    expect(SNOW.glass.grainCoverPx).toBeGreaterThan(SNOW.glass.edgeCoverPx);
    // The ice's frost is its own, the numbers the flake stood on when the ice was fitted, but for its fill (the zenith's alone, tests/rain-ice-frost.test.ts); and a grain's glass bends by its own share, not by the arm's width.
    expect(ICE.frosted).toEqual({ floorM: 0.0002, rim: 14, rimThin: 3, blur: 0.6, edgeCoverPx: 1.2, glint: { gain: 60, tight: 60 }, reachM: 0.06, frost: { massM: 4, perM: 20, cover: 0.85, bright: 1, fill: [70, 0, 0], sun: 0.5, facet: 0.7 } });
    expect(flakesMesh(0.007, 'small', 1).radius).toBe((0.06 * 0.007) / 2); expect(flakesMesh(0.007, 'small', 1, true).radius).toBe((0.06 * 0.007) / 2);
    expect(flakesMesh(0.03, 'large', 1).radius).toBe((SNOW.shape.wide * 0.03) / 2);
  });
});
