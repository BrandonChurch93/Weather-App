// THE JOIN AT NOW ON THE MADE DAY (the lead's D1742 of Dec 14, 2026). On the Humidity chart the first column is the
// station's reading and the columns after it are the place's hours. SEEN that morning on main: Seattle 96 then 82,
// New York 58 then 67, Nampa 24 then 31: steps no weather made, since the day is ours to make. Held here: no made
// place steps more than 5 points at the join, no reading at NOW moved, and past the join hour the old curve stands.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { setValues } from '../src/data/load';
import { diskSet, SHOWCASE } from './dataSet';

const JOIN_MOST = 5;
const NOW: Record<string, number> = { 'denver-co': 71, 'nampa-id': 24, 'seattle-wa': 96, 'atlanta-ga': 79, 'new-york-ny': 58 };
const COLUMNS = [0, 2, 3, 4, 5, 6, 7, 8];
const periods = (id: string): number[] =>
  (JSON.parse(readFileSync(join(SHOWCASE, 'hourly', `${id}.json`), 'utf8')).properties.periods as { relativeHumidity: { value: number } }[]).map((p) => p.relativeHumidity.value);

describe('the made day at the join of the reading and the hours', () => {
  it('no place steps more than 5 points of humidity from NOW to the next column', async () => {
    const day = setValues(await diskSet(SHOWCASE), 'showcase');
    // The day holds places with no hours of their own as well (a neighbour's station, a far place): they draw no chart.
    const charted = day.places.filter((p) => p.values['hour[2].hum'] !== undefined);
    expect(charted.map((p) => p.id).sort()).toEqual(Object.keys(NOW).sort());
    for (const place of charted) {
      const chart = COLUMNS.map((k) => Math.round(place.values[`hour[${k}].hum`]!.raw as number));
      expect(Math.abs(chart[0]! - chart[1]!), `${place.id}: ${chart.join(' ')}`).toBeLessThanOrEqual(JOIN_MOST);
    }
  });
  it('no reading at NOW moved, and the chart starts on it', async () => {
    const day = setValues(await diskSet(SHOWCASE), 'showcase');
    for (const place of day.places.filter((p) => p.values['hour[2].hum'] !== undefined)) {
      expect(Math.round(place.values['hum.value']!.raw as number), place.id).toBe(NOW[place.id]);
      expect(Math.round(place.values['hour[0].hum']!.raw as number), place.id).toBe(NOW[place.id]);
    }
  });
  it('the three joined places run evenly to the old curve and keep it after', () => {
    expect(periods('nampa-id').slice(0, 12)).toEqual([24, 25, 28, 32, 35, 39, 42, 45, 46, 48, 48, 48]);
    expect(periods('seattle-wa').slice(0, 12)).toEqual([96, 96, 96, 96, 96, 96, 97, 97, 97, 97, 97, 97]);
    expect(periods('new-york-ny').slice(0, 12)).toEqual([58, 59, 62, 66, 69, 73, 76, 78, 78, 78, 76, 72]);
    for (const id of ['nampa-id', 'seattle-wa', 'new-york-ny']) {
      const run = periods(id).slice(0, 8);
      for (let k = 1; k < run.length; k += 1) expect(Math.abs(run[k]! - run[k - 1]!), `${id} hour ${k}`).toBeLessThanOrEqual(JOIN_MOST);
    }
  });
  it('Denver and Atlanta keep every hour they had', () => {
    expect(periods('denver-co').slice(0, 12)).toEqual([71, 71, 70, 66, 64, 65, 67, 69, 71, 73, 74, 72]);
    expect(periods('atlanta-ga').slice(0, 12)).toEqual([76, 78, 82, 84, 86, 88, 90, 92, 92, 92, 88, 86]);
  });
});
