// The Map's chips (kit/spec/SCREENS.md, section 4, Chips, R24): the words of a chip on each layer, and the
// placing. The dots of the placing tests are the dots of the approved pictures (Desktop 09 and 11, iPad 09,
// iPhone 09), read from their drawings, and the values are the showcase chip values of section 4: the rule
// must then give the pictures' own chips, sides and notes.
import { describe, expect, it } from 'vitest';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { frameLayout } from '../src/ui/layout/layout';
import type { Value, Values } from '../src/ui/screens/contract';
import { boxGap, CHIP_SWELL, chipSwell, CHIP_CLEAR, CHIP_CLEAR_BARE, CHIP_CLEAR_SELECTED_NOTE_IPHONE, CHIP_DOT, CHIP_SLIDE, CHIP_FROM_DOT, CHIP_HELD_OVER, chipOver, chipParts, chipWords, heldChips, heldShown, labelWidth, placeChips, stormCity, type ChipKind, type ChipPoint, type ChipsInput, type PlacedChip } from '../src/ui/screens/group3/chips';
import { chipRoom, linesIn, MAP_LINE_PITCH, mapBlockPlaces } from '../src/ui/screens/group3/chipRoom';
import { CHIP_FADE_BEATS, CHIP_REST_BEATS, chipsNow } from '../src/ui/screens/group3/chipRest';
import type { Layer } from '../src/ui/screens/group3/mapPlaces';
import { HOVER_RIM } from '../src/motion/settings';
import { typeWidth } from '../src/ui/type/width';

type Layout = 'desktop' | 'ipad' | 'iphone';
const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;

const text = (written: string, short?: string, raw: Value['raw'] = written): Value => ({ text: written, spoken: written, raw, ...(short === undefined ? {} : { short }) });
/** Section 4, showcase chip values: temperature, wind, cloud. Denver and Atlanta carry what the showcase day gives them besides. */
const CITIES: Record<string, { name: string; temp: number; wind: number; cloud: number; sky: string; condition?: string; short?: string; gust?: number }> = {
  'denver-co': { name: 'Denver', temp: 64, wind: 9, cloud: 70, sky: 'Mostly cloudy', condition: 'Light rain', gust: 17 },
  'atlanta-ga': { name: 'Atlanta', temp: 79, wind: 18, cloud: 96, sky: 'Overcast', condition: 'Thunderstorms', short: 'Storms', gust: 70 },
  'phoenix-az': { name: 'Phoenix', temp: 103, wind: 7, cloud: 0, sky: 'Clear' },
  'chicago-il': { name: 'Chicago', temp: 77, wind: 15, cloud: 100, sky: 'Overcast' },
  'new-york-ny': { name: 'New York', temp: 75, wind: 9, cloud: 30, sky: 'Mostly clear' },
  'seattle-wa': { name: 'Seattle', temp: 63, wind: 6, cloud: 100, sky: 'Overcast' },
  'miami-fl': { name: 'Miami', temp: 83, wind: 10, cloud: 10, sky: 'Clear' },
  'dallas-tx': { name: 'Dallas', temp: 93, wind: 16, cloud: 10, sky: 'Clear' },
  'los-angeles-ca': { name: 'Los Angeles', temp: 70, wind: 8, cloud: 5, sky: 'Clear' },
  'san-francisco-ca': { name: 'San Francisco', temp: 59, wind: 14, cloud: 35, sky: 'Mostly clear' },
  'minneapolis-mn': { name: 'Minneapolis', temp: 74, wind: 12, cloud: 40, sky: 'Partly cloudy' },
  'omaha-ne': { name: 'Omaha', temp: 81, wind: 21, cloud: 20, sky: 'Mostly clear' },
  'albuquerque-nm': { name: 'Albuquerque', temp: 85, wind: 12, cloud: 10, sky: 'Clear' },
  'el-paso-tx': { name: 'El Paso', temp: 96, wind: 11, cloud: 0, sky: 'Clear' },
  'boise-id': { name: 'Boise', temp: 82, wind: 8, cloud: 30, sky: 'Mostly clear' },
};
const NAMED: Record<string, Value> = {
  'now.feels': text('62°', undefined, 62),
  'storm.gust': text('70 mph', '70', 70),
  'storm.event': text('SEVERE THUNDERSTORM WARNING', undefined, 'Severe Thunderstorm Warning'),
  'storm.untilTime': text('11:00 PM EDT', '11 PM EDT', 1781838000000),
};
/** A value source of the showcase chip values, its cities in the order given (R24's order is the source's). */
const valuesOf = (ids: readonly string[]): Values => ({
  get(name: string) {
    const found = /^city\[(.+)\]\.(\w+)$/.exec(name);
    if (!found) return NAMED[name];
    const city = CITIES[found[1]!];
    if (!city) return undefined;
    const field = found[2]!;
    if (field === 'name') return text(city.name);
    if (field === 'temp') return text(`${city.temp}°`, undefined, city.temp);
    if (field === 'wind') return text(`${city.wind} mph`, `${city.wind}`, city.wind);
    if (field === 'gust') return city.gust === undefined ? undefined : text(`${city.gust} mph`, `${city.gust}`, city.gust);
    if (field === 'cloud') return text(`${city.cloud}%`, undefined, city.cloud);
    if (field === 'sky') return text(city.sky, undefined, city.cloud);
    if (field === 'condition') return city.condition === undefined ? undefined : text(city.condition, city.short ?? city.condition);
    return undefined;
  },
  count: () => ids.length,
  ids: (of: string) => (of === 'city' ? ids : of === 'storm' ? ['kffc-sv-0142'] : []),
  mode: 'showcase',
  state: null,
}) as unknown as Values;

/** The dots of a picture: a city's id and its dot's middle, CSS px of the reference frame. */
type Dots = readonly (readonly [string, number, number])[];
const DESKTOP_09: Dots = [
  ['denver-co', 533.2, 404.5], ['atlanta-ga', 961.5, 502.1], ['phoenix-az', 354.1, 497.9], ['chicago-il', 860.7, 371.3], ['new-york-ny', 1113.6, 364.3], ['seattle-wa', 293.5, 255.9],
  ['miami-fl', 1114.6, 642], ['dallas-tx', 688.6, 530.1], ['los-angeles-ca', 231.3, 469.9], ['san-francisco-ca', 191, 395.8], ['minneapolis-mn', 753.6, 327.8],
];
const DESKTOP_11: Dots = [
  ['denver-co', 532.6, 403.2], ['atlanta-ga', 960, 500.1], ['omaha-ne', 707, 384.1], ['phoenix-az', 353.9, 495.9], ['chicago-il', 859.4, 370.2], ['new-york-ny', 1111.7, 363.2], ['seattle-wa', 293.4, 255.5],
  ['miami-fl', 1112.7, 639], ['dallas-tx', 687.7, 527.9], ['los-angeles-ca', 231.4, 468.1], ['san-francisco-ca', 191.2, 394.5], ['minneapolis-mn', 752.6, 327],
];
const IPAD_09: Dots = [
  ['denver-co', 449.6, 438.2], ['atlanta-ga', 887.8, 536], ['phoenix-az', 273.2, 531.8], ['chicago-il', 777.4, 404.6], ['new-york-ny', 1030.9, 397.5], ['seattle-wa', 205.3, 286.5],
  ['miami-fl', 1023.3, 673.5], ['dallas-tx', 605.1, 563.8], ['san-francisco-ca', 107.3, 429.5], ['minneapolis-mn', 670.2, 360.4],
];
const IPHONE_09: Dots = [['denver-co', 197, 438.4], ['albuquerque-nm', 156.1, 505.8], ['el-paso-tx', 148.3, 561.2]];
const IPHONE_11: Dots = [['denver-co', 197.5, 437.1], ['albuquerque-nm', 157.4, 503.9], ['boise-id', 47.3, 371.1], ['el-paso-tx', 149.8, 558.9]];

const BLOCKS: Record<Layout, Record<'rain' | 'wind', { title: string; headline: string; line: string }>> = {
  desktop: {
    rain: { title: 'United States', headline: 'Storms over Atlanta.', line: 'Thunderstorms until 11 PM EDT.' },
    wind: { title: 'United States', headline: 'Wind across the Plains.', line: 'South at 21 mph in Omaha. Gusts to 70 mph near Atlanta.' },
  },
  ipad: {
    rain: { title: 'United States', headline: 'Storms over Atlanta.', line: 'Thunderstorms until 11 PM EDT.' },
    wind: { title: 'United States', headline: 'Wind across the Plains.', line: 'South at 21 mph in Omaha. Gusts to 70 mph near Atlanta.' },
  },
  iphone: {
    rain: { title: 'Mountain West', headline: 'Rain over the Front Range.', line: 'Moving east at 18 mph. Rain ends in Denver by 10 PM.' },
    wind: { title: 'Mountain West', headline: 'Wind across the Plains.', line: 'Strongest east of Denver. 12 mph in Albuquerque.' },
  },
};

function inputOf(layout: Layout, layer: 'rain' | 'wind', dots: Dots): ChipsInput {
  const [W, H] = FRAMES[layout];
  const frame = frameLayout(W, H, layout === 'iphone' ? { top: 54, right: 0, bottom: 22, left: 0 } : undefined);
  const values = valuesOf(dots.map(([id]) => id));
  const warned = stormCity(values);
  const kind = (id: string): ChipKind => (id === 'denver-co' ? 'selected' : id === warned && layer === 'rain' ? 'storm' : 'plain');
  const points: ChipPoint[] = dots.map(([id, x, y]) => ({ id, x, y, inFrame: true }));
  const room = chipRoom(frame, { ...BLOCKS[layout][layer], date: 'Thursday, June 18', stamp: 'NOW · 7:42 PM' });
  return { layout, scale: 1, points, words: (id) => chipWords(layer, id, values, kind(id), id === warned), kind, ...room };
}
const place = (layout: Layout, layer: 'rain' | 'wind', dots: Dots): PlacedChip[] => placeChips(inputOf(layout, layer, dots));
const shown = (chips: readonly PlacedChip[]): string[] => chips.map((chip) => [chip.words.name, chip.words.value, chip.words.unit, chip.note, chip.side === 'left' ? '(left)' : undefined].filter((word) => word !== undefined).join(' '));

describe('the type\'s own widths', () => {
  it('give the labels of the approved pictures their widths', () => {
    // Desktop 09: "Miami 83°" stands in a label 84.4 px wide (its edges read at x 1125.6 and 1210), "Chicago" is 51.4 px of type.
    const values = valuesOf(['miami-fl']);
    expect(labelWidth('desktop', chipWords('rain', 'miami-fl', values, 'plain', false)!, undefined)).toBeCloseTo(84.4, 0);
    expect(typeWidth('Chicago', 13, 500)).toBeCloseTo(51.43, 1);
    // The figures are tabular: every one is as wide as every other.
    expect(new Set('0123456789'.split('').map((figure) => typeWidth(figure, 13, 600))).size).toBe(1);
  });
});

describe('the placing of the chips (R24)', () => {
  it('Desktop 09, Rain: the eleven anchors stand, Los Angeles to the left of its dot, Denver and Atlanta with their notes', () => {
    expect(shown(place('desktop', 'rain', DESKTOP_09))).toEqual([
      'Denver 64° Light rain', 'Atlanta 79° Thunderstorms until 11 PM EDT', 'Phoenix 103°', 'Chicago 77°', 'New York 75°', 'Seattle 63°', 'Miami 83°', 'Dallas 93°',
      'Los Angeles 70° (left)', 'San Francisco 59°', 'Minneapolis 74°',
    ]);
  });

  it('Desktop 11, Wind: Omaha stands, and Denver\'s note gives way to it, for a note is dropped before a chip is', () => {
    expect(shown(place('desktop', 'wind', DESKTOP_11))).toEqual([
      'Denver 9 mph', 'Atlanta 18 mph Gusts 70', 'Omaha 21 mph', 'Phoenix 7 mph', 'Chicago 15 mph', 'New York 9 mph', 'Seattle 6 mph', 'Miami 10 mph', 'Dallas 16 mph',
      'Los Angeles 8 mph (left)', 'San Francisco 14 mph', 'Minneapolis 12 mph',
    ]);
  });

  it('iPad 09, Rain: the storm chip keeps the longest note that fits, "Thunderstorms"', () => {
    const chips = shown(place('ipad', 'rain', IPAD_09));
    expect(chips[0]).toBe('Denver 64° Light rain');
    expect(chips[1]).toBe('Atlanta 79° Thunderstorms');
    expect(chips).toHaveLength(IPAD_09.length);
  });

  it('iPhone 09 and 11: the chips of the Mountain West view', () => {
    expect(shown(place('iphone', 'rain', IPHONE_09))).toEqual(['Denver 64° Light rain', 'Albuquerque 85°', 'El Paso 96°']);
    // D159: the picture's Denver label with "Gusts 17" ends 4.4 px from the margin line, and on iPhone the selected chip's
    // note may stand to 4 px of it: at the picture's dot the note stands, and it is dropped once the label would pass the 4 px.
    expect(shown(place('iphone', 'wind', IPHONE_11))).toEqual(['Denver 9 mph Gusts 17', 'Albuquerque 12 mph', 'Boise 8 mph', 'El Paso 11 mph']);
    const denver = place('iphone', 'wind', IPHONE_11)[0]!;
    expect(393 - 20 - (denver.label.x + denver.label.width)).toBeGreaterThanOrEqual(CHIP_CLEAR_SELECTED_NOTE_IPHONE);
    expect(393 - 20 - (denver.label.x + denver.label.width)).toBeLessThan(CHIP_CLEAR);
    expect(denver.slide).toBe(0);
    // D170 (a): the stage's points are fitted within 6 px, and the label slides toward its dot by up to 6 px to stay inside.
    // At the stage's fitted Denver (202.8, 438.9) the note stands by a slide of about 5 px and the dot does not move.
    const fitted = place('iphone', 'wind', [['denver-co', 202.8, 438.9], ...IPHONE_11.slice(1)])[0]!;
    expect(shown([fitted])).toEqual(['Denver 9 mph Gusts 17']);
    expect(fitted.dot.x).toBe(202.8);
    expect(fitted.slide).toBeGreaterThan(4);
    expect(fitted.slide).toBeLessThanOrEqual(CHIP_SLIDE);
    expect(393 - 20 - (fitted.label.x + fitted.label.width)).toBeCloseTo(CHIP_CLEAR_SELECTED_NOTE_IPHONE, 6);
    expect(fitted.label.x - fitted.dot.x).toBeCloseTo(CHIP_FROM_DOT.selected - fitted.slide, 6);
    // Past the slide the note is dropped.
    expect(shown(place('iphone', 'wind', [['denver-co', 204.5, 437.1], ...IPHONE_11.slice(1)]))[0]).toBe('Denver 9 mph');
  });

  it('D170 (b): a chip with no note keeps its side to the margin line; a note keeps 8 px of it (4 for the chosen chip on iPhone); either slides up to 6 px', () => {
    const values = valuesOf(['denver-co', 'albuquerque-nm']);
    const frame = frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 });
    const room = chipRoom(frame, { ...BLOCKS.iphone.wind, date: 'Thursday, June 18', stamp: 'NOW · 7:42 PM' });
    const plain = chipWords('wind', 'albuquerque-nm', values, 'plain', false)!;
    const line = 393 - 20;
    /** A plain chip whose label, unslid, would end `past` px past the margin line. */
    const plainAt = (past: number): PlacedChip => placeChips({ layout: 'iphone', scale: 1, points: [{ id: 'albuquerque-nm', x: line + past - labelWidth('iphone', plain, undefined) - CHIP_FROM_DOT.plain, y: 437.1, inFrame: true }], words: () => plain, kind: () => 'plain', ...room })[0]!;
    expect([plainAt(-6).side, plainAt(-6).slide]).toEqual(['right', 0]);
    expect(plainAt(0).side).toBe('right');
    expect(plainAt(3).side).toBe('right');
    expect(plainAt(3).slide).toBeCloseTo(3, 6);
    expect(plainAt(3).label.x + plainAt(3).label.width).toBeCloseTo(line, 6);
    // At the full slide the label touches the dot's ring and does not cover it.
    expect(plainAt(6).label.x - plainAt(6).dot.x).toBeCloseTo(CHIP_DOT.plain / 2 + CHIP_DOT.ring, 6);
    expect(plainAt(6.5).side).toBe('left');
    // iPad: the chosen chip's note keeps 8 px of the margin line: 6 px from it the label slides 2 px, and past the slide the note is dropped.
    const pad = frameLayout(1194, 834);
    const padRoom = chipRoom(pad, { ...BLOCKS.ipad.wind, date: 'Thursday, June 18', stamp: 'NOW · 7:42 PM' });
    const noted = chipWords('wind', 'denver-co', values, 'selected', false)!;
    const padAt = (from: number): PlacedChip => placeChips({ layout: 'ipad', scale: 1, points: [{ id: 'denver-co', x: 1194 - 44 - from - labelWidth('ipad', noted, noted.notes[0]) - CHIP_FROM_DOT.selected, y: 400, inFrame: true }], words: () => noted, kind: () => 'selected', ...padRoom })[0]!;
    expect([padAt(6).side, padAt(6).note]).toEqual(['right', noted.notes[0]]);
    expect(padAt(6).slide).toBeCloseTo(2, 6);
    expect([padAt(1).side, padAt(1).note]).toEqual(['right', undefined]);
  });

  it('iPad 09 (D170 b): New York stands right of its dot as the picture has it, at the picture\'s dot and at the stage\'s fitted point', () => {
    const york = (dots: Dots): PlacedChip => place('ipad', 'rain', dots).find((chip) => chip.id === 'new-york-ny')!;
    const pictured = york(IPAD_09);
    expect([pictured.side, pictured.slide]).toEqual(['right', 0]);
    expect(1194 - 44 - (pictured.label.x + pictured.label.width)).toBeGreaterThanOrEqual(0);
    const fitted = york(IPAD_09.map((dot) => (dot[0] === 'new-york-ny' ? ['new-york-ny', 1034.3, 397.9] : dot)));
    expect(fitted.side).toBe('right');
    expect(fitted.slide).toBeGreaterThan(0);
    expect(fitted.slide).toBeLessThan(3);
    expect(fitted.label.x + fitted.label.width).toBeCloseTo(1194 - 44, 6);
  });

  it('keeps every chip 8 px from every other and from the blocks, inside the margin by its own rule, and no more chips than the cap', () => {
    for (const [layout, layer, dots] of [['desktop', 'rain', DESKTOP_09], ['desktop', 'wind', DESKTOP_11], ['ipad', 'rain', IPAD_09], ['iphone', 'rain', IPHONE_09], ['iphone', 'wind', IPHONE_11]] as const) {
      const chips = place(layout, layer, dots);
      const [W, H] = FRAMES[layout];
      const frame = frameLayout(W, H, layout === 'iphone' ? { top: 54, right: 0, bottom: 22, left: 0 } : undefined);
      const room = chipRoom(frame, { ...BLOCKS[layout][layer], date: 'Thursday, June 18', stamp: 'NOW · 7:42 PM' });
      for (const chip of chips) {
        for (const other of chips) if (other !== chip) expect(boxGap(chip.body, other.body), `${chip.id} and ${other.id}`).toBeGreaterThanOrEqual(CHIP_CLEAR);
        for (const box of room.keepOut) expect(boxGap(chip.body, box), `${chip.id} and a block`).toBeGreaterThanOrEqual(CHIP_CLEAR);
        expect(chip.body.x).toBeGreaterThanOrEqual(room.within.x + CHIP_CLEAR);
        const edge = chip.note === undefined ? CHIP_CLEAR_BARE : layout === 'iphone' && chip.kind === 'selected' ? CHIP_CLEAR_SELECTED_NOTE_IPHONE : CHIP_CLEAR;
        expect(chip.body.x + chip.body.width).toBeLessThanOrEqual(room.within.x + room.within.width - edge);
      }
    }
    const crowd: ChipPoint[] = Object.keys(CITIES).map((id, at) => ({ id, x: 300 + (at % 4) * 220, y: 240 + Math.floor(at / 4) * 60, inFrame: true }));
    const values = valuesOf(Object.keys(CITIES));
    const frame = frameLayout(1408, 792);
    const chips = placeChips({ layout: 'desktop', scale: 1, points: crowd, words: (id) => chipWords('temperature', id, values, 'plain', false), kind: () => 'plain', ...chipRoom(frame, { title: 'United States' }) });
    expect(chips).toHaveLength(12);
  });

  it('leaves out a chip that collides on both sides, and its dot; a city outside the frame; a city with no name', () => {
    const values = valuesOf(['denver-co', 'chicago-il', 'miami-fl', 'nowhere']);
    const frame = frameLayout(1408, 792);
    const room = chipRoom(frame, { title: 'United States' });
    const points: ChipPoint[] = [
      { id: 'denver-co', x: 700, y: 400, inFrame: true },
      // Its dot under Denver's label: neither side is clear, and Denver's own dot stands where Denver would turn to.
      { id: 'chicago-il', x: 708, y: 404, inFrame: true },
      { id: 'miami-fl', x: 1500, y: 400, inFrame: false },
      { id: 'nowhere', x: 300, y: 300, inFrame: true },
    ];
    const chips = placeChips({ layout: 'desktop', scale: 1, points, words: (id) => chipWords('temperature', id, values, 'plain', false), kind: () => 'plain', ...room });
    expect(chips.map((chip) => chip.id)).toEqual(['denver-co']);
  });

  it('turns a chip already placed to the other side of its dot before a later chip is left out, and keeps the order', () => {
    const values = valuesOf(['denver-co', 'chicago-il', 'miami-fl']);
    const frame = frameLayout(1408, 792);
    const room = chipRoom(frame, { title: 'United States' });
    const words = (id: string) => chipWords('temperature', id, values, 'plain', false);
    // Chicago's dot stands under the far end of Denver's label: right of it Denver is in the way, left of it too.
    const points: ChipPoint[] = [
      { id: 'denver-co', x: 700, y: 400, inFrame: true },
      { id: 'chicago-il', x: 760, y: 404, inFrame: true },
    ];
    const chips = placeChips({ layout: 'desktop', scale: 1, points, words, kind: () => 'plain', ...room });
    // Denver turns, Chicago stands; Denver is still the first of the two.
    expect(chips.map((chip) => [chip.id, chip.side])).toEqual([['denver-co', 'left'], ['chicago-il', 'right']]);
    expect(chips.every((chip, at) => chips.every((other, to) => at === to || boxGap(chip.body, other.body) >= CHIP_CLEAR))).toBe(true);
    // Alone, Denver stands to the right: it turns only when asked.
    expect(placeChips({ layout: 'desktop', scale: 1, points: points.slice(0, 1), words, kind: () => 'plain', ...room })[0]!.side).toBe('right');
    // A third chip where Denver would turn to: Denver cannot turn, and the later chip is left out as before.
    const held: ChipPoint[] = [points[0]!, { id: 'miami-fl', x: 640, y: 396, inFrame: true }, points[1]!];
    const kept = placeChips({ layout: 'desktop', scale: 1, points: held, words, kind: () => 'plain', ...room });
    expect(kept.map((chip) => chip.id)).not.toContain('chicago-il');
    expect(kept.find((chip) => chip.id === 'denver-co')!.side).toBe('right');
    // The chip of the place in view does not turn for a later chip, nor does a storm's.
    for (const first of ['selected', 'storm'] as const) {
      const fixed = placeChips({ layout: 'desktop', scale: 1, points, words: (id) => chipWords('temperature', id, values, id === 'denver-co' ? first : 'plain', false), kind: (id) => (id === 'denver-co' ? first : 'plain'), ...room });
      expect(fixed.map((chip) => [chip.id, chip.side]), first).toEqual([['denver-co', 'right']]);
    }
  });

  it('a chip in the way of the title block, the legend, the time bar or the tab pill is tried to the left, then left out', () => {
    const values = valuesOf(['seattle-wa', 'miami-fl', 'dallas-tx']);
    const frame = frameLayout(1408, 792);
    const room = chipRoom(frame, { title: 'United States', date: 'Thursday, June 18' });
    const at = (id: string, x: number, y: number): PlacedChip | undefined =>
      placeChips({ layout: 'desktop', scale: 1, points: [{ id, x, y, inFrame: true }], words: (one) => chipWords('rain', one, values, 'plain', false), kind: () => 'plain', ...room })[0];
    // In the legend: no side is clear.
    expect(at('seattle-wa', 120, 165)).toBeUndefined();
    // Left of the tab pill: its label would run under the pill, so it stands to the left.
    expect(at('dallas-tx', 560, 70)?.side).toBe('left');
    // Just left of the time bar, at its height: to the left.
    expect(at('miami-fl', 520, 714)?.side).toBe('left');
    // On open land: to the right.
    expect(at('miami-fl', 700, 400)?.side).toBe('right');
  });
});

describe('the words of a chip (section 4, the layer table)', () => {
  const values = valuesOf(['denver-co', 'atlanta-ga', 'seattle-wa']);
  const words = (layer: Layer, id: string, kind: ChipKind = 'plain', warned = false) => chipWords(layer, id, values, kind, warned)!;

  it('the selected chip carries the layer\'s note; another chip keeps it for the pointer', () => {
    expect(words('rain', 'denver-co', 'selected')).toMatchObject({ name: 'Denver', value: '64°', notes: ['Light rain'] });
    expect(words('temperature', 'denver-co', 'selected')).toMatchObject({ value: '64°', notes: ['Feels like 62°'] });
    expect(words('wind', 'denver-co', 'selected')).toMatchObject({ value: '9', unit: 'mph', notes: ['Gusts 17'] });
    expect(words('cloud', 'denver-co', 'selected')).toMatchObject({ value: '70%', notes: ['Mostly cloudy'] });
    expect(words('cloud', 'seattle-wa')).toMatchObject({ value: '100%', notes: [], hover: 'Overcast' });
    expect(words('temperature', 'seattle-wa')).toMatchObject({ value: '63°', notes: [], hover: undefined });
  });

  it('the storm chip: on Rain its three notes, the longest first; on Wind the storm\'s gust; a city\'s chip on the other layers', () => {
    expect(stormCity(values)).toBe('atlanta-ga');
    expect(words('rain', 'atlanta-ga', 'storm', true)).toMatchObject({ notes: ['Thunderstorms until 11 PM EDT', 'Thunderstorms', 'Storms'], opensStorm: true });
    expect(words('rain', 'atlanta-ga', 'storm', true).spoken).toBe('Severe thunderstorm warning near Atlanta, until 11 PM Eastern. Opens Storm.');
    expect(words('wind', 'atlanta-ga', 'plain', true)).toMatchObject({ value: '18', unit: 'mph', notes: ['Gusts 70'], opensStorm: true });
    expect(words('temperature', 'atlanta-ga', 'plain', true)).toMatchObject({ value: '79°', notes: [], opensStorm: false });
    expect(words('cloud', 'atlanta-ga', 'plain', true)).toMatchObject({ value: '96%', notes: [], hover: 'Overcast', opensStorm: false });
  });

  it('is read aloud by its name, its value and its condition', () => {
    expect(words('rain', 'denver-co', 'selected').spoken).toBe('Denver, 64 degrees, light rain');
  });
});

describe('the chips as parts', () => {
  it('each is one control of the group `chips`, hung on its dot, and draws its name, value and note in that order', () => {
    const chips = place('desktop', 'rain', DESKTOP_09);
    const pressed: string[] = [];
    const parts = chipParts(chips, 'desktop', 1, () => false, (chip) => pressed.push(chip.id));
    expect(parts.map((part) => part.name)).toEqual(chips.map((chip) => `chip:${chip.id}`));
    for (const [at, part] of parts.entries()) {
      const chip = chips[at]!;
      expect(part.group).toBe('chips');
      expect(part.spoken).toBe(chip.words.spoken);
      // The dot's middle is the point given: the part's own edge stands half a dot from it, on the dot's side.
      expect(part.at.x + (chip.side === 'right' ? 1 : -1) * (chip.dot.size / 2)).toBeCloseTo(DESKTOP_09[at]![1], 6);
      expect(part.at.y + chip.label.height / 2).toBeCloseTo(DESKTOP_09[at]![2], 6);
      // A label to the right of its dot hangs by its left edge, one to the left by its right edge.
      expect(part.at.hang?.[0] ?? 'left').toBe(chip.side === 'right' ? 'left' : 'right');
      const drawn = renderToStaticMarkup(createElement(Fragment, null, part.content)).replace(/<[^>]+>/g, '\u0001').split('\u0001').filter((piece) => piece !== '');
      expect(drawn).toEqual([chip.words.name, chip.words.value, chip.note].filter((piece) => piece !== undefined));
      part.press!();
    }
    expect(pressed).toEqual(chips.map((chip) => chip.id));
    // The storm chip's label stands at the end of its 28 px leader.
    const storm = chips.find((chip) => chip.kind === 'storm')!;
    expect(storm.label.x - storm.dot.x).toBeCloseTo(CHIP_FROM_DOT.storm, 6);
  });
});

describe('a chip under the pointer (section 4, Chips; MOTION 9.6)', () => {
  it('shows its note while the app says the pointer is over it, and the chip that carries its note is the same drawing', () => {
    // Cloud: every city has its sky's word, the selected chip carries it and another keeps it for the pointer.
    const values = valuesOf(DESKTOP_09.map(([id]) => id));
    const input = inputOf('desktop', 'rain', DESKTOP_09);
    const chips = placeChips({ ...input, words: (id) => chipWords('cloud', id, values, input.kind(id), false) });
    const markup = (over: string | null, id: string): string => {
      const part = chipParts(chips, 'desktop', 1, (one) => one === over, () => undefined).find((one) => one.name === `chip:${id}`)!;
      return renderToStaticMarkup(createElement(Fragment, null, part.content));
    };
    expect(markup(null, 'chicago-il')).not.toContain('data-chip-note');
    expect(markup('chicago-il', 'chicago-il')).toContain('data-chip-note');
    expect(markup('chicago-il', 'phoenix-az')).not.toContain('data-chip-note');
    expect(markup('denver-co', 'denver-co')).toBe(markup(null, 'denver-co'));
    // The drawing asks the browser for no hover of its own.
    expect(markup('chicago-il', 'chicago-il')).not.toMatch(/onpointer|:hover/i);
  });

  it('the note opens with the hover the runtime tells of the chip and closes with it: the glass grows by the share, and no frame gains or loses a note whole', () => {
    // SEEN in a live page, Desktop Cloud, a mouse over Seattle (Dec 5, 2026, 11:03 AM MT): "Overcast" stood whole in the first frame
    // and left whole a beat after the mouse, the glass 62 px wider and narrower in one frame.
    expect(chipOver(null)).toBe(0);
    expect(chipOver(undefined)).toBe(0);
    expect(chipOver({ rimBrightness: 1 })).toBe(0);
    expect(chipOver({ rimBrightness: 1 + HOVER_RIM / 2 })).toBeCloseTo(0.5, 9);
    expect(chipOver({ rimBrightness: 1 + HOVER_RIM })).toBe(1);
    // The spring back to rest may pass under 1: never a share under 0.
    expect(chipOver({ rimBrightness: 0.99 })).toBe(0);
    const values = valuesOf(DESKTOP_09.map(([id]) => id));
    const input = inputOf('desktop', 'rain', DESKTOP_09);
    const chips = placeChips({ ...input, words: (id) => chipWords('cloud', id, values, input.kind(id), false) });
    const seattle = chips.find((chip) => chip.id === 'seattle-wa')!;
    const drawn = (share: number, id = 'seattle-wa'): string => renderToStaticMarkup(createElement(Fragment, null, chipParts(chips, 'desktop', 1, (one) => (one === id ? share : 0), () => undefined).find((one) => one.name === `chip:${id}`)!.content));
    const room = labelWidth('desktop', seattle.words, 'Overcast') - labelWidth('desktop', seattle.words, undefined);
    const noteOf = (markup: string): { width: number; margin: number; opacity: number } | null => {
      const found = /<span class="[^"]*" style="([^"]*)" data-chip-note="" data-chip-note-open="[\d.]+">Overcast<\/span>/.exec(markup);
      if (found === null) return null;
      const read = (name: string): number => Number(new RegExp(`(?:^|;)${name}:(-?[\\d.e-]+)`).exec(found[1]!)![1]);
      return { width: read('width'), margin: read('margin-left'), opacity: read('opacity') };
    };
    expect(drawn(0)).not.toContain('data-chip-note');
    let last = 0;
    for (const share of [0.02, 0.25, 0.5, 0.75, 0.98]) {
      const note = noteOf(drawn(share));
      expect(note, `${share}`).not.toBeNull();
      // What the label gains: the note's letters and its gap, by the share.
      expect(note!.width + note!.margin + 6, `${share}`).toBeCloseTo(room * share, 6);
      expect(note!.opacity, `${share}`).toBeCloseTo(share, 9);
      expect(note!.width + note!.margin + 6).toBeGreaterThan(last);
      last = note!.width + note!.margin + 6;
    }
    // Open: the note as the selected chip carries its own, at its own width.
    expect(drawn(1)).toContain('data-chip-note="">Overcast</span>');
    expect(drawn(1)).not.toContain('data-chip-note-open');
    // A chip that carries its note is the same drawing at every share, and a share past 1 is 1.
    expect(drawn(0.5, 'denver-co')).toBe(drawn(0, 'denver-co'));
    expect(drawn(3)).toBe(drawn(1));
  });
});

describe('moving the map (section 4): the chips are worked out again when the view has rested half a beat, and change by a fade', () => {
  // Desktop 11's dots, and the same land moved 40 px left with Omaha come into the frame's room: Denver's note must give way to it.
  const before: Dots = DESKTOP_11.filter(([id]) => id !== 'omaha-ne');
  const moved = (by: number): Dots => DESKTOP_11.map(([id, x, y]) => [id, x - by, y] as const);
  const BEAT = 1 / 4;
  const forms = (chips: readonly PlacedChip[]): string[] => shown(chips);

  it('keeps the placing while the view moves, each chip on its dot; places again half a beat after the last change', () => {
    const first = chipsNow(null, inputOf('desktop', 'wind', before), 'k', '', 10);
    expect(first.fade.share).toBe(1);
    expect(forms(first.chips)[0]).toBe('Denver 9 mph Gusts 17');
    // The view moves on two frames: no chip for Omaha yet, Denver keeps its note, every dot is on its point.
    const one = chipsNow(first.held, inputOf('desktop', 'wind', moved(20)), 'k', 'a', 10.01);
    const two = chipsNow(one.held, inputOf('desktop', 'wind', moved(40)), 'k', 'b', 10.02);
    expect(forms(two.chips)).toEqual(forms(first.chips));
    for (const chip of two.chips) expect(chip.dot.x).toBeCloseTo(moved(40).find(([id]) => id === chip.id)![1], 6);
    expect(two.fade.share).toBe(1);
    // It rests: a moment short of half a beat nothing changes; at half a beat the chips are placed again.
    const short = chipsNow(two.held, inputOf('desktop', 'wind', moved(40)), 'k', 'b', 10.02 + (CHIP_REST_BEATS - 0.01) * BEAT);
    expect(forms(short.chips)).toEqual(forms(first.chips));
    const rested = chipsNow(short.held, inputOf('desktop', 'wind', moved(40)), 'k', 'b', 10.02 + CHIP_REST_BEATS * BEAT);
    expect(forms(rested.chips)).toContain('Omaha 21 mph');
    expect(forms(rested.chips)[0]).toBe('Denver 9 mph');
    // What differs changes by a fade: Omaha and Denver's shorter label come; Denver's label with its note leaves,
    // and so does Los Angeles, whose label to the left of its dot no longer keeps the margin.
    expect(rested.fade.share).toBe(0);
    expect([...rested.fade.fresh].sort()).toEqual(['denver-co', 'omaha-ne']);
    expect(forms(rested.fade.leaving)).toEqual(['Denver 9 mph Gusts 17', 'Los Angeles 8 mph (left)']);
    const half = chipsNow(rested.held, inputOf('desktop', 'wind', moved(40)), 'k', 'b', 10.02 + (CHIP_REST_BEATS + CHIP_FADE_BEATS / 2) * BEAT);
    expect(half.fade.share).toBeCloseTo(0.5, 6);
    const done = chipsNow(half.held, inputOf('desktop', 'wind', moved(40)), 'k', 'b', 10.02 + (CHIP_REST_BEATS + CHIP_FADE_BEATS) * BEAT);
    expect(done.fade).toEqual({ share: 1, fresh: [], leaving: [] });
    expect(forms(done.chips)).toEqual(forms(rested.chips));
    // The same step taken twice gives the same state: a frame drawn again changes nothing.
    expect(chipsNow(rested.held, inputOf('desktop', 'wind', moved(40)), 'k', 'b', 10.02 + CHIP_REST_BEATS * BEAT).held).toEqual(rested.held);
  });

  it('a held chip thins as the move carries it over the margin line or onto a box it keeps out of, and is gone before it lies there', () => {
    const input = inputOf('desktop', 'wind', before);
    const first = chipsNow(null, input, 'k', '', 5);
    // What a placing sets is whole: held where it was placed, no chip has thinned.
    for (const chip of heldChips(input, first.held.forms)) expect(chip.shown, chip.id).toBeUndefined();
    expect(heldChips(input, first.held.forms).map((chip) => chip.id)).toEqual(first.chips.map((chip) => chip.id));
    // One chip carried to the right, step by step: whole to the margin line, thinner past it, gone at CHIP_HELD_OVER.
    const one = first.chips.find((chip) => chip.side === 'right')!;
    const edge = input.within.x + input.within.width;
    const carried = (over: number): PlacedChip | undefined => {
      const dx = edge + over - (one.body.x + one.body.width);
      const at: ChipsInput = { ...input, keepOut: [], points: input.points.map((point) => (point.id === one.id ? { ...point, x: point.x + dx } : point)) };
      return heldChips(at, first.held.forms).find((chip) => chip.id === one.id);
    };
    expect(carried(0)!.shown).toBeUndefined();
    expect(carried(6)!.shown).toBeCloseTo(1 - 6 / CHIP_HELD_OVER, 6);
    expect(carried(18)!.shown).toBeCloseTo(1 - 18 / CHIP_HELD_OVER, 6);
    expect(carried(CHIP_HELD_OVER)).toBeUndefined();
    expect(carried(248)).toBeUndefined();
    // The same chip with a box brought to it from below (the hours bar under Dallas): whole CHIP_CLEAR off, half at half, gone at touch.
    const under = (gap: number): PlacedChip | undefined =>
      heldChips({ ...input, keepOut: [{ x: one.body.x - 40, y: one.body.y + one.body.height + gap, width: 400, height: 56 }] }, first.held.forms).find((chip) => chip.id === one.id);
    expect(under(CHIP_CLEAR)!.shown).toBeUndefined();
    expect(under(CHIP_CLEAR / 2)!.shown).toBeCloseTo(0.5, 6);
    expect(under(0)).toBeUndefined();
    expect(under(-20)).toBeUndefined();
    expect(heldShown(input, one.body)).toBe(1);
    // A chip that leaves by the fade after a rest thins the same way where it stands.
    const html = (chip: PlacedChip): string => renderToStaticMarkup(createElement('div', null, ...chipParts([chip], 'desktop', 1, () => false, () => undefined).map((part) => createElement('div', { key: part.name }, part.content))));
    expect(html({ ...one, shown: 0.25 })).toContain('data-chip-fade="0.25"');
    expect(html(one)).not.toContain('data-chip-fade');
  });

  it('a chip whose dot leaves the frame while the view moves is left out; another layer, step, place or frame places at once with no fade', () => {
    const first = chipsNow(null, inputOf('desktop', 'wind', before), 'k', '', 3);
    const gone = inputOf('desktop', 'wind', before);
    const away: ChipsInput = { ...gone, points: gone.points.map((point) => (point.id === 'seattle-wa' ? { ...point, inFrame: false } : point)) };
    const moving = chipsNow(first.held, away, 'k', 'a', 3.01);
    expect(moving.chips.map((chip) => chip.id)).toEqual(first.chips.map((chip) => chip.id).filter((id) => id !== 'seattle-wa'));
    const other = chipsNow(moving.held, inputOf('desktop', 'wind', moved(40)), 'another', 'a', 3.02);
    expect(forms(other.chips)).toContain('Omaha 21 mph');
    expect(other.fade.share).toBe(1);
    expect(other.held.movedAt).toBeNull();
  });

  it('in a fade the chips that come stand at its share over the forms that leave, which are drawn and never pressed or read aloud', () => {
    const first = chipsNow(null, inputOf('desktop', 'wind', before), 'k', '', 0);
    const move = chipsNow(first.held, inputOf('desktop', 'wind', moved(40)), 'k', 'b', 0.01);
    const rested = chipsNow(move.held, inputOf('desktop', 'wind', moved(40)), 'k', 'b', 0.01 + CHIP_REST_BEATS * BEAT);
    const quarter = chipsNow(rested.held, inputOf('desktop', 'wind', moved(40)), 'k', 'b', 0.01 + (CHIP_REST_BEATS + CHIP_FADE_BEATS / 4) * BEAT);
    const parts = chipParts(quarter.chips, 'desktop', 1, () => false, () => undefined, quarter.fade);
    const markup = (name: string): string => renderToStaticMarkup(createElement(Fragment, null, parts.find((part) => part.name === name)!.content));
    expect(parts[0]!.name).toBe('own:chip-leaving:denver-co');
    expect(parts[0]!.press).toBeUndefined();
    expect(parts[0]!.spoken).toBeUndefined();
    expect(parts[0]!.group).toBeUndefined();
    expect(markup('own:chip-leaving:denver-co')).toContain('aria-hidden="true"');
    expect(markup('own:chip-leaving:denver-co')).toContain('opacity:0.75');
    expect(markup('own:chip-leaving:denver-co')).toContain('Gusts 17');
    expect(markup('chip:denver-co')).toContain('opacity:0.25');
    expect(markup('chip:denver-co')).not.toContain('Gusts 17');
    expect(markup('chip:omaha-ne')).toContain('data-chip-fade="0.25"');
    expect(markup('chip:atlanta-ga')).not.toContain('opacity');
    // With no fade the parts are the chips alone.
    expect(chipParts(quarter.chips, 'desktop', 1, () => false, () => undefined).map((part) => part.name)).toEqual(quarter.chips.map((chip) => `chip:${chip.id}`));
  });
});

describe('the dots\' swell (MOTION 11, City chips)', () => {
  const motion = (bars: number, reduced = false) => ({ bars, reduced, seed: 20260618 });

  it('the chosen chip\'s dot swells on beat 1 of each bar and is at rest for the other three beats', () => {
    expect(chipSwell('denver-co', true, motion(7))).toBe(0);
    expect(chipSwell('denver-co', true, motion(7 + CHIP_SWELL.beats / 8))).toBeCloseTo(1, 6);
    expect(chipSwell('denver-co', true, motion(7 + CHIP_SWELL.beats / 16))).toBeCloseTo(0.5, 6);
    for (const beat of [1, 1.5, 2, 3, 3.99]) expect(chipSwell('denver-co', true, motion(7 + beat / 4)), `beat ${beat}`).toBe(0);
  });

  it('every other chip\'s dot swells once a bar from its own seeded start, the same one bar later', () => {
    const starts = new Set<number>();
    for (const id of ['atlanta-ga', 'phoenix-az', 'chicago-il', 'new-york-ny', 'seattle-wa']) {
      const swollen: number[] = [];
      for (let step = 0; step < 64; step += 1) swollen.push(chipSwell(id, false, motion(3 + step / 64)));
      // One swell a bar: one run of frames above rest, a quarter of the bar long.
      const runs = swollen.filter((now, at) => now > 0 && !(swollen[(at + 63) % 64]! > 0)).length;
      expect(runs, id).toBe(1);
      expect(swollen.filter((now) => now > 0).length, id).toBeGreaterThanOrEqual(15);
      expect(swollen.filter((now) => now > 0).length, id).toBeLessThanOrEqual(16);
      starts.add(swollen.findIndex((now, at) => now > 0 && !(swollen[(at + 63) % 64]! > 0)));
      for (let step = 0; step < 64; step += 7) expect(chipSwell(id, false, motion(4 + step / 64))).toBeCloseTo(swollen[step]!, 9);
      // Not the chosen chip's start, and never moved by being chosen or not elsewhere.
      expect(chipSwell(id, false, motion(3))).toBe(chipSwell(id, false, motion(11)));
    }
    expect(starts.size).toBeGreaterThanOrEqual(4);
  });

  it('with reduced motion the dots swell once a loop', () => {
    const loop = 2;
    const swollen: number[] = [];
    for (let step = 0; step < 128; step += 1) swollen.push(chipSwell('denver-co', true, motion(6 + (step * loop) / 128, true)));
    expect(swollen.filter((now, at) => now > 0 && !(swollen[(at + 127) % 128]! > 0)).length).toBe(1);
    expect(chipSwell('denver-co', true, motion(6 + 1, true))).toBe(0);
    expect(chipSwell('denver-co', true, motion(6 + CHIP_SWELL.beats / 8, true))).toBeCloseTo(1, 6);
  });

  it('is drawn on the dot alone: the dot grows about its middle, the label and the part\'s place stay', () => {
    const chips = place('desktop', 'rain', DESKTOP_09);
    const still = chipParts(chips, 'desktop', 1, () => false, () => undefined, undefined, motion(7));
    const swollen = chipParts(chips, 'desktop', 1, () => false, () => undefined, undefined, motion(7 + CHIP_SWELL.beats / 8));
    const markup = (parts: typeof still): string => renderToStaticMarkup(createElement(Fragment, null, parts[0]!.content));
    expect(markup(still)).not.toContain('scale(');
    expect(markup(swollen)).toContain(`transform:scale(${1 + CHIP_SWELL.by})`);
    expect(markup(swollen)).toContain('data-chip-swell="1"');
    expect(markup(swollen).replace(/;transform:scale\([0-9.]+\)/, '').replace(' data-chip-swell="1"', '')).toBe(markup(still));
    expect(swollen.map((part) => part.at)).toEqual(still.map((part) => part.at));
  });
});

describe('the legend under the line on a phone (iPhone 09 to 12; DATA 3.11 lines of other days)', () => {
  const phone = frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 });
  const ONE_LINE = ['Moving east at 18 mph. Rain ends in Denver by 10 PM.', 'Strongest east of Denver. 12 mph in Albuquerque.', '96° in El Paso. Cooler behind the rain in Denver.', 'Overcast north of Boise. Clear south of Albuquerque.'];
  const TWO_LINES = 'South at 21 mph in Omaha. Gusts to 70 mph near Atlanta.';

  it('the pictures\' own lines take one line of the 353 px and the legend stands at the pictures\' 232', () => {
    for (const line of ONE_LINE) {
      expect(linesIn(line, 13, 500, 353), line).toBe(1);
      expect(mapBlockPlaces(phone, { line }).legend.y).toBe(232);
    }
    expect(mapBlockPlaces(phone).legend.y).toBe(232);
  });

  it('a line of two lines moves the legend, and the box the chips keep clear of, down by one line of it', () => {
    expect(linesIn(TWO_LINES, 13, 500, 353)).toBe(2);
    const drop = 13 * MAP_LINE_PITCH;
    expect(mapBlockPlaces(phone, { line: TWO_LINES }).legend.y).toBeCloseTo(232 + drop, 6);
    const legendOf = (line: string) => chipRoom(phone, { title: 'Mountain West', headline: 'Wind across the Plains.', line }).keepOut[2]!;
    expect(legendOf(TWO_LINES).y - legendOf(ONE_LINE[1]!).y).toBeCloseTo(drop, 6);
    // The line's own foot stays above the legend: the line starts 77.4 under the block's top at 124.
    expect(124 + 77.4 + 2 * drop).toBeLessThan(232 + drop);
  });

  it('a narrower phone wraps sooner, and Desktop, iPad and Short never move their legend', () => {
    const narrow = frameLayout(320, 640, { top: 20, right: 0, bottom: 0, left: 0 });
    expect(mapBlockPlaces(narrow, { line: ONE_LINE[0] }).legend.y).toBeGreaterThan(232);
    for (const [W, H] of [[1408, 792], [1194, 834], [667, 375]] as const) {
      const frame = frameLayout(W, H);
      expect(mapBlockPlaces(frame, { line: TWO_LINES }).legend.y).toBe(mapBlockPlaces(frame).legend.y);
    }
  });

  it('counts by whole words and never less than one line', () => {
    expect(linesIn('', 13, 500, 353)).toBe(1);
    expect(linesIn('Overcast', 13, 500, 10)).toBe(1);
    expect(linesIn('one two three', 13, 500, 30)).toBe(3);
  });
});

// The chips of the twelve approved Map pictures (Desktop, iPad and iPhone 09 to 12), read from their drawings:
// a city's id, its dot's middle in CSS px of the reference frame, and the chip as the picture shows it. The
// chosen chip stands first, then the storm's city, then the headline's (Omaha), as the values list them.
const PICTURES: Record<string, readonly (readonly [string, number, number, string])[]> = {
  'desktop:rain': [['denver-co', 533.2, 404.5, 'Denver 64° Light rain'], ['atlanta-ga', 961.5, 502.1, 'Atlanta 79° Thunderstorms until 11 PM EDT'], ['phoenix-az', 354.1, 497.9, 'Phoenix 103°'], ['chicago-il', 860.7, 371.3, 'Chicago 77°'], ['new-york-ny', 1113.6, 364.3, 'New York 75°'], ['seattle-wa', 293.5, 255.9, 'Seattle 63°'], ['miami-fl', 1114.6, 642.0, 'Miami 83°'], ['dallas-tx', 688.6, 530.1, 'Dallas 93°'], ['los-angeles-ca', 231.3, 469.9, 'Los Angeles 70° (left)'], ['san-francisco-ca', 191.0, 395.8, 'San Francisco 59°'], ['minneapolis-mn', 753.6, 327.8, 'Minneapolis 74°']],
  'desktop:temperature': [['denver-co', 532.7, 407.1, 'Denver 64° Feels like 62°'], ['atlanta-ga', 960.8, 507.9, 'Atlanta 79°'], ['phoenix-az', 353.7, 503.6, 'Phoenix 103°'], ['chicago-il', 860.1, 372.8, 'Chicago 77°'], ['new-york-ny', 1112.8, 365.6, 'New York 75°'], ['seattle-wa', 293.2, 253.5, 'Seattle 63°'], ['miami-fl', 1113.8, 652.4, 'Miami 83°'], ['dallas-tx', 688.0, 536.9, 'Dallas 93°'], ['los-angeles-ca', 231.0, 474.6, 'Los Angeles 70° (left)'], ['san-francisco-ca', 190.7, 398.1, 'San Francisco 59°'], ['minneapolis-mn', 753.1, 327.8, 'Minneapolis 74°']],
  'desktop:wind': [['denver-co', 532.6, 403.2, 'Denver 9 mph'], ['atlanta-ga', 960.0, 500.1, 'Atlanta 18 mph Gusts 70'], ['omaha-ne', 707.0, 384.1, 'Omaha 21 mph'], ['phoenix-az', 353.9, 495.9, 'Phoenix 7 mph'], ['chicago-il', 859.4, 370.2, 'Chicago 15 mph'], ['new-york-ny', 1111.7, 363.2, 'New York 9 mph'], ['seattle-wa', 293.4, 255.5, 'Seattle 6 mph'], ['miami-fl', 1112.7, 639.0, 'Miami 10 mph'], ['dallas-tx', 687.7, 527.9, 'Dallas 16 mph'], ['los-angeles-ca', 231.4, 468.1, 'Los Angeles 8 mph (left)'], ['san-francisco-ca', 191.2, 394.5, 'San Francisco 14 mph'], ['minneapolis-mn', 752.6, 327.0, 'Minneapolis 12 mph']],
  'desktop:cloud': [['denver-co', 533.7, 402.8, 'Denver 70% Mostly cloudy'], ['atlanta-ga', 961.7, 499.9, 'Atlanta 96%'], ['phoenix-az', 354.9, 495.8, 'Phoenix 0%'], ['chicago-il', 861.0, 369.7, 'Chicago 100%'], ['new-york-ny', 1113.7, 362.8, 'New York 30%'], ['seattle-wa', 294.3, 254.9, 'Seattle 100%'], ['miami-fl', 1114.6, 639.1, 'Miami 10%'], ['dallas-tx', 689.0, 527.8, 'Dallas 10%'], ['los-angeles-ca', 232.2, 467.8, 'Los Angeles 5% (left)'], ['san-francisco-ca', 191.9, 394.2, 'San Francisco 35%'], ['minneapolis-mn', 754.0, 326.4, 'Minneapolis 40%']],
  'ipad:rain': [['denver-co', 449.6, 438.2, 'Denver 64° Light rain'], ['atlanta-ga', 887.8, 536.0, 'Atlanta 79° Thunderstorms'], ['phoenix-az', 273.2, 531.8, 'Phoenix 103°'], ['chicago-il', 777.4, 404.6, 'Chicago 77°'], ['new-york-ny', 1030.9, 397.5, 'New York 75°'], ['seattle-wa', 205.3, 286.5, 'Seattle 63°'], ['miami-fl', 1023.3, 673.5, 'Miami 83°'], ['dallas-tx', 605.1, 563.8, 'Dallas 93°'], ['san-francisco-ca', 107.3, 429.5, 'San Francisco 59°'], ['minneapolis-mn', 670.2, 360.4, 'Minneapolis 74°']],
  'ipad:temperature': [['denver-co', 440.5, 423.6, 'Denver 64° Feels like 62°'], ['atlanta-ga', 864.9, 524.0, 'Atlanta 79°'], ['phoenix-az', 264.8, 519.7, 'Phoenix 103°'], ['chicago-il', 766.9, 389.1, 'Chicago 77°'], ['new-york-ny', 1019.4, 381.8, 'New York 75°'], ['seattle-wa', 197.2, 267.8, 'Seattle 63°'], ['miami-fl', 1011.8, 665.2, 'Miami 83°'], ['dallas-tx', 595.3, 552.5, 'Dallas 93°'], ['san-francisco-ca', 99.6, 414.6, 'San Francisco 59°'], ['minneapolis-mn', 660.2, 343.6, 'Minneapolis 74°']],
  'ipad:wind': [['denver-co', 435.6, 422.0, 'Denver 9 mph'], ['atlanta-ga', 865.9, 520.3, 'Atlanta 18 mph Gusts 70'], ['omaha-ne', 612.0, 402.4, 'Omaha 21 mph'], ['phoenix-az', 257.6, 516.1, 'Phoenix 7 mph'], ['new-york-ny', 1022.5, 381.0, 'New York 9 mph (left)'], ['seattle-wa', 189.0, 269.2, 'Seattle 6 mph'], ['miami-fl', 1014.8, 658.7, 'Miami 10 mph'], ['dallas-tx', 592.6, 548.3, 'Dallas 16 mph'], ['san-francisco-ca', 90.1, 413.1, 'San Francisco 14 mph'], ['minneapolis-mn', 658.4, 343.6, 'Minneapolis 12 mph']],
  'ipad:cloud': [['denver-co', 445.9, 434.3, 'Denver 70% Mostly cloudy'], ['atlanta-ga', 866.9, 530.8, 'Atlanta 96%'], ['phoenix-az', 271.7, 526.7, 'Phoenix 0%'], ['chicago-il', 769.7, 401.1, 'Chicago 100%'], ['new-york-ny', 1020.1, 394.1, 'New York 30%'], ['seattle-wa', 204.6, 284.4, 'Seattle 100%'], ['miami-fl', 1012.6, 666.6, 'Miami 10%'], ['dallas-tx', 599.5, 558.2, 'Dallas 10%'], ['san-francisco-ca', 107.9, 425.6, 'San Francisco 35%'], ['minneapolis-mn', 663.9, 357.4, 'Minneapolis 40%']],
  'iphone:rain': [['denver-co', 197.0, 438.4, 'Denver 64° Light rain'], ['albuquerque-nm', 156.1, 505.8, 'Albuquerque 85°'], ['el-paso-tx', 148.3, 561.2, 'El Paso 96°']],
  'iphone:temperature': [['denver-co', 196.7, 438.2, 'Denver 64°'], ['albuquerque-nm', 156.5, 505.6, 'Albuquerque 85°'], ['boise-id', 46.2, 371.6, 'Boise 82°'], ['el-paso-tx', 148.9, 561.0, 'El Paso 96°']],
  'iphone:wind': [['denver-co', 197.5, 437.1, 'Denver 9 mph Gusts 17'], ['albuquerque-nm', 157.4, 503.9, 'Albuquerque 12 mph'], ['boise-id', 47.3, 371.1, 'Boise 8 mph'], ['el-paso-tx', 149.8, 558.9, 'El Paso 11 mph']],
  'iphone:cloud': [['denver-co', 197.4, 438.0, 'Denver 70%'], ['albuquerque-nm', 157.2, 505.6, 'Albuquerque 10%'], ['boise-id', 46.7, 371.3, 'Boise 30%'], ['el-paso-tx', 149.5, 561.1, 'El Paso 0%']],
};
const PICTURE_BLOCKS: Record<'wide' | 'iphone', Record<Layer, { headline: string; line: string }>> = {
  wide: {
    rain: { headline: 'Storms over Atlanta.', line: 'Thunderstorms until 11 PM EDT.' },
    temperature: { headline: 'Heat in the Southwest.', line: '103° in Phoenix. Cooler behind the rain in Denver.' },
    wind: { headline: 'Wind across the Plains.', line: 'South at 21 mph in Omaha. Gusts to 70 mph near Atlanta.' },
    cloud: { headline: 'Cloud over the Great Lakes.', line: 'Overcast in Chicago and Seattle. Storm cloud over Atlanta.' },
  },
  iphone: {
    rain: { headline: 'Rain over the Front Range.', line: 'Moving east at 18 mph. Rain ends in Denver by 10 PM.' },
    temperature: { headline: 'Heat in the Southwest.', line: '96° in El Paso. Cooler behind the rain in Denver.' },
    wind: { headline: 'Wind across the Plains.', line: 'Strongest east of Denver. 12 mph in Albuquerque.' },
    cloud: { headline: 'Cloud over the Northwest.', line: 'Overcast north of Boise. Clear south of Albuquerque.' },
  },
};

function picture(key: string, moved: (id: string) => readonly [number, number] = () => [0, 0]): PlacedChip[] {
  const [layout, layer] = key.split(':') as [Layout, Layer];
  const dots = PICTURES[key]!;
  const [W, H] = FRAMES[layout];
  const frame = frameLayout(W, H, layout === 'iphone' ? { top: 54, right: 0, bottom: 22, left: 0 } : undefined);
  const values = valuesOf(dots.map(([id]) => id));
  const warned = stormCity(values);
  const kind = (id: string): ChipKind => (id === 'denver-co' ? 'selected' : id === warned && layer === 'rain' ? 'storm' : 'plain');
  const points: ChipPoint[] = dots.map(([id, x, y]) => ({ id, x: x + moved(id)[0], y: y + moved(id)[1], inFrame: true }));
  const blocks = PICTURE_BLOCKS[layout === 'iphone' ? 'iphone' : 'wide'][layer];
  const room = chipRoom(frame, { title: layout === 'iphone' ? 'Mountain West' : 'United States', ...blocks, date: 'Thursday, June 18', stamp: 'NOW · 7:42 PM' });
  return placeChips({ layout, scale: 1, points, words: (id) => chipWords(layer, id, values, kind(id), id === warned), kind, ...room });
}

describe('the iPad Map as the stage stands it (R24: a chip changes side before a chip is left out)', () => {
  // The dots of the ten cities of iPad 12 as the live stage places them, CSS px, read from the built app at frame 600:
  // one view for all four layers, New York's dot 14 px right of the picture's, so its label has no room on the right.
  const LIVE: Record<string, readonly [number, number]> = {'denver-co': [449.9, 438.7], 'atlanta-ga': [881.4, 535.8], 'chicago-il': [779.4, 405], 'seattle-wa': [204.6, 286.1], 'phoenix-az': [272.9, 532], 'new-york-ny': [1034.3, 397.9], 'miami-fl': [1018.5, 672], 'dallas-tx': [604.3, 563.7], 'san-francisco-ca': [106.5, 430], 'minneapolis-mn': [672.5, 360.6]};
  const moved = (id: string): readonly [number, number] => {
    const at = PICTURES['ipad:cloud']!.find((chip) => chip[0] === id)!;
    return [LIVE[id]![0] - at[1], LIVE[id]![1] - at[2]];
  };

  it('draws all ten cities of iPad 12, New York among them: Chicago turns to the left of its dot', () => {
    const chips = picture('ipad:cloud', moved);
    expect(chips.map((chip) => chip.id)).toEqual(PICTURES['ipad:cloud']!.map((chip) => chip[0]));
    expect(chips.find((chip) => chip.id === 'chicago-il')!.side).toBe('left');
    expect(chips.find((chip) => chip.id === 'new-york-ny')!.side).toBe('left');
    // Every other chip stands on the picture's side.
    expect(shown(chips.filter((chip) => chip.id !== 'chicago-il' && chip.id !== 'new-york-ny'))).toEqual(PICTURES['ipad:cloud']!.filter((chip) => chip[0] !== 'chicago-il' && chip[0] !== 'new-york-ny').map((chip) => chip[3]));
    for (const chip of chips) for (const other of chips) if (chip !== other) expect(boxGap(chip.body, other.body), `${chip.id} ${other.id}`).toBeGreaterThanOrEqual(CHIP_CLEAR);
  });
});

describe('the twelve approved Map pictures (D159, D170)', () => {
  for (const key of Object.keys(PICTURES)) {
    it(`${key}: every chip of the picture stands on the picture's side with the picture's words`, () => {
      expect(shown(picture(key))).toEqual(PICTURES[key]!.map((chip) => chip[3]));
    });
  }
});
