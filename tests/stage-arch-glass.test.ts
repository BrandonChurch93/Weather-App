// The Sun's arch: dark clear glass, and a collar at each foot (row 490; the lead's D951 of Dec 13, 2026: the first body's sheet showed
// pale flat slabs where approved 07 has clear dark glass feet). The tube is no longer held clear: it bends little, darkens what is seen
// through it by its own thickness, and wears warm lines at its outline and its inner wall. At each foot a short flared collar of dark
// glass stands round it at the water. All of it is the glass's own words (src/world/glass/dress.ts, not touched) and one new mesh.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { GLASS } from '../src/world/glass/settings';
import { ARCH_LIGHTS } from '../src/world/small/settings';
import { archDress, archFootDress, rodDress } from '../src/world/stage';
import { archBody, archFoot } from '../src/world/stage/geometry';
import { ARCH } from '../src/world/stage/settings';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;

function arch(layout: (typeof LAYOUTS)[number]): WorldObject[] {
  const address = parseAddress('/sun?mode=capture', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
  return stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config }).objects.filter((object) => object.part === ARCH.part);
}
const isMark = (one: WorldObject): boolean => typeof one.values[ARCH.tickValue] === 'number';

describe('the Sun\'s arch: dark clear glass', () => {
  const radius = 0.04385, dress = archDress(radius);

  it('the tube wears the body\'s words over the rod\'s, cut at the water, the lights\' colour inside, and nothing more', () => {
    expect(dress).toMatchObject(rodDress(radius));
    expect(dress).toMatchObject(ARCH.body);
    expect(dress.waterCut).toEqual(ARCH.waterCut);
    expect(dress.inner).toEqual({ own: ARCH_LIGHTS.rgb });
    expect(Object.keys(dress).sort()).toEqual([...Object.keys(rodDress(radius)), 'waterCut', ...Object.keys(ARCH.body), 'inner'].sort());
  });

  it('it is not held clear: a clear body full of soft light was the pale slab', () => {
    expect('clear' in dress).toBe(false);
    expect('clear' in ARCH.body).toBe(false);
    expect(ARCH.body.blur).toBeLessThanOrEqual(0.2);
  });

  it('it bends little, so the sea shows through the feet: more than air, less than the glass\'s own', () => {
    expect(ARCH.body.ior).toBeGreaterThan(1);
    expect(ARCH.body.ior).toBeLessThan(GLASS.ior);
  });

  it('its dark is a blue dark: it takes the red most and the blue least, and something of each', () => {
    const [red, green, blue] = ARCH.body.absorbPerM;
    expect(red).toBeGreaterThan(green);
    expect(green).toBeGreaterThan(blue);
    expect(blue).toBeGreaterThan(0);
  });

  it('its lines are warm, the far outline\'s as the near, with an inner wall\'s line inside the outline', () => {
    const [red, green, blue] = ARCH.body.rimTint;
    expect(red).toBeGreaterThan(green);
    expect(green).toBeGreaterThan(blue);
    expect([...ARCH.body.rimFar.rgb]).toEqual([...ARCH.body.rimTint]);
    expect(ARCH.body.tube.inShare).toBeGreaterThan(0);
    expect(ARCH.body.tube.inShare).toBeLessThan(0.5);
    expect(ARCH.body.tube.amount).toBeGreaterThan(0);
  });

  it('the line on the Sun\'s side stays under the amount that burnt the crown white at 1:00 PM', () => {
    expect(ARCH.body.rimLit).toBeGreaterThan(0);
    expect(ARCH.body.rimLit).toBeLessThan(1);
  });
});

describe('the Sun\'s arch: a collar of dark glass at each foot', () => {
  it('the collars\' dress is the rod\'s, cut at the water, dark, with no light inside and not held clear', () => {
    const radius = 0.04, dress = archFootDress(radius);
    expect(dress).toMatchObject(rodDress(radius));
    expect(dress).toMatchObject(ARCH.foot.dress);
    expect(dress.waterCut).toEqual(ARCH.waterCut);
    expect('inner' in dress).toBe(false);
    expect('clear' in dress).toBe(false);
    for (let channel = 0; channel < 3; channel += 1) expect(ARCH.foot.dress.absorbPerM[channel], String(channel)).toBeGreaterThan(ARCH.body.absorbPerM[channel]);
  });

  it('two collars on each size, one at each end of the tube, and the whole body is as it was without them', () => {
    for (const layout of LAYOUTS) {
      const all = arch(layout), pieces = all.filter((one) => !isMark(one)), feet = archBody(all, 'feet');
      const one = archFoot(pieces[0], -1), other = archFoot(pieces[pieces.length - 1], 1);
      expect(feet.positions.length, layout).toBe(one.positions.length + other.positions.length);
      expect(feet.indices.length, layout).toBe(one.indices.length + other.indices.length);
      expect(archBody(all).positions.length, layout).toBe(archBody(all, 'tube').positions.length + archBody(all, 'marks').positions.length);
      // Each about its own piece's place: the two stand as far apart as the tube's two ends.
      const half = one.positions.length, mean = (from: number, to: number): number => { let sum = 0; for (let at = from; at < to; at += 3) sum += feet.positions[at]; return sum / ((to - from) / 3); };
      expect(mean(half, feet.positions.length) - mean(0, half), layout).toBeCloseTo(pieces[pieces.length - 1].at.position[0] - pieces[0].at.position[0], 2);
      expect(Math.abs(pieces[pieces.length - 1].at.position[0] - pieces[0].at.position[0]), layout).toBeGreaterThan(0.5);
    }
  });

  it('each stands across the water, at least as tall over it as under, wider than the tube, widest at the water, closed within a tube\'s width', () => {
    for (const layout of LAYOUTS) {
      const all = arch(layout), pieces = all.filter((one) => !isMark(one));
      for (const [piece, outer] of [[pieces[0], -1], [pieces[pieces.length - 1], 1]] as const) {
        const mesh = archFoot(piece, outer), tube = piece.box[1], level = ARCH.waterCut.levelM - piece.at.position[1];
        // Its first vertex is the lower end's tip, on its own upright line.
        const middle = mesh.positions[0];
        let low = Infinity, high = -Infinity, widestAt = 0, widest = 0;
        for (let at = 0; at < mesh.positions.length; at += 3) {
          const out = Math.hypot(mesh.positions[at] - middle, mesh.positions[at + 2]), y = mesh.positions[at + 1];
          low = Math.min(low, y); high = Math.max(high, y);
          if (out > widest) { widest = out; widestAt = y; }
        }
        expect(widest, layout).toBeCloseTo((tube / 2) * (ARCH.foot.wide + ARCH.foot.flare), 5);
        expect(widest, layout).toBeGreaterThan(tube / 2);
        expect(widestAt, layout).toBeCloseTo(level, 5);
        expect(high - level, layout).toBeGreaterThanOrEqual(tube * ARCH.foot.tall);
        expect(level - low, layout).toBeGreaterThanOrEqual(tube * ARCH.foot.tall);
        // Its round end over the water stands inside the tube and ends within a tube's width of the water.
        expect(high - level, layout).toBeLessThan(tube);
        // It stands where the tube goes into the water: on the piece's own line, at the water's level.
        const turn = (piece.at.rotation[2] * Math.PI) / 180;
        expect(Math.abs(middle * Math.sin(turn) - level * Math.cos(turn)), layout).toBeLessThan(tube * 0.02);
      }
    }
  });
});
