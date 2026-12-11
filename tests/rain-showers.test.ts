import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { EVENT_FORMS } from '../src/motion/eventLines';
import { MOTION } from '../src/world/shared/motion';
import { RAIN } from '../src/world/weather/settings';
import { MORE_NONE, poolK, rainBirths, rainMore, rateK, slotBorn, slotMore, slotRank } from '../src/world/weather/births';
import { rainUniforms, updateRainWeather } from '../src/world/weather/setup';
import { SLOT } from '../src/world/weather/shaders';

// The showers' rate (MOTION 3.5), a first form: the swing over the loop and the burst, both by each drop's own birth.
const LOOP_S = 8, BEATS = MOTION.loopBars * MOTION.beatsPerBar, RATE = 2.5;
const rain = (values: Record<string, number> = {}) => ({ part: 'rain', values: { rateMmH: RATE, ...values } }) as unknown as WorldObject;
const at = (bars: number, more: Record<string, unknown> = {}) => ({ bars, loopSeconds: LOOP_S, kind: 'showers', ...more });
const own = rainBirths(rain(), at(0)).countK;

describe('the showers\' rate', () => {
  it('swings a third of the rate either way, once a loop, and closes with the loop', () => {
    expect(RAIN.swing.kind).toBe('showers');
    const more = rainMore(rain(), own, at(0))!;
    expect(own).toBeCloseTo(rateK(RATE), 9);
    expect(own + more.swing[0]).toBeCloseTo(rateK(RATE * (1 - RAIN.swing.third)), 9);
    expect(own + more.swing[1]).toBeCloseTo(rateK(RATE * (1 + RAIN.swing.third)), 9);
    expect(more.burst).toEqual([-1, -1, 0, more.burst[3]]);
    // By the slot's own birth and nothing else: the same on every frame and in every loop.
    expect(slotMore(0.25, 0.3, LOOP_S, more)).toBeCloseTo(more.swing[1], 9);
    expect(slotMore(0.75, 5, LOOP_S, more)).toBeCloseTo(more.swing[0], 9);
    expect(slotMore(0, 1, LOOP_S, more)).toBeCloseTo(slotMore(1, 1, LOOP_S, more), 9);
    expect(slotMore(0.1, 0.2, LOOP_S, more)).toBe(slotMore(0.1, 1.7, LOOP_S, more));
  });

  it('adds nothing for another kind, with no rate said, and under reduced motion', () => {
    expect(rainMore(rain(), own, at(0, { kind: 'rain' }))).toBeUndefined();
    expect(rainMore(rain(), own, at(0, { reducedMotion: true, events: [{ name: 'burst', startBars: 0 }] }))).toBeUndefined();
    expect(rainMore({ part: 'rain', values: {} } as unknown as WorldObject, 1, at(0))).toBeUndefined();
    expect(rainMore(undefined, 1, at(0))).toBeUndefined();
    expect(slotMore(0.3, 1, LOOP_S, undefined)).toBe(0);
    expect(slotMore(0.3, 1, LOOP_S, MORE_NONE)).toBe(0);
  });

  it('raises the rate to 10 mm/h in a burst by the beat a drop is born on, and keeps a drop for its whole fall', () => {
    const B = RAIN.burst, line = EVENT_FORMS.burst;
    expect(B.name).toBe(line.name); expect(B.beats).toBe(line.lengthBeats); expect(B.riseBeats).toBe(2); expect(B.holdBeats).toBe(4); expect(B.toMmH).toBe(10);
    const on = (beats: number) => rainMore(rain(), own, at(beats / MOTION.beatsPerBar, { kind: 'rain', events: [{ name: 'burst', startBars: 0 }] }))!;
    const full = on(3).burst[2], fall = on(3).burst[3], airBeats = RAIN.births.airShownS / (LOOP_S / BEATS);
    expect(own + full).toBeCloseTo(Math.min(rateK(B.toMmH), poolK()), 9);
    expect(fall).toBeCloseTo(B.beats - B.riseBeats - B.holdBeats - airBeats, 9);
    const born = (beat: number, now: number) => slotMore(0.4, (now - beat) * (LOOP_S / BEATS), LOOP_S, on(now));
    expect(born(0, 0)).toBe(0);
    expect(born(1, 1)).toBeCloseTo(full / 2, 9);
    expect(born(2, 2)).toBeCloseTo(full, 9);
    expect(born(6, 6)).toBeCloseTo(full, 9);
    expect(born(6 + fall / 2, 6 + fall / 2)).toBeCloseTo(full / 2, 9);
    expect(born(6 + fall, 6 + fall)).toBeCloseTo(0, 9);
    // A drop born on a beat of the burst keeps that beat's count on every frame until it lands, and the last one added has landed when the event ends.
    for (const beat of [0.5, 3, 7]) for (let now = beat; now <= Math.min(beat + airBeats, B.beats); now += 0.1) expect(born(beat, now), `born on beat ${beat}`).toBeCloseTo(born(beat, beat), 9);
    expect(6 + fall + airBeats).toBeLessThanOrEqual(B.beats + 1e-9);
    // Two at once (the schedule runs two a bar and a half apart): the fuller counts.
    const two = rainMore(rain(), own, at(1.75 + 0.25, { kind: 'rain', events: [{ name: 'burst', startBars: 0 }, { name: 'burst', startBars: 1.75 }] }))!;
    expect(two.burst[0]).toBeCloseTo(8, 9); expect(two.burst[1]).toBeCloseTo(1, 9);
    expect(slotMore(0.4, 0, LOOP_S, two)).toBeCloseTo(full / 2, 9);
  });

  it('keeps or leaves a slot by the same count for the rings as for the drops', () => {
    const more = rainMore(rain(), own, at(0))!, births = { ...rainBirths(rain(), at(0)), more };
    let kept = 0, plain = 0;
    for (let i = 0; i < 400; i++) {
      const slot = { birth: (i + 0.5) / 400, x: Math.sin(i * 1.7) * 0.2, z: Math.cos(i * 2.3) * 0.1, sizeMm: 0.6 + (i % 7) * 0.2, beadY: 0, fallShownS: 1, tier: i % 2 };
      const loop = 0.5, age = ((((loop - slot.birth) % 1) + 1) % 1) * LOOP_S;
      const want = slotRank(slot) >= 1 - births.countK - slotMore(slot.birth, age, LOOP_S, more) + slot.tier;
      expect(slotBorn(slot, loop, LOOP_S, births)).toBe(want);
      if (want) kept++; if (slotBorn(slot, loop, LOOP_S, { ...births, more: undefined })) plain++;
    }
    expect(kept).not.toBe(plain);
  });

  it('is read by the slots\' own text through two uniforms, written each frame and passed to the crowns', () => {
    expect(SLOT).toContain('uniform vec2 uSwing; uniform vec4 uBurst;');
    expect(SLOT).toContain('step(uBirths.z - slotMore(age) + tier, slotRank())');
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    expect(u.uSwing.value.toArray()).toEqual([0, 0]); expect(u.uBurst.value.z).toBe(0);
    const births = updateRainWeather(u, rain(), at(0));
    expect(u.uSwing.value.x).toBeLessThan(0); expect(u.uSwing.value.y).toBeGreaterThan(0);
    expect(births.more?.swing[1]).toBe(u.uSwing.value.y);
    updateRainWeather(u, rain(), at(0, { kind: 'rain' }));
    expect(u.uSwing.value.toArray()).toEqual([0, 0]); expect(u.uBurst.value.toArray()).toEqual([...MORE_NONE.burst]);
    expect(readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8')).toContain('uBoltFoot: bgMat.uniforms.uBoltFoot, uSwing: rainOwn.uSwing, uBurst: rainOwn.uBurst } });');
  });
});
