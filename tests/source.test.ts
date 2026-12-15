import { describe, expect, it, vi } from 'vitest';
import { loadConfig } from '../src/core/config';
import { parseAddress } from '../src/app/address';
import { LIVE_REFRESH_MS, SEARCH_HOLD_MS, createSource } from '../src/data/source';
import { readLayersAtSteps, valueAt } from '../src/data/fields';
import { shippedKinds } from '../src/data/shipped';
import { browserOptions, outsideReader, sameOriginReader, waitOn } from '../src/data/browser';
import { ALLOWED_HOSTS, CEILING_WINDOW_MS, KEPT_PLACES, SAVED_PLACES_MOST, STATION_HOLD_MS, DATA_REPO, DATA_REPO_HOST, NWS_HOST, callGuard, ceilingOf, lawfulMinute, readSavedPlaces, withSavedPlace, withSavedPlaceAt, withoutSavedPlace, writeSavedPlaces } from '../src/data/load';
import { RECORDED, fromDisk } from './dataSet';
import { milesBetween, parsePlaces, placeId, stormPlace } from '../src/data/places';
import { utcOffsetMinutes as listOffsetMinutes } from '../src/data/zones';
import { parseAlerts } from '../src/data/parse';
import { sortStorms, stormPosition } from '../src/data/storm';
import { holdsPlace } from '../src/data/values';
import { headlineCities } from '../src/data/mapWords';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const config = loadConfig();
const ROOT = join(__dirname, '..');
const repo = (address: string) => fromDisk(join(ROOT, address));
const at = (address: string) => parseAddress(address, config);
const INSTANT = Date.parse(config.showcase.moment);

describe('the source: the showcase day', () => {
  it('gives the figures of the showcase day through the shipped files', async () => {
    const address = at('/?mode=capture');
    const source = createSource(config, address);
    expect(source.values(address, INSTANT).state).toBe('loading');
    await source.load(address);
    const v = source.values(address, INSTANT);
    const text = (name: string) => v.get(name)?.text;
    expect(v.mode).toBe('showcase');
    expect(v.state).toBeNull();
    expect(v.instantMs).toBe(INSTANT);
    expect(text('now.temp')).toBe('64°');
    expect(text('now.feels')).toContain('62°');
    expect(text('day[0].high')).toBe('84°');
    expect(text('day[0].low')).toBe('57°');
    expect(text('wind.speed')).toBe('9 mph');
    expect(text('wind.dir')).toBe('W');
    expect(text('wind.gust')).toContain('17');
    expect(text('hum.value')).toBe('71%');
    expect(text('pres.value')).toBe('29.92 in');
    expect(text('sun.set')).toBe('8:30 PM');
  });
});

describe('the source: the 25 kinds', () => {
  it('has a shipped set for every kind of the config', async () => {
    expect(await shippedKinds()).toEqual(Object.keys(config.kinds).sort());
  });
  it.each(Object.keys(config.kinds))('%s gives its own set', async (kind) => {
    const address = at(`/?mode=capture&kind=${kind}`);
    const source = createSource(config, address);
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect(v.state).toBeNull();
    expect(v.get('now.temp')?.text).toMatch(/^-?\d+°$/);
    expect(v.get('now.kind')?.raw).toBe(kind);
  });
});

describe('the source: a recorded day', () => {
  it('plays the recorded day at its own instant', async () => {
    const address = at('/?recorded=20261205T0639Z&kind=thunderstorm&time=13:00');
    const source = createSource(config, address, { sameOrigin: repo });
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect(v.recorded).toBe('20261205T0639Z');
    expect(v.mode).toBe('showcase');
    expect(v.instantMs).toBe(Date.parse('2026-12-05T06:39:00Z'));
    expect(v.get('now.temp')?.text).toMatch(/°$/);
    expect(source.log().join('\n')).toContain('kind and time are ignored');
  });
});

describe('the source: a city under a warning is the storm place (DATA 7.6, 8.1, 8.2), recorded day two', () => {
  const id = '20261206T0001Z';
  const DAY_TWO = Date.parse('2026-12-06T00:01:00Z');
  const read = async (layer: string) => {
    const address = at(`/map?recorded=${id}&layer=${layer}`);
    const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
    const source = createSource(config, address, { sameOrigin: repo, sameOriginBytes: bytes });
    await source.load(address);
    await vi.waitFor(() => expect(source.values(address, DAY_TWO).ids('city').length).toBeGreaterThan(8));
    return source.values(address, DAY_TWO);
  };
  const gazetteer = parsePlaces(JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')));
  const warnings = sortStorms(parseAlerts(JSON.parse(readFileSync(join(ROOT, `data/recorded/${id}/alerts.json`), 'utf8'))), DAY_TWO, []);
  // The tier of 8.1 that answers, worked out here from the place list and the warning: 1 a place inside the
  // polygon, 2 a place within 30 miles of the storm's position, 3 the first county of the warning's area.
  const tierOf = (w: (typeof warnings)[number]) => (stormPlace(gazetteer, w, null) !== null ? 1 : stormPlace(gazetteer, w, stormPosition(w)) !== null ? 2 : 3);
  it('8.1 to the letter for each of the day\'s 8 storms: the tier that answered and the name', async () => {
    const v = await read('rain');
    expect(v.ids('storm')).toEqual(['koun-to-0101', 'koun-to-0099', 'koun-to-0100', 'ktsa-to-0065', 'koun-to-0098', 'koun-to-0097', 'kshv-to-0074', 'koun-sv-1054']);
    expect(warnings.length).toBe(8);
    const said = v.ids('storm').map((storm, n) => `${tierOf(warnings[n]!)} ${v.get(`storm[${storm}].city`)?.raw ?? 'no city'}`);
    // D1933, one town (before it the first was '1 waurika-ok'): the first storm's chip city is the town its headline
    // names, Wichita Falls; its place of 8.1 stays Waurika (`storm.place`, below).
    expect(said).toEqual(['1 wichita-falls-tx', '1 seminole-ok', '1 seymour-tx', '1 henryetta-ok', '2 ardmore-ok', '2 wichita-falls-tx', '1 cotton-valley-la', '1 anadarko-ok']);
    v.ids('storm').forEach((storm, n) => {
      const w = warnings[n]!;
      const place = stormPlace(gazetteer, w, stormPosition(w))!;
      // The storm's place and its city are one name: the largest place the polygon holds, or with none inside it
      // the largest within 30 miles of the storm's position.
      expect(v.get(`storm[${storm}].city`)?.text, storm).toBe(n === 0 ? 'Wichita Falls' : place.name);
      expect(v.get(`storm[${storm}].place`)?.text, storm).toBe(place.name);
      const position = stormPosition(w)!;
      if (tierOf(w) === 1) expect(holdsPlace(w, place), storm).toBe(true);
      else expect(milesBetween(position.latitude, position.longitude, place.latitude, place.longitude), storm).toBeLessThanOrEqual(30);
    });
    // Fort Worth, about 96 miles from the first storm, is no storm's city.
    expect(v.ids('storm').map((storm) => v.get(`storm[${storm}].city`)?.raw)).not.toContain('fort-worth-tx');
  });
  it('one value: the storm place (8.1) is the chip after the place in view on every layer, and the rain headline names it (3.11 with 7.6 as D1876 amends them); Fort Worth, the nearest headline city, 96 miles off, is not named and is no chip by the words', async () => {
    for (const layer of ['wind', 'rain', 'temperature', 'cloud']) {
      const v = await read(layer);
      const city = v.get('storm.city');
      // D1933 (before it: 'waurika-ok', the storm place of 8.1): the storm's chip is the headline's town.
      expect(city?.raw, layer).toBe('wichita-falls-tx');
      const ids = v.ids('city');
      expect(ids[1], layer).toBe(city?.raw);
      expect(v.get(`city[${ids[1]}].name`)?.text, layer).toBe(city?.text);
      // D1951 (before it: Waurika's own point, inside the polygon, true): the town named stands outside the first storm's polygon.
      const point = { latitude: v.get(`city[${ids[1]}].lat`)?.raw as number, longitude: v.get(`city[${ids[1]}].lon`)?.raw as number };
      expect(holdsPlace(warnings[0]!, point), layer).toBe(false);
    }
    const rain = await read('rain');
    // The headline's city (D1876; before it: { text: 'Storms over Fort Worth.', raw: 'Fort Worth' }, the headline city
    // nearest the first storm at any distance). Fort Worth stands about 96 miles from the storm, further than the 30
    // miles of 8.1, so it is not named. D1883 (before it, by D1876: { text: 'Storms over Waurika.', raw: 'Waurika' },
    // the storm's own place, 1,842 people): a place of fewer than 10,000 people gives way in the headline to the
    // largest place within 30 miles of the storm, Wichita Falls, 25 miles off. The storm's city (8.1) stays Waurika.
    // D1951 (before it: 'Storms over Wichita Falls.', and `storm.city` 'Waurika'): near, the town being outside the polygon; one town.
    expect(rain.get('map.headline')).toMatchObject({ text: 'Storms near Wichita Falls.', raw: 'Wichita Falls' });
    expect(rain.get('storm.city')?.text).toBe('Wichita Falls');
    expect(rain.get('map.line')?.text).toBe('Tornado until 6:45 PM CST.');
    // The storm's words stand on the chip of the headline's town: "Wichita Falls", its own temperature, "Tornado nearby"
    // (before D1951: ['Waurika', 'Tornado until 6:45 PM CST', 'Tornado'] on `city[waurika-ok]`).
    expect([rain.get('city[wichita-falls-tx].name')?.text, rain.get('city[wichita-falls-tx].condition')?.text, rain.get('city[wichita-falls-tx].condition')?.short]).toEqual(['Wichita Falls', 'Tornado nearby', undefined]);
    expect(rain.get('city[wichita-falls-tx].temp')?.text).toMatch(/^-?\d+°$/);
    // Fort Worth is not named, so the words give it no chip: after the place in view come the cities under a
    // warning (before D1876 Fort Worth came next, as the named city). It lies in no warning's polygon, and where a
    // layer shows it as a city of the field it carries no storm's note.
    const ids = rain.ids('city');
    const under = [...new Set(rain.ids('storm').map((storm) => rain.get(`storm[${storm}].city`)?.raw).filter((id) => typeof id === 'string'))];
    expect(ids.slice(0, under.length + 1)).toEqual(['denver-co', ...under]);
    expect(ids[under.length + 1]).not.toBe('fort-worth-tx');
    expect(rain.get('city[fort-worth-tx].condition')?.text ?? '').not.toMatch(/until|Tornado/);
    // No sentence of any layer names a city that is no headline city, but the first storm's own place, which the
    // storm's own sentences name (D1876): the other cities named are saved places, anchors or places of 250,000
    // people or more.
    const manifestPlaces = (JSON.parse(readFileSync(join(ROOT, `data/recorded/${id}/manifest.json`), 'utf8')) as { places: { id: string; name: string; state: string; latitude: number; longitude: number; saved?: boolean }[] }).places.filter((place) => place.saved !== false);
    const headline = new Set(headlineCities(manifestPlaces, gazetteer).map((city) => city.id));
    for (const layer of ['wind', 'rain', 'temperature', 'cloud']) {
      const v = await read(layer);
      const words = `${v.get('map.headline')?.text ?? ''} ${v.get('map.line')?.text ?? ''}`;
      for (const storm of v.ids('storm').slice(1)) {
        const id = v.get(`storm[${storm}].city`)?.raw as string | undefined;
        const name = v.get(`storm[${storm}].city`)?.text;
        // D1883: the town the first storm's sentences name (Wichita Falls, the largest place within 30 miles of it) is
        // on this day a later storm's own city too (8.1, the Clay County warning); it is named for the first storm.
        if (id !== undefined && name !== undefined && !headline.has(id) && name !== 'Wichita Falls') expect(words, `${layer} ${name}`).not.toContain(name);
      }
    }
  });
  it('the first storm\'s words hold in a view that holds the storm, though the town they name lies outside it (Dec 14, 2026: the Southeast view on iPhone stood with no words); a view with neither does not get them', async () => {
    const address = at(`/map?recorded=${id}&layer=rain`);
    const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
    const source = createSource(config, address, { sameOrigin: repo, sameOriginBytes: bytes });
    await source.load(address);
    await vi.waitFor(() => expect(source.values(address, DAY_TWO).ids('city').length).toBeGreaterThan(8));
    const storm = stormPosition(warnings[0]!)!;
    const at_ = gazetteer.name.findIndex((name, n) => name === 'Wichita Falls' && gazetteer.state[n] === 'TX');
    const town = { longitude: gazetteer.longitude[at_]! };
    // The town named stands west of the storm: a view whose west side runs between the two holds the storm alone.
    expect(town.longitude).toBeLessThan(storm.longitude - 0.2);
    const between = (town.longitude + storm.longitude) / 2;
    const headlineIn = (west: number, east: number) => source.values(address, DAY_TWO, { layout: 'iphone', west, south: 24, east, north: 42 }).get('map.headline')?.text;
    // D1951 (before it: 'Storms over Wichita Falls.' in the lines below).
    // D1933 in a view that holds the storm and not the town (before it: the town's name here too, with no chip of it in
    // view): the region's words, and the storm's chip stays at its own place, inside the polygon, with the warning's word.
    const alone = source.values(address, DAY_TWO, { layout: 'iphone', west: between, south: 24, east: -75, north: 42 });
    expect(headlineIn(between, -75)).toBe('Storms over the Plains.');
    expect(alone.get('map.line')?.text).toBe('Tornado until 6:45 PM CST.');
    expect([alone.get('storm.city')?.raw, alone.get('storm.near' as never)]).toEqual(['waurika-ok', undefined]);
    expect(alone.get(`storm[${alone.ids('storm')[0]}].city`)?.raw).toBe('waurika-ok');
    expect(alone.get('city[waurika-ok].condition')).toMatchObject({ text: 'Tornado until 6:45 PM CST', short: 'Tornado' });
    expect(alone.ids('city')).toContain('waurika-ok');
    expect(alone.ids('city')).not.toContain('wichita-falls-tx');
    // Cloud's storm sentence names the region in that view too (before: 'Storm cloud near Wichita Falls.', a town off the view).
    const cloud = at(`/map?recorded=${id}&layer=cloud`);
    const cloudLine = (west: number) => source.values(cloud, DAY_TWO, { layout: 'desktop', west, south: 24, east: -75, north: 42 }).get('map.line')?.text ?? '';
    await vi.waitFor(() => expect(cloudLine(-110)).toContain('Storm cloud'));
    expect(cloudLine(-110)).toContain('Storm cloud near Wichita Falls.');
    expect(cloudLine(between)).toContain('Storm cloud over the Plains.');
    expect(cloudLine(between)).not.toContain('Wichita Falls');
    // The town in view and the storm east of it: the words hold too.
    expect(headlineIn(-110, between)).toBe('Storms near Wichita Falls.');
    // Both in view.
    expect(headlineIn(-110, -75)).toBe('Storms near Wichita Falls.');
    // Neither in view: the words are not the storm's.
    expect(headlineIn(-90, -75)).not.toMatch(/Wichita Falls/);
  });
  it('one city per storm in the storms\' order; a tornado warning gives no gust, so the chip keeps the field\'s (3.8)', async () => {
    const v = await read('wind');
    expect(v.ids('storm').length).toBe(8);
    // D1933 (before it: 9, a city per storm): the first storm's chip city is Wichita Falls, a later storm's city too, so 7 cities stand for 8 storms.
    expect(v.ids('city').slice(0, 8)).toEqual(['denver-co', ...new Set(v.ids('storm').map((storm) => v.get(`storm[${storm}].city`)?.raw))]);
    expect(v.get('storm.event')?.text).toBe('TORNADO WARNING');
    expect(v.get('storm.gust')).toBeUndefined();
    expect(v.get('city[waurika-ok].wind')?.text).toMatch(/^\d+ mph$/);
    expect(v.get('city[waurika-ok].condition')?.text).toBe(`Gusts ${(v.get('city[waurika-ok].gust')?.text ?? '').replace(' mph', '')}`);
    expect(v.get('city[wichita-falls-tx].wind')?.text).toMatch(/^\d+ mph$/);
  });
  it('the note of the storm\'s city on Rain is its own storm\'s kind word and end (3.8, line 244); each city under a warning says its own', async () => {
    const v = await read('rain');
    // D1951 (before it: `city[waurika-ok].condition` { text: 'Tornado until 6:45 PM CST', short: 'Tornado' }, and every
    // storm's city with its kind word and end): a city outside its storm's polygon says the storm is nearby and gives no end.
    expect(v.get('city[wichita-falls-tx].condition')?.text).toBe('Tornado nearby');
    v.ids('storm').forEach((storm, n) => {
      const kind = storm.includes('-to-') ? 'Tornado' : 'Thunderstorms';
      const beside = n === 0 || tierOf(warnings[n]!) === 2;
      expect(v.get(`city[${v.get(`storm[${storm}].city`)?.raw}].condition`)?.text, storm).toBe(beside ? `${kind} nearby` : `${kind} until ${v.get(`storm[${storm}].untilTime`)?.text ?? ''}`);
    });
  });
});

describe('the source: one town for the storm in view, and no town outside a polygon reads as warned (D1933, D1951)', () => {
  const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
  const days = readdirSync(join(ROOT, 'data/recorded')).filter((id) => existsSync(join(ROOT, 'data/recorded', id, 'manifest.json')));
  /** The values of a set on a layer and its storms in the order of 8.2: the made day (null) or a recorded day by its id. */
  const read = async (day: string | null, layer: string) => {
    const folder = day === null ? 'data/showcase/day' : `data/recorded/${day}`;
    const instant = day === null ? INSTANT : Date.parse((JSON.parse(readFileSync(join(ROOT, folder, 'manifest.json'), 'utf8')) as { instant: string }).instant);
    const warnings = sortStorms(parseAlerts(JSON.parse(readFileSync(join(ROOT, folder, 'alerts.json'), 'utf8'))), instant, []);
    const address = at(day === null ? `/map?mode=capture&layer=${layer}` : `/map?recorded=${day}&layer=${layer}`);
    const source = createSource(config, address, day === null ? { shipped: repo, shippedBytes: bytes } : { sameOrigin: repo, sameOriginBytes: bytes });
    await source.load(address);
    if (warnings.length > 0) await vi.waitFor(() => expect(source.values(address, instant).ids('city').length).toBeGreaterThan(1));
    return { v: source.values(address, instant), warnings };
  };
  // A town's own point, from the place list (a chip's `city[<id>].lat` is the storm's point for the storm's chip).
  const list = parsePlaces(JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')));
  const points = new Map(list.name.map((name, n) => [placeId(name, list.state[n]!), { latitude: list.latitude[n]!, longitude: list.longitude[n]! }]));
  const pointOf = (id: unknown) => points.get(String(id))!;

  it('inside the polygon (the made day, Atlanta): the headline says over, the chip wears the warning\'s word and its end, and no `storm.near` is told', async () => {
    const { v, warnings } = await read(null, 'rain');
    expect(v.get('map.headline')?.text).toBe('Storms over Atlanta.');
    expect(v.get('storm.city')?.raw).toBe('atlanta-ga');
    expect(holdsPlace(warnings[0]!, pointOf('atlanta-ga'))).toBe(true);
    expect(v.get('storm.near' as never)).toBeUndefined();
    expect(v.get('city[atlanta-ga].condition')).toMatchObject({ text: 'Thunderstorms until 11 PM EDT', short: 'Thunderstorms' });
  });
  it('outside the polygon (recorded day two, Wichita Falls, 25 miles from the storm): the headline says near, its chip is the storm\'s and says the storm is nearby, with no end and the town\'s own temperature and gust', async () => {
    const { v, warnings } = await read('20261206T0001Z', 'rain');
    // Before: 'Storms over Wichita Falls.' with the storm's chip at Waurika, 'Tornado until 6:45 PM CST': two towns.
    expect(v.get('map.headline')).toMatchObject({ text: 'Storms near Wichita Falls.', raw: 'Wichita Falls' });
    expect(v.get('map.line')?.text).toBe('Tornado until 6:45 PM CST.');
    expect(v.get('storm.city')).toMatchObject({ text: 'Wichita Falls', raw: 'wichita-falls-tx' });
    expect(holdsPlace(warnings[0]!, pointOf('wichita-falls-tx'))).toBe(false);
    const near = v.get('storm.near' as never) as { text: string; short?: string; raw: unknown } | undefined;
    expect([near?.text, near?.short, near?.raw]).toEqual(['Tornado nearby', undefined, true]);
    expect([v.get('city[wichita-falls-tx].condition')?.text, v.get('city[wichita-falls-tx].condition')?.short]).toEqual(['Tornado nearby', undefined]);
    expect(v.get('city[wichita-falls-tx].temp')?.text).toMatch(/^-?\d+°$/);
    // The storm's own place keeps no storm's word: one chip speaks for the storm.
    expect(v.get('city[waurika-ok].condition')?.text ?? '').not.toMatch(/Tornado|until/);
    // On Cloud the storm's sentence says near too.
    expect((await read('20261206T0001Z', 'cloud')).v.get('map.line')?.text).toContain('Storm cloud near Wichita Falls.');
  });
  it('on the made day and on every recorded day: a storm\'s city outside its polygon is told as near and its chip says nearby, never the bare warning word or an end', async () => {
    let outside = 0, inside = 0;
    for (const day of [null, ...days]) {
      const { v, warnings } = await read(day, 'rain');
      expect(v.ids('storm').length, String(day)).toBe(warnings.length);
      v.ids('storm').forEach((storm, n) => {
        const city = v.get(`storm[${storm}].city`)?.raw;
        if (typeof city !== 'string') return;
        const note = v.get(`city[${city}].condition`)?.text ?? '';
        if (holdsPlace(warnings[n]!, pointOf(city))) {
          inside += 1;
          expect(v.get(`storm[${storm}].near` as never), `${day} ${storm}`).toBeUndefined();
        } else {
          outside += 1;
          expect(v.get(`storm[${storm}].near` as never)?.text, `${day} ${storm}`).toMatch(/^(Tornado|Thunderstorms|Hurricane) nearby$/);
          expect(note, `${day} ${storm} ${city}`).toMatch(/ nearby$/);
          expect(note, `${day} ${storm} ${city}`).not.toMatch(/until/);
        }
      });
    }
    // Both cases stand in the days as shipped: the test is not empty.
    expect(inside).toBeGreaterThan(0);
    expect(outside).toBeGreaterThan(0);
  });
});

describe('the source: the instant of a recorded day, in the manifest\'s own word (DATA 48)', () => {
  it('null until the manifest is held, then the manifest\'s instant as ISO in UTC; the address\'s kind and time do not move it', async () => {
    const id = '20261205T0639Z';
    const address = at(`/?recorded=${id}&kind=snow&time=14:30`);
    const source = createSource(config, address, { sameOrigin: repo });
    expect(source.recordedInstant(id)).toBeNull();
    let told = 0;
    source.onChange(() => (told += 1));
    await source.load(address);
    const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { instant: string };
    expect(manifest.instant).toBe('2026-12-05T06:39:00Z');
    expect(source.recordedInstant(id)).toBe('2026-12-05T06:39:00.000Z');
    expect(Date.parse(source.recordedInstant(id)!)).toBe(Date.parse(manifest.instant));
    expect(source.values(address, 0).instantMs).toBe(Date.parse(manifest.instant));
    expect(told).toBeGreaterThan(0);
  });
  it('the manifest is the one word: a day whose id and manifest differ gives the manifest\'s instant', async () => {
    const id = '20261205T0639Z';
    const moved = async (file: string) => {
      const reply = await repo(file);
      return file.endsWith('/manifest.json') && reply !== null ? { ...(reply as object), instant: '2026-12-05T06:41:30Z' } : reply;
    };
    const address = at(`/?recorded=${id}`);
    const source = createSource(config, address, { sameOrigin: moved });
    await source.load(address);
    expect(source.recordedInstant(id)).toBe('2026-12-05T06:41:30.000Z');
  });
  it('null for a day with no folder in this build, for a day not asked for, and on the showcase day', async () => {
    const address = at('/?recorded=20200101T0000Z');
    const source = createSource(config, address, { sameOrigin: repo });
    await source.load(address);
    expect(source.recordedInstant('20200101T0000Z')).toBeNull();
    expect(source.recordedInstant('20261205T0639Z')).toBeNull();
    const day = at('/?mode=capture');
    const showcase = createSource(config, day);
    await showcase.load(day);
    expect(showcase.recordedInstant('20261205T0639Z')).toBeNull();
  });
});

describe('the source: a recorded day refuses an authored file', () => {
  it('a recorded address whose folder holds an authored set is refused and the address is read without it', async () => {
    // The showcase day's files, served where a recorded day would be: every one carries "authored": true in its list.
    const forged: typeof repo = (address) => repo(address.replace('data/recorded/20990101T0000Z', 'data/showcase/day'));
    const address = at('/?mode=capture&recorded=20990101T0000Z');
    const source = createSource(config, address, { sameOrigin: forged });
    // Row 579: in capture the load fails with the line, so no frame of another day is drawn under the id.
    await expect(source.load(address)).rejects.toThrow('recorded=20990101T0000Z did not play in this build');
    expect(source.values(address, INSTANT).recorded).toBeNull();
    expect(source.log().join('\n')).toMatch(/authored file.*refused/);
  });
  it('an id with no folder says so (row 579): the load fails in capture, twice the same; Live for a visitor with one line', async () => {
    const address = at('/?mode=capture&recorded=20000101T0000Z');
    const source = createSource(config, address, { sameOrigin: repo });
    await expect(source.load(address)).rejects.toThrow('recorded=20000101T0000Z did not play in this build (asked at /?recorded=20000101T0000Z&mode=capture): the day shown is not the recorded one.');
    await expect(source.load(address)).rejects.toThrow('recorded=20000101T0000Z did not play in this build');
    expect(source.log().join('\n')).toContain('recorded=20000101T0000Z has no folder');
    const said = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      const visitor = at('/?recorded=20000101T0000Z');
      const live = createSource(config, visitor, { sameOrigin: repo });
      await live.load(visitor);
      await live.load(visitor);
      expect(live.values(visitor, INSTANT).mode).toBe('live');
      const lines = said.mock.calls.map((c) => String(c[0])).filter((l) => l.includes('did not play'));
      expect(lines).toEqual(['recorded=20000101T0000Z did not play in this build (asked at /?recorded=20000101T0000Z): the day shown is not the recorded one.']);
    } finally {
      said.mockRestore();
    }
  });
  it('with no same-origin reader (dist) no recorded day plays, and capture says so', async () => {
    const address = at('/?mode=capture&recorded=20261205T0639Z');
    const source = createSource(config, address);
    await expect(source.load(address)).rejects.toThrow('recorded=20261205T0639Z did not play in this build');
    expect(source.values(address, INSTANT).recorded).toBeNull();
  });
});

describe('the source: Live on a fake reader', () => {
  const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
  const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
  const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
  const denver = manifest.places.filter((p) => p.id === 'denver-co');
  /** Answers with the recorded replies at their own addresses, except those the test fails. */
  const reader = (fails: (address: string) => boolean, called: string[] = []) => async (address: string): Promise<unknown | null> => {
    called.push(address);
    const file = byAddress.get(address);
    return file && !fails(address) ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
  };
  const wait = async (): Promise<void> => undefined;
  const address = at('/');

  it('is `loading` until the first replies, then gives the values, and calls no host but the one allowed', async () => {
    const called: string[] = [];
    const source = createSource(config, address, { outside: reader(() => false, called), wait, livePlaces: denver });
    let told = 0;
    source.onChange(() => (told += 1));
    expect(source.values(address, RECORDED_AT).state).toBe('loading');
    expect(source.scene(address, RECORDED_AT)).toBeNull();
    await source.load(address, RECORDED_AT);
    const v = source.values(address, RECORDED_AT);
    expect(v.mode).toBe('live');
    expect(v.state).toBeNull();
    expect(v.get('now.temp')?.text).toBe('36°');
    expect(source.scene(address, RECORDED_AT)?.get('now.temp')?.raw).toBeTypeOf('number');
    expect(told).toBeGreaterThan(0);
    expect(called.every((a) => new URL(a).host === 'api.weather.gov')).toBe(true);
  });
  it('`stale`: readings over 90 minutes old set the state and give their time', async () => {
    const later = RECORDED_AT + 3 * 60 * 60 * 1000;
    const source = createSource(config, address, { outside: reader(() => false), wait, livePlaces: denver });
    await source.load(address, later);
    const v = source.values(address, later);
    expect(v.state).toBe('stale');
    expect(v.updated?.('reading')?.text).toMatch(/^\d{1,2}:\d{2} [AP]M$/);
    expect(v.get('now.temp')?.text).toBe('36°');
  });
  it('`source-down`: the forecast fails after its retries while the stations answer', async () => {
    const waits: number[] = [];
    const source = createSource(config, address, { outside: reader((a) => a.includes('/gridpoints/') && !a.endsWith('/stations')), wait: async (ms) => void waits.push(ms), livePlaces: denver });
    await source.load(address, RECORDED_AT);
    const v = source.values(address, RECORDED_AT);
    expect(v.state).toBe('source-down');
    expect(v.down).toBe('forecast');
    expect(v.get('now.temp')?.text).toBe('36°');
    expect(v.get('day[0].high')).toBeUndefined();
    expect(waits.filter((ms) => ms === 5000).length).toBeGreaterThan(0);
    expect(waits.filter((ms) => ms === 30000).length).toBeGreaterThan(0);
  });
  it('`source-down`: ALERTS fails, so the note is about warnings and nothing says Quiet', async () => {
    const source = createSource(config, address, { outside: reader((a) => a.includes('/alerts/')), wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    const v = source.values(address, RECORDED_AT);
    expect(v.state).toBe('source-down');
    expect(v.down).toBe('warnings');
    expect(v.get('places.headline')?.text ?? '').not.toContain('Quiet');
  });
  it('`no-storm`: ALERTS answered with no warning, so a Storm address is told there is none; a failed ALERTS is never this', async () => {
    const storm = { ...address, route: 'storm' as const };
    const quiet = createSource(config, address, { outside: reader(() => false), wait, livePlaces: denver });
    await quiet.load(storm, RECORDED_AT);
    expect(quiet.values(storm, RECORDED_AT).count('storm')).toBe(0);
    expect(quiet.values(storm, RECORDED_AT).state).toBe('no-storm');
    expect(quiet.values({ ...address, route: 'warning' as const }, RECORDED_AT).state).toBe('no-storm');
    expect(quiet.values(address, RECORDED_AT).state).toBeNull();
    const failing = createSource(config, address, { outside: reader((a) => a.includes('/alerts/')), wait, livePlaces: denver });
    await failing.load(storm, RECORDED_AT);
    expect(failing.values(storm, RECORDED_AT).state).toBe('source-down');
    const day = createSource(config, at('/storm?mode=capture'));
    await day.load(at('/storm?mode=capture'));
    expect(day.values(at('/storm?mode=capture'), INSTANT).count('storm')).toBeGreaterThan(0);
    expect(day.values(at('/storm?mode=capture'), INSTANT).state).toBeNull();
  });
  it('`offline`: every call fails; what was held stays on screen', async () => {
    let failing = false;
    const source = createSource(config, address, { outside: reader(() => failing), wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    failing = true;
    const later = RECORDED_AT + 6 * 60 * 1000;
    await source.load(address, later);
    const v = source.values(address, later);
    expect(v.state).toBe('offline');
    expect(v.get('now.temp')?.text).toBe('36°');
    const none = createSource(config, address, { outside: reader(() => true), wait, livePlaces: denver });
    await none.load(address, RECORDED_AT);
    expect(none.values(address, RECORDED_AT).state).toBe('offline');
    expect(none.values(address, RECORDED_AT).get('now.temp')).toBeUndefined();
  });
  it('asks again, without being waited on, once what it holds is five minutes old', async () => {
    const called: string[] = [];
    const source = createSource(config, address, { outside: reader(() => false, called), wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    const first = called.length;
    source.values(address, RECORDED_AT + 59 * 1000);
    expect(called.length).toBe(first);
    source.values(address, RECORDED_AT + 5 * 60 * 1000);
    await source.load(address, RECORDED_AT + 5 * 60 * 1000);
    expect(called.length).toBeGreaterThan(first);
  });
});

describe('the source: Live, what DATA asks beyond the first round', () => {
  /** The wind the showcase day's field holds at the second storm's centre, on the Red River. */
  const FRESH_WIND: unknown[] = ['15 mph', 184, '24 mph'];
  const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
  const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
  const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
  const denver = manifest.places.filter((p) => p.id === 'denver-co');
  const answer = (address: string): unknown | null => {
    const file = byAddress.get(address);
    return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
  };
  const wait = async (): Promise<void> => undefined;
  const address = at('/');
  const settle = async () => {
    for (let i = 0; i < 50; i += 1) await Promise.resolve();
  };

  it('shows a value when its reply lands, not after the whole round: a forecast call that hangs holds back nothing but itself', async () => {
    let release: () => void = () => undefined;
    const hung = new Promise<void>((resolve) => (release = resolve));
    const outside = async (a: string) => {
      if (a.endsWith('/forecast/hourly')) await hung;
      return answer(a);
    };
    const source = createSource(config, address, { outside, wait, livePlaces: denver });
    const whole = source.load(address, RECORDED_AT);
    await settle();
    const early = source.values(address, RECORDED_AT);
    expect(early.get('now.temp')?.text).toBe('36°');
    expect(early.state).toBeNull();
    expect(early.down).toBeNull();
    expect(early.get('hour[2].temp')).toBeUndefined();
    release();
    await whole;
    const late = source.values(address, RECORDED_AT);
    expect(late.get('now.temp')?.text).toBe('36°');
    expect(late.get('hour[2].temp')?.text).toMatch(/°$/);
  });
  it('holds a reading for its station up to 2.0 s, so no number shows and then changes; after that the next step of the ladder shows', async () => {
    // A clock the test moves: `wait` ends when the clock reaches its time.
    const run = async (lateMs: number) => {
      let nowMs = RECORDED_AT;
      const timers: { at: number; done: () => void }[] = [];
      const waitOnClock = (ms: number) => new Promise<void>((done) => timers.push({ at: nowMs + ms, done }));
      const to = async (ms: number) => {
        nowMs = RECORDED_AT + ms;
        for (const timer of timers.splice(0)) if (timer.at <= nowMs) timer.done(); else timers.push(timer);
        await settle();
      };
      // The nearest station (KBJC, 36°) answers late; the others at once (the ladder then gives 30°).
      const outside = async (a: string) => {
        if (a.includes('/stations/KBJC/')) await waitOnClock(lateMs);
        return answer(a);
      };
      const source = createSource(config, address, { outside, wait: waitOnClock, livePlaces: denver });
      const seen = new Set<string>();
      const look = () => {
        const v = source.values(address, nowMs);
        seen.add(v.get('now.temp')?.text ?? 'none');
        return v;
      };
      source.onChange(look);
      const whole = source.load(address, nowMs);
      await settle();
      return { source, seen, look, to, whole };
    };
    // Late by 250 ms: the page waits, then shows the station's own number. The ladder's next number, 30°, is never shown.
    const quick = await run(250);
    expect(quick.look().get('now.temp')).toBeUndefined();
    expect(quick.look().state).toBe('loading');
    expect(quick.look().get('hour[2].temp')?.text).toMatch(/°$/);
    expect(quick.look().get('place.name')?.text).toBe('Denver');
    expect(quick.look().get('wind.speed')).toBeUndefined();
    await quick.to(250);
    await quick.whole;
    expect(quick.look().get('now.temp')?.text).toBe('36°');
    expect([...quick.seen].sort()).toEqual(['36°', 'none']);
    // Late by 3 s: at 1.9 s still waiting; at 2.0 s the next station's reading shows; at 3 s the nearest takes its place.
    const slow = await run(3000);
    await slow.to(1900);
    expect(slow.look().get('now.temp')).toBeUndefined();
    await slow.to(STATION_HOLD_MS);
    expect(slow.look().get('now.temp')?.text).toBe('30°');
    expect(slow.look().state).toBeNull();
    expect([...slow.seen].sort()).toEqual(['30°', 'none']);
    await slow.to(3000);
    await slow.whole;
    expect(slow.look().get('now.temp')?.text).toBe('36°');
    // Row 573 (src/data/fadeLive.ts): that one replacement is not a cut. The answer that stood (30°) is kept for one
    // beat of the page, to lie under the new one while they cross; after the beat nothing is kept.
    const beat = config.motion.liveBeatSeconds * 1000;
    const fade = slow.source.fading(address, RECORDED_AT + 3000);
    expect(fade?.before.get('now.temp')?.text).toBe('30°');
    expect(fade?.share).toBe(0);
    expect(slow.source.fading(address, RECORDED_AT + 3000 + beat / 2)?.share).toBeCloseTo(0.5, 6);
    expect(slow.source.fading(address, RECORDED_AT + 3000 + beat)).toBeNull();
  });
  /**
   * A load of Denver carried through three rounds, the nearest station (KBJC) 3 s late in each, looked at every second.
   * `later` may change what KBJC answers from the second round on. Gives each reading's texts in the order shown.
   */
  const threeRounds = async (later: (reply: unknown, a: string) => unknown = (reply) => reply) => {
    let nowMs = RECORDED_AT;
    const timers: { at: number; done: () => void }[] = [];
    const waitOnClock = (ms: number) => new Promise<void>((done) => timers.push({ at: nowMs + ms, done }));
    const calls: string[] = [];
    const outside = async (a: string) => {
      calls.push(a);
      if (!a.includes('/stations/KBJC/')) return answer(a);
      await waitOnClock(3000);
      const reply = answer(a);
      return reply !== null && nowMs - RECORDED_AT > 60000 ? later(JSON.parse(JSON.stringify(reply)), a) : reply;
    };
    const source = createSource(config, address, { outside, wait: waitOnClock, livePlaces: denver });
    const shown: Record<string, string[]> = { 'now.temp': [], 'pres.value': [], 'wind.speed': [] };
    const look = () => {
      const v = source.values(address, nowMs);
      for (const [name, list] of Object.entries(shown)) {
        const text = v.get(name)?.text ?? 'none';
        if (list[list.length - 1] !== text) list.push(text);
      }
      return v;
    };
    const to = async (ms: number) => {
      nowMs = RECORDED_AT + ms;
      for (const timer of timers.splice(0)) if (timer.at <= nowMs) timer.done(); else timers.push(timer);
      await settle();
      look();
      await settle();
    };
    source.onChange(look);
    const whole = source.load(address, nowMs);
    await settle();
    look();
    await to(STATION_HOLD_MS);
    await to(3000);
    await whole;
    await to(3500);
    const first = Object.fromEntries(Object.entries(shown).map(([name, list]) => [name, [...list]]));
    const stationCalls = () => calls.filter((a) => a.includes('/stations/KBJC/observations')).length;
    const firstCalls = stationCalls();
    // Two more rounds, stepped a second at a time so each late reply and each new minute is looked at.
    for (let ms = 4000; ms <= 2 * LIVE_REFRESH_MS + 20000; ms += 1000) await to(ms);
    return { first, shown, rounds: stationCalls() / firstCalls };
  };
  it('one load, one replacement (row 564, D1090): once the nearer station has taken the reading, later rounds with the same records change nothing', async () => {
    // D55's step, above: the nearest station answers after the 2.0 s hold and takes the reading's place. That is the one
    // change a load may show. Here the load goes on through two more rounds (5 and 10 minutes on, the minute's own
    // re-reads between them), the nearest station late each time: every reading keeps the value it had.
    const { first, shown, rounds } = await threeRounds();
    // The first round: nothing, the ladder's next station, then the nearest. One replacement.
    expect(first['now.temp']).toEqual(['none', '30°', '36°']);
    expect(rounds).toBeGreaterThanOrEqual(3);
    for (const [name, list] of Object.entries(shown)) expect(list, `${name}: ${list.join(' -> ')}`).toEqual(first[name]);
  });
  it('one load, one replacement: a newer record of the nearer station that lacks the value does not send the reading back to the station further off', async () => {
    // MEASURED Dec 13, 2026, 5:54 AM MT: Honolulu's nearest station sent a newest record with no temperature and no
    // wind an hour after one that had both. The ladder reads a station's LATEST alone, so the reading fell back to the
    // next station (36° to 30° here) and was taken again by the next full record: a second and a third change in one
    // load. The record the reading stood on is kept beside the new one while it is fresh (`withLatestSeen`).
    const emptier = (properties: Record<string, unknown>): Record<string, unknown> => ({ ...properties, timestamp: new Date(Date.parse(String(properties.timestamp)) + 5 * 60000).toISOString(), temperature: { value: null }, windSpeed: { value: null }, barometricPressure: { value: null }, seaLevelPressure: { value: null }, rawMessage: '' });
    const { first, shown, rounds } = await threeRounds((reply, a) => {
      const r = reply as { properties?: Record<string, unknown>; features?: { properties: Record<string, unknown> }[] };
      if (a.endsWith('/latest') && r.properties) return { ...r, properties: emptier(r.properties) };
      if (r.features?.[0]) return { ...r, features: [{ ...r.features[0], properties: emptier(r.features[0].properties) }, ...r.features] };
      return reply;
    });
    expect(first['now.temp']).toEqual(['none', '30°', '36°']);
    expect(rounds).toBeGreaterThanOrEqual(3);
    for (const [name, list] of Object.entries(shown)) expect(list, `${name}: ${list.join(' -> ')}`).toEqual(first[name]);
  });
  /** A faked Live with warnings: the data repo answered with the fields of the showcase day, read as plain replies; `warnings` gives the ALERTS reply of the moment. */
  // Phoenix's chip at a step, read here from the field's own pictures and not typed: the day's forecast pictures
  // of temperature (`data/showcase/day/fields/forecast/`), at Phoenix's point in the place list, rounded as the
  // chip rounds. The next head of the fields then moves these with it.
  const phoenixAtStep = async (steps: readonly number[]): Promise<string[]> => {
    const FIELDS = join(RECORDED, '..', '..', 'showcase', 'day', 'fields');
    const list = parsePlaces(JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')));
    const i = list.name.findIndex((name, k) => name === 'Phoenix' && list.state[k] === 'AZ');
    const got: Record<number, number | null> = {};
    await readLayersAtSteps(
      ['temp'],
      INSTANT,
      async (file) => (existsSync(join(FIELDS, file)) ? (JSON.parse(readFileSync(join(FIELDS, file), 'utf8')) as unknown) : null),
      async (file) => (existsSync(join(FIELDS, file)) ? new Uint8Array(readFileSync(join(FIELDS, file))) : null),
      (step, layer, read) => { got[step] = valueAt(read.meta, layer, read.picture, list.latitude[i]!, list.longitude[i]!); },
    );
    const words = steps.map((step) => (typeof got[step] === 'number' ? `${Math.round(got[step]!)}°` : 'no value'));
    for (const word of words) expect(word).toMatch(/^-?\d+°$/); // a read that found no picture fails here, never agrees by both being empty
    return words;
  };
  const fakedRepo = (warnings: () => unknown) => {
    const FIELDS = join(RECORDED, '..', '..', 'showcase', 'day', 'fields');
    const repo: string[] = [];
    const plain = (file: string): unknown | null => {
      if (!existsSync(join(FIELDS, file))) return null;
      const { authored: _hand, ...rest } = JSON.parse(readFileSync(join(FIELDS, file), 'utf8')) as Record<string, unknown>;
      return rest;
    };
    const outside = async (a: string) => (a.startsWith(DATA_REPO) ? (repo.push(a.slice(DATA_REPO.length)), plain(a.slice(DATA_REPO.length))) : a.includes('/alerts/') ? warnings() : answer(a));
    const outsideBytes = async (a: string) => {
      const file = a.slice(DATA_REPO.length);
      repo.push(file);
      return a.startsWith(DATA_REPO) && existsSync(join(FIELDS, file)) ? new Uint8Array(readFileSync(join(FIELDS, file))) : null;
    };
    return { repo, outside, outsideBytes };
  };
  /** The warnings of the showcase day, read as a plain reply: Live refuses a file marked as written by hand (10.1). */
  const dayWarnings = (): { features: { geometry: { coordinates: number[][][] } }[] } => {
    const { authored: _mark, ...day } = JSON.parse(readFileSync(join(RECORDED, '..', '..', 'showcase', 'day', 'alerts.json'), 'utf8')) as { authored: unknown; features: { geometry: { coordinates: number[][][] } }[] };
    return day;
  };

  it('Live on Storm: the wind at the storm\'s centre is read from the data repo when Storm is first in view, once, and not before (3.9, 6.6)', async () => {
    const day = dayWarnings();
    const { repo, outside, outsideBytes } = fakedRepo(() => day);
    const source = createSource(config, address, { outside, outsideBytes, wait, livePlaces: denver });
    await source.load(address, INSTANT);
    const id = source.values(address, INSTANT).ids('storm')[0]!;
    const storm = { ...address, route: 'storm' as const, storm: id };
    await settle();
    // On Now no wind picture is asked for, and the storm has no wind yet.
    expect(repo.filter((file) => /wind/.test(file))).toEqual([]);
    expect(source.values(address, INSTANT).get('storm.wind')).toBeUndefined();
    let told = 0;
    source.onChange(() => (told += 1));
    source.values(storm, INSTANT);
    // The picture is unpacked off the page's own turn: wait for the source to tell.
    await vi.waitFor(() => expect(told).toBeGreaterThan(0), { timeout: 5000 });
    const seen = source.values(storm, INSTANT);
    expect([seen.get('storm.wind')?.text, seen.get('storm.wind_deg' as never)?.raw, seen.get('storm.wind_gust' as never)?.text]).toEqual(['18 mph', 241, '70 mph']);
    // Three calls to the data repo: its list, the hour's facts and the wind picture.
    expect(repo.filter((file) => /wind/.test(file))).toEqual(['now/2026061902/wind.png']);
    expect(repo.slice(-3)).toEqual(['index.json', 'now/2026061902/meta.json', 'now/2026061902/wind.png']);
    // Read once: looking again asks for nothing more.
    const asked = repo.length;
    source.values(storm, INSTANT);
    await settle();
    expect(repo.length).toBe(asked);
  });
  it('Live on the Map: a place put in view after a layer\'s hours were read has its own number at those hours, by one more read (7.6)', async () => {
    const day = dayWarnings();
    const { repo, outside, outsideBytes } = fakedRepo(() => day);
    const source = createSource(config, address, { outside, outsideBytes, wait, livePlaces: denver });
    const map = { ...address, route: 'map' as const, layer: 'temperature' as const, step: 3 };
    await source.load(map, INSTANT);
    source.values(map, INSTANT);
    await vi.waitFor(() => expect(source.values(map, INSTANT).get('city[denver-co].temp' as never)?.text).toMatch(/^-?\d+°$/), { timeout: 8000 });
    // Nampa is no saved place and no city of 250,000 people: it is held for the view alone.
    const nampa = { ...map, place: 'nampa-id' };
    await vi.waitFor(() => {
      const seen = source.values(nampa, INSTANT);
      expect(seen.ids('city')[0]).toBe('nampa-id');
      expect(seen.get('city[nampa-id].temp' as never)?.text).toMatch(/^-?\d+°$/);
    }, { timeout: 8000 });
    // Read once for it: looking again asks the data repo for nothing more.
    await settle();
    const asked = repo.length;
    source.values(nampa, INSTANT);
    await settle();
    expect(repo.length).toBe(asked);
  });
  it('Live on Storm: a storm new with the warnings of a later minute has its wind at once, off the wind layer on hand, with no call (3.9)', async () => {
    const day = dayWarnings();
    // A second warning: the day's own under another id, moved 13.7 degrees west to the Red River.
    const second = JSON.parse(JSON.stringify(day.features[0]).replaceAll('.001.1', '.002.1').replaceAll('.0142.', '.0143.').replaceAll('33.77,-84.30', '34.17,-98.00')) as (typeof day.features)[number];
    second.geometry.coordinates = second.geometry.coordinates.map((ring) => ring.map(([lon, lat]) => [lon! - 13.7, lat! + 0.4]));
    let both = false;
    const { repo, outside, outsideBytes } = fakedRepo(() => (both ? { ...day, features: [day.features[0], second] } : day));
    const source = createSource(config, address, { outside, outsideBytes, wait, livePlaces: denver });
    await source.load(address, INSTANT);
    const id = source.values(address, INSTANT).ids('storm')[0]!;
    const storm = { ...address, route: 'storm' as const, storm: id };
    source.values(storm, INSTANT);
    await vi.waitFor(() => expect(source.values(storm, INSTANT).get('storm.wind')?.text).toBe('18 mph'), { timeout: 5000 });
    const asked = repo.length;
    // A minute on the warnings are read again and hold a second storm.
    both = true;
    const later = INSTANT + 61 * 1000;
    source.values(storm, later);
    await settle();
    const after = source.values(storm, later);
    expect(after.ids('storm')).toHaveLength(2);
    const fresh = after.ids('storm').find((each) => each !== id)!;
    // Its wind is there with the warnings that brought it, and the first storm keeps its own.
    expect([after.get(`storm[${fresh}].wind` as never)?.text, after.get(`storm[${fresh}].wind_deg` as never)?.raw, after.get(`storm[${fresh}].wind_gust` as never)?.text]).toEqual(FRESH_WIND);
    expect(after.get(`storm[${id}].wind` as never)?.text).toBe('18 mph');
    // Nothing more was asked of the data repo for it.
    expect(repo.slice(asked).filter((file) => /wind|^index\.json$|meta\.json$/.test(file))).toEqual([]);
  });
  it('the time bar\'s labels in Live (7.3): at 7:10 PM step 1 is 8 PM, at 7:42 PM it is 9 PM', async () => {
    const source = createSource(config, address, { outside: async (a) => answer(a), wait, livePlaces: denver.map((p) => ({ ...p, isCurrent: true })) });
    const map = { ...address, route: 'map' as const };
    // 7:10 PM in Denver (Mountain Standard Time): step 0 stands for 7 PM, the whole hour nearest.
    const at710 = Date.parse('2026-12-05T02:10:00Z');
    await source.load(map, at710);
    const early = source.values(map, at710);
    expect([early.get('bar[0].label' as never)?.text, early.get('bar[0].label' as never)?.raw, early.get('bar[1].label' as never)?.text]).toEqual(['NOW', Date.parse('2026-12-05T02:00:00Z'), '8 PM']);
    // 7:42 PM: step 0 stands for 8 PM, and the kit's row of labels follows.
    const at742 = Date.parse('2026-12-05T02:42:00Z');
    await source.load(map, at742);
    const late = source.values(map, at742);
    expect(late.get('bar[1].label' as never)?.text).toBe('9 PM');
    expect([0, 3, 6, 9, 12, 15, 18, 21, 24].map((k) => late.get(`bar[${k}].label` as never)?.text)).toEqual(['NOW', '11 PM', '2 AM', '5 AM', '8 AM', '11 AM', '2 PM', '5 PM', '8 PM']);
  });
  it('the time bar\'s labels are in the hours of the place in view (SCREENS R26): New York\'s with New York in view, Denver\'s with Denver', async () => {
    const places = manifest.places.map((p) => ({ ...p, isCurrent: p.id === 'new-york-ny' }));
    const source = createSource(config, address, { outside: async (a) => answer(a), wait, livePlaces: places });
    // 9:42 PM in New York (Eastern Standard Time), 7:42 PM in Denver.
    const at942 = Date.parse('2026-12-05T02:42:00Z');
    const map = { ...address, route: 'map' as const };
    await source.load(map, at942);
    const labels = (seen: ReturnType<typeof source.values>) => [0, 1, 3, 6, 12, 24].map((k) => seen.get(`bar[${k}].label` as never)?.text);
    const own = source.values({ ...map, place: 'new-york-ny' }, at942);
    expect(own.get('place.name')?.text).toBe('New York');
    expect(labels(own)).toEqual(['NOW', '11 PM', '1 AM', '4 AM', '10 AM', '10 PM']);
    // Denver in view on the Map, New York being the current place: the bar reads Denver's hours, with no zone letters.
    const denverInView = source.values({ ...map, place: 'denver-co' }, at942);
    expect(denverInView.get('place.name')?.text).toBe('Denver');
    expect(labels(denverInView)).toEqual(['NOW', '9 PM', '11 PM', '2 AM', '8 AM', '8 PM']);
    // One instant under both: step 0 is the whole hour nearest the instant.
    expect(own.get('bar[0].label' as never)?.raw).toBe(Date.parse('2026-12-05T03:00:00Z'));
    expect(denverInView.get('bar[0].label' as never)?.raw).toBe(Date.parse('2026-12-05T03:00:00Z'));
  });
  it('Live Search: the weather of a row the set does not hold is asked 400 ms after typing stops, by its readings alone (3.10)', async () => {
    const called: string[] = [];
    const holds: (() => void)[] = [];
    // The wait of Search is held by hand; every other wait is over at once.
    const waitFor = (ms: number): Promise<void> => (ms === SEARCH_HOLD_MS ? new Promise<void>((go) => holds.push(go)) : Promise.resolve());
    // Seattle's point as the place list writes it is answered with the recorded point of Seattle; no other row has a reply.
    const SEATTLE = 'https://api.weather.gov/points/47.6062,-122.3321';
    const outside = async (a: string) => (called.push(a), /\/points\/47\.6\d*,-122\.3\d*$/.test(a) ? answer(SEATTLE) : answer(a));
    const places = async () => JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown;
    const source = createSource(config, address, { outside, wait: waitFor, livePlaces: denver, places });
    await source.load(address, RECORDED_AT);
    const typing = (q: string) => ({ ...address, route: 'search' as const, q });
    // The place list lands; "Sea" is typed, then "Seat" before the 400 ms are over.
    source.values(typing('Sea'), RECORDED_AT).count('result');
    await vi.waitFor(() => expect(source.values(typing('Sea'), RECORDED_AT).count('result')).toBe(6), { timeout: 5000 });
    expect(source.values(typing('Sea'), RECORDED_AT).get('result[0].name')?.text).toBe('Seattle');
    expect(source.values(typing('Sea'), RECORDED_AT).get('result[0].temp')).toBeUndefined();
    const rows = source.values(typing('Seat'), RECORDED_AT).count('result');
    expect(rows).toBeGreaterThan(0);
    const before = called.length;
    expect(holds.length).toBe(2);
    // The wait of "Sea" ends: typing went on, so nothing is asked.
    holds[0]!();
    await settle();
    expect(called.length).toBe(before);
    // The wait of "Seat" ends: each row shown is asked for, Seattle by its point, its stations and one reading.
    holds[1]!();
    await vi.waitFor(() => expect(source.values(typing('Seat'), RECORDED_AT).get('result[0].temp')?.text).toMatch(/^-?\d+°$/), { timeout: 5000 });
    const seen = source.values(typing('Seat'), RECORDED_AT);
    expect(seen.get('result[0].icon')?.raw).toMatch(/^I\d\d$/);
    const own = called.slice(before).filter((a) => /47\.6\d*,-122\.3|SEW\/125,68|\/observations\/latest/.test(a));
    expect(own.map((a) => (a.includes('/points/') ? 'point' : a.endsWith('/stations') ? 'stations' : 'reading'))).toEqual(['point', 'stations', 'reading']);
    expect(called.slice(before).filter((a) => /forecast|alerts|observations\?/.test(a))).toEqual([]);
    // A row with no reply shows its name and state alone.
    if (rows > 1) expect(seen.get('result[1].temp')).toBeUndefined();
    // Looking again asks nothing more.
    const after = called.length;
    source.values(typing('Seat'), RECORDED_AT);
    await settle();
    expect(called.length).toBe(after);
  });
  it("Live Search past its own ceiling (D55): the rows' calls are counted by themselves; past their ceiling a row asks nothing and shows neither icon nor temperature", async () => {
    const called: string[] = [];
    const holds: (() => void)[] = [];
    const waitFor = (ms: number): Promise<void> => (ms === SEARCH_HOLD_MS ? new Promise<void>((go) => holds.push(go)) : Promise.resolve());
    const SEATTLE = 'https://api.weather.gov/points/47.6062,-122.3321';
    const outside = async (a: string) => (called.push(a), /\/points\/47\.6\d*,-122\.3\d*$/.test(a) ? answer(SEATTLE) : answer(a));
    const places = async () => JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown;
    // A full round of one place is 14 calls; the rows' own ceiling gives Search two more inside the minute.
    const source = createSource(config, address, { outside, wait: waitFor, livePlaces: denver, places, rowCeiling: () => 2 });
    await source.load(address, RECORDED_AT);
    expect(called.length).toBe(14);
    const typing = (q: string) => ({ ...address, route: 'search' as const, q });
    source.values(typing('Seat'), RECORDED_AT).count('result');
    await vi.waitFor(() => expect(source.values(typing('Seat'), RECORDED_AT).count('result')).toBeGreaterThan(1), { timeout: 5000 });
    await vi.waitFor(() => expect(holds.length).toBeGreaterThan(0), { timeout: 5000 });
    for (const go of holds.splice(0)) go();
    // Two calls of Search pass, the third meets the rows' ceiling: the rows are left alone, the page's weather is not.
    await vi.waitFor(() => expect(called.length).toBe(16), { timeout: 5000 });
    await settle();
    expect(called.length).toBe(16);
    const stopped = source.values(typing('Seat'), RECORDED_AT + 1000);
    expect(stopped.get('result[0].name')?.text).toBe('Seattle');
    for (let k = 0; k < stopped.count('result'); k += 1) {
      expect(stopped.get(`result[${k}].icon` as never)).toBeUndefined();
      expect(stopped.get(`result[${k}].temp` as never)).toBeUndefined();
    }
    // More typing inside the 60 seconds: its wait ends and nothing is asked.
    source.values(typing('Seatt'), RECORDED_AT + 2000).count('result');
    await settle();
    for (const go of holds.splice(0)) go();
    await settle();
    source.values(typing('Seatt'), RECORDED_AT + 3000);
    await settle();
    expect(called.length).toBe(16);
    expect(source.values(typing('Seatt'), RECORDED_AT + 3000).get('result[0].temp' as never)).toBeUndefined();
  });
  it('Live on the Map: the fields of the data repo give the chips of the headline cities at NOW, and at a step once the bar leaves NOW (6.6, 7.6)', async () => {
    const day = dayWarnings();
    const { repo, outside, outsideBytes } = fakedRepo(() => day);
    const places = async () => JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown;
    const source = createSource(config, address, { outside, outsideBytes, wait, livePlaces: denver, places });
    await source.load(address, INSTANT);
    // Off the Map no picture of the fields is read.
    expect(repo.filter((file) => /(temp|wind|cloud|rain)/.test(file))).toEqual([]);
    const map = at('/map?layer=temperature');
    source.values(map, INSTANT);
    await vi.waitFor(() => expect(source.values(map, INSTANT).get('city[phoenix-az].temp' as never)?.text).toBe('103°'), { timeout: 8000 });
    // The list, one meta file and the three pictures of NOW; the words of the Map are written from them.
    expect(repo.filter((file) => !/^(sky|storms)\//.test(file))).toEqual(['index.json', 'now/2026061902/meta.json', 'now/2026061902/temp.png', 'now/2026061902/wind.png', 'now/2026061902/cloud.png']);
    expect(source.values(map, INSTANT).get('map.headline')?.text).toBe('Heat in the Southwest.');
    expect(source.values(map, INSTANT).get('city[atlanta-ga].temp' as never)?.text).toMatch(/^\d+°$/);
    const atNow = repo.length;
    // Still at NOW: no step picture is asked.
    expect(repo.filter((file) => /-f\d+\.png$/.test(file))).toEqual([]);
    const stepped = at('/map?layer=temperature&step=3');
    source.values(stepped, INSTANT);
    await vi.waitFor(() => expect(source.values(stepped, INSTANT).get('city[phoenix-az].temp' as never)?.text).toMatch(/^\d+°$/), { timeout: 8000 });
    await settle();
    // One read for the layer's 24 steps: the forecast's meta file and its 24 pictures, the list being on hand.
    const read = repo.slice(atNow);
    expect(read[0]).toBe('forecast/2026061818/meta.json');
    // Until Dec 11, 2026: 24 pictures, f09 on. The forecast's own hour of NOW (f08) is read with the steps: the base the chips are eased from (the seam, easedTemp).
    expect(read.slice(1)).toEqual(Array.from({ length: 25 }, (_, i) => `forecast/2026061818/temp-f${String(i + 8).padStart(2, '0')}.png`));
    expect([1, 3, 12, 24].map((k) => source.values(at(`/map?layer=temperature&step=${k}`), INSTANT).get('city[phoenix-az].temp' as never)?.text)).toEqual(await phoenixAtStep([1, 3, 12, 24])); // read from the field's own pictures, not typed (101, 95, 92 and 103 at the data keeper's Q34 head dc0b84f0)
    // A city the set does not hold and the fields do: its value at the step; the layer's other steps ask nothing more.
    expect(source.values(stepped, INSTANT).get('city[atlanta-ga].temp' as never)?.text).toMatch(/^\d+°$/);
    const after = repo.length;
    source.values(at('/map?layer=temperature&step=9'), INSTANT);
    await settle();
    expect(repo.length).toBe(after);
  }, 20000);
  it('Live opened on the Map at a step: the steps are read at every headline city, though the fields at NOW have not landed yet', async () => {
    const day = dayWarnings();
    const { repo, outside, outsideBytes } = fakedRepo(() => day);
    const places = async () => JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown;
    const stepped = at('/map?layer=temperature&step=3');
    const source = createSource(config, stepped, { outside, outsideBytes, wait, livePlaces: denver, places });
    source.onChange(() => void source.values(stepped, INSTANT));
    await source.load(stepped, INSTANT);
    source.values(stepped, INSTANT);
    const [atThree] = await phoenixAtStep([3]);
    expect(atThree).toMatch(/^-?\d+°$/);
    await vi.waitFor(() => expect(source.values(stepped, INSTANT).get('city[phoenix-az].temp' as never)?.text).toBe(atThree), { timeout: 8000 });
    expect(source.values(stepped, INSTANT).get('city[denver-co].temp' as never)?.text).toMatch(/^\d+°$/);
    expect(repo.filter((file) => /temp-f\d+\.png$/.test(file)).length).toBe(25); // until Dec 11, 2026: 24 (the forecast's own hour of NOW is read too)
    expect(repo.filter((file) => file === 'index.json').length).toBe(1);
  }, 20000);
  it('a lawful minute of the Map (D55): NOW, the rain\'s cells and three layers stepped inside one minute are counted, and the data repo is not left alone', async () => {
    const day = dayWarnings();
    const { repo, outside, outsideBytes } = fakedRepo(() => ({ ...day, features: [] }));
    const places = async () => JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown;
    // No ceiling is handed in: the source's own stands.
    const source = createSource(config, address, { outside, outsideBytes, wait, livePlaces: denver, places });
    await source.load(address, INSTANT);
    const rainy = at('/map?layer=rain');
    source.values(rainy, INSTANT);
    await vi.waitFor(() => expect(source.values(rainy, INSTANT).get('map.headline')?.text).toBe('Rain over the Front Range.'), { timeout: 8000 });
    const wanted: [string, string][] = [['temperature', 'temp'], ['wind', 'wind'], ['cloud', 'cloud']];
    for (const [layer, field] of wanted) {
      const stepped = at(`/map?layer=${layer}&step=5`);
      source.values(stepped, INSTANT);
      await vi.waitFor(() => expect(source.values(stepped, INSTANT).get(`city[phoenix-az].${field}` as never)).toBeDefined(), { timeout: 8000 });
      await settle();
    }
    // Every one of them asked inside the one minute, and none refused.
    expect(repo.filter((file) => /-f\d+\.png$/.test(file)).length).toBe(75); // until Dec 11, 2026: 72 (three layers, the forecast's own hour of NOW with each)
    expect(repo.filter((file) => file.startsWith('rain/')).length).toBe(3);
    expect(repo.filter((file) => file.startsWith('now/') && !/pres/.test(file)).length).toBeGreaterThanOrEqual(4);
    expect(repo.length).toBeLessThanOrEqual(lawfulMinute(DATA_REPO_HOST, 1) / 3);
    const last = source.values(at('/map?layer=cloud&step=5'), INSTANT);
    expect(last.state).toBeNull();
    expect(last.down ?? null).toBeNull();
    for (const [layer, field] of wanted) expect(source.values(at(`/map?layer=${layer}&step=24`), INSTANT).get(`city[atlanta-ga].${field}` as never), layer).toBeDefined();
  }, 30000);
  it('a step read the ceiling refuses is asked again once the host may be asked: the layer is not left with bare steps (D55)', async () => {
    const day = dayWarnings();
    const { repo, outside, outsideBytes } = fakedRepo(() => ({ ...day, features: [] }));
    const places = async () => JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown;
    // A ceiling the first layer's steps pass and the second layer's do not.
    const source = createSource(config, address, { outside, outsideBytes, wait, livePlaces: denver, places, ceiling: (host) => (host === DATA_REPO_HOST ? 45 : 1000) });
    await source.load(address, INSTANT);
    const warm = at('/map?layer=temperature&step=3');
    source.values(at('/map?layer=temperature'), INSTANT);
    await vi.waitFor(() => expect(source.values(at('/map?layer=temperature'), INSTANT).get('city[phoenix-az].temp' as never)?.text).toBe('103°'), { timeout: 8000 });
    source.values(warm, INSTANT);
    // What the step holds is asked of a source no ceiling holds back: the number is the field's own, not typed here.
    const free = createSource(config, address, { outside, outsideBytes, wait, livePlaces: denver, places });
    await free.load(address, INSTANT);
    free.values(warm, INSTANT);
    await vi.waitFor(() => expect(free.values(warm, INSTANT).get('city[phoenix-az].temp' as never)?.text).toMatch(/^\d+°$/), { timeout: 8000 });
    const held = free.values(warm, INSTANT).get('city[phoenix-az].temp' as never)?.text;
    await vi.waitFor(() => expect(source.values(warm, INSTANT).get('city[phoenix-az].temp' as never)?.text).toBe(held), { timeout: 8000 });
    const windy = at('/map?layer=wind&step=3');
    source.values(windy, INSTANT);
    await settle();
    await settle();
    // Refused part of the way: the wind's steps are bare, and the host is left alone.
    const asked = repo.filter((file) => /wind-f\d+\.png$/.test(file)).length;
    expect(asked).toBeGreaterThan(0);
    expect(asked).toBeLessThan(24);
    expect(source.values(windy, INSTANT).get('city[phoenix-az].wind' as never)).toBeUndefined();
    expect(source.values(windy, INSTANT + 30 * 1000).get('city[phoenix-az].wind' as never)).toBeUndefined();
    await settle();
    expect(repo.filter((file) => /wind-f\d+\.png$/.test(file)).length).toBe(asked);
    // 61 seconds on the host may be asked: the layer's steps are read whole, with no new act of the visitor.
    const LATER = INSTANT + 61 * 1000;
    source.values(windy, LATER);
    await vi.waitFor(() => expect(source.values(windy, LATER).get('city[phoenix-az].wind' as never)?.text).toMatch(/^\d+ mph$|^Calm$/), { timeout: 8000 });
    // The pictures that landed before the refusal are kept: each of the 24 was asked once in all.
    const pictures = repo.filter((file) => /wind-f\d+\.png$/.test(file));
    expect(pictures.length).toBe(25); // until Dec 11, 2026: 24 (the forecast's own hour of NOW is read too)
    expect(new Set(pictures).size).toBe(25);
    expect(source.values(at('/map?layer=wind&step=24'), LATER).get('city[atlanta-ga].wind' as never)).toBeDefined();
  }, 30000);
  it('the Map\'s stamp off the rain layer (12.2, line 1301): NOW while the field read is the nearest whole hour\'s; once the nearest hour moves on and the field has not, its own time and not NOW', async () => {
    const day = dayWarnings();
    const { outside, outsideBytes } = fakedRepo(() => ({ ...day, features: [] }));
    const places = async () => JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown;
    const source = createSource(config, address, { outside, outsideBytes, wait, livePlaces: denver, places });
    const MIN = 60 * 1000;
    const map = at('/map?layer=temperature');
    const stamp = async (atMs: number, layer = 'temperature') => {
      await source.load(map, atMs);
      source.values(map, atMs);
      await vi.waitFor(() => expect(source.values(map, atMs).get('city[phoenix-az].temp' as never)?.text).toBe('103°'), { timeout: 8000 });
      await settle();
      return source.values(at(`/map?layer=${layer}`), atMs).updated?.('field');
    };
    // 7:42 PM in Denver: the field on hand is of 8 PM, the nearest whole hour. So it is at 8:29 PM.
    expect(await stamp(INSTANT)).toBeUndefined();
    expect(await stamp(INSTANT + 47 * MIN)).toBeUndefined();
    // 8:31 PM: the nearest whole hour is 9 PM and the newest field is still of 8 PM. The chips keep its values (the
    // named limit) and the stamp says whose they are.
    expect(await stamp(INSTANT + 49 * MIN)).toMatchObject({ text: '8:00 PM', raw: 'old' });
    expect(await stamp(INSTANT + 49 * MIN, 'wind')).toMatchObject({ text: '8:00 PM', raw: 'old' });
    expect(await stamp(INSTANT + 49 * MIN, 'cloud')).toMatchObject({ text: '8:00 PM', raw: 'old' });
    // The rain layer has its own form, and off the Map nothing is said.
    expect(await stamp(INSTANT + 49 * MIN, 'rain')).toBeUndefined();
    expect(source.values(at('/'), INSTANT + 49 * MIN).updated?.('field')).toBeUndefined();
  }, 30000);
  it('Live on the Map, rain layer, no warning: the rain\'s cells are read off the data repo and the headline is written from them (3.11)', async () => {
    const day = dayWarnings();
    const { repo, outside, outsideBytes } = fakedRepo(() => ({ ...day, features: [] }));
    const places = async () => JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown;
    const source = createSource(config, address, { outside, outsideBytes, wait, livePlaces: denver, places });
    await source.load(address, INSTANT);
    const rain = at('/map?layer=rain');
    source.values(rain, INSTANT);
    await vi.waitFor(() => expect(source.values(rain, INSTANT).get('map.headline')?.text ?? '').not.toBe(''), { timeout: 8000 });
    expect(source.values(rain, INSTANT).get('map.headline')?.text).toBe('Rain over the Front Range.');
    expect(repo.filter((file) => file.startsWith('rain/'))).toEqual(['rain/meta.json', 'rain/20260619-014000.png', 'rain/20260619-004500.png']);
    // Off the rain layer the rain's pictures are not asked: the temperature layer of a new source reads none.
    const other = fakedRepo(() => ({ ...day, features: [] }));
    const second = createSource(config, address, { outside: other.outside, outsideBytes: other.outsideBytes, wait, livePlaces: denver, places });
    await second.load(address, INSTANT);
    second.values(at('/map?layer=temperature'), INSTANT);
    await vi.waitFor(() => expect(second.values(at('/map?layer=temperature'), INSTANT).get('city[phoenix-az].temp' as never)?.text).toBe('103°'), { timeout: 8000 });
    expect(other.repo.filter((file) => file.startsWith('rain/'))).toEqual([]);
  }, 20000);
  it('`updated(\'storm\')`: a block 20 to 40 minutes old or an ALERTS reply over 15 minutes old gives the older time with zone letters; and the state is `stale` (6.5, 8.6, 12.2; SCREENS section 5, the row of `stale`)', async () => {
    const day = dayWarnings();
    const MIN = 60 * 1000;
    // The block of the showcase day is of 9:36 PM EDT, 6 minutes before its instant. The ALERTS reply says its own
    // time (`updated`): `alertsAgoMin` minutes before the moment of the round.
    const seen = async (laterMin: number, route: 'storm' | 'warning' | 'map' = 'storm', alertsAgoMin = 0) => {
      const { outside, outsideBytes } = fakedRepo(() => ({ ...day, updated: new Date(INSTANT + (laterMin - alertsAgoMin) * MIN).toISOString() }));
      const source = createSource(config, address, { outside, outsideBytes, wait, livePlaces: denver });
      await source.load(address, INSTANT + laterMin * MIN);
      const v = source.values({ ...address, route }, INSTANT + laterMin * MIN);
      return { state: v.state, storm: v.updated?.('storm'), event: v.get('storm.event')?.text, top: v.get('storm.top')?.text };
    };
    expect(await seen(0)).toMatchObject({ state: null, storm: undefined, event: 'SEVERE THUNDERSTORM WARNING', top: '50,000 ft' });
    expect(await seen(14)).toMatchObject({ state: null, storm: undefined });
    // The block alone, over 20 minutes old: its words are given and the state is `stale`, on Storm and on Warning.
    expect(await seen(15)).toMatchObject({ state: 'stale', storm: { text: '9:36 PM EDT', raw: Date.parse('2026-06-19T01:36:00Z') } });
    expect(await seen(15, 'warning')).toMatchObject({ state: 'stale', storm: { text: '9:36 PM EDT' } });
    expect(await seen(34)).toMatchObject({ state: 'stale', storm: { text: '9:36 PM EDT' }, top: '50,000 ft' });
    // SCREENS section 5's test: the block aged 41 minutes, CLOUD TOP is hidden. The warning itself still stands.
    const past = await seen(35);
    expect(past).toMatchObject({ state: null, storm: undefined, event: 'SEVERE THUNDERSTORM WARNING' });
    expect(past.top).toBeUndefined();
    // The ALERTS reply alone: 15 minutes old says nothing, 16 gives its time.
    expect(await seen(0, 'storm', 15)).toMatchObject({ state: null, storm: undefined });
    expect(await seen(0, 'storm', 16)).toMatchObject({ state: 'stale', storm: { text: '9:26 PM EDT', raw: INSTANT - 16 * MIN } });
    expect(await seen(0, 'warning', 16)).toMatchObject({ state: 'stale', storm: { text: '9:26 PM EDT' } });
    // Both old: the older of the two times. The block is of 9:36 PM; the reply of 9:27 PM, then of 9:40 PM.
    expect(await seen(15, 'storm', 30)).toMatchObject({ state: 'stale', storm: { text: '9:27 PM EDT' } });
    expect(await seen(15, 'storm', 17)).toMatchObject({ state: 'stale', storm: { text: '9:36 PM EDT' } });
    // A block past 40 minutes is not used: the reply's time alone.
    expect(await seen(35, 'storm', 16)).toMatchObject({ state: 'stale', storm: { text: '10:01 PM EDT' } });
    // Off Storm and Warning nothing is said.
    expect(await seen(15, 'map', 30)).toMatchObject({ state: null, storm: undefined });
  });
  it('Live on Storm with no storm: the wind is not asked for', async () => {
    const day = dayWarnings();
    const { repo, outside, outsideBytes } = fakedRepo(() => ({ ...day, features: [] }));
    const source = createSource(config, address, { outside, outsideBytes, wait, livePlaces: denver });
    await source.load(address, INSTANT);
    source.values({ ...address, route: 'storm' as const }, INSTANT);
    await settle();
    expect(repo.filter((file) => /wind/.test(file))).toEqual([]);
  });
  it('`storm-ended`: a storm on screen that leaves the warnings keeps its last facts and is called ended', async () => {
    // The warnings of the showcase day, read as a plain reply: Live refuses a file marked as written by hand (10.1).
    const { authored: _mark, ...day } = JSON.parse(readFileSync(join(RECORDED, '..', '..', 'showcase', 'day', 'alerts.json'), 'utf8')) as { authored: unknown; features: unknown[] };
    let warned = true;
    const outside = async (a: string) => (a.includes('/alerts/') ? (warned ? day : { ...day, features: [] }) : answer(a));
    const source = createSource(config, address, { outside, wait, livePlaces: denver });
    await source.load(address, INSTANT);
    const id = source.values(address, INSTANT).ids('storm')[0]!;
    const storm = { ...address, route: 'storm' as const, storm: id };
    const until = source.values(storm, INSTANT).get('storm.until')?.text;
    expect(until).toMatch(/^Until /);
    expect(source.values(storm, INSTANT).state).not.toBe('storm-ended');
    warned = false;
    source.values(storm, INSTANT + 61 * 1000);
    await settle();
    const after = source.values(storm, INSTANT + 61 * 1000);
    expect(after.count('storm')).toBe(0);
    expect(after.state).toBe('storm-ended');
    expect(after.get('storm.until')?.text).toBe(until);
    expect(`Ended ${after.get('storm.untilTime' as never)?.text}`).toBe(until!.replace('Until', 'Ended'));
    expect(after.get('warning.event')?.text).toBe(source.values(storm, INSTANT + 61 * 1000).get('warning.event')?.text);
    // A storm never shown is not "ended": with none left the Map draws.
    expect(source.values({ ...storm, storm: 'never-seen' }, INSTANT + 61 * 1000).state).toBe('no-storm');
    expect(source.values(address, INSTANT + 61 * 1000).state).not.toBe('storm-ended');
  });
  it('asks the warnings alone again after 60 seconds, and the time ticks with no other call', async () => {
    const called: string[] = [];
    const outside = async (a: string) => {
      called.push(a);
      return answer(a);
    };
    const source = createSource(config, address, { outside, wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    const first = called.length;
    const before = source.values(address, RECORDED_AT).get('place.time')?.text;
    source.values(address, RECORDED_AT + 61 * 1000);
    await settle();
    expect(called.slice(first)).toEqual(['https://api.weather.gov/alerts/active?event=Severe%20Thunderstorm%20Warning,Tornado%20Warning']);
    const after = source.values(address, RECORDED_AT + 61 * 1000).get('place.time')?.text;
    expect(before).toBe('11:39 PM');
    expect(after).toBe('11:40 PM');
  });
  it('warnings that stop answering are unknown, never quiet', async () => {
    let down = false;
    const outside = async (a: string) => (down && a.includes('/alerts/') ? null : answer(a));
    const source = createSource(config, address, { outside, wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    expect(source.values(address, RECORDED_AT).state).toBeNull();
    down = true;
    source.values(address, RECORDED_AT + 61 * 1000);
    await settle();
    const v = source.values(address, RECORDED_AT + 61 * 1000);
    expect(v.state).toBe('source-down');
    expect(v.down).toBe('warnings');
  });
  it('keeps POINT and STATIONS on the device for 7 days per place, and reads the saved places from it', async () => {
    const text = new Map<string, string>();
    const kept = { get: (key: string) => text.get(key) ?? null, set: (key: string, value: string) => void text.set(key, value) };
    writeSavedPlaces(kept, denver.map((p) => ({ ...p, isCurrent: true })));
    expect(readSavedPlaces(kept).map((p) => p.id)).toEqual(['denver-co']);
    const called: string[] = [];
    const outside = async (a: string) => {
      called.push(a);
      return answer(a);
    };
    const isKept = (a: string) => a.includes('/points/') || a.endsWith('/stations');
    const one = createSource(config, address, { outside, wait, kept });
    await one.load(address, RECORDED_AT);
    expect(one.values(address, RECORDED_AT).get('now.temp')?.text).toBe('36°');
    expect(called.filter(isKept).length).toBe(2);
    called.length = 0;
    const two = createSource(config, address, { outside, wait, kept });
    await two.load(address, RECORDED_AT + 6 * 24 * 3600 * 1000);
    expect(called.filter(isKept).length).toBe(0);
    expect(called.length).toBeGreaterThan(0);
    // A kept reply lands in the turn that asks: a page that reads the values when it is told starts no second round.
    const round = called.length;
    called.length = 0;
    const told = createSource(config, address, { outside, wait, kept });
    told.onChange(() => void told.values(address, RECORDED_AT + 1000));
    void told.values(address, RECORDED_AT + 1000);
    await told.load(address, RECORDED_AT + 1000);
    expect(called.length).toBe(round);
    expect(new Set(called).size).toBe(called.length);
    called.length = 0;
    const three = createSource(config, address, { outside, wait, kept });
    await three.load(address, RECORDED_AT + 7 * 24 * 3600 * 1000);
    expect(called.filter(isKept).length).toBe(2);
  });
  it('on the Map says which note the data repo owes: `radar` with no list, `rain-map` with no rain to draw, none on the other layers', async () => {
    const map = { ...address, route: 'map' as const };
    const iso = (ms: number) => new Date(ms).toISOString();
    const HOUR = 3600 * 1000;
    const hourOf = Math.floor(RECORDED_AT / HOUR) * HOUR;
    const list = (rainAgeMs: number | null, forecastRain: boolean) => ({
      schema: 1,
      families: {
        ...(rainAgeMs === null ? {} : { rain: { meta: 'rain/meta.json', files: [{ path: 'rain/a.png', valid: iso(RECORDED_AT - rainAgeMs) }] } }),
        forecast: { meta: 'forecast/r/meta.json', files: [{ valid: iso(hourOf), files: forecastRain ? ['forecast/r/rain-f02.png', 'forecast/r/pres-f02.png'] : ['forecast/r/pres-f02.png'] }] },
      },
    });
    const seen = async (index: unknown | null, at = map) => {
      const called: string[] = [];
      const source = createSource(config, address, {
        outside: async (a) => {
          called.push(a);
          return a === `${DATA_REPO}index.json` ? index : a.startsWith(DATA_REPO) ? null : answer(a);
        },
        outsideBytes: async () => null,
        wait,
        livePlaces: denver,
      });
      await source.load(at, RECORDED_AT);
      source.values(at, RECORDED_AT);
      await new Promise<void>((resolve) => source.onChange(resolve));
      const v = source.values(at, RECORDED_AT);
      return { state: v.state, down: v.down, asked: called.filter((a) => a === `${DATA_REPO}index.json`).length, rain: v.updated?.('rain') };
    };
    // The rain layer's form at step 0, named for the screen (DATA 6.5): fresh, old (20 to 60 minutes), forecast (forecast rain drawn).
    const MIN = 60 * 1000;
    expect(await seen(list(10 * MIN, false))).toMatchObject({ state: null, rain: { raw: 'fresh', text: '11:29 PM' } });
    expect(await seen(list(20 * MIN, false))).toMatchObject({ state: null, rain: { raw: 'fresh', text: '11:19 PM' } });
    expect(await seen(list(20 * MIN + 1, false))).toMatchObject({ state: 'stale', down: null, rain: { raw: 'old', text: '11:18 PM', spoken: '11:18 PM' } });
    expect(await seen(list(60 * MIN, true))).toMatchObject({ state: 'stale', rain: { raw: 'old', text: '10:39 PM' } });
    expect(await seen(list(61 * MIN, true))).toMatchObject({ state: null, down: null, rain: { raw: 'forecast', text: 'FRI 11 PM', spoken: 'Friday 11 PM' } });
    expect(await seen(list(null, true))).toMatchObject({ state: null, rain: { raw: 'forecast', text: 'FRI 11 PM' } });
    expect((await seen(list(61 * MIN, false))).rain).toBeUndefined();
    expect((await seen(null)).rain).toBeUndefined();
    // Old rain is `stale` on the rain layer alone; the form is told on every layer.
    expect(await seen(list(25 * MIN, false), { ...map, layer: 'wind' as const })).toMatchObject({ state: null, rain: { raw: 'old', text: '11:14 PM' } });
    // Forced by address: the file's own time, whatever its age.
    expect(await seen(list(10 * MIN, false), { ...map, state: 'stale' as const })).toMatchObject({ state: 'stale', rain: { raw: 'old', text: '11:29 PM' } });
    // Showcase mode: the day's own rain file, 2 minutes before its instant.
    const shown = at('/map?mode=capture');
    const showcase = createSource(config, shown, { sameOrigin: repo });
    await showcase.load(shown);
    expect(showcase.values(shown, INSTANT).updated?.('rain')).toEqual({ raw: 'fresh', text: '7:40 PM', spoken: '7:40 PM' });
    expect(showcase.values(shown, INSTANT).state).toBeNull();
    expect(showcase.values(at('/map?mode=capture&state=stale'), INSTANT).updated?.('rain')).toMatchObject({ raw: 'old', text: '7:40 PM' });
    expect(await seen(list(10 * 60 * 1000, false))).toMatchObject({ state: null, down: null, asked: 1 });
    expect(await seen(list(61 * 60 * 1000, true))).toMatchObject({ state: null, down: null });
    expect(await seen(list(61 * 60 * 1000, false))).toMatchObject({ state: 'source-down', down: 'rain-map' });
    expect(await seen(list(null, false))).toMatchObject({ state: 'source-down', down: 'rain-map' });
    expect(await seen(list(null, false), { ...map, layer: 'wind' as const })).toMatchObject({ state: null, down: null });
    expect(await seen(null)).toMatchObject({ state: 'source-down', down: 'radar' });
    expect(await seen({ families: 3 }, { ...map, layer: 'wind' as const })).toMatchObject({ state: 'source-down', down: 'radar' });
    // Off the Map the list is not asked for at all.
    const called: string[] = [];
    const off = createSource(config, address, { outside: async (a) => (called.push(a), a.startsWith(DATA_REPO) ? null : answer(a)), outsideBytes: async () => null, wait, livePlaces: denver });
    await off.load(address, RECORDED_AT);
    off.values(address, RECORDED_AT);
    expect(called.includes(`${DATA_REPO}index.json`)).toBe(false);
  });
  it('the ceiling (D55): twice the most a lawful minute asks of a host, by the sum DATA gives', () => {
    // One place: POINT, STATIONS, GRID, HOURLY, FORECAST and OBS and OBSLIST of 4 stations = 13; ALERTS twice; each tried 3 times.
    // Until Dec 12, 2026: (13 + 2) * 3, 90 and 2 * (3 * 13 + 2) * 3. The 1 a place is the window of readings 3 hours
    // back, tried once (fault row 500; src/data/load.ts, `past3Window`).
    expect(lawfulMinute(NWS_HOST, 1)).toBe((13 + 2) * 3 + 1);
    expect(ceilingOf(NWS_HOST, 1)).toBe(92);
    expect(ceilingOf(NWS_HOST, 3)).toBe(2 * ((3 * 13 + 2) * 3 + 3));
    expect(ceilingOf(NWS_HOST, 0)).toBe(92);
    // The data repo. The round: STORMS, aurora, the list twice, two meta files, 9 pictures = 15. The Map: the meta
    // file and the three pictures of NOW = 4; three layers stepped, a meta file and 24 pictures each = 75; the
    // rain's meta file and two pictures = 3. 97 in all, each tried 3 times.
    // Until Dec 11, 2026: (15 + 4 + 75 + 3) * 3 and 582. The 8 are the world's drawers on a Live Map (MAP_DOOR_CALLS, src/data/fieldDoor.ts).
    // And 75 became 78: each of the three layers stepped reads the forecast's own hour of NOW too (the seam, src/data/load.ts easedTemp).
    expect(lawfulMinute(DATA_REPO_HOST, 3)).toBe((15 + 4 + 78 + 3 + 8) * 3);
    expect(ceilingOf(DATA_REPO_HOST, 3)).toBe(648);
    expect(ceilingOf('example.com', 3)).toBe(0);
  });
  it('the ceiling holds against a loop inside one turn, and the host is asked again 60 seconds on', async () => {
    let now = 1000;
    const guard = callGuard(() => 90, () => now);
    let reached = 0;
    // A reader that answers in the same turn, and a caller that asks again from inside each answer: the loop of Dec 5.
    const reader = (address: string): unknown => {
      if (!guard.allow(address)) return null;
      reached += 1;
      return reached < 5000 ? reader(address) : null;
    };
    reader('https://api.weather.gov/alerts/active');
    for (let i = 0; i < 5000; i += 1) reader('https://api.weather.gov/points/1,2');
    expect(reached).toBe(90);
    expect(guard.stopped('api.weather.gov')).toBe(true);
    expect(guard.stopped('brandonchurch93.github.io')).toBe(false);
    now += CEILING_WINDOW_MS - 1;
    expect(guard.allow('https://api.weather.gov/points/1,2')).toBe(false);
    now += 1;
    expect(guard.allow('https://api.weather.gov/points/1,2')).toBe(true);
    // Calls spread over time are counted in any 60 seconds, not from a fixed start.
    const spread = callGuard(() => 3, () => now);
    for (const at of [0, 30000, 59000]) {
      now = at;
      expect(spread.allow('https://api.weather.gov/a')).toBe(true);
    }
    now = 61000;
    expect(spread.allow('https://api.weather.gov/a')).toBe(true);
    now = 62000;
    expect(spread.allow('https://api.weather.gov/a')).toBe(false);
  });
  it('past the ceiling the source asks nothing more of the host for 60 seconds, keeps what it shows, says `source-down`, and the page still reads', async () => {
    const called: string[] = [];
    const outside = async (a: string) => {
      called.push(a);
      return answer(a);
    };
    // A full round of one place is 14 calls. The first passes whole; the ceiling is then set under a round.
    let most = 14;
    const source = createSource(config, address, { outside, wait, livePlaces: denver, ceiling: () => most });
    let told = 0;
    source.onChange(() => {
      told += 1;
      void source.values(address, RECORDED_AT);
    });
    await source.load(address, RECORDED_AT);
    expect(called.length).toBe(14);
    expect(source.values(address, RECORDED_AT).state).toBeNull();
    expect(source.values(address, RECORDED_AT).get('now.temp')?.text).toBe('36°');
    // Five minutes on the set is due again. A page gone wrong reads the values 5,000 times in that instant.
    most = 5;
    const later = RECORDED_AT + 5 * 60 * 1000;
    for (let i = 0; i < 5000; i += 1) void source.values(address, later);
    await settle();
    await source.load(address, later);
    for (let i = 0; i < 5000; i += 1) void source.values(address, later + 1000);
    await settle();
    expect(called.length).toBe(14 + 5);
    const stopped = source.values(address, later + 1000);
    expect(stopped.state).toBe('source-down');
    expect(stopped.down).toBe('forecast');
    expect(stopped.get('now.temp')?.text).toBe('36°');
    expect(stopped.get('place.time')?.text).toBe('11:44 PM');
    expect(stopped.get('places.headline')?.text ?? '').not.toBe('');
    // Sixty seconds after the ceiling was met the host is asked again, and the state clears.
    most = 14;
    void source.values(address, later + CEILING_WINDOW_MS);
    await settle();
    await source.load(address, later + CEILING_WINDOW_MS);
    expect(called.length).toBe(14 + 5 + 14);
    expect(source.values(address, later + CEILING_WINDOW_MS).state).toBeNull();
    expect(told).toBeGreaterThan(0);
  });
  it('a first round cut short by the ceiling shows what landed and is asked again when the host may be asked', async () => {
    const called: string[] = [];
    const outside = async (a: string) => {
      called.push(a);
      return answer(a);
    };
    const source = createSource(config, address, { outside, wait, livePlaces: denver, ceiling: () => 6 });
    source.onChange(() => void source.values(address, RECORDED_AT));
    await source.load(address, RECORDED_AT);
    for (let i = 0; i < 1000; i += 1) void source.values(address, RECORDED_AT + i);
    await settle();
    expect(called.length).toBe(6);
    const v = source.values(address, RECORDED_AT + 1000);
    expect(v.state).toBe('source-down');
    expect(v.down).toBe('forecast');
    expect(v.get('place.name')?.text).toBe('Denver');
    void source.values(address, RECORDED_AT + CEILING_WINDOW_MS);
    await settle();
    expect(called.length).toBe(12);
  });
  it('readers whose clocks are apart (the page, a scene) do not empty the page when the host may be asked again (seen in the browser, Dec 5)', async () => {
    const called: string[] = [];
    const outside = async (a: string) => {
      called.push(a);
      return answer(a);
    };
    const store = new Map<string, string>();
    const kept = { get: (k: string) => store.get(k) ?? null, set: (k: string, v: string) => void store.set(k, v) };
    const source = createSource(config, address, { outside, wait, livePlaces: denver, kept, ceiling: () => 12 });
    await source.load(address, RECORDED_AT);
    await settle();
    expect(called.length).toBe(12);
    expect(source.values(address, RECORDED_AT + 1000).get('now.temp')?.text).toBe('36°');
    // The page hands in one instant, a scene one 30 s behind it in the same turn, a third reader one 400 ms behind, across the end of the 60 seconds.
    const seen = new Set<string>();
    for (let ms = CEILING_WINDOW_MS - 1000; ms <= CEILING_WINDOW_MS + 3000; ms += 100) {
      seen.add(source.values(address, RECORDED_AT + ms).get('now.temp')?.text ?? 'none');
      // The scene reads in the same turn, on a clock of its own that is behind.
      void source.scene(address, RECORDED_AT + ms - 30000);
      await settle();
      seen.add(source.values(address, RECORDED_AT + ms - 400).get('now.temp')?.text ?? 'none');
      await settle();
    }
    expect([...seen]).toEqual(['36°']);
    expect(called.length).toBeLessThanOrEqual(24);
    expect(called.length).toBeGreaterThan(12);
  });

  it('the device position: `location-off` when it is refused or does not come in 10 s, `outside-us` by the three answers of 12.6, and the place `here` when it is covered', async () => {
    const outside = async (a: string) => answer(a);
    const pointOf = answer('https://api.weather.gov/points/39.7392,-104.9903') as { properties: Record<string, unknown> };
    const never = (): Promise<void> => new Promise<void>(() => undefined);
    const boulder = { latitude: 40.014986, longitude: -105.270546 };
    const asked: string[] = [];
    const make = (position: () => Promise<{ latitude: number; longitude: number } | null>, reply: { status: number; body: unknown } | null, waitFor: (ms: number) => Promise<void> = (ms) => (ms === 10000 ? never() : Promise.resolve())) =>
      createSource(config, address, { outside, wait: waitFor, livePlaces: denver.map((p) => ({ ...p, isCurrent: true })), position, answer: async (a) => (asked.push(a), reply) });
    const read = async (source: ReturnType<typeof make>) => {
      await source.load(address, RECORDED_AT);
      await settle();
      return source.values(address, RECORDED_AT);
    };

    // Refused, and no answer in 10 s: `location-off`; the place in view keeps every value.
    for (const source of [make(async () => null, null), make(() => Promise.reject(new Error('denied')), null), make(() => new Promise(() => undefined), null, async () => undefined)]) {
      await read(source);
      expect(await source.locate(RECORDED_AT)).toBe('location-off');
      const v = await read(source);
      expect(v.state).toBe('location-off');
      expect(v.get('now.temp')?.text).toBe('36°');
    }
    expect(asked).toEqual([]);

    // The three answers that mean outside the coverage.
    const outsideAnswers = [
      { status: 404, body: { type: 'https://api.weather.gov/problems/InvalidPoint', status: 404 } },
      { status: 200, body: { ...pointOf, properties: { ...pointOf.properties, type: 'marine' } } },
      { status: 200, body: { ...pointOf, properties: { ...pointOf.properties, forecastHourly: null } } },
    ];
    for (const reply of outsideAnswers) {
      const source = make(async () => boulder, reply);
      await read(source);
      expect(await source.locate(RECORDED_AT)).toBe('outside-us');
      const v = await read(source);
      expect(v.state).toBe('outside-us');
      expect(v.get('place.is_current')?.raw).toBe(false);
      expect(v.get('now.temp')?.text).toBe('36°');
      expect(v.ids('place')).toEqual(['denver-co']);
      expect(v.locationOn).toBe(false);
    }
    // The position went to POINT alone, rounded to 4 decimals.
    expect(new Set(asked)).toEqual(new Set(['https://api.weather.gov/points/40.015,-105.2705']));

    // A 500 is neither: `source-down` after the retries, and the state of the values does not change.
    const down = make(async () => boulder, { status: 500, body: null });
    await read(down);
    expect(await down.locate(RECORDED_AT)).toBe('source-down');
    expect((await read(down)).state).toBeNull();

    // Covered: the place `here` is the current place, named by POINT, first of the saved places.
    const here = make(async () => boulder, { status: 200, body: pointOf });
    await read(here);
    expect(await here.locate(RECORDED_AT)).toBe('here');
    await settle();
    const v = here.values(address, RECORDED_AT);
    expect(v.locationOn).toBe(true);
    expect(v.state === null || v.state === 'loading' || v.state === 'stale' || v.state === 'source-down').toBe(true);
    await here.load(address, RECORDED_AT);
    await settle();
    expect(here.values(address, RECORDED_AT).ids('place')[0]).toBe('here');
    // The clock of `here` is the zone POINT named; a listed place answers with no load at all.
    expect(pointOf.properties.timeZone).toBe('America/Denver');
    expect(here.utcOffsetMinutes('here', RECORDED_AT)).toBe(-420);
    expect(here.utcOffsetMinutes('here', Date.parse('2026-06-19T01:42:00Z'))).toBe(-360);
    expect(down.utcOffsetMinutes('here', RECORDED_AT)).toBeNull();
    expect(down.utcOffsetMinutes('denver-co', Date.parse('2026-06-19T01:42:00Z'))).toBe(-360);
    expect(down.utcOffsetMinutes('phoenix-az', Date.parse('2026-06-19T01:42:00Z'))).toBe(-420);
  });

  it('the clock of `here` where the forecast office names a zone the written clocks do not hold: the machine answers first, the written clocks after it, then the zone of the page\'s own words', async () => {
    const pointOf = answer('https://api.weather.gov/points/39.7392,-104.9903') as { properties: Record<string, unknown> };
    const never = (): Promise<void> => new Promise<void>(() => undefined);
    const located = async (zone: string | null, alone = false) => {
      const body = { ...pointOf, properties: { ...pointOf.properties, timeZone: zone } };
      const source = createSource(config, address, { outside: async (a: string) => (a.includes('/points/') ? body : answer(a)), wait: (ms) => (ms === 10000 ? never() : Promise.resolve()), livePlaces: alone ? [] : denver.map((p) => ({ ...p, isCurrent: true })), position: async () => ({ latitude: 42.3314, longitude: -83.0458 }), answer: async () => ({ status: 200, body }) });
      await source.load(address, RECORDED_AT);
      await settle();
      expect(await source.locate(RECORDED_AT)).toBe('here');
      return source;
    };
    const june = Date.parse('2026-06-19T01:42:00Z');
    // READ from POINT, Dec 13, 2026: Detroit's word is America/Detroit, Guam's Pacific/Guam. Red on main: null, so the world kept Denver's hour.
    const detroit = await located('America/Detroit');
    expect(detroit.utcOffsetMinutes('here', RECORDED_AT)).toBe(-300);
    expect(detroit.utcOffsetMinutes('here', june)).toBe(-240);
    expect((await located('America/Indiana/Indianapolis')).utcOffsetMinutes('here', RECORDED_AT)).toBe(-300);
    const guam = await located('Pacific/Guam');
    expect(guam.utcOffsetMinutes('here', RECORDED_AT)).toBe(600);
    expect(guam.utcOffsetMinutes('here', june)).toBe(600);
    // A zone both hold gives one answer; no instant has none.
    expect((await located('America/Denver')).utcOffsetMinutes('here', june)).toBe(-360);
    expect(detroit.utcOffsetMinutes('here', Number.NaN)).toBeNull();
    // The sky's hour is the hour of the page's own words: the offset of `here` is the offset `place.time` was written with.
    const own = at('/?place=here');
    const wordsOf = async (source: Awaited<ReturnType<typeof located>>) => {
      await source.load(own, RECORDED_AT);
      await settle();
      return source.values(own, RECORDED_AT).get('place.time')?.text;
    };
    // The sky's hour is the hour of the page's own words: 06:39Z is 1:39 AM in Detroit and 4:39 PM in Guam.
    expect(await wordsOf(detroit)).toBe('1:39 AM');
    expect(await wordsOf(guam)).toBe('4:39 PM');
    // POINT names no zone: the words are written in a station's zone, and the sky keeps the same one.
    const none = await located(null);
    expect(none.utcOffsetMinutes('here', RECORDED_AT)).toBeNull();
    expect(await wordsOf(none)).toBe('11:39 PM');
    expect(none.utcOffsetMinutes('here', RECORDED_AT)).toBe(-420);
    // A name no machine knows and no written clock holds: the place has no words, and the sky keeps the device's own clock, not the first place's.
    // The case stands on a device with no listed place saved, so the words read are those of `here` and of no other place. Until Dec 13, 2026 it
    // stood beside a saved Denver whose own forecast office named the same unreadable zone in this fixture: `here` has no values then, the page
    // falls to the first place, and the line read Denver's missing clock. A listed place keeps the list's zone now (D1397), so Denver has one.
    const unknown = await located('Nowhere/Nothing', true);
    expect(unknown.values(own, RECORDED_AT).ids('place')).toEqual([]);
    expect(await wordsOf(unknown)).toBeUndefined();
    expect(unknown.values(own, RECORDED_AT).ids('place')).toEqual([]);
    expect(unknown.utcOffsetMinutes('here', RECORDED_AT)).toBe(-new Date(RECORDED_AT).getTimezoneOffset());
    // Saved beside that `here`, a listed place reads the list's own zone whatever its forecast office names (D1397): Denver's clock is written,
    // and the sky of `here` still keeps the device's own clock, not Denver's.
    const beside = await located('Nowhere/Nothing');
    const listed = at('/?place=denver-co');
    await beside.load(listed, RECORDED_AT);
    await settle();
    expect(beside.values(listed, RECORDED_AT).get('place.time')?.text).toBe('11:39 PM');
    expect(beside.utcOffsetMinutes('denver-co', RECORDED_AT)).toBe(-420);
    expect(beside.utcOffsetMinutes('here', RECORDED_AT)).toBe(-new Date(RECORDED_AT).getTimezoneOffset());
    // Every listed place keeps the written clock, whatever the machine holds: the same answer as the place list's own, at a winter and a summer instant.
    const list = JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as { columns: { name: string[]; state: string[] } };
    expect(list.columns.name.length).toBeGreaterThan(30000);
    const differ: string[] = [];
    for (let i = 0; i < list.columns.name.length; i += 1) {
      const id = placeId(list.columns.name[i]!, list.columns.state[i]!);
      for (const instant of [RECORDED_AT, june]) if (detroit.utcOffsetMinutes(id, instant) !== listOffsetMinutes(id, instant)) differ.push(id);
    }
    expect(differ).toEqual([]);
  });

  it('a lawful minute with every forecast call failing and tried again stays under the ceiling', async () => {
    const called: string[] = [];
    const fails = (a: string) => a.includes('/gridpoints/') && !a.endsWith('/stations');
    const outside = async (a: string) => {
      called.push(a);
      return fails(a) ? null : answer(a);
    };
    const source = createSource(config, address, { outside, wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    void source.values(address, RECORDED_AT + 59 * 1000);
    await settle();
    expect(called.length).toBeLessThanOrEqual(lawfulMinute(NWS_HOST, 1));
    expect(called.filter(fails).length).toBe(9);
    expect(source.log().join(' ')).not.toContain('ceiling');
    expect(source.values(address, RECORDED_AT + 59 * 1000).down).toBe('forecast');
  });
  it('a Live round that is refused is not asked again on every read', async () => {
    const called: string[] = [];
    const outside = async (a: string) => {
      called.push(a);
      const reply = answer(a);
      return a.includes('/alerts/') && reply !== null ? { ...(reply as object), authored: true } : reply;
    };
    const source = createSource(config, address, { outside, wait, livePlaces: denver });
    await source.load(address, RECORDED_AT);
    const round = called.length;
    for (let i = 0; i < 200; i += 1) {
      void source.values(address, RECORDED_AT + i);
      await settle();
    }
    expect(called.length).toBe(round);
  });
  it('reads STORMS and the aurora grid from the data repo only when it is given a reader for its pictures, and the `pres` steps only on Pressure', async () => {
    const called: string[] = [];
    const outside = async (a: string) => {
      called.push(a);
      return answer(a);
    };
    const plain = createSource(config, address, { outside, wait, livePlaces: denver });
    await plain.load(address, RECORDED_AT);
    expect(called.some((a) => a.startsWith(DATA_REPO))).toBe(false);
    called.length = 0;
    const withRepo = createSource(config, address, { outside, wait, livePlaces: denver, outsideBytes: async () => null });
    await withRepo.load(address, RECORDED_AT);
    expect([...new Set(called.filter((a) => a.startsWith(DATA_REPO)))].sort()).toEqual([`${DATA_REPO}sky/aurora.json`, `${DATA_REPO}storms/index.json`]);
    expect(withRepo.values(address, RECORDED_AT).get('now.temp')?.text).toBe('36°');
    called.length = 0;
    withRepo.values(at('/pressure'), RECORDED_AT);
    await settle();
    // The list is not in this fake's replies, so it is asked with the two more tries of 2.4 (was: one call).
    expect(called).toEqual([`${DATA_REPO}index.json`, `${DATA_REPO}index.json`, `${DATA_REPO}index.json`]);
    expect(ALLOWED_HOSTS.live).toEqual(['api.weather.gov', 'brandonchurch93.github.io']);
    expect(ALLOWED_HOSTS.showcase).toEqual([]);
    expect(ALLOWED_HOSTS.recorded).toEqual([]);
  });
  it('the data repo index is checked again with its host; no other call turns the cache off', async () => {
    const seen: [string, unknown][] = [];
    const fetchOf = async (a: string, init?: { cache: 'no-cache' }) => {
      seen.push([a, init]);
      return { ok: true, json: async () => ({}), arrayBuffer: async () => new ArrayBuffer(0) };
    };
    const read = outsideReader(fetchOf);
    await read(`${DATA_REPO}index.json`);
    await read(`${DATA_REPO}sky/aurora.json`);
    await read('https://api.weather.gov/points/39.7392,-104.9903');
    expect(seen.map(([, init]) => init)).toEqual([{ cache: 'no-cache' }, undefined, undefined]);
  });
});

describe('saved places (DATA 9.4)', () => {
  const RECORDED_AT = Date.parse('2026-12-05T06:39:00Z');
  const manifest = JSON.parse(readFileSync(join(RECORDED, 'manifest.json'), 'utf8')) as { files: { path: string; address: string }[]; places: { id: string; name: string; state: string; latitude: number; longitude: number }[] };
  const byAddress = new Map(manifest.files.map((f) => [f.address, f.path]));
  const outside = async (address: string): Promise<unknown | null> => {
    const file = byAddress.get(address);
    return file ? JSON.parse(readFileSync(join(RECORDED, file), 'utf8')) : null;
  };
  const wait = async (): Promise<void> => undefined;
  const place = (id: string) => manifest.places.find((p) => p.id === id)!;
  /** A device's store that counts what is asked of it. */
  const device = () => {
    const text = new Map<string, string>();
    const asked = { gets: 0, sets: 0 };
    return { text, asked, kept: { get: (key: string) => ((asked.gets += 1), text.get(key) ?? null), set: (key: string, value: string) => ((asked.sets += 1), void text.set(key, value)) } };
  };
  /** A reload: a new source over the same store, with nothing else carried over. */
  const reload = async (kept: ReturnType<typeof device>['kept']) => {
    const address = at('/places');
    const source = createSource(config, address, { outside, wait, kept });
    await source.load(address, RECORDED_AT);
    return source.values(address, RECORDED_AT);
  };

  it('saving, reordering and removing a place survives a reload', async () => {
    const { kept, text } = device();
    // Saving: three places, one at a time, each written as it is saved.
    let list = readSavedPlaces(kept);
    for (const id of ['denver-co', 'seattle-wa', 'atlanta-ga']) {
      list = withSavedPlace(list, place(id));
      writeSavedPlaces(kept, list);
    }
    expect((await reload(kept)).ids('place')).toEqual(['denver-co', 'seattle-wa', 'atlanta-ga']);
    expect((await reload(kept)).of!('seattle-wa')?.get('place.name')?.text).toBe('Seattle');
    // Reordering: Atlanta to the front.
    writeSavedPlaces(kept, withSavedPlaceAt(readSavedPlaces(kept), 'atlanta-ga', 0));
    expect((await reload(kept)).ids('place')).toEqual(['atlanta-ga', 'denver-co', 'seattle-wa']);
    // Removing: Denver.
    writeSavedPlaces(kept, withoutSavedPlace(readSavedPlaces(kept), 'denver-co'));
    const after = await reload(kept);
    expect(after.ids('place')).toEqual(['atlanta-ga', 'seattle-wa']);
    expect(after.count('place')).toBe(2);
    // One key, with a version number; each place with its id, name, state and position, in its order.
    const stored = JSON.parse(text.get(KEPT_PLACES)!) as { version: number; places: Record<string, unknown>[] };
    expect(stored.version).toBe(1);
    expect(stored.places).toEqual([place('atlanta-ga'), place('seattle-wa')].map(({ id, name, state, latitude, longitude }) => ({ id, name, state, latitude, longitude })));
  });
  it('a page already open takes the change when it is told (savedChanged), with no reload', async () => {
    const { kept } = device();
    writeSavedPlaces(kept, [place('denver-co')]);
    const address = at('/places');
    const source = createSource(config, address, { outside, wait, kept });
    await source.load(address, RECORDED_AT);
    expect(source.values(address, RECORDED_AT).ids('place')).toEqual(['denver-co']);
    writeSavedPlaces(kept, withSavedPlace(readSavedPlaces(kept), place('seattle-wa')));
    let told = 0;
    source.onChange(() => (told += 1));
    source.savedChanged();
    expect(told).toBeGreaterThan(0);
    await source.load(address, RECORDED_AT);
    const v = source.values(address, RECORDED_AT);
    expect(v.ids('place')).toEqual(['denver-co', 'seattle-wa']);
    expect(v.of!('seattle-wa')?.get('now.temp')?.text).toMatch(/^-?\d+°$/);
  });
  it('at most 12 places; a place saved twice is saved once; moving or removing a place that is not saved changes nothing', () => {
    const many = Array.from({ length: 14 }, (_, i) => ({ ...place('denver-co'), id: `place-${i}` }));
    const list = many.reduce((saved, p) => withSavedPlace(saved, p), [] as ReturnType<typeof readSavedPlaces>);
    expect(list).toHaveLength(SAVED_PLACES_MOST);
    expect(list.map((p) => p.id)).toEqual(many.slice(0, 12).map((p) => p.id));
    expect(withSavedPlace(list.slice(0, 2), many[1]!)).toEqual(list.slice(0, 2));
    expect(withSavedPlaceAt(list.slice(0, 3), 'place-0', 99).map((p) => p.id)).toEqual(['place-1', 'place-2', 'place-0']);
    expect(withSavedPlaceAt(list.slice(0, 3), 'nowhere', 0)).toEqual(list.slice(0, 3));
    expect(withoutSavedPlace(list.slice(0, 3), 'nowhere')).toEqual(list.slice(0, 3));
  });
  it('a list written before the version number was kept is still read; a later version, or a broken text, reads as no places', () => {
    const { kept, text } = device();
    text.set(KEPT_PLACES, JSON.stringify([place('denver-co')]));
    expect(readSavedPlaces(kept).map((p) => p.id)).toEqual(['denver-co']);
    text.set(KEPT_PLACES, JSON.stringify({ version: 2, places: [place('denver-co')] }));
    expect(readSavedPlaces(kept)).toEqual([]);
    text.set(KEPT_PLACES, '{not json');
    expect(readSavedPlaces(kept)).toEqual([]);
  });
  it('storage refused (private browsing): the write is let go and nothing throws', () => {
    const refusing = { get: () => null, set: () => { throw new Error('QuotaExceededError'); } };
    expect(() => writeSavedPlaces(refusing, [place('denver-co')])).not.toThrow();
    expect(readSavedPlaces(refusing)).toEqual([]);
  });
  it('a visit in Showcase mode leaves the stored list byte for byte as it was, and never reads it', async () => {
    const { kept, text, asked } = device();
    writeSavedPlaces(kept, [place('seattle-wa'), place('atlanta-ga')]);
    const before = new Map(text);
    asked.gets = 0;
    asked.sets = 0;
    for (const path of ['/?mode=capture', '/places?mode=capture', '/search?mode=capture', '/places?kind=snow', '/map?mode=capture&layer=wind', `/?recorded=20261205T0639Z`]) {
      const address = at(path);
      const source = createSource(config, address, { kept, outside, wait, sameOrigin: repo });
      await source.load(address);
      const v = source.values(address, INSTANT);
      v.ids('place');
      source.savedChanged();
      await source.locate(INSTANT);
      await source.load(address);
      source.values(address, INSTANT + 60000).get('now.temp');
    }
    // The showcase list is the fixture's, not the device's.
    const address = at('/places?mode=capture');
    const source = createSource(config, address, { kept });
    await source.load(address);
    expect(source.values(address, INSTANT).ids('place')).toEqual(['denver-co', 'nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny']);
    expect([...text.entries()]).toEqual([...before.entries()]);
    expect(text.get(KEPT_PLACES)).toBe(before.get(KEPT_PLACES));
    expect(asked).toEqual({ gets: 0, sets: 0 });
  });

  const turn = async () => {
    for (let i = 0; i < 60; i += 1) await Promise.resolve();
    await new Promise<void>((done) => setImmediate(done));
    for (let i = 0; i < 60; i += 1) await Promise.resolve();
  };
  const stored = (text: Map<string, string>) => JSON.parse(text.get(KEPT_PLACES)!) as { version: number; places: { id: string }[]; here?: Record<string, unknown> };

  it('the three acts through the source (savedPlaces): Live writes the device, the page is told, and a reload agrees', async () => {
    const { kept, text } = device();
    const address = at('/places');
    const calls: string[] = [];
    // The place list's own positions differ from the recorded day's in the third decimal: POINT for them is answered by the recorded reply.
    const listed: Record<string, string> = { '47.6193,-122.3515': '47.6062,-122.3321', '33.7629,-84.4227': '33.749,-84.388' };
    const counted = async (a: string) => (calls.push(a), outside(a.replace(/[-\d.]+,[-\d.]+$/, (at) => listed[at] ?? at)));
    const source = createSource(config, address, { outside: counted, wait, kept, firstPlace: place('denver-co'), sameOrigin: repo });
    let told = 0;
    source.onChange(() => (told += 1));
    await source.load(address, RECORDED_AT);
    // A first open: Denver is in view and is not a saved place.
    let v = source.values(address, RECORDED_AT);
    expect(v.ids('place')).toEqual([]);
    expect(v.count('place')).toBe(0);
    expect(v.get('place.name')?.text).toBe('Denver');
    expect(v.get('now.temp')?.text).toBe('36°');
    expect(text.has(KEPT_PLACES)).toBe(false);
    // Save ("Add").
    told = 0;
    const before = calls.length;
    expect(source.savedPlaces({ act: 'save', place: 'denver-co' })).toBe(true);
    expect(told).toBe(1);
    expect(calls.length).toBe(before);
    v = source.values(address, RECORDED_AT);
    expect(v.ids('place')).toEqual(['denver-co']);
    expect(v.get('now.temp')?.text).toBe('36°');
    expect(stored(text).places.map((p) => p.id)).toEqual(['denver-co']);
    // A place already saved changes nothing, and the page is not told.
    told = 0;
    expect(source.savedPlaces({ act: 'save', place: 'denver-co' })).toBe(false);
    expect(source.savedPlaces({ act: 'save', place: 'no-such-place-zz' })).toBe(false);
    expect(source.savedPlaces({ act: 'remove', place: 'seattle-wa' })).toBe(false);
    expect(source.savedPlaces({ act: 'move', place: 'seattle-wa', index: 0 })).toBe(false);
    expect(source.savedPlaces({ act: 'move', place: 'denver-co', index: 0 })).toBe(false);
    expect(told).toBe(0);
    // A place from the place list: named at once, its weather when its own calls land. The others are not asked again.
    source.values(at('/search?q=seattle'), RECORDED_AT);
    await turn();
    const seattleCalls = calls.length;
    expect(source.savedPlaces({ act: 'save', place: 'seattle-wa' })).toBe(true);
    expect(source.savedPlaces({ act: 'save', place: 'atlanta-ga' })).toBe(true);
    v = source.values(address, RECORDED_AT);
    expect(v.ids('place')).toEqual(['denver-co', 'seattle-wa', 'atlanta-ga']);
    expect(v.of('seattle-wa')?.get('place.name')?.text).toBe('Seattle');
    await turn();
    await turn();
    v = source.values(address, RECORDED_AT);
    expect(v.of('seattle-wa')?.get('now.temp')?.text).toMatch(/^-?\d+°$/);
    expect(v.of('atlanta-ga')?.get('now.temp')?.text).toMatch(/^-?\d+°$/);
    expect(calls.slice(seattleCalls).some((a) => a.includes('39.7392'))).toBe(false);
    // Move: Atlanta to the front; past the end is the end.
    expect(source.savedPlaces({ act: 'move', place: 'atlanta-ga', index: 0 })).toBe(true);
    expect(source.values(address, RECORDED_AT).ids('place')).toEqual(['atlanta-ga', 'denver-co', 'seattle-wa']);
    expect(source.savedPlaces({ act: 'move', place: 'atlanta-ga', index: 99 })).toBe(true);
    expect(source.values(address, RECORDED_AT).ids('place')).toEqual(['denver-co', 'seattle-wa', 'atlanta-ga']);
    // Remove.
    expect(source.savedPlaces({ act: 'remove', place: 'seattle-wa' })).toBe(true);
    v = source.values(address, RECORDED_AT);
    expect(v.ids('place')).toEqual(['denver-co', 'atlanta-ga']);
    expect(v.of('seattle-wa')).toBeUndefined();
    expect(stored(text).places.map((p) => p.id)).toEqual(['denver-co', 'atlanta-ga']);
    expect((await reload(kept)).ids('place')).toEqual(['denver-co', 'atlanta-ga']);
    // The place in view taken out of the list stays in view, as a place that is not saved.
    expect(source.savedPlaces({ act: 'remove', place: 'denver-co' })).toBe(true);
    v = source.values(address, RECORDED_AT);
    expect(v.ids('place')).toEqual(['atlanta-ga']);
    expect(v.get('place.name')?.text).toBe('Denver');
    expect(v.get('now.temp')?.text).toBe('36°');
  });

  it('`here` is not a saved place: it is kept in the same one key outside the list, and a visitor with 12 saved places still has their own location', async () => {
    const { kept, text } = device();
    const twelve = Array.from({ length: 12 }, (_, i) => ({ ...place(i === 0 ? 'denver-co' : 'seattle-wa'), id: i === 0 ? 'denver-co' : `place-${i}` }));
    writeSavedPlaces(kept, twelve);
    const address = at('/places');
    const pointOf = (await outside('https://api.weather.gov/points/39.7392,-104.9903')) as { properties: Record<string, unknown> };
    let given = true;
    const options = { outside, wait: async (ms?: number) => (ms === 10000 ? new Promise<void>(() => undefined) : undefined), kept, position: async () => ({ latitude: 40.014986, longitude: -105.270546 }), answer: async () => ({ status: 200, body: pointOf as unknown }), locationOn: () => given };
    const source = createSource(config, address, options);
    await source.load(address, RECORDED_AT);
    expect(source.values(address, RECORDED_AT).count('place')).toBe(12);
    expect(await source.locate(RECORDED_AT)).toBe('here');
    await source.load(address, RECORDED_AT);
    await turn();
    let v = source.values(address, RECORDED_AT);
    // Thirteen cells: the visitor's own location first, then the 12 saved places.
    expect(v.ids('place')).toEqual(['here', ...twelve.map((p) => p.id)]);
    expect(v.count('place')).toBe(13);
    expect(v.locationOn).toBe(true);
    // One key (D31): the list holds the 12, `here` is a field of its own beside it.
    expect([...text.keys()].filter((k) => k === KEPT_PLACES)).toHaveLength(1);
    expect(stored(text).places.map((p) => p.id)).toEqual(twelve.map((p) => p.id));
    expect(stored(text).here).toMatchObject({ id: 'here', latitude: 40.015, longitude: -105.2705, zone: 'America/Denver' });
    expect(readSavedPlaces(kept).map((p) => p.id)).toEqual(twelve.map((p) => p.id));
    // A thirteenth saved place is refused with or without `here`; `here` cannot be saved, moved or removed.
    for (const act of [{ act: 'save', place: 'atlanta-ga' }, { act: 'save', place: 'here' }, { act: 'remove', place: 'here' }, { act: 'move', place: 'here', index: 3 }] as const) expect(source.savedPlaces(act)).toBe(false);
    // A move counts in the order shown: index 0 is `here`'s, so the place lands right after it.
    expect(source.savedPlaces({ act: 'move', place: 'place-5', index: 0 })).toBe(true);
    expect(source.values(address, RECORDED_AT).ids('place').slice(0, 3)).toEqual(['here', 'place-5', 'denver-co']);
    expect(source.savedPlaces({ act: 'move', place: 'place-5', index: 6 })).toBe(true);
    expect(source.values(address, RECORDED_AT).ids('place')).toEqual(['here', ...twelve.map((p) => p.id)]);
    // An act keeps `here` in the store; a removal makes room for one more.
    expect(source.savedPlaces({ act: 'remove', place: 'place-11' })).toBe(true);
    expect(stored(text).here).toMatchObject({ id: 'here' });
    expect(stored(text).places).toHaveLength(11);
    expect(source.savedPlaces({ act: 'save', place: 'denver-co' })).toBe(false);
    // A reload: the 11 and `here`, with its clock, before the device is asked again.
    const again = createSource(config, address, options);
    await again.load(address, RECORDED_AT);
    expect(again.values(address, RECORDED_AT).ids('place')).toEqual(['here', ...twelve.slice(0, 11).map((p) => p.id)]);
    expect(again.utcOffsetMinutes('here', RECORDED_AT)).toBe(-420);
    // Location turned off in the browser: read at the next values(), and the own location is not shown.
    given = false;
    v = again.values(address, RECORDED_AT);
    expect(v.ids('place')).toEqual(twelve.slice(0, 11).map((p) => p.id));
    expect(v.locationOn).toBe(false);
    given = true;
    expect(again.values(address, RECORDED_AT).locationOn).toBe(true);
  });

  it('Showcase mode and a recorded day: the acts change the list of the visit alone; the device is never read or written', async () => {
    const { kept, text, asked } = device();
    writeSavedPlaces(kept, [place('seattle-wa')]);
    const before = text.get(KEPT_PLACES);
    asked.gets = 0;
    asked.sets = 0;
    const address = at('/places?mode=capture');
    const source = createSource(config, address, { kept, sameOrigin: repo });
    let told = 0;
    source.onChange(() => (told += 1));
    await source.load(address);
    told = 0;
    const ids = () => source.values(address, INSTANT).ids('place');
    expect(ids()).toEqual(['denver-co', 'nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny']);
    // The current place stays first and cannot be moved or removed; a place the set does not hold cannot be saved.
    for (const act of [{ act: 'remove', place: 'denver-co' }, { act: 'move', place: 'denver-co', index: 2 }, { act: 'save', place: 'nampa-id' }, { act: 'save', place: 'boise-id' }, { act: 'move', place: 'nampa-id', index: 1 }] as const) expect(source.savedPlaces(act)).toBe(false);
    expect(told).toBe(0);
    expect(source.savedPlaces({ act: 'move', place: 'new-york-ny', index: 0 })).toBe(true);
    expect(ids()).toEqual(['denver-co', 'new-york-ny', 'nampa-id', 'seattle-wa', 'atlanta-ga']);
    expect(source.savedPlaces({ act: 'remove', place: 'seattle-wa' })).toBe(true);
    expect(ids()).toEqual(['denver-co', 'new-york-ny', 'nampa-id', 'atlanta-ga']);
    // A place the set holds for Search (SeaTac) is saved from its row, and is named and has its weather at once.
    expect(source.savedPlaces({ act: 'save', place: 'seatac-wa' })).toBe(true);
    expect(ids()).toEqual(['denver-co', 'new-york-ny', 'nampa-id', 'atlanta-ga', 'seatac-wa']);
    expect(told).toBe(3);
    const v = source.values(address, INSTANT);
    expect(v.count('place')).toBe(5);
    expect(v.of('seatac-wa')?.get('place.name')?.text).toBe('SeaTac');
    expect(v.of('seatac-wa')?.get('now.temp')?.text).toMatch(/^\d+°$/);
    expect(v.get('place.name')?.text).toBe('Denver');
    // Every other value of the set is as it was.
    const fresh = createSource(config, address, { sameOrigin: repo });
    await fresh.load(address);
    const untouched = fresh.values(address, INSTANT);
    for (const name of ['now.temp', 'now.condition', 'now.wind', 'hour[3].temp', 'day[2].high', 'sun.sunset']) expect(v.get(name)?.text, name).toBe(untouched.get(name)?.text);
    // A recorded day: the same, on its own list.
    const day = at('/places?recorded=20261205T0639Z');
    const recorded = createSource(config, day, { kept, outside, wait, sameOrigin: repo });
    await recorded.load(day);
    expect(recorded.values(day, RECORDED_AT).ids('place')).toEqual(['denver-co', 'nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny']);
    expect(recorded.savedPlaces({ act: 'move', place: 'atlanta-ga', index: 1 })).toBe(true);
    expect(recorded.savedPlaces({ act: 'remove', place: 'nampa-id' })).toBe(true);
    expect(recorded.values(day, RECORDED_AT).ids('place')).toEqual(['denver-co', 'atlanta-ga', 'seattle-wa', 'new-york-ny']);
    // The device's store: not one read, not one write, and the same text.
    expect(asked).toEqual({ gets: 0, sets: 0 });
    expect(text.get(KEPT_PLACES)).toBe(before);
  });
});

describe('the source: the browser readers', () => {
  it('a wait is counted on the given clock, one frame at a time, with no timer', async () => {
    let now = 0;
    const frames: (() => void)[] = [];
    const waiting = waitOn({ seconds: () => now }, (step) => frames.push(step));
    let done = false;
    void waiting(5000).then(() => (done = true));
    now = 4.9;
    frames.shift()!();
    await Promise.resolve();
    expect(done).toBe(false);
    now = 5;
    frames.shift()!();
    await Promise.resolve();
    expect(done).toBe(true);
  });
  it('a path the host answers with the app page is absent', async () => {
    const read = sameOriginReader(async () => ({ ok: true, json: async () => JSON.parse('<!doctype html>'), arrayBuffer: async () => new ArrayBuffer(0) }), 'http://127.0.0.1:1/');
    expect(await read('data/recorded/x/manifest.json')).toBeNull();
  });
  it('in capture no outside reader is made', () => {
    const made = browserOptions({ fetch: async () => ({ ok: false, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) }), root: 'http://127.0.0.1:1/', clock: null, nextFrame: null });
    expect(made.outside).toBeNull();
  });
});

describe('the source: the air of a scene (air.*, for scenes only)', () => {
  const air = async (kind: string) => {
    const address = at(`/?mode=capture&kind=${kind}`);
    const source = createSource(config, address);
    await source.load(address);
    const v = source.scene(address, INSTANT);
    return (name: string) => v?.get(name)?.raw;
  };
  it('fog: 400 m of visibility in miles, a full cover, no rain rate, no snow word', async () => {
    const raw = await air('fog');
    expect((raw('air.visibility') as number) * 1609.344).toBeCloseTo(400, 3);
    expect(raw('air.cover')).toBe(100);
    expect(raw('air.rain')).toBeUndefined();
    expect(raw('air.snow')).toBeUndefined();
  });
  it('snow and blizzard carry the strength word; rain does not', async () => {
    expect((await air('snow'))('air.snow')).toBe('moderate');
    expect((await air('blizzard'))('air.snow')).toBe('moderate');
    expect((await air('rain'))('air.snow')).toBeUndefined();
  });
  it('sunny: a cover of 5 percent', async () => {
    expect((await air('sunny'))('air.cover')).toBe(5);
  });
  it('a kind set whose rain amount spans days gives no rain rate: the scene keeps the figure of the kind', async () => {
    expect((await air('heavy_rain'))('air.rain')).toBeUndefined();
  });
});

describe('the source: Search, Places and the words of the Map (item 5)', () => {
  const list = async () => JSON.parse(readFileSync(join(ROOT, 'data/places/places.json'), 'utf8')) as unknown;
  const rowsFor = async (typed: string) => {
    const address = at(`/search?mode=capture&q=${encodeURIComponent(typed)}`);
    const source = createSource(config, address, { places: list });
    await source.load(address);
    source.values(address, INSTANT).count('result');
    await new Promise<void>((resolve) => queueMicrotask(resolve));
    await list();
    await Promise.resolve();
    const v = source.values(address, INSTANT);
    return { v, rows: Array.from({ length: v.count('result') }, (_, i) => `${v.get(`result[${i}].name`)?.text} ${String(v.get(`result[${i}].state`)?.raw)}`) };
  };

  it('ranks the rows of Search as 9.2 says: prefix first, larger first, six at most', async () => {
    const sea = await rowsFor('Sea');
    expect(sea.rows).toEqual(['Seattle WA', 'SeaTac WA', 'Seaside CA', 'Seal Beach CA', 'Searcy AR', 'Seagoville TX']);
    expect(sea.v.ids('result')).toEqual(['seattle-wa', 'seatac-wa', 'seaside-ca', 'seal-beach-ca', 'searcy-ar', 'seagoville-tx']);
    expect(sea.v.recent).toBe(false);
    // The state is written in full and carries its code; the weather of a row comes from the set and from no call.
    expect(sea.v.get('result[0].state')?.text).toBe('Washington');
    expect(sea.v.get('result[0].temp')?.text).toMatch(/^-?\d+°$/);
    expect(sea.v.get('result[0].icon')?.raw).toMatch(/^I\d\d$/);
    expect((await rowsFor('Sea, OR')).rows[0]).toBe('Seaside OR');
    expect((await rowsFor('sea, oregon')).rows[0]).toBe('Seaside OR');
    expect((await rowsFor('Wash')).rows[0]).toBe('Washington DC');
    expect((await rowsFor('Nash')).rows[0]).toBe('Nashville TN');
    expect((await rowsFor('Baton')).rows).toEqual(['Baton Rouge LA']);
    // A later word that starts with the text comes after every name that starts with it.
    const rouge = (await rowsFor('Rouge')).rows;
    expect(rouge[0]).toBe('Rougemont NC');
    expect(rouge[1]).toBe('Baton Rouge LA');
    // One letter asks nothing of the list.
    expect((await rowsFor('S')).rows).toEqual([]);
  });

  it('an empty field shows the last six places opened, and says so (R31)', async () => {
    const address = at('/search?mode=capture');
    const opened = ['atlanta-ga', 'boise-id', 'seattle-wa', 'denver-co', 'nampa-id', 'new-york-ny', 'searcy-ar'];
    const source = createSource(config, address, { places: list, opened: () => opened });
    await source.load(address);
    source.values(address, INSTANT).count('result');
    await list();
    await Promise.resolve();
    await Promise.resolve();
    const v = source.values(address, INSTANT);
    expect(v.recent).toBe(true);
    expect(v.ids('result')).toEqual(opened.slice(0, 6));
    expect(v.get('result[0].name')?.text).toBe('Atlanta');
    // Boise is not in the set: its name comes from the place list, and it has no weather.
    expect(v.get('result[1].name')?.text).toBe('Boise');
    expect(v.get('result[1].temp')).toBeUndefined();
    // With no list of opened places handed in there are no recent rows.
    const bare = createSource(config, address);
    await bare.load(address);
    expect(bare.values(address, INSTANT).recent).toBe(false);
    expect(bare.values(address, INSTANT).count('result')).toBe(0);
  });

  it('gives the values of another place of the set, the saved places with the current place first, and the short condition', async () => {
    const address = at('/places?mode=capture&place=seattle-wa');
    const source = createSource(config, address);
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect(v.ids('place')).toEqual(['denver-co', 'nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny']);
    const atlanta = v.of('atlanta-ga');
    expect(atlanta?.get('place.name')?.text).toBe('Atlanta');
    expect(atlanta?.get('place.is_current')?.raw).toBe(false);
    expect(v.of('denver-co')?.get('place.is_current')?.raw).toBe(true);
    expect(atlanta?.get('now.temp')?.text).toMatch(/^\d+°$/);
    expect(atlanta?.get('now.condition')?.text).toBe('Thunderstorms');
    expect(atlanta?.get('now.condition_short')?.text).toBe('Storms');
    expect(atlanta?.get('day[0].high')?.text).toMatch(/^\d+°$/);
    expect(v.of('atlanta-ga')).toBe(atlanta);
    expect(v.of('boise-id')).toBeUndefined();
    expect(v.get('city[atlanta-ga].cloud')?.text).toMatch(/^\d+%$/);
  });

  it('writes the headline and the line of the Map on the rain layer while a warning is active, and on no other layer', async () => {
    const address = at('/map?mode=capture&layer=rain');
    const source = createSource(config, address, { places: list });
    await source.load(address);
    const v = source.values(address, INSTANT);
    expect(v.get('map.headline')?.text).toBe('Storms over Atlanta.');
    expect(v.get('map.line')?.text).toBe('Thunderstorms until 11 PM EDT.');
    const wind = at('/map?mode=capture&layer=wind');
    expect(source.values(wind, INSTANT).get('map.headline')).toBeUndefined();
    const quiet = at('/map?mode=capture&kind=sunny&layer=rain');
    const calm = createSource(config, quiet);
    await calm.load(quiet);
    // Restated Dec 11, 2026: a kind's Map is no longer bare. With no warning and no rain its rain layer says what its place reads.
    expect(calm.values(quiet, INSTANT).get('map.headline')?.text).toBe('Sunny in Denver.');
    expect(calm.values(quiet, INSTANT).get('map.line')).toBeUndefined();
  });
});
