// The plates under the jars of Places (src/world/land/dome-plates.ts; kit/spec/MOTION.md 7.5, approved 16): the family's
// plate maker by import, asked by the part's name. Held here: where a jar's plate lies (the stage's box, lowered by the
// stage's share, still at every motion time: "Domes do not `hover`"), its top by the thin plate's roll, that the part
// has a drawer which draws the layout's steps a place (two on Desktop and iPad, one on iPhone), and that the file makes
// no form, dress or text of its own.
// The plates' drawer by another row's name is the family's to hold (tests/family-plates-row.test.ts).
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

const dressed: { triangles: number; draws: number }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  // A dress that writes down that it was made and drawn: no GL is needed to count.
  return { ...real, dressGlass: (_renderer: unknown, mesh: { indices: ArrayLike<number> }) => {
    const one = { triangles: mesh.indices.length / 3, draws: 0 };
    dressed.push(one);
    return { draw: () => { one.draws += 1; return true; }, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, warmBuffers: () => false, dispose() {} };
  } };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { PLATE_PART_DRAUGHT_SHARE } from '../src/scenes/plates';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { builtParts, type PartPass } from '../src/world';
import { plateMesh, plateTop } from '../src/world/family/geometry';
import { PLATE_THIN } from '../src/world/family/settings';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { DOME_BASE, DOME_COST, DOME_PLATES, domeCost, domePlateAt, domePlatesPart } from '../src/world/land/dome-plates';
import { nearUniforms } from '../src/world/light/bodies';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
/** Places as the stage lays it, live, at a layout, a level and a motion time. */
function staged(layout: (typeof LAYOUTS)[number], tier = 'high', motionBars = 0) {
  const address = parseAddress('/places', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier, capture: false, diagnostic: null };
  return stageFrame({ address, format: format as never, motionBars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config });
}

describe('the plates under the jars of Places', () => {
  it('the base is the layout\'s steps in the stage\'s box: on Desktop and iPad the foot under and the narrower step seated on its floor, on iPhone the foot alone, each lowered by the stage\'s share, with no tip; each top is the thin plate\'s', () => {
    for (const layout of LAYOUTS) {
      const frame = staged(layout), plates = frame.objects.filter((object) => object.part === DOME_PLATES);
      expect(plates.length, layout).toBeGreaterThan(0);
      for (const plate of plates) {
        const foot = domePlateAt(false)(plate, frame, plates.length), step = domePlateAt(true)(plate, frame, plates.length);
        const widthM = plate.box[0] * plate.at.scale[0], thickM = plate.box[1] * plate.at.scale[1], sunk = plate.at.position[1] - PLATE_PART_DRAUGHT_SHARE[DOME_PLATES]! * thickM;
        for (const at of [foot, step]) {
          expect([at.x, at.z, at.tipDeg]).toEqual([plate.at.position[0], plate.at.position[2], 0]);
          expect(at.topY).toBe(at.y + plateTop(at.widthM, at.thickM, PLATE_THIN.rimMostThickShare).dish);
          expect(at.restTopY).toBe(at.topY);
          // The top lies inside the plate: over its middle, not over its crown.
          expect(at.topY).toBeGreaterThan(at.y);
          expect(at.topY).toBeLessThanOrEqual(at.y + at.thickM / 2);
        }
        expect(foot.y - foot.thickM / 2).toBeCloseTo(sunk - thickM / 2, 12);
        if (DOME_BASE.steps[layout] === 1) {
          // One step: the foot alone fills the box.
          expect([foot.widthM, foot.thickM]).toEqual([widthM, thickM]);
          continue;
        }
        // Two steps: the foot fills the box's width and its own share of the height; the step's top is the box's.
        expect([foot.widthM, step.widthM]).toEqual([widthM, widthM * DOME_BASE.stepWidthShare]);
        expect(foot.thickM).toBeCloseTo(thickM * (1 - DOME_BASE.stepThickShare), 12);
        expect(step.y + step.thickM / 2).toBeCloseTo(sunk + thickM / 2, 12);
        // The step is seated: it stands on the foot's dished floor, under the level of the foot's lip, with no air between.
        const floor = foot.y + plateTop(foot.widthM, foot.thickM, PLATE_THIN.rimMostThickShare).floor;
        expect(step.y - step.thickM / 2).toBeCloseTo(floor, 12);
        expect(floor).toBeLessThan(foot.y + foot.thickM / 2);
      }
    }
  });

  it('a plate stands still: the same place at every motion time, in any wind', () => {
    for (const layout of LAYOUTS) {
      const frame = staged(layout), plates = frame.objects.filter((object) => object.part === DOME_PLATES);
      for (const motionBars of [0.25, 1.5, 7.3]) {
        const later = staged(layout, 'high', motionBars), windy = { ...later, air: { ...later.air, windMph: 40, windFromDeg: 135 } } as typeof later;
        const moved = windy.objects.filter((object) => object.part === DOME_PLATES);
        for (const upper of [false, true]) expect(moved.map((plate) => domePlateAt(upper)(plate, windy, moved.length))).toEqual(plates.map((plate) => domePlateAt(upper)(plate, frame, plates.length)));
      }
    }
  });

  it('the part has a drawer: the layout\'s steps a place, thin plates turned as the level says and drawn in the level\'s passes (never the glass-back; no mirror at low), and the readout counts them', () => {
    expect(builtParts()).toContain(DOME_PLATES);
    for (const layout of LAYOUTS) for (const tier of ['low', 'medium', 'high'] as const) {
      const frame = staged(layout, tier), objects = frame.objects.filter((object) => object.part === DOME_PLATES);
      const near = nearUniforms();
      dressed.length = 0;
      const drawer = domePlatesPart({ renderer: {} } as unknown as Parameters<typeof domePlatesPart>[0]);
      for (const name of GLASS_PASSES) drawer.draw({ name, mirrored: false, shared: { behind: null, mirror: null, light: null, near }, frame, objects, camera: {} as never } as unknown as PartPass);
      const count = DOME_BASE.steps[layout];
      const cost = DOME_COST[tier];
      const steps = [false, true].slice(0, count).map((upper) => domePlateAt(upper)(objects[0]!, frame, objects.length)).map((at) => plateMesh(at.widthM, at.thickM, { ...PLATE_THIN, ...('plate' in cost ? cost.plate : {}) }).indices.length / 3);
      // The readout counts what is drawn: the layout's steps for each place, each a plate of the same turn.
      expect(drawer.info!(), `${layout} ${tier}`).toEqual({ family: DOME_PLATES, plates: count * objects.length, trianglesEach: steps[0], drawsEach: 1 });
      // Plates of one size share one dress: one for the feet, one for the steps; every plate is drawn in each of the level's passes.
      expect(dressed.map((one) => one.triangles).sort()).toEqual([...steps].sort());
      expect(dressed.reduce((sum, one) => sum + one.draws, 0)).toBe(count * objects.length * cost.platePasses.length);
      drawer.dispose?.();
    }
  });

  it('the level\'s cost: the whole turn at high, 48/4/10 at medium, 40/3/8 at low; the glass-back in no level, the mirror out at low; a capture and a film as high', () => {
    expect(DOME_COST.high).toEqual({ platePasses: ['mirror', 'glass'] });
    expect(DOME_COST.medium).toEqual({ plate: { steps: 48, arcSteps: 4, rimSteps: 10 }, platePasses: ['mirror', 'glass'] });
    expect(DOME_COST.low).toEqual({ plate: { steps: 40, arcSteps: 3, rimSteps: 8 }, platePasses: ['glass'] });
    for (const row of Object.values(DOME_COST)) for (const pass of row.platePasses) expect(GLASS_PASSES).toContain(pass);
    const format = staged('desktop').format;
    // The same object for the same level each time: the door asks at every level and dresses each turn once.
    for (const tier of ['low', 'medium', 'high'] as const) expect(domeCost({ ...format, tier })).toBe(DOME_COST[tier]);
    expect(domeCost({ ...format, tier: 'final' })).toBe(DOME_COST.high);
    expect(domeCost({ ...format, tier: 'low', capture: true })).toBe(DOME_COST.high);
  });

  it('the file holds no form, dress or text of its own: the family\'s maker by import, the stage\'s share by import', () => {
    const text = readFileSync('src/world/land/dome-plates.ts', 'utf8');
    expect(text).toMatch(/import \{ createPlatesDrawer, type plateAt, type PlatesCost \} from '\.\.\/family'/);
    expect(text).toMatch(/import \{ PLATE_PART_DRAUGHT_SHARE \} from '\.\.\/\.\.\/scenes\/plates'/);
    expect(text).toMatch(/createPlatesDrawer\(context, DOME_PLATES, domePlateAt\(upper\), domeCost\)/);
    expect(text).not.toMatch(/glsl|gl_Position|gl_FragColor|ShaderMaterial|dressGlass|lathe|plateMesh|BufferGeometry|new Mesh/);
  });
});
