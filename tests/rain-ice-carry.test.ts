// The ice's open fall under a cloud on its way into the Map's box (Now to the Map): READ on the move, the stage's
// share of the carry is 0.5 at beat 2 and 0.84375 at beat 3, where it first says the gap. Before the mend the open
// fall stood whole to beat 3 and was cut there in one frame (21 draw calls at beat 2.5, none at beat 3); now it
// shrinks from `openFrom` to none at `fromShare`, where the fall in the gap begins from none.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { iceBoxedSize, iceOpenSize } from '../src/world/weather/ice';
import { ICE } from '../src/world/weather/settings';

describe('the ice fall on the way into the Map\'s box', () => {
  it('keeps the open fall whole at rest and to openFrom, and has none where the box begins', () => {
    expect(ICE.boxed.openFrom).toBe(0.5); expect(ICE.boxed.openFrom).toBeLessThan(ICE.boxed.fromShare);
    expect(iceOpenSize(undefined)).toBe(1); expect(iceOpenSize(0)).toBe(1); expect(iceOpenSize(ICE.boxed.openFrom)).toBe(1);
    expect(iceOpenSize(ICE.boxed.fromShare)).toBe(0); expect(iceOpenSize(1)).toBe(0);
    // Where the stage first says the gap (share 0.84375) the open fall is all but gone, and the boxed one is none: no cut.
    expect(iceOpenSize(0.84375)).toBeLessThan(0.01); expect(iceBoxedSize(0.84375)).toBe(0);
  });

  it('shrinks with no step: a 60th of the way from beat 2 to beat 3 never takes a tenth of the size', () => {
    let was = 1;
    for (let frame = 0; frame <= 60; frame += 1) {
      const now = iceOpenSize(0.5 + (0.84375 - 0.5) * (frame / 60));
      expect(now).toBeLessThanOrEqual(was); expect(was - now).toBeLessThan(0.1); was = now;
    }
  });

  it('is read by the drawer for the open fall alone, and what lies on the plate keeps its own way', () => {
    const text = readFileSync('src/world/weather/parts.ts', 'utf8');
    expect(text).toContain('box.floor == null ? iceOpenSize(object.values[RAIN.box.share]) : iceBoxedSize(object.values[RAIN.box.share])');
    expect(text).toContain('if (!(size > 0) && box.floor != null) continue;');
    expect(text).toContain('if (!(body.grown > 0) || !(size > 0)) return;');
  });
});
