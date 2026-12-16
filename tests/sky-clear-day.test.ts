// The clear day (the spread's unit `sunny`; the lead's order of 5:27 AM MT, Dec 6, 2026). A clear kind has no deck at any
// hour: its sky is the clear air alone, its fills are lit from an open sky and the sun reaches the stage whole. With the
// sun high the ozone lies over the air that scatters, so a line of sight crosses none of it and the day's horizon is
// pale, not rose; with the sun low the share is the one the dusk was fitted with, to the bit. The exposure's last row
// is fitted to the approved Showcase Sunny. The drawn form is the look beside this head.
import { describe, expect, it } from 'vitest';
import { SKY, setSky, skyUniforms } from '../src/world/sky';
import { deckShare, exposureOf, ozoneSeen, skyAir } from '../src/world/sky/air';
import { AIR, CLEAR_DAY, DECK, NIGHT } from '../src/world/sky/constants';

const RAD = Math.PI / 180;
const at = (deg: number): [number, number, number] => [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)];
const sky = (kind: string, sunDeg: number) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: at(sunDeg), sunAltitudeDeg: sunDeg, loop01: 0, kind });
  return u;
};
const v = (u: ReturnType<typeof skyUniforms>, name: string) => u[name].value as number[];

describe('sky-clear-day', () => {
  it('a clear kind has no deck by day: the third number is 0, and 1 in every kind with cloud', () => {
    for (const kind of NIGHT.clearKinds) expect(v(sky(kind, 60), 'uNightCloud')[2], kind).toBe(0);
    for (const kind of ['rainbow', 'thunderstorm', 'cloudy']) expect(v(sky(kind, 60), 'uNightCloud')[2], kind).toBe(1);
    // A kind of broken cloud has its share of the deck (DECK_SHEET.shareByKind, tests/sky-deck-sheet.test.ts).
    for (const kind of ['showers', 'partly_cloudy']) expect(v(sky(kind, 60), 'uNightCloud')[2], kind).toBe(deckShare(kind));
  });

  it('the shader draws a clear kind as the clear air alone, and every other kind as it was', () => {
    // The share seen is 0 in a clear kind by a plain branch (no power is worked), and in a kind of broken cloud the
    // kind's share through the gaps on the slant way (tests/sky-deck-sheet.test.ts).
    expect(SKY).toMatch(/if\(uNightCloud\.z < 1\.0\)\{\s+float part = uNightCloud\.z > 0\.0 \? 1\.0 - safePow\(1\.0 - uNightCloud\.z, 1\.0 \/ max\(up\.y, [0-9.]+\)\) : 0\.0;\s+sky = mix\(skyAir\(up\) \* mix\(uClearDay, uClearDayLow, exp\(-max\(up\.y, 0\.0\) \/ [0-9.]+\)\) \* skyDaySide\(up\), sky, part\); cloud\.a \*= part;\s+\}/);
  });

  it('the sun reaches a clear kind\'s stage whole, and its fills are brighter than under the deck', () => {
    // The deck with no sheet's light named and no break at the sun (the storm's): a lit sheet is another matter (tests/sky-deck-sheet.test.ts).
    const clear = sky('sunny', 60), deck = sky('thunderstorm', 60);
    expect(v(clear, 'uSunShare')).toEqual([1, 1, 1]);
    expect(v(deck, 'uSunShare')[0]).toBeLessThan(1);
    for (const name of ['uZenithLight', 'uSeaUp']) for (let i = 0; i < 3; i++) expect(v(clear, name)[i], `${name} ${i}`).toBeGreaterThan(v(deck, name)[i]!);
    // A cover given by the caller is still the caller's.
    const u = skyUniforms();
    setSky(u, { sunDirection: at(60), sunAltitudeDeg: 60, loop01: 0, kind: 'sunny', cover: DECK.cover });
    expect(v(u, 'uSunShare')[0]).toBeLessThan(1);
  });

  it('the ozone on a line of sight: the fitted share to 20 degrees of sun, none from 45 up, falling between', () => {
    for (const deg of [-30, -6, 0, 7.5, 20]) expect(ozoneSeen(deg), `${deg}`).toBe(AIR.ozoneSeen.low);
    for (const deg of [45, 73.7, 90]) expect(ozoneSeen(deg), `${deg}`).toBe(AIR.ozoneSeen.high);
    let last = ozoneSeen(20);
    for (let deg = 21; deg <= 45; deg++) { const now = ozoneSeen(deg); expect(now, `${deg}`).toBeLessThan(last); last = now; }
    expect(sky('sunny', CLEAR_DAY.topSunDeg[0]).uOzoneSeen.value).toBe(AIR.ozoneSeen.low);
    expect(sky('sunny', 73.7).uOzoneSeen.value).toBe(AIR.ozoneSeen.high);
    expect(skyUniforms().uOzoneSeen.value).toBe(AIR.ozoneSeen.low);
    expect(SKY).toContain('exp(-SKY_OZONE * (ms + mv * uOzoneSeen))');
  });

  it('the high sun\'s horizon is pale, not rose: green stands over red there, and the sky is bluer the higher', () => {
    const sun = at(73.7);
    const low = skyAir([0.7071, 0.01, -0.7071], sun, 1609), high = skyAir([0.7071, 0.45, -0.7071], sun, 1609);
    expect(low[1]).toBeGreaterThan(low[0]);
    expect(low[2]).toBeGreaterThan(low[1]);
    expect(high[2] / high[0]).toBeGreaterThan(low[2] / low[0]);
    // The horizon is the brighter of the two, as a day's is.
    expect(low[1]).toBeGreaterThan(high[1]);
  });

  it('the clear day\'s authored blue: only a clear kind takes it, only with the sun high, and only where the air is seen', () => {
    expect(v(sky('sunny', 73.7), 'uClearDay')).toEqual([...CLEAR_DAY.deepen]);
    expect(v(sky('sunny', 73.7), 'uClearDayLow')).toEqual([...CLEAR_DAY.deepenLow]);
    for (const deg of [-30, 0, 3, CLEAR_DAY.sunDeg[0]]) expect(v(sky('sunny', deg), 'uClearDayLow'), `${deg}`).toEqual([1, 1, 1]);
    for (const deg of [-30, -6, CLEAR_DAY.topSunDeg[0]]) expect(v(sky('sunny', deg), 'uClearDay'), `${deg}`).toEqual([1, 1, 1]);
    for (const kind of ['rainbow', 'thunderstorm', 'cloudy']) expect(v(sky(kind, 73.7), 'uClearDay'), kind).toEqual([1, 1, 1]);
    expect(skyUniforms().uClearDay.value).toEqual([1, 1, 1]);
    // The blue is deepened: red is taken, blue is given, and the horizon is given more of it than the height.
    expect(CLEAR_DAY.deepen[0]).toBeLessThan(1);
    expect(CLEAR_DAY.deepen[2]).toBeGreaterThan(1);
    expect(CLEAR_DAY.deepenLow[2]).toBeGreaterThan(CLEAR_DAY.deepen[2]);
    // The fills are the air's own: the same for a clear kind with the blue and without (the light's colour does not take it).
    expect(SKY.split('uClearDayLow').length - 1).toBe(2); // its declaration and the clear branch of the seen sky
  });

  it('a kind with its own row takes its own gains between its own sun heights: Cold\'s pale air at its winter noon, none in the twilight', () => {
    // Found Dec 12, 2026 on main b85928e4: the approved Showcase Cold's air is a pale icy blue well up the frame and
    // ours was the common deep blue at a quarter share (its sun, 28.15 degrees, stands low in the common heights).
    expect(Object.keys(CLEAR_DAY.byKind)).toEqual(['cold', 'hot']);
    const row = CLEAR_DAY.byKind.cold!;
    expect(v(sky('cold', 28.15), 'uClearDay')).toEqual([...row.deepen]);
    expect(v(sky('cold', 28.15), 'uClearDayLow')).toEqual([...row.deepenLow]);
    for (const deg of [-30, 0, row.sunDeg[0]]) {
      expect(v(sky('cold', deg), 'uClearDay'), `${deg}`).toEqual([1, 1, 1]);
      expect(v(sky('cold', deg), 'uClearDayLow'), `${deg}`).toEqual([1, 1, 1]);
    }
    // It comes in with the sun, never back: more of it the higher the sun, between its two heights.
    const g = (deg: number) => v(sky('cold', deg), 'uClearDay')[1]!;
    expect(g(8)).toBeGreaterThan(1);
    expect(g(12)).toBeGreaterThan(g(8));
    expect(g(16)).toBeGreaterThan(g(12));
    expect(row.sunDeg[1]).toBeLessThan(28.15);
    // Paler, not deeper: every channel is lifted, the line more than the height, and red is lifted more than the
    // common row lifts it (the common row takes red away).
    for (let c = 0; c < 3; c += 1) expect(row.deepen[c]!).toBeGreaterThan(1);
    for (let c = 0; c < 3; c += 1) expect(row.deepenLow[c]!).toBeGreaterThan(row.deepen[c]!);
    expect(row.deepen[0]).toBeGreaterThan(CLEAR_DAY.deepen[0]);
    // Every other clear kind keeps the common row to the bit.
    expect(v(sky('sunny', 73.7), 'uClearDay')).toEqual([...CLEAR_DAY.deepen]);
    expect(v(sky('windy', 73.7), 'uClearDay')).toEqual([...CLEAR_DAY.deepen]);
    // iPad's lower band holds for the own row too.
    const u = skyUniforms(); setSky(u, { sunDirection: at(28.15), sunAltitudeDeg: 28.15, loop01: 0, kind: 'cold', layout: 'ipad' });
    const ipad = v(u, 'uClearDayLow');
    for (let c = 0; c < 3; c += 1) expect(ipad[c]!).toBeCloseTo(row.deepen[c]! + (row.deepenLow[c]! - row.deepen[c]!) * CLEAR_DAY.lowByLayout.ipad!, 12);
  });

  it('the band on the line by layout: whole on every layout but iPad, where it is a pinned share of the way from the high blue', () => {
    const low = (layout?: string, deg = 73.7) => { const u = skyUniforms(); setSky(u, { sunDirection: at(deg), sunAltitudeDeg: deg, loop01: 0, kind: 'sunny', layout }); return u; };
    for (const layout of [undefined, 'desktop', 'iphone']) expect(v(low(layout), 'uClearDayLow'), `${layout}`).toEqual([...CLEAR_DAY.deepenLow]);
    expect(Object.keys(CLEAR_DAY.lowByLayout)).toEqual(['ipad']);
    // PINNED at 0.2 (the lead's YES of 3:16 AM MT, Dec 7, 2026). iPad's ring stands its hour words on the line, where
    // the shade's field is open; with the whole band the type's judge (tests/standin-type.mjs) read "8 PM" at 2.32 to
    // 1 in sunny. At 0.2 it reads no word under 3 to 1 in sunny, cold, windy and hot, and Hot's "8 PM" reads 3.20:
    // so thin a margin that the share is no higher. A change of this number owes the judge's twelve cases again.
    expect(CLEAR_DAY.lowByLayout.ipad).toBe(0.2);
    const ipad = v(low('ipad'), 'uClearDayLow');
    for (let c = 0; c < 3; c += 1) expect(ipad[c]!).toBeCloseTo(CLEAR_DAY.deepen[c]! + (CLEAR_DAY.deepenLow[c]! - CLEAR_DAY.deepen[c]!) * 0.2, 12);
    // The high sky is the same on every layout, and with the sun low no layout has a band at all.
    expect(v(low('ipad'), 'uClearDay')).toEqual([...CLEAR_DAY.deepen]);
    expect(v(low('ipad', CLEAR_DAY.sunDeg[0]), 'uClearDayLow')).toEqual([1, 1, 1]);
  });

  it('the exposure falls from the night to the showcase\'s dusk and stands near the dusk\'s through the day', () => {
    expect(exposureOf(-18)).toBeGreaterThan(exposureOf(0));
    expect(exposureOf(0)).toBeGreaterThan(exposureOf(7.5));
    expect(exposureOf(7.5)).toBe(0.5);
    expect(exposureOf(73.7)).toBeGreaterThan(0.47);
    expect(exposureOf(73.7)).toBeLessThan(0.5);
    // By day it is never over the dusk's: what was fitted at the showcase's dusk is no brighter on the screen at noon.
    for (let deg = 7.5; deg <= 90; deg += 0.5) expect(exposureOf(deg), `${deg}`).toBeLessThanOrEqual(exposureOf(7.5));
  });
});
