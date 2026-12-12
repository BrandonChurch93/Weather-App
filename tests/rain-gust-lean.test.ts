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
import { RAIN_VERT, SLOT } from '../src/world/weather/shaders';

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
    expect(u.uLeanTop.value).toBeCloseTo(0, 12); // held: one wind at every height
    expect(frame(2, [])).toEqual(rest);
    expect(u.uLeanTop.value).toBe(0);
    expect(frame(2, [gust(4)], true)).toEqual(rest);
    expect(u.uLeanTop.value).toBe(0);
  });

  it('reaches the water a quarter beat after the belly: the foot lags, lands where its ring is, and is back with the belly at the end', () => {
    expect(G.lagBeats).toBe(0.25);
    const foot = (beats: number): number => gustNow([gust(4)], at(beats), G.lagBeats), belly = (beats: number): number => gustNow([gust(4)], at(beats));
    expect(foot(G.lagBeats)).toBe(1); // the belly has risen for a quarter beat and the foot has not begun
    expect(belly(G.lagBeats)).toBeGreaterThan(1);
    for (let f = 1; f < G.beats * 60; f++) { // behind the belly both ways: under it while the wind rises, over it while the wind eases back
      const beats = f / 60;
      if (beats <= G.riseBeats + G.holdBeats) expect(foot(beats)).toBeLessThanOrEqual(belly(beats) + 1e-12);
      else expect(foot(beats)).toBeGreaterThanOrEqual(belly(beats) - 1e-12);
    }
    expect(foot(G.riseBeats + G.lagBeats)).toBeCloseTo(top, 12);
    expect(foot(G.beats)).toBeCloseTo(1, 12); expect(belly(G.beats)).toBeCloseTo(1, 12);
    let most = 0;
    for (let f = 0; f < G.beats * 60; f++) most = Math.max(most, Math.abs(foot((f + 1) / 60) - foot(f / 60)));
    expect(most).toBeLessThan((top - 1) * 0.03);
    // The uniforms: the holder is the foot's wind, and the belly's is said as a share over it.
    const u = rainUniforms({ shutterS: 1 / 60, minDrawPx: 2, focalPx: 1000 });
    const rain = { id: 'rain', part: 'rain', at: { position: [0, 0, 0] }, box: [1, 1, 1], values: { born: 1, rateMmH: 1.5 } } as unknown as WorldObject;
    const air = { visibilityM: null, windFromDeg: moment.windFromDeg, windMph: moment.windMph, headingDeg: moment.headingDeg };
    updateRainUniforms(u, air); const still = u.uLeanK.value.y;
    updateRainWeather(u, rain, { ...at(0.5), loopSeconds: 8, events: [gust(4)] });
    expect(u.uLeanK.value.y).toBeCloseTo(still * foot(0.5), 12);
    expect(u.uLeanK.value.y * (1 + u.uLeanTop.value)).toBeCloseTo(still * belly(0.5), 12);
    expect(u.uLeanTop.value).toBeGreaterThan(0.2);
  });

  it('is drawn by the law itself at the drop\'s own height, and reads nothing with no gust', () => {
    expect(SLOT).toContain('float slotLeanAt(float fallM){ return slotLeanBy(fallM, uLeanK.y); }');
    expect(RAIN_VERT).toContain('if (uLeanTop != 0.0 && !boxed) {');
    expect(RAIN_VERT).toContain('float here = slotLeanBy(aSlot2.x, uLeanK.y * (1.0 + uLeanTop * (1.0 - down)));');
  });
});
