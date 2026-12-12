// The Map's chips from the values of the showcase day, through the stage's points and the screens' placing
// (kit/spec/DATA.md 7.6; kit/spec/SCREENS.md R24 and section 12, rows 1 and 11).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { ANCHOR_CITIES } from '../src/data/mapWords';
import { createSource, type SourceValues } from '../src/data/source';
import { mapCityPoints, mapPointOf, mapRestView } from '../src/scenes/map/chips';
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
  // ---- The Map's view (D71): the box the frame sees and the layout's name, handed with the request for values ----

  const PHONE = [393, 852] as const;
  const phoneFrame = () => frameLayout(PHONE[0], PHONE[1], { top: 54, right: 0, bottom: 22, left: 0 });
  /**
   * The iPhone's opening view as the stage draws it: the middle and the width of its rest view, and the south and
   * north it shows at the frame's middle column, held to the slab. The stage's own box will come with its next build;
   * this is worked from its points.
   */
  const phoneView = () => {
    const format = { layout: 'iphone' as const, width: PHONE[0], height: PHONE[1] };
    const rest = mapRestView(config, format);
    const address = parseAddress('/map?mode=capture', config);
    let south = 90;
    let north = -90;
    for (let lat = 24.52; lat <= 49.38; lat += 0.02) {
      const point = mapPointOf({ config, format, address }, lat, rest.lonDeg);
      if (point && point.inFrame) [south, north] = [Math.min(south, lat), Math.max(north, lat)];
    }
    return { layout: 'iphone' as const, west: rest.lonDeg - rest.widthDeg / 2, south, east: rest.lonDeg + rest.widthDeg / 2, north };
  };
  type Seen = { layout: 'desktop' | 'ipad' | 'iphone'; west?: number; south?: number; east?: number; north?: number } | null;
  const under = (layer: Layer, view: Seen): SourceValues => source.values(parseAddress(`/map?mode=capture&layer=${layer}`, config), SHOWN_AT, view);
  const wordsOf = (layer: Layer, view: Seen): string => `${under(layer, view).get('map.headline')?.text ?? ''} / ${under(layer, view).get('map.line')?.text ?? ''}`;
  const phoneChips = (layer: Layer, view: Seen): string[] => {
    const address = parseAddress(`/map?mode=capture&layer=${layer}`, config);
    const values = under(layer, view);
    const frame = phoneFrame();
    const points = mapCityPoints({ config, format: { layout: frame.layout, width: frame.W, height: frame.H }, address, values: values as never });
    const kind = (id: string): ChipKind => (id === address.place ? 'selected' : 'plain');
    const room = chipRoom(frame, { title: 'Mountain West', headline: values.get('map.headline')?.text ?? '', line: values.get('map.line')?.text ?? '', date: 'Thursday, June 18', stamp: 'NOW · 7:42 PM' });
    return said(placeChips({ layout: 'iphone', scale: Math.max(1, frame.s), points: points as never, words: (id) => chipWords(layer, id, values as never, kind(id), false), kind, ...room }));
  };

  it('with no view, and with a wide box on a desktop or an iPad, nothing changes', () => {
    const slab = { west: -124.73, south: 24.52, east: -66.95, north: 49.38 };
    for (const layer of ['rain', 'temperature', 'wind', 'cloud'] as const) {
      for (const view of [null, { layout: 'desktop' as const }, { layout: 'desktop' as const, ...slab }, { layout: 'ipad' as const, ...slab }]) {
        expect(wordsOf(layer, view), layer).toBe(wordsOf(layer, null));
        expect(under(layer, view).ids('city'), layer).toEqual(valuesOf(layer).ids('city'));
      }
    }
    expect(wordsOf('wind', null)).toBe('Wind across the Plains. / South at 21 mph in Omaha. Gusts to 70 mph near Atlanta.');
    // Off the Map a view is not read.
    const now = parseAddress('/?mode=capture', config);
    expect(source.values(now, SHOWN_AT, phoneView())).toBe(source.values(now, SHOWN_AT));
  });

  it('the iPhone forms of the wind and the cloud lines (3.11), with the whole country in view', () => {
    expect(wordsOf('wind', { layout: 'iphone' })).toBe('Wind across the Plains. / Strongest east of Denver. 21 mph in Omaha.');
    expect(wordsOf('cloud', { layout: 'iphone' })).toBe('Cloud over the Great Lakes. / Overcast south of St. Paul. Clear southwest of Albuquerque.');
    // The other two layers have one form.
    expect(wordsOf('temperature', { layout: 'iphone' })).toBe(wordsOf('temperature', null));
    expect(wordsOf('rain', { layout: 'iphone' })).toBe('Storms over Atlanta. / Thunderstorms until 11 PM EDT.');
  });

  it('a box that holds the Front Range, Albuquerque and El Paso and no larger city: the approved iPhone lines of Temperature and Wind (10.8)', () => {
    const box = { layout: 'iphone' as const, west: -110, south: 31, east: -99, north: 45 };
    expect(wordsOf('temperature', box)).toBe('Heat in the Southwest. / 96° in El Paso. Cooler behind the rain in Denver.');
    expect(wordsOf('wind', box)).toBe('Wind across the Plains. / Strongest east of Denver. 12 mph in Albuquerque.');
    // The storm over Atlanta is out of view: its words are not said, and its city is no candidate. With no warning in
    // view the rain's own words stand (3.11), which are the approved iPhone lines of Rain (SCREENS line 453).
    expect(wordsOf('rain', box)).toBe('Rain over the Front Range. / Moving east at 18 mph. Rain ends in Denver by 10 PM.');
    expect(under('rain', box).ids('city')).toEqual(['denver-co', 'el-paso-tx', 'albuquerque-nm', 'colorado-springs-co', 'aurora-co', 'lubbock-tx']);
    // The cities the line names stand before the others; the others by population (7.6: 15 to under 40 degrees, 250,000 or more).
    expect(under('wind', box).ids('city')).toEqual(['denver-co', 'albuquerque-nm', 'el-paso-tx', 'colorado-springs-co', 'aurora-co', 'lubbock-tx']);
    // The same box on a desktop: no headline city in view reaches 20 mph, so the iPhone form of the line is used (3.11).
    expect(wordsOf('wind', { ...box, layout: 'desktop' })).toBe('Wind across the Plains. / Strongest east of Denver. 12 mph in Albuquerque.');
  });

  it('the four iPhone maps at the stage\'s opening view: the rule\'s own words and cities, which differ from the pictures (10.8, SCREENS 12 row 5)', () => {
    const view = phoneView();
    expect(view.east - view.west).toBeCloseTo(23.41, 9); // the stage's opening width on iPhone, measured (the lead's yes of Dec 6, 2026, 1:59 PM MT, fault 129 c); it was 26
    // Phoenix, Dallas and Omaha are in the stage's view; the pictures' lines name El Paso and Albuquerque.
    expect(wordsOf('rain', view)).toBe('Rain over the Front Range. / Moving east at 18 mph. Rain ends in Denver by 10 PM.');
    expect(wordsOf('temperature', view)).toBe('Heat in the Southwest. / 103° in Phoenix. Cooler behind the rain in Denver.');
    // Until Dec 11, 2026: "21 mph in Omaha." Omaha lies in the east 12% of the frame, where a chip has no room (PHONE_EAST_MARGIN).
    expect(wordsOf('wind', view)).toBe('Wind across the Plains. / Strongest east of Denver. 21 mph in Lincoln.');
    expect(wordsOf('cloud', view)).toBe('Cloud over the Northwest. / Overcast north of Nampa. Clear southwest of Albuquerque.');
    expect(phoneChips('rain', view)).toEqual(['Denver 64° Light rain', 'Phoenix 103°', 'Dallas 93° (left)', 'San Antonio 89° (left)', 'Oklahoma City 88° (left)']);
    expect(phoneChips('temperature', view)).toEqual(['Denver 64°', 'Phoenix 103°', 'Dallas 93° (left)', 'San Antonio 89° (left)', 'Oklahoma City 88° (left)']);
    expect(phoneChips('wind', view)).toEqual(['Denver 9 mph Gusts 17', 'Phoenix 7 mph', 'Dallas 16 mph (left)', 'San Antonio 12 mph (left)', 'Oklahoma City 15 mph (left)']);
    // Dec 6, 2026, the stage's builder, by the lead's leave of 8:18 AM MT for this one line. The ruling: set C, D287 g, 8:02 AM MT, Dec 6
    // (the land in the fields' own projection). The measure: iPhone's points in the frame move 0.3 to 2.1 px under C (Phoenix 43.9, 522.6 to 45.0,
    // 521.8); Phoenix's chip then stands 7.71 px from Albuquerque's (8.60 before, the rule asks 8) and is left out here. Until then: 'Albuquerque 10%', 'Phoenix 0%', 'Dallas 10% (left)'.
    expect(phoneChips('cloud', view)).toEqual(['Denver 70%', 'Nampa 30%', 'Albuquerque 10%', 'Dallas 10% (left)', 'San Antonio 17% (left)']);
    // No city outside the box is a candidate, but the place in view.
    for (const id of ['atlanta-ga', 'new-york-ny', 'chicago-il', 'seattle-wa', 'miami-fl', 'san-francisco-ca']) expect(under('temperature', view).ids('city'), id).not.toContain(id);
  });
});
