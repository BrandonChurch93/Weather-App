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
import { createWindySheetDrawer, SHEET_FRAG, SHEET_VERT, WINDY } from '../src/world/vapour/sheet';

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

  it('is the sheet\'s very text on one card a stream and one off each curl, after the glass, WITH the depth test and writing no depth: six at high and in a capture, two at medium, none at low', () => {
    expect(W.passes).toEqual(['front']);
    expect(W.levelFrom).toEqual({ final: 0, high: 0, medium: 1, low: 3 }); expect(W.peel.levelFrom).toEqual({ final: 0, high: 0, medium: 3, low: 3 });
    expect(STREAMS.three.length).toBe(3);
    // A card a stream, then a card off each curl: the curls' at high and in a capture alone.
    for (const [tier, count, peel] of [['final', 3, 3], ['high', 3, 3], ['medium', 2, 0], ['low', 0, 0]] as const) {
      const { asks, drawer, draw } = stand();
      expect(drawer.passes).toEqual(['front']);
      draw(frameOf('windy', 'desktop', tier));
      expect(asks.length).toBe(count + peel);
      for (const ask of asks) {
        expect(ask.vert).toBe(SHEET_VERT); expect(ask.frag).toBe(SHEET_FRAG);
        expect(ask.depthTest).toBe(true); expect(ask.depthWrite).toBe(false);
        expect(ask.streak).toEqual([W.across, W.strand, W.travel, W.skyShare]);
        expect(ask.near).toBeGreaterThan(0);
        expect(ask.bright).toBeGreaterThan(0); expect(ask.bright).toBeLessThanOrEqual(W.cover);
      }
      expect(asks.map((ask) => ask.seed)).toEqual([...W.seeds.slice(3 - count), ...W.seeds.slice(3 - peel).map((seed) => seed + W.peel.seed)]);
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
    asks.slice(3).forEach((ask) => { expect(Math.hypot(ask.matrix[4]!, ask.matrix[5]!, ask.matrix[6]!)).toBeCloseTo(W.peel.long * w, 6); expect(Math.hypot(ask.matrix[0]!, ask.matrix[1]!, ask.matrix[2]!)).toBeCloseTo(W.peel.wide * w, 6); });
    const none = stand();
    none.draw(frameOf('clear'));
    expect(none.asks).toEqual([]);
  });
});
