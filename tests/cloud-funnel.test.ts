// The tornado's two wisps (kit/spec/MOTION.md 3.19: "two wisps circling the funnel", "the two wisps circle the funnel
// half a turn apart, passing behind it and then in front", 1 turn a loop each; its checks: "every band, the spray and
// both wisps go the same way round; a wisp is hidden when behind the funnel"). A first form (order 278, Dec 12, 2026):
// on main no wisp was drawn. The sheet's very text (./cloud-wisp.test.ts) on two cards: no march, no new text, no lamp.
import { readFileSync } from 'node:fs';
import { Vector3, type Camera, type Mesh, type Scene, type ShaderMaterial, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { publishGlass } from '../src/world/glass/dress';
import { TORNADO } from '../src/world/glass/tornado';
import type { PartFactory, PartPass } from '../src/world/index';
import { registerVapourParts } from '../src/world/vapour/parts';
import { createWispsSheetDrawer, funnelWispAt, SHEET_FRAG, WISPS } from '../src/world/vapour/sheet';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const T = WISPS, NAME = 'tornado-wisps';

/** Now in a kind as the stage hands it on a size, at the loop's start, at a level. */
const frameOf = (kind: string, size: 'desktop' | 'ipad' | 'iphone' = 'desktop', tier: WorldFormat['tier'] = 'final'): WorldFrame => {
  const at = config.sizes[size];
  const format: WorldFormat = { layout: size, width: at.width, height: at.height, pixelRatio: 1, tier, capture: tier === 'final', diagnostic: null };
  return stageFrame({ address: parseAddress(`/now?size=${size}&kind=${kind}`, config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
/** What one ask of the renderer held: the card's words and where its middle stands. */
interface Ask { seed: number; near: number; bright: number; tone: number; frag: string; x: number; y: number; z: number }
/** A renderer that only writes down what it is asked to draw, the frame's light and loop published on it. */
const stand = (loop: number, own = loop) => {
  const asks: Ask[] = [];
  const renderer = { autoClear: true, render: (scene: Scene) => {
    const mesh = scene.children[0] as Mesh, m = mesh.material as ShaderMaterial, u = m.uniforms, e = mesh.matrix.elements;
    asks.push({ seed: u.uSeed!.value as number, near: u.uNear!.value as number, bright: u.uBright!.value as number, tone: u.uTone!.value as number, frag: m.fragmentShader, x: e[12]!, y: e[13]!, z: e[14]! });
  } } as unknown as WebGLRenderer & { autoClear: boolean };
  publishGlass(renderer, { uSunCol: { value: new Vector3(2.372, 1.035, 0.245) }, uHorizonLight: { value: [0.4, 0.4, 0.4] }, uLoop: { value: loop }, uVLoop: { value: own }, uVapourNoise: { value: null }, uNight: { value: 1 } });
  const drawer = createWispsSheetDrawer({ renderer, config, seed: config.seed });
  const draw = (of: WorldFrame) => drawer.draw({ name: 'front', frame: of, objects: [], camera: {} as Camera } as unknown as PartPass);
  return { asks, draw };
};

describe("the tornado's two wisps", () => {
  it('is registered by its own name, once, and has no object of its own: its word is yes where a funnel stands and no elsewhere', () => {
    const said: { name: string; factory: PartFactory; without?: (frame: WorldFrame) => boolean }[] = [];
    registerVapourParts((name, factory, without) => { said.push({ name, factory, ...(without ? { without } : {}) }); });
    const own = said.filter((one) => one.name === NAME);
    expect(own.length).toBe(1);
    expect(own[0]!.factory).toBe(createWispsSheetDrawer);
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf('tornado', size);
      expect(own[0]!.without!(frame)).toBe(true);
      expect(frame.objects.filter((object) => object.part === NAME)).toEqual([]);
    }
    expect(own[0]!.without!(frameOf('clear'))).toBe(false);
    expect(own[0]!.without!(frameOf('thunderstorm'))).toBe(false);
  });

  it("is the sheet's very text on two cards: two in a capture and at high, one at medium and at low, none where no funnel stands", () => {
    expect(T.passes).toEqual(['front']);
    expect(T.two.length).toBe(2);
    expect(T.levelFrom).toEqual({ final: 0, high: 0, medium: 1, low: 1 }); // Restated Dec 12, 2026 (order 278, item 2: the low level drew no vapour; old: low 2, no card at low)
    for (const [tier, count] of [['final', 2], ['high', 2], ['medium', 1], ['low', 1]] as const) {
      const { asks, draw } = stand(0.2);
      draw(frameOf('tornado', 'desktop', tier));
      expect(asks.length).toBe(count);
      for (const ask of asks) { expect(ask.frag).toBe(SHEET_FRAG); expect(ask.near).toBeGreaterThan(0); expect(ask.tone).toBeLessThan(0.2); }
    }
    const { asks, draw } = stand(0.2);
    draw(frameOf('thunderstorm'));
    expect(asks).toEqual([]);
  });

  it('goes round whole turns a loop, the two half a turn apart, the near side from screen left to right, and closes', () => {
    expect(T.turns).toBe(1); // MOTION 3.19: 1 for each wisp
    expect(Number.isInteger(T.travel)).toBe(true);
    expect(Number.isInteger(T.card[1] * T.travel)).toBe(true);
    for (const n of [0, 1]) {
      const at0 = funnelWispAt(0, n), at1 = funnelWispAt(1, n);
      at0.forEach((v, i) => expect(at1[i]!).toBeCloseTo(v, 9));
      for (let i = 0; i < 48; i += 1) {
        const loop = i / 48, [x, z] = funnelWispAt(loop, n), [x2] = funnelWispAt(loop + 1e-4, n);
        expect(Math.hypot(x, z)).toBeCloseTo(T.two[n]![1], 9); // on its own circle about the axis
        if (z > 0.2) expect(x2).toBeGreaterThan(x); // nearer the eye than the axis: left to right
        if (z < -0.2) expect(x2).toBeLessThan(x); // behind: right to left
      }
    }
    // Half a turn apart: opposite sides of the axis at every share of the loop.
    for (const loop of [0, 0.1, 0.37, 0.8]) {
      const [x0, z0] = funnelWispAt(loop, 0), [x1, z1] = funnelWispAt(loop, 1);
      expect(x0 / T.two[0][1] + x1 / T.two[1][1]).toBeCloseTo(0, 9);
      expect(z0 / T.two[0][1] + z1 / T.two[1][1]).toBeCloseTo(0, 9);
    }
  });

  it('runs outward from the axis: whole beside the funnel, at its short share before and behind it, and dark', () => {
    T.two.forEach(([, far, long, , , , grey], n) => {
      let beside = 0, before = 0, behind = 0, wide = 0, near = -Infinity, back = Infinity;
      for (let i = 0; i < 480; i += 1) {
        const [x, z, , seen] = funnelWispAt(i / 480, n);
        if (Math.abs(x) > wide) { wide = Math.abs(x); beside = seen; }
        if (z > near) { near = z; before = seen; }
        if (z < back) { back = z; behind = seen; }
      }
      expect(beside).toBeCloseTo(long, 6);
      expect(before).toBeCloseTo(T.endOn * long, 6); // nearest the eye it is not a bar across the funnel (the lead's row of Dec 12, 2026, 5:28 PM MT)
      expect(behind).toBeCloseTo(T.endOn * long, 6);
      expect(T.endOn * long).toBeLessThan(1); // before the axis it is shorter than the funnel's box is wide: no bar across it
      expect(far - long / 2).toBeLessThan(0.5); // beside the funnel its inner end is within the funnel's box
      expect(grey).toBeLessThan(0.03); // at 0.03 it stood at the horizon's own light and was not seen; over it, pale before the funnel
    });
  });

  it('is hidden when behind the funnel and whole before it, with no step between: its cover and its length change by little from one frame to the next', () => {
    for (const n of [0, 1]) {
      let least = 1, last = funnelWispAt(-1 / 480, n);
      for (let i = 0; i < 480; i += 1) {
        const now = funnelWispAt(i / 480, n), [, z, , long, shown] = now;
        if (z >= 0) expect(shown).toBe(1);
        least = Math.min(least, shown);
        expect(Math.abs(shown - last[4])).toBeLessThan(0.05);
        expect(Math.abs(long - last[3])).toBeLessThan(0.03 * T.two[n]![2]);
        expect(long).toBeGreaterThanOrEqual(T.endOn * T.two[n]![2] - 1e-9);
        expect(Math.abs(now[2])).toBeLessThanOrEqual(T.tiltDeg + 1e-9);
        last = now;
      }
      expect(least).toBe(0);
    }
    // Straight behind the axis nothing is asked for; a quarter of a loop on, the card is back whole.
    const behind = stand(0.25), beside = stand(0);
    behind.draw(frameOf('tornado')); beside.draw(frameOf('tornado'));
    expect(behind.asks.length).toBe(1);
    expect(beside.asks.length).toBe(2);
  });

  it("stands on the funnel's leaning axis at its own height, is tested before the funnel all the way round, and reads the vapour's own loop", () => {
    const frame = frameOf('tornado'), funnel = frame.objects.find((one) => one.part === T.of)!;
    const w = funnel.box[0] * funnel.at.scale[0], h = funnel.box[1] * funnel.at.scale[1];
    for (const loop of [0, 0.13, 0.6]) {
      const { asks, draw } = stand(0.9, loop); // the frame's own loop is not the one read
      draw(frame);
      asks.forEach((ask) => {
        const n = T.two.findIndex((one) => one[4] === ask.seed), [up, far, , , , share, grey] = T.two[n]!, [x, z, , , shown] = funnelWispAt(loop, n), y = (up - 0.5) * h;
        expect(ask.x).toBeCloseTo(funnel.at.position[0] + TORNADO.funnel.lean * y + x * w, 9);
        expect(ask.y).toBeCloseTo(funnel.at.position[1] + y, 9);
        expect(ask.z).toBeCloseTo(funnel.at.position[2] + z * w, 9);
        expect(ask.near).toBeCloseTo((T.before + far - z) * w, 9);
        expect(ask.near - (far - z) * w).toBeGreaterThan(0);
        expect(ask.bright).toBeCloseTo(T.cover * share * shown, 9);
        expect(ask.tone).toBe(grey);
      });
    }
  });
});
