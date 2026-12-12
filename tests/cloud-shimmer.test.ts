// Hot's heat shimmer (kit/spec/MOTION.md 3.17, the leading move: "Rings of bent light leave the orb's edge, widen to 1.6
// times the orb's radius over 4 beats, rise a little and fade; two are alive at once"; "the shimmer bends the background
// (a ring drawn over an unbent background fails)"). A first form (order 278, Dec 12, 2026): on main it was drawn nowhere.
import { readFileSync } from 'node:fs';
import { Vector2, type Camera, type Mesh, type Scene, type ShaderMaterial, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { ORB } from '../src/scenes/hot/settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { KIND_SUNS } from '../src/world/family/settings';
import { publishGlass } from '../src/world/glass/dress';
import type { PartFactory, PartPass } from '../src/world/index';
import { registerVapourParts } from '../src/world/vapour/parts';
import { SHIMMER, SHIMMER_FRAG, SHIMMER_VERT, bendOf, createShimmerDrawer, ringAge, ringAt } from '../src/world/vapour/shimmer';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const H = SHIMMER, NAME = 'hot-shimmer';

/** Now in a kind as the stage hands it on a size, at the loop's start, at a level, with or without the reduced-motion word. */
const frameOf = (kind: string, size: 'desktop' | 'ipad' | 'iphone' = 'desktop', tier: WorldFormat['tier'] = 'final', reducedMotion = false): WorldFrame => {
  const at = config.sizes[size];
  const format: WorldFormat = { layout: size, width: at.width, height: at.height, pixelRatio: 1, tier, capture: tier === 'final', diagnostic: null };
  return { ...stageFrame({ address: parseAddress(`/now?size=${size}&kind=${kind}`, config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config }), reducedMotion };
};
/** What one ask of the renderer held. */
interface Ask { bend: number; slots: number; show: number; side: number; z: number; behind: unknown; material: ShaderMaterial }
/** A renderer that only writes down what it is asked to draw; the frame's loop, noise and size published on it as the pipeline hands them. */
const stand = (width = 1920) => {
  const asks: Ask[] = [];
  const renderer = { autoClear: true, render: (scene: Scene) => {
    const mesh = scene.children[0] as Mesh, m = mesh.material as ShaderMaterial, u = m.uniforms, e = mesh.matrix.elements;
    asks.push({ bend: u.uBend!.value as number, slots: u.uSlots!.value as number, show: u.uShow!.value as number, side: e[0]!, z: e[14]!, behind: u.uBehind!.value, material: m });
  } } as unknown as WebGLRenderer & { autoClear: boolean };
  publishGlass(renderer, { uLoop: { value: 0.25 }, uVLoop: { value: 0.25 }, uVapourNoise: { value: null }, uRT: { value: new Vector2(width, (width * 9) / 16) } });
  const drawer = createShimmerDrawer({ renderer, config, seed: config.seed });
  const behind = { picture: 'behind' };
  const draw = (of: WorldFrame, shared: unknown = { behind }) => drawer.draw({ name: 'front', shared, frame: of, objects: [], camera: {} as Camera } as unknown as PartPass);
  return { asks, draw, behind };
};

describe("Hot's heat shimmer", () => {
  it('is registered by its own name, once, and has no object of its own: its word is yes where an orb of Hot stands and no elsewhere', () => {
    const said: { name: string; factory: PartFactory; without?: (frame: WorldFrame) => boolean }[] = [];
    registerVapourParts((name, factory, without) => { said.push({ name, factory, ...(without ? { without } : {}) }); });
    const own = said.filter((one) => one.name === NAME);
    expect(own.length).toBe(1);
    expect(own[0]!.factory).toBe(createShimmerDrawer);
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf('hot', size);
      expect(own[0]!.without!(frame)).toBe(true);
      expect(frame.objects.filter((object) => object.part === NAME)).toEqual([]);
      expect(frame.objects.filter((object) => object.part === H.of).length).toBe(1);
    }
    expect(own[0]!.without!(frameOf('clear'))).toBe(false);
    expect(own[0]!.without!(frameOf('cold'))).toBe(false);
  });

  it("stands round the orb: the glass ball's radius, on a card behind the sculpture's plane, after the glass with the depth test, writing no depth, adding only", () => {
    // The ball's share of the sculpture's width (the family's) over the orb's box's share of it (the scene's).
    expect(H.orbShare).toBeCloseTo(KIND_SUNS.hot.shape.ballShare / ORB.w, 9);
    expect(H.reach).toBe(1.6);
    expect(H.passes).toEqual(['front']);
    const { asks, draw, behind } = stand();
    const frame = frameOf('hot');
    draw(frame);
    expect(asks.length).toBe(1);
    const orb = frame.objects.find((object) => object.part === H.of)!, w = orb.box[0] * orb.at.scale[0];
    expect(asks[0]!.side).toBeCloseTo(2 * H.reach * H.room * H.orbShare * w, 9);
    expect(asks[0]!.z).toBeCloseTo(orb.at.position[2] - H.behind * w, 9);
    expect(asks[0]!.behind).toBe(behind);
    expect(asks[0]!.show).toBe(1);
    const m = asks[0]!.material;
    expect(m.depthTest).toBe(true);
    expect(m.depthWrite).toBe(false);
    expect(m.fragmentShader).toBe(SHIMMER_FRAG);
    expect(m.vertexShader).toBe(SHIMMER_VERT);
    // The card holds a ring at its end, risen, with its band.
    expect(H.reach * H.room).toBeGreaterThan(H.reach + H.rise + 2 * H.wide[1]);
    // Nothing where no orb stands, and nothing while the pipeline hands no picture behind.
    const none = stand();
    none.draw(frameOf('clear')); none.draw(frame, { behind: null });
    expect(none.asks).toEqual([]);
  });

  it('two rings are alive at once, each slot born twice a loop, and the loop closes', () => {
    expect(H.lives).toBe(2);
    expect(Number.isInteger(H.rises)).toBe(true);
    for (const loop of [0, 0.1, 0.33, 0.5, 0.77]) {
      expect(ringAge(loop, 0)).toBeCloseTo(ringAge(loop + 1, 0), 9);
      expect(ringAge(loop + 0.5, 1)).toBeCloseTo(ringAge(loop, 1), 9);
      // The two slots stand half a life apart.
      const apart = Math.abs(ringAge(loop, 0) - ringAge(loop, 1));
      expect(apart).toBeCloseTo(0.5, 9);
    }
    // A ring leaves at the orb's edge with no light, widens to 1.6 radii, rises a little, and ends with no light: nothing is cut in one frame.
    expect(ringAt(0)).toEqual({ radius: 1, rise: 0, wide: H.wide[0], strength: 0 });
    expect(ringAt(1).radius).toBeCloseTo(1.6, 9);
    expect(ringAt(1).rise).toBeCloseTo(H.rise, 9);
    expect(ringAt(1).strength).toBe(0);
    expect(ringAt(0.3).strength).toBeGreaterThan(0.9);
    let last = 0;
    for (let age = 0; age <= 1; age += 0.01) { expect(Math.abs(ringAt(age).strength - last)).toBeLessThan(0.15); last = ringAt(age).strength; }
  });

  it('bends the picture behind by no more than 2 px at 1920 px wide, and not at all under the reduced-motion word, where the rings stay as light alone', () => {
    expect(bendOf(1920, false)).toBe(2);
    expect(bendOf(960, false)).toBe(1);
    expect(bendOf(1920, true)).toBe(0);
    const { asks, draw } = stand(1920);
    draw(frameOf('hot'));
    draw(frameOf('hot', 'desktop', 'final', true));
    expect(asks.map((ask) => ask.bend)).toEqual([2, 0]);
    expect(asks.map((ask) => ask.slots)).toEqual([2, 2]);
    // The text reads the picture behind at the bent place and straight, and gives their difference: a ring over an unbent background fails the kit's check.
    expect(SHIMMER_FRAG).toContain('texture(uBehind, bent)');
    expect(SHIMMER_FRAG).toContain('texture(uBehind, at)');
    expect(SHIMMER_FRAG).toContain('slope / (max(1.0, length(slope)) * uRT)');
    // Under the word the noise does not rise either: the lines keep their shape and only widen.
    expect(SHIMMER_FRAG).toContain('step(1e-6, uBend)');
  });

  it('keeps two rings in a capture and at high, one at medium, none at low', () => {
    expect(H.slots).toEqual({ final: 2, high: 2, medium: 1, low: 0 });
    for (const [tier, slots] of [['final', 2], ['high', 2], ['medium', 1]] as const) {
      const { asks, draw } = stand();
      draw(frameOf('hot', 'desktop', tier));
      expect(asks.map((ask) => ask.slots)).toEqual([slots]);
    }
    const { asks, draw } = stand();
    draw(frameOf('hot', 'desktop', 'low'));
    expect(asks).toEqual([]);
  });

  it('has no lamp and no tint of its own, reads no clock, and its text is its own with no backtick in it', () => {
    for (const word of ['uSunCol', 'uHorizonLight', 'uMoon', 'uLamp']) expect(SHIMMER_FRAG).not.toContain(word);
    // Its light is the picture behind's own, a share more of it along the line.
    expect(SHIMMER_FRAG).toContain(`seen * (1.0 + ${H.light} * line)`);
    const source = readFileSync('src/world/vapour/shimmer.ts', 'utf8');
    for (const word of ['Date.now', 'performance.now', 'Math.random']) expect(source).not.toContain(word);
    expect(SHIMMER_FRAG).not.toContain('`');
    expect(SHIMMER_VERT).not.toContain('`');
  });
});
