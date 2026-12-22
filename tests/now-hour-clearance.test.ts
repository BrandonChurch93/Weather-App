import { expect, it } from 'vitest';
import { hourClearance } from '../src/ui/frame/hourClearance';

it('clears the complete moving hour stack, not just its first line', () => {
  const line = { x: 21, y: 204, width: 175, height: 20 };
  const hour = { x: 179, y: 158, width: 43, height: 60 };
  expect(hourClearance(hour, line)).toBe(0);
  expect(hourClearance({ ...hour, y: 217 }, line)).toBe(0);
  expect(hourClearance({ ...hour, x: 197 }, line)).toBe(0);
  expect(hourClearance({ ...hour, x: 208 }, line)).toBeCloseTo(0.5);
  expect(hourClearance({ ...hour, x: 222 }, line)).toBe(1);
  expect(hourClearance({ ...hour, y: 250 }, line)).toBe(1);
});

it('feathers the moving gap continuously and identically at capture scales', () => {
  const sweep = (scale: number) => Array.from({ length: 113 }, (_, i) => {
    const x = (100 + i) * scale;
    return hourClearance(
      { x, y: 220 * scale, width: 40 * scale, height: 41 * scale },
      { x: 10 * scale, y: 210 * scale, width: 150 * scale, height: 20 * scale },
    );
  });
  const forward = sweep(1);
  expect(forward).toEqual(sweep(2));
  expect(forward).toEqual([...forward].sort((a, b) => a - b));
  expect(forward.some(v => v > 0 && v < 1)).toBe(true);
  expect(Math.max(...forward.slice(1).map((v, i) => v - forward[i]!))).toBeLessThan(0.08);
});
