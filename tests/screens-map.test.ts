// The Map (kit/spec/SCREENS.md, section 4, screens 9 to 12): its type and its
// controls on the three layouts, the words of the four layers, the hours of
// the time bar, play (R27) and the title that follows the view (R22).
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues } from '../src/data/load';
import { copy } from '../src/ui/copy';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenPart, ScreenProps, Value, Values } from '../src/ui/screens/contract';
import { dayRuns, KNOB_SWELL, LEGEND_UNIT_GAP, knobSwell, legendLabels, mapSpoken, mapTitle, playStep, rainFile, regionAt, regionOfState, stampWords, stepSpoken, trackPaint, writeHourOfDay } from '../src/ui/screens/group3/map';
import { balancedLines, sentenceLines } from '../src/ui/screens/group3/chipRoom';
import { MAP_PLACES } from '../src/ui/screens/group3/mapPlaces';
import map from '../src/ui/screens/map';
import { loadConfig } from '../src/core/config';
import { loopBars } from '../src/motion/clock';
import { mapCityPoints } from '../src/scenes/map/chips';
import { CHIP_DOT } from '../src/ui/screens/group3/chips';
import { diskSet, SHOWCASE } from './dataSet';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852], glance: [300, 300] } as const;
const REFERENCE = ['desktop', 'ipad', 'iphone'] as const;
const LAYERS = ['rain', 'temperature', 'wind', 'cloud'] as const;

let day: Values;
beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co');
});

const value = (text: string, raw: Value['raw'] = text): Value => ({ text, spoken: text, raw });
const withValues = (values: Values, more: Record<string, Value | undefined>): Values => ({ ...values, get: (name: string) => (name in more ? more[name] : values.get(name as never)), count: (of: never) => values.count(of), ids: (of: never) => values.ids(of) }) as unknown as Values;

function props(size: readonly [number, number], values: Values, address: Record<string, unknown> = {}, set: unknown[] = [], state: Partial<ScreenProps['state']> = {}): ScreenProps {
  const never = () => undefined;
  return {
    frame: frameLayout(size[0], size[1]),
    address: { route: 'map', place: 'denver-co', layer: 'rain', view: null, step: 0, ...address },
    nav: { go: never, set: (change: unknown) => set.push(change), back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false, ...state },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}

const html = (part: ScreenPart | undefined): string => (part === undefined ? '' : renderToStaticMarkup(part.content as ReactElement));
const textOf = (part: ScreenPart | undefined): string => html(part).replace(/<[^>]+>/g, '\u0001').replace(/\u0001+/g, '|').replace(/^\||\|$/g, '');
const named = (parts: ScreenPart[], name: string): ScreenPart | undefined => parts.find((p) => p.name === name);
const words = (values: Values): Values => withValues(values, { 'map.headline': value('Storms over Atlanta.'), 'map.line': value('Thunderstorms until 11 PM EDT.') });

describe('The Map', () => {
  it('Desktop 11: the unit after the legend\'s last number is the label\'s own type, written as it is, 4 px after "30"', () => {
    // MEASURED on approved Desktop 11: "mph" at 12 px, weight 600, 85% white, at x 200.4 after "30"; as the unit role (13 px, 500, 74%) it stood 1.8 px left.
    for (const layout of REFERENCE) {
      const legend = html(named(map.parts(props(FRAMES[layout], words(day), { layer: 'wind' })), 'own:legend'));
      const unit = /<span style="([^"]*)" data-legend-unit="">mph<\/span>/.exec(legend);
      expect(unit, layout).not.toBeNull();
      expect(unit![1], layout).toContain('text-transform:none');
      expect(unit![1], layout).toContain('letter-spacing:0');
      expect(unit![1], layout).toMatch(/margin-left:[\d.]+px/);
      expect(legend, layout).toMatch(/class="[^"]*label[^"]*"[^>]*data-legend-label="right">30<span/);
    }
    expect(LEGEND_UNIT_GAP).toBe(4);
  });

  it('is no longer a stand-in', () => {
    expect(map.standIn).toBe(false);
  });

  it.each(REFERENCE)('gives the title block, the layer row, the legend, the headline block and the time bar on %s', (layout) => {
    const parts = map.parts(props(FRAMES[layout], words(day)));
    expect(parts.map((p) => p.name).filter((name) => !name.startsWith('chip:') && !name.startsWith('own:storm-pointer:')).sort()).toEqual(['headline', 'layer-row', 'own:legend', 'place', 'time-bar']);
    expect(parts.filter((p) => p.title).map((p) => p.name)).toEqual(['headline']);
    expect(html(named(parts, 'headline'))).toContain(`>${copy.screen.map}</h1>`);
    const at = MAP_PLACES[layout];
    expect([named(parts, 'layer-row')!.at.x, named(parts, 'layer-row')!.at.y]).toEqual([at.row.left, at.row.top]);
    expect([named(parts, 'own:legend')!.at.x, named(parts, 'own:legend')!.at.y]).toEqual([at.legend.left, at.legend.top]);
    expect(named(parts, 'time-bar')!.at).toMatchObject({ x: at.bar.left, y: at.bar.top, width: at.bar.width, height: at.bar.height });
  });

  it('stands where section 4 says', () => {
    expect(MAP_PLACES.desktop).toMatchObject({ row: { left: 50, top: 116 }, legend: { left: 50, top: 158, width: 176 }, bar: { left: 540, width: 818, height: 56 } });
    expect(MAP_PLACES.ipad).toMatchObject({ row: { left: 44, top: 110 }, legend: { left: 44, top: 152, width: 176 }, bar: { left: 540, width: 610, height: 56 } });
    expect(MAP_PLACES.iphone).toMatchObject({ title: { left: 20, top: 60 }, row: { left: 20, top: 676 }, legend: { left: 20, top: 232, width: 150 }, headline: { left: 20, top: 124, width: 353 }, bar: { left: 20, top: 714, width: 353, height: 52 } });
    // Desktop and iPad: the bar's foot and the headline block's foot stand at the margin.
    expect(MAP_PLACES.desktop.bar.top + 56).toBe(792 - 50);
    expect(MAP_PLACES.ipad.bar.top + 56).toBe(834 - 44);
  });

  it('writes the stamp, the headline and the line at step 0, and only the forecast stamp away from it', () => {
    const now = textOf(named(map.parts(props(FRAMES.desktop, words(day))), 'headline'));
    expect(now).toBe(`${copy.screen.map}|NOW · 7:42 PM|Storms over Atlanta.|Thunderstorms until 11 PM EDT.`);
    const later = textOf(named(map.parts(props(FRAMES.desktop, words(day), { step: 6 })), 'headline'));
    expect(later).toBe(`${copy.screen.map}|FORECAST · FRI 2 AM`);
  });

  it('hides a headline or a line that has no value, and draws no dash in its place', () => {
    const text = textOf(named(map.parts(props(FRAMES.iphone, withValues(day, { 'map.headline': undefined, 'map.line': undefined }))), 'headline'));
    expect(text).toBe(`${copy.screen.map}|NOW · 7:42 PM`);
  });

  it('puts the words of a state where the headline goes', () => {
    const text = textOf(named(map.parts(props(FRAMES.desktop, words(day), {}, [], { name: 'first-open', words: ['Reading the sky'], slot: 'headline', bare: true })), 'headline'));
    expect(text).toBe(`${copy.screen.map}|Reading the sky`);
    expect(html(named(map.parts(props(FRAMES.desktop, words(day), {}, [], { name: 'first-open', words: ['Reading the sky'], slot: 'headline', bare: true })), 'headline')).match(/data-state-words="headline"/g)).toHaveLength(1);
    expect(html(named(map.parts(props(FRAMES.desktop, words(day))), 'headline'))).not.toContain('data-state-words');
  });

  it('names the view: the lower 48 on Desktop and iPad, the region round the place on iPhone (R22)', () => {
    expect(textOf(named(map.parts(props(FRAMES.desktop, day)), 'place'))).toBe('United States|Thursday, June 18');
    expect(textOf(named(map.parts(props(FRAMES.iphone, day)), 'place'))).toBe('Mountain West|Thursday, June 18');
    expect(mapTitle('39.74,-104.99,62', true, undefined)).toBe('United States');
    expect(mapTitle('39.74,-104.99,40', false, undefined)).toBe('United States');
    expect(mapTitle('33.75,-84.39,20', false, undefined)).toBe('Southeast');
    expect(mapTitle(null, true, value('Hawaii', 'HI'))).toBe('United States');
  });

  it('puts every point of the lower 48 in exactly one region, Mountain West from Boise to El Paso (R22)', () => {
    const names = Object.keys(copy.mapTitle.region);
    for (let lat = 24; lat <= 50; lat += 0.5) for (let lon = -125; lon <= -66; lon += 0.5) expect(names).toContain(regionAt(lat, lon));
    expect(regionAt(43.62, -116.2)).toBe('mountainWest');
    expect(regionAt(31.76, -106.49)).toBe('mountainWest');
    expect(regionAt(39.74, -104.99)).toBe('mountainWest');
    expect(regionAt(47.61, -122.33)).toBe('northwest');
    expect(regionAt(34.05, -118.24)).toBe('california');
    expect(regionAt(41.26, -95.93)).toBe('northernPlains');
    expect(regionAt(32.78, -96.8)).toBe('southernPlains');
    expect(regionAt(41.88, -87.63)).toBe('greatLakes');
    expect(regionAt(40.71, -74.01)).toBe('northeast');
    expect(regionAt(25.76, -80.19)).toBe('southeast');
    expect(regionOfState('CO')).toBe('mountainWest');
    // The 48 states and the District: each lies in one region.
    const codes = 'AL AZ AR CA CO CT DE DC FL GA ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
    expect(codes).toHaveLength(49);
    for (const code of codes) expect(names).toContain(regionOfState(code));
    expect(regionOfState('HI')).toBeUndefined();
  });

  it.each(LAYERS)('lights %s in the layer row and writes its legend', (layer) => {
    const parts = map.parts(props(FRAMES.desktop, day, { layer }));
    const row = html(named(parts, 'layer-row'));
    expect(row.match(/data-lit=""/g)).toHaveLength(1);
    expect(row).toContain(`data-layer="${layer}" data-lit=""`);
    // One tab is the chosen one, said by its state and not by a word in its name.
    expect(row.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(row.match(/aria-selected="false"/g)).toHaveLength(3);
    expect(row).toMatch(new RegExp(`aria-selected="true"[^>]*aria-label="${copy.layer[layer]}"|aria-label="${copy.layer[layer]}"[^>]*aria-selected="true"`));
    expect(textOf(named(parts, 'layer-row'))).toBe('Rain|Temperature|Wind|Cloud');
    const legend = { rain: 'LIGHT|HEAVY', temperature: 'COOLER|WARMER', wind: '0|15|30|mph', cloud: '0%|50%|100%' }[layer];
    expect(textOf(named(parts, 'own:legend'))).toBe(legend);
    expect(legendLabels(layer).map((label) => label.at)).toEqual(layer === 'rain' || layer === 'temperature' ? ['left', 'right'] : ['left', 'middle', 'right']);
  });

  it('labels every third step on Desktop and iPad and every sixth on iPhone, in the place\'s own hours (R26)', () => {
    expect([0, 12, 13, 23, 24].map(writeHourOfDay)).toEqual(['12 AM', '12 PM', '1 PM', '11 PM', '12 AM']);
    const bar = html(named(map.parts(props(FRAMES.iphone, day)), 'time-bar'));
    expect(bar.match(/data-tick=/g)).toHaveLength(25);
    expect(bar.match(/data-bar-label=/g)).toHaveLength(5);
    expect(bar).toContain('role="slider"');
    expect(bar).toContain(`aria-label="${copy.readAloud.timeBar}"`);
    expect(bar).toContain(`aria-valuetext="${copy.readAloud.timeBarNow}"`);
    // The track is two: the night's blue under the whole of it, and over it the gradient with the day's amber, which alone goes out in a change of kind (fault 452).
    expect(bar.match(/data-track-night=""/g)).toHaveLength(1);
    expect(bar.match(/data-track=""/g)).toHaveLength(1);
    expect(bar.indexOf('data-track-night=""')).toBeLessThan(bar.indexOf('data-track=""'));
    expect(bar).toMatch(/background:rgb\(68 82 154\)"[^>]*data-track-night=""/);
    expect(bar).toMatch(/background:linear-gradient\([^"]*"[^>]*data-track=""/);
    // An hour past the last step with data stands at 0.4 of itself times its share in a change of kind, so it dips with the others.
    const short = html(named(map.parts(props(FRAMES.iphone, day, {}, [], { bare: true })), 'time-bar'));
    expect(short.match(/opacity:calc\(0\.4 \* var\(--dip-value, 1\)\)[^>]*data-bar-label=/g)).toHaveLength(4);
    expect(short).not.toMatch(/opacity:[^;"]*[;"][^>]*data-bar-label="0"/);
    expect(bar).not.toContain('opacity:calc');
  });

  it('writes the stamp and the spoken value of a step', () => {
    expect(stampWords(0, '7:42 PM', 'Thursday, June 18')).toBe('NOW · 7:42 PM');
    expect(stampWords(3, '7:42 PM', 'Thursday, June 18')).toBe('FORECAST · THU 11 PM');
    expect(stampWords(4, '7:42 PM', 'Thursday, June 18')).toBe('FORECAST · FRI 12 AM');
    expect(stampWords(24, '7:42 PM', 'Saturday, June 20')).toBe('FORECAST · SUN 8 PM');
    expect(stampWords(0, undefined, undefined)).toBeUndefined();
    expect(stepSpoken(0, '7:42 PM', 'Thursday, June 18')).toBe('Now');
    expect(stepSpoken(6, '7:42 PM', 'Thursday, June 18')).toBe('Friday 2 AM');
  });

  it('plays one hour step a beat, rests two beats at step 24 and is back on NOW at 32 beats (R27)', () => {
    for (let k = 0; k <= 24; k += 1) expect(playStep(k)).toBe(k);
    expect(playStep(26)).toBe(24);
    expect(playStep(27)).toBe(20);
    expect(playStep(32)).toBe(0);
    expect(playStep(33)).toBe(1);
  });

  it('turns the track to day where the sun is up', () => {
    const runs = dayRuns(day.get('place.time'), day.get('sun.rise'), day.get('sun.set'), day.get('place.time')?.text);
    // The showcase day: step 0 is 8 PM, the sun sets at 8:30 PM and rises at 5:32 AM.
    expect(runs).toHaveLength(2);
    expect(runs[0]![0]).toBe(0);
    expect(runs[0]![1]).toBeCloseTo(0.5, 1);
    expect(runs[1]![0]).toBeCloseTo(9.53, 1);
    expect(runs[1]![1]).toBe(24);
    expect(trackPaint(runs)).toContain('linear-gradient');
    expect(trackPaint([])).not.toContain('gradient');
  });

  it('keeps the bar and the headline block inside the smallest phones of section 9', () => {
    for (const size of [[360, 640], [375, 667]] as const) {
      const parts = map.parts(props(size, words(day)));
      const frame = frameLayout(size[0], size[1]);
      expect(frame.layout).toBe('iphone');
      for (const name of ['time-bar', 'headline']) {
        const at = named(parts, name)!.at;
        expect(frame.x(at.x) + at.width! * frame.s).toBeLessThanOrEqual(size[0] - frame.margin + 0.01);
      }
    }
    expect(named(map.parts(props(FRAMES.iphone, day)), 'time-bar')!.at.width).toBe(353);
  });

  it('on Short gives the iPhone arrangement in the frame\'s own px: the text in the left column, the bar on the foot and no wider than 353 px (SCREENS.md 2)', () => {
    expect(map.not ?? []).not.toContain('short');
    for (const size of [[667, 375], [560, 320], [926, 428]] as const) {
      const frame = frameLayout(size[0], size[1]);
      expect(frame.layout).toBe('short');
      const parts = map.parts(props(size, words(day)));
      expect(parts.map((p) => p.name).filter((name) => !name.startsWith('chip:') && !name.startsWith('own:storm-pointer:')).sort()).toEqual(['headline', 'layer-row', 'own:legend', 'place', 'time-bar']);
      for (const part of parts) expect(part.at.space, part.name).toBe('frame');
      const bar = named(parts, 'time-bar')!.at;
      expect(bar.width).toBeLessThanOrEqual(353);
      expect(bar.x + bar.width!).toBeLessThanOrEqual(size[0] - 12);
      expect(bar.y + bar.height!).toBe(size[1] - 12);
      expect(named(parts, 'layer-row')!.at.y).toBe(bar.y - 38);
      const head = named(parts, 'headline')!.at;
      expect(head.x + head.width!).toBe(300);
      // The title block and the headline block stand under the tab pill (12 px from the top, 44 px tall).
      expect(named(parts, 'place')!.at.y).toBeGreaterThanOrEqual(12 + 44 + 8);
      expect(head.y).toBeGreaterThan(named(parts, 'place')!.at.y);
      const legend = named(parts, 'own:legend')!.at;
      expect(legend.x + MAP_PLACES.iphone.legend.width).toBe(size[0] - 12);
      expect(legend.x).toBeGreaterThanOrEqual(300);
    }
  });

  it('at NOW on the rain layer the stamp follows the form the value source names for the rain file: UPDATED with its own time, FORECAST with the hour of the forecast rain, NOW otherwise (R49, D123)', () => {
    const rain = (answer: Value | undefined) => ({ ...words(day), updated: (of: string) => (of === 'rain' ? answer : undefined) }) as unknown as Values;
    const old = rain(value('7:20 PM', 'old'));
    const forecast = rain({ text: 'THU 7 PM', spoken: 'Thursday 7 PM', raw: 'forecast' });
    const stamp = (values: Values, asked: Record<string, unknown> = {}) => textOf(named(map.parts(props(FRAMES.desktop, values, asked)), 'headline'));
    expect(rainFile(value('7:20 PM', 'old'))).toEqual({ form: 'old', text: '7:20 PM' });
    expect(rainFile(value('7:37 PM', 'fresh'))).toBeUndefined();
    expect(rainFile(value('7:20 PM'))).toBeUndefined();
    expect(rainFile(undefined)).toBeUndefined();
    expect(stampWords(0, '7:42 PM', 'Thursday, June 18', { form: 'old', text: '7:20 PM' })).toBe('UPDATED · 7:20 PM');
    expect(stampWords(0, '7:42 PM', 'Thursday, June 18', { form: 'forecast', text: 'THU 7 PM' })).toBe('FORECAST · THU 7 PM');
    expect(stampWords(3, '7:42 PM', 'Thursday, June 18', { form: 'old', text: '7:20 PM' })).toBe('FORECAST · THU 11 PM');
    // With no clock of the place the file's form still stands.
    expect(stampWords(0, undefined, undefined, { form: 'forecast', text: 'THU 7 PM' })).toBe('FORECAST · THU 7 PM');
    expect(stamp(old)).toContain('UPDATED · 7:20 PM');
    expect(stamp(forecast)).toContain('FORECAST · THU 7 PM');
    expect(stamp(forecast)).not.toContain('NOW');
    // The headline and the line speak of now and stay at step 0.
    expect(stamp(forecast)).toContain('Storms over Atlanta.');
    expect(stamp(rain(value('7:37 PM', 'fresh')))).toContain('NOW · 7:42 PM');
    expect(stamp(rain(undefined))).toContain('NOW · 7:42 PM');
    // The other layers have no rain file; away from step 0 the stamp is the step's.
    expect(stamp(old, { layer: 'wind' })).toContain('NOW · 7:42 PM');
    expect(stamp(forecast, { layer: 'cloud' })).toContain('NOW · 7:42 PM');
    expect(stamp(old, { step: 3 })).toContain('FORECAST · THU 11 PM');
  });

  it.each(REFERENCE)('gives the map its own stop on %s: the title block, named as the picture, marked for the frame (O16)', (layout) => {
    // SCREENS, section 4: "arrow keys pan when the map has focus"; section 9, names read aloud: map, picture,
    // "Map of the United States, rain" (title and layer). The frame reads `data-map-focus` and pans by the arrows there.
    for (const layer of LAYERS) {
      const parts = map.parts(props(FRAMES[layout], words(day), { layer, view: '39.00,-98.00,58.00' }));
      const stops = parts.flatMap((part) => html(part).match(/<[^>]*data-map-focus=""[^>]*>/g) ?? []);
      expect(stops).toHaveLength(1);
      expect(html(named(parts, 'place'))).toContain(stops[0]);
      expect(stops[0]).toContain('tabindex="0"');
      expect(stops[0]).toContain('role="img"');
      expect(stops[0]).toContain(`aria-label="Map of the United States, ${layer}"`);
      // The title's words and the date stay words on the page beside the stop, not inside it.
      expect(textOf(named(parts, 'place'))).toContain(copy.mapTitle.wide);
    }
    // The stop is in the title's part and no part of the Map covers the scene for it: no part is added.
    const names = map.parts(props(FRAMES[layout], words(day))).map((p) => p.name).filter((name) => !name.startsWith('chip:') && !name.startsWith('own:storm-pointer:')).sort();
    expect(names).toEqual(['headline', 'layer-row', 'own:legend', 'place', 'time-bar']);
  });

  it('names a region with "the" and California without, by the view', () => {
    const stop = (view: string): string => html(named(map.parts(props(FRAMES.desktop, words(day), { view })), 'place')).match(/aria-label="([^"]*)"[^>]*data-map-focus/)?.[1] ?? '';
    expect(stop('47.00,-121.00,12.00')).toBe(`Map of the ${copy.mapTitle.region.northwest}, rain`);
    expect(stop('36.50,-119.50,10.00')).toBe(`Map of ${copy.mapTitle.region.california}, rain`);
    expect(mapSpoken(copy.mapTitle.wide, 'wind')).toBe('Map of the United States, wind');
  });

  it('gives Glance no stop of the map', () => {
    const parts = map.parts(props(FRAMES.glance, words(day)));
    expect(parts.map(html).join('')).not.toContain('data-map-focus');
  });

  it('gives Glance the headline block alone', () => {
    const parts = map.parts(props(FRAMES.glance, words(day)));
    expect(parts.map((p) => p.name)).toEqual(['headline']);
  });
});

describe('The Map\'s chips (section 4, Chips, R24)', () => {
  const chips = (parts: ScreenPart[]): ScreenPart[] => parts.filter((part) => part.name.startsWith('chip:'));
  const idOf = (part: ScreenPart): string => part.name.slice('chip:'.length);
  /** The middle of a chip's dot: the part hangs on the dot's outer edge, a label to the right by its left edge. */
  const dotOf = (part: ScreenPart, scale = 1): { x: number; y: number } => {
    const size = (idOf(part) === 'denver-co' ? CHIP_DOT.selected : CHIP_DOT.plain) * scale;
    return { x: part.at.x + ((part.at.hang?.[0] ?? 'left') === 'left' ? size / 2 : -size / 2), y: part.at.y };
  };

  it.each(REFERENCE)('on %s every chip is a control of the group `chips`, its dot on the stage\'s own point for its city', (layout) => {
    const [W, H] = FRAMES[layout];
    const parts = chips(map.parts(props(FRAMES[layout], words(day))));
    expect(parts.length).toBeGreaterThan(0);
    expect(parts.map(idOf)).toContain('denver-co');
    const points = new Map(mapCityPoints({ config: loadConfig(), format: { layout, width: W, height: H }, address: { view: null }, values: day as never }).map((point) => [point.id, point]));
    for (const part of parts) {
      expect(part.group, part.name).toBe('chips');
      expect(part.press, part.name).toBeTypeOf('function');
      expect(part.spoken, part.name).toMatch(/\S/);
      expect(part.at.space, part.name).toBe('frame');
      const point = points.get(idOf(part))!;
      expect(point.inFrame, part.name).toBe(true);
      expect(Math.abs(dotOf(part).x - point.x), part.name).toBeLessThanOrEqual(0.5);
    }
  });

  it.each(REFERENCE)('on %s the dot of every city sits within 0.5 px of the same spot on all four layers (one map, one camera)', (layout) => {
    const spots = LAYERS.map((layer) => new Map(chips(map.parts(props(FRAMES[layout], words(day), { layer }))).map((part) => [idOf(part), dotOf(part)])));
    const seen = [...spots[0]!.keys()].filter((id) => spots.every((spot) => spot.has(id)));
    expect(seen.length).toBeGreaterThan(0);
    for (const id of seen) {
      for (const spot of spots) {
        expect(Math.abs(spot.get(id)!.x - spots[0]!.get(id)!.x), id).toBeLessThanOrEqual(0.5);
        expect(Math.abs(spot.get(id)!.y - spots[0]!.get(id)!.y), id).toBeLessThanOrEqual(0.5);
      }
    }
  });

  it('the place in view is the selected chip and carries the layer\'s note; another city\'s chip carries none', () => {
    const read = (layer: string, id: string): string => textOf(named(map.parts(props(FRAMES.desktop, words(day), { layer })), `chip:${id}`));
    expect(read('rain', 'denver-co')).toBe('Denver|64°|Light rain');
    expect(read('temperature', 'denver-co')).toBe('Denver|64°|Feels like 62°');
    expect(read('wind', 'denver-co')).toBe('Denver|9|mph|Gusts 17');
    expect(read('cloud', 'denver-co')).toBe('Denver|70%|Mostly cloudy');
    expect(read('temperature', 'seattle-wa')).toBe('Seattle|63°');
    expect(read('cloud', 'seattle-wa')).toBe('Seattle|100%');
  });

  it('the storm chip: its end on Rain, the storm\'s gust on Wind, a city\'s chip on Temperature and Cloud', () => {
    const read = (layer: string): string => textOf(named(map.parts(props(FRAMES.desktop, words(day), { layer })), 'chip:atlanta-ga'));
    expect(['Atlanta|79°|Thunderstorms until 11 PM EDT', 'Atlanta|79°|Thunderstorms', 'Atlanta|79°|Storms', 'Atlanta|79°']).toContain(read('rain'));
    expect(read('wind')).toBe('Atlanta|18|mph|Gusts 70');
    expect(read('temperature')).toBe('Atlanta|79°');
    expect(read('cloud')).toBe('Atlanta|96%');
  });

  it('the storm chip\'s violet dot and leader stand on Rain only (the pictures win on look, D159 and D170 f)', () => {
    // Approved Desktop 09 and iPad 09 (Map Rain) draw Atlanta's dot violet at the end of a 28 px leader. Approved Desktop
    // 10, 11, 12 and iPad 10, 11, 12 (Temperature, Wind, Cloud) draw the same city with a white dot and a plain label,
    // where SCREENS section 4 would keep the violet dot on every layer. A look, not a behaviour: the tap still opens Storm.
    for (const size of [FRAMES.desktop, FRAMES.ipad]) {
      const chip = (layer: string): string => html(named(map.parts(props(size, words(day), { layer })), 'chip:atlanta-ga'));
      expect(chip('rain')).toContain('data-chip-kind="storm"');
      expect(chip('rain')).toContain('data-chip-leader');
      for (const layer of ['temperature', 'wind', 'cloud']) {
        expect(chip(layer), layer).toContain('data-chip-kind="plain"');
        expect(chip(layer), layer).not.toContain('data-chip-leader');
      }
    }
  });

  it('a tap: a storm chip opens Storm, the selected chip opens Now, any other makes its city the place in view and the map stays open', () => {
    const went: unknown[][] = [];
    const set: unknown[] = [];
    const tap = (layer: string, id: string): void => {
      const own = props(FRAMES.desktop, words(day), { layer }, set);
      (own.nav as { go: unknown }).go = (...to: unknown[]) => went.push(to);
      named(map.parts(own), `chip:${id}`)!.press!();
    };
    tap('rain', 'atlanta-ga');
    tap('wind', 'atlanta-ga');
    tap('rain', 'denver-co');
    expect(went).toEqual([['storm', { storm: 'kffc-sv-0142' }], ['storm', { storm: 'kffc-sv-0142' }], ['now']]);
    expect(set).toEqual([]);
    tap('rain', 'seattle-wa');
    tap('temperature', 'atlanta-ga');
    expect(set).toEqual([{ place: 'seattle-wa' }, { place: 'atlanta-ga' }]);
    expect(went).toHaveLength(3);
  });

  it('away from step 0 a chip shows the value it is handed for that step, or its name alone where none is handed; Glance and a bared screen show no chip', () => {
    // The values of a step, as the source hands them (kit/spec/DATA.md 7.6): Denver has a value, Atlanta none.
    const stepped = withValues(words(day), { 'city[denver-co].temp': value('59°', 59), 'city[denver-co].condition': undefined, 'city[atlanta-ga].temp': undefined, 'city[atlanta-ga].condition': undefined });
    const later = map.parts(props(FRAMES.desktop, stepped, { step: 5 }));
    expect(textOf(named(later, 'chip:denver-co'))).toBe('Denver|59°');
    expect(textOf(named(later, 'chip:atlanta-ga'))).toBe('Atlanta');
    expect(chips(map.parts(props(FRAMES.glance, words(day))))).toEqual([]);
    expect(chips(map.parts(props(FRAMES.desktop, words(day), {}, [], { bare: true })))).toEqual([]);
  });

  it('a city has at most one chip, and no layout shows more chips than its cap, on any layer of the three frames', () => {
    for (const layout of REFERENCE) {
      for (const layer of LAYERS) {
        const names = chips(map.parts(props(FRAMES[layout], words(day), { layer }))).map((part) => part.name);
        expect(new Set(names).size, `${layout} ${layer}`).toBe(names.length);
        expect(names.length, `${layout} ${layer}`).toBeLessThanOrEqual({ desktop: 12, ipad: 11, iphone: 5 }[layout]);
      }
    }
  });
});

describe('the knob\'s light at rest (MOTION 11, Time bar)', () => {
  it('swells on beat 1 of each bar and is at rest for the bar\'s other beats', () => {
    expect(knobSwell(0, false)).toBe(0);
    expect(knobSwell(0.125, false)).toBeCloseTo(1, 9);
    expect(knobSwell(0.0625, false)).toBeCloseTo(0.5, 9);
    for (const bars of [0.25, 0.5, 0.75, 0.99]) expect(knobSwell(bars, false)).toBe(0);
    for (const bars of [0.03, 0.125, 0.2]) expect(knobSwell(bars + 1, false)).toBeCloseTo(knobSwell(bars, false), 9);
  });

  it('with reduced motion swells once a loop', () => {
    const loop = loopBars();
    expect(knobSwell(0.125, true)).toBeCloseTo(1, 9);
    for (let bar = 1; bar < loop; bar += 1) expect(knobSwell(bar + 0.125, true)).toBe(0);
    expect(knobSwell(loop + 0.125, true)).toBeCloseTo(1, 9);
  });

  it('widens the ring of light round the knob and says so, and the knob itself keeps its size', () => {
    const at = MAP_PLACES.desktop.bar;
    const ring = (at.halo - at.knob) / 2;
    const barAt = (motionBars: number): string => html(named(map.parts({ ...props(FRAMES.desktop, day), time: { motionBars, worldMinutes: 0 } } as ScreenProps), 'time-bar'));
    const rest = barAt(0.5);
    expect(rest).toContain(`box-shadow:0 0 0 ${ring}px`);
    expect(rest).not.toContain('data-knob-swell');
    const full = barAt(0.125);
    expect(full).toContain(`box-shadow:0 0 0 ${ring * (1 + KNOB_SWELL.by)}px`);
    expect(full).toContain('data-knob-swell="1"');
    const knob = (bar: string): string => /<span[^>]*data-knob=""[^>]*>/.exec(bar)![0].replace(/box-shadow:[^;"]*/, '').replace(/ data-knob-swell="[^"]*"/, '');
    expect(knob(full)).toBe(knob(rest));
  });
});

describe('iPhone 09 to 12: the headline\'s break', () => {
  it('iPhone 09 to 12: a headline of two lines breaks where its longer line is shortest, as the four pictures do, by the type\'s own widths and not by the browser', () => {
    // MEASURED in a browser on iPhone 10 before the mend: "Heat in" over "the Southwest." (70 and 149 px) where the picture sets
    // "Heat in the" over "Southwest." (107 and 112 px); the browser's own balance gave the first.
    const lines = (words: string) => balancedLines(words, 22, 600, MAP_PLACES.iphone.headline.measure!);
    expect(lines('Rain over the Front Range.')).toEqual(['Rain over the', 'Front Range.']);
    expect(lines('Heat in the Southwest.')).toEqual(['Heat in the', 'Southwest.']);
    expect(lines('Wind across the Plains.')).toEqual(['Wind across', 'the Plains.']);
    expect(lines('Cloud over the Northwest.')).toEqual(['Cloud over the', 'Northwest.']);
    expect(lines('Storms over Atlanta.')).toEqual(['Storms over', 'Atlanta.']);
    expect(lines('Clear.')).toEqual(['Clear.']);
    // On the page: each line a block of its own that never wraps, the words read whole.
    const parts = map.parts(props(FRAMES.iphone, withValues(day, { 'map.headline': value('Heat in the Southwest.'), 'map.line': value('103° in Phoenix.') }), { layer: 'temperature' }));
    const markup = html(named(parts, 'headline'));
    expect([...markup.matchAll(/data-map-words-line="">([^<]*)</g)].map((m) => m[1])).toEqual(['Heat in the ', 'Southwest.']);
    // Desktop and iPad set the headline on one line, as before.
    expect(html(named(map.parts(props(FRAMES.desktop, words(day))), 'headline'))).not.toContain('data-map-words-line');
  });

  it('the line under the headline: where it wraps on a phone it breaks between its sentences, so no town stands alone on the second line', () => {
    // MEASURED in a browser on main 5ef1a8bc, iPhone, the Map's cloud layer: "Overcast north of Nampa. Clear southwest of" over "Albuquerque."
    const room = MAP_PLACES.iphone.headline.width!;
    const cloud = 'Overcast north of Nampa. Clear southwest of Albuquerque.';
    expect(sentenceLines(cloud, 15, room)).toEqual(['Overcast north of Nampa.', 'Clear southwest of Albuquerque.']);
    // The stop of "St." ends no sentence.
    expect(sentenceLines('Overcast in St. Louis and Seattle. Storm cloud over Atlanta.', 15, room)).toEqual(['Overcast in St. Louis and Seattle.', 'Storm cloud over Atlanta.']);
    // One sentence, a line that fits as it is, and a sentence too wide to stand whole: the words wrap as they come.
    expect(sentenceLines('103° in Phoenix.', 15, room)).toBeNull();
    expect(sentenceLines('95° in Phoenix. Cooler in Denver.', 15, room)).toBeNull();
    expect(sentenceLines('Overcast in Colorado Springs and Salt Lake City and Oklahoma City. Clear in Reno.', 15, room)).toBeNull();
    // On the page: each sentence a block of its own, a space between, the words read whole; one sentence is set as before.
    const at = (line: string, frame: readonly [number, number] = FRAMES.iphone) => html(named(map.parts(props(frame, withValues(day, { 'map.headline': value('Cloud over the Northwest.'), 'map.line': value(line) }), { layer: 'cloud' })), 'headline'));
    expect([...at(cloud).matchAll(/data-map-line-sentence="">([^<]*)</g)].map((m) => m[1])).toEqual(['Overcast north of Nampa.', 'Clear southwest of Albuquerque.']);
    expect(at(cloud).replace(/<[^>]*>/g, '')).toContain(cloud);
    expect(at('Overcast in Seattle.')).not.toContain('data-map-line-sentence');
    // Desktop and iPad set the line on one row, as before.
    expect(at(cloud, FRAMES.desktop)).not.toContain('data-map-line-sentence');
    expect(at(cloud, FRAMES.ipad)).not.toContain('data-map-line-sentence');
  });
});
