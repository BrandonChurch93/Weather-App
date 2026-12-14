// The hurricane's cloud bands (kit/spec/MOTION.md 3.20; picture Hurricane: white bands of cloud wound along the two glass
// arms). A first form (the lead's order of Dec 11, 2026, 3:05 PM MT: the hurricane has no cloud in it at all): the
// sheet's very text (./cloud-wisp.test.ts) on cards laid chord by chord along each arm of every spiral the frame holds.
// No march, no new text, no lamp, no tint.
import { readFileSync } from 'node:fs';
import { Camera, InstancedMesh, Vector3, Vector4, type Scene, type ShaderMaterial, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { publishGlass } from '../src/world/glass/dress';
import { HURRICANE } from '../src/world/glass/hurricane';
import type { PartFactory, PartPass } from '../src/world/index';
import { registerVapourParts } from '../src/world/vapour/parts';
import { armAt, BANDS, BANDS_MOST, createBandsSheetDrawer, ragAt, SHEET_FRAG, SHEET_VERT } from '../src/world/vapour/sheet';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const B = BANDS, NAME = 'hurricane-bands';

/** Now in a kind as the stage hands it on a size, at the loop's start, at a level. */
const frameOf = (kind: string, size: 'desktop' | 'ipad' | 'iphone' = 'desktop', tier: WorldFormat['tier'] = 'final'): WorldFrame => {
  const at = config.sizes[size];
  const format: WorldFormat = { layout: size, width: at.width, height: at.height, pixelRatio: 1, tier, capture: tier === 'final', diagnostic: null };
  return stageFrame({ address: parseAddress(`/now?size=${size}&kind=${kind}`, config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
/** What one ask of the renderer held. */
interface Ask { matrix: number[]; seed: number; arms: number; near: number; bright: number; streak: number[]; depthTest: boolean; depthWrite: boolean; vert: string; frag: string; loop: unknown }
/** A renderer that only writes down what it is asked to draw, the frame's light published on it as the pipeline does. */
// Restated Dec 12, 2026 (order 278, the lead's D781: all the bands' cards in ONE instanced draw; fault row 163). Old:
// one ask of the renderer a card, read from the mesh's own matrix and the material's uSeed and uBright. New: one ask a
// spiral, every card of it an instance: its model in instanceMatrix, its seed and cover in aOne (x, y), read here card
// by card in the order drawn; `draws` counts the asks. A card's numbers are held as 32 bit floats now, so the lines
// below that pinned 9 and 12 places pin what a float holds. The eye is a real camera: the drawer reads its matrix.
const stand = (more: Record<string, { value: unknown }> = {}) => {
  const asks: Ask[] = [], count = { draws: 0 };
  const renderer = { autoClear: true, render: (scene: Scene) => {
    const mesh = scene.children[0] as InstancedMesh, m = mesh.material as ShaderMaterial, u = m.uniforms, one = mesh.geometry.getAttribute('aOne');
    expect(mesh).toBeInstanceOf(InstancedMesh); expect(m.defines).toEqual({ SHEET_MANY: '' });
    count.draws += 1;
    for (let i = 0; i < mesh.count; i += 1) asks.push({ matrix: [...mesh.instanceMatrix.array.slice(16 * i, 16 * i + 16)], seed: one.getX(i), arms: one.getW(i), near: u.uNear!.value as number, bright: one.getY(i), streak: (u.uStreak!.value as Vector4).toArray(), depthTest: m.depthTest, depthWrite: m.depthWrite, vert: m.vertexShader, frag: m.fragmentShader, loop: u.uLoop });
  } } as unknown as WebGLRenderer & { autoClear: boolean };
  publishGlass(renderer, { uSunCol: { value: new Vector3(2.372, 1.035, 0.245) }, uHorizonLight: { value: new Vector3(0.157, 0.161, 0.296) }, uLoop: { value: 0.25 }, uVapourNoise: { value: null }, ...more });
  const drawer = createBandsSheetDrawer({ renderer, config, seed: config.seed });
  const draw = (of: WorldFrame) => drawer.draw({ name: 'front', frame: of, objects: of.objects.filter((object) => object.part === NAME), camera: new Camera() } as unknown as PartPass);
  return { asks, drawer, draw, count };
};

describe("the hurricane's cloud bands", () => {
  it('is registered by its own name, once, and has no object of its own: its word is yes where a spiral stands and no elsewhere', () => {
    const said: { name: string; factory: PartFactory; without?: (frame: WorldFrame) => boolean }[] = [];
    registerVapourParts((name, factory, without) => { said.push({ name, factory, ...(without ? { without } : {}) }); });
    const own = said.filter((one) => one.name === NAME);
    expect(own.length).toBe(1);
    expect(own[0]!.factory).toBe(createBandsSheetDrawer);
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf('hurricane', size);
      expect(own[0]!.without!(frame)).toBe(true);
      expect(frame.objects.filter((object) => object.part === NAME)).toEqual([]);
      expect(frame.objects.filter((object) => object.part === B.of).length).toBe(1);
    }
    expect(own[0]!.without!(frameOf('clear'))).toBe(false);
    expect(own[0]!.without!(frameOf('windy'))).toBe(false);
  });

  it('is the sheet\'s very text on cards along both arms, after the glass, WITH the depth test and writing no depth: five an arm at high and in a capture, three at medium and at low, none where no spiral stands', () => {
    expect(B.passes).toEqual(['front']);
    // Restated Dec 13, 2026 (the lead's D1339, item 3: the wound body). Old: { final: 5, high: 5, medium: 3, low: 3 } on
    // the arm's whole run 0.06 to 0.95. New: the arms' cards stand on the outer half alone, the wound body round the eye.
    expect(B.per).toEqual({ final: 3, high: 3, medium: 2, low: 2 }); expect(B.run).toEqual([0.5, 0.95]);
    // Restated Dec 13, 2026 (D1339). Old: the body between the arms, B.between.per { final: 4, high: 4, medium: 2,
    // low: 0 } chord cards an arm, drawn first. New: the wound body, B.wound.per layers of ONE card over the disc, drawn first.
    expect(B.wound.per).toEqual({ final: 2, high: 2, medium: 2, low: 1 }); expect(B.wound.layers.length).toBe(2);
    for (const [tier, per] of [['final', 3], ['high', 3], ['medium', 2], ['low', 2]] as const) {
      const { asks, drawer, draw, count } = stand();
      expect(drawer.passes).toEqual(['front']);
      draw(frameOf('hurricane', 'desktop', tier));
      expect(count.draws).toBe(1); expect(asks.length).toBeLessThanOrEqual(BANDS_MOST); // D781: every card of the spiral in one draw (old: a draw a card, 24 at high, 6 at low)
      // Restated Dec 12, 2026, 6:20 AM MT (order 278). Old: 2 * per + 2 * B.between.per[tier] cards a frame. New: the rags off the rims follow, B.rags.per cards an arm more.
      expect(asks.length).toBe(B.wound.per[tier] + 2 * per + 2 * B.rags.per[tier]); // restated Dec 13, 2026 (D1339): old 2 * per + 2 * B.between.per[tier] + 2 * B.rags.per[tier]
      for (const ask of asks) {
        expect(ask.vert).toBe(SHEET_VERT); expect(ask.frag).toBe(SHEET_FRAG);
        expect(ask.depthTest).toBe(true); expect(ask.depthWrite).toBe(false);
        expect(ask.streak).toEqual([B.across, B.strand, B.travel, B.skyShare]);
      }
      // No two cards of a frame share a seed.
      expect(new Set(asks.map((ask) => ask.seed.toFixed(9))).size).toBe(B.wound.per[tier] + 2 * per + 2 * B.rags.per[tier]);
    }
    const { asks, draw, count } = stand();
    draw(frameOf('clear')); draw(frameOf('windy'));
    expect(asks).toEqual([]); expect(count.draws).toBe(0); expect(BANDS_MOST).toBe(14); // restated Dec 13, 2026 (D1339): old 24 (two arms of 5, 4 and 3), new 2 layers and two arms of 3 and 3
  });

  it('reads the arms from the world\'s own numbers: a point of an arm\'s line stands where the glass\'s does, the lower arm the upper turned half a turn and made shallower', () => {
    const H = HURRICANE;
    for (const u of [0, 0.3, 0.7, 1]) {
      const [x, y, half] = armAt(u, 1), [lx, ly, lhalf] = armAt(u, -1), far = H.root + H.out * u ** H.power;
      expect(Math.hypot(x - H.eye[0], y - H.eye[1])).toBeCloseTo(far, 9);
      expect(lx - H.eye[0]).toBeCloseTo(-(x - H.eye[0]), 9); expect(ly - H.eye[1]).toBeCloseTo(-(y - H.eye[1]) * H.lowTall, 9);
      expect(lhalf).toBe(half); expect(half).toBeGreaterThanOrEqual(0); expect(half).toBeLessThanOrEqual(H.half);
    }
    // The root stands at the turn the arm starts at, the tip at the turn it ends at.
    expect(Math.atan2(armAt(0, 1)[1] - H.eye[1], armAt(0, 1)[0] - H.eye[0]) * 180 / Math.PI + 360).toBeCloseTo(H.from, 6);
    expect(Math.atan2(armAt(1, 1)[1] - H.eye[1], armAt(1, 1)[0] - H.eye[0]) * 180 / Math.PI).toBeCloseTo(H.to, 6);
  });

  it('lays each card on its chord of the arm, from the tip\'s side to the root\'s, as wide as the arm there times its share, a little before the glass, thinner toward the tip, at the spiral\'s own place on every layout', () => {
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf('hurricane', size), o = frame.objects.find((object) => object.part === B.of)!, w = o.box[0] * o.at.scale[0], { asks, draw } = stand();
      draw(frame);
      // Restated Dec 13, 2026 (D1339). Old: the first 2 * B.between.per cards were the body between the arms (the arms'
      // line turned about the eye), each dimmer by B.between.cover. New: the first B.wound.per are the wound body's
      // layers: one square card each, 2 * B.wound.radius of the spiral's width a side, its middle at the eye.
      const per = B.per.final, mid = B.wound.per.final, arms = asks.slice(mid, mid + 2 * per);
      expect(arms.length).toBe(2 * per);
      asks.slice(0, mid).forEach((ask, i) => {
        const e = ask.matrix;
        expect(ask.bright).toBeCloseTo(B.cover * B.wound.cover, 6); expect(ask.seed).toBeCloseTo(B.wound.layers[i]![2], 6); expect(ask.arms).toBe(B.wound.arms);
        expect(Math.hypot(e[0]!, e[1]!, e[2]!) / (2 * B.wound.radius * w)).toBeCloseTo(1, 5); expect(Math.hypot(e[4]!, e[5]!, e[6]!) / (2 * B.wound.radius * w)).toBeCloseTo(1, 5);
        expect(Math.hypot(e[12]! - o.at.position[0], e[13]! - o.at.position[1]) / w).toBeCloseTo(Math.hypot(HURRICANE.eye[0], HURRICANE.eye[1]), 2);
      });
      for (const ask of asks.slice(mid)) expect(ask.arms).toBe(0); // every other card is a plain card
      arms.forEach((ask, i) => {
        const way = i < per ? 1 : -1, n = i % per, e = ask.matrix;
        const u0 = B.run[0] + (B.run[1] - B.run[0]) * n / per, u1 = B.run[0] + (B.run[1] - B.run[0]) * (n + 1) / per, um = (u0 + u1) / 2;
        const [x0, y0] = armAt(u0, way), [x1, y1] = armAt(u1, way), chord = Math.hypot(x0 - x1, y0 - y1);
        // Its length (the model's second column) and width (its first), in metres.
        expect(Math.hypot(e[4]!, e[5]!, e[6]!) / (B.over * chord * w)).toBeCloseTo(1, 5);
        expect(Math.hypot(e[0]!, e[1]!, e[2]!) / (B.wide * 2 * armAt(um, way)[2] * w)).toBeCloseTo(1, 5);
        expect(ask.near).toBeCloseTo(B.before * w, 12);
        expect(ask.bright).toBeCloseTo(B.cover * (1 - B.thin * um), 6);
        expect(ask.seed).toBeCloseTo(B.seed[0] + B.seed[1] * n + (way < 0 ? B.seed[2] : 0), 5);
        // Its middle stands within the spiral's box, about the spiral's own place.
        expect(Math.abs(e[12]! - o.at.position[0])).toBeLessThan(0.6 * w); expect(Math.abs(e[13]! - o.at.position[1])).toBeLessThan(0.6 * w);
      });
      // Thinner toward the tip: the cards of an arm in their order.
      for (let i = 1; i < per; i += 1) expect(arms[i]!.bright).toBeLessThan(arms[i - 1]!.bright);
    }
  });

  // Restated Dec 11, 2026 (order 278). Old: 'halves the travel under the reduced-motion word', streak[2] B.travel / 2
  // against the frame's full loop: for a travel of 1 that was half a length a loop, and the read jumped half a length
  // in one frame at every loop's end. New: the travel stays whole and the loop's share read is the vapour's own.
  it("under the reduced-motion word keeps its whole travel and reads the vapour's own share of the loop (half rate, closing over two loops: 3.10, \"at half the speed\"), so its read never jumps at a loop's end", () => {
    const own = { value: 0.125 };
    const { asks, draw } = stand({ uVLoop: own });
    draw({ ...frameOf('hurricane'), reducedMotion: true });
    for (const ask of asks) { expect(ask.streak[2]).toBe(B.travel); expect(ask.loop).toBe(own); }
    expect(Number.isInteger(B.travel)).toBe(true); expect(B.travel).toBeGreaterThanOrEqual(1);
    expect(asks.length).toBe(B.wound.per.final + 2 * (B.per.final + B.rags.per.final)); // restated Dec 13, 2026 (D1339): old 2 * (B.per.final + B.between.per.final + B.rags.per.final), 24; new 14
    // A frame that carries no share of the vapour's own: the frame's loop stands.
    const bare = stand(); bare.draw(frameOf('hurricane'));
    expect((bare.asks[0]!.loop as { value: number }).value).toBe(0.25);
  });

  // THE WOUND BODY (the lead's D1339, item 3, Dec 13, 2026; picture Hurricane: bands of cloud wound in to the eye).
  it('winds a body of bands in to the eye: one card over the disc whose pattern the many-card text reads along a wound line, from the eye\'s ring to the card\'s rim, the loop closing', () => {
    const D = B.wound, H = HURRICANE;
    expect(D.arms).toBeGreaterThanOrEqual(2); expect(Number.isInteger(D.arms)).toBe(true); // whole bands a turn: the read closes round the eye
    expect(D.wind).toBeGreaterThan(0); // out clockwise, as the glass's arms wind (H.from over H.to)
    expect(H.from).toBeGreaterThan(H.to);
    expect(Number.isInteger(D.card[1] * B.travel)).toBe(true); expect(Number.isInteger(D.card[2] * B.travel)).toBe(true); // whole tiles and turns a loop
    // Nothing inside the ring's own line, and the card covers the arms' roots: past the arm's middle line where it starts.
    expect(D.eye * D.radius).toBeGreaterThanOrEqual(H.ring); expect(D.eye * D.radius).toBeLessThan(H.ring + 2 * H.tube);
    expect(D.radius).toBeGreaterThan(H.root); expect(D.radius).toBeLessThan(0.5);
    expect(D.span[0]).toBeLessThan(D.span[1]); expect(D.span[1]).toBeLessThanOrEqual(1);
    for (const [, tone] of D.layers) { expect(tone).toBeGreaterThan(0); expect(tone).toBeLessThanOrEqual(1); }
    expect(D.layers[0]![1]).toBeLessThan(D.layers[1]![1]); // the under layer is the greyer
    expect(D.layers[0]![0] - D.layers[1]![0]).toBeCloseTo(180 / D.arms, 9); // and turned half a band
    // The text: the wound read and the bands' shade stand in the many-card text alone, once each.
    const many = SHEET_FRAG.split('#ifdef SHEET_MANY').length - 1;
    expect(many).toBe(3);
    expect(SHEET_FRAG.split('if(vOne.w > 0.0){').length).toBe(2);
    expect(SHEET_FRAG.split('gl_FragColor.rgb *= 1.0 - ').length).toBe(2);
    expect(SHEET_FRAG).toContain('back = 2.0 * (uLoop * uStreak.z + uAhead) + '); // the loop and the gust run the wound body too, in toward the eye
    // At a level the last layers are drawn: at low the upper, white one alone.
    const { asks, draw } = stand(); draw(frameOf('hurricane', 'desktop', 'low'));
    expect(asks[0]!.arms).toBe(D.arms); expect(asks[0]!.seed).toBeCloseTo(D.layers[1]![2], 6); expect(asks.filter((ask) => ask.arms > 0).length).toBe(1);
  });

  // THE RAGS OFF THE RIMS (order 278, Dec 12, 2026; MOTION 3.20: "rags of cloud tear off the arms' outer edges and
  // trail behind"): a first form, on main no rag was drawn.
  it("tears rags off the arms' outer edges: the last cards of the frame, each with its foot on the rim away from the eye, run toward the arm's tip and outward, three an arm in a capture and at high, one at medium, none at low", () => {
    const R = B.rags, [ex, ey] = HURRICANE.eye;
    expect(R.per).toEqual({ final: 3, high: 3, medium: 1, low: 0 });
    expect(R.at.length).toBe(3);
    expect(Number.isInteger(R.card[1] * B.travel)).toBe(true); // whole tiles a loop: the rags' read closes
    for (const way of [1, -1] as const) R.at.forEach((at, n) => {
      const [px, py, half] = armAt(at, way), [tx, ty] = armAt(at + 0.01, way), [x, y, turn, long] = ragAt(n, way);
      const fx = x - 0.5 * long * Math.cos(turn), fy = y - 0.5 * long * Math.sin(turn);
      expect(long).toBe(R.long);
      expect(Math.hypot(fx - px, fy - py)).toBeCloseTo(R.foot * half, 9); // its foot: out from the arm's middle line by its share of the arm's half width
      expect(Math.hypot(fx - ex, fy - ey)).toBeGreaterThan(Math.hypot(px - ex, py - ey)); // on the side away from the eye
      expect(Math.cos(turn) * (tx - px) + Math.sin(turn) * (ty - py)).toBeGreaterThan(0); // it runs toward the tip: the bands flow the other way, in toward the eye
      expect(Math.hypot(x - ex, y - ey)).toBeGreaterThan(Math.hypot(fx - ex, fy - ey)); // and outward
      expect(Math.hypot(fx - ex, fy - ey)).toBeGreaterThan(HURRICANE.ring + HURRICANE.tube); // no rag in the eye
    });
    for (const [tier, per] of [['final', 3], ['high', 3], ['medium', 1], ['low', 0]] as const) {
      const frame = frameOf('hurricane', 'desktop', tier), o = frame.objects.find((object) => object.part === B.of)!, w = o.box[0] * o.at.scale[0], { asks, draw } = stand();
      draw(frame);
      const rags = per > 0 ? asks.slice(-2 * per) : [];
      expect(rags.length).toBe(2 * per);
      rags.forEach((ask, i) => {
        const way = i < per ? 1 : -1, n = i % per, e = ask.matrix;
        expect(ask.seed).toBeCloseTo(R.seed + 0.11 * n + (way < 0 ? B.seed[2] : 0), 5);
        expect(ask.bright).toBeCloseTo(B.cover * R.cover, 6);
        expect(Math.hypot(e[0]!, e[1]!, e[2]!) / (R.wide * w)).toBeCloseTo(1, 5);
        expect(Math.hypot(e[4]!, e[5]!, e[6]!) / (R.long * w)).toBeCloseTo(1, 5);
        expect(ask.frag).toBe(SHEET_FRAG); expect(ask.near).toBeCloseTo(B.before * w, 12);
      });
    }
  });
});
