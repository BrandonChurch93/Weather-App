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
  it('every turn of a loop is a whole number, and the carrying moves', () => {
    for (const n of [VAPOUR.phaseTurns, VAPOUR.jitterTurns]) expect(Number.isInteger(n)).toBe(true);
    expect(VAPOUR.phaseTurns).toBeGreaterThanOrEqual(1);
    expect(VAPOUR.rolls.length).toBeGreaterThanOrEqual(2);
    for (const roll of VAPOUR.rolls) expect(Math.abs(roll[3])).toBeGreaterThan(0); // it moves (law M1)
    expect(VAPOUR.rolls[0][3] * VAPOUR.rolls[1][3]).toBeLessThan(0); // the two large rolls turn against each other: up the middle, down the walls
  });
  it('the GLSL reads the loop only as a whole number of turns of it', () => {
    const uses = GLSL.match(/uLoop[^,;)]*/g) ?? [];
    expect(uses.length).toBeGreaterThanOrEqual(2);
    for (const use of uses) expect(use.trim()).toMatch(/^uLoop \* -?\d+\.0$/);
    expect(GLSL).not.toMatch(/uTime|uFrame|uSeedFrame/);
  });
  it('the model: the carrying flow has no divergence, and over the mass it travels at 10 to 20 mm/s (MOTION 2.4)', () => {
    const m = model(); const rnd = stream(SEED, 'cloud-flow-test'); const e = 1e-4;
    let worst = 0, sum = 0, n = 0;
    for (let i = 0; i < 4000; i++) {
      const u: Vec3 = [(rnd() - 0.5) * 1.8, (rnd() - 0.5) * 1.8, (rnd() - 0.5) * 0.4];
      const dx = (m.vel([u[0] + e, u[1], u[2]])[0] - m.vel([u[0] - e, u[1], u[2]])[0]) / (2 * e * m.half[0]);
      const dy = (m.vel([u[0], u[1] + e, u[2]])[1] - m.vel([u[0], u[1] - e, u[2]])[1]) / (2 * e * m.half[1]);
      worst = Math.max(worst, Math.abs(dx + dy));
      const p: Vec3 = [m.middle[0] + u[0] * m.half[0], m.middle[1] + u[1] * m.half[1], m.middle[2] + u[2] * m.half[2]];
      if (m.density(p, 0.3) > 0.5 * VAPOUR.haze) { /* over the mass: at least half the haze the body carries */ const v = m.vel(u); sum += Math.hypot(v[0], v[1]); n++; }
    }
    expect(worst).toBeLessThan(1e-6); // per second: nothing is made or lost, so no edge is torn
    expect(n).toBeGreaterThan(100);
    const mms = (1000 * sum) / n;
    console.log(`cloud-loop, the model: mean speed of the carrying over the mass ${mms.toFixed(1)} mm/s at ${n} places; largest divergence ${worst.toExponential(1)} a second`);
    expect(mms).toBeGreaterThanOrEqual(10);
    expect(mms).toBeLessThanOrEqual(20);
  });
  it('the loop share the drawer sets is the same at frame 0 and 2 bars later', () => {
    const share = (bars: number) => (((bars / MOTION.loopBars) % 1) + 1) % 1; // as src/world/pipeline.ts sets uLoop
    expect(share(MOTION.loopBars)).toBe(share(0));
    expect(share(3 * MOTION.loopBars)).toBe(share(0));
  });
  it('the model: the density one loop later equals the density now, and a quarter of a loop later it does not', () => {
    const m = model(); const rnd = stream(SEED, 'cloud-loop-test');
    let moved = 0, full = 0;
    for (let i = 0; i < 400; i++) {
      const p: Vec3 = [m.middle[0] + (rnd() - 0.5) * m.half[0], m.middle[1] + (rnd() - 0.5) * m.half[1], (rnd() - 0.5) * 0.08];
      const share = rnd();
      const now = m.density(p, share), later = m.density(p, share + 1), half = m.density(p, share + 0.25); // the two phases of the carrying are half a loop apart, so the inside's turn returns each half loop too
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
