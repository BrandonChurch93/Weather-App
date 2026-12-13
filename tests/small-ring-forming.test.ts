import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { boxForm } from '../src/world/small/index';
import { BOX_FADE } from '../src/world/small/settings';

// Fault 374 (This Week back to Now, Desktop, rain): the hours list's boxes were drawn without their grown ring on
// every frame of the move and with it on the frame the move ended, so each drop's soft outline arrived in one frame.
// Held on the text, as the ring itself is (tests/glass-dress.test.ts): the drawn proof is the frames 228 to 241.
describe('the grown ring of a forming body', () => {
  const dress = readFileSync(join(__dirname, '..', 'src', 'world', 'glass', 'dress.ts'), 'utf8');

  it('reaches by how far the body has formed, never skipped until the body is whole', () => {
    expect(dress).not.toContain('if (forming.glass < 1 || forming.opacity < 1) return true;');
    expect(dress).toContain('const reachPx = ringPx * Math.min(forming.glass, forming.opacity);');
    expect(dress).toContain('if (reachPx <= 0) return true;');
    expect(dress).toContain('ringShift.value.set((2 * x * reachPx) / size.x, (2 * y * reachPx) / size.y);');
  });

  it('is handed a share with no step at the end of a move: the box forms evenly to whole', () => {
    const reach = (phase: number): number => { const [glass, , opacity] = boxForm(phase); return Math.min(glass, opacity); };
    const split = BOX_FADE.cloud.split, steps = 240;
    expect(reach(0)).toBe(0);
    expect(reach(split)).toBe(0);
    expect(reach(1)).toBe(1);
    let most = 0;
    for (let n = 1; n <= steps; n += 1) most = Math.max(most, reach(n / steps) - reach((n - 1) / steps));
    expect(most).toBeLessThanOrEqual(1 / (steps * (1 - split)) + 1e-9);
  });
});
