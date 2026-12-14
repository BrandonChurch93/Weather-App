// A pillar among its neighbours (src/world/stage/index.ts, `apartTimes`; settings ROD.apart; row 629, lab).
import { expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { apartFrame, apartTimes } from '../src/world/stage';
import { ROD } from '../src/world/stage/settings';

const at = (x: number, z = 0) => ({ box: [0.1, 0.3, 0.1] as [number, number, number], at: { position: [x, 0, z] as [number, number, number], rotation: [0, 0, 0] as [number, number, number], scale: [1, 1, 1] as [number, number, number] } });

it('a pillar is whole where its nearest neighbour leaves it its width', () => {
  const row = [at(0), at(0.123), at(0.246)];
  for (const one of row) expect(apartTimes(one, row)).toBe(1);
  expect(apartTimes(row[0], [row[0]])).toBe(1);
});

it('in a close row no pillar takes more than the share of the way to its nearest neighbour, so the two stand apart', () => {
  const row = [at(0), at(0.07), at(0.2)];
  expect(apartTimes(row[0], row)).toBeCloseTo((ROD.apart.ofPitch * 0.07) / 0.1, 12);
  expect(apartTimes(row[1], row)).toBeCloseTo((ROD.apart.ofPitch * 0.07) / 0.1, 12);
  expect(apartTimes(row[2], row)).toBe(1);
  const wide = (i: number) => row[i].box[0] * apartTimes(row[i], row);
  expect(0.07 - (wide(0) + wide(1)) / 2).toBeCloseTo((1 - ROD.apart.ofPitch) * 0.07, 12);
});

it('the frame is handed on as it is where no pillar is narrowed, and a narrowed pillar says it by its own scale across and through', () => {
  const pillar = (x: number): WorldObject => ({ ...at(x), id: `p${x}`, part: ROD.apart.part, values: { [ROD.roundValue]: 1 } }) as unknown as WorldObject;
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
