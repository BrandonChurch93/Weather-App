// The fog's middle layers (kit/spec/MOTION.md 3.12, Leading: "the fog travels across the frame in at least 4 depth
// layers, each at its own speed, the near ones as thin wisps in front of the glass, the bank behind"; "far bank 2% of
// the frame's width per beat, middle layers 5%"; "Loop: every layer is a stream"; "Scales: medium keeps two layers
// sliding past"; its checks: "fog that only thins in place is the named fault", "fog passes in front of and behind the
// glass; it is not one flat overlay"). A first form (order 278, Dec 12, 2026): on main two depths stood, the bank
// behind and the veil before the glass. The sheet's very text (./cloud-wisp.test.ts) on two rows of cards behind the
// glass: no march, no new text, no lamp.
import { readFileSync } from 'node:fs';
import { Vector3, type Camera, type Mesh, type Scene, type ShaderMaterial, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { publishGlass } from '../src/world/glass/dress';
import type { PartFactory, PartPass } from '../src/world/index';
import { registerVapourParts } from '../src/world/vapour/parts';
import { VAPOUR } from '../src/world/vapour/settings';
import { createLayersSheetDrawer, layerCards, LAYERS, SHEET, SHEET_FRAG, VEIL } from '../src/world/vapour/sheet';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const L = LAYERS, NAME = 'fog-layers', text = readFileSync('src/world/vapour/sheet.ts', 'utf8');
const drawerText = text.slice(text.indexOf('export const createLayersSheetDrawer'), text.indexOf("/** The fog's veil's drawer:"));

/** Now in a kind as the stage hands it on a size, at the loop's start, at a level. */
const frameOf = (kind: string, size: 'desktop' | 'ipad' | 'iphone' = 'desktop', tier: WorldFormat['tier'] = 'final'): WorldFrame => {
  const at = config.sizes[size];
  const format: WorldFormat = { layout: size, width: at.width, height: at.height, pixelRatio: 1, tier, capture: tier === 'final', diagnostic: null };
  return stageFrame({ address: parseAddress(`/now?size=${size}&kind=${kind}`, config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
/** What one ask of the renderer held: the card's words, where its middle stands, which way its length runs, its length and its height. */
interface Ask { seed: number; near: number; bright: number; tone: number; travel: number; frag: string; x: number; y: number; z: number; along: [number, number]; long: number; tall: number }
/** A renderer that only writes down what it is asked to draw, the frame's light and loop published on it. */
const stand = () => {
  const asks: Ask[] = [];
  const renderer = { autoClear: true, render: (scene: Scene) => {
    const mesh = scene.children[0] as Mesh, m = mesh.material as ShaderMaterial, u = m.uniforms, e = mesh.matrix.elements;
    const long = Math.hypot(e[4]!, e[5]!, e[6]!);
    asks.push({ seed: u.uSeed!.value as number, near: u.uNear!.value as number, bright: u.uBright!.value as number, tone: u.uTone!.value as number, travel: (u.uStreak!.value as { z: number }).z, frag: m.fragmentShader, x: e[12]!, y: e[13]!, z: e[14]!, along: [e[4]! / long, e[5]! / long], long, tall: Math.hypot(e[0]!, e[1]!, e[2]!) });
  } } as unknown as WebGLRenderer & { autoClear: boolean };
  publishGlass(renderer, { uSunCol: { value: new Vector3(2.372, 1.035, 0.245) }, uHorizonLight: { value: [0.4, 0.4, 0.4] }, uLoop: { value: 0.3 }, uVLoop: { value: 0.3 }, uVapourNoise: { value: null }, uNight: { value: 1 } });
  const drawer = createLayersSheetDrawer({ renderer, config, seed: config.seed });
  const draw = (of: WorldFrame, name = 'behind') => { if ((drawer.passes as readonly string[]).includes(name)) drawer.draw({ name, frame: of, objects: [], camera: {} as Camera } as unknown as PartPass); };
  return { asks, draw };
};
const total = L.rows.reduce((sum, row) => sum + row[4], 0);

describe("the fog's middle layers", () => {
  it('is registered by its own name, once, and has no object of its own: its word is yes where a fog bank stands and no elsewhere', () => {
    const said: { name: string; factory: PartFactory; without?: (frame: WorldFrame) => boolean }[] = [];
    registerVapourParts((name, factory, without) => { said.push({ name, factory, ...(without ? { without } : {}) }); });
    const own = said.filter((one) => one.name === NAME);
    expect(own.length).toBe(1);
    expect(own[0]!.factory).toBe(createLayersSheetDrawer);
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf('fog', size);
      expect(own[0]!.without!(frame)).toBe(true);
      expect(frame.objects.filter((object) => object.part === NAME)).toEqual([]);
    }
    expect(own[0]!.without!(frameOf('clear'))).toBe(false);
    expect(own[0]!.without!(frameOf('haze'))).toBe(false);
  });

  it("is the sheet's very text on two rows of cards behind the glass: both rows in a capture and at high, the near row at medium, none at low, none where no bank stands", () => {
    expect(L.passes).toEqual(['behind']);
    expect(L.rows.length).toBe(2);
    expect(L.levelFrom).toEqual({ final: 0, high: 0, medium: 1, low: 2 });
    for (const [tier, count] of [['final', total], ['high', total], ['medium', L.rows[1][4]], ['low', 0]] as const) {
      const { asks, draw } = stand();
      draw(frameOf('fog', 'desktop', tier));
      expect(asks.length).toBe(count);
      for (const ask of asks) { expect(ask.frag).toBe(SHEET_FRAG); expect(ask.near).toBe(0); }
    }
    const none = stand();
    none.draw(frameOf('haze'));
    expect(none.asks).toEqual([]);
    const front = stand();
    front.draw(frameOf('fog'), 'front');
    expect(front.asks).toEqual([]);
  });

  it('makes four depths and more with the bank and the veil: each row at a depth of its own between the bank and the glass, the far row first, over the sea and across the whole frame on every size', () => {
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf('fog', size), bank = frame.objects.find((one) => one.part === L.of)!, glass = frame.objects.find((one) => one.part === VEIL.on)!;
      const h = bank.box[1] * bank.at.scale[1], floor = bank.at.position[1] - h / 2, eye = frame.camera;
      const { asks, draw } = stand();
      draw(frame);
      let at = 0, last = -Infinity;
      L.rows.forEach(([deep, up, tall, , cards, seed, share, grey], n) => {
        const z = bank.at.position[2] + deep * bank.box[2] * bank.at.scale[2], frameM = frame.format.width / eye.focalPx * (eye.position[2] - z), row = asks.slice(at, at + cards), plain = layerCards(n, frameM);
        at += cards;
        // behind the glass's back wall, before the bank's middle, nearer than the row before it
        expect(z).toBeLessThan(glass.at.position[2] - glass.box[2] * glass.at.scale[2] / 2);
        expect(z).toBeGreaterThan(bank.at.position[2]);
        expect(z).toBeGreaterThan(last); last = z;
        row.forEach((ask, i) => {
          expect(ask.z).toBeCloseTo(z, 9);
          expect(ask.x).toBeCloseTo(eye.position[0] + plain[i]![0], 9);
          expect(ask.y).toBeCloseTo(floor + up * h, 9);
          expect(ask.long).toBeCloseTo(plain[i]![1], 9);
          expect(ask.tall).toBeCloseTo(tall * h, 9);
          // its length lies level, its streaks' travel from screen left to screen right (3.0)
          expect(ask.along[0]).toBeCloseTo(1, 9); expect(ask.along[1]).toBeCloseTo(0, 9);
          expect(ask.seed).toBeCloseTo(seed + 0.13 * i, 9);
          expect(ask.bright).toBeCloseTo(L.cover * share, 9);
          // its light is the horizon's own (0.4 here) times its grey: no lamp
          expect(ask.tone * SHEET.level).toBeCloseTo(grey * 0.4, 9);
          expect(grey).toBeLessThanOrEqual(1);
        });
        // its foot on the sea or under it (the text fades it at the sea), its top over the eye's height, so the horizon passes behind it
        expect(floor + (up - tall / 2) * h).toBeLessThanOrEqual(1e-9);
        expect(floor + (up + tall / 2) * h).toBeGreaterThan(eye.position[1]);
        // the cards stand a card's unfaded length apart, and their whole parts (ends' fades left out) reach past both edges of the frame
        const whole = (1 - 2 * SHEET.fade) * plain[0]![1];
        expect(plain[1]![0] - plain[0]![0]).toBeCloseTo((1 - SHEET.fade) * plain[0]![1], 9);
        expect(plain[0]![0] - whole / 2).toBeLessThan(-frameM / 2);
        expect(plain[cards - 1]![0] + whole / 2).toBeGreaterThan(frameM / 2);
      });
      expect(at).toBe(asks.length);
    }
  });

  it("always travels: each row at its own share of the frame's width a beat (the near one MOTION's 5%, the far one between the bank's 2% and that), whole lengths a loop so the loop closes", () => {
    expect(L.beats).toBe(VAPOUR.loopSeconds / config.motion.liveBeatSeconds);
    expect(Number.isInteger(L.travel)).toBe(true);
    expect(L.travel).toBeGreaterThan(0);
    expect(L.rows[1][3]).toBe(0.05);
    expect(L.rows[0][3]).toBeGreaterThan(0.02);
    expect(L.rows[0][3]).toBeLessThan(L.rows[1][3]);
    for (const frameM of [1.2, 2.3, 4.1]) {
      L.rows.forEach(([, , , speed], n) => {
        const [, long] = layerCards(n, frameM)[0]!;
        // what the streaks go in a loop (the text: one unfaded length times the travel) over the beats, of the frame's width
        expect(L.travel * (1 - SHEET.fade) * long / L.beats / frameM).toBeCloseTo(speed, 9);
      });
    }
    const { asks, draw } = stand();
    draw(frameOf('fog'));
    for (const ask of asks) expect(ask.travel).toBe(L.travel);
    // the loop it reads is the vapour's own (half the rate under reduced motion, closing over two loops)
    expect(drawerText.trimEnd().endsWith('}, true);')).toBe(true);
  });

  it("leaves with the tilt by the bank's very share (the lead's ruling D1544, Dec 13): whole on a level view, less in a line as the camera tilts down, no card at the Map's own tilt; Now as it was", () => {
    const gone = VAPOUR.bodies[L.of]!.gone!;
    expect(gone).toBe((config.camera.map as { pitchDeg: number }).pitchDeg);
    const level = stand(), base = frameOf('fog');
    level.draw(base);
    expect(level.asks.length).toBe(total);
    const tilted = (deg: number): WorldFrame => ({ ...base, camera: { ...base.camera, pitchDeg: deg } });
    // Now's camera stands level: a frame that says 0 is the frame that says nothing.
    const zero = stand(); zero.draw(tilted(0));
    expect(zero.asks).toEqual(level.asks);
    for (const deg of [15, 30, 45]) {
      const part = stand(); part.draw(tilted(deg));
      expect(part.asks.length).toBe(total);
      part.asks.forEach((ask, i) => { expect(ask.bright).toBeCloseTo(level.asks[i]!.bright * (1 - deg / gone), 12); expect(ask.tone).toBe(level.asks[i]!.tone); });
    }
    for (const deg of [gone, gone + 10]) { const none = stand(); none.draw(tilted(deg)); expect(none.asks).toEqual([]); }
    // The share is the bank's own (one function, one row's number): no second number of the layers'.
    expect(drawerText).toContain('goneOf(VAPOUR.bodies[L.of]?.gone');
    expect((L as Record<string, unknown>).gone).toBeUndefined();
  });
  it('carries no clock, no chance and no lamp of its own, and the same frame gives the same asks', () => {
    expect(L.skyShare).toBe(1);
    expect(drawerText).not.toMatch(/Date\.|performance\.|Math\.random|uSunGain|sunGain/);
    const frame = frameOf('fog'), a = stand(), b = stand();
    a.draw(frame); b.draw(frame);
    expect(a.asks).toEqual(b.asks);
  });
});
