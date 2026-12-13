// THE SUN'S ARCH: THE MARKS' OWN DRESS (row 490; the lead's D793 and D892 of Dec 12, 2026, a first form, the row stays open). The marks
// stood in the tube's one draw and took its lights: broken dim specks by day, tan slugs beside the sun. Held here: the arch is two
// draws that stand where the one did (the tube alone, the marks alone); the marks' dress is the rod's, clear, cut at the water, with
// its own bright lines and NO light inside; each mark's normals are turned about its own length, whole where the face looks straight
// out and not at all at the outline, so the bright line is broad on one side (the picture's: the right, at the crown) and none looks
// behind the mark (one that did caught the low sun as a warm point, cells Lc and M1 of the lab).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { LAB_ARCH_TICKS } from '../src/scenes/instruments.settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { archMarksDress, rodDress } from '../src/world/stage';
import { archBody, sliversMesh } from '../src/world/stage/geometry';
import { ARCH } from '../src/world/stage/settings';

const config = loadConfig();
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;

function arch(layout: (typeof LAYOUTS)[number]): WorldObject[] {
  const address = parseAddress('/sun?mode=capture', config);
  const format = { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final' as const, capture: true, diagnostic: null };
  return stageFrame({ address, format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config }).objects.filter((object) => object.part === ARCH.part);
}
const isMark = (one: WorldObject): boolean => typeof one.values[ARCH.tickValue] === 'number';

describe('the Sun\'s arch: the marks in a draw and a dress of their own', () => {
  it('the tube alone and the marks alone hold the whole body between them, vertex for vertex', () => {
    for (const layout of LAYOUTS) {
      const all = arch(layout), whole = archBody(all), tube = archBody(all, 'tube'), marks = archBody(all, 'marks');
      expect(all.some(isMark), layout).toBe(true);
      expect(tube.positions.length + marks.positions.length, layout).toBe(whole.positions.length);
      expect(tube.indices.length + marks.indices.length, layout).toBe(whole.indices.length);
      // Each about the same origin: the tube's vertices are the whole's first, the marks' its last, where the one draw had them.
      expect(Array.from(whole.positions.subarray(0, tube.positions.length)), layout).toEqual(Array.from(tube.positions));
      expect(Array.from(whole.positions.subarray(tube.positions.length)), layout).toEqual(Array.from(marks.positions));
    }
  });

  it('the marks\' dress is the rod\'s, clear, cut at the water, with its own bright lines and no light inside', () => {
    const radius = 0.002, dress = archMarksDress(radius);
    expect(dress).toMatchObject(rodDress(radius));
    expect(dress.clear).toBe(true);
    expect(dress.waterCut).toEqual(ARCH.waterCut);
    expect(dress).toMatchObject(ARCH.marks);
    expect(dress.inner).toBeUndefined();
    expect(Object.keys(dress).sort()).toEqual([...new Set([...Object.keys(rodDress(radius)), 'waterCut', 'clear', ...Object.keys(ARCH.marks)])].sort());
  });

  it('a mark\'s normals are turned about its length: whole at the face, none at the outline, never behind, their length kept', () => {
    const upright = { at: { position: [0, 0, 0], rotation: [0, 0, 0] }, box: [0.004, 0.02, 0.004], values: { [ARCH.tickValue]: 0, [ARCH.innerValue]: 0.003 } } as unknown as WorldObject;
    const mesh = sliversMesh([upright]), lean = (ARCH.sliver.leanDeg * Math.PI) / 180;
    // Under one radian the turn can carry no face normal past the outline; over 0 the broad side is the right of an upright mark.
    expect(lean).toBeGreaterThan(0);
    expect(lean).toBeLessThan(1);
    let front = 0, right = 0, left = 0, outline = 0;
    for (let v = 0; v < mesh.normals.length; v += 3) {
      const [nx, ny, nz] = mesh.normals.subarray(v, v + 3), round = Math.hypot(nx, nz);
      expect(Math.hypot(nx, ny, nz)).toBeCloseTo(1, 5);
      if (round < 1e-6) continue; // an end's point looks along the mark: nothing to turn
      const to = Math.atan2(nx, nz);
      if (Math.abs(Math.abs(to) - Math.PI / 2) < 1e-6) outline += 1;
      if (nz > 1e-6) { front += 1; if (nx > 1e-6) right += 1; else if (nx < -1e-6) left += 1; }
      // The turn undone gives a normal of the round body again: the angle it came from solves from + lean cos(from) = to, on the same side of the outline.
      let from = to; for (let k = 0; k < 40; k += 1) from = to - lean * Math.cos(from);
      expect(Math.sign(Math.cos(from)) === Math.sign(Math.cos(to)) || Math.abs(Math.cos(to)) < 1e-6).toBe(true);
    }
    expect(front).toBeGreaterThan(0);
    expect(outline).toBeGreaterThan(0); // the outline's normals stand in the mark's plane, as made
    expect(right).toBeGreaterThan(left); // more of the face looks right than left: the broad bright side
  });

  it('the narrow make\'s plain marks are wide enough to have a body: wider than they were, narrower than the top mark', () => {
    const { plain, top } = LAB_ARCH_TICKS.narrow;
    expect(plain[1]).toBeGreaterThan(0.0032); // 0.0032 drew about 2 px on iPhone where approved 07's small marks are about 4
    expect(plain[2]).toBeLessThan(plain[1]);
    expect(plain[1]).toBeLessThan(top[1]);
  });
});
