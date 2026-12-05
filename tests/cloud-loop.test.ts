// cloud-loop (kit/03-METHOD.md part 2; laws M3 and M5): the frame after the loop's last equals frame 0.
// No graphics card here: the test asks the settings, the GLSL's text and the model in plain numbers.
import { describe, expect, it } from 'vitest';
import { VAPOUR as GLSL } from '../src/world/glass/vapour';
import { VAPOUR } from '../src/world/vapour/settings';
import { MOTION } from '../src/world/shared/motion';
import { stream } from '../src/world/shared/seed';
import { box, model, SEED } from './cloud-shared';
import type { Vec3 } from '../src/world/vapour/model';

describe('cloud-loop', () => {
  it('every travel of a read place is a whole number of tiles or waves a loop', () => {
    for (const w of VAPOUR.flow) { expect(Number.isInteger(w.turns)).toBe(true); expect(Number.isInteger(w.strokes)).toBe(true); }
    expect(Number.isInteger(VAPOUR.riseTiles)).toBe(true);
    expect(Number.isInteger(VAPOUR.crossTiles)).toBe(true);
    expect(VAPOUR.riseTiles !== 0 || VAPOUR.crossTiles !== 0).toBe(true); // it moves (law M1)
  });
  it('the GLSL reads the loop only as a whole number of turns of it', () => {
    const uses = GLSL.match(/uLoop[^,;)]*/g) ?? [];
    expect(uses.length).toBeGreaterThanOrEqual(4);
    for (const use of uses) expect(use.trim()).toMatch(/^uLoop \* -?\d+\.0$/);
    expect(GLSL).not.toMatch(/uTime|uFrame|uSeedFrame/);
  });
  it('the loop share the drawer sets is the same at frame 0 and 2 bars later', () => {
    const share = (bars: number) => (((bars / MOTION.loopBars) % 1) + 1) % 1; // as src/world/pipeline.ts sets uLoop
    expect(share(MOTION.loopBars)).toBe(share(0));
    expect(share(3 * MOTION.loopBars)).toBe(share(0));
  });
  it('the model: the density one loop later equals the density now, and half a loop later it does not', () => {
    const m = model(); const rnd = stream(SEED, 'cloud-loop-test');
    let moved = 0, full = 0;
    for (let i = 0; i < 400; i++) {
      const p: Vec3 = [m.middle[0] + (rnd() - 0.5) * m.half[0], m.middle[1] + (rnd() - 0.5) * m.half[1], (rnd() - 0.5) * 0.08];
      const share = rnd();
      const now = m.density(p, share), later = m.density(p, share + 1), half = m.density(p, share + 0.5);
      expect(Math.abs(later - now)).toBeLessThan(1e-6);
      expect(Math.abs(m.density(p, 1) - m.density(p, 0))).toBeLessThan(1e-6);
      if (now > 0.01) full++;
      if (Math.abs(half - now) > 0.01) moved++;
    }
    expect(full).toBeGreaterThan(40);
    expect(moved).toBeGreaterThan(20);
    expect(box.x1).toBeGreaterThan(box.x0);
  });
  it.todo('drawn: frame 0 and the frame 2 bars later are the same picture, pixel for pixel (waits for a test that draws through the pipeline on a graphics card; npm run determinism draws each frame twice today, not the loop\'s two ends)');
});
