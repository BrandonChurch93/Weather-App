// THE SUN SCREEN'S SUN ON THE ARCH (the stage's row `arch-sun`; a seam the lead granted Dec 7, 2026, 11:22 AM MT; approved Desktop 7: "a ball with a ring of about 16 pointed rays, amber and
// lit from within at sunset, ... upright in the arch's plane"): I01's sun as wide as the stage's box, with the picture's count of rays, by the icons' own drawer and door, asked by the row's name.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const dressed: { triangles: number; draws: number; asked: Set<string>; fire: boolean }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    // A dress that writes down that it was made, how often it was drawn and by which pass's name the door asked it: no GL is needed to count.
    dressGlass: (_renderer: unknown, mesh: { indices: ArrayLike<number> }, options: { fire?: unknown }) => {
      const one = { triangles: mesh.indices.length / 3, draws: 0, asked: new Set<string>(), fire: options.fire !== undefined };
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
import { codeOf, createIconsDrawer, dressOf, iconPieces, makeOf, registerFamilyParts, sunLights } from '../src/world/family/index';
import { sunBallMesh, sunMesh, sunRaysMesh, triangleCount } from '../src/world/family/geometry';
import { ARCH_SUN, SUN } from '../src/world/family/settings';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;

function staged(layout: (typeof LAYOUTS)[number]) {
  const address = parseAddress('/sun?mode=capture', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}
const sunsOf = (frame: ReturnType<typeof staged>) => frame.objects.filter((object) => object.part === 'arch-sun');
const pieces = (span: number) => iconPieces(ARCH_SUN.row as never, span, 'medium');

describe("the Sun screen's sun on the arch: I01's sun in the stage's box", () => {
  beforeEach(() => { dressed.length = 0; });

  it('the family answers the row; the sun\'s code is the row\'s name and it is built', () => {
    const rows = new Map<string, PartFactory>();
    registerFamilyParts((name, factory) => rows.set(name, factory));
    expect(ARCH_SUN.row).toBe('arch-sun');
    expect(rows.has(ARCH_SUN.row)).toBe(true);
    for (const layout of LAYOUTS) {
      const suns = sunsOf(staged(layout));
      expect(suns, layout).toHaveLength(1);
      expect(codeOf(suns[0])).toBe('arch-sun');
      expect(makeOf(codeOf(suns[0]))).toBe('built');
    }
  });

  it('one body, one draw: a ball and 14 rays (COUNTED on approved Desktop 7), as wide as its box tip to tip, I01\'s dress and inner light; inside a large object\'s triangles', () => {
    const SPAN = 0.5, [sun, ...rest] = pieces(SPAN), icon = iconPieces('I01', SPAN / SUN.aloneShare, 'medium')[0];
    expect(rest).toHaveLength(0);
    expect(ARCH_SUN.shape.rays).toBe(14);
    expect(ARCH_SUN.fine).toBe(2);
    expect(sun.draws).toBe(1);
    // The ball and the rays the count names; the icon's sun keeps its 12.
    const ball = triangleCount(sunBallMesh(SPAN, 'medium', ARCH_SUN.fine)), ray = triangleCount(sunRaysMesh(SPAN, 'medium', ARCH_SUN.fine)) / SUN.rays;
    expect(triangleCount(sun.mesh)).toBe(ball + 14 * ray);
    expect(triangleCount(sunMesh(SPAN, 'medium'))).toBe(triangleCount(sunBallMesh(SPAN, 'medium')) + triangleCount(sunRaysMesh(SPAN, 'medium')));
    expect(triangleCount(sun.mesh)).toBeLessThanOrEqual(120_000);
    // Tip to tip it is its box's width (the longest ray is the one straight up; none passes the box).
    let far = 0, top = 0;
    for (let v = 0; v < sun.mesh.positions.length; v += 3) { far = Math.max(far, Math.hypot(sun.mesh.positions[v], sun.mesh.positions[v + 1])); top = Math.max(top, sun.mesh.positions[v + 1]); }
    expect(top).toBeCloseTo(SPAN * SUN.rayToShare, 6);
    expect(far).toBeLessThanOrEqual(SPAN / 2 + 1e-6);
    // The same glass as I01's sun at the same width: every word of the dress.
    expect(dressOf(sun, 'medium')).toEqual(dressOf(icon, 'medium'));
  });

  it('it is no nearby light of light() (the plates\' suns alone are)', () => {
    for (const layout of LAYOUTS) expect(sunLights(staged(layout) as never), layout).toHaveLength(0);
  });

  it('one draw in each of the glass\'s passes, on every layout; the door makes its dresses and the draw after it makes none', () => {
    for (const layout of LAYOUTS) {
      dressed.length = 0;
      const one = createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0], ARCH_SUN.row), frame = staged(layout), objects = sunsOf(frame);
      let calls = 1;
      while (one.warmBuffers!(renderer, layout, frame) === true) { calls += 1; if (calls > 50) throw new Error('the door never ends'); }
      // The sun's dress and its second dress for the mirror pass (`SUN_MIRROR`).
      const made = dressed.length;
      expect(made, layout).toBe(2);
      expect(dressed.every((dress) => dress.fire), layout).toBe(true);
      expect([...new Set(dressed.flatMap((dress) => [...dress.asked]))].sort(), layout).toEqual([...GLASS_PASSES].sort());
      for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
      expect(dressed.length, layout).toBe(made);
      expect(dressed.reduce((sum, dress) => sum + dress.draws, 0), layout).toBe(GLASS_PASSES.length);
      expect((one.info!() as { icons: { code: string; draws: number }[] }).icons.map((icon) => [icon.code, icon.draws]), layout).toEqual([['arch-sun', 1]]);
    }
  });
});
