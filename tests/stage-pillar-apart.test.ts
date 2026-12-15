// A pillar among its neighbours (src/world/stage/index.ts, `seaChordM`, `apartTimes`, `apartFrame`; settings ROD.apart; row 629, lab).
import { expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { apartFrame, apartTimes, seaChordM } from '../src/world/stage';
import { ROD } from '../src/world/stage/settings';

// A pillar 0.1 m wide and 0.3 m tall with a whole dome; `over`: how far its top stands over the water (the sea is at ROD.inSea's level).
const at = (x: number, z = 0, over = 0.15) => ({ box: [0.1, 0.3, 0.1] as [number, number, number], values: { [ROD.roundValue]: 1 }, at: { position: [x, ROD.inSea.waterCut.levelM + over - 0.15, z] as [number, number, number], rotation: [0, 0, 0] as [number, number, number], scale: [1, 1, 1] as [number, number, number] } });

it('a pillar is whole where its nearest neighbour leaves it its width', () => {
  const row = [at(0), at(0.123), at(0.246)];
  for (const one of row) expect(apartTimes(one, row)).toBe(1);
  expect(apartTimes(row[0], [row[0]])).toBe(1);
});

it('the sea cuts a low crown small: nothing under the water, the dome\'s own chord while it is low, the whole width once the dome stands clear', () => {
  expect(seaChordM(at(0, 0, -0.01))).toBe(0);
  expect(seaChordM(at(0, 0, 0))).toBe(0);
  expect(seaChordM(at(0, 0, 0.01))).toBeCloseTo(2 * Math.sqrt(0.05 * 0.05 - 0.04 * 0.04), 12);
  expect(seaChordM(at(0, 0, 0.05))).toBeCloseTo(0.1, 12);
  expect(seaChordM(at(0, 0, 0.2))).toBeCloseTo(0.1, 12);
});

it('a low crown keeps its round form: it is not narrowed until its width at the water would in fact meet its neighbour\'s', () => {
  const low = [at(0, 0, 0.01), at(0.07, 0, 0.01)];
  for (const one of low) expect(apartTimes(one, low)).toBe(1);
  const under = [at(0, 0, -0.02), at(0.03, 0, -0.02)];
  for (const one of under) expect(apartTimes(one, under)).toBe(1);
  const higher = [at(0, 0, 0.03), at(0.07, 0, 0.03)], chord = 2 * Math.sqrt(0.05 * 0.05 - 0.02 * 0.02);
  for (const one of higher) expect(apartTimes(one, higher)).toBeCloseTo((ROD.apart.ofPitch * 0.07) / chord, 12);
  expect(0.07 - apartTimes(higher[0], higher) * chord).toBeCloseTo((1 - ROD.apart.ofPitch) * 0.07, 12);
});

it('in a close row of whole crowns the two widths take no more than the share of the way between them, so the two stand apart', () => {
  const row = [at(0), at(0.07), at(0.2)];
  expect(apartTimes(row[0], row)).toBeCloseTo((ROD.apart.ofPitch * 0.07) / 0.1, 12);
  expect(apartTimes(row[1], row)).toBeCloseTo((ROD.apart.ofPitch * 0.07) / 0.1, 12);
  expect(apartTimes(row[2], row)).toBe(1);
  const wide = (i: number) => row[i].box[0] * apartTimes(row[i], row);
  expect(0.07 - (wide(0) + wide(1)) / 2).toBeCloseTo((1 - ROD.apart.ofPitch) * 0.07, 12);
});

it('the frame is handed on as it is where no pillar is narrowed, and a narrowed pillar says it by its own scale across and through', () => {
  const pillar = (x: number): WorldObject => ({ ...at(x), id: `p${x}`, part: ROD.apart.part }) as unknown as WorldObject;
  const open = { objects: [pillar(0), pillar(0.123), pillar(0.246)] };
  expect(apartFrame(open)).toBe(open);
  const close = { objects: [pillar(0), pillar(0.07), { ...pillar(0.03), part: 'other' }] };
  const drawn = apartFrame(close), t = (ROD.apart.ofPitch * 0.07) / 0.1;
  expect(drawn.objects[0]!.at.scale[0]).toBeCloseTo(t, 12);
  expect(drawn.objects[0]!.at.scale[1]).toBe(1);
  expect(drawn.objects[0]!.at.scale[2]).toBeCloseTo(t, 12);
  expect(drawn.objects[2]).toBe(close.objects[2]);
  expect(close.objects[0]!.at.scale[0]).toBe(1);
});
