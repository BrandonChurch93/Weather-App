// The Map's chips from the values of the showcase day, through the stage's points and the screens' placing
// (kit/spec/DATA.md 7.6; kit/spec/SCREENS.md R24 and section 12, rows 1 and 11).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { ANCHOR_CITIES } from '../src/data/mapWords';
import { createSource, type SourceValues } from '../src/data/source';
import { mapCityPoints } from '../src/scenes/map/chips';
import { frameLayout } from '../src/ui/layout/layout';
import { chipRoom } from '../src/ui/screens/group3/chipRoom';
import { chipWords, placeChips, stormCity, type ChipKind, type PlacedChip } from '../src/ui/screens/group3/chips';
import { SHOWCASE, fromDisk } from './dataSet';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834] } as const;
type Layer = 'rain' | 'temperature' | 'wind' | 'cloud';

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the Map\'s chips on the showcase day, from the values (DATA 7.6, R24)', () => {
  const config = loadConfig();
  const ROOT = join(__dirname, '..');
  const SHOWN_AT = Date.parse('2026-06-19T01:42:00Z');
  const source = createSource(config, parseAddress('/map?mode=capture', config), {
    shipped: (file) => fromDisk(join(ROOT, file)),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });
  beforeAll(async () => {
    await source.load(parseAddress('/map?mode=capture', config));
  });
  const valuesOf = (layer: Layer): SourceValues => source.values(parseAddress(`/map?mode=capture&layer=${layer}`, config), SHOWN_AT);
  /** The chips a layout draws on a layer; `only` keeps a part of the candidates, in their order. */
  const chipsOf = (layout: keyof typeof FRAMES, layer: Layer, only: (id: string) => boolean = () => true): PlacedChip[] => {
    const address = parseAddress(`/map?mode=capture&layer=${layer}`, config);
    const values = valuesOf(layer);
    const [W, H] = FRAMES[layout];
    const frame = frameLayout(W, H);
    const points = mapCityPoints({ config, format: { layout: frame.layout, width: frame.W, height: frame.H }, address, values: values as never }).filter((point) => only(point.id));
    const anchored = points.filter((point) => point.storm === true).map((point) => point.id);
    const fallback = anchored.length === 0 ? stormCity(values as never) : null;
    const warned = (id: string): boolean => anchored.includes(id) || id === fallback;
    const kind = (id: string): ChipKind => (id === address.place ? 'selected' : warned(id) && layer === 'rain' ? 'storm' : 'plain');
    const room = chipRoom(frame, { title: 'United States', headline: values.get('map.headline')?.text ?? '', line: values.get('map.line')?.text ?? '', date: 'Thursday, June 18', stamp: 'NOW · 7:42 PM' });
    return placeChips({ layout, scale: frame.s, points: points as never, words: (id) => chipWords(layer, id, values as never, kind(id), warned(id)), kind, ...room });
  };
  const said = (chips: PlacedChip[]): string[] => chips.map((chip) => [chip.words.name, chip.words.value, chip.words.unit, chip.note, chip.side === 'left' ? '(left)' : undefined].filter((word) => word !== undefined).join(' '));

  it('a city that is no anchor carries where it stands; an anchor keeps the stage\'s own point', () => {
    const wind = valuesOf('wind');
    expect(wind.get('city[omaha-ne].lat')?.raw).toBe(41.2627);
    expect(wind.get('city[omaha-ne].lon')?.raw).toBe(-96.0535);
    expect(wind.get('city[omaha-ne].lat')?.text).toBe('41.2627');
    for (const id of ANCHOR_CITIES) {
      expect(wind.get(`city[${id}].lat` as never), id).toBeUndefined();
      expect(wind.get(`city[${id}].lon` as never), id).toBeUndefined();
    }
    // A saved place that is no anchor, in view: the numbers its sun is computed from.
    const nampa = source.values(parseAddress('/map?mode=capture&place=nampa-id', config), SHOWN_AT);
    expect(nampa.get('city[nampa-id].lat' as never)?.raw).toBe(nampa.get('place.lat')?.raw);
    expect(nampa.get('city[nampa-id].lon' as never)?.raw).toBe(nampa.get('place.lon')?.raw);
  });

  it('Desktop on wind: the twelve chips of approved Desktop 11, Omaha among them, and Denver with no gust beside it', () => {
    expect(said(chipsOf('desktop', 'wind'))).toEqual([
      'Denver 9 mph', 'Atlanta 18 mph Gusts 70', 'Omaha 21 mph', 'Phoenix 7 mph', 'New York 9 mph', 'Chicago 15 mph', 'Seattle 6 mph', 'Miami 10 mph', 'Dallas 16 mph', 'Los Angeles 8 mph (left)', 'San Francisco 14 mph', 'Minneapolis 12 mph',
    ]);
    // On no other layer is Omaha a candidate (7.6: on the wind layer alone, because the line names it).
    for (const layer of ['rain', 'temperature', 'cloud'] as const) expect(said(chipsOf('desktop', layer)).some((chip) => chip.startsWith('Omaha')), layer).toBe(false);
  });

  it('iPad on wind: the ten chips of approved iPad 11, New York to the left of its dot and no Chicago', () => {
    expect(said(chipsOf('ipad', 'wind'))).toEqual([
      'Denver 9 mph', 'Atlanta 18 mph Gusts 70', 'Omaha 21 mph', 'Phoenix 7 mph', 'New York 9 mph (left)', 'Seattle 6 mph', 'Miami 10 mph', 'Dallas 16 mph', 'San Francisco 14 mph', 'Minneapolis 12 mph',
    ]);
  });

  it('iPad, Chicago and New York: the values give both on every layer; on wind the placing leaves the later one out, on cloud it places both', () => {
    for (const layer of ['wind', 'cloud'] as const) {
      const ids = valuesOf(layer).ids('city');
      expect(ids, layer).toContain('new-york-ny');
      expect(ids, layer).toContain('chicago-il');
      expect(valuesOf(layer).get(`city[new-york-ny].${layer}`)?.text, layer).toBe(layer === 'wind' ? '9 mph' : '30%');
      // On wind New York stands before Chicago among the anchors; on cloud the line names Chicago, which puts it first.
      const [kept, left] = layer === 'wind' ? ['new-york-ny', 'chicago-il'] : ['chicago-il', 'new-york-ny'];
      expect(ids.indexOf(kept), layer).toBeLessThan(ids.indexOf(left));
      expect(chipsOf('ipad', layer).map((chip) => chip.id), layer).toContain(kept);
      // Merge fix of the lead (tree 26, the screens' 3732df2f with the values' 4fccc3ff): on wind the later one has no room
      // (approved iPad 11 has no Chicago); on cloud both are placed (approved iPad 12 has both).
      if (layer === 'wind') expect(chipsOf('ipad', layer).map((chip) => chip.id), layer).not.toContain(left); else expect(chipsOf('ipad', layer).map((chip) => chip.id), layer).toContain(left);
      // With no Chicago, New York stands to the left of its dot on either layer.
      const alone = chipsOf('ipad', layer, (id) => id !== 'chicago-il').find((chip) => chip.id === 'new-york-ny');
      expect(alone?.side, layer).toBe('left');
      expect([alone?.words.name, alone?.words.value, alone?.words.unit].filter((word) => word !== undefined).join(' '), layer).toBe(layer === 'wind' ? 'New York 9 mph' : 'New York 30%');
    }
  });

  it('the eight Desktop and iPad maps: the cities drawn, layer by layer', () => {
    const names = (layout: keyof typeof FRAMES, layer: Layer): string => chipsOf(layout, layer).map((chip) => `${chip.words.name}${chip.side === 'left' ? ' (left)' : ''}`).join(', ');
    expect(names('desktop', 'rain')).toBe('Denver, Atlanta, Phoenix, New York, Chicago, Seattle, Miami, Dallas, Los Angeles (left), San Francisco, Minneapolis');
    expect(names('desktop', 'temperature')).toBe('Denver, Atlanta, Phoenix, New York, Chicago, Seattle, Miami, Dallas, Los Angeles (left), San Francisco, Minneapolis');
    expect(names('desktop', 'cloud')).toBe('Denver, Atlanta, Chicago, Seattle, Phoenix, New York, Miami, Dallas, Los Angeles (left), San Francisco, Minneapolis');
    expect(names('ipad', 'rain')).toBe('Denver, Atlanta, Phoenix, New York, Chicago, Seattle, Miami, Dallas, San Francisco, Minneapolis');
    expect(names('ipad', 'temperature')).toBe('Denver, Atlanta, Phoenix, New York, Chicago, Seattle, Miami, Dallas, San Francisco, Minneapolis');
    // The one map that still differs from its picture: approved iPad 12 has Chicago and New York to the right of their dots; here both stand to the left.
    expect(names('ipad', 'cloud')).toBe('Denver, Atlanta, Chicago (left), Seattle, Phoenix, New York (left), Miami, Dallas, San Francisco, Minneapolis');
  });
});
