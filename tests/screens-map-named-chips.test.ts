// The Map's chips and the cities its words name (the lead's order of 5:09 PM MT, Dec 11, 2026). The headline or the
// line says "South at 21 mph in Omaha": a visitor looks for Omaha on the land. Before, the order of R24 alone placed
// the chips: on iPhone Denver (the place in view) stood first, Omaha's label could not clear it and Omaha was left
// out. Now a named city with a point in the frame and no chip is taken first and the placing worked again; what
// stands is kept only where it costs no chip of the place in view or of a storm.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import { citiesNamed, placeChips, type ChipPoint, type ChipWords } from '../src/ui/screens/group3/chips';
import map from '../src/ui/screens/map';
import { mapCityPoints } from '../src/scenes/map/chips';
import { SHOWCASE, fromDisk } from './dataSet';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
const SIZES = ['desktop', 'ipad', 'iphone'] as const;
const LAYERS = ['rain', 'temperature', 'wind', 'cloud'] as const;
const never = () => undefined;
const ROOT = join(__dirname, '..');
const json = (file: string) => fromDisk(join(ROOT, file));
const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);

function props(values: Values, size: readonly [number, number], layer: string, step: number, recorded: string | null): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { route: 'map', place: 'denver-co', layer, view: null, step, recorded },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}

/** Of one screen: the cities its words name, those of them with a point in the frame, and the chips that stand. */
function read(values: Values, size: (typeof SIZES)[number], layer: string, step: number, recorded: string | null) {
  const config = loadConfig();
  const given = props(values, FRAMES[size], layer, step, recorded);
  const chips = map.parts(given).filter((part) => part.name.startsWith('chip:')).map((part) => part.name.slice(5));
  const named = citiesNamed(values, [values.get('map.headline')?.text, values.get('map.line')?.text]);
  const points = mapCityPoints({ config, format: { layout: given.frame.layout, width: given.frame.W, height: given.frame.H }, address: given.address, values } as never) as readonly ChipPoint[];
  const seen = named.filter((id) => points.some((point) => point.id === id && point.inFrame));
  return { chips, named, seen, without: seen.filter((id) => !chips.includes(id)) };
}

async function valuesOf(query: string, layer: string): Promise<Values> {
  const config = loadConfig();
  const address = parseAddress(`/map?mode=capture&place=denver-co${query}&layer=${layer}`, config);
  const source = createSource(config, address, { places: () => json('data/places/places.json'), shipped: json, sameOrigin: json, sameOriginBytes: bytes, shippedBytes: bytes } as never);
  await source.load(address);
  return source.values(address, Date.parse(config.showcase.moment)) as unknown as Values;
}

describe('the cities a line of words names', () => {
  const values = (names: Record<string, string>): Values => ({ ids: () => Object.keys(names), get: (id: string) => { const m = /^city\[(.+)\]\.name$/.exec(id); return m && names[m[1]!] !== undefined ? { text: names[m[1]!]! } : undefined; } }) as unknown as Values;
  const cities = values({ 'york-pa': 'York', 'new-york-ny': 'New York', 'omaha-ne': 'Omaha', 'kansas-city-mo': 'Kansas City' });
  it('a name stands whole: "New York" is not also "York", and "Omahaha" is not Omaha', () => {
    expect(citiesNamed(cities, ['Rain over New York.', undefined])).toEqual(['new-york-ny']);
    expect(citiesNamed(cities, ['Rain over New York and York.'])).toEqual(['york-pa', 'new-york-ny']);
    expect(citiesNamed(cities, ['Omahaha.', ''])).toEqual([]);
    expect(citiesNamed(cities, ['Wind across the Plains.', 'South at 21 mph in Omaha. Gusts near Kansas City.'])).toEqual(['omaha-ne', 'kansas-city-mo']);
    expect(citiesNamed(cities, [undefined, ''])).toEqual([]);
  });
});

describe('the placing with a named city', () => {
  const words: ChipWords = { name: 'Town', value: '21', unit: 'mph', notes: [], hover: undefined, spoken: 'Town', opensStorm: false } as unknown as ChipWords;
  const within = { x: 0, y: 0, width: 400, height: 400 };
  // B stands right of A near the frame's edge: on the right its label leaves the frame, on the left it meets A's label,
  // which stands on the right of A. Taken first, B stands on its left and A turns to its own left.
  const points: ChipPoint[] = [{ id: 'a', x: 150, y: 200, inFrame: true }, { id: 'b', x: 340, y: 200, inFrame: true }];
  const input = { layout: 'iphone' as const, scale: 1, points, words: () => words, kind: (id: string) => (id === 'a' ? ('selected' as const) : ('plain' as const)), keepOut: [], within };
  it('by the order alone the second town is left out; named, it stands, and the place in view still stands', () => {
    expect(placeChips(input).map((chip) => chip.id)).toEqual(['a']);
    const named = placeChips({ ...input, named: ['b'] });
    expect(named.map((chip) => `${chip.id} ${chip.side}`).sort()).toEqual(['a left', 'b left']);
  });
  it('a named town that would cost the chip of the place in view is not taken: the first placing stands', () => {
    // Both on one spot: only one of them can stand.
    const same: ChipPoint[] = [{ id: 'a', x: 200, y: 200, inFrame: true }, { id: 'b', x: 200, y: 200, inFrame: true }];
    expect(placeChips({ ...input, points: same, named: ['b'] }).map((chip) => chip.id)).toEqual(['a']);
  });
  it('a named town with no point in the frame changes nothing', () => {
    const off: ChipPoint[] = [points[0]!, { id: 'b', x: 583, y: 200, inFrame: false }];
    expect(placeChips({ ...input, points: off, named: ['b'] })).toEqual(placeChips({ ...input, points: off }));
  });
});

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the showcase day: every city the Map\'s words name has its chip where its point is in the frame', () => {
  const given: Record<string, Values> = {};
  beforeAll(async () => { for (const layer of LAYERS) given[layer] = await valuesOf('', layer); });

  it('three sizes, four layers, NOW and step 1: none is without', () => {
    const without: string[] = [];
    let named = 0;
    for (const size of SIZES) for (const layer of LAYERS) for (const step of [0, 1]) {
      const got = read(given[layer]!, size, layer, step, null);
      named += got.seen.length;
      for (const id of got.without) without.push(`${size} ${layer} step ${step}: ${id}`);
    }
    expect(named).toBeGreaterThan(20);
    expect(without).toEqual([]);
  });

  it('iPhone on Wind: "21 mph in Omaha" has Omaha\'s chip, with Denver\'s (before: Denver, Phoenix, Dallas and no Omaha)', () => {
    expect(given.wind!.get('map.line')?.text).toContain('Omaha');
    const got = read(given.wind!, 'iphone', 'wind', 0, null);
    expect(got.chips).toContain('omaha-ne');
    expect(got.chips).toContain('denver-co');
    // Atlanta is named too ("Gusts to 70 mph near Atlanta") and has no point in the phone's frame at Denver: no chip can stand for it.
    expect(got.named).toContain('atlanta-ga');
    expect(got.seen).not.toContain('atlanta-ga');
  });
});

const DAY_TWO = '20261206T0001Z';
describe.skipIf(!existsSync(join(ROOT, 'data', 'recorded', DAY_TWO, 'manifest.json')))('recorded day two: the same, and the one city that stays without', () => {
  const given: Record<string, Values> = {};
  beforeAll(async () => { for (const layer of LAYERS) given[layer] = await valuesOf(`&recorded=${DAY_TWO}`, layer); });

  // D1876 (before it: 'desktop rain: fort-worth-tx', 'ipad rain: fort-worth-tx', 'iphone rain: fort-worth-tx', Fort
  // Worth named 96 miles from the storm with no chip): the headline names the storm's own place, which has its chip.
  // D1883 (before it, by D1876: no city without, the headline 'Storms over Waurika.'): Waurika has 1,842 people, so the
  // headline names the largest place within 30 miles of the storm, Wichita Falls, 25 miles off. On Rain the storm's own
  // chip (Waurika, with the warning's word) stands where Wichita Falls' would, so Wichita Falls is the one without.
  // D1933 and D1951, one town (before them: the headline 'Storms over Wichita Falls.', the storm's chip at 'waurika-ok' on
  // the three sizes, and Wichita Falls without: 'desktop rain: wichita-falls-tx', 'ipad rain: wichita-falls-tx',
  // 'iphone rain: wichita-falls-tx'): the storm's chip is the headline's town, and the town, outside the polygon, reads near.
  it('three sizes, four layers: on Rain the headline names Wichita Falls, the known town by the storm, and the storm\'s chip stands at Wichita Falls with its word; no named city is without', () => {
    const without: string[] = [];
    for (const size of SIZES) for (const layer of LAYERS) for (const id of read(given[layer]!, size, layer, 0, DAY_TWO).without) without.push(`${size} ${layer}: ${id}`);
    expect(without).toEqual([]);
    expect(given.rain!.get('map.headline')?.text).toBe('Storms near Wichita Falls.');
    // A headline never names a town whose chip was left out: the chip stands at wichita-falls-tx on Desktop, iPad and iPhone, with its word.
    const said: string[] = [];
    for (const size of SIZES) {
      const chip = map.parts(props(given.rain!, FRAMES[size], 'rain', 0, DAY_TWO)).find((part) => part.name === 'chip:wichita-falls-tx');
      expect(chip, size).toBeDefined();
      // What is drawn: the chip without its said label (the kit's said form keeps the warning's end, 'Tornado warning near Wichita Falls, until ...').
      said.push(`${size}: ${JSON.stringify(chip, (key, value) => (key === 'spoken' ? undefined : value))}`.replace(/\s+/g, ' '));
      expect((chip as { spoken?: string }).spoken ?? '', size).not.toContain('Waurika');
    }
    for (const line of said) expect(line).toContain('Wichita Falls');
    for (const line of said) expect(line).toContain('Tornado nearby');
    for (const line of said) expect(line).not.toMatch(/until|Waurika/);
  });

  // D1883 (before it, by D1876: "Storm cloud over Waurika." with Waurika's chip; before that Fort Worth's).
  // D1951 (before it: 'Storm cloud over Wichita Falls.').
  it('Cloud on Desktop and iPad: "Storm cloud near Wichita Falls" has Wichita Falls\' chip', () => {
    expect(given.cloud!.get('map.line')?.text).toContain('Storm cloud near Wichita Falls.');
    for (const size of ['desktop', 'ipad'] as const) expect(read(given.cloud!, size, 'cloud', 0, DAY_TWO).chips, size).toContain('wichita-falls-tx');
  });
});
