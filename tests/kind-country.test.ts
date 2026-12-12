// A kind's Map (src/data/fieldDoor.ts, `KindCountry`; src/data/load.ts, `ownSteps`). A kind's set holds one authored
// place and no picture of the country. Held here, a first form:
//   - at a step after NOW the place's chip shows its own hours (it had a name and no number);
//   - the Temperature layer is the made day's picture of the same step, moved whole so the place reads its chip's number;
//   - the Wind layer is the made day's picture turned and scaled around the place; far from it the made day's stands;
//   - the cloud is the made day's picture covered or cleared around the place until its sky is covered as its chip says;
//   - the made day itself, and the Rain layer under a kind, are read as they were.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { openFieldDoor, readLayerAtStep, readRainAtStep, readStepShown, readTempAtStep, tellKindCountry, tellMadeClock } from '../src/data/fieldDoor';
import { parseFieldsIndex, parseFieldsMeta, stepHourMs, valueAt, windOf, type FieldsMeta, type Picture } from '../src/data/fields';
import { createSource, type SourceValues } from '../src/data/source';

const ROOT = join(__dirname, '..');
const FIELDS = join(ROOT, 'data', 'showcase', 'day', 'fields');
const KINDS = join(ROOT, 'data', 'showcase', 'kinds');
const config = loadConfig();
const DAY_MS = Date.parse(config.showcase.moment);
const json = async (path: string): Promise<unknown> => (existsSync(join(FIELDS, path)) ? JSON.parse(readFileSync(join(FIELDS, path), 'utf8')) : null);
const bytes = async (path: string): Promise<Uint8Array | null> => (existsSync(join(FIELDS, path)) ? new Uint8Array(readFileSync(join(FIELDS, path))) : null);
const instantOf = (kind: string): number => Date.parse((JSON.parse(readFileSync(join(KINDS, kind, 'manifest.json'), 'utf8')) as { instant: string }).instant);
const DENVER = { latitude: 39.7392, longitude: -104.9903 }, MIAMI = { latitude: 25.7617, longitude: -80.1918 }, SEATTLE = { latitude: 47.6062, longitude: -122.3321 };

async function mapOf(query: string): Promise<SourceValues> {
  const address = parseAddress(`/map?mode=capture${query}`, config);
  const source = createSource(config, address, {
    shipped: async (file) => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });
  await source.load(address);
  return source.values(address, DAY_MS, null);
}
const forecastMeta = async (): Promise<FieldsMeta> => parseFieldsMeta(await json(parseFieldsIndex(await json('index.json')).forecast!.meta));
const windAt = (meta: FieldsMeta, picture: Picture, at: { latitude: number; longitude: number }) => windOf(valueAt(meta, 'wind', picture, at.latitude, at.longitude, 0)!, valueAt(meta, 'wind', picture, at.latitude, at.longitude, 1)!, null);

describe.skipIf(!existsSync(join(KINDS, 'blizzard', 'manifest.json')) || !existsSync(join(FIELDS, 'index.json')))('the Map under a kind', () => {
  afterEach(() => { openFieldDoor(null); tellMadeClock(null); tellKindCountry(null); });

  it('at a step the place\'s chip shows its own hours', async () => {
    const now = await mapOf('&kind=blizzard&layer=temperature');
    expect(now.get('city[denver-co].temp')?.text).toBe('15°');
    const three = await mapOf('&kind=blizzard&layer=temperature&step=3');
    expect(three.get('city[denver-co].temp')?.text).toBe(three.get('hour[4].temp')?.text);
    expect(three.get('city[denver-co].temp')?.text).toMatch(/^-?\d+°$/);
    const wind = await mapOf('&kind=blizzard&layer=wind&step=6');
    expect(wind.get('city[denver-co].wind')?.text).toMatch(/^\d+ mph$/);
    const cloud = await mapOf('&kind=hurricane&layer=cloud&step=2');
    expect(cloud.get('city[miami-fl].cloud')?.text).toMatch(/^\d+%$/);
  });

  it('the made day\'s chips at a step are the fields\', as before', async () => {
    const three = await mapOf('&layer=temperature&step=3');
    expect(three.get('city[denver-co].temp')?.text).toBe('59°');
    expect(three.get('city[atlanta-ga].temp')?.text).toBe('74°');
  });

  it('the Temperature layer is the made day\'s picture moved whole to the place\'s number', async () => {
    const kindMs = instantOf('blizzard');
    tellKindCountry(null);
    expect(await readTempAtStep(kindMs, 0, json, bytes)).toBeNull();
    const made = { now: (await readTempAtStep(DAY_MS, 0, json, bytes))!, three: (await readTempAtStep(DAY_MS, 3, json, bytes))! };
    const values = await mapOf('&kind=blizzard&layer=temperature');
    const now = (await readTempAtStep(kindMs, 0, json, bytes))!, three = (await readTempAtStep(kindMs, 3, json, bytes))!;
    const at = (read: typeof now, place: { latitude: number; longitude: number }) => valueAt(read.meta, 'temp', read.picture, place.latitude, place.longitude)!;
    expect(at(now, DENVER)).toBeCloseTo(values.get('now.temp')!.raw as number, 3);
    expect(at(three, DENVER)).toBeCloseTo(values.get('hour[4].temp')!.raw as number, 3);
    // The country keeps the made day's shape: every place is moved by what Denver is.
    expect(at(now, MIAMI) - at(now, DENVER)).toBeCloseTo(at(made.now, MIAMI) - at(made.now, DENVER), 3);
    expect(at(three, SEATTLE) - at(three, DENVER)).toBeCloseTo(at(made.three, SEATTLE) - at(made.three, DENVER), 3);
    expect(now.validMs).toBeUndefined();
  });

  it('the Wind layer blows at the place as its chip says, and far from it as the made day\'s', async () => {
    const kindMs = instantOf('blizzard'), meta = await forecastMeta();
    const made = (await readStepShown('wind', stepHourMs(DAY_MS, 2), json, bytes))!;
    const values = await mapOf('&kind=blizzard&layer=wind&step=2');
    const picture = (await readStepShown('wind', stepHourMs(kindMs, 2), json, bytes))!;
    const here = windAt(meta, picture, DENVER), speed = Number(values.get('city[denver-co].wind')!.text.replace(' mph', ''));
    expect(Math.abs(here.mph - speed)).toBeLessThanOrEqual(2);
    // Blizzard's wind is from the west.
    expect(Math.abs(((here.fromDeg! - 270 + 540) % 360) - 180)).toBeLessThanOrEqual(8);
    const far = windAt(meta, picture, MIAMI), was = windAt(meta, made, MIAMI);
    expect(Math.abs(far.mph - was.mph)).toBeLessThanOrEqual(1);
    expect(picture.data).not.toBe(made.data);
    expect(picture.data.length).toBe(made.data.length);
    // An hour before NOW has no picture, and no layer but the wind is read this way.
    expect(await readStepShown('wind', stepHourMs(kindMs, -1), json, bytes)).toBeNull();
    expect(await readStepShown('temp', stepHourMs(kindMs, 2), json, bytes)).toBeNull();
  });

  it('the cloud is covered at the place as its chip says, and far from it is the made day\'s', async () => {
    const coverAt = (read: { meta: FieldsMeta; picture: Picture }, at: { latitude: number; longitude: number }) => valueAt(read.meta, 'cloud', read.picture, at.latitude, at.longitude)!;
    for (const step of [0, 5]) {
      const made = (await readLayerAtStep('cloud', DAY_MS, step, json, bytes))!;
      const kindMs = instantOf('blizzard');
      const values = await mapOf(`&kind=blizzard&layer=cloud${step > 0 ? `&step=${step}` : ''}`);
      const chip = Number(values.get('city[denver-co].cloud')?.raw);
      expect(chip).toBeGreaterThan(90);
      const under = (await readLayerAtStep('cloud', kindMs, step, json, bytes))!;
      expect(under).not.toBeNull();
      expect(Math.abs(coverAt(under, DENVER) - chip)).toBeLessThan(3);
      // 2,750 km away the made day's cloud stands as it was, to a point.
      expect(Math.abs(coverAt(under, MIAMI) - coverAt(made, MIAMI))).toBeLessThan(1);
      expect(made.picture.data).not.toBe(under.picture.data);
      await mapOf('&layer=cloud');
    }
    // A clear kind clears the sky over its place.
    const sunny = await mapOf('&kind=sunny&layer=cloud');
    const clear = (await readLayerAtStep('cloud', instantOf('sunny'), 0, json, bytes))!;
    expect(Math.abs(coverAt(clear, DENVER) - Number(sunny.get('city[denver-co].cloud')?.raw))).toBeLessThan(3);
  });

  it('the rain is not the made day\'s under a kind, and the made day is read as it was after', async () => {
    const kindMs = instantOf('sunny');
    await mapOf('&kind=sunny&layer=rain');
    expect(await readRainAtStep(kindMs, 0, json, bytes)).toBeNull();
    const under = (await readTempAtStep(kindMs, 0, json, bytes))!;
    await mapOf('&layer=temperature');
    expect(await readTempAtStep(kindMs, 0, json, bytes)).toBeNull();
    const made = (await readTempAtStep(DAY_MS, 0, json, bytes))!;
    expect(made.meta.layers.temp!.offset).toBe(-60);
    expect(under.meta.layers.temp!.offset).not.toBe(-60);
    // The made day's own field at Denver (its chip, 59, is the station's reading).
    expect(valueAt(made.meta, 'temp', made.picture, DENVER.latitude, DENVER.longitude)).toBeCloseTo(63.75, 2);
  });
});
