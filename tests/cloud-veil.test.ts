// The fog's veil before the glass (kit/spec/MOTION.md 3.12; picture Fog: the bank passes THROUGH the cloud). A first
// form (order 278, Dec 12, 2026): the sheet's very text (./cloud-wisp.test.ts) on two soft cards laid along the wind
// before the lower third of every sculpture of a frame that holds a fog bank. No march, no new text, no lamp.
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
import { createVeilSheetDrawer, SHEET, SHEET_FRAG, VEIL } from '../src/world/vapour/sheet';
import { VAPOUR } from '../src/world/vapour/settings';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const V = VEIL, NAME = 'fog-veil';

/** Now in a kind as the stage hands it on a size, at the loop's start, at a level. */
const frameOf = (kind: string, size: 'desktop' | 'ipad' | 'iphone' = 'desktop', tier: WorldFormat['tier'] = 'final'): WorldFrame => {
  const at = config.sizes[size];
  const format: WorldFormat = { layout: size, width: at.width, height: at.height, pixelRatio: 1, tier, capture: tier === 'final', diagnostic: null };
  return stageFrame({ address: parseAddress(`/now?size=${size}&kind=${kind}`, config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
/** What one ask of the renderer held. */
interface Ask { seed: number; near: number; bright: number; tone: number; frag: string }
/** A renderer that only writes down what it is asked to draw, the frame's light published on it as the sky hands it (three numbers). */
const stand = (horizon: number[]) => {
  const asks: Ask[] = [];
  const renderer = { autoClear: true, render: (scene: Scene) => {
    const m = (scene.children[0] as Mesh).material as ShaderMaterial, u = m.uniforms;
    asks.push({ seed: u.uSeed!.value as number, near: u.uNear!.value as number, bright: u.uBright!.value as number, tone: u.uTone!.value as number, frag: m.fragmentShader });
  } } as unknown as WebGLRenderer & { autoClear: boolean };
  publishGlass(renderer, { uSunCol: { value: new Vector3(2.372, 1.035, 0.245) }, uHorizonLight: { value: horizon }, uLoop: { value: 0.25 }, uVapourNoise: { value: null }, uNight: { value: 1 } });
  const drawer = createVeilSheetDrawer({ renderer, config, seed: config.seed });
  const draw = (of: WorldFrame) => drawer.draw({ name: 'front', frame: of, objects: [], camera: {} as Camera } as unknown as PartPass);
  return { asks, draw };
};

describe("the fog's veil before the glass", () => {
  it('is registered by its own name, once, and has no object of its own: its word is yes where a fog bank stands and no elsewhere', () => {
    const said: { name: string; factory: PartFactory; without?: (frame: WorldFrame) => boolean }[] = [];
    registerVapourParts((name, factory, without) => { said.push({ name, factory, ...(without ? { without } : {}) }); });
    const own = said.filter((one) => one.name === NAME);
    expect(own.length).toBe(1);
    expect(own[0]!.factory).toBe(createVeilSheetDrawer);
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf('fog', size);
      expect(own[0]!.without!(frame)).toBe(true);
      expect(frame.objects.filter((object) => object.part === NAME)).toEqual([]);
    }
    expect(own[0]!.without!(frameOf('clear'))).toBe(false);
    expect(own[0]!.without!(frameOf('blizzard'))).toBe(false);
  });

  it("leaves with the camera's tilt by the bank's very share (the lead's ruling D1637, Dec 14, LAB): whole on a level view, less in a line as the camera tilts down, no light left at the Map's own tilt", () => {
    const gone = VAPOUR.bodies[V.of]!.gone!;
    expect(gone).toBe(60);
    const base = frameOf('fog'), level = stand([0.5, 0.5, 0.5]); level.draw(base);
    expect(level.asks.length).toBeGreaterThan(0);
    const tilted = (deg: number): WorldFrame => ({ ...base, camera: { ...base.camera, pitchDeg: deg } });
    const zero = stand([0.5, 0.5, 0.5]); zero.draw(tilted(0));
    expect(zero.asks).toEqual(level.asks);
    for (const deg of [15, 30, 45]) {
      const part = stand([0.5, 0.5, 0.5]); part.draw(tilted(deg));
      expect(part.asks.length).toBe(level.asks.length);
      part.asks.forEach((ask, i) => { expect(ask.bright).toBeCloseTo(level.asks[i]!.bright * (1 - deg / gone), 12); expect(ask.tone).toBe(level.asks[i]!.tone); });
    }
    for (const deg of [gone, gone + 10]) { const none = stand([0.5, 0.5, 0.5]); none.draw(tilted(deg)); for (const ask of none.asks) expect(ask.bright).toBe(0); }
  });

  it("is the sheet's very text on its cards before the sculpture: two in a capture and at high, one at medium and at low, none where no bank stands", () => {
    expect(V.passes).toEqual(['front']);
    expect(V.levelFrom).toEqual({ final: 0, high: 0, medium: 1, low: 1 }); // Restated Dec 12, 2026 (order 278, item 2: the low level drew no vapour; old: low 2, no card at low)
    for (const [tier, count] of [['final', 4], ['high', 4], ['medium', 1], ['low', 1]] as const) { // Restated Dec 12, 2026 (order 278; old: 2, 2, 1, 0): the two near wisps are drawn after the veil's two at high and in a capture (VEIL.wisps; ./cloud-fog-wisps.test.ts)
      const { asks, draw } = stand([0.4, 0.4, 0.4]);
      draw(frameOf('fog', 'desktop', tier));
      expect(asks.length).toBe(count);
      for (const ask of asks) { expect(ask.frag).toBe(SHEET_FRAG); expect(ask.near).toBeGreaterThan(0); }
    }
    const { asks, draw } = stand([0.4, 0.4, 0.4]);
    draw(frameOf('clear'));
    expect(asks).toEqual([]);
    // The loop closes: whole lengths a loop, whole tiles times lengths.
    expect(Number.isInteger(V.travel)).toBe(true);
    expect(Number.isInteger(V.card[1] * V.travel)).toBe(true);
  });

  it("has no light of its own: a card gives back its grey share of the light the frame's horizon hands on, and the text holds its cover at 1", () => {
    const day = stand([0.8, 0.6, 0.4]), late = stand([0.08, 0.06, 0.04]);
    day.draw(frameOf('fog')); late.draw(frameOf('fog'));
    V.cards.forEach(([, , , , seed, share, grey], n) => {
      expect(day.asks[n]!.seed).toBe(seed);
      expect(day.asks[n]!.bright).toBeCloseTo(V.cover * share, 9);
      // The text's light is the sheet's level times the tone times the night's share: together, the horizon's own light times the grey.
      expect(day.asks[n]!.tone * SHEET.level).toBeCloseTo(grey * 0.8, 9);
      expect(late.asks[n]!.tone * SHEET.level).toBeCloseTo(grey * 0.08, 9);
      expect(grey).toBeLessThan(1);
    });
    expect(SHEET_FRAG).toContain('min(a * uBright, 1.0) * smoothstep(');
  });
});
