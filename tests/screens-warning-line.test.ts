// R12 (kit/spec/SCREENS.md 4, Now's rules): when the place in view is inside a warning, the note's slot holds the
// warning instead: a violet bar, the event, then how long it lasts; on iPhone one label line under the feels line
// with a violet dot. It is a control and opens Storm. The three names are the values' (`place.warning`,
// `place.warning_until`, `place.warning_storm`), absent with no warning.
import { beforeAll, describe, expect, it } from 'vitest';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { screenValues, setValues } from '../src/data/load';
import { placeStyle } from '../src/ui/frame/PartView';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout, ScreenPart, ScreenProps, Value, Values } from '../src/ui/screens/contract';
import now from '../src/ui/screens/now';
import { WARNING_BOX, WARNING_INK } from '../src/ui/screens/now/desktop';
import { SHORT_WARNING_UNDER_FEELS } from '../src/ui/screens/now/small';
import { diskSet, SHOWCASE } from './dataSet';

const FRAMES: Record<string, FrameLayout> = {
  desktop: frameLayout(1408, 792),
  ipad: frameLayout(1194, 834),
  iphone: frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 }),
};
const v = (text: string, raw: string | number = text): Value => ({ text, spoken: text, raw });
const WARNED: Record<string, Value> = {
  'place.warning': v('Severe Thunderstorm Warning'),
  'place.warning_until': v('Until 11:00 PM EDT'),
  'place.warning_storm': v('kffc-sv-0142'),
};

let day: Values;
let warned: Values;
beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  warned = { ...day, get: (name: string) => WARNED[name] ?? (day as unknown as { get(n: string): Value | undefined }).get(name), count: day.count, ids: day.ids } as unknown as Values;
});

const went: [string, unknown][] = [];
function give(layout: string, values: Values, more: Partial<ScreenProps> = {}): ScreenPart[] {
  return now.parts({
    frame: FRAMES[layout]!,
    address: { mode: 'capture', data: 'showcase', state: null, route: 'now', place: 'atlanta-ga', kind: null } as unknown as ScreenProps['address'],
    nav: { go: (route: string, change?: unknown) => went.push([route, change]), set: () => {}, back: () => {}, openSearch: () => {}, closeSearch: () => {} } as unknown as ScreenProps['nav'],
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    ...more,
  });
}
const named = (parts: ScreenPart[], name: string) => parts.find((part) => part.name === name);
const markup = (part: ScreenPart) => renderToStaticMarkup(createElement(Fragment, null, part.content));
const pieces = (part: ScreenPart): string[] => markup(part).replace(/<[^>]+>/g, '\u0001').split('\u0001').map((t) => t.trim()).filter((t) => t !== '');
const boxOf = (part: ScreenPart, frame: FrameLayout) => {
  const style = placeStyle(part.at, frame);
  return { x: style.left as number, y: style.top as number, width: style.width as number, height: style.height as number };
};

describe('R12: the warning line on Now', () => {
  it('with no warning Now gives no such part and the note stands', () => {
    for (const layout of Object.keys(FRAMES)) expect(named(give(layout, day), 'own:warning'), layout).toBeUndefined();
    expect(markup(named(give('desktop', day), 'hero')!)).toContain('data-bar');
  });

  it('Desktop and iPad: the note\'s slot holds a violet bar, the event, then how long it lasts; the note is not drawn', () => {
    for (const [layout, x, top] of [['desktop', 50, 150 + 251.5], ['ipad', 44, 136 + 231]] as const) {
      const parts = give(layout, warned);
      const part = named(parts, 'own:warning')!;
      expect(pieces(part), layout).toEqual(['Severe Thunderstorm Warning', 'Until 11:00 PM EDT']);
      const html = markup(part);
      expect(html).toContain('data-warning="bar"');
      expect(html).toContain(`background:${WARNING_INK.bar}`);
      // The bar's top stands where the note's bar stands; the 44 px target is centred on its 40 px.
      const box = boxOf(part, FRAMES[layout]!);
      expect(box.x, layout).toBe(x);
      expect(box.y + (WARNING_BOX.height - WARNING_BOX.bar) / 2, layout).toBeCloseTo(top, 6);
      expect(box.height, layout).toBe(44);
      // The slot is the warning's: the hero draws no note and no bar of its own.
      const hero = markup(named(parts, 'hero')!);
      expect(hero, layout).not.toContain('data-bar');
    }
  });

  it('iPhone: one label line under the feels line, a violet dot and the event; a 44 px target', () => {
    const part = named(give('iphone', warned), 'own:warning')!;
    expect(pieces(part)).toEqual(['Severe Thunderstorm Warning']);
    const html = markup(part);
    expect(html).toContain('data-warning="label"');
    expect(html).toContain('data-dot');
    expect(html).toContain(`background:${WARNING_INK.dot}`);
    // The label role sets it in capitals.
    expect(html).toMatch(/class="[^"]*label[^"]*"/);
    const box = boxOf(part, FRAMES.iphone!);
    expect(box.x).toBe(FRAMES.iphone!.margin);
    expect(box.height).toBeCloseTo(44 * FRAMES.iphone!.s, 6);
    // Under the hero's feels line and clear of the readings' column to its right.
    const readings = boxOf(named(give('iphone', warned), 'own:readings')!, FRAMES.iphone!);
    expect(box.y).toBeGreaterThanOrEqual(readings.y + readings.height);
  });

  it('a phone on its side (Short): the same label line between the feels line and the readings, its target 8 px clear of their boxes', () => {
    for (const [w, h] of [[667, 375], [560, 320], [852, 393], [640, 360]] as const) {
      const frame = frameLayout(w, h);
      expect(frame.layout, `${w}x${h}`).toBe('short');
      const give2 = (values: Values) => now.parts({
        frame,
        address: { mode: 'capture', data: 'showcase', state: null, route: 'now', place: 'atlanta-ga', kind: null } as unknown as ScreenProps['address'],
        nav: { go: (route: string, change?: unknown) => went.push([route, change]), set: () => {}, back: () => {}, openSearch: () => {}, closeSearch: () => {} } as unknown as ScreenProps['nav'],
        values,
        state: { name: null, words: [], slot: null, note: null, bare: false },
        time: { motionBars: 0, worldMinutes: 0 },
        reducedMotion: false,
      });
      expect(named(give2(day), 'own:warning'), `${w}x${h}`).toBeUndefined();
      const parts = give2(warned);
      const part = named(parts, 'own:warning')!;
      expect(pieces(part), `${w}x${h}`).toEqual(['Severe Thunderstorm Warning']);
      const html = markup(part);
      expect(html).toContain('data-warning="label"');
      expect(html).toContain('data-dot');
      const box = boxOf(part, frame);
      const s = frame.s;
      expect(box.x).toBe(frame.margin);
      expect(box.height).toBeCloseTo(44 * s, 6);
      expect(box.width).toBeCloseTo(WARNING_BOX.widthLabel * s, 6);
      // The line's top stands under the feels line's top (the hero's box begins 48 px under the frame's top, the feels line 110 px under that).
      expect(box.y + WARNING_BOX.leadShort * s).toBeCloseTo(frame.top + (48 + 110 + SHORT_WARNING_UNDER_FEELS) * s, 6);
      // Two controls keep 8 px between their boxes (SCREENS 9): the four readings under it, the hours to its right.
      for (const name of ['reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun']) {
        const reading = boxOf(named(parts, name)!, frame);
        expect(reading.y - (box.y + box.height), `${w}x${h} ${name}`).toBeGreaterThanOrEqual(8 * s - 1e-6);
      }
      for (const hour of parts.filter((p) => p.name.startsWith('hour:'))) {
        const other = boxOf(hour, frame);
        const left = hour.at.hang?.[0] === 'centre' ? other.x - other.width / 2 : other.x;
        expect(left - (box.x + box.width), `${w}x${h} ${hour.name}`).toBeGreaterThanOrEqual(8 * s - 1e-6);
      }
      expect(part.spoken).toBe('Severe Thunderstorm Warning. Until 11:00 PM EDT. Opens Storm.');
    }
  });

  it('it is a control: read aloud with both lines, and pressed it opens Storm on the warning\'s storm', () => {
    for (const layout of Object.keys(FRAMES)) {
      const part = named(give(layout, warned), 'own:warning')!;
      expect(part.spoken, layout).toBe('Severe Thunderstorm Warning. Until 11:00 PM EDT. Opens Storm.');
      went.length = 0;
      part.press!();
      expect(went, layout).toEqual([['storm', { storm: 'kffc-sv-0142' }]]);
    }
  });

  it('a bare state shows no warning line', () => {
    expect(named(give('desktop', warned, { state: { name: null, words: [], slot: null, note: null, bare: true } as ScreenProps['state'] }), 'own:warning')).toBeUndefined();
  });

  it('keeps clear of the ring: on iPad the box ends 12 px before the twelfth hour\'s label, on iPhone the target stands over the line', () => {
    // MEASURED on the build with Atlanta in view: the label of the twelfth hour starts at x 336 on iPad; on iPhone
    // the line is 224 px long with its dot and the ring's top label starts 18 px under the line's top.
    expect(44 + WARNING_BOX.widthPad).toBeLessThanOrEqual(336 - 12);
    expect(WARNING_BOX.widthLabel).toBeGreaterThanOrEqual(224);
    expect(WARNING_BOX.leadLabel - WARNING_BOX.height + 18).toBeGreaterThanOrEqual(8);
    expect(WARNING_BOX.leadLabel).toBeLessThanOrEqual(WARNING_BOX.height - 8);
    // Short: the target's foot stands 8 px over the readings' boxes, which begin 32 px under the feels line's top.
    expect(SHORT_WARNING_UNDER_FEELS + WARNING_BOX.height - WARNING_BOX.leadShort).toBeLessThanOrEqual(32 - 8);
  });
});
