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
import { createWispsSheetDrawer, funnelWispAt, SHEET, SHEET_FRAG, WISPS } from '../src/world/vapour/sheet';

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

  // Restated Dec 12, 2026, 7:30 PM MT (order 278, the lead's rows of D679: curl, a soft edge, cover at the loop's quarters). The three
  // tests below pinned the straight rag: a middle on its own circle, its length whole beside the funnel and at `endOn` of it before
  // and behind, a tilt of at most `tiltDeg`, one card asked for at the loop's quarter. The wisp is an arm now (its inner end close
  // to the axis, its outer end trailing round a wide circle), so they say what the arm does.
  it('goes round whole turns a loop and closes, the near side from screen left to right, an arm from close to the axis out to a wide circle', () => {
    expect(T.turns).toBe(1); // MOTION 3.19: 1 for each wisp
    expect(Number.isInteger(T.travel)).toBe(true);
    expect(Number.isInteger(T.card[1] * T.travel)).toBe(true);
    expect(T.inner).toBeLessThan(0.5); // its inner end stands inside the funnel's box
    expect(T.lagDeg).toBeGreaterThan(0);
    expect(T.lagDeg).toBeLessThan(90);
    expect(T.past).toBeGreaterThan(SHEET.fade / 2); // the foot stands on past the inner end by more than half the text's own foot fade, so what is seen begins at the funnel
    expect(T.past).toBeLessThan(0.5);
    T.two.forEach(([, far, rise], n) => {
      const at0 = funnelWispAt(0, n), at1 = funnelWispAt(1, n);
      at0.forEach((v, i) => expect(at1[i]!).toBeCloseTo(v, 9));
      for (let i = 0; i < 48; i += 1) {
        const loop = i / 48, [x, z, tilt, long] = funnelWispAt(loop, n), [x2] = funnelWispAt(loop + 1e-4, n);
        const a = -2 * Math.PI * (loop + n / 2), b = a + (T.lagDeg * Math.PI) / 180;
        const x0 = T.inner * Math.cos(a), z0 = T.inner * Math.sin(a), x1 = far * Math.cos(b), z1 = far * Math.sin(b);
        expect(x).toBeCloseTo((x0 - T.past * (x1 - x0) + x1) / 2, 9); // the middle of the run from its foot (past the inner end) to its outer end
        expect(z).toBeCloseTo((z0 - T.past * (z1 - z0) + z1) / 2, 9);
        expect(long * Math.cos((tilt * Math.PI) / 180)).toBeCloseTo((1 + T.past) * (x1 - x0), 9); // as the eye sees it: across
        expect(long * Math.sin((tilt * Math.PI) / 180)).toBeCloseTo((1 + T.past) * rise, 9); // and up: its outer end is the higher one, always
        if (z > 0.5) expect(x2).toBeGreaterThan(x); // nearer the eye than the axis: left to right
        if (z < -0.5) expect(x2).toBeLessThan(x); // behind: right to left
      }
    });
  });

  it("stands on the funnel's two sides at the loop's start, quarters and half, both arms whole, and dark", () => {
    for (const loop of [0, 0.25, 0.5, 0.75]) {
      const [x0, , , long0, shown0] = funnelWispAt(loop, 0), [x1, , , long1, shown1] = funnelWispAt(loop, 1);
      expect(x0 * x1).toBeLessThan(0); // one on each side (the lead's row of D679: nothing stood beside the funnel at frames 120 and 360)
      expect(Math.min(Math.abs(x0), Math.abs(x1))).toBeGreaterThan(1); // its middle a box's width off the axis: beside it, not across it
      expect(shown0).toBe(1);
      expect(shown1).toBe(1);
      expect(Math.min(long0, long1)).toBeGreaterThan(2);
    }
    for (const [, , , , , , grey] of T.two) expect(grey).toBeLessThan(0.03); // at 0.03 it stood at the horizon's own light and was not seen; over it, pale before the funnel
    // The curl and the soft edge are the text's own, shown by the card's numbers: a veil narrower than half its card, one tile or less across it.
    expect(T.card[3]).toBeLessThan(0.5);
    expect(T.across * T.card[0]).toBeLessThanOrEqual(1);
  });

  it('is hidden when its middle is behind the funnel and whole before it, with no step between: its cover, its length and its angle change by little from one frame to the next', () => {
    T.two.forEach(([, far, rise], n) => {
      let least = 1, last = funnelWispAt(-1 / 480, n);
      for (let i = 0; i < 480; i += 1) {
        const now = funnelWispAt(i / 480, n), [, z, tilt, long, shown] = now;
        // Restated Dec 12, 2026, 10:55 PM MT (D867). Old: before the funnel it is whole (toBe(1)). New: before the funnel it keeps
        // `front` of its cover where its middle is on the axis (end on to the eye: a grey patch across the funnel when whole) and is whole beside it.
        if (z >= 0) { expect(shown).toBeGreaterThanOrEqual(T.front[0] - 1e-9); if (Math.abs(now[0]) >= T.front[2]) expect(shown).toBe(1); if (Math.abs(now[0]) <= T.front[1]) expect(shown).toBeCloseTo(T.front[0], 9); }
        least = Math.min(least, shown);
        expect(Math.abs(shown - last[4])).toBeLessThan(0.1);
        expect(Math.abs(long - last[3])).toBeLessThan(0.03 * far);
        expect(Math.abs(tilt - last[2])).toBeLessThan(3);
        expect(long).toBeGreaterThanOrEqual(rise - 1e-9); // end on to the eye it is as long as it rises: never a point
        expect(tilt).toBeGreaterThan(0);
        expect(tilt).toBeLessThan(180);
        last = now;
      }
      expect(least).toBe(0);
      expect(T.front[0]).toBeGreaterThan(0); // a veil before the funnel still, never a cut
      expect(T.front[0]).toBeLessThan(0.5);
      expect(T.front[2]).toBeGreaterThan(T.hide[1]); // before the funnel it comes back later than behind it: its middle clear of the funnel
    });
    // An eighth of a loop past the quarter the first arm is end on behind the axis and nothing is asked for it; at the quarter both are.
    const behind = stand(0.375), beside = stand(0.25);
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
        const n = T.two.findIndex((one) => one[4] === ask.seed), [up, far, rise, , , share, grey] = T.two[n]!, [x, z, , , shown] = funnelWispAt(loop, n), y = (up - 0.5) * h - (T.past * rise * w) / 2; // lower by half the foot's run on, so the outer end keeps its height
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
