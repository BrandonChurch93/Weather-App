// THE PRESSURE'S WORD WHERE NO READING STANDS 3 HOURS BACK (src/data/values.ts, `TREND_REACH_FROM_MS`). SEEN on a Live
// page, Denver, Dec 12, 2026, 7:39 PM MT: "29.97 in" with no word under it, 23 minutes after "29.94 in" and "Rising":
// the station shown had sent nothing for two hours of the afternoon. Held here: the word is then worked from the
// nearest reading 2 hours to 4 hours 30 minutes back, at the rate of 3 hours; "past 3 hours" keeps its figure only
// from a reading 3 hours back; with nothing in reach the word alone comes from the next station of the ladder that
// has both readings (the lead's ruling D760); with none there is no word.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource, type SourceValues } from '../src/data/source';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const json = async (file: string): Promise<unknown> => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null);
const bytes = async (file: string): Promise<Uint8Array | null> => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
interface Reading { properties: { timestamp: string; barometricPressure: { value: number }; seaLevelPressure?: { value: number } } }

type Kept = readonly { hoursBack: number; underPa: number }[];
const SET = 'data/showcase/kinds/sunny/';
/** The set's second station (its stations file names it; the set ships no reading of it). */
const NEXT = 'KBKF';

/**
 * The sunny set with the list of its station's readings kept only at these hours back, each so many pascals under the
 * newest. With `next`, the second station of the ladder answers too: the same newest reading and its own list.
 */
async function valuesWith(kept: Kept, next?: Kept): Promise<SourceValues> {
  const listOf = (reply: { features: Reading[] }, hours: Kept): unknown => {
    const newest = reply.features.reduce((a, b) => (Date.parse(a.properties.timestamp) >= Date.parse(b.properties.timestamp) ? a : b));
    const at = Date.parse(newest.properties.timestamp);
    const made = hours.map(({ hoursBack, underPa }): Reading => {
      const one = JSON.parse(JSON.stringify(newest)) as Reading;
      one.properties.timestamp = new Date(at - hoursBack * 3600000).toISOString().replace('.000Z', '+00:00');
      one.properties.barometricPressure.value -= underPa;
      if (one.properties.seaLevelPressure) one.properties.seaLevelPressure.value -= underPa;
      return one;
    });
    return { ...reply, features: [newest, ...made] };
  };
  const shipped = async (file: string): Promise<unknown> => {
    if (next && file === `${SET}manifest.json`) {
      const manifest = (await json(file)) as { files: string[] };
      return { ...manifest, files: [...manifest.files, `obs/${NEXT}.json`, `obslist/${NEXT}.json`] };
    }
    if (next && file === `${SET}obs/${NEXT}.json`) return json(`${SET}obs/KBJC.json`);
    if (next && file === `${SET}obslist/${NEXT}.json`) return listOf((await json(`${SET}obslist/KBJC.json`)) as { features: Reading[] }, next);
    const reply = (await json(file)) as { features?: Reading[] } | null;
    if (reply === null || file !== `${SET}obslist/KBJC.json` || !reply.features) return reply;
    return listOf(reply as { features: Reading[] }, kept);
  };
  const at = parseAddress('/pressure?mode=capture&kind=sunny', config);
  const source = createSource(config, at, { shipped, shippedBytes: bytes });
  await source.load(at);
  return source.values(at, Date.parse(config.showcase.moment));
}

describe.skipIf(!existsSync(join(ROOT, 'data', 'showcase', 'kinds', 'sunny', 'manifest.json')))('the pressure\'s word where no reading stands 3 hours back', () => {
  it('a reading 3 hours back gives the figure and the word, as before', async () => {
    const values = await valuesWith([{ hoursBack: 1, underPa: 100 }, { hoursBack: 3, underPa: 300 }]);
    expect(values.get('pres.past3')?.text).toBe('+0.09 in');
    expect(values.get('pres.trend')?.text).toBe('Rising');
  });

  it('none 3 hours back, one 3 hours 55 minutes back: the word is there, worked at the rate of 3 hours; the figure is not', async () => {
    const values = await valuesWith([{ hoursBack: 1, underPa: 30 }, { hoursBack: 3 + 55 / 60, underPa: 270 }]);
    expect(values.get('pres.past3')).toBeUndefined();
    expect(values.get('pres.trend')?.text).toBe('Rising');
    // 270 Pa in 3 h 55 min is 0.0797 in; at the rate of 3 hours 0.0611 in.
    expect(values.get('pres.trend')?.raw).toBe(0.06);
  });

  it('the word is Falling and Steady by the same step as ever', async () => {
    expect((await valuesWith([{ hoursBack: 2.2, underPa: -200 }])).get('pres.trend')?.text).toBe('Falling');
    expect((await valuesWith([{ hoursBack: 4.2, underPa: 60 }])).get('pres.trend')?.text).toBe('Steady');
  });

  it('nothing between 2 hours and 4 hours 30 minutes back: no word, no figure', async () => {
    for (const kept of [[{ hoursBack: 0.5, underPa: 100 }, { hoursBack: 1.9, underPa: 300 }], [{ hoursBack: 4.6, underPa: 300 }], []]) {
      const values = await valuesWith(kept);
      expect(values.get('pres.value'), JSON.stringify(kept)).toBeDefined();
      expect(values.get('pres.trend'), JSON.stringify(kept)).toBeUndefined();
      expect(values.get('pres.past3'), JSON.stringify(kept)).toBeUndefined();
    }
  });

  it('nothing in reach at the station shown: the word alone comes from the next station of the ladder that has both readings', async () => {
    const values = await valuesWith([{ hoursBack: 1, underPa: 30 }], [{ hoursBack: 3, underPa: -300 }]);
    expect(values.get('pres.trend')?.text).toBe('Falling');
    expect(values.get('pres.past3')).toBeUndefined();
    // The station shown is asked first: its own reading in reach decides, not the next station's.
    const own = await valuesWith([{ hoursBack: 4, underPa: 0 }], [{ hoursBack: 3, underPa: -300 }]);
    expect(own.get('pres.trend')?.text).toBe('Steady');
    // A next station with nothing in reach either: no word.
    expect((await valuesWith([{ hoursBack: 1, underPa: 30 }], [{ hoursBack: 1.5, underPa: 300 }])).get('pres.trend')).toBeUndefined();
  });
});
