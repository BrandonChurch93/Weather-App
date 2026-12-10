// The type's sizes inside a move between two layouts (src/ui/type/ease.ts; fault 340): no step where the layout
// flips, the layout at rest at the move's end, and every property one the CSS on disk reads.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from './helpers';
import { easedSize, easedType, sizeProperty, typeScale, type TypeSide } from '../src/ui/type/ease';
import { TYPE_ROLE_NAMES, TYPE_ROLES } from '../src/ui/type/roles';

const css = readFileSync(join(ROOT, 'src/ui/type/type.module.css'), 'utf8');
// The four steps at the frame the layout flips (src/ui/layout/layout.ts: iPhone under 931 px wide, Desktop from 1300,
// 24 px of give), with the scale each layout has on that frame.
const STEPS: Record<string, [TypeSide, TypeSide]> = {
  'iPhone to iPad': [{ layout: 'iphone', s: 1 }, { layout: 'ipad', s: 955 / 1194 }],
  'iPad to Desktop': [{ layout: 'ipad', s: 808 / 834 }, { layout: 'desktop', s: 1324 / 1408 }],
  'Desktop to iPad': [{ layout: 'desktop', s: 1276 / 1408 }, { layout: 'ipad', s: 818 / 834 }],
  'iPad to iPhone': [{ layout: 'ipad', s: 907 / 1194 }, { layout: 'iphone', s: 1 }],
};
const drawn = (value: number, side: TypeSide): number => value * typeScale(side.layout, side.s);

describe('the type eased between two layouts', () => {
  for (const [name, [left, arrived]] of Object.entries(STEPS)) {
    it(`${name}: share 0 draws the px the layout left drew`, () => {
      const worn = easedType(left, arrived, 0);
      for (const role of TYPE_ROLE_NAMES) {
        expect(drawn(worn[sizeProperty(role)]!, arrived)).toBeCloseTo(drawn(TYPE_ROLES[role].size[left.layout], left), 9);
      }
    });
    it(`${name}: share 1 is the layout at rest, with nothing worn`, () => {
      expect(easedType(left, arrived, 1)).toEqual({});
      for (const role of TYPE_ROLE_NAMES) {
        expect(easedSize(TYPE_ROLES[role].size[left.layout], TYPE_ROLES[role].size[arrived.layout], left, arrived, 1)).toBe(TYPE_ROLES[role].size[arrived.layout]);
      }
    });
    it(`${name}: no size steps more than a twentieth of a px between two frames of 155`, () => {
      let most = 0;
      for (const role of TYPE_ROLE_NAMES) {
        let before = drawn(TYPE_ROLES[role].size[left.layout], left);
        for (let frame = 0; frame <= 155; frame += 1) {
          const worn = easedType(left, arrived, frame / 155)[sizeProperty(role)] ?? TYPE_ROLES[role].size[arrived.layout];
          const now = drawn(worn, arrived);
          most = Math.max(most, Math.abs(now - before));
          before = now;
        }
        // The last frame lands on the table's own px.
        expect(before).toBeCloseTo(drawn(TYPE_ROLES[role].size[arrived.layout], arrived), 9);
      }
      // The hero numeral goes 112 to 131 px over the move iPhone to iPad: 0.13 px a frame at the most.
      expect(most).toBeLessThan(0.2);
    });
  }
  it('one way: with the arriving layout\'s rest given, every size goes straight between its px at the two rests, whatever the scale of the instant', () => {
    // iPhone at its rest (1) to iPad at its rest (1), drawn in iPad's layout at a third of its frame on the way.
    const left: TypeSide = { layout: 'iphone', s: 1 };
    for (const s of [0.33, 0.6, 1]) {
      const arrived: TypeSide = { layout: 'ipad', s, rest: 1 };
      for (const role of TYPE_ROLE_NAMES) {
        const from = TYPE_ROLES[role].size.iphone, to = TYPE_ROLES[role].size.ipad;
        for (const share of [0, 0.25, 0.5, 0.75]) {
          const px = drawn(easedType(left, arrived, share)[sizeProperty(role)]!, arrived);
          expect(px).toBeCloseTo(from + (to - from) * share, 9);
          expect(px).toBeGreaterThanOrEqual(Math.min(from, to) - 1e-9);
        }
      }
    }
    // Left out, the numbers of before: the scale of the instant on both sides.
    expect(easedSize(15, 17, left, { layout: 'ipad', s: 0.5 }, 0.5)).toBeCloseTo((15 + (17 * 0.5 - 15) * 0.5) / 0.5, 12);
  });
  it('wears only properties the CSS on disk reads', () => {
    const worn = easedType({ layout: 'iphone', s: 1 }, { layout: 'ipad', s: 0.8 }, 0.5);
    for (const property of Object.keys(worn)) expect(css, property).toContain(`${property}:`);
    expect(Object.keys(worn).length).toBeGreaterThan(TYPE_ROLE_NAMES.length);
  });
  it('one layout on both sides wears nothing', () => {
    expect(easedType({ layout: 'ipad', s: 0.9 }, { layout: 'ipad', s: 1 }, 0.3)).toEqual({});
  });
});
