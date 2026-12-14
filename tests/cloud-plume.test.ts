// The blizzard's plume (kit/spec/MOTION.md 3.10: "a plume tearing off the lee side", "the plume tears off the lee side in
// rags", "veils, eddy and plume are streams", "Reduced motion: half the count at half the speed"; picture Blizzard). The
// lead's ruling of Dec 8, 2026, 5:20 PM MT: the sheet's drawer WITH the streaks' uniform, three draws, no mirror pass, the
// pillars' wisp at its own numbers. It is the sheet's very text (./cloud-wisp.test.ts) on three cards laid along the wind
// in the box the stage hands, lit by the frame's own light: no march, no new text, no lamp, no tint.
import { readFileSync } from 'node:fs';
import { Vector3, Vector4, type Camera, type Mesh, type Scene, type ShaderMaterial, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { publishGlass } from '../src/world/glass/dress';
import type { PartFactory, PartPass } from '../src/world/index';
import { registerVapourParts } from '../src/world/vapour/parts';
import { createPlumeSheetDrawer, PLUME, plumeShortOfType, SHEET, SHEET_FRAG, SHEET_VERT } from '../src/world/vapour/sheet';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const P = PLUME, NAME = 'blizzard-plume', RAD = Math.PI / 180;
const text = readFileSync('src/world/vapour/sheet.ts', 'utf8');

/** Now in a kind as the stage hands it on a size, at the loop's start. */
const frameOf = (kind: string, size: 'desktop' | 'ipad' | 'iphone' = 'desktop'): WorldFrame => {
  const at = config.sizes[size];
  const format: WorldFormat = { layout: size, width: at.width, height: at.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress(`/now?size=${size}&kind=${kind}`, config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
const plumesOf = (frame: WorldFrame): WorldObject[] => frame.objects.filter((object) => object.part === NAME);
/** What one ask of the renderer held. */
interface Ask { matrix: number[]; seed: number; near: number; bright: number; tone: number; card: number[]; streak: number[]; depthTest: boolean; depthWrite: boolean; vert: string; frag: string; camera: Camera; autoClear: boolean }
/** A renderer that only writes down what it is asked to draw, the frame's light published on it as the pipeline does. */
const stand = (light = true) => {
  const asks: Ask[] = [];
  let held: ShaderMaterial['uniforms'] | null = null;
  const renderer = { autoClear: true, render: (scene: Scene, camera: Camera) => {
    const mesh = scene.children[0] as Mesh, m = mesh.material as ShaderMaterial, u = m.uniforms;
    asks.push({ matrix: [...mesh.matrix.elements], seed: u.uSeed!.value as number, near: u.uNear!.value as number, bright: u.uBright!.value as number, tone: u.uTone!.value as number, card: (u.uCard!.value as Vector4).toArray(), streak: (u.uStreak!.value as Vector4).toArray(), depthTest: m.depthTest, depthWrite: m.depthWrite, vert: m.vertexShader, frag: m.fragmentShader, camera, autoClear: renderer.autoClear });
    held = u;
  } } as unknown as WebGLRenderer & { autoClear: boolean };
  const frame = { uSunCol: { value: new Vector3(2.372, 1.035, 0.245) }, uHorizonLight: { value: new Vector3(0.157, 0.161, 0.296) }, uLoop: { value: 0.25 }, uVapourNoise: { value: null } };
  if (light) publishGlass(renderer, frame);
  const plume = createPlumeSheetDrawer({ renderer, config, seed: config.seed });
  const camera = {} as Camera;
  const draw = (of: WorldFrame, objects = plumesOf(of)) => plume.draw({ name: 'front', frame: of, objects, camera } as unknown as PartPass);
  return { asks, renderer, frame, plume, draw, camera, uniforms: () => held! };
};
const blizzard = frameOf('blizzard');
const sized = (object: WorldObject) => ({ w: object.box[0] * object.at.scale[0], h: object.box[1] * object.at.scale[1] });

describe("the blizzard's plume", () => {
  it('is registered by its own name, once, with no word of its own: it draws the objects the stage hands, and the stage hands one in a blizzard alone', () => {
    const said: { name: string; factory: PartFactory; without?: (frame: WorldFrame) => boolean }[] = [];
    registerVapourParts((name, factory, without) => { said.push({ name, factory, ...(without ? { without } : {}) }); });
    const own = said.filter((one) => one.name === NAME);
    expect(own.length).toBe(1);
    expect(own[0]!.factory).toBe(createPlumeSheetDrawer);
    expect(own[0]!.without).toBeUndefined();
    for (const size of ['desktop', 'ipad', 'iphone'] as const) expect(plumesOf(frameOf('blizzard', size)).length).toBe(1);
    expect(plumesOf(frameOf('snow'))).toEqual([]);
    // With no object of its part it asks nothing.
    const { asks, draw } = stand();
    draw(frameOf('snow'));
    expect(asks).toEqual([]);
  });

  // Restated Dec 12, 2026, 12:19 PM MT (order 278, the sixth form; old: three draws, `P.cards.length` 3): five cards as one torn fan.
  it('is five draws after the glass, WITH the depth test and writing no depth, and none in the sea\'s mirror', () => {
    expect(P.passes).toEqual(['front']);
    expect(P.cards.length).toBe(5);
    const { asks, plume, draw, camera } = stand();
    expect(plume.passes).toEqual(['front']);
    draw(blizzard);
    expect(asks.length).toBe(5);
    for (const ask of asks) {
      expect(ask.depthTest).toBe(true); expect(ask.depthWrite).toBe(false); expect(ask.camera).toBe(camera);
      // It stands where it stands: no point is tested nearer than its own place, so the sculpture's glass hides its foot.
      expect(ask.near).toBe(0);
    }
  });

  it('draws fewer cards at a lower level, those at the glass kept: five in a capture and at high, two at medium and at low (the low level\'s old none: the frame\'s draws have a line by level, config tiers.budgets; the lead\'s ruling of 6:11 PM MT, Dec 8, 2026)', () => {
    expect(P.levelFrom).toEqual({ final: 0, high: 0, medium: 3, low: 3 }); // Restated Dec 12, 2026, 12:44 PM MT (order 278: medium back to two cards, the draws' line; old: medium 2, three cards). Before that, restated Dec 12, 2026, 12:19 PM MT (order 278, the sixth form; old: medium 1, low 1, of three cards: two at medium and at low; low draws two still). Before that, restated Dec 12, 2026 (order 278, item 2: the low level drew no vapour; old: low 3, no card at low)
    const seeds = P.cards.map((one) => one[5]);
    for (const [tier, cards] of [['final', 5], ['high', 5], ['medium', 2], ['low', 2]] as const) {
      const { asks, draw } = stand();
      draw({ ...blizzard, format: { ...blizzard.format, tier, capture: tier === 'final' } });
      // The last of the row stand: the nearest the wind's line, the last with the whole of the cover and of the light (third form, Dec 11, 2026).
      expect(asks.map((ask) => ask.seed)).toEqual(seeds.slice(P.cards.length - cards));
      if (cards > 0) expect(asks.at(-1)!.bright).toBeCloseTo(P.cover * P.cards.at(-1)![6], 9);
    }
    // The row is in the order the cut reads: each card has a larger share of the cover than the one before it.
    expect(P.cards.map((one) => one[6])).toEqual([...P.cards.map((one) => one[6])].sort((a, b) => a - b));
  });

  it('is the sheet\'s very text: the two texts of the pillars\' wisp, with the streaks\' four in place of four numbers of the wisp\'s', () => {
    const { asks, draw } = stand();
    draw(blizzard);
    for (const ask of asks) { expect(ask.vert).toBe(SHEET_VERT); expect(ask.frag).toBe(SHEET_FRAG); expect(ask.streak).toEqual([P.across, P.strand, P.travel, P.skyShare]); expect(ask.card).toEqual([...P.card]); }
    // Restated Dec 12, 2026 (order 278, the lead's D781: the bands' cards are one draw). Old: 'uniform vec4 uCard, uStreak;'. New: the card's four stands with the three a card of many carries for itself.
    expect(SHEET_FRAG).toContain('uniform vec4 uStreak;'); expect(SHEET_FRAG).toContain('uniform float uSeed, uBright, uTone; uniform vec4 uCard;');
    expect(SHEET_FRAG.match(/uStreak/g)?.length).toBe(6); // Restated Dec 13, 2026 (order 278; old: 5): the sixth is the hurricane's wound bands' own run, in the many-card text alone (./cloud-bands.test.ts)
    expect(SHEET_FRAG).toContain('topOne(mix(topOne(uSunCol), topOne(uHorizonLight), uStreak.w))');
    expect(SHEET_FRAG).toContain('- uLoop * uStreak.z - uAhead,'); // Restated Dec 12, 2026 (order 278; old: '- uLoop * uStreak.z,'): the read runs ahead by uAhead in a gust of Windy's, 0 on the plume (./cloud-gust.test.ts)
    expect(SHEET_FRAG).toContain(' * uTone * uNight * topOne('); // Restated Dec 11, 2026 (WORLD, the night fault): was ' * uTone * topOne('; the level falls by the glass's night share
    expect(P.cards.map((one) => one[7])).toEqual([...P.cards.map((one) => one[7])].sort((x, y) => x - y)); expect(P.cards.at(-1)![7]).toBe(1);
    expect(SHEET_FRAG).toContain('p.x * uCard.x * uStreak.x + uSeed * 1.7');
    expect(SHEET_FRAG).toContain('/ (uStreak.y * (1.0 + ');
    // One text, one material: the file makes one ShaderMaterial and writes no second fragment text.
    expect(text.match(/new ShaderMaterial\(/g)?.length).toBe(1);
    expect(text.match(/\/\* glsl \*\//g)?.length).toBe(2);
    // The streaks are more to a card than the wisp's strands, and the light is the sky's more than the sun's: both lights are the frame's, the share alone is the row's.
    expect(P.across).toBeGreaterThan(SHEET.across); expect(P.strand).toBeGreaterThan(0);
    expect(P.skyShare).toBeGreaterThan(SHEET.skyShare); expect(P.skyShare).toBeLessThanOrEqual(1);
  });

  it('builds each card from the box as handed: its foot, its length along the box\'s width, its width of the box\'s height, turned from the wind\'s line', () => {
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf('blizzard', size), object = plumesOf(frame)[0]!, { w, h } = sized(object), { asks, draw } = stand();
      expect(object.at.rotation).toEqual([0, 0, 0]);
      draw(frame);
      // Restated Dec 12, 2026, 1:14 AM MT (order 278; old: the one row P.cards at every size, cut short by the ring on iPad and iPhone, where no plume was seen): where the frame holds the hours' ring the row is the ring's own (P.inRing.cards), short and turned down the wind under the lee lobe.
      const row = size === 'desktop' ? P.cards : P.inRing.cards;
      expect(asks.length).toBe(row.length);
      row.forEach(([x, y, turn, long, wide, seed, share, tone], i) => {
        const e = asks[i]!.matrix, c = Math.cos(turn * RAD), s = Math.sin(turn * RAD);
        // The card's own width (its first column) and length (its second), in metres.
        expect(Math.hypot(e[0]!, e[1]!, e[2]!)).toBeCloseTo(wide * h, 9);
        // Its whole length on Desktop; where the hours' ring stands (iPad, iPhone) it ends short of the hours, with `least` of it or more left (second form, Dec 11, 2026).
        const part = Math.hypot(e[4]!, e[5]!, e[6]!) / (long * w);
        if (size === 'desktop') expect(part).toBeCloseTo(1, 9); else { expect(part).toBeLessThanOrEqual(1 + 1e-9); expect(part).toBeGreaterThanOrEqual(P.ring.least); } // Restated (the same hour; old: under 1 in the ring): the ring's own cards may stand whole inside it
        // Its length runs downwind (the box's own width, toward screen right), turned up by its turn.
        expect(e[4]! / (part * long * w)).toBeCloseTo(c, 9); expect(e[5]! / (part * long * w)).toBeCloseTo(s, 9);
        // Its foot (the card's v = 0) and its far end (v = 1), from the box's middle.
        const foot = [e[12]! - e[4]! / 2 - object.at.position[0], e[13]! - e[5]! / 2 - object.at.position[1]], end = [e[12]! + e[4]! / 2 - object.at.position[0], e[13]! + e[5]! / 2 - object.at.position[1]];
        expect(foot[0]).toBeCloseTo(x * w / 2, 9); expect(foot[1]).toBeCloseTo(y * h / 2, 9);
        expect(e[14]).toBeCloseTo(object.at.position[2], 9);
        // THE TYPE (the lead's term b). Restated Dec 12, 2026, 12:19 PM MT (order 278, the sixth form; old: every card ends at 0.9 of the box's width or before, at every size): the open row runs half as long again where the frame holds no type (this frame: the stage's, no block), and ends short of the type where it holds some (the test below); the ring's row ends at 0.9 or before still. Its foot stands inside the sculpture by the share over which the text's foot comes in.
        if (size === 'desktop') { expect(frame.shade?.blocks ?? []).toEqual([]); expect(end[0]! / w + 0.5).toBeGreaterThan(0.9); expect(end[0]! / w + 0.5).toBeLessThanOrEqual(2); } else expect(end[0]! / w + 0.5).toBeLessThanOrEqual(0.9 + 1e-9);
        // Restated (the same hour; old: 0.7 at every size): the open row's feet stand 0.7 inside; the ring's stand at the lobe's lower edge, each inside the sculpture still.
        if (size === 'desktop') expect(-(foot[0]! / w + 0.5)).toBeCloseTo(0.7, 9); else expect(-(foot[0]! / w + 0.5)).toBeGreaterThan(0);
        if (size === 'desktop') expect(-(foot[0]! / w + 0.5)).toBeGreaterThanOrEqual(SHEET.fade * long - 1e-9);
        expect(asks[i]!.seed).toBe(seed); expect(asks[i]!.bright).toBeCloseTo(P.cover * share, 12);
        // The ring's cards read half a tile and travel four lengths: the text's other numbers are the row's.
        expect(asks[i]!.card).toEqual(size === 'desktop' ? [...P.card] : [P.card[0], P.inRing.tiles, P.card[2], P.card[3]]); expect(asks[i]!.streak[2]).toBe(size === 'desktop' ? P.travel : P.inRing.travel);
        // Its tone, the share of the sheet's level its light stands at: the underside in shade, the top card whole; every card falls from the wind's line (third form).
        expect(asks[i]!.tone).toBe(tone); expect(tone).toBeGreaterThan(0); expect(tone).toBeLessThanOrEqual(1); if (size === 'desktop') { expect(turn).toBeLessThan(10); expect(turn).toBeGreaterThan(-45); } else { expect(turn).toBeLessThanOrEqual(-30); expect(turn).toBeGreaterThanOrEqual(-60); } // In the ring (restated Dec 12, 2026, 1:14 AM MT): 30 to 60 degrees down the wind. On Desktop: restated Restated Dec 11, 2026 (order 278; old: every turn under 0, the third form's fan DOWN the wind's line): the fourth form's top card lies 4 degrees over the wind's line, the fan within 45 under it and 10 over
      });
      expect(new Set(asks.map((ask) => ask.seed)).size).toBe(row.length);
      // Restated Dec 12, 2026, 12:19 PM MT (order 278, the sixth form; old: at every size each card shorter and narrower than the one before it, 'the longer a card the fainter and the wider'): the ring's row holds that; the open row's five are near one length (2.3 to 2.5), none wider than the one before it, each with more of the cover.
      row.forEach(([, , , long, wide, , share], i) => { if (i > 0) { const [, , , l0, w0, , s0] = row[i - 1]!; if (size === 'desktop') { expect(Math.abs(long - l0)).toBeLessThanOrEqual(0.2); expect(wide).toBeLessThanOrEqual(w0); expect(share).toBeGreaterThan(s0); } else { expect(long).toBeLessThan(l0); expect(wide).toBeLessThan(w0); expect(share).toBeGreaterThanOrEqual(s0); } } });
    }
    // Another box, another plume: a box twice as wide and half as high, by its box or by its scale.
    const object = plumesOf(blizzard)[0]!, { w, h } = sized(object);
    for (const change of [(o: WorldObject): WorldObject => ({ ...o, box: [o.box[0] * 2, o.box[1] / 2, o.box[2]] }), (o: WorldObject): WorldObject => ({ ...o, at: { ...o.at, scale: [o.at.scale[0] * 2, o.at.scale[1] / 2, o.at.scale[2]] } })]) {
      const other = stand();
      other.draw(blizzard, [change(object)]);
      P.cards.forEach(([, , , long, wide], i) => { const e = other.asks[i]!.matrix; expect(Math.hypot(e[0]!, e[1]!, e[2]!)).toBeCloseTo(wide * h / 2, 9); expect(Math.hypot(e[4]!, e[5]!, e[6]!)).toBeCloseTo(long * w * 2, 9); });
    }
  });

  // Restated Dec 11, 2026 (order 278). Old: under the word streak[2] was P.travel / 2 against the frame's full loop.
  // New: the travel stays whole; the half speed is the loop's share handed (the vapour's own, ../src/world/vapour/sheet.ts, lit).
  it('closes the loop by construction and travels at half the speed under the reduced-motion word (MOTION 3.10)', () => {
    // Whole lengths, whole tiles and whole turns a loop (the text's law: ./cloud-wisp.test.ts).
    // Restated Dec 12, 2026, 12:48 AM MT (order 278; old: the turns whole and 1 or more): the turns are whole, none or more (the fifth form's none; the sixth form's two): the loop closes by that too. The travel and the tiles stay whole and 1 or more.
    for (const n of [P.travel, P.card[1]]) { expect(Number.isInteger(n)).toBe(true); expect(n).toBeGreaterThanOrEqual(1); }
    expect(Number.isInteger(P.card[2])).toBe(true); expect(P.card[2]).toBeGreaterThanOrEqual(0);
    // The ring's row: its travel whole, and its tiles times its travel whole (the pattern is a tile's period along the card), so its loop closes too.
    expect(Number.isInteger(P.inRing.travel)).toBe(true); expect(P.inRing.travel).toBeGreaterThanOrEqual(1); expect(Number.isInteger(P.inRing.tiles * P.inRing.travel)).toBe(true); expect(P.inRing.tiles * P.inRing.travel).toBeGreaterThanOrEqual(1);
    const full = stand(), less = stand();
    full.draw(blizzard); less.draw({ ...blizzard, reducedMotion: true });
    expect(less.asks.length).toBe(P.cards.length); // Restated Dec 12, 2026, 12:19 PM MT (order 278, the sixth form; old: 3)
    full.asks.forEach((ask, i) => {
      expect(ask.streak[2]).toBe(P.travel); expect(less.asks[i]!.streak[2]).toBe(P.travel);
      // The same cards, the same streaks, the same light: nothing else reads the word.
      expect([less.asks[i]!.streak[0], less.asks[i]!.streak[1], less.asks[i]!.streak[3]]).toEqual([ask.streak[0], ask.streak[1], ask.streak[3]]); expect(less.asks[i]!.card).toEqual(ask.card); expect(less.asks[i]!.matrix).toEqual(ask.matrix); expect(less.asks[i]!.bright).toBe(ask.bright); expect(less.asks[i]!.seed).toBe(ask.seed);
    });
    // The word comes back off: the next frame travels whole again.
    less.draw(blizzard);
    expect(less.asks[P.cards.length]!.streak[2]).toBe(P.travel);
  });

  it('comes with its object over the whole of its way: no plume where nothing of it has come, a share of it in a fade', () => {
    const object = plumesOf(blizzard)[0]!;
    const arrived = (vapour: number, glass: number, opacity: number): WorldObject[] => [{ ...object, arrival: { way: 'form', share: (vapour + glass) / 2, vapour, glass, opacity, weatherBorn: false } } as WorldObject];
    const none = stand(), vapourHalf = stand(), vapourAll = stand(), glassHalf = stand(), whole = stand(), fade = stand(), plain = stand();
    plain.draw(blizzard); none.draw(blizzard, arrived(0, 0, 1)); vapourHalf.draw(blizzard, arrived(0.5, 0, 1)); vapourAll.draw(blizzard, arrived(1, 0, 1)); glassHalf.draw(blizzard, arrived(1, 0.5, 1)); whole.draw(blizzard, arrived(1, 1, 1)); fade.draw(blizzard, arrived(1, 1, 0.25));
    plain.asks.forEach((ask, i) => {
      expect(none.asks[i]!.bright).toBe(0);
      // By the share to the row's power (third form, Dec 11, 2026: the sheet's light is many times the sky's, so by the share alone the plume read whole at a quarter of its ramp).
      // The share is the whole way's (the same day, the lead's order of 6:41 PM MT): the mean of the object's vapour and glass, which the mover runs one after the other.
      expect(P.ramp).toBe(3);
      expect(vapourHalf.asks[i]!.bright).toBeCloseTo(ask.bright * 0.25 ** P.ramp, 12);
      expect(vapourAll.asks[i]!.bright).toBeCloseTo(ask.bright * 0.5 ** P.ramp, 12);
      expect(glassHalf.asks[i]!.bright).toBeCloseTo(ask.bright * 0.75 ** P.ramp, 12);
      expect(whole.asks[i]!.bright).toBeCloseTo(ask.bright, 12);
      expect(fade.asks[i]!.bright).toBeCloseTo(ask.bright * 0.25 ** P.ramp, 12);
      // No frame of the way's 60 (a change of kind on a live page: half a beat of vapour, half a beat of glass, a beat a second) lifts the cover by more than a twentieth of its whole.
      for (let n = 1; n <= 60; n++) expect((n / 60) ** P.ramp - ((n - 1) / 60) ** P.ramp).toBeLessThanOrEqual(0.05);
    });
  });

  it('reads the frame\'s own light, loop and noise, the very uniforms, and writes none of them; the sky reads through it', () => {
    const { draw, frame, uniforms } = stand();
    const before = JSON.stringify(frame);
    draw(blizzard);
    const u = uniforms();
    expect(u.uSunCol).toBe(frame.uSunCol); expect(u.uHorizonLight).toBe(frame.uHorizonLight); expect(u.uLoop).toBe(frame.uLoop); expect(u.uVapourNoise).toBe(frame.uVapourNoise);
    expect(JSON.stringify(frame)).toBe(before);
    expect(P.cover).toBeLessThan(0.5);
    // With no frame being drawn (no light published) nothing is asked.
    const dark = stand(false);
    dark.draw(blizzard);
    expect(dark.asks).toEqual([]);
  });

  it('makes its program and its card\'s buffers behind the preloader: one ask with the card at no size, once', () => {
    const { asks, plume, renderer, draw, camera } = stand();
    expect(plume.warmBuffers!(renderer, 'desktop', undefined, 'fill')).toBe(false);
    expect(asks).toEqual([]);
    expect(plume.warmBuffers!(renderer, 'desktop', undefined, 'empty')).toBe(false);
    expect(asks.length).toBe(1);
    expect([asks[0]!.matrix[0], asks[0]!.matrix[5], asks[0]!.matrix[10]]).toEqual([0, 0, 0]);
    expect(asks[0]!.camera).not.toBe(camera); expect(asks[0]!.frag).toBe(SHEET_FRAG);
    expect(plume.warmBuffers!(renderer, 'desktop', undefined, 'empty')).toBe(false);
    expect(asks.length).toBe(1);
    draw(blizzard);
    expect(asks.length).toBe(1 + P.cards.length); // Restated Dec 12, 2026, 12:19 PM MT (order 278, the sixth form; old: 4)
  });

  // THE SIXTH FORM (Dec 12, 2026, 12:19 PM MT, order 278): the fan and the type.
  it('ends short of type that stands on the open scene, by the share that type stands at, and whole where there is none', () => {
    const object = plumesOf(blizzard)[0]!, { w, h } = sized(object), eye = blizzard.camera, pxM = eye.focalPx / (eye.position[2] - object.at.position[2]);
    const withType = (blocks: { rect: { x: number; y: number; width: number; height: number }; limit: number; share?: number }[]): WorldFrame => ({ ...blizzard, shade: { blocks, keep: [], fallPx: 100, depth: 0.3 } });
    // The top card's foot and far end on the screen (CSS px).
    const top = P.cards.at(-1)!, [x, y, turn, long] = top, c = Math.cos(turn * RAD), s = Math.sin(turn * RAD);
    const sx = eye.axisX + (object.at.position[0] + x * w / 2 - eye.position[0]) * pxM, sy = eye.horizonY! - (object.at.position[1] + y * h / 2 - eye.position[1]) * pxM, longPx = long * w * pxM;
    // No type, or type the card does not reach (behind its foot, past its end, far over it): whole.
    expect(plumeShortOfType(blizzard, object, top)).toBe(1);
    expect(plumeShortOfType(withType([{ rect: { x: sx - 200, y: sy - 20, width: 100, height: 40 }, limit: 0.18 }]), object, top)).toBe(1);
    expect(plumeShortOfType(withType([{ rect: { x: sx + longPx * c + 50, y: sy - 400, width: 100, height: 800 }, limit: 0.18 }]), object, top)).toBe(1);
    expect(plumeShortOfType(withType([{ rect: { x: sx + 0.5 * longPx * c, y: sy - 900, width: 100, height: 40 }, limit: 0.18 }]), object, top)).toBe(1);
    // A block across its line at half its run: it ends `clear` px short of the block's near side.
    const half = { rect: { x: sx + 0.5 * longPx * c + P.type.clear, y: sy - s * 0.5 * longPx - 20, width: 100, height: 40 }, limit: 0.18 };
    expect(plumeShortOfType(withType([half]), object, top)).toBeCloseTo(0.5, 9);
    // The nearest of two blocks cuts; a block standing at a share cuts by that share of the way, so the length never steps as type arrives.
    expect(plumeShortOfType(withType([half, { rect: { ...half.rect, x: half.rect.x - 0.25 * longPx * c }, limit: 0.18 }]), object, top)).toBeCloseTo(0.25, 9);
    expect(plumeShortOfType(withType([{ ...half, share: 0 }]), object, top)).toBe(1);
    expect(plumeShortOfType(withType([{ ...half, share: 0.5 }]), object, top)).toBeCloseTo(0.75, 9);
    // The drawer draws the cut card: its length is the share left, and a card with less than the ring's `least` left is not drawn.
    const cut = stand(); cut.draw(withType([half]));
    const e = cut.asks.at(-1)!.matrix; expect(Math.hypot(e[4]!, e[5]!, e[6]!) / (long * w)).toBeCloseTo(0.5, 9);
    const gone = stand(); gone.draw(withType([{ rect: { x: sx + 0.1 * longPx, y: sy - 400, width: 600, height: 800 }, limit: 0.18 }]));
    expect(gone.asks.length).toBeLessThan(P.cards.length);
    // Where the screen holds no horizon (the Map) the card is whole.
    expect(plumeShortOfType({ ...withType([half]), camera: { ...eye, horizonY: null } } as unknown as WorldFrame, object, top)).toBe(1);
  });
});
