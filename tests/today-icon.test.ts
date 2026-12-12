// TODAY's icon in the week row under each of the 25 kinds (kit/spec/DATA.md 3.6, the row `day icon`; 4.5: "Hour and day
// icons use only rules 6 and 7 and the moon rule"). A day reads its own high for rule 6; TODAY's high is today high (3.6,
// 3.4), so under `hot`, where the reply starts at Tonight and the first period holds the night's low, TODAY is I31.
// Under `tornado` TODAY stays the forecast's own icon: rule 1 is not a day's rule.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
/** TODAY's icon under each kind's own set, as the sets on disk give it (read Dec 11, 2026; only `hot` moved, from I01). */
const TODAY: Record<string, string> = {
  sunny: 'I01', partly_cloudy: 'I03', cloudy: 'I05', rain: 'I12', showers: 'I14', rainbow: 'I12', heavy_rain: 'I13', thunderstorm: 'I17',
  snow: 'I20', blizzard: 'I21', ice: 'I24', fog: 'I27', haze: 'I28', smoke: 'I29', dust: 'I30', windy: 'I25', hot: 'I31', cold: 'I32',
  tornado: 'I17', hurricane: 'I34', clear_night: 'I06', stars: 'I01', partly_cloudy_night: 'I09', full_moon: 'I39', northern_lights: 'I07',
};

describe('the week row: TODAY\'s icon under each kind', () => {
  it('names every kind of the config', () => {
    expect(Object.keys(TODAY).sort()).toEqual(Object.keys(config.kinds).sort());
  });
  it.each(Object.keys(config.kinds))('%s', async (kind) => {
    const address = parseAddress(`/?mode=capture&kind=${kind}`, config);
    const source = createSource(config, address);
    await source.load(address);
    const values = source.scene(address, Date.parse(config.showcase.moment));
    expect(values?.get('day[0].icon')?.raw).toBe(TODAY[kind]);
  });
});
