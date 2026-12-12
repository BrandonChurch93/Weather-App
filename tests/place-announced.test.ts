// What is said once, politely (kit/spec/SCREENS.md, section 9, under the table of names): "A change of the place in
// view, and a new warning for it, are announced once, politely, after the current sentence: \"Now showing Atlanta.\"
// and \"Severe thunderstorm warning for Atlanta.\"" Before this file the two sentences were in the copy and nothing
// on the page said them. Held here: the rule of what is said, and that Now carries one polite status, empty at first,
// not seen, taking no pointer.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { arrivalOf } from '../src/ui/frame/opening';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, ValueName, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { ANNOUNCE_PART, inViewOf, saidFor, warningWords } from '../src/ui/screens/shared/announce';
import { config } from './camera-shared';
import { diskSet, SHOWCASE } from './dataSet';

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
const statusOf = (props: ScreenProps, screen = 'now'): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)[screen]!.parts(props).filter((part) => part.name === ANNOUNCE_PART);

let denver: Values;
beforeAll(async () => {
  denver = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co');
});

describe('what is said', () => {
  const denverView = { place: 'Denver', warning: null };
  const atlanta = { place: 'Atlanta', warning: null };
  const warned = { place: 'Atlanta', warning: 'Severe thunderstorm warning' };
  it('the first view of a page load says nothing', () => {
    expect(saidFor({ place: null, warning: null }, denverView)).toBe('');
    expect(saidFor({ place: null, warning: null }, warned)).toBe('');
  });
  it('another place: "Now showing Atlanta."', () => {
    expect(saidFor(denverView, atlanta)).toBe('Now showing Atlanta.');
  });
  it('a warning the place had not: "Severe thunderstorm warning for Atlanta."', () => {
    expect(saidFor(atlanta, warned)).toBe('Severe thunderstorm warning for Atlanta.');
    expect(saidFor(warned, { place: 'Atlanta', warning: 'Tornado warning' })).toBe('Tornado warning for Atlanta.');
  });
  it('another place that is inside a warning: the place, then its warning', () => {
    expect(saidFor(denverView, warned)).toBe('Now showing Atlanta. Severe thunderstorm warning for Atlanta.');
  });
  it('the same view again, a warning that ends, and no place at all say nothing', () => {
    expect(saidFor(warned, warned)).toBe('');
    expect(saidFor(denverView, denverView)).toBe('');
    expect(saidFor(warned, atlanta)).toBe('');
    expect(saidFor(denverView, { place: null, warning: null })).toBe('');
  });
  it('a warning in whole words, its first letter alone a capital', () => {
    expect(warningWords('Severe Thunderstorm Warning')).toBe('Severe thunderstorm warning');
    expect(warningWords('TORNADO WARNING')).toBe('Tornado warning');
    expect(warningWords('Hurricane Warning')).toBe('Hurricane warning');
    expect(warningWords('Flash Flood Warning')).toBe('Flash flood warning');
  });
  it('the view is read from the values of the place in view', () => {
    expect(inViewOf(denver)).toEqual({ place: 'Denver', warning: null });
    const inside = { ...denver, get: (name: ValueName) => (name === 'place.warning' ? { text: 'Severe Thunderstorm Warning', spoken: 'Severe Thunderstorm Warning', raw: 'Severe Thunderstorm Warning' } : denver.get(name)) } as Values;
    expect(inViewOf(inside)).toEqual({ place: 'Denver', warning: 'Severe thunderstorm warning' });
  });
});

describe('Now and Storm carry the polite status', () => {
  for (const [word, W, H] of [['Desktop', 1920, 1080], ['iPad', 1194, 834], ['iPhone', 393, 852], ['Short', 852, 393]] as const) {
    it(`on ${word}: one status, polite, empty at first, not seen, no pointer, no box`, () => {
      const found = statusOf(propsOf('now', [W, H], denver));
      expect(found.length).toBe(1);
      const html = renderToStaticMarkup(found[0]!.content as ReactElement);
      expect(html).toContain('role="status"');
      expect(html).toContain('aria-live="polite"');
      expect(html.replace(/<[^>]+>/g, '')).toBe('');
      expect(html).toContain('clip-path:inset(50%)');
      expect(html).toContain('pointer-events:none');
      expect(found[0]!.block).toBe(false);
      expect(found[0]!.press).toBeUndefined();
      expect((found[0]!.at as { width?: number }).width).toBeUndefined();
      expect(arrivalOf(found[0]!)).toBe('condition');
    });
  }
  it('Glance and a bare state have none', () => {
    expect(statusOf(propsOf('now', [300, 300], denver))).toEqual([]);
    expect(statusOf(propsOf('now', [1920, 1080], denver, true))).toEqual([]);
  });
  it('Storm carries it too (a place under a warning opens there, not on Now), and none in a bare state', () => {
    for (const [W, H] of [[1920, 1080], [1194, 834], [393, 852]] as const) {
      const found = statusOf(propsOf('storm', [W, H], denver), 'storm');
      expect(found.length).toBe(1);
      expect(renderToStaticMarkup(found[0]!.content as ReactElement)).toContain('role="status"');
    }
    expect(statusOf(propsOf('storm', [1920, 1080], denver, true), 'storm')).toEqual([]);
  });
});
