// THE MOON SCREEN'S BALL (the stage's row `moon-ball`; a seam the lead granted Dec 7, 2026, 11:22 AM MT; kit/spec/MOTION.md 6.5): the family's clear ball with the lit part inside it at the
// day's own share, drawn by the icons' own drawer and met by its door, asked by the row's name. MOTION 6.5's test: "The lit share of the ball's face equals the moon's lit share within
// 2 points at 0%, 21%, 50% and 100%", on the right when waxing and on the left when waning.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const dressed: { draws: number; asked: Set<string>; y?: number; byPass: Record<string, number> }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    // A dress that writes down that it was made, how often it was drawn and by which pass's name the door asked it: no GL is needed to count.
    dressGlass: () => {
      const one: (typeof dressed)[number] = { draws: 0, asked: new Set<string>(), byPass: {} };
      dressed.push(one);
      // `y`: how high the draw's model stands (the ball's middle).
      // `byPass`: the same height by the name of the pass that drew it.
      return { draw: (pass: unknown, model: { elements: ArrayLike<number> }) => { one.draws += 1; one.y = model.elements[13]; one.byPass[String((pass as { name?: string })?.name ?? pass)] = model.elements[13]; return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: (pass?: string) => { if (pass) one.asked.add(pass); return false; }, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { MOON_STARS_NEARER_SHARE } from '../src/scenes/instruments.settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartFactory, PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { nearUniforms } from '../src/world/light/bodies';
import { codeOf, createIconsDrawer, iconPieces, makeOf, moonBallPieces, moonLit, moonPiece, pearlFines, registerFamilyParts, type IconPiece } from '../src/world/family/index';
import { crescentForm, triangleCount, type FamilyMesh, type MoonPhase } from '../src/world/family/geometry';
import { MOON, MOON_BALL, PLACES, type PlateCode } from '../src/world/family/settings';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const valuesOf = (raws: Record<string, unknown>): SceneValues => new Map(Object.entries(raws).map(([name, raw]) => [name, { raw }])) as unknown as SceneValues;

function staged(layout: (typeof LAYOUTS)[number], values: SceneValues | null) {
  const address = parseAddress('/moon?mode=capture', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: values as never, config });
}
const ballOf = (frame: ReturnType<typeof staged>): WorldObject => frame.objects.filter((object) => object.part === 'moon-ball')[0];

/** The share of a disc of radius `R` about the mesh's middle that the mesh covers as seen from the front (down z), and the mean x of what it covers, in radii: by a grid of `N` by `N` cells. */
function faceOf(mesh: FamilyMesh, R: number, N = 360): { share: number; meanX: number } {
  const hit = new Uint8Array(N * N), P = mesh.positions, cell = (2 * R) / N;
  for (let t = 0; t < mesh.indices.length; t += 3) {
    const [ax, ay, bx, by, cx, cy] = [0, 1, 2].flatMap((k) => [P[mesh.indices[t + k] * 3], P[mesh.indices[t + k] * 3 + 1]]);
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(area) < 1e-18) continue;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) + R) / cell)), i1 = Math.min(N - 1, Math.floor((Math.max(ax, bx, cx) + R) / cell));
    const j0 = Math.max(0, Math.floor((Math.min(ay, by, cy) + R) / cell)), j1 = Math.min(N - 1, Math.floor((Math.max(ay, by, cy) + R) / cell));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = -R + (i + 0.5) * cell, y = -R + (j + 0.5) * cell;
      const u = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / area, v = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / area;
      if (u >= 0 && v >= 0 && u + v <= 1) hit[j * N + i] = 1;
    }
  }
  let cells = 0, sumX = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (hit[j * N + i]) { cells += 1; sumX += -R + (i + 0.5) * cell; }
  return { share: (cells * cell * cell) / (Math.PI * R * R), meanX: cells ? sumX / cells / R : 0 };
}
const SPAN = 0.5, R = SPAN / 2;
const litPart = (code: string): IconPiece | undefined => moonBallPieces(code, SPAN, 'medium')[1];

describe("the Moon screen's ball: the lit share of the ball's face", () => {
  it('the code of the row\'s object is its lit share as a number, under 0 for a moon that wanes, 0 with no value; no code of the icons\' is a number', () => {
    for (const layout of LAYOUTS) {
      expect(codeOf(ballOf(staged(layout, null))), layout).toBe('0');
      expect(codeOf(ballOf(staged(layout, valuesOf({ 'moon.lit': 16, 'moon.phase': true })))), layout).toBe('0.16');
      expect(codeOf(ballOf(staged(layout, valuesOf({ 'moon.lit': 16, 'moon.phase': false })))), layout).toBe('-0.16');
      expect(codeOf(ballOf(staged(layout, valuesOf({ 'moon.lit': 100, 'moon.phase': true })))), layout).toBe('1');
    }
    for (let n = 1; n <= 39; n++) expect(moonLit(`I${String(n).padStart(2, '0')}`)).toBeNaN();
    for (const name of ['', 'wind', 'drop', 'clear-night', 'moonrise']) expect(moonLit(name)).toBeNaN();
    expect(makeOf('0.16')).toBe('built');
    expect(makeOf('')).toBeNull();
  });

  it('MOTION 6.5: the lit share of the face is the moon\'s within 2 points at 0%, 21%, 50% and 100%, and between', () => {
    // 0%: the clear ball alone, one piece; nothing is lit. With no value too (the code is 0).
    expect(moonBallPieces('0', SPAN, 'medium').map((piece) => piece.name)).toEqual(['moon-ball']);
    for (const lit of [0.05, 0.16, 0.21, 0.35, 0.46, 0.5, 0.65, 0.8, 1]) for (const sign of [1, -1]) {
      const pieces = moonBallPieces(`${sign * lit}`, SPAN, 'medium');
      expect(pieces.map((piece) => piece.name), `${sign * lit}`).toEqual(['moon-ball', 'moon-pearl']);
      const face = faceOf(pieces[1].mesh, R);
      expect(Math.abs(face.share - lit), `${sign * lit}: ${face.share}`).toBeLessThan(0.02);
      // On the right of a moon that grows, on the left of one that wanes (the whole face has no side).
      if (lit < 1) expect(Math.sign(face.meanX), `${sign * lit}`).toBe(sign);
    }
  });

  it('the ball fills its box; the lit part stays inside the ball\'s outline and is drawn nearer the eye than the ball\'s front face; a plate\'s ball moon is drawn where it stands', () => {
    const [ball, pearl] = moonBallPieces('0.16', SPAN, 'medium');
    let far = 0, farLit = 0;
    for (let v = 0; v < ball.mesh.positions.length; v += 3) far = Math.max(far, Math.hypot(ball.mesh.positions[v], ball.mesh.positions[v + 1], ball.mesh.positions[v + 2]));
    for (let v = 0; v < pearl.mesh.positions.length; v += 3) farLit = Math.max(farLit, Math.hypot(pearl.mesh.positions[v], pearl.mesh.positions[v + 1]));
    expect(far).toBeCloseTo(R, 6);
    expect(farLit).toBeLessThanOrEqual(R * MOON_BALL.screen.share + 1e-6);
    expect(MOON_BALL.screen.share).toBeLessThan(1);
    // A crescent, flat in the ball's middle plane, comes nearer than the ball's front face stands at its inner edge; a half ball, a hair smaller than the ball, by more than the ball's depth at the half ball's outline.
    for (const lit of [0.05, 0.16, 0.3, 0.46]) expect(litPart(`${lit}`)?.nearerM, `${lit}`).toBeGreaterThan(R * Math.sqrt(1 - (1 - 2 * lit) ** 2));
    for (const lit of [0.5, 0.8, 1]) expect(litPart(`${lit}`)?.nearerM, `${lit}`).toBeGreaterThan(R * Math.sqrt(1 - MOON_BALL.screen.share ** 2));
    // And under the stage's stars, which stand half a ball's width nearer the eye than the ball's middle, while the moon is under 35 percent lit.
    for (const lit of [0.05, 0.16, 0.3, 0.8, 1]) expect(litPart(`${lit}`)?.nearerM, `${lit}`).toBeLessThan(2 * R * MOON_STARS_NEARER_SHARE);
    for (const code of MOON_BALL.codes) for (const piece of iconPieces(code as PlateCode, SPAN, 'medium')) expect(piece.nearerM ?? 0, code).toBe(piece.name === 'moon-pearl' ? MOON_BALL.nearer * (SPAN * MOON_BALL.radiusShare) : 0); // the pearl alone, nearer by MOON_BALL.nearer of the ball's radius (it was 0: pits where pearl and ball met in the depth)
    // A large body of METHOD's table (120,000 triangles, 12 draws): two draws.
    for (const lit of ['0.16', '0.8']) {
      const pieces = moonBallPieces(lit, SPAN, 'medium');
      expect(pieces.reduce((sum, piece) => sum + triangleCount(piece.mesh), 0)).toBeLessThanOrEqual(120000);
      expect(pieces.reduce((sum, piece) => sum + piece.draws, 0)).toBe(2);
    }
    // The crescent's cut (`pearlFine` 4, the toothed horn; the lead's fault of Dec 7, 2026, 1:14 PM MT): four times I06's 72 stations and 24 round, so sixteen times its 3,456 triangles.
    expect(MOON_BALL.screen.pearlFine).toBe(4);
    expect(triangleCount(moonBallPieces('0.16', SPAN, 'medium')[1].mesh)).toBe(55296);
    // THE PEARL BY LEVEL (`pearlLess`; the lead's fault and order of Dec 7, 2026, 5:49 and 6:07 PM MT): a layout's lower levels cut the crescent less; a level not named, `high`, `final` and a capture are whole.
    expect(MOON_BALL.screen.pearlLess).toEqual({ iphone: { low: 1, medium: 2 }, ipad: { low: 2, medium: 3 }, desktop: { low: 2, medium: 3 } });
    for (const layout of LAYOUTS) {
      for (const tier of ['low', 'medium', 'high', 'final']) expect(pearlFines({ layout, tier, capture: true }), `${layout} ${tier} capture`).toEqual([4]);
      for (const tier of ['high', 'final']) expect(pearlFines({ layout, tier, capture: false })[0], `${layout} ${tier}`).toBe(4);
      // The level's own first, then every other level's of the layout, each once: what the door makes.
      for (const tier of ['low', 'medium', 'high']) expect([...pearlFines({ layout, tier, capture: false })].sort(), `${layout} ${tier}`).toEqual([...new Set([4, ...Object.values(MOON_BALL.screen.pearlLess[layout])])].sort());
    }
    expect(pearlFines({ layout: 'iphone', tier: 'low', capture: false })[0]).toBe(1);
    expect(pearlFines({ layout: 'iphone', tier: 'medium', capture: false })[0]).toBe(2);
    expect(pearlFines({ layout: 'ipad', tier: 'low', capture: false })[0]).toBe(2);
    // The kit's table (kit/03-METHOD.md, the live picture: iPhone at low 150,000 triangles a frame, the lead's aim 100,000; at medium 250,000): the ball and the crescent in the two passes they are drawn in (the mirror's and the glass's own; not the glass's back pass, the lead's ruling of Dec 7, 2026, 6:39 PM MT).
    const drawn = (fine: number) => (GLASS_PASSES.length - 1) * moonBallPieces('0.16', SPAN, 'medium', fine).reduce((sum, piece) => sum + triangleCount(piece.mesh), 0);
    expect(drawn(1)).toBe(47808);
    expect(drawn(2)).toBe(68544);
    expect(drawn(4)).toBe(151488);
  });
});

describe("the Moon screen's ball: the icons' own drawer and door, asked by the row's name", () => {
  beforeEach(() => { dressed.length = 0; });

  it('the family answers the row', () => {
    const rows = new Map<string, PartFactory>();
    registerFamilyParts((name, factory) => rows.set(name, factory));
    expect(rows.has(MOON_BALL.screen.row)).toBe(true);
    expect(MOON_BALL.screen.row).toBe('moon-ball');
  });

  it('it draws the ball and its lit part in the mirror\'s pass and the glass\'s own, not in the glass\'s back pass, on every layout; with no value the ball alone', () => {
    for (const layout of LAYOUTS) for (const [values, pieces] of [[valuesOf({ 'moon.lit': 16, 'moon.phase': true }), 2], [null, 1]] as const) {
      dressed.length = 0;
      const one = createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0], MOON_BALL.screen.row), frame = staged(layout, values);
      const objects = frame.objects.filter((object) => object.part === 'moon-ball');
      expect(objects).toHaveLength(1);
      for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
      expect(dressed.length, layout).toBe(pieces);
      for (const dress of dressed) expect(dress.draws, layout).toBe(GLASS_PASSES.length - 1);
      expect((one.info!() as { family: string; icons: { draws: number }[] }).icons.map((icon) => icon.draws), layout).toEqual([pieces]);
    }
  });

  it('the door makes the frame\'s dresses and asks each by the pass\'s name; the draw after it makes none; the icons\' drawer of the week row does not answer the ball', () => {
    const one = createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0], MOON_BALL.screen.row), frame = staged('iphone', valuesOf({ 'moon.lit': 16, 'moon.phase': true }));
    let calls = 1;
    while (one.warmBuffers!(renderer, 'iphone', frame) === true) { calls += 1; if (calls > 50) throw new Error('the door never ends'); }
    expect(dressed.length).toBe(2);
    for (const dress of dressed) { expect([...dress.asked].sort()).toEqual(['glass', 'mirror']); expect(dress.draws).toBe(0); }
    const objects = frame.objects.filter((object) => object.part === 'moon-ball');
    for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
    expect(dressed.length).toBe(2);
    const row = createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0]);
    expect(row.warmBuffers!(renderer, 'iphone', frame)).toBe(false);
    expect(dressed.length).toBe(2);
  });

  it('a live page at a lower level: the door makes the ball and the crescent of every level of the layout, the draw takes its level\'s own, and a step of level makes no dress', () => {
    for (const layout of LAYOUTS) {
      dressed.length = 0;
      const one = createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0], MOON_BALL.screen.row), still = staged(layout, valuesOf({ 'moon.lit': 16, 'moon.phase': true }));
      const at = (tier: string) => ({ ...still, format: { ...still.format, capture: false, tier } }) as typeof still;
      let calls = 1;
      while (one.warmBuffers!(renderer, layout, at('low')) === true) { calls += 1; if (calls > 50) throw new Error('the door never ends'); }
      const cuts = new Set([MOON_BALL.screen.pearlFine, ...Object.values(MOON_BALL.screen.pearlLess[layout])]).size;
      expect(dressed.length, layout).toBe(1 + cuts);
      for (const tier of ['low', 'medium', 'high', 'low']) {
        const frame = at(tier), objects = frame.objects.filter((object) => object.part === 'moon-ball');
        for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
        expect(dressed.length, `${layout} ${tier}`).toBe(1 + cuts);
        expect((one.info!() as { icons: { triangles: number; draws: number }[] }).icons.map((icon) => [icon.triangles, icon.draws]), `${layout} ${tier}`).toEqual([[20448 + 3456 * pearlFines(frame.format)[0] ** 2, 2]]);
      }
    }
  });

  // THE BALL STOOD 11 px LOW (the lead's fault and ruling of Dec 8, 2026, 9:12 AM MT; the tools' outline box: 11.3 px at the top and 10.6 at the foot under the staged outline on Desktop; the box's own place beside approved 08 is the stage's, open):
  // the ball has no code of its own and took the half moon's place of a plate icon, 0.02 of its span under its box's middle (`PLACES.I37`), 0.0132 m of the stage's 0.66. The screen's row takes a place of 0.
  it('the ball stands at the middle of the stage\'s box on every layout (the screen\'s own place, 0); the plate icons keep theirs', () => {
    for (const layout of LAYOUTS) for (const values of [valuesOf({ 'moon.lit': 16, 'moon.phase': true }), valuesOf({ 'moon.lit': 80, 'moon.phase': true }), null]) {
      dressed.length = 0;
      const one = createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0], MOON_BALL.screen.row), frame = staged(layout, values), ball = ballOf(frame);
      for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects: [ball], camera: {} as never } as PartPass);
      // The clear ball is the first piece; at bar 0 the hover's lift is 0 (the kit's hover stays).
      expect(dressed[0].y, layout).toBeCloseTo(ball.at.position[1], 9);
    }
    expect(MOON_BALL.screen.places).toEqual({ moon: [0, 0, 0] });
    for (const code of MOON_BALL.codes) expect(PLACES[code as 'I37'].moon, code).toEqual([0, -0.02, 0]);
  });

  // THE BALL'S IMAGE IN THE WATER (the stage's open row of Dec 12, 2026, 1:25 PM MT: "Moon's ball too high for its image (Desktop, iPad)"). MEASURED on approved 08 beside ours (3:15 PM MT): the picture's
  // image begins 32 px under the ball's foot on Desktop, 33 on iPad, 26 on iPhone; ours began twice the hover under it (125 px on iPad; outside the frame on Desktop). The seat stays the stage's and the
  // kit's; in the mirror's pass alone the ball is drawn lower by `imageNear` of its foot's height over the resting water.
  it('its image in the water: in the mirror\'s pass the ball is drawn lower by its foot\'s height over the resting water; in the glass\'s own pass it stands where the stage seats it', () => {
    expect(MOON_BALL.screen.imageNear).toBeGreaterThan(0); expect(MOON_BALL.screen.imageNear).toBeLessThanOrEqual(1);
    for (const layout of LAYOUTS) {
      dressed.length = 0;
      const one = createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0], MOON_BALL.screen.row), frame = staged(layout, valuesOf({ 'moon.lit': 16, 'moon.phase': true })), ball = ballOf(frame);
      for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects: [ball], camera: {} as never } as PartPass);
      const seat = ball.at.position[1], foot = seat - (ball.box[1] * ball.at.scale[1]) / 2, heights = dressed[0].byPass;
      expect(foot, layout).toBeGreaterThan(0);
      expect(heights.mirror, layout).toBeCloseTo(seat - MOON_BALL.screen.imageNear * foot, 9);
      const others = Object.keys(heights).filter((name) => name !== 'mirror');
      expect(others.length, layout).toBeGreaterThan(0);
      for (const name of others) expect(heights[name], `${layout} ${name}`).toBeCloseTo(seat, 9);
    }
  });

  // THE FULL DISC (the same mail: "Moon's full disc flat"). SEEN on Desktop at lit 1 (3:05 PM MT): the plates' bell (0.85, 0.8 of the pearl) left the screen's half ball a flat grey face. The screen's
  // half ball has a bell of its own (`MOON_BALL.screen.light`); a plate's pearl keeps the plates'; a crescent (under `half`) is I06's, its lights untouched (the crescent's form is Brandon's).
  // Restated Dec 12, 2026 (the lead's D754 and D761, faults row 479): the bell was 3.4 at a radius of 1.1 ("brighter than a plate's") and stood the full moon a flat white disc in a glow on main's sky;
  // it is the plates' own amount, 0.85, at a radius of 0.9: a grey pearl that falls to its limb, navy stars.
  it('the screen\'s half ball is lit by the screen\'s own bell, wider than a plate\'s and no brighter; a plate\'s pearl and the screen\'s crescent keep theirs', () => {
    const S = MOON_BALL.screen, core = R * S.share;
    for (const code of ['0.5', '0.78', '1', '-0.78']) {
      const bell = litPart(code)!.inner!.lights(1)[0];
      expect(bell.amount, code).toBe(S.light.amount); expect(bell.radiusM, code).toBeCloseTo(core * S.light.radius, 12); expect(bell.at[1], code).toBeCloseTo(core * S.light.at[1], 12);
    }
    expect(S.light).toEqual({ at: [-0.1, 0.15], radius: 0.9, amount: 0.85, most: 64 });
    // The bell by the hour: the screen's half ball may be given the crescent's own most toward dusk (the 3.4 was 0.85 times the stand-in's 4, fit at dusk); a plate's pearl keeps the stand-in's.
    expect(S.light.most).toBe(MOON.light.most); expect(litPart('0.78')!.inner!.most).toBe(S.light.most); expect(litPart('0.16')!.inner!.most).toBe(MOON.light.most);
    for (const code of MOON_BALL.codes) expect(moonBallPieces(code, SPAN, 'medium')[1].inner!.most, code).toBeLessThan(S.light.most);
    expect(S.light.amount).toBe(MOON_BALL.light.amount); expect(S.light.radius).toBeGreaterThan(MOON_BALL.light.radius);
    // At full the bell stands `at` of the pearl's radius from its middle, as the eye has it.
    expect(litPart('1')!.inner!.lights(1)[0].at[0]).toBeCloseTo(core * S.light.at[0], 9);
    for (const code of MOON_BALL.codes) expect(moonBallPieces(code, SPAN, 'medium')[1].inner!.lights(1)[0].amount, code).toBe(MOON_BALL.light.amount);
    const horn = litPart('0.16')!.inner!.lights(1);
    expect(horn.length).toBeGreaterThan(1);
    for (const light of horn) expect(light.radiusM).not.toBeCloseTo(core * S.light.radius, 6);
  });

  // THE HOT POINT'S HALO (the lead's row of Dec 12, 2026, 3:29 PM MT: a hot round point inside the ball at the upper left; the picture has none). MEASURED on the live page: the wide warm halo was
  // the ball's own glint. The ball mirrors no sun of its own; the crescent keeps the glint it had (its light is Brandon's).
  // Restated by the world's builder (the lead's ruling D672 of Dec 12, 2026, 6:30 PM MT on the lab sheet of the ball's wide read): the ball keeps a faint glint, gain 10 (0 left the limb a hairline,
  // further from the picture's lit limb; 60 was the broad smooth streak and the halo).
  it('the screen\'s ball keeps only a faint glint of its own; the crescent keeps the one it had; a half ball\'s pearl is as it was', () => {
    const S = MOON_BALL.screen;
    expect(S.ball.glint.gain).toBe(10);
    expect(S.crescent.glint).toEqual({ gain: 60, tight: 150 });
    for (const code of ['0.16', '-0.3', '0.5', '1']) expect(moonBallPieces(code, SPAN, 'medium')[0].glint, code).toEqual(S.ball.glint);
    for (const code of ['0.16', '-0.3']) expect(litPart(code)!.glint, code).toEqual(S.crescent.glint);
    for (const code of ['0.5', '1']) expect(litPart(code)!.glint, code).toBeUndefined();
  });

  // The fault the ball's first gate found (Dec 7, 2026, 3:50 PM MT): the pipeline hands a row of no group of the small lights the real places of every group, and the ball's drawer
  // wrote the week row's suns there on every page, over the hour ring's and the bolt's lights (iPad's and iPhone's stills of four kinds moved; Desktop's did not).
  it('the ball\'s drawer writes none of the scene\'s small lights, with the ball in the frame and without; the week row\'s drawer writes its own', () => {
    const frame = staged('iphone', valuesOf({ 'moon.lit': 16, 'moon.phase': true })), ball = frame.objects.filter((object) => object.part === 'moon-ball');
    for (const [part, objects, writes] of [[MOON_BALL.screen.row, ball, false], [MOON_BALL.screen.row, [], false], ['small-icons', [], true]] as const) {
      const near = nearUniforms();
      near.uGlowAt.value.fill(7); near.uGlowCol.value.fill(7);
      const one = createIconsDrawer({ renderer } as unknown as Parameters<typeof createIconsDrawer>[0], part);
      for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null, near }, frame, objects, camera: {} as never } as PartPass);
      expect([...near.uGlowAt.value, ...near.uGlowCol.value].every((v) => v === 7), part).toBe(!writes);
    }
  });
});

// THE STEP AT THE CRESCENT'S HORNS (faults row 472, the lead's D732, Dec 12, 2026): a band of the crescent's light is straight, and it was laid along the tangent of a circle about the ball's
// middle. A true phase's middle line is no such circle near its horns, so the last band at each horn lay askew: at 21 percent one end stood in the hollow (0.05 of the width outside the body) and
// the other 0.78 of the way to the outer rim, and the hollow's edge between the last two bands stood unlit, a dark notch. A true phase's band lies along its own piece of the middle line.
describe("the crescent's bands lie along its middle line (row 472)", () => {
  // How far across the crescent a point stands: 0 on the hollow's edge, 1 on the outer rim.
  const across = (phase: MoonPhase | undefined, x: number, y: number): number => { const R = MOON.radiusShare, form = crescentForm(R, phase), inner = form.innerAt(Math.atan2(y, x) - form.axis); return (Math.hypot(x, y) - inner) / (R - inner); };
  const bandsOf = (phase?: MoonPhase) => moonPiece(1, 'medium', undefined, undefined, phase).inner.lights(1);
  it('at 21 percent every band stands in the body from end to end, near its middle line (the last was 0.78 and -0.05)', () => {
    for (const openDeg of [0, 180]) {
      const phase = { hollow: 0.58, openDeg }, bands = bandsOf(phase);
      expect(bands).toHaveLength(8);
      for (const band of bands) for (const side of [1, -1]) {
        const end = across(phase, band.at[0] + side * band.along![0], band.at[1] + side * band.along![1]);
        expect(end, `${openDeg} ${side}`).toBeGreaterThan(0.45);
        expect(end, `${openDeg} ${side}`).toBeLessThan(0.55);
      }
      // The last band at each horn leans off the tangent, as the middle line does there.
      const lean = (band: (typeof bands)[number]): number => (band.at[0] * band.along![0] + band.at[1] * band.along![1]) / (Math.hypot(band.at[0], band.at[1]) * Math.hypot(band.along![0], band.along![1]));
      expect(Math.abs(lean(bands[0]))).toBeGreaterThan(0.2);
      expect(lean(bands[7])).toBeCloseTo(-lean(bands[0]), 9);
    }
  });
  it("I06's own crescent (no phase: the plates') keeps the tangent: every band at the middle of the width, at a right angle to the line from the ball's middle", () => {
    for (const band of bandsOf()) {
      expect(across(undefined, band.at[0], band.at[1])).toBeCloseTo(0.5, 9);
      expect(band.at[0] * band.along![0] + band.at[1] * band.along![1]).toBeCloseTo(0, 12);
    }
    // The first band's two ends, as they stood before the mend (pinned so a change to the plates' moon is seen).
    const first = bandsOf()[0];
    expect(across(undefined, first.at[0] + first.along![0], first.at[1] + first.along![1])).toBeCloseTo(0.687, 3);
    expect(across(undefined, first.at[0] - first.along![0], first.at[1] - first.along![1])).toBeCloseTo(0.299, 3);
  });
});
