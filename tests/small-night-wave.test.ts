// The stars' wave (src/world/small/night.ts; settings: STAR_WAVE; kit/spec/MOTION.md 3.22): the large star's core sends
// a wave of light out along its points twice a loop, the small stars answer each half a beat after the one before, and
// the `pulse` event is one stronger wave they answer together. On numbers: the wave's form along the loop, its seam,
// the answers' order, the pulse, and what reduced motion keeps.
import { describe, expect, it } from 'vitest';
import { nightDress, starPulse, starWave, waveLight } from '../src/world/small/night';
import { NIGHT_BODIES, STAR_WAVE } from '../src/world/small/settings';

const W = STAR_WAVE, loopAt = (beats: number): number => beats / W.loopBeats;
const event = (name: string, share: number, more: Record<string, unknown> = {}) => ({ name, share, startBars: 2, strength: 1, by: 'schedule', ...more });

describe('the stars wave', () => {
  it('runs from the core to the tips, holds, and fades, twice a loop', () => {
    expect(starWave(0)).toEqual({ reach: 0, level: 0 });
    expect(starWave(loopAt(W.runBeats)).level).toBeCloseTo(1, 9);
    expect(starWave(loopAt(W.runBeats)).reach).toBeCloseTo(1, 9);
    expect(starWave(loopAt(W.runBeats + W.holdBeats / 2))).toEqual({ reach: 1, level: 1 });
    const fading = starWave(loopAt(3));
    expect(fading.reach).toBe(1);
    expect(fading.level).toBeGreaterThan(0);
    expect(fading.level).toBeLessThan(1);
    // The second wave of the loop is the first, half a loop on.
    for (const beats of [0.3, 1, 1.7, 2.5, 3.9]) { const a = starWave(loopAt(beats)), b = starWave(loopAt(beats + W.loopBeats / W.perLoop)); expect(b.level).toBeCloseTo(a.level, 9); expect(b.reach).toBeCloseTo(a.reach, 9); }
  });

  it('never jumps: a 60th of a beat moves the level by under 2% anywhere in the loop, the seam too', () => {
    let last = starWave(1 - 1 / (W.loopBeats * 60)).level;
    for (let step = 0; step <= W.loopBeats * 60; step += 1) { const level = starWave(step / (W.loopBeats * 60)).level; expect(Math.abs(level - last)).toBeLessThan(0.02); last = level; }
  });

  it('the small stars answer in order, each half a beat after the one before', () => {
    for (let index = 0; index < 4; index += 1) {
      const lag = (index + 1) * W.answerBeats;
      expect(starWave(loopAt(lag), lag).level).toBe(0);
      expect(starWave(loopAt(lag + W.runBeats), lag).level).toBeCloseTo(1, 9);
      expect(starWave(loopAt(W.runBeats), lag).level).toBeLessThan(starWave(loopAt(W.runBeats)).level);
    }
  });

  it('pulse is one stronger wave, none under reduced motion, and reduced motion keeps one wave a loop at half strength', () => {
    const peak = starPulse([event(W.pulse.name, W.pulse.peak)]);
    expect(peak.level).toBeCloseTo(W.pulse.times, 9);
    expect(peak.reach).toBe(1);
    expect(starPulse([event(W.pulse.name, 0)]).level).toBe(0);
    expect(starPulse([event(W.pulse.name, 1)]).level).toBe(0);
    expect(starPulse([event('twinkle', 0.25)]).level).toBe(0);
    expect(starPulse([event(W.pulse.name, 0.25, { waiting: true })]).level).toBe(0);
    expect(starPulse([event(W.pulse.name, 0.25, { on: 'tonight, hour sculptures' })]).level).toBe(0);
    expect(starPulse(undefined).level).toBe(0);
    expect(starPulse([event(W.pulse.name, W.pulse.peak)], true).level).toBe(0);
    let most = 0, waves = 0, was = 0;
    for (let step = 0; step <= 4800; step += 1) { const level = starWave(step / 4800, 0, true).level; most = Math.max(most, level); if (was === 0 && level > 0) waves += 1; was = level; }
    expect(most).toBeCloseTo(W.reduced.strength, 9);
    expect(waves).toBe(W.reduced.perLoop);
  });

  it('the light stands at the star, reaches further as the wave runs, and is none where the wave is down', () => {
    const low = waveLight([0.2, 0.1, 0], 2, { reach: 0, level: 0.5 }), high = waveLight([0.2, 0.1, 0], 2, { reach: 1, level: 1 });
    expect(high.at).toEqual([0.2, 0.1, 0]);
    expect(low.radiusM).toBeCloseTo(2 * W.radius[0], 9);
    expect(high.radiusM).toBeCloseTo(2 * W.radius[1], 9);
    expect(high.amount).toBeCloseTo(W.amount, 9);
    expect(waveLight([0, 0, 0], 1, { reach: 1, level: 1 }, W.answer).amount).toBeCloseTo(W.amount * W.answer, 9);
    expect(waveLight([0, 0, 0], 1, { reach: 0, level: 0 }).amount).toBe(0);
  });

  it('the large star and its small stars are parts of the night table, and the large star dress names the light', () => {
    expect(NIGHT_BODIES[W.part]).toBeDefined();
    expect(NIGHT_BODIES[W.answers]).toBeDefined();
    expect(nightDress(NIGHT_BODIES[W.part]!).inner).toEqual({ own: W.own });
    expect(W.runBeats + W.holdBeats).toBeLessThan(W.loopBeats / W.perLoop);
  });
});
