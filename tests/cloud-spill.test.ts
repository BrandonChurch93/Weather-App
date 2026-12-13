// The drop's spill (kit/spec/MOTION.md 6.2, Supporting: "The mist in the space above the water curls, gathers, and
// spills out and away to the right and down, as drawn"; "Mist drifts at 0.05 m/s (start) and always travels; it never
// fades in place"; its checks: "The mist's centre of mass moves at least 2 px in any 2 beats (rules out fog that only
// thins in place)", "Rock, sway, mist and bubbles depend only on the loop position"). A first form (order 278, Dec 12,
// 2026): on main no mist was drawn outside the glass. The sheet's very text (./cloud-wisp.test.ts) on two cards off
// the drop's right flank: no march, no new text, no lamp. The mist inside the glass is the world's (drop.ts).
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
import { createSpillSheetDrawer, SHEET, SHEET_FRAG, SPILL, spillAt, spillDriftMs } from '../src/world/vapour/sheet';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const D = SPILL, NAME = 'drop-spill', text = readFileSync('src/world/vapour/sheet.ts', 'utf8');
const drawerText = text.slice(text.indexOf('export const createSpillSheetDrawer'), text.indexOf("/** The fog's veil's drawer:"));

/** A screen as the stage hands it on a size, at the loop's start, at a level. */
const frameOf = (route: string, size: 'desktop' | 'ipad' | 'iphone' = 'desktop', tier: WorldFormat['tier'] = 'final'): WorldFrame => {
  const at = config.sizes[size];
  const format: WorldFormat = { layout: size, width: at.width, height: at.height, pixelRatio: 1, tier, capture: tier === 'final', diagnostic: null };
  return stageFrame({ address: parseAddress(`/${route}?size=${size}`, config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
/** What one ask of the renderer held: the card's words, where its middle stands and which way its length runs. */
interface Ask { seed: number; near: number; bright: number; tone: number; travel: number; frag: string; x: number; y: number; z: number; along: [number, number]; long: number; wide: number }
/** A renderer that only writes down what it is asked to draw, the frame's light and loop published on it. */
const stand = () => {
  const asks: Ask[] = [];
  const renderer = { autoClear: true, render: (scene: Scene) => {
    const mesh = scene.children[0] as Mesh, m = mesh.material as ShaderMaterial, u = m.uniforms, e = mesh.matrix.elements;
    const long = Math.hypot(e[4]!, e[5]!, e[6]!);
    asks.push({ seed: u.uSeed!.value as number, near: u.uNear!.value as number, bright: u.uBright!.value as number, tone: u.uTone!.value as number, travel: (u.uStreak!.value as { z: number }).z, frag: m.fragmentShader, x: e[12]!, y: e[13]!, z: e[14]!, along: [e[4]! / long, e[5]! / long], long, wide: Math.hypot(e[0]!, e[1]!, e[2]!) });
  } } as unknown as WebGLRenderer & { autoClear: boolean };
  publishGlass(renderer, { uSunCol: { value: new Vector3(2.372, 1.035, 0.245) }, uHorizonLight: { value: [0.4, 0.4, 0.4] }, uLoop: { value: 0.3 }, uVLoop: { value: 0.3 }, uVapourNoise: { value: null }, uNight: { value: 1 } });
  const drawer = createSpillSheetDrawer({ renderer, config, seed: config.seed });
  const draw = (of: WorldFrame) => drawer.draw({ name: 'front', frame: of, objects: [], camera: {} as Camera } as unknown as PartPass);
  return { asks, draw };
};

describe("the drop's spill", () => {
  it('is registered by its own name, once, and has no object of its own: its word is yes where a drop stands and no elsewhere', () => {
    const said: { name: string; factory: PartFactory; without?: (frame: WorldFrame) => boolean }[] = [];
    registerVapourParts((name, factory, without) => { said.push({ name, factory, ...(without ? { without } : {}) }); });
    const own = said.filter((one) => one.name === NAME);
    expect(own.length).toBe(1);
    expect(own[0]!.factory).toBe(createSpillSheetDrawer);
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf('humidity', size);
      expect(own[0]!.without!(frame)).toBe(true);
      expect(frame.objects.filter((object) => object.part === NAME)).toEqual([]);
      expect(own[0]!.without!(frameOf('now', size))).toBe(false);
    }
    expect(own[0]!.without!(frameOf('wind'))).toBe(false);
  });

  it("is the sheet's very text on two cards: two in a capture and at high, one at medium and at low, none where no drop stands", () => {
    expect(D.passes).toEqual(['front']);
    expect(D.cards.length).toBe(2);
    expect(D.levelFrom).toEqual({ final: 0, high: 0, medium: 1, low: 1 }); // Restated Dec 12, 2026 (order 278, item 2: the low level drew no vapour; old: low 2, no card at low)
    for (const [tier, count] of [['final', 2], ['high', 2], ['medium', 1], ['low', 1]] as const) {
      const { asks, draw } = stand();
      draw(frameOf('humidity', 'desktop', tier));
      expect(asks.length).toBe(count);
      for (const ask of asks) { expect(ask.frag).toBe(SHEET_FRAG); expect(ask.near).toBeGreaterThan(0); }
    }
    const { asks, draw } = stand();
    draw(frameOf('now'));
    expect(asks).toEqual([]);
  });

  it("stands off the drop's right flank, low, each card running right and down, on every size", () => {
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf('humidity', size), drop = frame.objects.find((one) => one.part === D.of)!;
      const w = drop.box[0] * drop.at.scale[0], h = drop.box[1] * drop.at.scale[1];
      const { asks, draw } = stand();
      draw(frame);
      expect(asks.length).toBe(2);
      asks.forEach((ask) => {
        const n = D.cards.findIndex((one) => one[5] === ask.seed), [x0, y0, deg, long, wide, , share, grey] = D.cards[n]!, [x, y] = spillAt(n, w, h);
        expect(ask.x).toBeCloseTo(drop.at.position[0] + x, 9);
        expect(ask.y).toBeCloseTo(drop.at.position[1] + y, 9);
        expect(ask.z).toBeCloseTo(drop.at.position[2], 9);
        // the way its length (and so its streaks' travel) runs: to the right and down
        expect(ask.along[0]).toBeCloseTo(Math.cos(deg * Math.PI / 180), 9);
        expect(ask.along[1]).toBeCloseTo(Math.sin(deg * Math.PI / 180), 9);
        expect(ask.along[0]).toBeGreaterThan(0.3);
        expect(ask.along[1]).toBeLessThan(-0.3);
        expect(ask.long).toBeCloseTo(long * w, 9);
        expect(ask.wide).toBeCloseTo(wide * w, 9);
        // it begins inside the box's right half, under its middle, and ends outside the box on the right
        expect(x0).toBeGreaterThan(0); expect(x0).toBeLessThan(0.5); expect(y0).toBeLessThan(0);
        expect(x0 + long * ask.along[0]).toBeGreaterThan(0.5);
        expect(ask.near).toBeCloseTo(D.before * w, 9);
        expect(ask.bright).toBeCloseTo(D.cover * D.amount * share, 9);
        // its light is the horizon's own (0.4 here) times its grey, and the grey gives back no more than arrives: no lamp
        expect(ask.tone * SHEET.level).toBeCloseTo(grey * 0.4, 9);
        expect(grey).toBeLessThanOrEqual(1);
      });
    }
  });

  it('always travels: 0.05 m/s along each card, whole lengths a loop so the loop closes, 2 px and more in any 2 beats on every size, half of it under reduced motion', () => {
    expect(D.driftMs).toBe(0.05); // MOTION 6.2, a start
    expect(D.loopSeconds).toBe(VAPOUR.loopSeconds);
    expect(Number.isInteger(D.travel)).toBe(true);
    expect(D.travel).toBeGreaterThan(0);
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf('humidity', size), drop = frame.objects.find((one) => one.part === D.of)!, w = drop.box[0] * drop.at.scale[0];
      const pxPerM = frame.camera.focalPx / Math.hypot(...frame.camera.position.map((one, i) => one - drop.at.position[i]!));
      const { asks, draw } = stand();
      draw(frame);
      D.cards.forEach((_, n) => {
        expect(asks[n]!.travel).toBe(D.travel);
        expect(spillDriftMs(n, w)).toBeCloseTo(D.driftMs, 3);
        // 2 beats are 2 s live (M4); under reduced motion the vapour's own loop goes at half the rate
        expect(spillDriftMs(n, w) * 2 * pxPerM / 2).toBeGreaterThan(2);
      });
    }
    // the streaks' place along the card is the loop's alone, less the travel: the text's own line
    expect(SHEET_FRAG).toContain(`q = v / ${(1 - SHEET.fade).toFixed(1 - SHEET.fade === Math.round(1 - SHEET.fade) ? 1 : 2)} - uLoop * uStreak.z`);
    // and the loop it reads is the vapour's own (half the rate under reduced motion, closing over two loops)
    // Restated Dec 12, 2026 (order 278, row 487). Old: the text from this drawer to the veil's ended '}, true);', which was the spray's end,
    // the last drawer before the veil's. New: this drawer's own end, the first line after its start that opens with a brace.
    expect(drawerText.slice(0, drawerText.indexOf('\n}') + 10)).toContain('\n}, true);');
  });

  it("carries the amount 6.2 gives at 64 and 54 degrees, and no clock, no chance and no lamp of its own", () => {
    expect(D.amount).toBeCloseTo(1 - (64 - 54) / 30, 2);
    expect(D.skyShare).toBe(1);
    expect(drawerText).not.toMatch(/Date\.|performance\.|Math\.random|uSunGain|sunGain/);
    const frame = frameOf('humidity'), a = stand(), b = stand();
    a.draw(frame); b.draw(frame);
    expect(a.asks).toEqual(b.asks);
  });
});
