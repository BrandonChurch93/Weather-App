// Windy's vapour (kit/spec/MOTION.md 3.16: the white vapour streaming along the glass and peeling off its curls; picture
// Windy). A first form (the lead's order 278 of Dec 11, 2026, 1:13 PM MT: missing parts first, each as a first form that
// runs): the sheet's very text (./cloud-wisp.test.ts) on one card a stream of the wind sculpture, in place of the
// stand-in's box. No march, no new text, no lamp, no tint.
import { readFileSync } from 'node:fs';
import { Vector3, Vector4, type Camera, type Mesh, type Scene, type ShaderMaterial, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { publishGlass } from '../src/world/glass/dress';
import { STREAMS } from '../src/world/glass/streams';
import type { PartFactory, PartPass } from '../src/world/index';
import { registerVapourParts } from '../src/world/vapour/parts';
import { createWindySheetDrawer, SHEET_FRAG, SHEET_VERT, whirlAt, WINDY } from '../src/world/vapour/sheet';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const W = WINDY, NAME = 'windy-vapour';

/** Now in a kind as the stage hands it on a size, at the loop's start, at a level. */
const frameOf = (kind: string, size: 'desktop' | 'ipad' | 'iphone' = 'desktop', tier: WorldFormat['tier'] = 'final'): WorldFrame => {
  const at = config.sizes[size];
  const format: WorldFormat = { layout: size, width: at.width, height: at.height, pixelRatio: 1, tier, capture: tier === 'final', diagnostic: null };
  return stageFrame({ address: parseAddress(`/now?size=${size}&kind=${kind}`, config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
/** What one ask of the renderer held. */
interface Ask { matrix: number[]; seed: number; near: number; bright: number; streak: number[]; depthTest: boolean; depthWrite: boolean; vert: string; frag: string }
/** A renderer that only writes down what it is asked to draw, the frame's light published on it as the pipeline does. */
const stand = () => {
  const asks: Ask[] = [];
  const renderer = { autoClear: true, render: (scene: Scene) => {
    const mesh = scene.children[0] as Mesh, m = mesh.material as ShaderMaterial, u = m.uniforms;
    asks.push({ matrix: [...mesh.matrix.elements], seed: u.uSeed!.value as number, near: u.uNear!.value as number, bright: u.uBright!.value as number, streak: (u.uStreak!.value as Vector4).toArray(), depthTest: m.depthTest, depthWrite: m.depthWrite, vert: m.vertexShader, frag: m.fragmentShader });
  } } as unknown as WebGLRenderer & { autoClear: boolean };
  publishGlass(renderer, { uSunCol: { value: new Vector3(2.372, 1.035, 0.245) }, uHorizonLight: { value: new Vector3(0.157, 0.161, 0.296) }, uLoop: { value: 0.25 }, uVapourNoise: { value: null } });
  const drawer = createWindySheetDrawer({ renderer, config, seed: config.seed });
  const draw = (of: WorldFrame) => drawer.draw({ name: 'front', frame: of, objects: of.objects.filter((object) => object.part === NAME), camera: {} as Camera } as unknown as PartPass);
  return { asks, drawer, draw };
};

describe("Windy's vapour", () => {
  it('is registered by its own name, once, with no word of its own, and the stage hands its part on Windy alone', () => {
    const said: { name: string; factory: PartFactory; without?: (frame: WorldFrame) => boolean }[] = [];
    registerVapourParts((name, factory, without) => { said.push({ name, factory, ...(without ? { without } : {}) }); });
    const own = said.filter((one) => one.name === NAME);
    expect(own.length).toBe(1);
    expect(own[0]!.factory).toBe(createWindySheetDrawer);
    expect(own[0]!.without).toBeUndefined();
    for (const size of ['desktop', 'ipad', 'iphone'] as const) expect(frameOf('windy', size).objects.filter((object) => object.part === NAME).length).toBe(1);
    expect(frameOf('clear').objects.filter((object) => object.part === NAME)).toEqual([]);
  });

  it('is the sheet\'s very text on one card a stream and one off each curl, after the glass, WITH the depth test and writing no depth: six at high and in a capture, two at medium and at low', () => {
    expect(W.passes).toEqual(['front']);
    expect(W.levelFrom).toEqual({ final: 0, high: 0, medium: 1, low: 1 }); expect(W.peel.levelFrom).toEqual({ final: 0, high: 0, medium: 3, low: 3 });
    expect(STREAMS.three.length).toBe(3);
    // A card a stream, then a card off each curl: the curls' at high and in a capture alone.
    for (const [tier, count, peel] of [['final', 3, 3], ['high', 3, 3], ['medium', 2, 0], ['low', 2, 0]] as const) { // Restated Dec 12, 2026 (order 278, item 2: the low level drew no vapour; old: W.levelFrom low 3 and no card at low)
      const { asks, drawer, draw } = stand();
      expect(drawer.passes).toEqual(['front']);
      draw(frameOf('windy', 'desktop', tier));
      // Restated Dec 12, 2026 (the whirls off the curls stand after these, read in their own test below; old: asks.length toBe count + peel, every ask and every seed read).
      expect(asks.length).toBeGreaterThanOrEqual(count + peel); if (peel === 0) expect(asks.length).toBe(count);
      for (const ask of asks.slice(0, count + peel)) {
        expect(ask.vert).toBe(SHEET_VERT); expect(ask.frag).toBe(SHEET_FRAG);
        expect(ask.depthTest).toBe(true); expect(ask.depthWrite).toBe(false);
        expect(ask.streak).toEqual([W.across, W.strand, W.travel, W.skyShare]);
        expect(ask.near).toBeGreaterThan(0);
        expect(ask.bright).toBeGreaterThan(0); expect(ask.bright).toBeLessThanOrEqual(W.cover);
      }
      expect(asks.slice(0, count + peel).map((ask) => ask.seed)).toEqual([...W.seeds.slice(3 - count), ...W.seeds.slice(3 - peel).map((seed) => seed + W.peel.seed)]);
    }
    // The travel is a whole number of the read's lengths a loop; under the reduced-motion word it stays whole and the loop's share handed runs at half rate (restated Dec 11, 2026; old: half of it, whole still).
    expect(Number.isInteger(W.travel)).toBe(true); expect(W.travel).toBeGreaterThanOrEqual(1);
  });

  it('lays each card from its stream\'s tail along the run: the card\'s middle is on the line from the tail toward where the curl begins, and it draws nothing where no wind sculpture stands', () => {
    const windy = frameOf('windy'), glass = windy.objects.find((object) => object.part === W.of)!;
    const w = glass.box[0] * glass.at.scale[0];
    const { asks, draw } = stand();
    draw(windy);
    asks.slice(0, 3).forEach((ask, i) => {
      const s = STREAMS.three[i]!, long = W.over * Math.hypot(s.end[0] - s.tail[0], s.end[1] - s.tail[1]);
      // The card's long side (its second column) is the card's length, its first the card's width.
      expect(Math.hypot(ask.matrix[4]!, ask.matrix[5]!, ask.matrix[6]!)).toBeCloseTo(long * w, 6);
      expect(Math.hypot(ask.matrix[0]!, ask.matrix[1]!, ask.matrix[2]!)).toBeCloseTo(W.wide * w, 6);
    });
    // Restated Dec 12, 2026 (old: asks.slice(3), the cards past the third were the curls' alone; the whirls stand after them now).
    asks.slice(3, 6).forEach((ask) => { expect(Math.hypot(ask.matrix[4]!, ask.matrix[5]!, ask.matrix[6]!)).toBeCloseTo(W.peel.long * w, 6); expect(Math.hypot(ask.matrix[0]!, ask.matrix[1]!, ask.matrix[2]!)).toBeCloseTo(W.peel.wide * w, 6); });
    const none = stand();
    none.draw(frameOf('clear'));
    expect(none.asks).toEqual([]);
  });

  // THE WHIRLS OFF THE CURLS (order 278, Dec 12, 2026; MOTION 3.16: "each curl sheds two small whirls per loop, one
  // after the other, which spin, drift downwind and are gone within 0.3 m"): a first form, on main none was drawn.
  it('sheds two small whirls a curl a loop, one after the other: each is born with no cover, spins, drifts down the wind, is gone within 0.3 m, and is the same at the loop\'s end as at its start', () => {
    const H = W.whirl, wide = 0.9;
    expect(H.per).toBe(2);
    expect(H.life).toBeGreaterThan(1 / H.per); expect(H.life).toBeLessThan(1); // the next is born before the last is gone
    expect(Math.hypot(...H.driftM)).toBeLessThanOrEqual(0.3);
    expect(H.levelFrom).toEqual({ final: 0, high: 0, medium: 3, low: 3 }); // medium keeps the stream along the glass alone
    STREAMS.three.forEach((s, n) => {
      for (let j = 0; j < H.per; j += 1) {
        const born = j / H.per + n * H.stagger, at0 = whirlAt(born + 0.1 * H.life, n, j, wide), end = whirlAt(born + 0.9 * H.life, n, j, wide);
        expect(whirlAt(born + 1e-6, n, j, wide)[4]).toBeCloseTo(0, 6); // born with no cover
        expect(whirlAt(born + H.life + 1e-6, n, j, wide)[4]).toBe(0); expect(whirlAt(born + 0.5 * (H.life + 1), n, j, wide)[4]).toBe(0); // gone after its life
        expect(end[0] - at0[0]).toBeCloseTo(0.8 * H.driftM[0] / wide, 9); // down the wind (from screen left, 3.0)
        expect(Math.sign(end[1] - at0[1])).toBe(s.up ? 1 : -1); // off its curl's own side
        expect(Math.abs(end[2] - at0[2])).toBeCloseTo(0.8 * 2 * Math.PI * H.spin, 9); // it spins
        expect(at0[3]).toBeGreaterThanOrEqual(H.side[0]); expect(end[3]).toBeGreaterThan(at0[3]); expect(end[3]).toBeLessThanOrEqual(H.side[1]);
        // No step: its cover changes by little from one frame to the next, round the loop's end too.
        let last = whirlAt(-1 / 480, n, j, wide)[4], most = 0;
        for (let i = 0; i <= 480; i += 1) { const now = whirlAt(i / 480, n, j, wide)[4]; expect(Math.abs(now - last)).toBeLessThan(0.05); most = Math.max(most, now); last = now; }
        expect(most).toBeGreaterThan(0.5);
        whirlAt(0.37, n, j, wide).forEach((v, i) => expect(whirlAt(1.37, n, j, wide)[i]!).toBeCloseTo(v, 9)); // the loop closes
      }
      // One after the other: the two of a curl are born half a loop apart.
      expect(whirlAt(0.1 + 1 / H.per, n, 1, wide)[4]).toBeCloseTo(whirlAt(0.1, n, 0, wide)[4], 9);
    });
    // On the frame: after the streams' and the curls' cards, a square card a whirl that shows, with the whirl's own streaks, the streams' handed back after.
    for (const [tier, before] of [['final', 6], ['high', 6], ['medium', 2], ['low', 2]] as const) {
      const frame = frameOf('windy', 'desktop', tier), glass = frame.objects.find((object) => object.part === W.of)!, w = glass.box[0] * glass.at.scale[0], { asks, draw } = stand();
      draw(frame);
      const whirls = asks.slice(before), due: number[][] = [];
      if (tier === 'final' || tier === 'high') STREAMS.three.forEach((_, n) => { for (let j = 0; j < H.per; j += 1) { const at = whirlAt(0.25, n, j, w); if (at[4] > 0) due.push([W.seeds[n]! + H.seed + H.step * j, W.cover * H.cover * W.shares[n]! * at[4], at[3] * w]); } });
      expect(whirls.length).toBe(due.length);
      if (tier === 'final') expect(due.length).toBeGreaterThanOrEqual(3); // a whirl a curl at the least
      whirls.forEach((ask, i) => {
        expect(ask.seed).toBeCloseTo(due[i]![0]!, 12); expect(ask.bright).toBeCloseTo(due[i]![1]!, 12);
        expect(Math.hypot(ask.matrix[0]!, ask.matrix[1]!, ask.matrix[2]!)).toBeCloseTo(due[i]![2]!, 9);
        expect(Math.hypot(ask.matrix[4]!, ask.matrix[5]!, ask.matrix[6]!)).toBeCloseTo(due[i]![2]!, 9);
        expect(ask.streak).toEqual([H.streak[0], H.streak[1], W.travel, W.skyShare]);
        expect(ask.frag).toBe(SHEET_FRAG);
      });
    }
  });
});
