// The day's blue by the sun's height (fault D608, the lead's of 3:08 PM MT, Dec 12, 2026: the live card on Denver at
// 2:57 PM, 98 minutes before sunset, read as dusk, slate navy with a rose band on the line). The clear day's blue is an
// authored gain over the air's own light (CLEAR_DAY) and it entered only from a sun 20 degrees up, whole at 45: Denver's
// sun on Dec 12 stands 27.2 degrees up at noon and 14.1 at 2:57 PM, so a winter day never had the blue. It now enters
// from 6 degrees and is whole at 16. The drawn form is the lab pair beside this head.
import { describe, expect, it } from 'vitest';
import { setSky, skyUniforms } from '../src/world/sky';
import { ozoneSeen } from '../src/world/sky/air';
import { AIR, CLEAR_DAY, LOW_SUN } from '../src/world/sky/constants';

const RAD = Math.PI / 180;
const at = (deg: number): [number, number, number] => [0, Math.sin(deg * RAD), -Math.cos(deg * RAD)];
const sky = (kind: string, sunDeg: number, layout?: string) => {
  const u = skyUniforms();
  setSky(u, { sunDirection: at(sunDeg), sunAltitudeDeg: sunDeg, loop01: 0, kind, layout });
  return u;
};
const v = (u: ReturnType<typeof skyUniforms>, name: string) => u[name].value as number[];
/** How much of the blue a kind has at a sun height, 0 to 1, read on the blue channel of the high sky's gain. */
const share = (kind: string, deg: number, gain: readonly number[] = CLEAR_DAY.deepen): number => (v(sky(kind, deg), 'uClearDay')[2]! - 1) / (gain[2]! - 1);

describe('sky-day-by-sun', () => {
  it('a winter day has the day\'s blue: whole at Denver\'s December noon and nearly whole at the fault\'s own hour', () => {
    for (const kind of ['sunny', 'windy', 'partly_cloudy', 'showers']) {
      expect(share(kind, 27.2), `${kind} noon`).toBeCloseTo(1, 12);
      expect(share(kind, 14.1), `${kind} 2:57 PM`).toBeGreaterThan(0.85);
      expect(share(kind, 73.7), `${kind} June noon`).toBeCloseTo(1, 12);
    }
    expect(CLEAR_DAY.sunDeg[1]).toBeLessThanOrEqual(20);
  });

  it('a dusk keeps its own colours: none of the blue from sunDeg[0] down, and none where the low sun\'s warm band is whole', () => {
    for (const kind of ['sunny', 'windy', 'partly_cloudy', 'showers']) {
      for (const deg of [-30, -6, 0, LOW_SUN.sunDeg[2], CLEAR_DAY.sunDeg[0]]) {
        expect(v(sky(kind, deg), 'uClearDayLow'), `${kind} ${deg}`).toEqual([1, 1, 1]);
        if (deg <= CLEAR_DAY.topSunDeg[0]) expect(v(sky(kind, deg), 'uClearDay'), `${kind} ${deg}`).toEqual([1, 1, 1]);
      }
    }
    // The warm band is whole up to LOW_SUN.sunDeg[2] and gone by sunDeg[3]: the blue enters over its whole range and is whole after it has gone.
    expect(CLEAR_DAY.sunDeg[0]).toBeGreaterThanOrEqual(LOW_SUN.sunDeg[2]);
    expect(CLEAR_DAY.sunDeg[1]).toBeGreaterThanOrEqual(LOW_SUN.sunDeg[3]);
    // Both come in with the sun, never back: the high sky's from topSunDeg, the line's from sunDeg.
    let last = 0;
    for (let deg = CLEAR_DAY.topSunDeg[0] + 1; deg <= CLEAR_DAY.topSunDeg[1]; deg += 1) { const now = share('sunny', deg); expect(now, `${deg}`).toBeGreaterThan(last); last = now; }
    const line = (deg: number) => (v(sky('sunny', deg), 'uClearDayLow')[2]! - 1) / (CLEAR_DAY.deepenLow[2]! - 1);
    last = 0;
    for (let deg = CLEAR_DAY.sunDeg[0] + 1; deg <= CLEAR_DAY.sunDeg[1]; deg += 1) { const now = line(deg); expect(now, `${deg}`).toBeGreaterThan(last); last = now; }
  });

  it('the last hour is the day\'s blue over a warm line: with the sun 5 degrees up the high sky has most of its late gain, the line none', () => {
    const t = (5 - CLEAR_DAY.topSunDeg[0]) / (CLEAR_DAY.topSunDeg[1] - CLEAR_DAY.topSunDeg[0]);
    const ts = t * t * (3 - 2 * t);
    for (const kind of ['sunny', 'windy', 'partly_cloudy', 'showers']) {
      const got = v(sky(kind, 5), 'uClearDay');
      CLEAR_DAY.deepenLate.forEach((gain, i) => expect(got[i], `${kind} ${i}`).toBeCloseTo(gain * ts + 1 - ts, 12));
      expect(v(sky(kind, 5), 'uClearDayLow'), kind).toEqual([1, 1, 1]);
      expect(sky(kind, 5).uOzoneSeen.value, kind).toBeCloseTo(AIR.ozoneSeen.low * (1 - ts), 12);
      // From lateSunDeg[1] up the gain is the day's own, to the bit.
      expect(v(sky(kind, CLEAR_DAY.lateSunDeg[1]), 'uClearDay'), kind).toEqual([...CLEAR_DAY.deepen]);
    }
    expect(ts).toBeGreaterThan(0.5);
    // The late gain keeps the day's hue: more green and less blue than the day's, since the low sun's air is short of green.
    expect(CLEAR_DAY.deepenLate[1]).toBeGreaterThan(CLEAR_DAY.deepen[1]);
    expect(CLEAR_DAY.deepenLate[2]).toBeLessThan(CLEAR_DAY.deepen[2]);
    expect(CLEAR_DAY.lateSunDeg[0]).toBe(5);
    expect(CLEAR_DAY.lateSunDeg[1]).toBeGreaterThanOrEqual(CLEAR_DAY.topSunDeg[1]);
    // No blue in the deep of the twilight: the high sky's share begins no lower than the low sun's band does.
    expect(CLEAR_DAY.topSunDeg[0]).toBeGreaterThanOrEqual(LOW_SUN.sunDeg[0]);
    expect(CLEAR_DAY.topSunDeg[1]).toBeLessThanOrEqual(CLEAR_DAY.sunDeg[1]);
    // A kind with its own row keeps one pair of heights.
    expect(v(sky('hot', 11.91), 'uClearDay')).toEqual([1, 1, 1]);
    expect(v(sky('cold', 5), 'uClearDay')).toEqual([1, 1, 1]);
  });

  it('Hot keeps its approved hour to the bit: no blue at 11.91 degrees, the common gains whole from its upper height', () => {
    const row = CLEAR_DAY.byKind.hot!;
    expect([...row.deepen]).toEqual([...CLEAR_DAY.deepen]);
    expect([...row.deepenLow]).toEqual([...CLEAR_DAY.deepenLow]);
    expect(row.sunDeg[0]).toBeGreaterThanOrEqual(11.91);
    for (const layout of [undefined, 'desktop', 'ipad', 'iphone']) {
      expect(v(sky('hot', 11.91, layout), 'uClearDay'), `${layout}`).toEqual([1, 1, 1]);
      expect(v(sky('hot', 11.91, layout), 'uClearDayLow'), `${layout}`).toEqual([1, 1, 1]);
    }
    expect(v(sky('hot', row.sunDeg[1]), 'uClearDay')).toEqual([...CLEAR_DAY.deepen]);
    expect(v(sky('hot', 60), 'uClearDayLow')).toEqual([...CLEAR_DAY.deepenLow]);
  });

  it('Cold keeps its approved hour to the bit and holds its pale through the afternoon', () => {
    const row = CLEAR_DAY.byKind.cold!;
    expect(v(sky('cold', 28.15), 'uClearDay')).toEqual([...row.deepen]);
    expect(v(sky('cold', 28.15), 'uClearDayLow')).toEqual([...row.deepenLow]);
    // 3:00 PM of its January day, the sun about 17 degrees up: the whole of it.
    expect(share('cold', 17, row.deepen)).toBeCloseTo(1, 12);
    expect(row.sunDeg[1]).toBeLessThanOrEqual(17);
  });

  it('the line is the day\'s pale where the blue stands: the ozone seen leaves with the blue, and only for a kind on the common row', () => {
    const seen = (kind: string, deg: number) => sky(kind, deg).uOzoneSeen.value as number;
    for (const kind of ['sunny', 'windy', 'partly_cloudy', 'showers']) {
      expect(seen(kind, CLEAR_DAY.topSunDeg[0]), `${kind} low`).toBe(AIR.ozoneSeen.low);
      expect(seen(kind, CLEAR_DAY.sunDeg[1]), `${kind} whole`).toBeCloseTo(AIR.ozoneSeen.high + (AIR.ozoneSeen.low - AIR.ozoneSeen.high) * (1 - share(kind, CLEAR_DAY.sunDeg[1])), 12);
      expect(seen(kind, 14.1), `${kind} 2:57 PM`).toBeLessThan(AIR.ozoneSeen.low * 0.2);
      expect(seen(kind, -6), `${kind} dusk`).toBe(AIR.ozoneSeen.low);
    }
    // A kind with its own row and a kind under a whole deck keep the share of their sun's height: their approved frames stand.
    for (const kind of ['hot', 'cold', 'rainbow', 'thunderstorm', 'tornado']) for (const deg of [7.5, 11.91, 14.1, 28.15, 60]) expect(seen(kind, deg), `${kind} ${deg}`).toBe(ozoneSeen(deg));
  });

  it('iPad\'s band on the line comes in between its own sun heights: none behind the ring\'s words at 7:10 PM, the whole share at every own hour (D639)', () => {
    const band = CLEAR_DAY.lowSunDegByLayout.ipad!;
    expect(Object.keys(CLEAR_DAY.lowSunDegByLayout)).toEqual(['ipad']);
    // Up to the first height the line's gain on iPad is the high sky's own by the day's share, no band over it.
    for (const kind of ['sunny', 'showers', 'partly_cloudy']) for (const deg of [10, 13.5, band[0]]) {
      const u = sky(kind, deg, 'ipad'), day = (deg - CLEAR_DAY.sunDeg[0]) / (CLEAR_DAY.sunDeg[1] - CLEAR_DAY.sunDeg[0]), s = Math.min(1, day) ** 2 * (3 - 2 * Math.min(1, day));
      for (let c = 0; c < 3; c += 1) expect(v(u, 'uClearDayLow')[c]!, `${kind} ${deg}`).toBeCloseTo(CLEAR_DAY.deepen[c]! * s + (1 - s), 12);
    }
    // From the second height it has iPad's whole share, as before: Cold's winter noon is the lowest own hour with a band.
    expect(band[1]).toBeLessThanOrEqual(28.15);
    expect(band[0]).toBeGreaterThanOrEqual(13.5);
    for (const deg of [band[1], 28.15, 73.7]) for (let c = 0; c < 3; c += 1) expect(v(sky('sunny', deg, 'ipad'), 'uClearDayLow')[c]!, `${deg}`).toBeCloseTo(CLEAR_DAY.deepen[c]! + (CLEAR_DAY.deepenLow[c]! - CLEAR_DAY.deepen[c]!) * CLEAR_DAY.lowByLayout.ipad!, 12);
    // Between the two it only rises, and no other layout is touched at any height.
    let last = -1;
    for (let deg = band[0]; deg <= band[1]; deg += 0.5) { const g = v(sky('sunny', deg, 'ipad'), 'uClearDayLow')[1]!; expect(g, `${deg}`).toBeGreaterThanOrEqual(last); last = g; }
    for (const layout of ['desktop', 'iphone']) for (const deg of [13.5, 20, 28.15]) expect(v(sky('sunny', deg, layout), 'uClearDayLow'), `${layout} ${deg}`).toEqual(v(sky('sunny', deg), 'uClearDayLow'));
    expect(v(sky('sunny', 28.15), 'uClearDayLow')).toEqual([...CLEAR_DAY.deepenLow]);
  });

  it('a kind with a deck that is whole takes none of it at any hour', () => {
    for (const kind of ['rainbow', 'thunderstorm', 'cloudy', 'rain', 'tornado', 'snow']) for (const deg of [7.5, 14.1, 27.2, 60]) expect(v(sky(kind, deg), 'uClearDay'), `${kind} ${deg}`).toEqual([1, 1, 1]);
  });
});
