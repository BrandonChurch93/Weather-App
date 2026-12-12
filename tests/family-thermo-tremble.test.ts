// THE THERMOMETER'S LIQUID TREMBLES (kit/spec/MOTION.md, the icon parts' table, `thermo`: "Its top edge trembles by ±1% of the tube (start), once per 2 beats"; medium "4 per loop"; small "Not shown";
// reduced motion "Still liquid"; 3.17, Hot's sculpture: "its top trembles ±0.5% of the tube's length"). Until Dec 12, 2026 the liquid stood dead still. Held here: the tremble by its numbers; and
// with a dress that only writes down its draws, on a real frame of This Week and of Now under kind=hot and kind=cold: the liquid's one draw alone is stretched, upward only and about its own
// foot, so that its top leaves its level by the share of the tube; its foot never moves; the glass round it never moves; none under reduced motion; time makes no dress.
import { Matrix4, Vector3, type WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Draw = { mesh: { positions: ArrayLike<number> }; at: Matrix4 };
const draws: Draw[] = [];
let made = 0;
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: (_renderer: unknown, mesh: { positions: ArrayLike<number> }) => {
      made += 1;
      return { draw: (_pass: unknown, at: Matrix4) => { draws.push({ mesh, at: at.clone() }); return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() {} };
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
import { iconThermoLiquid } from '../src/world/family/geometry';
import { createIconsDrawer, createThermometerDrawer, thermometerLevel, thermometerSpan } from '../src/world/family/index';
import { liquidStretch, thermoTremble } from '../src/world/family/motion';
import { KIND_THERMOMETERS, THERMO, THERMO_TREMBLE } from '../src/world/family/settings';
import { MOTION } from '../src/world/shared/motion';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const renderer = {} as unknown as WebGLRenderer;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const staged = (path: string, loop: number, layout: Layout = 'desktop'): WorldFrame => {
  const address = parseAddress(path, config);
  return stageFrame({ address, format: formatOf(layout), motionBars: loop * MOTION.loopBars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
/** This Week at rest, every icon of its row given `code`, at `loop` of the motion's loop. */
function week(code: string, loop: number, reducedMotion = false): WorldFrame {
  const frame = staged('/week', loop);
  return { ...frame, reducedMotion, events: [], objects: frame.objects.map((object) => (object.part !== 'small-icons' ? object : { ...object, values: { ...object.values, code } })) } as WorldFrame;
}
/** Now under a kind, at `loop` of the loop, no event running. */
const now = (kind: 'hot' | 'cold', loop: number, reducedMotion = false): WorldFrame => ({ ...staged(`/?kind=${kind}`, loop), reducedMotion, events: [] }) as WorldFrame;
type Drawer = { draw(pass: PartPass): void };
/** The glass pass's draws of one frame of a part's rows. */
function drawn(one: Drawer, frame: WorldFrame, part: string): Draw[] {
  const objects = frame.objects.filter((object) => object.part === part);
  expect(objects.length, part).toBeGreaterThan(0);
  let out: Draw[] = [];
  for (const name of GLASS_PASSES) {
    draws.length = 0;
    one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
    if (name === 'glass') out = draws.slice();
  }
  return out;
}
/** The lowest and the highest corner of a mesh, in its own space. */
const ends = (positions: ArrayLike<number>) => { let low = Infinity, high = -Infinity; for (let v = 1; v < positions.length; v += 3) { low = Math.min(low, positions[v]); high = Math.max(high, positions[v]); } return { low, high }; };
/** Where a height on a mesh's own line stands in the world under a draw's place. */
const world = (at: Matrix4, y: number) => new Vector3(0, y, 0).applyMatrix4(at);
const same = (a: Matrix4, b: Matrix4) => a.elements.every((value, i) => Math.abs(value - b.elements[i]) < 1e-12);
const T = THERMO_TREMBLE, PEAK = 1 / (4 * T.perLoop);

beforeEach(() => { draws.length = 0; made = 0; });

describe('the liquid trembles: the numbers', () => {
  it('four trembles a loop (once per 2 beats); 1% of the tube on an icon, 0.5% on the sculpture; the loop closes; still where it must be', () => {
    expect(T.perLoop).toBe(4);
    expect((MOTION.loopBars * MOTION.beatsPerBar) / T.perLoop).toBe(2);
    expect(T.icon).toBe(0.01);
    expect(T.kind).toBe(0.005);
    let most = -Infinity, least = Infinity, sum = 0;
    for (let k = 0; k < 800; k += 1) { const by = thermoTremble(k / 800, T.icon, false); most = Math.max(most, by); least = Math.min(least, by); sum += by; expect(thermoTremble(k / 800, T.icon, true)).toBe(0); }
    expect(most).toBeCloseTo(0.01, 9);
    expect(least).toBeCloseTo(-0.01, 9);
    expect(sum / 800).toBeCloseTo(0, 9);
    expect(thermoTremble(0, T.kind, false)).toBe(0);
    expect(thermoTremble(1, T.kind, false)).toBeCloseTo(0, 12);
    expect(thermoTremble(PEAK, T.kind, false)).toBeCloseTo(0.005, 12);
    expect(thermoTremble(3 * PEAK, T.kind, false)).toBeCloseTo(-0.005, 12);
    // One tremble is a quarter of the loop: the same a quarter later.
    for (const loop of [0.03, 0.11, 0.2]) expect(thermoTremble(loop + 0.25, T.icon, false)).toBeCloseTo(thermoTremble(loop, T.icon, false), 12);
  });

  it('the stretch puts the top the share of the tube off its level and leaves the foot; 1 with no tremble and for a liquid of no height', () => {
    const foot = -0.3, top = 0.1, tube = 0.5;
    for (const by of [0.01, -0.01, 0.004]) {
      const tall = liquidStretch(foot, top, tube, by), at = new Matrix4().makeTranslation(0, foot * (1 - tall), 0).multiply(new Matrix4().makeScale(1, tall, 1));
      expect(world(at, top).y - top).toBeCloseTo(by * tube, 12);
      expect(world(at, foot).y).toBeCloseTo(foot, 12);
    }
    expect(liquidStretch(foot, top, tube, 0)).toBe(1);
    expect(liquidStretch(foot, foot, tube, 0.01)).toBe(1);
  });
});

describe('the liquid trembles: the icons I31 and I32', () => {
  for (const [code, word] of [['I31', 'hot'], ['I32', 'cold']] as const) {
    it(`${code} on This Week: the liquid's draw alone is stretched about its foot, its top ±1% of the tube off its level; nothing else of the icon moves by it; none under reduced motion; time makes no dress`, () => {
      const one = createIconsDrawer({ renderer, config } as unknown as Parameters<typeof createIconsDrawer>[0]) as unknown as Drawer;
      const rest = drawn(one, week(code, 0), 'small-icons'), dresses = made;
      expect(dresses).toBeGreaterThan(0);
      // Found by its own measures: the liquid's mesh ends at its level, the glass's at the tube's top.
      const byTop = (rows: Draw[]) => rows.map((row, n) => ({ row, n })).filter(({ row }) => isLiquid(ends(row.mesh.positions), word));
      const first = byTop(rest);
      expect(first.length, 'liquids in the row').toBeGreaterThan(0);
      let moved = 0;
      for (const loop of [PEAK, 3 * PEAK, 0.05, 0.6]) for (const reduced of [false, true]) {
        const rows = drawn(one, week(code, loop, reduced), 'small-icons'), by = thermoTremble(loop, T.icon, reduced), found = byTop(rows);
        expect(rows).toHaveLength(rest.length);
        expect(found).toHaveLength(first.length);
        for (const { row, n } of found) {
          const e = ends(row.mesh.positions), span = spanOf(e, word), L = iconThermoLiquid(span, 'medium', THERMO[word].level);
          expect(row.mesh).toBe(rest[n].mesh);
          // The glass round it is the next draw, at the icon's own place in this frame: the liquid is measured against it, so whatever carries the whole icon is left out.
          const glass = rows[n + 1];
          expect(isGlass(ends(glass.mesh.positions)), 'the glass follows its liquid').toBe(true);
          // Restated Dec 12, 2026 (was 9 places): both ends are 32-bit positions of a span near 0.115 m, good to 7 places; at the cut's sizes (`THERMO`) I32's two readings stand 2.2e-9 apart.
          expect(spanOf(e, word)).toBeCloseTo((ends(glass.mesh.positions).high - ends(glass.mesh.positions).low) / THERMO.tall, 7);
          const up = world(glass.at, 1).sub(world(glass.at, 0)), size = up.length();
          // The foot stands where the glass holds it; the top is off its level by the share of the tube, along the icon's own up.
          expect(world(row.at, L.foot).distanceTo(world(glass.at, L.foot))).toBeLessThan(1e-9);
          const lift = world(row.at, L.top).sub(world(glass.at, L.top));
          expect(lift.dot(up) / (size * size)).toBeCloseTo(by * L.tube, 9);
          expect(lift.clone().cross(up).length()).toBeLessThan(1e-12);
          // Across, the liquid keeps its width.
          for (const i of [0, 1, 2, 8, 9, 10]) expect(row.at.elements[i]).toBeCloseTo(glass.at.elements[i], 12);
          if (by === 0) expect(same(row.at, glass.at)).toBe(true); else moved += 1;
        }
      }
      expect(moved).toBeGreaterThan(0);
      expect(made).toBe(dresses);
    });
  }
});

/** The icon's span a bulb-and-tube mesh was made for, if it is the liquid at `word`'s level: the liquid's own height names it. */
function spanOf(e: { low: number; high: number }, word: 'hot' | 'cold'): number {
  const unit = iconThermoLiquid(1, 'medium', THERMO[word].level);
  return (e.high - e.low) / (unit.top - unit.foot);
}
function isLiquid(e: { low: number; high: number }, word: 'hot' | 'cold'): boolean {
  const span = spanOf(e, word), L = iconThermoLiquid(span, 'medium', THERMO[word].level);
  return span > 0 && Math.abs(L.foot - e.low) < 1e-6 * span && Math.abs(L.top - e.high) < 1e-6 * span;
}
/** The thermometer's glass: a mesh from the icon's foot to its top (`THERMO.foot`, `THERMO.tall`). */
function isGlass(e: { low: number; high: number }): boolean {
  const span = (e.high - e.low) / THERMO.tall;
  return span > 0 && Math.abs(e.low - THERMO.foot * span) < 1e-6 * span;
}

describe('the liquid trembles: Hot\'s and Cold\'s sculptures', () => {
  for (const kind of ['hot', 'cold'] as const) {
    it(`Now under kind=${kind}: of the thermometer's two draws the liquid's alone is stretched about its foot, its top ±0.5% of the tube off its level; none under reduced motion; time makes no dress`, () => {
      const one = createThermometerDrawer(kind)({ renderer, config } as never) as unknown as Drawer, part = KIND_THERMOMETERS[kind].row;
      const frame = now(kind, 0), object = frame.objects.find((o) => o.part === part)!;
      const widthM = object.box[0] * object.at.scale[0], heightM = object.box[1] * object.at.scale[1], S = thermometerSpan(widthM, heightM, thermometerLevel(object));
      expect(S.tubeM).toBeGreaterThan(0);
      expect(S.levelY).toBeGreaterThan(S.inFoot);
      const rest = drawn(one, frame, part), dresses = made;
      expect(rest).toHaveLength(2);
      // Liquid first, glass second; the liquid's mesh ends at its level.
      expect(ends(rest[0].mesh.positions).high).toBeCloseTo(S.levelY, 6);
      expect(ends(rest[0].mesh.positions).low).toBeCloseTo(S.inFoot, 6);
      expect(ends(rest[1].mesh.positions).high).toBeCloseTo(S.top, 6);
      for (const loop of [PEAK, 3 * PEAK, 0.05, 0.6]) for (const reduced of [false, true]) {
        const rows = drawn(one, now(kind, loop, reduced), part), by = thermoTremble(loop, T.kind, reduced), [liquid, glass] = rows;
        expect(rows).toHaveLength(2);
        expect(liquid.mesh).toBe(rest[0].mesh);
        expect(glass.mesh).toBe(rest[1].mesh);
        // Measured against the glass of the same frame, which stands at the thermometer's own place.
        expect(world(liquid.at, S.inFoot).distanceTo(world(glass.at, S.inFoot))).toBeLessThan(1e-12);
        const lift = world(liquid.at, S.levelY).sub(world(glass.at, S.levelY));
        expect(lift.y).toBeCloseTo(by * S.tubeM, 12);
        expect(Math.hypot(lift.x, lift.z)).toBe(0);
        for (const i of [0, 10]) expect(liquid.at.elements[i]).toBe(glass.at.elements[i]);
        if (reduced) expect(same(liquid.at, glass.at)).toBe(true);
      }
      // At its most the top stands half a hundredth of the tube over its level, and half a hundredth under it half a tremble later.
      for (const [loop, want] of [[PEAK, 0.005], [3 * PEAK, -0.005]] as const) { const [liquid, glass] = drawn(one, now(kind, loop), part); expect((world(liquid.at, S.levelY).y - world(glass.at, S.levelY).y) / S.tubeM).toBeCloseTo(want, 9); }
      expect(made).toBe(dresses);
    });
  }
});
