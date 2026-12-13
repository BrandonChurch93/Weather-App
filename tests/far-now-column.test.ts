// A PLACE OUTSIDE THE PRESSURE FIELD HANDS THE PAGE ONE COLUMN, NOW (fault row 526; kit/spec/DATA.md 12.6 and 3.5).
// SEEN on a Live page of Anchorage, Dec 12, 2026, 10:44 PM MT: Pressure with no NEXT 6 HOURS, no sentence and no chart.
// The kit rules the first two hidden there and the chart kept as its NOW column alone ("for a place outside the grids
// ... the hour pressure shows its NOW column alone"). Held here, the data's part: the field gives no step at Anchorage,
// Honolulu or San Juan, and the values then hold exactly one column of pressure, the reading itself, under "NOW".
// Whether a chart of one column is drawn is the reading pages' (src/ui/screens/reading/parts.tsx).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { pressureStepsOf } from '../src/data/fields';
import { screenValues, setValues } from '../src/data/load';
import type { Values } from '../src/ui/screens/contract';
import { chartColumns } from '../src/ui/screens/reading/parts';
import { diskSet, fromDisk, SHOWCASE } from './dataSet';

const ROOT = join(__dirname, '..');
const FIELDS = join(ROOT, 'data/showcase/day/fields');
const INSTANT = Date.parse(loadConfig().showcase.moment);
const bytes = async (file: string): Promise<Uint8Array | null> => (existsSync(file) ? new Uint8Array(readFileSync(file)) : null);
const DENVER = { id: 'denver-co', latitude: 39.7392, longitude: -104.9903 };
// The three places of DATA.md 12.6 that lie outside the field.
const FAR = [
  { id: 'anchorage-ak', latitude: 61.2181, longitude: -149.9003 },
  { id: 'honolulu-hi', latitude: 21.3069, longitude: -157.8583 },
  { id: 'san-juan-pr', latitude: 18.4655, longitude: -66.1057 },
];

describe.skipIf(!existsSync(join(FIELDS, 'forecast')))('a place outside the pressure field', () => {
  it('the field gives no step there, and the page is handed one column of pressure: NOW', async () => {
    const steps = await pressureStepsOf([DENVER, ...FAR], INSTANT, (file) => fromDisk(join(FIELDS, file)), (file) => bytes(join(FIELDS, file)));
    expect(steps[DENVER.id]?.filter((s) => s !== null)).toHaveLength(8);
    for (const place of FAR) {
      const far = steps[place.id];
      expect((far ?? []).filter((s) => s !== null), place.id).toEqual([]);
      // The made day's Denver with the steps a far place has: its own reading, and nothing of the field.
      const set = setValues(await diskSet(SHOWCASE), 'showcase', far === undefined ? {} : { pressureSteps: { [DENVER.id]: far } });
      const values = screenValues(set, DENVER.id) as unknown as Values;
      const columns = chartColumns(values, 'pres');
      expect(columns.map((column) => [column.value.text, column.label?.text]), place.id).toEqual([[values.get('pres.value')?.short, 'NOW']]);
      expect([1, 2, 3, 4, 5, 6, 7, 8].map((k) => values.get(`hour[${k}].pres`)), place.id).toEqual(Array(8).fill(undefined));
      expect(values.get('pres.value')?.text, place.id).toBe('29.92 in');
      expect(values.get('pres.next6'), place.id).toBeUndefined();
      expect(values.get('pres.outlook'), place.id).toBeUndefined();
    }
  });
});
