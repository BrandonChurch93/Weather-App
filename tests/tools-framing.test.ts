// The measuring tool's list of screens (tools/lib/framing-screens.mjs, read by tools/framing.mjs): on each of the 16 screens and
// each of the three layouts, the tool's `hero` pattern matches at least one staged object. A pattern that matches none leaves the
// tool with no stand-in box to measure: it printed "stand-in none" and went on (the lead's finding of Dec 8, 2026, 2:54 AM MT, by
// the stage: Storm and Warning, whose ids are `storm.sculpture.<part>`).
// The staging is the camera tests' own (tests/camera-shared.ts `staged`), the same call the tool makes.
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain Node module of the helper commands
import { NO_HERO, SCREENS as TOOL_SCREENS, cutAtFrame } from '../tools/lib/framing-screens.mjs';
// @ts-expect-error a plain Node module of the helper commands
import { heroBox as toolHeroBox, objectBox } from '../tools/lib/framing-box.mjs';
import { LAYOUTS, SCREENS as CAMERA_SCREENS, config, staged } from './camera-shared';

interface ToolScreen { n: number; label: string; route: string; key: string; hero: RegExp; cut?: boolean; ball?: boolean; land?: boolean }
interface Sides { x0: number; x1: number; y0: number; y1: number }
const screens = TOOL_SCREENS as ToolScreen[];
/** Where no hero is staged by rule, with the reason (`<screen number> <layout>`); there the pattern must match nothing, so the line dies with the rule. */
const noHero = NO_HERO as Record<string, string>;

describe("the framing tool's screens", () => {
  it('are the 16 of the camera tests, by number, label, route and key', () => {
    const plain = (list: { n: number; label: string; route: string; key: string }[]) => list.map(({ n, label, route, key }) => ({ n, label, route, key }));
    expect(plain(screens)).toEqual(plain(CAMERA_SCREENS));
  });

  for (const screen of screens) for (const layout of LAYOUTS) {
    const ruledOut = noHero[`${screen.n} ${layout}`];
    it(`${String(screen.n).padStart(2, '0')} ${screen.label} on ${layout}: the hero's pattern ${String(screen.hero)} matches ${ruledOut ? 'nothing, by rule' : 'a staged object'}`, () => {
      const ids = staged(screen.route, layout).objects.map((object) => object.id);
      const heroes = ids.filter((id) => screen.hero.test(id));
      if (ruledOut) expect(heroes, ruledOut).toEqual([]);
      else expect(heroes.length, `no id of the ${ids.length} staged matches: ${ids.join(', ')}`).toBeGreaterThan(0);
    });
  }

  it("Tonight's hero is the ribbon alone, cut at the frame, as the kit's box is (kit/spec/MOTION.md lines 1358, 1375, 1392); no other screen is cut", () => {
    expect(screens.filter((screen) => screen.cut).map((screen) => screen.label)).toEqual(['Tonight']);
    for (const layout of LAYOUTS) {
      const ids = staged('/tonight', layout).objects.map((object) => object.id);
      const tonight = screens.find((screen) => screen.label === 'Tonight')!;
      const heroes = ids.filter((id) => tonight.hero.test(id));
      expect(heroes.length, layout).toBeGreaterThan(0);
      expect(heroes.every((id) => id.startsWith('tonight.ribbon.')), layout).toBe(true);
      expect(ids.some((id) => id.startsWith('tonight.hour.')), `${layout}: the hours are staged, and not the hero's`).toBe(true);
    }
    const cut = cutAtFrame as (box: { x0: number; x1: number; y0: number; y1: number } | null, size: { width: number; height: number }) => { x0: number; x1: number; y0: number; y1: number } | null;
    expect(cut({ x0: -140.8, x1: 1543.5, y0: 361.9, y1: 579.2 }, { width: 1408, height: 792 })).toEqual({ x0: 0, x1: 1408, y0: 361.9, y1: 579.2 });
    expect(cut({ x0: 10, x1: 20, y0: -5, y1: 900 }, { width: 1408, height: 792 })).toEqual({ x0: 10, x1: 20, y0: 0, y1: 792 });
    expect(cut(null, { width: 1408, height: 792 })).toBeNull();
  });

  // A ball's box is its outline's (the lead's ruling of Dec 8, 2026, 8:46 AM MT). A ball seen in perspective shows wider than its
  // box taken at its centre's depth: the Moon's, 0.66 m at 1.42 m on Desktop, by 2.8 percent (499.9 px for 486.2), which is what
  // the page draws (499.5 by 502.0 counted on a still of the same frame). The outline here is found with no formula: every point of
  // the ball's surface on a fine net, each seen in true perspective by the staged camera, and the box around them.
  it("the Moon's hero is a ball and its box is the ball's outline as the staged camera sees it, not its box at its centre's depth", () => {
    expect(screens.filter((screen) => screen.ball).map((screen) => screen.label)).toEqual(['Moon']);
    const moon = screens.find((screen) => screen.label === 'Moon')!;
    const wider: Record<string, number> = {};
    for (const layout of LAYOUTS) {
      const frame = staged('/moon', layout);
      const size = config.sizes[layout];
      const ball = frame.objects.find((object) => moon.hero.test(object.id))!;
      const { camera } = frame;
      expect(camera.pitchDeg, `${layout}: the Moon's camera is level`).toBe(0);
      const radius = (ball.box[0] * ball.at.scale[0]) / 2;
      const seen: Sides = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
      const ACROSS = 1600, DOWN = 800;
      for (let i = 0; i <= DOWN; i += 1) for (let j = 0; j < ACROSS; j += 1) {
        const polar = (Math.PI * i) / DOWN, around = (2 * Math.PI * j) / ACROSS;
        const x = ball.at.position[0] + radius * Math.sin(polar) * Math.cos(around) - camera.position[0];
        const y = ball.at.position[1] + radius * Math.cos(polar) - camera.position[1];
        const depth = camera.position[2] - (ball.at.position[2] + radius * Math.sin(polar) * Math.sin(around));
        const px = camera.axisX + (camera.focalPx * x) / depth, py = camera.horizonY! - (camera.focalPx * y) / depth;
        seen.x0 = Math.min(seen.x0, px); seen.x1 = Math.max(seen.x1, px); seen.y0 = Math.min(seen.y0, py); seen.y1 = Math.max(seen.y1, py);
      }
      const box = toolHeroBox(camera, ball, size, moon) as Sides;
      for (const side of ['x0', 'x1', 'y0', 'y1'] as const) expect(Math.abs(box[side] - seen[side]), `${layout} ${side}: the tool ${box[side].toFixed(2)}, the outline ${seen[side].toFixed(2)}`).toBeLessThan(0.05);
      const plane = objectBox(camera, ball, size) as Sides;
      wider[layout] = (box.x1 - box.x0) / (plane.x1 - plane.x0);
    }
    // Wider than the box at the plane by the ball's own share of its distance: 2.8 percent on Desktop, less where the camera stands further off.
    expect(wider.desktop).toBeGreaterThan(1.027); expect(wider.desktop).toBeLessThan(1.029);
    expect(wider.ipad).toBeGreaterThan(1.01); expect(wider.ipad).toBeLessThan(wider.desktop);
    expect(wider.iphone).toBeGreaterThan(1.005); expect(wider.iphone).toBeLessThan(wider.ipad);
  });

  it("boxes every other hero as before: a box that is not a ball and not the Map's land (tests/tools-framing-land.test.ts) is the box around its eight corners", () => {
    for (const screen of screens.filter((one) => !one.ball && !one.land)) for (const layout of LAYOUTS) {
      const frame = staged(screen.route, layout);
      for (const object of frame.objects.filter((one) => screen.hero.test(one.id))) expect(toolHeroBox(frame.camera, object, config.sizes[layout], screen), `${screen.label} ${layout} ${object.id}`).toEqual(objectBox(frame.camera, object, config.sizes[layout]));
    }
  });

  it('holds no exception for a screen or a layout that is not in the list', () => {
    const pairs = screens.flatMap((screen) => LAYOUTS.map((layout) => `${screen.n} ${layout}`));
    expect(Object.keys(noHero).filter((pair) => !pairs.includes(pair))).toEqual([]);
  });
});
