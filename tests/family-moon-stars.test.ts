// THE MOON SCREEN'S STARS (the stage's row `moon-stars`, one object a star; a seam the lead granted Dec 7, 2026, 11:22 AM MT; approved Desktop 8: "three single four-pointed stars with long
// upright points, one to a box"): I07's star, one to a box and as tall as it, by the icons' own drawer and door, asked by the row's name.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const dressed: { triangles: number; draws: number; asked: Set<string> }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    // A dress that writes down that it was made, how often it was drawn and by which pass's name the door asked it: no GL is needed to count.
    dressGlass: (_renderer: unknown, mesh: { indices: ArrayLike<number> }) => {
      const one = { triangles: mesh.indices.length / 3, draws: 0, asked: new Set<string>() };
      dressed.push(one);
      return { draw: () => { one.draws += 1; return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, warmBuffers: (pass?: string) => { if (pass) one.asked.add(pass); return false; }, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartFactory, PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { codeOf, createIconsDrawer, makeOf, registerFamilyParts, starsBody } from '../src/world/family/index';
import { starMesh, triangleCount } from '../src/world/family/geometry';
import { BUDGET, STARS } from '../src/world/family/settings';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;

function staged(layout: (typeof LAYOUTS)[number]) {
  const address = parseAddress('/moon?mode=capture', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}
const starsOf = (frame: ReturnType<typeof staged>) => frame.objects.filter((object) => object.part === 'moon-stars');

describe("the Moon screen's stars: I07's star, one to a box", () => {
  beforeEach(() => { dressed.length = 0; });

  it('the family answers the row; a star\'s code is the row\'s name and its make is the one star', () => {
    const rows = new Map<string, PartFactory>();
    registerFamilyParts((name, factory) => rows.set(name, factory));
    expect(STARS.row).toBe('moon-stars');
    expect(rows.has(STARS.row)).toBe(true);
    for (const layout of LAYOUTS) {
      const stars = starsOf(staged(layout));
      expect(stars.length, layout).toBeGreaterThanOrEqual(3);
      for (const star of stars) { expect(codeOf(star)).toBe('moon-stars'); expect(makeOf(codeOf(star))).toBe('star'); }
    }
    // I07 stays the five.
    expect(makeOf('I07')).toBe('stars');
  });

  it('one star is I07\'s own star, alone at its box\'s middle, as tall as its box, with one point of light; inside a medium object\'s triangles', () => {
    const SIDE = 0.07, span = SIDE / (STARS.up + STARS.down);
    for (const scale of ['medium', 'small'] as const) {
      const body = starsBody(span, scale, [STARS.one]), own = starMesh(span, scale);
      expect(Array.from(body.mesh.positions)).toEqual(Array.from(own.positions));
      expect(triangleCount(body.mesh) * STARS.at.length).toBe(triangleCount(starsBody(span, scale).mesh));
      expect(triangleCount(body.mesh)).toBeLessThanOrEqual(BUDGET[scale].triangles);
      let low = Infinity, high = -Infinity;
      for (let v = 1; v < body.mesh.positions.length; v += 3) { low = Math.min(low, body.mesh.positions[v]); high = Math.max(high, body.mesh.positions[v]); }
      expect(high - low).toBeCloseTo(SIDE, 6);
      expect(body.at).toEqual([0, 0, 0]);
      expect(body.lights?.(1)).toHaveLength(1);
      // The same dress as I07's five.
      expect(body.dress).toEqual(starsBody(span, scale).dress);
    }
  });

  it('each star is one draw in each of the glass\'s passes, on every layout; the door makes their dresses and the draw after it makes none', () => {
    for (const layout of LAYOUTS) {
      dressed.length = 0;
      const one = createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0], STARS.row), frame = staged(layout), objects = starsOf(frame);
      let calls = 1;
      while (one.warmBuffers!(renderer, layout, frame) === true) { calls += 1; if (calls > 50) throw new Error('the door never ends'); }
      // A dress a size of star (the stage's stars are of unequal widths).
      const sizes = new Set(objects.map((object) => Math.round(object.box[0] * object.at.scale[0] * 1e6))).size;
      expect(dressed.length, layout).toBe(sizes);
      for (const dress of dressed) expect([...dress.asked].sort(), layout).toEqual([...GLASS_PASSES].sort());
      for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
      expect(dressed.length, layout).toBe(sizes);
      expect(dressed.reduce((sum, dress) => sum + dress.draws, 0), layout).toBe(objects.length * GLASS_PASSES.length);
      expect((one.info!() as { icons: { code: string; draws: number }[] }).icons.map((icon) => [icon.code, icon.draws]), layout).toEqual(objects.map(() => ['moon-stars', 1]));
    }
  });
});
