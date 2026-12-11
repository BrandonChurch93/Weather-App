// The tornado's spray (the part `tornado-spray`; kit/spec/MOTION.md 3.19): a first form, specks through the pillars' own program.
import { describe, expect, it } from 'vitest';
import { EVENT_FORMS } from '../src/motion/eventLines';
import { MOTION } from '../src/world/shared/motion';
import { registerWeatherParts, sprayAt, sprayEvents, sprayShown } from '../src/world/weather/parts';
import { SPRAY } from '../src/world/weather/settings';
import { slotsAlone } from '../src/world/weather/slots';

const LOOP_S = 16, BEAT_S = 0.5;
const box = { x: 0.1, z: -0.2, w: 0.24, d: 0.24, top: 0.03, h: 0.03 };
const slots = slotsAlone(7, SPRAY.count.high, SPRAY.slots, undefined, 'tornado.spray');

describe('the tornado\'s spray', () => {
  it('is a built part of the weather, in place of the flat box', () => {
    const names: string[] = [];
    registerWeatherParts((name) => { names.push(name); });
    expect(names).toContain('tornado-spray');
  });

  it('a level never shows more than high, and reduced motion shows a share', () => {
    expect(sprayShown('final', false)).toBe(SPRAY.count.high);
    expect(sprayShown('medium', false)).toBeLessThanOrEqual(SPRAY.count.high);
    expect(sprayShown('low', false)).toBeLessThanOrEqual(sprayShown('medium', false));
    expect(sprayShown('high', true)).toBe(Math.round(SPRAY.count.high * SPRAY.reducedK));
  });

  it('every speck stands over the water, inside the ring\'s reach, and the loop closes', () => {
    const most = (box.w / 2) * Math.max(SPRAY.thrown.reach, SPRAY.mound.reach * (1 + SPRAY.mound.spread)) + 1e-9;
    let seen = 0;
    for (const loop of [0, 0.13, 0.5, 0.77]) {
      for (const slot of slots) {
        const now = sprayAt(slot, loop, LOOP_S, BEAT_S, box), again = sprayAt(slot, loop + 1, LOOP_S, BEAT_S, box);
        if (!now) { expect(again).toBeNull(); continue; }
        seen += 1;
        expect(now.y).toBeGreaterThanOrEqual(0);
        expect(now.y).toBeLessThanOrEqual(box.top * SPRAY.thrown.high[1] + 1e-9);
        expect(Math.hypot(now.x - box.x, now.z - box.z)).toBeLessThanOrEqual(most);
        expect(now.wideM).toBeGreaterThan(0);
        expect(again!.x).toBeCloseTo(now.x, 6); expect(again!.y).toBeCloseTo(now.y, 6); expect(again!.z).toBeCloseTo(now.z, 6);
      }
    }
    expect(seen).toBeGreaterThan(slots.length); // most specks are in the air on a frame
  });

  it('the ring turns counterclockwise from above: on the near face a speck goes to screen right', () => {
    let right = 0, left = 0;
    for (const slot of slots) {
      const a = sprayAt(slot, 0.4, LOOP_S, BEAT_S, box), b = sprayAt(slot, 0.4 + 0.002, LOOP_S, BEAT_S, box);
      if (!a || !b || a.z - box.z < 0.3 * (box.d / 2) * SPRAY.foot) continue; // the near face only (z toward the eye)
      if (Math.abs(b.x - a.x) > box.w / 4) continue; // a new birth between the two frames
      if (b.x > a.x) right += 1; else left += 1;
    }
    expect(right).toBeGreaterThan(left * 3);
  });

  it('under reduced motion the spray is low', () => {
    for (const slot of slots.slice(0, 200)) {
      const whole = sprayAt(slot, 0.3, LOOP_S, BEAT_S, box), low = sprayAt(slot, 0.3, LOOP_S, BEAT_S, box, SPRAY.reducedHigh);
      if (whole && low) expect(low.y).toBeCloseTo(whole.y * SPRAY.reducedHigh, 9);
    }
  });

  it('widens by a third in a gust and bursts out as the funnel touches, and does neither under reduced motion', () => {
    const none = sprayEvents(undefined, 0, false);
    expect(none).toEqual({ wide: 1, high: 1, stands: 1 });
    // A gust: a third wider through its middle, as it was at its two ends.
    expect(SPRAY.gust.wide).toBeCloseTo(1 / 3, 9);
    expect(sprayEvents([{ name: 'gust', share: 0.5, startBars: 0 }], 0.375, false).wide).toBeCloseTo(1 + 1 / 3, 9);
    expect(sprayEvents([{ name: 'gust', share: 0, startBars: 0 }], 0, false).wide).toBe(1);
    expect(sprayEvents([{ name: 'gust', share: 1, startBars: 0 }], 0.75, false).wide).toBe(1);
    // The touch: the stage's own instant, read from its line; before it the spray is as it stands, after it the ring is wider and higher, and whole again at the end.
    const line = EVENT_FORMS['funnel.touch'];
    expect(line.instants?.touch).toBe(SPRAY.touch.touchBeats);
    const at = (beats: number) => sprayEvents([{ name: 'funnel.touch', share: beats / line.lengthBeats, startBars: 2 }], 2 + beats / MOTION.beatsPerBar, false);
    expect(at(1)).toEqual({ wide: 1, high: 1, stands: SPRAY.touch.before });
    const just = at(SPRAY.touch.touchBeats + (line.lengthBeats - SPRAY.touch.touchBeats) * SPRAY.touch.out);
    expect(just.wide).toBeGreaterThan(1 + SPRAY.touch.wide * 0.7);
    expect(just.high).toBeGreaterThan(1 + SPRAY.touch.high * 0.7);
    expect(at(line.lengthBeats).wide).toBeCloseTo(1, 9);
    expect(sprayEvents([{ name: 'gust', share: 0.5, startBars: 0 }, { name: 'funnel.touch', share: 0.9, startBars: 0 }], 0.9, true)).toEqual(none);
    // A wider ring moves the specks out and leaves their size as it was.
    const slot = slots[3], a = sprayAt(slot, 0.3, LOOP_S, BEAT_S, box, 1, 1), b = sprayAt(slot, 0.3, LOOP_S, BEAT_S, box, 1, 1.5);
    if (a && b) { expect(Math.hypot(b.x - box.x, b.z - box.z)).toBeCloseTo(1.5 * Math.hypot(a.x - box.x, a.z - box.z), 9); expect(b.wideM).toBe(a.wideM); }
  });
});
