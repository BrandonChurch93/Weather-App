// The pillars' wisp (kit/spec/MOTION.md 7.4: "In each a white wisp climbs from foot to top; the pillar for TODAY leads,
// at full brightness, the others at 70% (start)"; "Each wisp climbs its pillar once per loop"; "Wisps and bubbles close
// every loop"; "Reduced motion (M10) | Wisps at half brightness, same speed."; approved 03). Its first making, by the
// lead's ruling of Dec 8, 2026, 7:10 AM MT: one card a pillar with a text of its own, on the eye's side of the pillar's
// near wall WITH the depth test, built from the pillar's own box as the stage hands it, lit by the frame's own light
// and noise (read, never written), no object of its own, one program made behind the preloader.
import { GUARD } from '../src/world/shared/glsl';
import { readFileSync } from 'node:fs';
import { Matrix4, PerspectiveCamera, Vector3, Vector4, type Camera, type Mesh, type Scene, type ShaderMaterial, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame, WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { publishGlass } from '../src/world/glass/dress';
import type { PartFactory, PartPass } from '../src/world/index';
import { registerVapourParts } from '../src/world/vapour/parts';
import { SHADE_GLSL } from '../src/world/shared/shade';
import { createWispSheetDrawer, SHEET, SHEET_FRAG, SHEET_VERT, wispPillars, wispOverSea } from '../src/world/vapour/sheet';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const S = SHEET, text = readFileSync('src/world/vapour/sheet.ts', 'utf8');
const drawer = text.slice(text.indexOf('export function createWispSheetDrawer'));

/** A screen's frame as the stage hands it on a size, at the loop's start. */
const frameOf = (route: string, size: 'desktop' | 'ipad' | 'iphone' = 'desktop'): WorldFrame => {
  const at = config.sizes[size];
  const format: WorldFormat = { layout: size, width: at.width, height: at.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address: parseAddress(`/${route}?size=${size}`, config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
/** What one ask of the renderer held: the card's place, its numbers, the material's switches. */
interface Ask { matrix: number[]; seed: number; near: number; bright: number; card: number[]; depthTest: boolean; depthWrite: boolean; camera: Camera; autoClear: boolean }
/** A renderer that only writes down what it is asked to draw, the frame's light published on it as the pipeline does. */
const stand = (light = true) => {
  const asks: Ask[] = [];
  const renderer = { autoClear: true, render: (scene: Scene, camera: Camera) => {
    const mesh = scene.children[0] as Mesh, m = mesh.material as ShaderMaterial, u = m.uniforms;
    asks.push({ matrix: [...mesh.matrix.elements], seed: u.uSeed!.value as number, near: u.uNear?.value as number, bright: u.uBright!.value as number, card: (u.uCard!.value as Vector4).toArray(), depthTest: m.depthTest, depthWrite: m.depthWrite, camera, autoClear: renderer.autoClear });
    held = u;
  } } as unknown as WebGLRenderer & { autoClear: boolean };
  let held: ShaderMaterial['uniforms'] | null = null;
  const frame = { uSunCol: { value: new Vector3(2.372, 1.035, 0.245) }, uHorizonLight: { value: new Vector3(0.157, 0.161, 0.296) }, uLoop: { value: 0.25 }, uVapourNoise: { value: null }, uOther: { value: 7 } };
  if (light) publishGlass(renderer, frame);
  const wisp = createWispSheetDrawer({ renderer, config, seed: config.seed });
  const camera = {} as Camera;
  const draw = (of: WorldFrame, name: PartPass['name'] = 'front') => wisp.draw({ name, frame: of, objects: [], camera } as unknown as PartPass);
  return { asks, renderer, frame, wisp, draw, camera, uniforms: () => held! };
};
const week = frameOf('week'), pillars = wispPillars(week);
const sized = (object: WorldObject) => ({ w: object.box[0] * object.at.scale[0], h: object.box[1] * object.at.scale[1], d: object.box[2] * object.at.scale[2] });
/** A frame whose pillars are changed one way. */
const withPillars = (frame: WorldFrame, change: (object: WorldObject) => WorldObject): WorldFrame => ({ ...frame, objects: frame.objects.map((object) => (object.part === S.of ? change(object) : object)) });

describe("the pillars' wisp", () => {
  it('has no object of its own: it is registered by its name with a word that is yes on every frame, so every page\'s door makes it, and it draws on the frame\'s pillars alone', () => {
    const said: { name: string; factory: PartFactory; without?: (frame: WorldFrame) => boolean }[] = [];
    registerVapourParts((name, factory, without) => { said.push({ name, factory, ...(without ? { without } : {}) }); });
    const own = said.filter((one) => one.name === 'pillar-wisp');
    expect(own.length).toBe(1);
    expect(own[0]!.factory).toBe(createWispSheetDrawer);
    expect(pillars.length).toBe(7);
    // The door (the lead's order of Dec 10, 2026, 2:36 AM MT): named in the warm list of a page with no pillar too, so a move to This Week links nothing of it.
    expect(own[0]!.without!(week)).toBe(true);
    expect(own[0]!.without!(frameOf('now'))).toBe(true);
    expect(own[0]!.without!(withPillars(week, (object) => ({ ...object, part: 'plates' })))).toBe(true);
    // What it draws on is the frame's pillars and nothing else: none on Now, none where the pillars go by another name.
    expect(wispPillars(frameOf('now'))).toEqual([]);
    expect(wispPillars(withPillars(week, (object) => ({ ...object, part: 'plates' })))).toEqual([]);
    // No object of the stage's names it, on this screen or another.
    for (const frame of [week, frameOf('now')]) expect(frame.objects.filter((object) => object.part === 'pillar-wisp')).toEqual([]);
    // Every other part of the vapour's is registered as before, with no such word.
    // Every other part of the vapour's is registered as before, with no such word, but the hurricane's bands, which stand in the frame's spirals (./cloud-bands.test.ts), and Hot's shimmer, which stands round the orb (./cloud-shimmer.test.ts), and the fog's veil, which stands before the sculpture where a bank is (./cloud-veil.test.ts).
    expect(said.filter((one) => one.name !== 'pillar-wisp' && one.name !== 'hurricane-bands' && one.name !== 'fog-veil' && one.name !== 'hot-shimmer' && one.name !== 'tornado-wisps' && one.name !== 'drop-spill' && one.name !== 'fog-layers' && one.name !== 'hurricane-spray').every((one) => one.without === undefined)).toBe(true);
    expect(said.filter((one) => one.name !== 'pillar-wisp').map((one) => one.name)).toEqual(['clear-night-mist', 'fog-bank', 'hot-haze', 'cold-sea-smoke', 'jar-puff', 'jar-thunder', 'blizzard-plume', 'windy-vapour', 'hurricane-bands', 'fog-veil', 'hot-shimmer', 'tornado-wisps', 'drop-spill', 'fog-layers', 'hurricane-spray']);
  });

  it('is drawn in the sea\'s mirror and after the glass, WITH the depth test and writing no depth, one ask a pillar', () => {
    expect(S.passes).toEqual(['mirror', 'front']);
    const { asks, wisp, draw, camera } = stand();
    expect(wisp.passes).toEqual(['mirror', 'front']);
    draw(week);
    expect(asks.length).toBe(7);
    for (const ask of asks) {
      expect(ask.depthTest).toBe(true);
      expect(ask.depthWrite).toBe(false);
      expect(ask.camera).toBe(camera);
    }
    // One material of the vapour's own and no other material of three (the lead's word on materials).
    expect(drawer.match(/new ShaderMaterial\(/g)?.length).toBe(1);
    expect(text).not.toMatch(/MeshBasicMaterial|MeshStandardMaterial|MeshPhysicalMaterial|PointsMaterial|SpriteMaterial|LineBasicMaterial/);
    expect(drawer).not.toMatch(/depthTest: false/);
  });

  it('stands on the eye\'s side of the pillar\'s near wall: each point is tested nearer the eye by more than the pillar\'s own half depth, at the same place on the screen', () => {
    // The text's own line: the point in the eye's frame is drawn toward the eye along its own ray by uNear metres.
    // Restated Dec 12, 2026 (order 278, the lead's D781: the bands' cards are one draw). Old: 'vec4 m = modelViewMatrix * vec4(position, 1.0);'. New: the same line by a name that is the renderer's modelViewMatrix on a card drawn alone and the card's own on many.
    expect(SHEET_VERT).toContain('vec4 m = SHEET_VIEW * vec4(position, 1.0);'); expect(SHEET_VERT).toContain('#define SHEET_VIEW modelViewMatrix');
    expect(SHEET_VERT).toContain('m.xyz *= 1.0 - uNear / length(m.xyz);');
    expect(SHEET_VERT).toContain('gl_Position = projectionMatrix * m;');
    expect(S.before).toBeGreaterThan(1);
    const { asks, draw } = stand();
    draw(week);
    pillars.forEach((object, i) => {
      expect(asks[i]!.near).toBeCloseTo(S.before * sized(object).d / 2, 9);
      expect(asks[i]!.near).toBeGreaterThan(sized(object).d / 2);
    });
    // From the body's own bounds as handed, never a fixed number: a pillar twice as deep, by its box or by its scale.
    for (const change of [(o: WorldObject): WorldObject => ({ ...o, box: [o.box[0], o.box[1], o.box[2] * 2] }), (o: WorldObject): WorldObject => ({ ...o, at: { ...o.at, scale: [o.at.scale[0], o.at.scale[1], o.at.scale[2] * 2] } })]) {
      const other = stand();
      other.draw(withPillars(week, change));
      pillars.forEach((object, i) => expect(other.asks[i]!.near).toBeCloseTo(S.before * sized(object).d, 9));
    }
    // The line's law, by the same sum on a camera of three: a point of the card's plane keeps its place on the screen
    // and lies nearer than the near wall's own point on the pillar's axis plane, from the front and at the greatest turn
    // the camera makes about the hero (MOTION 12.9: 15 degrees).
    const tall = pillars.reduce((a, b) => (sized(a).h > sized(b).h ? a : b)), { d } = sized(tall), [x, y, z] = tall.at.position;
    for (const turn of [0, 15, -15]) {
      const eye = new PerspectiveCamera(30, 16 / 9, 0.1, 100), r = (turn * Math.PI) / 180;
      eye.position.set(Math.sin(r) * 9, 1.2, Math.cos(r) * 9); eye.lookAt(0, 1, 0); eye.updateMatrixWorld(); eye.updateProjectionMatrix();
      const view = new Matrix4().copy(eye.matrixWorld).invert();
      const seen = (p: Vector3, near: number) => { const m = p.clone().applyMatrix4(view); m.multiplyScalar(1 - near / m.length()); return { ndc: m.clone().applyMatrix4(eye.projectionMatrix), far: m.length() }; };
      const at = new Vector3(x, y, z), plain = seen(at, 0), lifted = seen(at, S.before * d / 2);
      expect(lifted.ndc.x).toBeCloseTo(plain.ndc.x, 9);
      expect(lifted.ndc.y).toBeCloseTo(plain.ndc.y, 9);
      expect(lifted.ndc.z).toBeLessThan(plain.ndc.z);
      // The round pillar's wall nearest the eye on this ray stands half a depth from the axis.
      const wall = at.clone().add(eye.position.clone().sub(at).setY(0).normalize().multiplyScalar(d / 2));
      expect(lifted.far).toBeLessThan(seen(wall, 0).far);
    }
  });

  it('builds each card from the pillar\'s own box as handed: its width a share of the pillar\'s, its foot the pillar\'s, its top under the dome', () => {
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = frameOf('week', size), { asks, draw } = stand();
      draw(frame);
      wispPillars(frame).forEach((object, i) => {
        const { w, h } = sized(object), tallM = Math.max(h - S.underDomeW * w, S.leastTall * h), e = asks[i]!.matrix;
        expect(e[0]).toBeCloseTo(S.wide * w, 9); expect(e[5]).toBeCloseTo(tallM, 9); expect(e[10]).toBeCloseTo(1, 9);
        expect(e[12]).toBeCloseTo(object.at.position[0], 9); expect(e[14]).toBeCloseTo(object.at.position[2], 9);
        // The card's foot is the pillar's foot, its top the pillar's less the dome.
        expect(e[13]! - tallM / 2).toBeCloseTo(object.at.position[1] - h / 2, 9);
        expect(e[13]! + tallM / 2).toBeLessThanOrEqual(object.at.position[1] + h / 2 + 1e-9);
        const tall = tallM / (S.wide * w);
        expect(asks[i]!.card[0]).toBeCloseTo(tall, 9);
        expect(asks[i]!.card[3]).toBeCloseTo(S.half * Math.min(1, Math.max(S.least, tall / S.thin)), 9);
      });
    }
    // Another box, another card: a pillar half as wide and a half higher.
    const other = stand();
    other.draw(withPillars(week, (o) => ({ ...o, box: [o.box[0] / 2, o.box[1] * 1.5, o.box[2]] })));
    pillars.forEach((object, i) => { const { w, h } = sized(object); expect(other.asks[i]!.matrix[0]).toBeCloseTo(S.wide * w / 2, 9); expect(other.asks[i]!.matrix[5]).toBeCloseTo(Math.max(h * 1.5 - S.underDomeW * w / 2, S.leastTall * h * 1.5), 9); });
  });

  it('leads with TODAY at full brightness, the others at 70 %, each pillar its own wisp (MOTION 7.4)', () => {
    const { asks, draw } = stand();
    draw(week);
    expect(S.others).toBe(0.7);
    pillars.forEach((object, i) => expect(asks[i]!.bright).toBeCloseTo(S.cover * (object.values.day === 0 ? 1 : S.others), 9));
    expect(pillars.filter((object) => object.values.day === 0).length).toBe(1);
    expect(Math.max(...asks.map((ask) => ask.bright))).toBe(asks[pillars.findIndex((object) => object.values.day === 0)]!.bright);
    // "Each pillar's inside differs": seven seeds, no two the same.
    expect(new Set(asks.map((ask) => ask.seed.toFixed(6))).size).toBe(7);
    // The sky reads through its densest.
    expect(S.cover).toBeLessThan(0.5);
  });

  it('under the reduced-motion word stands at half brightness and climbs at the same speed (MOTION 7.4, Reduced motion)', () => {
    expect(S.reduced).toBe(0.5);
    const full = stand(), less = stand();
    full.draw(week);
    less.draw({ ...week, reducedMotion: true });
    expect(less.asks.length).toBe(full.asks.length);
    full.asks.forEach((ask, i) => {
      expect(less.asks[i]!.bright).toBeCloseTo(ask.bright / 2, 12);
      // The same card, the same turns and tiles a loop, the same seed: nothing of its travel reads the word.
      expect(less.asks[i]!.card).toEqual(ask.card); expect(less.asks[i]!.seed).toBe(ask.seed); expect(less.asks[i]!.matrix).toEqual(ask.matrix);
    });
    // The same clock: the frame's own loop, the very uniform, and the text reads the word nowhere.
    expect(less.uniforms().uLoop).toBe(less.frame.uLoop);
    expect(SHEET_FRAG + SHEET_VERT).not.toMatch(/reduced/i);
    expect(drawer.match(/reducedMotion/g)?.length).toBe(1);
  });

  it("fades into the sea: a point of the card keeps a share of its light by its height over the sea in the card's own widths, none at the sea and under it, all of it from the fade's reach up; no point is moved (the lead's ruling of 11:17 AM MT, Dec 8, 2026)", () => {
    // The texts: the world's height by the card's own model over its own width, carried to the fragment beside the card's
    // two places; one factor on the cover; no new uniform; the card stands where it stood (a hard end read as a cut picture).
    // Restated Dec 12, 2026 (order 278, the lead's D781: the bands' cards are one draw). Old: the line by modelMatrix. New: by SHEET_MODEL, which is modelMatrix on a card drawn alone.
    expect(SHEET_VERT).toContain('vUv = vec3(uv.x * 2.0 - 1.0, uv.y, (SHEET_MODEL * vec4(position, 1.0)).y / length(SHEET_MODEL[0].xyz));'); expect(SHEET_VERT).toContain('#define SHEET_MODEL modelMatrix');
    expect(SHEET_VERT.match(/uniform /g)?.length).toBe(1);
    expect(SHEET_VERT).not.toMatch(/under|viewMatrix/);
    expect(SHEET_FRAG).toContain(`min(a * uBright, 1.0) * smoothstep(0.0, ${S.seaFade}, vUv.z));`); // a soft toe: on the screen a straight share's last row stood 90 levels over the sea (MEASURED, Desktop, beat 2.14)
    expect(SHEET_FRAG).not.toMatch(/modelMatrix|viewMatrix/);
    expect(SHEET_FRAG.split(SHADE_GLSL).join('').match(/uniform /g)?.length).toBe(6); /* restated Dec 12, 2026 (D781; old: 4): the four a card of many carries for itself stand on a line of their own, two words more */ expect(SHEET_FRAG.split(SHADE_GLSL).length - 1).toBe(1); expect(SHEET_FRAG).toContain('varying vec3 vUv;'); // Restated Dec 12, 2026 (order 278; old: 4 in the whole text): the stage's chunk stands in the text, imported whole, with its own holders (the gust's spray gives way where type stands, ./cloud-spray.test.ts); the sheet's own lines are 4 still. No new uniform for the fade: the frame's noise, the sheet's three words, its card, the frame's two lights (and, since the plume, the streaks' four beside the card's: ./cloud-plume.test.ts)
    const sunk = (share: number) => withPillars(week, (o) => ({ ...o, at: { ...o.at, position: [o.at.position[0], o.at.position[1] - share * sized(o).h, o.at.position[2]] } }));
    const cardOf = (ask: { matrix: number[] }) => new Matrix4().fromArray(ask.matrix);
    // The reach is the wisp's own measure: a share of the card's width, so the same share of the pillar on every layout
    // and the same on every pillar of the row, the tallest and the shortest (12 mm of the world; about 18 px of a Desktop still: the lead's number of 12:45 PM MT, Dec 8, 2026, in place of 0.05).
    expect(S.seaFade).toBe(0.15);
    // At rest every pillar's foot is on the sea: the card's foot row has no light, a point the reach over it and the top all of it, in the frame's picture and in the mirror's.
    for (const pass of ['front', 'mirror'] as const) {
      const rest = stand(); rest.draw(week, pass);
      rest.asks.forEach((ask, i) => {
        const card = cardOf(ask), tallM = ask.matrix[5]!, reachM = S.seaFade * S.wide * sized(pillars[i]!).w;
        expect(reachM).toBeCloseTo(0.012, 12);
        expect(wispOverSea(card, -0.5, -0.5)).toBeCloseTo(0, 12); expect(wispOverSea(card, 0.5, -0.5)).toBeCloseTo(0, 12);
        expect(wispOverSea(card, 0, -0.5 + reachM / 2 / tallM)).toBeCloseTo(0.5, 9);
        expect(wispOverSea(card, 0, -0.5 + reachM / 4 / tallM)).toBeCloseTo(0.15625, 9); // the toe: a quarter of the reach keeps under a sixth of the light
        expect(wispOverSea(card, 0, -0.5 + reachM / tallM)).toBeCloseTo(1, 9); expect(wispOverSea(card, 0.5, 0.5)).toBe(1);
      });
    }
    // A pillar half risen: nothing under the sea's line and nothing on it, half at half the reach over it, all from the
    // reach up; the reach is the same metres as at rest, so the fade does not stretch with the card.
    const half = stand(); half.draw(sunk(0.5));
    half.asks.forEach((ask, i) => {
      const card = cardOf(ask), { h, w } = sized(pillars[i]!), tallM = ask.matrix[5]!, seaY = -0.5 + (h / 2) / tallM, reach = S.seaFade * S.wide * w / tallM;
      expect(new Vector3(0, seaY, 0).applyMatrix4(card).y).toBeCloseTo(0, 12);
      expect(wispOverSea(card, 0, -0.5)).toBe(0); expect(wispOverSea(card, 0, seaY - 0.01)).toBe(0); expect(wispOverSea(card, 0, seaY)).toBeCloseTo(0, 9);
      expect(wispOverSea(card, 0, seaY + reach / 2)).toBeCloseTo(0.5, 9); expect(wispOverSea(card, 0, seaY + reach)).toBeCloseTo(1, 9); expect(wispOverSea(card, 0, 0.5)).toBe(1);
    });
    // A pillar wholly under the sea: no light at any point of its card, so no pixel of it in either picture.
    const under = stand(); under.draw(sunk(1.01));
    for (const ask of under.asks) for (const [x, y] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [0, 0]] as const) expect(wispOverSea(cardOf(ask), x, y)).toBe(0);
  });

  it('fades with its pillar: no wisp where the glass has not come, a share of it in a fade', () => {
    const arrived = (glass: number, opacity: number) => withPillars(week, (o) => ({ ...o, arrival: { way: 'form', share: glass, vapour: 1, glass, opacity, weatherBorn: false } }));
    const none = stand(), half = stand(), fade = stand(), plain = stand();
    plain.draw(week); none.draw(arrived(0, 1)); half.draw(arrived(0.5, 1)); fade.draw(arrived(1, 0.25));
    plain.asks.forEach((ask, i) => {
      expect(none.asks[i]!.bright).toBe(0);
      expect(half.asks[i]!.bright).toBeCloseTo(ask.bright * 0.5, 12);
      expect(fade.asks[i]!.bright).toBeCloseTo(ask.bright * 0.25, 12);
    });
  });

  it('reads the frame\'s own light, loop and noise, the very uniforms, and writes none of them; no lamp and no tint of its own', () => {
    const { draw, frame, uniforms } = stand();
    const before = JSON.stringify(frame);
    draw(week);
    const u = uniforms();
    expect(u.uSunCol).toBe(frame.uSunCol); expect(u.uHorizonLight).toBe(frame.uHorizonLight); expect(u.uLoop).toBe(frame.uLoop); expect(u.uVapourNoise).toBe(frame.uVapourNoise);
    expect(JSON.stringify(frame)).toBe(before);
    expect(Object.keys(u).sort()).toEqual(['uAhead', 'uBright', 'uCard', 'uHorizonLight', 'uLoop', 'uNear', 'uNight', 'uSeed', 'uStreak', 'uSunCol', 'uThin', 'uTone', 'uUnder', 'uVapourNoise', 'uWound']); // Restated Dec 13, 2026 (order 278; old: no uWound): the arms a card of the hurricane's bands winds its read by, 0 on the wisp (./cloud-bands.test.ts). // Restated Dec 12, 2026 (order 278; old: no uUnder): the share of its cover a sheet gives up where type stands, 0 on the wisp (./cloud-spray.test.ts). Restated Dec 11, 2026 (order 278; old: no uThin): the sheet's cover thins along a card by uThin, 0 on the wisp. Restated Dec 12, 2026 (order 278; old: no uAhead): the read runs ahead by uAhead in a gust of Windy's, 0 on the wisp (./cloud-gust.test.ts)
    // The streaks' four are the wisp's own numbers, as they stood in the text: the tile's width across, the strands' width, one length a loop, the sky's share of the light.
    expect((u.uStreak!.value as Vector4).toArray()).toEqual([S.across, S.strand, 1, S.skyShare]);
    expect([S.across, S.strand, S.skyShare]).toEqual([1.15, 0.22, 0.3]);
    // The colour is the frame's sun and the sky's fill at the horizon and one level: no colour written in the text.
    expect(SHEET_FRAG).toContain('topOne(mix(topOne(uSunCol), topOne(uHorizonLight), uStreak.w))');
    expect(SHEET_FRAG.replace(GUARD, '')).not.toMatch(/vec3\(\s*[0-9]/); // Restated Dec 13, 2026 (order 278; old: the whole text): the many-card text now carries the guarded maths every group shares (the guarded angle the hurricane's wound bands read), whose one vec3 of numbers is a way up, not a colour (./cloud-bands.test.ts)
    // With no frame being drawn (no light published) nothing is asked.
    const dark = stand(false);
    dark.draw(week);
    expect(dark.asks).toEqual([]);
  });

  it('lifts the shared guarded maths out of the colour pin once and no more: a vec3 of numbers set anywhere else still turns it red (the lead\'s ruling D1394, Dec 13)', () => {
    // The pin above reads the text less the block every group shares. The block stands in the text exactly once,
    // and the lift takes one copy only, so nothing else hides behind it.
    expect(SHEET_FRAG.split(GUARD).length - 1).toBe(1);
    const red = (text: string): boolean => /vec3\(\s*[0-9]/.test(text.replace(GUARD, ''));
    expect(red(SHEET_FRAG)).toBe(false);
    // The block's own way up is the one vec3 of numbers there is: with the block left in, the pin is red.
    expect(/vec3\(\s*[0-9]/.test(SHEET_FRAG)).toBe(true);
    // A colour written after the block, before it, or inside a second copy of it, is seen.
    expect(red(SHEET_FRAG + '\nvec3 tint = vec3(0.4, 0.5, 0.6);')).toBe(true);
    expect(red('vec3 tint = vec3( 1.0);\n' + SHEET_FRAG)).toBe(true);
    expect(red(SHEET_FRAG + GUARD)).toBe(true);
  });

  it('closes the loop by construction: everything that travels is one function of the height less the loop\'s share, by whole tiles and whole turns a loop', () => {
    expect(SHEET_FRAG).toContain(`q = v / ${1 - S.fade} - uLoop * uStreak.z - uAhead,`); // Restated Dec 12, 2026 (order 278; old: no `- uAhead`): a whole length a gust of Windy's, 0 in every other row (./cloud-gust.test.ts); // the lengths a loop: the wisp's is one (the streaks' third, pinned above), a whole number in every row (./cloud-plume.test.ts)
    // uLoop is read once, in that line; the tile is read at q whole (its period is one), at q times a whole count, and the waves at whole turns of q.
    expect(SHEET_FRAG.match(/uLoop/g)?.length).toBe(3); // Restated Dec 13, 2026 (order 278; old: 2): the third is the hurricane's wound bands' run, twice the same whole lengths a loop, in the many-card text alone (./cloud-bands.test.ts)
    expect(SHEET_FRAG).toContain('texture(uVapourNoise, vec3(x + uSeed * 3.1, q, uSeed + 0.5))');
    expect(SHEET_FRAG).toContain('p.y * uCard.y');
    expect(SHEET_FRAG).toContain('float t = 6.2832 * uCard.z * q;');
    expect(SHEET_FRAG).not.toMatch(/uTime|uVLoop|fract\(/);
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const { asks, draw } = stand();
      draw(frameOf('week', size));
      for (const ask of asks) { expect(Number.isInteger(ask.card[1])).toBe(true); expect(ask.card[1]).toBeGreaterThanOrEqual(1); expect(Number.isInteger(ask.card[2])).toBe(true); expect(ask.card[2]).toBeGreaterThanOrEqual(1); }
    }
  });

  it('makes its one program and its card\'s buffers behind the preloader: one ask with the card at no size, once', () => {
    const dark = stand(false);
    // No frame's light yet (the text's uniforms are the frame's): more is left, nothing asked.
    expect(dark.wisp.warmBuffers!(dark.renderer, 'desktop', undefined, 'empty')).toBe(true);
    expect(dark.asks).toEqual([]);
    const { asks, wisp, renderer, draw, frame, camera, uniforms } = stand();
    // After the cover nothing is made.
    expect(wisp.warmBuffers!(renderer, 'desktop', undefined, 'fill')).toBe(false);
    expect(asks).toEqual([]);
    expect(wisp.warmBuffers!(renderer, 'desktop', undefined, 'empty')).toBe(false);
    // One ask: the card's own material, already holding the frame's very uniforms, through a camera of the door's own,
    // the card at no size (no pixel is drawn), and the renderer's own clearing left as it was.
    expect(asks.length).toBe(1);
    expect([asks[0]!.matrix[0], asks[0]!.matrix[5], asks[0]!.matrix[10]]).toEqual([0, 0, 0]);
    expect(asks[0]!.camera).not.toBe(camera);
    expect(asks[0]!.autoClear).toBe(false); expect(renderer.autoClear).toBe(true);
    expect(uniforms().uSunCol).toBe(frame.uSunCol); expect(uniforms().uVapourNoise).toBe(frame.uVapourNoise);
    // Once: a second call and a call with no step ask nothing.
    expect(wisp.warmBuffers!(renderer, 'desktop', undefined, 'empty')).toBe(false);
    expect(wisp.warmBuffers!(renderer, 'desktop')).toBe(false);
    expect(asks.length).toBe(1);
    // The card is whole again in the frame's draws: each is built from its pillar.
    draw(week);
    expect(asks.length).toBe(8);
    pillars.forEach((object, i) => expect(asks[i + 1]!.matrix[0]).toBeCloseTo(S.wide * sized(object).w, 9));
    // A drawer that has drawn has its program and its buffers: its door asks nothing.
    const drawn = stand();
    drawn.draw(week);
    expect(drawn.wisp.warmBuffers!(drawn.renderer, 'desktop', undefined, 'empty')).toBe(false);
    expect(drawn.asks.length).toBe(7);
    expect(drawer.match(/renderer\.render\(/g)?.length).toBe(2);
  });
});
