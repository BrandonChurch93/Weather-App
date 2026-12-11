// The sheet (the event `sheet`; kit/spec/MOTION.md 3.7 and 3.20): a first form, the curtain gathered from the drops the pool holds.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { eventsOfFrame } from '../src/motion/events';
import { sheetBornZ, sheetNow } from '../src/world/weather/births';
import { MOTION } from '../src/world/shared/motion';
import { RAIN } from '../src/world/weather/settings';
import { RAIN_VERT } from '../src/world/weather/shaders';

const config = JSON.parse(readFileSync(new URL('../config/showcase.json', import.meta.url), 'utf8'));
const LOOP_S = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds;
const at = (bars: number, reducedMotion = false) => ({ bars, loopSeconds: LOOP_S, reducedMotion });
/** The first bar at which the schedule of a kind runs a sheet, and the event there. */
const firstSheet = (kind: string) => {
  for (let i = 0; i < 64 * 16; i++) {
    const bars = i / 16, event = eventsOfFrame({ seed: config.seed, kind, motionBars: bars, moves: [], cues: null, reducedMotion: false }).find((one) => one.name === RAIN.sheet.name);
    if (event) return { bars, event };
  }
  return null;
};

describe('the sheet of a heavy rain', () => {
  it('is the kit\'s: 1.6 times the rate over 4 beats, and both kinds that carry it run it on their schedule', () => {
    expect(RAIN.sheet.rateK).toBe(1.6);
    expect(RAIN.sheet.beats).toBe(4);
    for (const kind of ['heavy_rain', 'hurricane']) expect(firstSheet(kind), kind).not.toBeNull();
  });

  it('is none with no event, while it waits, and under reduced motion', () => {
    const start = 3, mid = start + 1 / MOTION.beatsPerBar;
    expect(sheetNow(undefined, at(mid))[3]).toBe(0);
    expect(sheetNow([{ name: 'gust', startBars: start }], at(mid))[3]).toBe(0);
    expect(sheetNow([{ name: 'sheet', startBars: start, waiting: true }], at(mid))[3]).toBe(0);
    expect(sheetNow([{ name: 'sheet', startBars: start }], at(mid, true))[3]).toBe(0);
    const on = sheetNow([{ name: 'sheet', startBars: start }], at(mid));
    expect(on[0]).toBeCloseTo(1, 9);
    expect(on[3]).toBeCloseTo(1 - 1 / RAIN.sheet.rateK, 9);
    expect(on[2]).toBeCloseTo(RAIN.sheet.wide * RAIN.areaM[1], 9);
  });

  it('gathers no drop that is still in the air when the event ends', () => {
    const beatS = LOOP_S / (MOTION.loopBars * MOTION.beatsPerBar);
    const born = sheetNow([{ name: 'sheet', startBars: 0 }], at(0))[1];
    expect(born).toBeGreaterThan(0);
    expect(born + RAIN.births.airShownS / beatS).toBeLessThanOrEqual(RAIN.sheet.beats + 1e-9);
  });

  it('stands a drop at one place from its birth to its landing, the curtain\'s line passing from back to front', () => {
    const sheet = (beats: number) => sheetNow([{ name: 'sheet', startBars: 0 }], at(beats / MOTION.beatsPerBar));
    const born = sheet(0)[1], z = RAIN.areaMidM[1] + 0.03;
    // A drop born on the event's beat 1: asked on later beats, its age is the beats since, and its place is the same.
    const places = [1, 1.4, 1.9, 2.5].map((now) => sheetBornZ(z, now - 1, [sheet(now)]));
    for (const place of places) expect(place).toBeCloseTo(places[0], 9);
    // A drop born before the event, or after the beats a drop may be born on, keeps its slot's own place.
    expect(sheetBornZ(z, 2, [sheet(1)])).toBe(z);
    expect(sheetBornZ(z, 0, [sheet(born + 0.01)])).toBe(z);
    // The line: at the back on the event's first beat, at the front on the last a drop may be born on.
    const back = RAIN.areaMidM[1] - RAIN.areaM[1] / 2, front = RAIN.areaMidM[1] + RAIN.areaM[1] / 2, near = 0.01;
    expect(Math.abs(sheetBornZ(back + near, 0, [sheet(0)]) - back)).toBeLessThan(near);
    expect(Math.abs(sheetBornZ(front - near, 0, [sheet(born)]) - front)).toBeLessThan(near);
  });

  it('stands the births on the line 1.6 times denser, and never folds one drop past another', () => {
    const sheet = sheetNow([{ name: 'sheet', startBars: 0 }], at((sheetNow([{ name: 'sheet', startBars: 0 }], at(0))[1] / 2) / MOTION.beatsPerBar));
    const line = RAIN.areaMidM[1], step = 1e-4;
    const gap = sheetBornZ(line + step, 0, [sheet]) - sheetBornZ(line - step, 0, [sheet]);
    expect((2 * step) / gap).toBeCloseTo(RAIN.sheet.rateK, 2);
    let last = -Infinity;
    for (let i = -100; i <= 100; i++) { const place = sheetBornZ(line + (i / 100) * RAIN.areaM[1] / 2, 0, [sheet]); expect(place).toBeGreaterThan(last); last = place; }
  });

  it('keeps a drop under the sheet it was born under where two run at once, so none changes place when the first ends', () => {
    // The hurricane's schedule runs two sheets half a bar apart (measured by this test's own reading of the schedule).
    const two = [{ name: 'sheet', startBars: 0 }, { name: 'sheet', startBars: 0.5 }];
    const both = (beats: number) => [sheetNow(two, at(beats / MOTION.beatsPerBar)), sheetNow(two, at(beats / MOTION.beatsPerBar), 1)];
    const z = RAIN.areaMidM[1] - 0.04;
    for (const bornOn of [0.5, 1.9, 2.05, 2.5, 3.2]) {
      const places: number[] = [];
      for (let now = bornOn; now <= bornOn + RAIN.births.airShownS / (LOOP_S / (MOTION.loopBars * MOTION.beatsPerBar)); now += 0.05) places.push(sheetBornZ(z, now - bornOn, both(now)));
      for (const place of places) expect(place, `born on beat ${bornOn}`).toBeCloseTo(places[0], 9);
    }
    expect(both(4.5)[0][0]).toBeCloseTo(2.5, 9); // the first has ended: the second is the frame's first
    expect(both(4.5)[1][3]).toBe(0);
  });

  it('is read by the rain\'s own vertex text through its own two uniforms, with no new light', () => {
    expect(RAIN_VERT).toContain('uniform vec4 uSheet, uSheetB;');
    expect(RAIN_VERT.match(/uSheetB/g)?.length).toBe(2);
    expect(readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8')).toContain('reducedMotion: frame.reducedMotion === true, events: frame.events });');
  });
});
