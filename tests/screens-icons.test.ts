// The small icons and glyphs a screen gives the canvas (`screenIcons`, kit/spec/SCREENS.md 4;
// kit/sheets/interface.md 8): the ten boxes of Desktop Now at the places of approved Desktop 01, the glyph of
// each reading page on every layout, and Search's row icons and `pin`. Each box is held to the part it stands
// in, as the screen itself places that part, so the icon and the type beside it cannot part.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { createSource } from '../src/data/source';
import { placeStyle } from '../src/ui/frame/PartView';
import { frameLayout } from '../src/ui/layout/layout';
import type { OpeningView, ScreenDefinition, ScreenPart, ScreenProps, Value, Values } from '../src/ui/screens/contract';
import { screenIcons } from '../src/ui/screens/icons';
import { SCREENS } from '../src/ui/screens/registry';
import { diskSet, RECORDED, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852], short: [667, 375], glance: [320, 240] } as const;
type Layout = keyof typeof FRAMES;
const never = () => undefined;

function propsOf(hash: string, layout: Layout, values: Values, more: Partial<ScreenProps> = {}, size?: readonly [number, number]): ScreenProps {
  const address = parseAddress(hash, CONFIG);
  const [W, H] = size ?? FRAMES[layout];
  return {
    frame: frameLayout(W, H),
    address: { ...address, place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    ...more,
  } as unknown as ScreenProps;
}

/** A part's box in px of the frame, as the frame places it. */
function boxOf(part: ScreenPart, props: ScreenProps): { x: number; y: number; width: number; height: number } {
  const style = placeStyle(part.at, props.frame);
  return { x: style.left as number, y: style.top as number, width: (style.width as number | undefined) ?? 0, height: (style.height as number | undefined) ?? 0 };
}
const partsOf = (props: ScreenProps): Map<string, ScreenPart> => new Map((SCREENS as unknown as Record<string, ScreenDefinition>)[props.address.route]!.parts(props).map((part) => [part.name, part]));
const centre = (rect: { x: number; y: number; width: number; height: number }): [number, number] => [rect.x + rect.width / 2, rect.y + rect.height / 2];

describe('the small icons of a screen', () => {
  let showcase: Values;
  let recorded: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
    recorded = screenValues(setValues(await diskSet(RECORDED), 'recorded'), 'denver-co') as unknown as Values;
  });

  it('Desktop Now gives ten boxes: the six hour icons by their codes, then wind, drop, gauge and sunset', () => {
    const icons = screenIcons(propsOf('#/', 'desktop', showcase));
    expect(icons.map((icon) => icon.id)).toEqual(['hour:1:icon', 'hour:2:icon', 'hour:3:icon', 'hour:4:icon', 'hour:5:icon', 'hour:6:icon', 'reading:wind:glyph', 'reading:humidity:glyph', 'reading:pressure:glyph', 'reading:sun:glyph']);
    // SCREENS 4, the hours list of the showcase day.
    expect(icons.map((icon) => icon.code)).toEqual(['I12', 'I09', 'I06', 'I06', 'I07', 'I07', 'wind', 'drop', 'gauge', 'sunset']);
    for (const icon of icons) expect(icon).toMatchObject({ state: 'rest', phase: 1 });
    expect(new Set(icons.map((icon) => icon.id)).size).toBe(10);
  });

  it('they stand where approved Desktop 01 draws them: 30 px, the list icons at x 1120, the glyphs at the left of their readings', () => {
    const icons = screenIcons(propsOf('#/', 'desktop', showcase));
    icons.slice(0, 6).forEach((icon, i) => {
      expect(icon.rect).toEqual({ x: 1120, y: 153 + 36 * i, width: 30, height: 30 });
      // MEASURED on the picture: the ink's middle is on x 1135 and on the row's middle.
      expect(centre(icon.rect)).toEqual([1135, 168 + 36 * i]);
    });
    // MEASURED on the picture, the middle of each glyph's ink: 1073, 410; 1223, 410; 1073, 476; 1223, 476 (within 1 px).
    expect(icons.slice(6).map((icon) => centre(icon.rect))).toEqual([[1073, 410], [1223, 410], [1073, 476], [1223, 476]]);
    for (const icon of icons.slice(6)) expect([icon.rect.width, icon.rect.height]).toEqual([30, 30]);
  });

  it('each box lies inside the part it is named after, at the reference frame and at a larger and a wider one', () => {
    for (const size of [[1408, 792], [2112, 1188], [1920, 792]] as const) {
      const props = propsOf('#/', 'desktop', showcase, {}, size);
      const parts = partsOf(props);
      const icons = screenIcons(props);
      expect(icons).toHaveLength(10);
      for (const icon of icons) {
        const box = boxOf(parts.get(icon.id.replace(/:(icon|glyph)$/, ''))!, props);
        expect(icon.rect.x).toBeGreaterThanOrEqual(box.x - 1e-9);
        expect(icon.rect.y).toBeGreaterThanOrEqual(box.y - 1e-9);
        expect(icon.rect.x + icon.rect.width).toBeLessThanOrEqual(box.x + box.width + 1e-9);
        expect(icon.rect.y + icon.rect.height).toBeLessThanOrEqual(box.y + box.height + 1e-9);
        expect(icon.rect.width).toBeCloseTo(30 * props.frame.s, 9);
      }
      // A reading's glyph ends before its words begin, 40 px into the box.
      for (const icon of icons.slice(6)) {
        const box = boxOf(parts.get(icon.id.replace(/:glyph$/, ''))!, props);
        expect(icon.rect.x + icon.rect.width).toBeLessThanOrEqual(box.x + 40 * props.frame.s);
      }
    }
  });

  it('an hour with no icon code has no box, and the hours after it keep their rows', () => {
    const fewer: Values = { ...showcase, get: ((name: string) => (name === 'hour[2].icon' ? undefined : showcase.get(name as never))) as Values['get'] };
    const icons = screenIcons(propsOf('#/', 'desktop', fewer));
    expect(icons.map((icon) => icon.id).slice(0, 5)).toEqual(['hour:1:icon', 'hour:3:icon', 'hour:4:icon', 'hour:5:icon', 'hour:6:icon']);
    expect(icons[1]!.rect.y).toBe(153 + 72);
  });

  it('after sunset the sun reading carries `sunrise` (R21)', () => {
    expect(recorded.get('sun.next')?.raw).toBe('sunrise');
    expect(screenIcons(propsOf('#/', 'desktop', recorded)).find((icon) => icon.id === 'reading:sun:glyph')?.code).toBe('sunrise');
    expect(screenIcons(propsOf('#/sun', 'iphone', recorded))[0]?.code).toBe('sunrise');
  });

  it('iPad and iPhone Now show no list icon and no glyph; a bare state shows none on Desktop', () => {
    for (const layout of ['ipad', 'iphone', 'short', 'glance'] as const) expect(screenIcons(propsOf('#/', layout, showcase))).toEqual([]);
    const bare = { name: 'offline-none', words: ['x'], slot: 'condition', note: null, bare: true } as unknown as ScreenProps['state'];
    expect(screenIcons(propsOf('#/', 'desktop', showcase, { state: bare }))).toEqual([]);
  });

  it('in the opening the hour icons arrive with the hours and the glyphs with the readings', () => {
    const opening: OpeningView = { state: 'opening', parts: { condition: 1, readings: 0.5, hours: 0.25, week: 0, 'tab-pill': 0 }, numbers: true, words: false };
    const icons = screenIcons(propsOf('#/', 'desktop', showcase, { opening }));
    expect(icons.slice(0, 6).map((icon) => icon.phase)).toEqual([0.25, 0.25, 0.25, 0.25, 0.25, 0.25]);
    expect(icons.slice(6).map((icon) => icon.phase)).toEqual([0.5, 0.5, 0.5, 0.5]);
  });

  it('each reading page gives its one glyph in the first px of its label row, on every layout', () => {
    const codes = { wind: 'wind', humidity: 'drop', pressure: 'gauge', sun: 'sunset', moon: 'clear-night' } as const;
    for (const [page, code] of Object.entries(codes)) {
      for (const layout of Object.keys(FRAMES) as Layout[]) {
        const props = propsOf(`#/${page}`, layout, showcase);
        const icons = screenIcons(props);
        expect(icons.map((icon) => [icon.id, icon.code, icon.state, icon.phase]), `${page} ${layout}`).toEqual([['title:glyph', code, page === 'moon' ? 'mirrored' : 'rest', 1]]);
        const title = boxOf(partsOf(props).get('title')!, props);
        const side = layout === 'desktop' || layout === 'ipad' ? 20 : 18;
        expect(icons[0]!.rect, `${page} ${layout}`).toEqual({ x: title.x, y: title.y, width: side * (layout === 'short' || layout === 'glance' ? 1 : props.frame.s), height: side * (layout === 'short' || layout === 'glance' ? 1 : props.frame.s) });
      }
    }
    // SCREENS 4: left 50, top 124 on Desktop; 44, 118 on iPad; 20, 120 on iPhone (the top follows R02 on a frame with no inset).
    expect(screenIcons(propsOf('#/wind', 'desktop', showcase))[0]!.rect).toEqual({ x: 50, y: 124, width: 20, height: 20 });
    expect(screenIcons(propsOf('#/wind', 'ipad', showcase))[0]!.rect).toEqual({ x: 44, y: 118, width: 20, height: 20 });
  });

  describe('Search', () => {
    const v = (text: string, raw: string | number = text): Value => ({ text, spoken: text, raw });
    // SCREENS, screen 15: the six rows of the showcase day.
    const ROWS = [['Seattle', 'I27'], ['SeaTac', 'I27'], ['Seaside', 'I27'], ['Seal Beach', 'I01'], ['Searcy', 'I06'], ['Seagoville', 'I06']] as const;
    const results = (icons: boolean, locationOn = true): Values => {
      const given: Record<string, Value> = {};
      ROWS.forEach(([name, code], i) => {
        given[`result[${i}].name`] = v(name);
        if (icons && i !== 2) given[`result[${i}].icon`] = v(code);
      });
      const ids = ROWS.map((_, i) => `place-${i}`);
      return { get: (name: string) => given[name], count: (what: string) => (what === 'result' ? ids.length : 0), ids: (what: string) => (what === 'result' ? ids : []), of: never, recent: false, locationOn, mode: 'showcase' } as unknown as Values;
    };

    it('each row gives its icon by its code; a row whose icon has not arrived gives none and keeps its place', () => {
      for (const layout of ['desktop', 'ipad', 'iphone', 'short'] as const) {
        const props = propsOf('#/search?q=Sea', layout, results(true));
        const icons = screenIcons(props);
        expect(icons.map((icon) => [icon.id, icon.code]), layout).toEqual([['own:row:0:icon', 'I27'], ['own:row:1:icon', 'I27'], ['own:row:3:icon', 'I01'], ['own:row:4:icon', 'I06'], ['own:row:5:icon', 'I06']]);
        const parts = partsOf(props);
        for (const icon of icons) {
          const box = boxOf(parts.get(icon.id.replace(/:icon$/, ''))!, props);
          expect(icon.rect.width, layout).toBe(28 * props.frame.s);
          expect(icon.rect.x).toBeGreaterThan(box.x + box.width / 2);
          expect(icon.rect.x + icon.rect.width).toBeLessThan(box.x + box.width);
          expect(icon.rect.y).toBeGreaterThanOrEqual(box.y);
          expect(icon.rect.y + icon.rect.height).toBeLessThanOrEqual(box.y + box.height);
        }
      }
      expect(screenIcons(propsOf('#/search?q=Sea', 'desktop', results(false)))).toEqual([]);
      expect(screenIcons(propsOf('#/search?q=Sea', 'glance', results(true)))).toEqual([]);
    });

    it('with the app\'s own values a row gives an icon where the set holds that place\'s weather, and no other row does', async () => {
      // SCREENS, screen 15: "A row's icon and temperature appear when they arrive; the row does not wait for them."
      // Search asks no source for a row's weather (the values' own rule), so on the showcase day "Sea" gives its six
      // icons, "de" Denver's alone, and "bo" none: the set holds no weather of Boston, Boise or Boulder. The rows stand all the same.
      const places = async () => JSON.parse(readFileSync('data/places/places.json', 'utf8')) as unknown;
      const iconsFor = async (typed: string) => {
        const address = parseAddress(`/search?mode=capture&q=${encodeURIComponent(typed)}`, CONFIG);
        const source = createSource(CONFIG, address, { places });
        await source.load(address);
        source.values(address, Date.parse(CONFIG.showcase.moment)).count('result');
        await new Promise<void>((resolve) => queueMicrotask(resolve));
        await places();
        await Promise.resolve();
        const values = source.values(address, Date.parse(CONFIG.showcase.moment)) as unknown as Values;
        const props = { ...propsOf(`#/search?q=${encodeURIComponent(typed)}`, 'desktop', values), address: { ...address, place: 'denver-co' } } as ScreenProps;
        return { icons: screenIcons(props).filter((icon) => icon.id.startsWith('own:row:')).map((icon) => [icon.id, icon.code]), rows: [...partsOf(props).keys()].filter((name) => name.startsWith('own:row:')).length };
      };
      expect(await iconsFor('Sea')).toEqual({ icons: [['own:row:0:icon', 'I27'], ['own:row:1:icon', 'I27'], ['own:row:2:icon', 'I27'], ['own:row:3:icon', 'I01'], ['own:row:4:icon', 'I06'], ['own:row:5:icon', 'I06']], rows: 6 });
      expect(await iconsFor('de')).toEqual({ icons: [['own:row:0:icon', 'I16']], rows: 6 });
      expect(await iconsFor('bo')).toEqual({ icons: [], rows: 6 });
    });

    it('the icons stand where approved Desktop 15, iPad 15 and iPhone 15 draw them', () => {
      // MEASURED on the pictures, the middle of the ink of rows 1, 2 and 4: x 1286 on Desktop, 1078 on iPad, 319 on
      // iPhone; y 130.2, 175.5, 265.2 on Desktop; 124.2, 169.5, 259.2 on iPad.
      const middles = (layout: Layout) => screenIcons(propsOf('#/search?q=Sea', layout, results(true))).slice(0, 3).map((icon) => centre(icon.rect));
      expect(middles('desktop')).toEqual([[1286, 130.5], [1286, 175.5], [1286, 265.5]]);
      expect(middles('ipad')).toEqual([[1078, 124.5], [1078, 169.5], [1078, 259.5]]);
      for (const [x] of middles('iphone')) expect(x).toBe(319);
    });

    it('the location row carries the `pin` at the left of its words (R31)', () => {
      for (const layout of ['desktop', 'iphone'] as const) {
        const props = propsOf('#/search', layout, results(true, false));
        const icons = screenIcons(props);
        expect(icons[0]).toMatchObject({ id: 'own:location:glyph', code: 'pin', state: 'rest', phase: 1 });
        const box = boxOf(partsOf(props).get('own:location')!, props);
        expect(icons[0]!.rect.width).toBe(24 * props.frame.s);
        expect(centre(icons[0]!.rect)[1]).toBeCloseTo(box.y + box.height / 2, 9);
        expect(icons[0]!.rect.x).toBe(box.x + (layout === 'desktop' ? 12 : 0));
      }
      expect(screenIcons(propsOf('#/search', 'desktop', results(true, true))).some((icon) => icon.code === 'pin')).toBe(false);
    });
  });

  it('a screen with no small icon of its own gives none, and the same props give the same list', () => {
    for (const hash of ['#/tonight', '#/week', '#/map?layer=rain', '#/storm', '#/warning', '#/places', '#/sources']) expect(screenIcons(propsOf(hash, 'desktop', showcase)), hash).toEqual([]);
    expect(screenIcons(propsOf('#/', 'desktop', showcase))).toEqual(screenIcons(propsOf('#/', 'desktop', showcase)));
  });
});
