// THE PLATES' DRAWER BY ANOTHER ROW'S NAME, AND THE ROLL OF A THIN PLATE (the lead's rulings of Dec 7, 2026, 7:59 and 9:30 PM MT; the land's ask of 8:06 PM MT: its row `dome-plates` is the land's by import of
// `createPlatesDrawer(context, part, placeOf)`, never by a copy). Held here: a thin plate's roll (`PLATE_THIN`) is the smaller of half the rim's width and a third of the plate's thickness (B on the land's sheet beside
// approved 16); THE WEEK'S PLATES TAKE NO CAP and their mesh is the one it was at the three layouts' own thicknesses; a drawer made for another row draws that row's plates alone as thin plates, asks the row's own
// place, is drawn whole at every level (`ROW_COST` is the Week's alone) and writes no sun.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const dressed: { mesh: { positions: Float32Array; radius: Float32Array; indices: ArrayLike<number> }; triangles: number; draws: number; drawnIn: Set<string> }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    // A dress that writes down that it was made and the passes it was drawn in: no GL is needed to count.
    dressGlass: (_renderer: unknown, mesh: { positions: Float32Array; radius: Float32Array; indices: ArrayLike<number> }) => {
      const one = { mesh, triangles: mesh.indices.length / 3, draws: 0, drawnIn: new Set<string>() };
      dressed.push(one);
      return { draw: (pass: { name: string }) => { one.draws += 1; one.drawnIn.add(pass.name); return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { plateMesh, plateTop } from '../src/world/family/geometry';
import { createPlatesDrawer, plateAt } from '../src/world/family/index';
import { PLATE_THICK_SHARES } from '../src/scenes/now/settings';
import { PLATE, PLATE_THIN, ROW_COST } from '../src/world/family/settings';
import { nearUniforms } from '../src/world/light/bodies';

const config = loadConfig();
const plates = (config.camera as unknown as { plates: Record<string, { widthM: number }> }).plates;
const renderer = {} as unknown as WebGLRenderer;
const ROW = 'dome-plates';

/** A dome's plate: this share of its width thick (the land's box, 1.0 m wide and 0.05 m thick). */
const THIN = 0.05;
/** The Now page at iPhone low, live, with two of the Week's plates handed on under another row's name beside the Week's own, as thin as a dome's. */
function staged() {
  const address = parseAddress('/', config);
  const format = { layout: 'iphone', width: config.sizes.iphone.width, height: config.sizes.iphone.height, pixelRatio: 1, tier: 'low', capture: false, diagnostic: null };
  const frame = stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
  const week = frame.objects.filter((object) => object.part === 'platforms');
  // The values are not wired here, so no icon holds a code; one is written in, for a row with no code at all does not stand (`rowBare`, tests/family-no-forecast.test.ts).
  const held = frame.objects.map((object) => (object.part === 'small-icons' ? { ...object, values: { ...object.values, code: 'I01' } } : object));
  return { ...frame, objects: [...held, ...week.slice(0, 2).map((object) => ({ ...object, id: `${object.id}.dome`, part: ROW, box: [object.box[0], object.box[0] * THIN, object.box[2]] }))] } as typeof frame;
}
/** A lathed plate's highest point and the radii its points carry (the roll's is one of them). */
const lathed = (mesh: { positions: Float32Array; radius: Float32Array }) => { let top = -Infinity; const rolls: number[] = []; for (let i = 0; i < mesh.radius.length; i += 1) { top = Math.max(top, mesh.positions[3 * i + 1]); rolls.push(mesh.radius[i]); } return { top, rolls }; };
const rollsAt = (mesh: { positions: Float32Array; radius: Float32Array }, radius: number): boolean => lathed(mesh).rolls.some((r) => Math.abs(r - radius) < 1e-6 * Math.max(1, radius));

describe('the roll of a plate', () => {
  it('a thin plate\'s turn is the Week\'s whole turn with the roll capped at a third of the thickness', () => {
    expect(PLATE_THIN).toEqual({ steps: PLATE.steps, arcSteps: PLATE.arcSteps, rimSteps: PLATE.rimSteps, rimMostThickShare: 1 / 3 });
    expect((PLATE as { rimMostThickShare?: number }).rimMostThickShare).toBeUndefined();
  });

  it('THE WEEK\'S PLATES TAKE NO CAP: at each layout\'s own thickness the roll is half the rim\'s width, also on Desktop where a third of the thickness is less', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const w = plates[layout].widthM, t = w * PLATE_THICK_SHARES[layout], roll = (w * PLATE.rimWidthShare) / 2;
      expect(rollsAt(plateMesh(w, t), roll), layout).toBe(true);
      expect(plateTop(w, t)).toEqual({ dish: t / 2 - Math.min(w * PLATE.standDepthShare, roll), floor: t / 2 - Math.min(w * PLATE.dishDepthShare, roll), lip: t / 2 });
    }
    const w = plates.desktop.widthM, t = w * PLATE_THICK_SHARES.desktop;
    expect(t / 3).toBeLessThan((w * PLATE.rimWidthShare) / 2);
    expect(rollsAt(plateMesh(w, t), t / 3)).toBe(false);
    expect(rollsAt(plateMesh(w, t, PLATE_THIN), t / 3)).toBe(true);
  });

  it('a plate 0.05 of its width thick (a dome\'s) turned thin rolls its rim at a third of its thickness, not at its whole thickness, and keeps a wall under it', () => {
    const w = 1, t = w * THIN, thin = plateMesh(w, t, PLATE_THIN), fat = plateMesh(w, t);
    expect(lathed(thin).top).toBeCloseTo(t / 2, 6);
    expect(rollsAt(thin, t / 3)).toBe(true);
    expect(rollsAt(thin, (w * PLATE.rimWidthShare) / 2)).toBe(false);
    expect(rollsAt(fat, (w * PLATE.rimWidthShare) / 2)).toBe(true);
    // The roll's crown is the plate's top and its middle a third of the thickness under it: the wall stands from the foot's rounding to there (a sixth of the thickness and more).
    expect(t / 2 - t / 3 - -(t / 2 - t * PLATE.footRoundShare)).toBeGreaterThan(t / 6);
    // The icons' stand and the dish's floor go by the same roll, where the row's cap is handed.
    expect(plateTop(w, t, PLATE_THIN.rimMostThickShare)).toEqual({ dish: t / 2 - Math.min(w * PLATE.standDepthShare, t / 3), floor: t / 2 - Math.min(w * PLATE.dishDepthShare, t / 3), lip: t / 2 });
  });
});

describe('the plates\' drawer asked by another row\'s name', () => {
  beforeEach(() => { dressed.length = 0; });

  it('it draws its own row\'s plates alone, at the place the row hands, whole in every pass of the glass at a level where the Week\'s row is cut, and writes no sun', () => {
    const frame = staged(), asked: string[] = [];
    const placeOf: typeof plateAt = (plate, at, count) => { asked.push(`${plate.id}|${count}`); return plateAt(plate, at, count); };
    const one = createPlatesDrawer({ renderer } as unknown as Parameters<typeof createPlatesDrawer>[0], ROW, placeOf);
    const objects = frame.objects.filter((object) => object.part === ROW), near = nearUniforms(), before = JSON.stringify(near);
    expect(objects).toHaveLength(2);
    expect(ROW_COST.iphone.low.plate!.steps).toBeLessThan(PLATE.steps);
    // The door makes the row's one dress (one size of plate, one turn: the whole) and no dress of the Week's plates.
    expect(one.warmBuffers!(renderer, 'iphone', frame)).toBe(false);
    expect(dressed).toHaveLength(1);
    for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null, near }, frame, objects, camera: {} as never } as unknown as PartPass);
    expect(dressed).toHaveLength(1);
    expect(dressed[0].draws).toBe(objects.length * GLASS_PASSES.length);
    expect([...dressed[0].drawnIn].sort()).toEqual([...GLASS_PASSES].sort());
    const first = plateAt(objects[0], frame, objects.length);
    expect(first.thickM).toBeCloseTo(first.widthM * THIN, 12);
    expect(dressed[0].triangles).toBe(plateMesh(first.widthM, first.thickM, PLATE_THIN).indices.length / 3);
    // Turned as a thin plate: the roll at a third of the thickness, not the Week's half rim.
    expect(rollsAt(dressed[0].mesh, first.thickM / 3)).toBe(true);
    expect(rollsAt(dressed[0].mesh, (first.widthM * PLATE.rimWidthShare) / 2)).toBe(false);
    expect(new Set(asked)).toEqual(new Set(objects.map((object) => `${object.id}|${objects.length}`)));
    expect(JSON.stringify(near)).toBe(before);
    expect(one.info!()).toEqual({ family: ROW, plates: 2, trianglesEach: dressed[0].triangles, drawsEach: 1 });
  });

  it('a caller names its row\'s turn and passes by the frame\'s format (the land\'s dome base, a seam the lead granted Dec 8, 2026, 3:41 and 3:57 AM MT): the drawer turns and draws by it, a thin plate\'s cap kept, and the door dresses the layout\'s every level', () => {
    const TWO = ['mirror', 'glass'], LAND: Record<string, { plate?: { steps: number; arcSteps: number; rimSteps: number }; platePasses: readonly string[] }> = { high: { platePasses: TWO }, medium: { plate: { steps: 48, arcSteps: 4, rimSteps: 10 }, platePasses: TWO }, low: { plate: { steps: 40, arcSteps: 3, rimSteps: 8 }, platePasses: ['glass'] } };
    const asked: string[] = [];
    const costOf = (format: { layout: string; tier: string; capture: boolean }) => { asked.push(`${format.layout}|${format.tier}|${format.capture}`); return format.capture ? LAND.high : LAND[format.tier] ?? LAND.high; };
    const low = staged(), one = createPlatesDrawer({ renderer } as unknown as Parameters<typeof createPlatesDrawer>[0], ROW, plateAt, costOf);
    const objects = low.objects.filter((object) => object.part === ROW), near = nearUniforms(), first = plateAt(objects[0], low, objects.length);
    const walk = (frame: typeof low) => { for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null, near }, frame, objects, camera: {} as never } as unknown as PartPass); };
    const at = (tier: string, capture = false) => ({ ...low, format: { ...low.format, tier, capture } }) as typeof low;
    const turned = (turn: object) => plateMesh(first.widthM, first.thickM, { ...PLATE_THIN, ...turn }).indices.length / 3;
    // THE DOOR: the frame's own turn first, then the layout's low, medium and high: three turns of the one size of plate, three dresses, asked by the layout the door is handed.
    expect(one.warmBuffers!(renderer, 'iphone', low)).toBe(false);
    expect(asked).toEqual(['iphone|low|false', 'iphone|low|false', 'iphone|medium|false', 'iphone|high|false']);
    expect(dressed.map((dress) => dress.triangles)).toEqual([turned(LAND.low.plate!), turned(LAND.medium.plate!), turned(PLATE_THIN)]);
    expect(turned(LAND.low.plate!)).toBeLessThan(turned(LAND.medium.plate!)); expect(turned(LAND.medium.plate!)).toBeLessThan(turned(PLATE_THIN));
    // A turn the caller names keeps the row's cap: the roll at a third of the thickness at every level, never the Week's half rim.
    for (const dress of dressed) { expect(rollsAt(dress.mesh, first.thickM / 3)).toBe(true); expect(rollsAt(dress.mesh, (first.widthM * PLATE.rimWidthShare) / 2)).toBe(false); }
    // Asked a second time at 'fill' it makes nothing; and no draw at any level makes a dress: a step of level makes no mesh.
    expect(one.warmBuffers!(renderer, 'iphone', low, 'fill')).toBe(false);
    // LOW: the 40 step turn, in the glass pass alone (the mirror out).
    walk(low);
    expect(dressed.map((dress) => [dress.draws, [...dress.drawnIn].sort()])).toEqual([[objects.length, ['glass']], [0, []], [0, []]]);
    // MEDIUM: the 48 step turn, in the mirror and the glass. HIGH: the whole thin turn, in the mirror and the glass. Never the glass's back at any level.
    walk(at('medium')); walk(at('high'));
    expect(dressed.map((dress) => [dress.draws, [...dress.drawnIn].sort()])).toEqual([[objects.length, ['glass']], [2 * objects.length, ['glass', 'mirror']], [2 * objects.length, ['glass', 'mirror']]]);
    // A CAPTURE asks the caller too (the Week's row is whole there by its own table; this row by its caller's word): the high row.
    asked.length = 0; walk(at('low', true));
    expect(new Set(asked)).toEqual(new Set(['iphone|low|true']));
    expect(dressed).toHaveLength(3); expect(dressed[2].draws).toBe(4 * objects.length); expect(dressed[0].draws).toBe(objects.length);
    for (const dress of dressed) expect(dress.drawnIn.has('glass-back')).toBe(false);
    expect(GLASS_PASSES as readonly string[]).toContain('glass-back');
  });

  it('the Week\'s own drawer is as it was: its row\'s name and its row\'s cost', () => {
    const frame = staged(), one = createPlatesDrawer({ renderer } as unknown as Parameters<typeof createPlatesDrawer>[0]);
    const objects = frame.objects.filter((object) => object.part === 'platforms'), near = nearUniforms();
    for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null, near }, frame, objects, camera: {} as never } as unknown as PartPass);
    expect(dressed).toHaveLength(1);
    expect([...dressed[0].drawnIn].sort()).toEqual([...ROW_COST.iphone.low.platePasses].sort());
    expect((one.info!() as { family: string }).family).toBe('platforms');
    const first = plateAt(objects[0], frame, objects.length);
    expect(rollsAt(dressed[0].mesh, (first.widthM * PLATE.rimWidthShare) / 2)).toBe(true);
  });
});
