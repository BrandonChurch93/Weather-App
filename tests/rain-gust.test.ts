// The rain's gust (kit/spec/MOTION.md 3.6, Events: "`gust`, the wind rises from 9 to 17 mph over 1 beat, holds 2 beats,
// eases back over 3 beats; a 1.2 mm drop swings out to 40° on screen, the veil streams"). A first form: while the event
// runs the wind the lean's law reads stands higher by the gust over the wind; the law and its side are untouched.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldObject } from '../src/core/frame';
import { GUST_BEATS } from '../src/motion/settings';
import { MOTION } from '../src/world/shared/motion';
import { gustNow } from '../src/world/weather/births';
import { leanTan, rainLean } from '../src/world/weather/lean';
import { RAIN } from '../src/world/weather/settings';
import { rainUniforms, updateRainUniforms, updateRainWeather } from '../src/world/weather/setup';

const moment = JSON.parse(readFileSync('config/showcase.json', 'utf8')).kinds.rainbow as { windFromDeg: number; windMph: number; gustMph: number; headingDeg: number };
const G = RAIN.gust, top = G.toMph / G.fromMph;
const gust = (startBars: number, waiting = false) => ({ name: 'gust', startBars, waiting });
const at = (beats: number, kind = 'rainbow') => ({ bars: 4 + beats / MOTION.beatsPerBar, kind });
const deg = (tan: number): number => (Math.atan(tan) * 180) / Math.PI;

describe('the rain\'s gust', () => {
  it('reads the wind and the gust of the moment, and the stage\'s own length of the event', () => {
    expect([G.fromMph, G.toMph]).toEqual([moment.windMph, moment.gustMph]);
    expect(G.beats).toBe(GUST_BEATS);
    expect(G.kinds).toEqual(['rainbow']);
  });

  it('rises over one beat, holds two and eases back over three, with no step', () => {
    expect(gustNow([gust(4)], at(0))).toBe(1);
    expect(gustNow([gust(4)], at(0.5))).toBeCloseTo(1 + (top - 1) / 2, 12);
    for (const beats of [1, 2, 3]) expect(gustNow([gust(4)], at(beats))).toBeCloseTo(top, 12);
    expect(gustNow([gust(4)], at(4.5))).toBeCloseTo(1 + (top - 1) / 2, 12);
    expect(gustNow([gust(4)], at(G.beats))).toBeCloseTo(1, 12);
    expect(gustNow([gust(4)], at(G.beats + 0.01))).toBe(1);
    let most = 0;
    for (let f = 0; f < G.beats * 60; f++) most = Math.max(most, Math.abs(gustNow([gust(4)], at((f + 1) / 60)) - gustNow([gust(4)], at(f / 60))));
    expect(most).toBeLessThan((top - 1) * 0.03); // a frame of a live beat never moves the wind by 3% of the gust
  });

  it('is nobody\'s but the kinds named: not a waiting event, not another kind, not under reduced motion, not another event', () => {
    expect(gustNow(undefined, at(2))).toBe(1);
    expect(gustNow([gust(4, true)], at(2))).toBe(1);
    for (const kind of ['rain', 'hurricane', 'tornado', 'blizzard', 'showers']) expect(gustNow([gust(4)], at(2, kind))).toBe(1);
    expect(gustNow([gust(4)], { ...at(2), reducedMotion: true })).toBe(1);
    expect(gustNow([{ name: 'drip', startBars: 4 }], at(2))).toBe(1);
  });

  it('swings a 1.2 mm drop out to about 40° at the moment by the law itself, on the side it leaned to', () => {
    const air = { windFromDeg: moment.windFromDeg, windMph: moment.windMph, headingDeg: moment.headingDeg }, lean = rainLean(air);
    const rest = deg(leanTan(1.2, RAIN.veil.topM, lean, MOTION.g)), blown = deg(leanTan(1.2, RAIN.veil.topM, [lean[0], lean[1] * top], MOTION.g));
    expect(rest).toBeGreaterThan(12); expect(rest).toBeLessThan(16);
    expect(blown).toBeGreaterThan(36); expect(blown).toBeLessThan(42);
    expect(Math.sign(blown)).toBe(Math.sign(rest));
  });

  it('is written to the holder the drops, the rings and the crowns read, and to the veil, and is gone the frame after', () => {
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    const rain = { id: 'rain', part: 'rain', at: { position: [0, 0, 0] }, box: [1, 1, 1], values: { born: 1, rateMmH: 1.5 } } as unknown as WorldObject;
    const air = { visibilityM: null, windFromDeg: moment.windFromDeg, windMph: moment.windMph, headingDeg: moment.headingDeg };
    const frame = (beats: number, events: ReturnType<typeof gust>[], reducedMotion = false): [number, number, number] => {
      updateRainUniforms(u, air);
      updateRainWeather(u, rain, { ...at(beats), loopSeconds: 8, reducedMotion, events });
      return [u.uLeanK.value.x, u.uLeanK.value.y, u.uVeilLean.value.x];
    };
    const rest = frame(2, []), blown = frame(2, [gust(4)]);
    expect(blown[0]).toBe(rest[0]);
    expect(blown[1]).toBeCloseTo(rest[1] * top, 12);
    expect(blown[2]).toBeGreaterThan(rest[2] * 2);
    expect(frame(2, [])).toEqual(rest);
    expect(frame(2, [gust(4)], true)).toEqual(rest);
  });
});
