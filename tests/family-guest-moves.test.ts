// THE GUESTS' RIGID MOVES (kit/spec/MOTION.md, the icons' table): I27 Fog and I28 Haze, "The frosted bars slide sideways by ±0.03 m (start), each bar opposite to its neighbour", half the distance
// under reduced motion; I32 Cold, "The large crystal turns as one rigid piece by 60 degrees per loop"; I34 Hurricane and I35 Tropical storm, "The spiral turns as one rigid piece, counter-clockwise
// seen from above, half a turn per loop". Until Dec 12, 2026 these icons stood still on the page. Held here: each move's own way (nothing at the loop's start, the loop's end its start, no step
// between two frames); and on a real frame of This Week (`stageFrame`) with a dress that only writes down its draws: the bars' one draw is handed a shift for each bar, neighbours opposite; the
// flake and the spiral are turned about their own middles; the moves make no dress and no draw; and what reduced motion does to each.
import type { Matrix4, WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Draw = { n: number; pieces: number; x: number; y: number; angle: number; shifts: number[] | null };
const draws: Draw[] = [];
let made = 0;
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: (_renderer: unknown, mesh: { positions: ArrayLike<number>; piece?: ArrayLike<number> }) => {
      made += 1;
      const pieces = mesh.piece ? 1 + Math.max(...Array.from(mesh.piece)) : 0;
      return { draw: (_pass: unknown, at: Matrix4, places?: Matrix4[]) => { draws.push({ n: mesh.positions.length, pieces, x: at.elements[12], y: at.elements[13], angle: Math.atan2(at.elements[1], at.elements[0]), shifts: places ? places.slice(0, pieces).map((place) => place.elements[12]) : null }); return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { barsMesh, fogBarsMesh, openEdges } from '../src/world/family/geometry';
import { createIconsDrawer } from '../src/world/family/index';
import { barSlide, flakeTurn, spiralTurn } from '../src/world/family/motion';
import { FLAKE, FOG, GUEST_MOVES, HAZE } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const renderer = {} as unknown as WebGLRenderer;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const B = GUEST_MOVES.bars, TURN = 2 * Math.PI;
/** This Week at rest, every icon of its row given `code`, at `loop` of the motion's loop. */
function week(code: string, loop: number, reducedMotion = false, layout: Layout = 'desktop'): WorldFrame {
  const address = parseAddress('/week', config);
  const frame = stageFrame({ address, format: formatOf(layout), motionBars: loop * MOTION.loopBars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
  return { ...frame, reducedMotion, events: [], objects: frame.objects.map((object) => (object.part !== 'small-icons' ? object : { ...object, values: { ...object.values, code } })) } as WorldFrame;
}
/** The glass pass's draws of one frame of the row. */
function drawn(one: ReturnType<typeof createIconsDrawer>, frame: WorldFrame): Draw[] {
  const objects = frame.objects.filter((object) => object.part === 'small-icons');
  let out: Draw[] = [];
  for (const name of GLASS_PASSES) {
    draws.length = 0;
    one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
    if (name === 'glass') out = draws.map((row) => ({ ...row, shifts: row.shifts ? [...row.shifts] : null }));
  }
  return out;
}
const drawer = () => createIconsDrawer({ renderer, config } as unknown as Parameters<typeof createIconsDrawer>[0]);
const icons = (frame: WorldFrame) => frame.objects.filter((object) => object.part === 'small-icons').length;
/** The smallest angle between two turns, radians, where a form of `fold` alike arms looks the same. */
const apart = (a: number, b: number, fold = 1) => { const whole = TURN / fold, d = (((a - b) % whole) + whole) % whole; return Math.min(d, whole - d); };

beforeEach(() => { draws.length = 0; made = 0; });

describe('family-guest-moves: each move\'s own way', () => {
  it('the bars slide by the kit\'s 0.03 m of a 0.6 m icon, each opposite to its neighbour, out and back once a loop; half as far under reduced motion', () => {
    expect(B.slideShare).toBeCloseTo(0.05, 12);
    expect(B.reducedShare).toBe(0.5);
    for (const bar of [0, 1, 2, 3]) {
      expect(barSlide(bar, 0, false)).toBeCloseTo(0, 12);
      expect(barSlide(bar, 1, false)).toBeCloseTo(0, 12);
      expect(barSlide(bar, 0.5, false)).toBeCloseTo(0, 12);
      expect(Math.abs(barSlide(bar, 0.25, false))).toBeCloseTo(B.slideShare, 12);
      expect(Math.abs(barSlide(bar, 0.75, false))).toBeCloseTo(B.slideShare, 12);
      expect(barSlide(bar, 0.25, true)).toBeCloseTo(barSlide(bar, 0.25, false) * 0.5, 12);
      for (const loop of [0.1, 0.25, 0.6, 0.9]) expect(barSlide(bar + 1, loop, false)).toBeCloseTo(-barSlide(bar, loop, false), 12);
    }
  });
  it('the flake turns one arm\'s spacing a loop and the spiral half a turn, counter-clockwise; neither under reduced motion', () => {
    expect(FLAKE.arms).toBe(6);
    expect(flakeTurn(0, false)).toBe(0);
    expect(flakeTurn(1, false)).toBeCloseTo(TURN / 6, 12);
    expect(flakeTurn(0.5, false)).toBeCloseTo(TURN / 12, 12);
    expect(spiralTurn(0, false)).toBe(0);
    expect(spiralTurn(1, false)).toBeCloseTo(Math.PI, 12);
    expect(spiralTurn(0.25, false)).toBeGreaterThan(0);
    for (const loop of [0, 0.3, 1]) { expect(flakeTurn(loop, true)).toBe(0); expect(spiralTurn(loop, true)).toBe(0); }
  });
  it('no move steps between two frames of the live page', () => {
    const step = 1 / 60 / config.motion.liveBeatSeconds / (MOTION.loopBars * MOTION.beatsPerBar);
    let most = { bar: 0, flake: 0, spiral: 0 };
    for (let loop = 0; loop < 1; loop += step) most = { bar: Math.max(most.bar, Math.abs(barSlide(0, loop + step, false) - barSlide(0, loop, false))), flake: Math.max(most.flake, flakeTurn(loop + step, false) - flakeTurn(loop, false)), spiral: Math.max(most.spiral, spiralTurn(loop + step, false) - spiralTurn(loop, false)) };
    // A sixtieth of a second: under a hundredth of the bars' whole way, under a degree of either turn.
    expect(most.bar).toBeLessThan(B.slideShare * 0.02);
    expect(most.flake).toBeLessThan(TURN / 360);
    expect(most.spiral).toBeLessThan(TURN / 360);
  });
  it('the bars\' mesh names each bar as a piece and stays closed; a bar slid its whole way stays inside the icon\'s span', () => {
    for (const scale of ['small', 'medium'] as const) {
      const fog = fogBarsMesh(1, scale);
      expect(new Set(Array.from(fog.piece!)).size).toBe(FOG.bars.length);
      expect(openEdges(fog)).toBe(0);
      const haze = barsMesh(1, HAZE.bars, HAZE.thickShare, HAZE.around[scale]);
      expect(new Set(Array.from(haze.piece!)).size).toBe(HAZE.bars.length);
      expect(openEdges(haze)).toBe(0);
    }
    // Fog's bars stay inside the icon's span; Haze's long bar is the span's whole width at rest (settings: HAZE.bars) and so passes its edge by the slide and no more.
    for (const [x, , long] of FOG.bars) expect(Math.abs(x) + long / 2 + B.slideShare).toBeLessThanOrEqual(0.5);
    for (const [x, , long] of HAZE.bars) expect(Math.abs(x) + long / 2 + B.slideShare).toBeLessThanOrEqual(0.5 + B.slideShare + 1e-12);
  });
});

describe('family-guest-moves: on a frame of This Week', () => {
  for (const [code, bars] of [['I27', FOG.bars.length], ['I28', HAZE.bars.length]] as const) {
    it(`${code}: the bars' one draw is handed a shift for each bar, neighbours opposite, none at the loop's start, half under reduced motion`, () => {
      const one = drawer(), rest = week(code, 0), n = icons(rest);
      expect(n).toBe(7);
      const still = drawn(one, rest).filter((row) => row.pieces === bars && row.shifts), dresses = made;
      expect(still.length).toBe(n);
      for (const row of still) for (const shift of row.shifts!) expect(shift).toBeCloseTo(0, 12);
      const out = drawn(one, week(code, 0.25)).filter((row) => row.pieces === bars && row.shifts);
      expect(out.length).toBe(n);
      for (const row of out) {
        expect(row.shifts!.length).toBe(bars);
        expect(Math.abs(row.shifts![0])).toBeGreaterThan(0);
        for (let k = 1; k < bars; k += 1) expect(row.shifts![k]).toBeCloseTo(-row.shifts![k - 1], 12);
      }
      const half = drawn(one, week(code, 0.25, true)).filter((row) => row.pieces === bars && row.shifts);
      half.forEach((row, k) => row.shifts!.forEach((shift, bar) => expect(shift).toBeCloseTo(out[k].shifts![bar] * 0.5, 12)));
      // The same draws at every instant, and no dress made by the move.
      expect(drawn(one, week(code, 0.25)).length).toBe(drawn(one, rest).length);
      expect(made).toBe(dresses);
      // The bars' model is not turned: the slide is the pieces' alone, across.
      still.forEach((row, k) => expect(apart(out[k].angle, row.angle)).toBeLessThan(1e-9));
    });
  }
  it('I34 and I35: the spiral is turned about its own middle, a quarter turn by the loop\'s middle, back to its look at the loop\'s end; still under reduced motion', () => {
    for (const code of ['I34', 'I35']) {
      const one = drawer(), still = drawn(one, week(code, 0)), mid = drawn(one, week(code, 0.5)), end = drawn(one, week(code, 1)), held = drawn(one, week(code, 0.5, true));
      expect(still.length).toBe(7);
      expect(mid.length).toBe(7);
      still.forEach((row, k) => {
        expect(apart(mid[k].angle, row.angle + Math.PI / 2)).toBeLessThan(1e-9);
        expect(apart(end[k].angle, row.angle, 2)).toBeLessThan(1e-9);
        expect(apart(held[k].angle, row.angle)).toBeLessThan(1e-9);
        expect(mid[k].x).toBeCloseTo(row.x, 12);
        expect(mid[k].y).toBeCloseTo(row.y, 12);
      });
    }
  });
  it('I32: the large flake is turned 30 degrees by the loop\'s middle and looks the same at its end; the thermometer beside it is not turned; still under reduced motion', () => {
    const one = drawer(), still = drawn(one, week('I32', 0)), mid = drawn(one, week('I32', 0.5)), end = drawn(one, week('I32', 1)), held = drawn(one, week('I32', 0.5, true));
    expect(mid.length).toBe(still.length);
    const turned = still.map((row, k) => apart(mid[k].angle, row.angle)).map((d) => d > 1e-9);
    expect(turned.filter(Boolean).length).toBe(7);
    still.forEach((row, k) => {
      if (!turned[k]) return;
      expect(apart(mid[k].angle, row.angle + TURN / 12)).toBeLessThan(1e-9);
      expect(apart(end[k].angle, row.angle, FLAKE.arms)).toBeLessThan(1e-9);
      expect(apart(held[k].angle, row.angle)).toBeLessThan(1e-9);
      expect(mid[k].x).toBeCloseTo(row.x, 12);
      expect(mid[k].y).toBeCloseTo(row.y, 12);
    });
  });
  it('a row of other flakes and of no guest is not turned or slid by these moves', () => {
    const one = drawer();
    for (const code of ['I12', 'I03', 'I33']) {
      const still = drawn(one, week(code, 0)), mid = drawn(one, week(code, 0.5));
      expect(mid.length).toBe(still.length);
      // Nothing here is handed the bars' shifts.
      for (const row of mid) if (row.shifts && row.pieces > 0) for (const shift of row.shifts) expect(Math.abs(shift)).not.toBeCloseTo(B.slideShare, 3);
    }
  });
});
