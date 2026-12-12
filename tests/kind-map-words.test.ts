// The Map's words under a kind (src/data/load.ts, `placeWords`): a kind's set holds one authored place and no picture
// of the country, so the layers have no words of a field. A first form: each such layer says what the place reads now.
// The made day and a layer with words of its own (a storm's, the rain field's) keep the words of 3.11.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource, type MapView, type SourceValues } from '../src/data/source';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const KINDS = join(ROOT, 'data', 'showcase', 'kinds');

async function mapOf(query: string, view: MapView | null = null): Promise<SourceValues> {
  const address = parseAddress(`/map?mode=capture${query}`, config);
  const source = createSource(config, address, {
    shipped: async (file) => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });
  await source.load(address);
  return source.values(address, Date.parse(config.showcase.moment), view);
}
const headline = (values: SourceValues): string | undefined => values.get('map.headline')?.text;

describe.skipIf(!existsSync(join(KINDS, 'blizzard', 'manifest.json')))('the words of the Map under a kind', () => {
  it('a kind with no rain on its map says what its place reads, on every layer', async () => {
    const rain = await mapOf('&kind=blizzard&layer=rain');
    expect(headline(rain)).toBe(`${rain.get('now.condition')!.text} in Denver.`);
    expect(headline(rain)).toBe('Blizzard in Denver.');
    expect(headline(await mapOf('&kind=blizzard&layer=temperature'))).toBe('15° in Denver.');
    expect(headline(await mapOf('&kind=blizzard&layer=wind'))).toBe('38 mph in Denver.');
    const cloud = headline(await mapOf('&kind=blizzard&layer=cloud'));
    expect(cloud === undefined || / in Denver\.$/.test(cloud)).toBe(true);
    expect(headline(await mapOf('&kind=dust&layer=rain'))).toBe('Dust in Denver.');
  });

  it('the words name the place, so it keeps its chip, and they carry no line', async () => {
    const values = await mapOf('&kind=snow&layer=temperature');
    expect(values.ids('city')).toContain('denver-co');
    expect(values.get('map.line')).toBeUndefined();
    expect(values.get('map.headline')?.spoken).toMatch(/ in Denver\.$/);
  });

  it('a layer with words of its own keeps them: the rain field\'s and a storm\'s', async () => {
    expect(headline(await mapOf('&kind=rain&layer=rain'))).toBe('Rain over the Rockies.');
    expect(headline(await mapOf('&kind=tornado&layer=rain'))).toBe('Storms over Denver.');
    expect(headline(await mapOf('&kind=rain&layer=temperature'))).toBe('61° in Denver.');
  });

  it('the made day keeps the words of 3.11 alone', async () => {
    expect(headline(await mapOf('&layer=rain'))).toBe('Storms over Atlanta.');
    expect(headline(await mapOf('&layer=temperature'))).toBe('Heat in the Southwest.');
  });

  it('the made day read with no field (no reader of pictures) says nothing of its place: only a set of one place does', async () => {
    const address = parseAddress('/map?mode=capture&layer=wind', config);
    const bare = createSource(config, address, { shipped: async (file) => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null) });
    await bare.load(address);
    expect(bare.values(address, Date.parse(config.showcase.moment)).get('map.headline')).toBeUndefined();
  });

  it('under a view that does not hold the place the words are not said', async () => {
    expect(headline(await mapOf('&kind=blizzard&layer=temperature', { layout: 'desktop', west: -110, south: 35, east: -100, north: 44 }))).toBe('15° in Denver.');
    expect(headline(await mapOf('&kind=blizzard&layer=temperature', { layout: 'desktop', west: -90, south: 24, east: -78, north: 32 }))).toBeUndefined();
  });
});
