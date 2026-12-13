// A pillar's dome is cut by its size (row 374's strip, Dec 13, 2026: at frame 90 of Now to This Week, the camera close, the
// dome showed the five flat faces of the rod's small rounding). Held here: a whole dome has as many more points as it is
// larger than the rod's own rounding, at every shape; no face of it stands further off the true round than a named share of
// its radius; the rod's own top is cut as it was. And the glass's cut at the water, which the pillar wears, holds its soft edge
// on the dome's thin faces seen edge on (MEASURED on the lab dd4d6d33, iPad's box at 1 to 1, frame 90: a dotted line of about 5 px
// stood under the waterline beside the second crown; none with the hold), in the eye's text and in the sea's image's, as a word
// of the pillar's own dress: no other cut body's text changes (the glass's owner's ruling of 4:41 AM MT, Dec 13).
import { describe, expect, it } from 'vitest';
import { glassFrag } from '../src/world/glass/shaders';
import { rodMesh, rodProfile, triangles } from '../src/world/stage/geometry';
import { ARCH_SUN } from '../src/world/family/settings';
import { ARCH, ROD } from '../src/world/stage/settings';

const SHAPES = [['whole', ROD], ['fewer', ROD.less.fewer], ['fewest', ROD.less.fewest]] as const;
/** The most a flat face of the dome may stand inside the true round, as a share of the dome's radius, at each shape. */
const FLAT_MOST = { whole: 0.0015, fewer: 0.004, fewest: 0.009 } as const;
const RADIUS = 0.05, HEIGHT = 0.4;

/** The dome's points of a profile: those over the straight rod, with the last point of the straight rod before them. */
const domeOf = (profile: readonly (readonly [number, number])[]) => profile.filter(([, y]) => y >= HEIGHT / 2 - RADIUS - 1e-9);

describe('the pillar\'s dome', () => {
  it('is cut in as many more points than the rod\'s own rounding as it is larger, at every shape', () => {
    for (const [, shape] of SHAPES) {
      const steps = Math.ceil(shape.roundSteps / ROD.topRoundShare);
      // From the dome's first ring to its pole: one point a step and the pole.
      expect(domeOf(rodProfile(RADIUS, HEIGHT, [], shape, 1))).toHaveLength(steps + 1);
      expect(steps).toBeGreaterThanOrEqual(2 * shape.roundSteps);
    }
  });

  it('every point lies on the round, and no face stands further inside it than the shape\'s share of the radius', () => {
    for (const [name, shape] of SHAPES) {
      const dome = domeOf(rodProfile(RADIUS, HEIGHT, [], shape, 1));
      let flat = 0;
      for (let k = 0; k < dome.length; k += 1) {
        const [r, y] = dome[k], over = y - (HEIGHT / 2 - RADIUS);
        expect(Math.hypot(r, over)).toBeCloseTo(RADIUS, 9);
        if (k === 0) continue;
        const [r0, y0] = dome[k - 1];
        flat = Math.max(flat, 1 - Math.hypot((r + r0) / 2, (y + y0) / 2 - (HEIGHT / 2 - RADIUS)) / RADIUS);
      }
      expect(flat, name).toBeLessThan(FLAT_MOST[name]);
      expect(flat, name).toBeGreaterThan(0);
    }
  });

  it('leaves the rod\'s own top as it was: the same points at every shape, with a mark and with none', () => {
    for (const [, shape] of SHAPES) {
      // The lower pole, the foot's rounding, the top's rounding, the upper pole.
      expect(rodProfile(RADIUS, HEIGHT, [], shape)).toHaveLength(2 * (shape.roundSteps + 1) + 2);
      expect(rodProfile(RADIUS, HEIGHT, [0.5], shape)).toHaveLength(2 * (shape.roundSteps + 1) + 2 + shape.collarSteps + 1);
      expect(rodProfile(RADIUS, HEIGHT, [], shape, ROD.topRoundShare)).toEqual(rodProfile(RADIUS, HEIGHT, [], shape));
    }
    expect(SHAPES.map(([, shape]) => triangles(rodMesh(RADIUS, HEIGHT, [], shape)))).toEqual([960, 384, 192]);
  });

  it('the pillar\'s cut at the water holds its soft edge to two pixels\' width where a face is seen edge on, and no other cut body\'s text has it', () => {
    const { heldPx } = ROD.inSea.waterCut;
    expect(heldPx).toBe(2);
    for (const pass of ['eye', 'mirror'] as const) {
      const held = glassFrag(1, false, 'solid', false, { waterCut: pass, waterCutHeld: heldPx });
      expect(held).toContain('float wcPixelM = length(wcStep - wcSight * dot(wcStep, wcSight));');
      expect(held).toContain('max(min(fwidth(vWp.y), 2.0 * wcPixelM) * uWaterCut.y, 1e-6)');
      // A cut that names no hold (the arch, the Sun page's sun, the Map's land, the storm) is the text it was.
      const plain = glassFrag(1, false, 'solid', false, { waterCut: pass });
      expect(plain).not.toContain('wcPixelM');
      expect(plain).toContain('max(fwidth(vWp.y) * uWaterCut.y, 1e-6)');
    }
    expect(ARCH.waterCut).toEqual({ levelM: 0, softPx: 1 });
    expect(ARCH_SUN.waterCut).toEqual({ levelM: 0, softPx: 1 });
  });
});
