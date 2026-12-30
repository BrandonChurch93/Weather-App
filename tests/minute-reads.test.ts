// Round 36 (Dec 30, 2026): the set is read once a minute, not back and forth at a minute's turn; the field's words and
// the cities they name are read in one reading; the rain's cells are tested against the place's miles by a quick
// bound first, with the same answer as the whole sum; the towns' file is asked for as a first visit starts; a check's
// notes name every request the page saw refused.
// MEASURED Dec 30, 2026 (software drawing, 820 by 1180 at 2, the live set, CPU profiles of the page's thread): one
// tick of a Now tap read the set 5 times, 309 ms; a Forecast tap read it once more, 42 ms; the whole sum for every
// cell was 141 ms of those 309. The same asks answered from the minutes kept: 0.1 to 0.2 ms each (19 to 29 ms read).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { milesBetween, withinMilesOf } from '../src/data/places';

const source = readFileSync(new URL('../src/data/source.ts', import.meta.url), 'utf8');
const load = readFileSync(new URL('../src/data/load.ts', import.meta.url), 'utf8');
const words = readFileSync(new URL('../src/data/mapWords.ts', import.meta.url), 'utf8');
const main = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');

describe('the miles about one place (withinMilesOf)', () => {
  it('answers as the whole sum does: near and far, across the date line, by the poles, at no miles and at many', () => {
    let seed = 12345;
    const next = (): number => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    const clampLat = (lat: number): number => Math.max(-90, Math.min(90, lat));
    const places: [number, number][] = [[39.7392, -104.9903], [21.3069, -157.8583], [64.8378, -147.7164], [89.9, 10], [-89.5, 0], [0, 179.9], [0, -179.9], [25.7617, -80.1918]];
    let asked = 0, wrong = 0;
    for (const [lat, lon] of places) {
      for (const miles of [0, 1, 30, 120, 500, 3000, 13000]) {
        const near = withinMilesOf(lat, lon, miles);
        for (let i = 0; i < 2000; i += 1) {
          // Half of the points within four degrees of the place, half anywhere on the globe.
          const a = clampLat(i % 2 ? lat + (next() - 0.5) * 8 : (next() - 0.5) * 180);
          const b = i % 2 ? lon + (next() - 0.5) * 8 : (next() - 0.5) * 360;
          asked += 1;
          if (near(a, b) !== (milesBetween(lat, lon, a, b) <= miles)) wrong += 1;
        }
        // The place itself and points a hair inside and outside the miles due north and due east.
        const step = miles / 69.09;
        for (const [a, b] of [[lat, lon], [clampLat(lat + step * 0.999), lon], [clampLat(lat + step * 1.001), lon], [lat, lon + step * 0.999], [lat, lon + step * 1.001]] as [number, number][]) {
          asked += 1;
          if (near(a, b) !== (milesBetween(lat, lon, a, b) <= miles)) wrong += 1;
        }
      }
    }
    expect(asked).toBe(8 * 7 * 2005);
    expect(wrong).toBe(0);
  });

  it("is the test the rain's motion uses for its cells", () => {
    expect(words).toContain('withinMilesOf(here.latitude, here.longitude, RAIN_MOTION_WITHIN_MILES)');
  });
});

describe('the set read at a minute (src/data/source.ts, readAgain)', () => {
  it('keeps the last minutes read, with what they were read from, and lays one back when it is asked again', () => {
    expect(source).toContain('const MINUTES_KEPT = 3;');
    const body = source.slice(source.indexOf('function readAgain('));
    const end = body.indexOf('\n  }\n');
    const own = body.slice(0, end);
    expect(own).toContain('const kept = minutesRead.find((one) => one.raw === raw && Math.floor((one.made.instantMs ?? Number.NaN) / MINUTE_MS) === minute && sameButInstant(one.made, made) && !endedBy(one.values, worldMs));');
    // A minute kept is laid back as it was read, never mixed with another; a reading anew is kept for the next ask.
    expect(own).toContain('held.set(key, { ...found, raw, values: remember(kept.values), made: kept.made });');
    expect(own).toContain('minutesRead = [{ raw, made, values }, ...minutesRead.filter((one) => one.raw === raw)].slice(0, MINUTES_KEPT);');
  });

  it("reads the field's words and the cities they name once (src/data/load.ts)", () => {
    expect(load).toContain('const field = mapFieldUnder(wordsRead, context, null);');
    expect(load).not.toMatch(/mapFieldWords\(|mapFieldNamed\(/);
  });
});

describe("a visitor's page (src/app/main.tsx)", () => {
  it("asks for the towns' file as a first visit starts, and not where a place is kept", () => {
    expect(main).toContain('if (visitor && !savedPlace) townsAhead();');
    expect(main.indexOf('if (visitor && !savedPlace) townsAhead();')).toBeGreaterThan(main.indexOf('const savedPlace = visitor && !requestedPlace ? readLocation() : null;'));
  });

  it("notes each request it saw refused, its status and its address, once (the check's log)", () => {
    expect(main).toContain('if (visitor && reply.status >= 400) refusedNote(`a request came back ${reply.status}: ${at}`); return reply;');
    expect(main).toContain('if (typeof status === \'number\' && status >= 400) refusedNote(`a request came back ${status}: ${entry.name}`);');
    expect(main).toContain("refusedNote = (word: string): void => { if (!noted.has(word)) { noted.add(word); uxNote(word); } };");
  });
});
