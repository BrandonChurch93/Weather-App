// cloud-loop (kit/03-METHOD.md part 2; laws M3 and M5): the frame after the loop's last equals frame 0.
// No graphics card here: the test asks the settings, the GLSL's text and the model in plain numbers.
import { readFileSync } from 'node:fs';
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
    // The vapour's own word for the loop's share (uVLoop: the pipeline sets it as uLoop at full motion, and at half
    // rate under the reduced word; the test below). The text reads the loop by no other word.
    const uses = (GLSL.match(/\buVLoop\b[^,;)]*/g) ?? []).map((use) => use.trim()), turns = uses.filter((use) => use !== 'uVLoop');
    expect(uses.length - turns.length).toBe(1); expect(GLSL).toContain('uVTravel, uVLoop, uVEven, uVWide; uniform'); // restated Dec 11, 2026 (order 278; old: 'uVTravel, uVLoop; uniform'): two more words of a row beside it // the one bare word is its declaration
    expect(turns.length).toBeGreaterThanOrEqual(2);
    for (const use of turns) expect(use).toMatch(/^uVLoop \* -?\d+\.0$/);
    expect(GLSL).not.toMatch(/\buLoop\b|uTime|uFrame|uSeedFrame/);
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
    const share = (bars: number) => (((bars / MOTION.loopBars) % 1) + 1) % 1; // as src/world/pipeline.ts sets uLoop, and uVLoop with it
    expect(share(MOTION.loopBars)).toBe(share(0));
    expect(share(3 * MOTION.loopBars)).toBe(share(0));
  });
  // THE REDUCED WORD (the lead's ruling of Dec 7, 2026, 2:24 PM MT; law M10): every stream of the vapour goes at half
  // rate and closes over two loops (16 beats). The word is the frame's own, the one the other seats read
  // (`frame.reducedMotion`); the drawer hands the vapour its own share of the loop (uVLoop) by it. This test draws
  // nothing: the drawer's two lines are held by their text and reckoned here as written, and the model is asked at
  // those shares. On the page the proof is the stills of the head's report.
  it('under the reduced word the share goes at half rate, is the same 16 beats later and has no step where a loop ends; without it it is the loop\'s own', () => {
    const src = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(src).toContain('envU.uVLoop.value = envU.uLoop.value = p;'); // (d) without the word: uLoop itself, so nothing moves
    expect(src).toContain('if (frame.reducedMotion === true) envU.uVLoop.value = (((frame.motionBars / (2 * MOTION.loopBars)) % 1) + 1) % 1;');
    expect(src.split('envU.uVLoop.value =').length - 1).toBe(2); // set nowhere else
    const L = MOTION.loopBars, beat = 1 / MOTION.beatsPerBar, frame = L / 480; // in bars: a loop, a beat, a frame of the capture
    const full = (bars: number) => (((bars / L) % 1) + 1) % 1, reduced = (bars: number) => (((bars / (2 * L)) % 1) + 1) % 1;
    // (a) Over one beat: half the full rate's, and not none.
    for (const bars of [0, 0.3, 1.1]) { expect(reduced(bars + beat) - reduced(bars)).toBeCloseTo((full(bars + beat) - full(bars)) / 2, 12); expect(reduced(bars + beat) - reduced(bars)).toBeGreaterThan(0); }
    // (b) 16 beats later: the same share.
    expect(2 * L * MOTION.beatsPerBar).toBe(16); expect(reduced(2 * L)).toBe(reduced(0));
    for (const bars of [0.7, 1.9, 3.2]) expect(reduced(bars + 2 * L)).toBeCloseTo(reduced(bars), 12);
    // (c) Where one loop ends (8 beats) the share steps no more than between two frames anywhere; the loop's own share wraps there.
    expect(reduced(L + frame) - reduced(L - frame)).toBeCloseTo(reduced(0.3 + frame) - reduced(0.3 - frame), 12);
    expect(full(L + frame) - full(L - frame)).toBeLessThan(0);
    // The model at those shares: the same 16 beats later; across the 8-beat seam it moves, and by no more than between two neighbouring frames elsewhere.
    const m = model(); const rnd = stream(SEED, 'cloud-reduced-test');
    let seam = 0, elsewhere = 0;
    for (let i = 0; i < 400; i++) {
      const p: Vec3 = [m.middle[0] + (rnd() - 0.5) * m.half[0], m.middle[1] + (rnd() - 0.5) * m.half[1], (rnd() - 0.5) * 0.08];
      const step = (bars: number) => Math.abs(m.density(p, reduced(bars + frame)) - m.density(p, reduced(bars - frame)));
      expect(Math.abs(m.density(p, reduced(0.7 + 2 * L)) - m.density(p, reduced(0.7)))).toBeLessThan(1e-6);
      seam = Math.max(seam, step(L));
      for (const bars of [0.3, 0.9, 1.4, 2.6, 3.1, 3.7]) elsewhere = Math.max(elsewhere, step(bars));
    }
    console.log(`cloud-loop, the reduced word: the model's largest change of density across the 8-beat seam ${seam.toExponential(2)}, between two neighbouring frames elsewhere ${elsewhere.toExponential(2)}`);
    expect(seam).toBeGreaterThan(0); expect(seam).toBeLessThanOrEqual(elsewhere);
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
