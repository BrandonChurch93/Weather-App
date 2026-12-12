// The pictures' names read aloud (kit/spec/SCREENS.md, section 9, Names read aloud): the showcase, the ribbon, the
// five instruments and the storm sculpture are each a "picture" with a name of whole words. Before this file the
// words were in the copy and no screen spoke them. Held here: with the showcase's values each of the eight screens
// has one element of role "img" whose name is the table's own sentence, on every layout; it takes no pointer and
// stands inside the frame; a bare state has none; a value that is absent leaves no half-made name.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, ValueName, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { PICTURE_PART, pictureBox } from '../src/ui/screens/shared/picture';
import { instrumentName, ribbonName, showcaseName, stormName } from '../src/ui/screens/shared/pictureNames';
import { config } from './camera-shared';
import { diskSet, SHOWCASE } from './dataSet';

const SIZES: readonly (readonly [string, number, number, string])[] = [
  ['Desktop', 1920, 1080, 'desktop'],
  ['iPad', 1194, 834, 'ipad'],
  ['iPhone', 393, 852, 'iphone'],
  ['a tall narrow tablet', 834, 1194, 'iphone'],
  ['a low phone', 360, 640, 'iphone'],
  ['Short', 852, 393, 'short'],
  ['Glance', 300, 300, 'glance'],
];
const never = () => undefined;
const propsOf = (route: string, size: readonly [number, number], values: Values, bare = false): ScreenProps => ({
  frame: frameLayout(size[0], size[1]),
  address: { ...parseAddress(`#/${route}`, config), mode: 'live' },
  nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' },
  values,
  state: { name: bare ? 'offline' : null, words: [], slot: null, note: null, bare },
  time: { motionBars: 0, worldMinutes: 0 },
  reducedMotion: false,
}) as unknown as ScreenProps;
const picturesOf = (route: string, props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(props).filter((part) => part.name === PICTURE_PART);
const unescape = (text: string): string => text.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const read = (part: ScreenPart): { html: string; name: string; width: number; height: number } => {
  const html = renderToStaticMarkup(part.content as ReactElement);
  return {
    html,
    name: unescape(/aria-label="([^"]*)"/.exec(html)?.[1] ?? ''),
    width: Number(/width:([\d.]+)px/.exec(html)?.[1]),
    height: Number(/height:([\d.]+)px/.exec(html)?.[1]),
  };
};
/** Values with some names taken away. */
const without = (values: Values, gone: readonly string[]): Values => ({ ...values, get: (name: ValueName) => (gone.includes(name) ? undefined : values.get(name)) }) as Values;

let denver: Values;
beforeAll(async () => {
  denver = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co');
});

const NAMES: Record<string, string> = {
  now: 'Light rain over Denver',
  tonight: 'Temperature tonight, from 64 degrees now to a low of 57 at 3 AM',
  wind: 'Wind compass: from the west, 9 miles per hour',
  humidity: 'Humidity: 71 percent',
  pressure: 'Barometer: 29.92 inches of mercury, steady',
  sun: 'Sun path: sunset at 8:30 PM, in 48 minutes',
  moon: 'Moon: waxing crescent, 21 percent lit',
  storm: 'Thunderstorm, top at 50,000 feet, moving northeast at 25 miles per hour',
};
const ROUTES = Object.keys(NAMES);
const READING = ['wind', 'humidity', 'pressure', 'sun', 'moon'] as const;

describe('the names, with the showcase values: the table of SCREENS 9, word for word', () => {
  it('the eight sentences', () => {
    expect(showcaseName(denver)).toBe(NAMES.now);
    expect(ribbonName(denver)).toBe(NAMES.tonight);
    for (const page of READING) expect(instrumentName(page, denver)).toBe(NAMES[page]);
    expect(stormName(denver)).toBe(NAMES.storm);
  });
});

describe('each screen has its picture: one element of role img, named, inside the frame, taking no pointer', () => {
  for (const [word, W, H, layout] of SIZES) for (const route of ROUTES) {
    // A Glance frame is Now's showcase; another screen keeps its title and its reading alone there (the last test of this block).
    if (layout === 'glance' && route !== 'now') continue;
    it(`${route} on ${word} (${W} x ${H})`, () => {
      const props = propsOf(route, [W, H], denver);
      expect(props.frame.layout).toBe(layout);
      const pictures = picturesOf(route, props);
      expect(pictures.length).toBe(1);
      const part = pictures[0]!;
      const { html, name, width, height } = read(part);
      expect(name).toBe(NAMES[route]);
      expect((html.match(/role="img"/g) ?? []).length).toBe(1);
      expect(html).toContain('pointer-events:none');
      // No type of its own: a screen reader has the name and nothing else, and the scene shades nothing for it.
      expect(html.replace(/<[^>]+>/g, '')).toBe('');
      expect(part.block).toBe(false);
      expect(part.press).toBeUndefined();
      // On Now the showcase comes with the condition in an opening; elsewhere the picture stands from the first frame.
      expect(part.arrives).toBe(route === 'now' ? 'condition' : undefined);
      const at = part.at as { x: number; y: number; space?: string };
      expect(at.space).toBe('frame');
      expect(width).toBeGreaterThanOrEqual(44);
      expect(height).toBeGreaterThanOrEqual(44);
      expect(at.x).toBeGreaterThanOrEqual(0);
      expect(at.y).toBeGreaterThanOrEqual(0);
      expect(at.x + width).toBeLessThanOrEqual(W + 1e-6);
      expect(at.y + height).toBeLessThanOrEqual(H + 1e-6);
      expect(pictureBox(props.frame, route, (READING as readonly string[]).includes(route))).toEqual({ x: at.x, y: at.y, width, height });
    });
  }
  it('Glance: Now has the whole frame for its picture; no other screen names one', () => {
    expect(pictureBox(frameLayout(300, 300), 'now')).toEqual({ x: 0, y: 0, width: 300, height: 300 });
    for (const route of ROUTES) if (route !== 'now') expect(picturesOf(route, propsOf(route, [300, 300], denver)), route).toEqual([]);
  });
});

describe('no half-made name', () => {
  it('a bare state has no numbers, so no screen names a picture', () => {
    for (const route of ROUTES) expect(picturesOf(route, propsOf(route, [1920, 1080], denver, true)), route).toEqual([]);
  });
  it('an absent value: no name, no element', () => {
    expect(showcaseName(without(denver, ['now.condition']))).toBeUndefined();
    expect(ribbonName(without(denver, ['now.temp']))).toBeUndefined();
    expect(instrumentName('wind', without(denver, ['wind.dir']))).toBeUndefined();
    expect(instrumentName('humidity', without(denver, ['hum.value']))).toBeUndefined();
    expect(instrumentName('sun', without(denver, ['sun.next_time']))).toBeUndefined();
    expect(instrumentName('moon', without(denver, ['moon.phase']))).toBeUndefined();
    expect(stormName(without(denver, ['storm.top']))).toBeUndefined();
    expect(picturesOf('humidity', propsOf('humidity', [1920, 1080], without(denver, ['hum.value'])))).toEqual([]);
    expect(picturesOf('now', propsOf('now', [393, 852], without(denver, ['place.name'])))).toEqual([]);
  });
  it('Pressure with no trend ends at the reading; calm air has no compass point', () => {
    expect(instrumentName('pressure', without(denver, ['pres.trend']))).toBe('Barometer: 29.92 inches of mercury');
    const calm = { ...denver, get: (name: ValueName) => (name === 'wind.speed' ? { text: 'Calm', spoken: 'Calm', raw: 0.3, short: 'Calm' } : name === 'wind.dir' ? undefined : denver.get(name)) } as Values;
    expect(instrumentName('wind', calm)).toBe('Wind compass: calm');
  });
  it('the ribbon names the lowest of its hours, the first of equals', () => {
    const flat = { ...denver, get: (name: ValueName) => (/^hour\[\d+\]\.temp$/.test(name) ? { text: '60°', spoken: '60 degrees', raw: 60 } : denver.get(name)) } as Values;
    expect(ribbonName(flat)).toBe(`Temperature tonight, from 64 degrees now to a low of 60 at ${denver.get('hour[1].label')!.text}`);
  });
  it('a tornado and a hurricane are named by their own word', () => {
    const tornado = { ...denver, get: (name: ValueName) => (name === 'storm.event' ? { text: 'TORNADO WARNING', spoken: 'Tornado Warning', raw: 'Tornado Warning' } : denver.get(name)) } as Values;
    expect(stormName(tornado)).toBe('Tornado, top at 50,000 feet, moving northeast at 25 miles per hour');
  });
});
