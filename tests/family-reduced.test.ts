// The family under the frame's reduced-motion word (kit/spec/MOTION.md 2.5 and 7.2, law M10; the lead's order of
// Dec 5, 2026, 1:20 PM MT): the word comes on the frame (`WorldFrame.reducedMotion`, filled by the stage from the
// runtime), never from a constant here. With it true a plate rises and tips at half size and no icon hovers (no wave
// crosses the row); with it false every number is the one the full motion gives, to the bit.
import { describe, expect, it } from 'vitest';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { plateAt, sunLights } from '../src/world/family';
import { hoverLift, loopAt, plateMove, upwindSteps } from '../src/world/family/motion';
import { MOTION } from '../src/world/shared/motion';
import { ICON, PLATE } from '../src/world/family/settings';

const W = 0.12, T = 0.012, MPH = 12, CODES = ['I01', 'I12', 'I01', 'I03', 'I17', 'I12', 'I03'];
const object = (id: string, part: string, x: number, values: Record<string, unknown>, box: [number, number, number]) => ({ id, part, at: { position: [x, 0.02, -1], scale: [1, 1, 1] }, box, values });
const frame = (reducedMotion: boolean, loop: number): WorldFrame => ({
  motionBars: MOTION.loopBars * loop, reducedMotion, format: { layout: 'desktop' }, air: { windFromDeg: 0, windMph: MPH }, camera: { position: [0, 0.3, 1], focalPx: 2000, headingDeg: 0 },
  objects: CODES.flatMap((code, index) => [object(`now.plate.${index}`, 'platforms', index * 0.2, { index }, [W, T, W]), object(`now.plate.${index}.icon`, 'small-icons', index * 0.2, { index, code }, [W * ICON.spanShare, W * ICON.spanShare, W * ICON.spanShare])]),
}) as unknown as WorldFrame;
const platesOf = (f: WorldFrame): WorldObject[] => f.objects.filter((o) => o.part === 'platforms');
/** A plate's rise over its rest, metres, as the drawer places it. */
const liftOf = (at: { topY: number; restTopY: number }): number => at.topY - at.restTopY;

describe('the family under reduced motion', () => {
  it('the word false: the rise, the tip and the hover are the full motion\'s own numbers, to the bit', () => {
    for (const loop of [0.07, 0.2, 0.45, 0.8]) {
      const f = frame(false, loop), plates = platesOf(f);
      plates.forEach((plate, index) => {
        const at = plateAt(plate, f, f.objects.length);
        const full = plateMove(upwindSteps(index, f.objects.length, 0, 0), loopAt(f.motionBars), W, false, MPH);
        expect(at.tipDeg).toBe(full.tipDeg);
        expect(at.y).toBe(plate.at.position[1] - PLATE.draughtShare * T + full.liftM);
      });
    }
  });

  it('the word true: half the rise and half the tip of every plate, at every moment tried', () => {
    expect(PLATE.reducedShare).toBe(0.5);
    for (const loop of [0.07, 0.2, 0.45, 0.8]) {
      const full = frame(false, loop), half = frame(true, loop);
      platesOf(full).forEach((plate, index) => {
        const a = plateAt(plate, full, full.objects.length), b = plateAt(platesOf(half)[index], half, half.objects.length);
        expect(Math.abs(a.tipDeg)).toBeGreaterThan(0);
        expect(b.tipDeg).toBe(0.5 * a.tipDeg);
        expect(liftOf(b)).toBeCloseTo(0.5 * liftOf(a), 12);
        // Its rest is the same place: only the motion is halved.
        expect(b.restTopY).toBeCloseTo(a.restTopY, 12);
      });
    }
  });

  it('the word true: no icon hovers, so no wave crosses the row; false: each sun stands off its rest by its own hover', () => {
    const span = W * ICON.spanShare;
    const suns = CODES.map((code, index) => ({ code, index })).filter(({ code }) => code === 'I01' || code === 'I03');
    const still = sunLights(frame(true, 0.2)).map((light) => light.centreM[1]);
    // Under the word a sun's ball stands at one height at every moment of the loop.
    for (const loop of [0.07, 0.45, 0.8]) sunLights(frame(true, loop)).forEach((light, k) => expect(light.centreM[1]).toBeCloseTo(still[k], 12));
    // Without it the ball is off that height by the hover of its plate's place in the row, which is not nothing.
    for (const loop of [0.07, 0.2, 0.45]) {
      const moving = sunLights(frame(false, loop));
      expect(moving.length).toBe(suns.length);
      moving.forEach((light, k) => {
        const hover = hoverLift(suns[k].index, loop, span, false, false);
        expect(light.centreM[1] - still[k]).toBeCloseTo(hover, 12);
      });
      expect(Math.max(...moving.map((light, k) => Math.abs(light.centreM[1] - still[k])))).toBeGreaterThan(1e-5);
    }
    expect(hoverLift(3, 0.3, span, false, true)).toBe(0);
  });
});
