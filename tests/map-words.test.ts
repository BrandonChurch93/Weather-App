// The map's headline and line on the temperature, wind and cloud layers (DATA 3.11), the regions of 7.5 and the headline cities of 7.6.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { gridLatLon, gridPosition, parseFieldsMeta } from '../src/data/fields';
import { HEADLINE_STORM_MILES, STORM_KNOWN_PEOPLE, headlineFits, headlineCityOf, mapRainWords, stormCityOf, stormTownOf } from '../src/data/load';
import { ANCHOR_CITIES, headlineCities, mapFieldWords, type CityRead, type MapContext } from '../src/data/mapWords';
import { parseAlerts } from '../src/data/parse';
import { STORM_PLACE_MILES, milesBetween, parsePlaces } from '../src/data/places';
import { REGION_STATES, parseStateLines, regionAt, regionOfCity, regionOfState, regionWords, stateAt } from '../src/data/regions';
import { createSource } from '../src/data/source';
import { holdsPlace, type Written } from '../src/data/values';
import { balancedLines } from '../src/ui/screens/group3/chipRoom';
import { typeWidth } from '../src/ui/type/width';
import { fromDisk } from './dataSet';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const INSTANT = Date.parse(config.showcase.moment);
const json = (file: string): unknown => JSON.parse(readFileSync(join(ROOT, file), 'utf8'));
const bytes = async (file: string): Promise<Uint8Array | null> => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
const city = (name: string, state: string, latitude: number, longitude: number, read: Partial<CityRead> = {}): CityRead => ({ id: `${name.toLowerCase().replace(/ /g, '-')}-${state.toLowerCase()}`, name, state, latitude, longitude, population: 500000, tempF: null, wind: null, cloud: null, ...read });
const QUIET: MapContext = { current: null, storm: null, underWarning: new Set() };

describe('the regions named in sentences (7.5)', () => {
  const lines = parseStateLines(json('pipeline/showcase/states.json'))!;
  it('Phoenix and El Paso fall in Southwest, Omaha in Plains, Chicago in Great Lakes, Seattle and Boise in Northwest, Denver in Front Range', () => {
    const at = (state: string, latitude: number, longitude: number) => regionOfCity({ state, latitude, longitude });
    expect([at('AZ', 33.4484, -112.074), at('TX', 31.7619, -106.485), at('NE', 41.2565, -95.9345), at('IL', 41.8781, -87.6298), at('WA', 47.6062, -122.3321), at('ID', 43.615, -116.2023), at('CO', 39.7392, -104.9903)]).toEqual(['Southwest', 'Southwest', 'Plains', 'Great Lakes', 'Northwest', 'Northwest', 'Front Range']);
    // The state lines say the same of each point, and a point of Colorado outside the box is Rockies.
    expect([regionAt(lines, -112.074, 33.4484), regionAt(lines, -106.485, 31.7619), regionAt(lines, -95.9345, 41.2565), regionAt(lines, -87.6298, 41.8781), regionAt(lines, -122.3321, 47.6062), regionAt(lines, -116.2023, 43.615)]).toEqual(['Southwest', 'Southwest', 'Plains', 'Great Lakes', 'Northwest', 'Northwest']);
    expect(at('CO', 39.0639, -108.5506)).toBe('Rockies');
    expect([at('TX', 32.7767, -96.797), at('AK', 61.2, -149.9), at(null as unknown as string, 0, 0)]).toEqual(['Texas', null, null]);
  });
  it('every state of the lower 48 and the District is in one region and no more; the sea, the lakes and other countries are in none', () => {
    const listed = Object.values(REGION_STATES).flat();
    expect(new Set(listed).size).toBe(listed.length);
    expect([...listed, 'TX'].sort()).toEqual(lines.states.map((s) => s.code).sort());
    expect(lines.states).toHaveLength(49);
    for (const s of lines.states) expect(regionOfState(s.code, -100)).not.toBeNull();
    expect([stateAt(lines, -86.9, 43.5), stateAt(lines, -79.9, 25.5), stateAt(lines, -79.3832, 43.6532), stateAt(lines, -117.0382, 32.5149)]).toEqual([null, null, null, null]);
  });
  it('written with "the", but for California and Texas', () => {
    expect([regionWords('Plains'), regionWords('Front Range'), regionWords('California'), regionWords('Texas')]).toEqual(['the Plains', 'the Front Range', 'California', 'Texas']);
  });
  it('a grid position read back gives its latitude and longitude', () => {
    const meta = parseFieldsMeta(json('data/showcase/shapes/fields-now-meta.json'));
    const there = gridPosition(meta.grid, 39.7392, -104.9903);
    const back = gridLatLon(meta.grid, there.x, there.y);
    expect(back.latitude).toBeCloseTo(39.7392, 6);
    expect(back.longitude).toBeCloseTo(-104.9903, 6);
  });
});

describe('the rules of the map headline on temperature, wind and cloud (3.11)', () => {
  it('a fixture with the warmest headline city in Dallas at 101° reads "Heat in Texas."', () => {
    const words = mapFieldWords({ cities: [city('Dallas', 'TX', 32.7767, -96.797, { tempF: 101 }), city('Phoenix', 'AZ', 33.4484, -112.074, { tempF: 99 })], windRegion: null, cloudRegion: null }, QUIET);
    expect(words.temperature?.['map.headline']?.text).toBe('Heat in Texas.');
    expect(words.temperature?.['map.line']?.text).toBe('101° in Dallas.');
    expect(words.temperature?.['map.line']?.spoken).toBe('101 degrees in Dallas.');
    expect(words.wind).toBeUndefined();
    expect(words.cloud).toBeUndefined();
  });
  it('94° is not heat, 95° is; the second sentence needs the current place behind the rain', () => {
    const at = (tempF: number, context = QUIET) => mapFieldWords({ cities: [city('Phoenix', 'AZ', 33.4484, -112.074, { tempF })], windRegion: null, cloudRegion: null }, context).temperature;
    // Restated Dec 12, 2026 (before: `expect(at(94)).toBeUndefined()`): under 95 the layer is no longer wordless, it says where it is warmest.
    expect(at(94)?.['map.headline']?.text).toBe('Warmest in the Southwest.');
    expect(at(94)?.['map.line']?.text).toBe('94° in Phoenix.');
    expect(at(95)?.['map.headline']?.text).toBe('Heat in the Southwest.');
    expect(at(95, { ...QUIET, current: { name: 'Denver', coolerBehindRain: false } })?.['map.line']?.text).toBe('95° in Phoenix.');
    expect(at(95, { ...QUIET, current: { name: 'Denver', coolerBehindRain: true } })?.['map.line']?.text).toBe('95° in Phoenix. Cooler behind the rain in Denver.');
  });
  it('wind: the headline city with the highest wind at 20 mph or more; the gust sentence needs a warning with a gust; under 20 the region comes from the cells and the line takes its iPhone form', () => {
    const omaha = city('Omaha', 'NE', 41.2565, -95.9345, { wind: { mph: 21, fromDeg: 180, gustMph: 30 } });
    const calm = city('Chicago', 'IL', 41.8781, -87.6298, { wind: { mph: 19, fromDeg: 270, gustMph: null } });
    const windy = mapFieldWords({ cities: [calm, omaha], windRegion: null, cloudRegion: null }, QUIET).wind;
    expect([windy?.['map.headline']?.text, windy?.['map.line']?.text]).toEqual(['Wind across the Plains.', 'South at 21 mph in Omaha.']);
    const withStorm = mapFieldWords({ cities: [calm, omaha], windRegion: null, cloudRegion: null }, { ...QUIET, storm: { city: 'Atlanta', gustMph: 70 } }).wind;
    expect(withStorm?.['map.line']?.text).toBe('South at 21 mph in Omaha. Gusts to 70 mph near Atlanta.');
    expect(mapFieldWords({ cities: [calm, omaha], windRegion: null, cloudRegion: null }, { ...QUIET, storm: { city: 'Atlanta', gustMph: null } }).wind?.['map.line']?.text).toBe('South at 21 mph in Omaha.');
    const byCells = mapFieldWords({ cities: [calm], windRegion: 'Rockies', cloudRegion: null }, QUIET).wind;
    // 3.11: when no headline city in view reaches 20 mph the iPhone form of the line is used. Its first sentence
    // needs the current place and the cells at 20 mph or more; here there is neither, so the city's sentence stands alone.
    expect([byCells?.['map.headline']?.text, byCells?.['map.line']?.text]).toEqual(['Wind across the Rockies.', '19 mph in Chicago.']);
    const cells = { windy: { latitude: [39.7, 39.8], longitude: [-101, -100.5], region: ['Plains', 'Plains'], frontRange: [false, false] }, overcast: null, clear: null };
    const fromDenver = mapFieldWords({ cities: [calm], windRegion: 'Plains', cloudRegion: null, cells }, { ...QUIET, current: { name: 'Denver', coolerBehindRain: false, latitude: 39.7392, longitude: -104.9903 } }).wind;
    expect(fromDenver?.['map.line']?.text).toBe('Strongest east of Denver. 19 mph in Chicago.');
    expect(mapFieldWords({ cities: [calm], windRegion: null, cloudRegion: null }, QUIET).wind).toBeUndefined();
  });
  it('cloud: the two headline cities with the most cloud at 88 percent or more that are not under a warning, larger population first on a tie', () => {
    const cities = [city('Seattle', 'WA', 47.6062, -122.3321, { cloud: 100, population: 780995 }), city('Atlanta', 'GA', 33.749, -84.388, { cloud: 100, population: 520070 }), city('Chicago', 'IL', 41.8781, -87.6298, { cloud: 100, population: 2721308 }), city('Boise', 'ID', 43.615, -116.2023, { cloud: 87 })];
    const words = mapFieldWords({ cities, windRegion: null, cloudRegion: 'Great Lakes' }, { current: null, storm: { city: 'Atlanta', gustMph: 70 }, underWarning: new Set(['atlanta-ga']) }).cloud;
    expect([words?.['map.headline']?.text, words?.['map.line']?.text]).toEqual(['Cloud over the Great Lakes.', 'Overcast in Chicago and Seattle. Storm cloud over Atlanta.']);
    expect(mapFieldWords({ cities: [cities[3]!], windRegion: null, cloudRegion: 'Northwest' }, QUIET).cloud?.['map.line']).toBeUndefined();
    expect(mapFieldWords({ cities, windRegion: null, cloudRegion: null }, QUIET).cloud).toBeUndefined();
  });
});

describe.skipIf(!existsSync(join(ROOT, 'data/showcase/day/fields/now/2026061902/cloud.png')))('the showcase day, through the source: the words of the approved desktop pictures', () => {
  const read = async (layer: string, options: Parameters<typeof createSource>[2] = {}) => {
    const address = parseAddress(`/map?mode=capture&layer=${layer}`, config);
    const source = createSource(config, address, { shipped: (file) => fromDisk(join(ROOT, file)), shippedBytes: bytes, ...options });
    await source.load(address);
    const v = source.values(address, INSTANT);
    return [v.get('map.headline')?.text, v.get('map.line')?.text];
  };
  it('the headline cities: the saved places, the eleven anchors and every place of 250,000 people or more', () => {
    const places = parsePlaces(json('data/places/places.json'));
    const cities = headlineCities([{ id: 'nampa-id', name: 'Nampa', state: 'ID', latitude: 43.5407, longitude: -116.5635 }], places);
    const ids = cities.map((c) => c.id);
    for (const anchor of ANCHOR_CITIES) expect(ids).toContain(anchor);
    expect(ids).toContain('nampa-id');
    expect(ids).toContain('omaha-ne');
    expect(cities.filter((c) => c.population < 250000).map((c) => c.id)).toEqual(['nampa-id']);
  });
  it('temperature: "Heat in the Southwest." / "103° in Phoenix. Cooler behind the rain in Denver."', async () => {
    expect(await read('temperature')).toEqual(['Heat in the Southwest.', '103° in Phoenix. Cooler behind the rain in Denver.']);
  });
  it('wind: "Wind across the Plains." / "South at 21 mph in Omaha. Gusts to 70 mph near Atlanta."', async () => {
    expect(await read('wind')).toEqual(['Wind across the Plains.', 'South at 21 mph in Omaha. Gusts to 70 mph near Atlanta.']);
  });
  it('cloud: "Cloud over the Great Lakes." / "Overcast in Chicago and Seattle. Storm cloud over Atlanta."', async () => {
    expect(await read('cloud')).toEqual(['Cloud over the Great Lakes.', 'Overcast in Chicago and Seattle. Storm cloud over Atlanta.']);
  });
  it('rain: a storm whose place (8.1) is no headline city, with no headline city within 30 miles: the headline names the storm place (3.11 with 7.6 as D1876 amends them), never a far headline city and never a far saved place; the chip after the place in view is at the storm place', async () => {
    // The day's one warning, moved 13.7 degrees west to the Red River: Denver is the nearest saved place, 500 miles off.
    const moved = async (file: string): Promise<unknown> => {
      const reply = await fromDisk(join(ROOT, file));
      if (!file.endsWith('/alerts.json')) return reply;
      const alerts = structuredClone(reply) as { features: { geometry: { coordinates: number[][][] }; properties: { parameters: { eventMotionDescription: string[] } } }[] };
      const one = alerts.features[0]!;
      one.geometry.coordinates = one.geometry.coordinates.map((ring) => ring.map(([lon, lat]) => [lon! - 13.7, lat! + 0.4]));
      one.properties.parameters.eventMotionDescription = one.properties.parameters.eventMotionDescription.map((text) => text.replace('33.77,-84.30', '34.17,-98.00'));
      return alerts;
    };
    const address = parseAddress('/map?mode=capture&layer=rain', config);
    // A storm that is not a shipped set's own is not among the shipped sets' towns: the whole list is handed in, as the page reads it for any set but a shipped one.
    const places = () => fromDisk(join(ROOT, 'data/places/places.json'));
    for (const options of [{ shipped: moved, shippedBytes: bytes, places }, { shipped: moved, shippedBytes: null, places }] as Parameters<typeof createSource>[2][]) {
      const source = createSource(config, address, options);
      await source.load(address);
      const v = source.values(address, INSTANT);
      // One value (D1876; before it: 'Storms over Oklahoma City.', the nearest headline city at any distance).
      // Oklahoma City stands about 90 miles from the moved storm, further than the 30 miles of 8.1, so it is not
      // named. D1883 (before it, by D1876: 'Storms over Waurika.', 'Waurika', the storm's own place, 1,842 people): a
      // place of fewer than 10,000 people gives way to the largest place within 30 miles of the storm, Duncan, 23,174.
      // D1951 (before it: 'Storms over Duncan.'): Duncan's point lies outside the moved polygon, so the storm is near it, not over it.
      expect([v.get('map.headline')?.text, v.get('map.headline')?.raw, v.get('map.line')?.text]).toEqual(['Storms near Duncan.', 'Duncan', 'Thunderstorms until 11 PM EDT.']);
      // D1933, one town (before it: 'waurika-ok', the storm place of 8.1): the storm's chip is the headline's town, on the storm's own point.
      expect([v.get('storm.city' as never)?.raw, v.get('storm.lat' as never)?.raw, v.get('storm.lon' as never)?.raw]).toEqual(['duncan-ok', 34.17, -98]);
      expect(v.get('storm.near' as never)).toMatchObject({ text: 'Thunderstorms nearby', short: 'Storms nearby', raw: true });
    }
    // With the fields: the place in view, then the city under the warning (the storm place, with its note), which
    // the headline names. Oklahoma City is no city the headline names (before D1876 it was third, as the named city).
    const source = createSource(config, address, { shipped: moved, shippedBytes: bytes, places });
    await source.load(address);
    const v = source.values(address, INSTANT);
    // Before D1933: ['denver-co', 'waurika-ok'].
    expect(v.ids('city').slice(0, 2)).toEqual(['denver-co', 'duncan-ok']);
    expect(v.ids('city')[2]).not.toBe('oklahoma-city-ok');
    // Before D1951: `city[waurika-ok].condition` 'Thunderstorms until 11 PM EDT'. A town outside the polygon is not warned: no end, and the storm is nearby.
    expect([v.get('city[duncan-ok].condition' as never)?.text, v.get('city[duncan-ok].condition' as never)?.short]).toEqual(['Thunderstorms nearby', 'Storms nearby']);
    expect(v.get('city[oklahoma-city-ok].condition' as never)?.text ?? '').not.toMatch(/until/);
  });
  it('8.1, the third tier, on made data: a storm with no place inside its polygon and none within 30 miles has no city; no chip is the storm\'s, and the headline names the region (D1876), never a far headline city', async () => {
    // The day's one warning, moved to the emptiest part of the place list in Nevada (38.5, -116.25: the nearest
    // place of the list is 60 miles off), its area said as two counties.
    const AT = { latitude: 38.5, longitude: -116.25 };
    const gazetteer = parsePlaces(JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')));
    const nearest = Math.min(...gazetteer.name.map((_, i) => (Math.abs(gazetteer.latitude[i]! - AT.latitude) > 1.5 ? Infinity : milesBetween(AT.latitude, AT.longitude, gazetteer.latitude[i]!, gazetteer.longitude[i]!))));
    expect(nearest).toBeGreaterThan(30);
    // The headline cities of the day (7.6): its saved places, the anchors, the places of 250,000 people or more.
    const dayPlaces = (JSON.parse(readFileSync(join(ROOT, 'data/showcase/day/manifest.json'), 'utf8')) as { places: { id: string; name: string; state: string; latitude: number; longitude: number; saved?: boolean }[] }).places.filter((place) => place.saved !== false);
    const nearestHeadline = headlineCities(dayPlaces, gazetteer)
      .map((city) => ({ id: city.id, name: city.name, miles: milesBetween(AT.latitude, AT.longitude, city.latitude, city.longitude) }))
      .sort((a, b) => a.miles - b.miles)[0]!;
    const moved = async (file: string): Promise<unknown> => {
      const reply = await fromDisk(join(ROOT, file));
      if (!file.endsWith('/alerts.json')) return reply;
      const alerts = structuredClone(reply) as { features: { geometry: { coordinates: number[][][] }; properties: { areaDesc: string; parameters: { eventMotionDescription: string[] } } }[] };
      const one = alerts.features[0]!;
      // The polygon keeps its shape, about 0.6 by 0.4 degrees, set round the made point.
      one.geometry.coordinates = one.geometry.coordinates.map((ring) => ring.map(([lon, lat]) => [lon! - 84.18 + AT.longitude, lat! - 33.86 + AT.latitude]));
      one.properties.parameters.eventMotionDescription = one.properties.parameters.eventMotionDescription.map((text) => text.replace('33.77,-84.30', '38.50,-116.25'));
      one.properties.areaDesc = 'Nye, NV; Lincoln, NV';
      return alerts;
    };
    for (const layer of ['rain', 'wind', 'temperature', 'cloud']) {
      const address = parseAddress(`/map?mode=capture&layer=${layer}`, config);
      // A made storm reads the whole list: the shipped sets' towns are of the shipped storms alone.
      const source = createSource(config, address, { shipped: moved, shippedBytes: bytes, places: () => fromDisk(join(ROOT, 'data/places/places.json')) });
      await source.load(address);
      const v = source.values(address, INSTANT);
      // The storm is there, at the made point, and it has no city.
      expect(v.ids('storm' as never), layer).toEqual(['kffc-sv-0142']);
      expect([v.get('storm.lat' as never)?.raw, v.get('storm.lon' as never)?.raw], layer).toEqual([38.5, -116.25]);
      expect(v.get('storm.city' as never), layer).toBeUndefined();
      expect(v.get('storm[kffc-sv-0142].city' as never), layer).toBeUndefined();
      // Its place is the first county of the warning's area, with its state.
      expect([v.get('storm.place' as never)?.text, v.get('storm.state' as never)?.text], layer).toEqual(['Nye', 'Nevada']);
      // No chip is the storm's: the city after the place in view is an anchor, Atlanta is a city like any other,
      // and no city carries a storm's note or a warning's gust.
      const ids = v.ids('city');
      expect(ids, layer).not.toContain('nye-nv');
      for (const id of ids) expect(v.get(`city[${id}].condition` as never)?.text ?? '', `${layer} ${id}`).not.toMatch(/until/);
      if (layer === 'rain') {
        // D1876 (before it: `Storms over ${nearestHeadline.name}.`, the nearest headline city at any distance, and
        // that city second among the chips): no headline city within 30 miles and no storm place, so the headline
        // names the region the warning's first county lies in (Nye, NV: the Southwest), in the words of "Rain over
        // {region}." A region has no chip.
        expect(nearestHeadline.miles).toBeGreaterThan(30);
        expect([v.get('map.headline')?.text, v.get('map.headline')?.raw, v.get('map.line')?.text]).toEqual(['Storms over the Southwest.', 'Southwest', 'Thunderstorms until 11 PM EDT.']);
        expect(v.get('map.headline')?.text).not.toContain(nearestHeadline.name);
        expect(ids[0]).toBe('denver-co');
      }
      if (layer === 'wind') expect(v.get('city[atlanta-ga].gust' as never)?.text).not.toBe('70 mph');
      // A storm named by its region has no city for "Gusts to {n} mph near {city}." or "Storm cloud over {city}."
      if (layer === 'wind' || layer === 'cloud') expect(v.get('map.line')?.text ?? '', layer).not.toMatch(/Gusts to|Storm cloud over/);
    }
  });
  it('one storm, one city, one point (8.1): on the showcase day the headline\'s city, the storm\'s city and the storm\'s chip are one; a headline of another city fails here', async () => {
    for (const layer of ['rain', 'wind', 'temperature', 'cloud']) {
      const address = parseAddress(`/map?mode=capture&layer=${layer}`, config);
      const source = createSource(config, address, { shipped: (file) => fromDisk(join(ROOT, file)), shippedBytes: bytes });
      await source.load(address);
      const v = source.values(address, INSTANT);
      const city = v.get('storm.city' as never);
      const chip = v.ids('city')[1];
      // The chip after the place in view is the first storm's city, with that city's own name.
      expect(chip, layer).toBe(city?.raw);
      expect(v.get(`city[${chip}].name` as never)?.text, layer).toBe(city?.text);
      // Every line of the Map that names a storm's city names this one.
      const said = [v.get('map.headline')?.text ?? '', v.get('map.line')?.text ?? ''].join(' ');
      for (const [, named] of said.matchAll(/(?:Storms over|Storm cloud over|mph near) ([^.]+)\./g)) expect(named, `${layer}: ${said}`).toBe(city?.text);
      if (layer === 'rain') {
        expect(v.get('map.headline')).toMatchObject({ text: `Storms over ${city?.text}.`, raw: city?.text });
        expect(v.get(`city[${chip}].condition` as never)?.text).toBe((v.get('map.line')?.text ?? '').replace(/\.$/, ''));
      }
    }
  });
  it('rain with no warning in view (3.11): "Rain over the Front Range." / "Moving east at 18 mph. Rain ends in Denver by 10 PM." (10.8)', async () => {
    const address = parseAddress('/map?mode=capture&layer=rain', config);
    const words = (v: { get(name: 'map.headline' | 'map.line'): { text: string; spoken: string } | undefined }) => [v.get('map.headline')?.text, v.get('map.line')?.text, v.get('map.line')?.spoken];
    // The day as it is, with a view that holds Denver and not Atlanta's storm: the field's words.
    const whole = createSource(config, address, { shipped: (file) => fromDisk(join(ROOT, file)), shippedBytes: bytes });
    await whole.load(address);
    expect(words(whole.values(address, INSTANT, { layout: 'iphone', west: -110, south: 31, east: -99, north: 45 }))).toEqual(['Rain over the Front Range.', 'Moving east at 18 mph. Rain ends in Denver by 10 PM.', 'Moving east at 18 miles per hour. Rain ends in Denver by 10 PM.']);
    // The storm in view keeps the first rule, and a view with no rain in it has no words.
    expect(words(whole.values(address, INSTANT)).slice(0, 2)).toEqual(['Storms over Atlanta.', 'Thunderstorms until 11 PM EDT.']);
    // Restated Dec 12, 2026 (before: `[undefined, undefined, undefined]`): a view with no rain in it now says so.
    expect(words(whole.values(address, INSTANT, { layout: 'desktop', west: -125, south: 40, east: -115, north: 49 }))).toEqual(['Little or no rain in view.', undefined, undefined]);
    // The current place out of view: the motion and the rain's end speak of the rain about that place, so the headline stands alone.
    expect(words(whole.values(address, INSTANT, { layout: 'desktop', west: -104.9, south: 37, east: -95, north: 42 }))).toEqual(['Rain over the Front Range.', undefined, undefined]);
    // The day with no warning at all: the field's words at the whole view too, and Denver, which the line names, keeps its chip.
    const quiet = createSource(config, address, { shipped: async (file) => (file.endsWith('/alerts.json') ? { ...((await fromDisk(join(ROOT, file))) as object), features: [] } : fromDisk(join(ROOT, file))), shippedBytes: bytes });
    await quiet.load(address);
    expect(words(quiet.values(address, INSTANT)).slice(0, 2)).toEqual(['Rain over the Front Range.', 'Moving east at 18 mph. Rain ends in Denver by 10 PM.']);
    // The site as it ships has no `rain` picture: the sentence cannot be judged and is left out.
    const site = createSource(config, address, { shipped: async (file) => (file.endsWith('/alerts.json') ? { ...((await fromDisk(join(ROOT, file))) as object), features: [] } : fromDisk(join(ROOT, file))), shippedBytes: async (file) => (/\/fields\/rain\//.test(file) ? null : bytes(file)) });
    await site.load(address);
    expect(words(site.values(address, INSTANT))).toEqual([undefined, undefined, undefined]);
  });
  it('where a storm is: `storm.city`, `storm.lat` and `storm.lon`, for the storm in view and for each storm by its id', async () => {
    const address = parseAddress('/map?mode=capture&layer=rain', config);
    const source = createSource(config, address, { shipped: (file) => fromDisk(join(ROOT, file)), shippedBytes: bytes });
    await source.load(address);
    const v = source.values(address, INSTANT);
    const get = (name: string) => v.get(name as never);
    // The city is the headline's own (a saved place inside the polygon first), by its id among the chip cities, written as its name.
    expect([get('storm.city')?.raw, get('storm.city')?.text]).toEqual(['atlanta-ga', 'Atlanta']);
    expect(v.ids('city')).toContain(get('storm.city')?.raw);
    expect(v.get('map.headline')?.text).toBe(`Storms over ${get('storm.city')?.text}.`);
    // The storm's own place: the point its motion line gives (DATA 8.1), in degrees, north and east positive.
    expect([get('storm.lat')?.raw, get('storm.lon')?.raw]).toEqual([33.77, -84.3]);
    const ids = v.ids('storm');
    expect(ids).toHaveLength(1);
    for (const field of ['city', 'lat', 'lon', 'event']) expect(get(`storm[${ids[0]}].${field}`)?.raw, field).toBe(get(`storm.${field}`)?.raw);
    expect(get('storm[no-such-storm].city')).toBeUndefined();
  });
  it('rain keeps the first rule; with no pictures, or no state lines, a sentence that cannot be judged is left out', async () => {
    expect(await read('rain')).toEqual(['Storms over Atlanta.', 'Thunderstorms until 11 PM EDT.']);
    expect(await read('temperature', { shippedBytes: null })).toEqual([undefined, undefined]);
    expect(await read('cloud', { stateLines: async () => null })).toEqual([undefined, undefined]);
    expect(await read('wind', { stateLines: async () => null })).toEqual(['Wind across the Plains.', 'South at 21 mph in Omaha. Gusts to 70 mph near Atlanta.']);
  });
});

// The Map's storm headline names no city far from the storm (D1876, the lead's ruling of Dec 14, 2026, 6:05 PM MT).
// SEEN on a Live Map that day, 5:50 PM MT: "Storms over Nashville. Tornado until 7 PM CST." for a tornado warning in
// Jackson County, Alabama, 99 and 103 miles from Nashville, where the airport read Cloudy. The rule, in its order:
// a headline city inside the warning or within 30 miles of the storm; else the storm's own place within 30 miles
// (DATA 8.1); else the region of the storm's state, in the words of "Rain over {region}."; else the state's name.
/** The warning as the source gave it at 5:51 PM MT, cut to what the words read: its place, its end, its motion. */
const warningAt = (latitude: number, longitude: number, areaDesc: string) =>
  parseAlerts({
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: { type: 'Polygon', coordinates: [[[longitude - 0.2, latitude - 0.1], [longitude + 0.2, latitude - 0.1], [longitude + 0.2, latitude + 0.1], [longitude - 0.2, latitude + 0.1], [longitude - 0.2, latitude - 0.1]]] },
        properties: { id: 'made', event: 'Tornado Warning', areaDesc, ends: '2026-12-14T19:15:00-06:00', sent: '2026-12-14T18:40:00-06:00', messageType: 'Alert', parameters: { VTEC: ['/O.NEW.KHUN.TO.W.0042.261215T0040Z-261215T0115Z/'], eventMotionDescription: [`2026-12-15T00:54:00-00:00...storm...244DEG...27KT...${latitude.toFixed(2)},${longitude.toFixed(2)}`] } },
      },
    ],
  }).warnings[0]!;
const word = (text: string, raw: unknown = text): Written => ({ text, spoken: text, raw }) as Written;
const until = { text: '7:15 PM CST', spoken: '7:15 PM Central', raw: '2026-12-14T19:15:00-06:00', short: '7:15 PM CST' } as Written;
const NASHVILLE = { id: 'nashville-tn', name: 'Nashville', state: 'TN', latitude: 36.1627, longitude: -86.7816 };
const CHATTANOOGA = { id: 'chattanooga-tn', name: 'Chattanooga', state: 'TN', latitude: 35.0456, longitude: -85.3097 };
const JACKSON = warningAt(34.92, -85.86, 'Jackson, AL');

describe('the Map\'s storm headline and the 30 miles (D1876)', () => {
  it('the limit is the 30 miles of the storm place (8.1)', () => {
    expect(HEADLINE_STORM_MILES).toBe(STORM_PLACE_MILES);
    expect(HEADLINE_STORM_MILES).toBe(30);
  });

  it('Nashville, about 100 miles from the Jackson County storm, is not named: the storm\'s own place is, Scottsboro', () => {
    expect(milesBetween(34.92, -85.86, NASHVILLE.latitude, NASHVILLE.longitude)).toBeGreaterThan(95);
    expect(headlineCityOf(JACKSON, [NASHVILLE], [])).toBeNull();
    const words = mapRainWords(JACKSON, { 'storm.city': word('Scottsboro', 'scottsboro-al'), 'storm.state': word('Alabama', 'AL'), 'storm.untilTime': until }, [NASHVILLE], [])!;
    expect([words['map.headline']?.text, words['map.headline']?.raw, words['map.line']?.text]).toEqual(['Storms over Scottsboro.', 'Scottsboro', 'Tornado until 7:15 PM CST.']);
  });

  it('a headline city within 30 miles of the storm is named before the storm\'s own place', () => {
    const near = warningAt(35.0, -85.6, 'Marion, TN');
    expect(milesBetween(35.0, -85.6, CHATTANOOGA.latitude, CHATTANOOGA.longitude)).toBeLessThan(30);
    expect(headlineCityOf(near, [NASHVILLE, CHATTANOOGA], [])?.id).toBe('chattanooga-tn');
    const words = mapRainWords(near, { 'storm.city': word('Jasper', 'jasper-tn'), 'storm.state': word('Tennessee', 'TN'), 'storm.untilTime': until }, [NASHVILLE, CHATTANOOGA], [])!;
    // D1951 (before it: 'Storms over Chattanooga.'): Chattanooga's point lies outside the warning's polygon.
    expect(holdsPlace(near, CHATTANOOGA)).toBe(false);
    expect(words['map.headline']?.text).toBe('Storms near Chattanooga.');
  });

  it('with no place within 30 miles the region is named, in the words of the Rain headline; Texas splits at its line', () => {
    const none = { 'storm.state': word('Alabama', 'AL'), 'storm.untilTime': until };
    expect(mapRainWords(JACKSON, none, [NASHVILLE], [])!['map.headline']).toMatchObject({ text: 'Storms over the South.', raw: 'South' });
    expect(mapRainWords(warningAt(31.0, -97.5, 'Bell, TX'), { 'storm.state': word('Texas', 'TX') }, [], [])!['map.headline']?.text).toBe('Storms over Texas.');
    expect(mapRainWords(warningAt(31.8, -106.2, 'El Paso, TX'), { 'storm.state': word('Texas', 'TX') }, [], [])!['map.headline']?.text).toBe('Storms over the Southwest.');
  });

  it('a state no region lists is named itself, so the headline stands; a warning that names no state has none', () => {
    expect(mapRainWords(warningAt(64.8, -147.7, 'Fairbanks North Star, AK'), { 'storm.state': word('Alaska', 'AK') }, [NASHVILLE], [])!['map.headline']).toMatchObject({ text: 'Storms over Alaska.', raw: 'Alaska' });
    expect(mapRainWords(JACKSON, {}, [NASHVILLE], [])).toBeNull();
  });
});

// The floor of the storm headline (D1883, the lead's ruling of Dec 14, 2026, 7:20 PM MT). SEEN on a Live Map that day,
// 6:37 PM MT: "Storms over Powells Crossroads.", a town of 1,300 people in Tennessee few know. The storm's own place
// (8.1) is named with 10,000 people or more; else the largest place within 30 miles of the storm with 10,000 people or
// more; else the region. The storm's city, its chip and the warning's word on it stay those of 8.1.
describe('the floor of the storm headline (D1883)', () => {
  const gazetteer = parsePlaces(JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')));
  it('the floor is 10,000 people', () => {
    expect(STORM_KNOWN_PEOPLE).toBe(10_000);
  });

  it('a storm place few know gives way to the largest place within 30 miles: Marion County, Tennessee, to Chattanooga; the storm\'s city stays its own', () => {
    const marion = warningAt(35.0, -85.6, 'Marion, TN');
    const own = stormCityOf(marion, gazetteer, [])!;
    expect(own.state).toBe('TN');
    expect(own.population).toBeLessThan(STORM_KNOWN_PEOPLE);
    const town = stormTownOf(marion, gazetteer, [])!;
    expect([town.id, town.population >= STORM_KNOWN_PEOPLE]).toEqual(['chattanooga-tn', true]);
    expect(milesBetween(35.0, -85.6, town.latitude, town.longitude)).toBeLessThanOrEqual(STORM_PLACE_MILES);
    const words = mapRainWords(marion, { 'storm.city': word(own.name!, own.id), 'storm.state': word('Tennessee', 'TN'), 'storm.untilTime': until }, [NASHVILLE], [], town)!;
    // D1951 (before it: 'Storms over Chattanooga.'): the town stands beside the storm, outside its polygon.
    expect([words['map.headline']?.text, words['map.headline']?.raw]).toEqual(['Storms near Chattanooga.', 'Chattanooga']);
  });

  it('a storm place of 10,000 people or more is named itself: Scottsboro, Alabama', () => {
    const scottsboro = warningAt(34.67, -86.03, 'Jackson, AL');
    const own = stormCityOf(scottsboro, gazetteer, [])!;
    expect([own.id, own.population >= STORM_KNOWN_PEOPLE]).toEqual(['scottsboro-al', true]);
    expect(stormTownOf(scottsboro, gazetteer, [])?.id).toBe('scottsboro-al');
  });

  it('with no place of 10,000 people within 30 miles the region is named and the storm keeps its city: Seymour, Texas', () => {
    const seymour = warningAt(33.59, -99.26, 'Baylor, TX');
    const own = stormCityOf(seymour, gazetteer, [])!;
    expect(own.id).toBe('seymour-tx');
    expect(stormTownOf(seymour, gazetteer, [])).toBeNull();
    const words = mapRainWords(seymour, { 'storm.city': word('Seymour', 'seymour-tx'), 'storm.state': word('Texas', 'TX'), 'storm.untilTime': until }, [NASHVILLE], [], null)!;
    expect([words['map.headline']?.text, words['map.headline']?.raw]).toEqual(['Storms over Texas.', 'Texas']);
  });

  it('a name the page cannot set is not named: two lines on a phone, one row short of the time bar on Desktop and iPad', () => {
    expect(headlineFits('Storms over Wichita Falls.')).toBe(true);
    expect(headlineFits('Storms over Colorado Springs.')).toBe(true);
    expect(headlineFits('Hurricane over Fort Lauderdale.')).toBe(true);
    // MEASURED on a page at 320 by 640, Dec 14, 2026: three lines, and the line under them stood on the legend.
    expect(headlineFits('Storms over Gardnerville Ranchos.')).toBe(false);
    // One word wider than a phone line.
    expect(headlineFits('Storms over Security-Widefield.')).toBe(false);
    // MEASURED on a Desktop page in the page's own type: 686 px wide in 490 px of room, 196 px onto the time bar.
    expect(headlineFits('Storms over The University of Virginia\'s College at Wise.')).toBe(false);
    const douglas = warningAt(38.9, -119.75, 'Douglas, NV');
    const state = { 'storm.state': word('Nevada', 'NV'), 'storm.untilTime': until };
    expect(mapRainWords(douglas, state, [], [], { id: 'gardnerville-ranchos-nv', name: 'Gardnerville Ranchos' })!['map.headline']).toMatchObject({ text: 'Storms over the Southwest.', raw: 'Southwest' });
    expect(mapRainWords(douglas, state, [], [], { id: 'carson-city-nv', name: 'Carson City' })!['map.headline']?.text).toBe('Storms over Carson City.');
    // A headline city with a name that long is not named either: here a saved place 3 miles from the storm.
    const saved = { id: 'made', name: 'Gardnerville Ranchos', state: 'NV', latitude: 38.8957, longitude: -119.7492 };
    expect(headlineCityOf(douglas, [saved], [])?.id).toBe('made');
    expect(mapRainWords(douglas, state, [saved], [])!['map.headline']?.text).toBe('Storms over the Southwest.');
  });

  it('over the whole place list: every name the rule lets through sets in two phone lines and ends short of the time bar, and every region and state form fits', () => {
    const names = [...new Set(gazetteer.name)];
    let named = 0;
    for (const lead of ['Storms over ', 'Hurricane over ']) {
      for (const name of names) {
        const text = `${lead}${name}.`;
        if (!headlineFits(text)) continue;
        named += 1;
        // The phone's own breaking (map.tsx: 22 px type, the 200 px measure) and the Desktop row (28 px type, 490 px to the bar).
        const lines = balancedLines(text, 22, 600, 200);
        if (lines.length > 2 || lines.some((line) => typeWidth(line, 22, 600) > 202) || typeWidth(text, 28, 600) > 490) expect.fail(text);
      }
      for (const place of [...Object.keys(REGION_STATES).map(regionWords), 'Alaska', 'Hawaii', 'Puerto Rico']) expect(headlineFits(`${lead}${place}.`), `${lead}${place}.`).toBe(true);
    }
    expect(named).toBeGreaterThan(30_000);
    // The places of 10,000 people or more a storm headline does not name for their length.
    const long = gazetteer.name.filter((name, i) => (gazetteer.population[i] ?? 0) >= STORM_KNOWN_PEOPLE && !headlineFits(`Storms over ${name}.`));
    expect(long.length).toBe(68);
  });

  it('with no place list the saved place the polygon holds stands, whatever its size', () => {
    const saved = [{ id: 'jasper-tn', name: 'Jasper', state: 'TN', latitude: 35.05, longitude: -85.62 }];
    expect(stormTownOf(warningAt(35.0, -85.6, 'Marion, TN'), null, saved)?.id).toBe('jasper-tn');
  });
});
