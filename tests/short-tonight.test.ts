// Tonight on the Short layout (a phone on its side, a wide low window): the sentence and the ribbon's labelled points
// (kit/spec/SCREENS.md 4, screen 2). Before this file the sentence stood under the title, where the ribbon's first
// points stand on a Short frame, and "NOW 64°" was written across "Rain ends by 10 PM." Held here: the sentence stands
// beside the title where the frame is wide enough, its last line on the place line's row; no labelled point's type
// crosses the title block's on any Short frame (a point that would is not written); a phone on its side keeps all nine.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { labelWide, roleHigh, roleWide } from '../src/ui/frame/typeBox';
import { frameLayout } from '../src/ui/layout/layout';
import type { PartBlock, ScreenDefinition, ScreenPart, ScreenProps, Value, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { TITLE_ROWS } from '../src/ui/screens/shared/TitleBlock';
import { POINT_GAP, SHORT_ASIDE_GAP, SHORT_TEXT_CLEAR } from '../src/ui/screens/tonight';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const never = () => undefined;
/** Phones on their side and two wide low windows. */
const PHONES = [[667, 375], [704, 396], [740, 360], [800, 360], [812, 375], [844, 390], [852, 393], [896, 414], [932, 430], [1024, 600], [1200, 500]] as const;
const HOURS = [0, 2, 4, 6, 8, 10, 12, 14, 16].map((k) => `hour:${k}`);

function propsOf(size: readonly [number, number], route: string, values: Values): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { ...parseAddress(`#/${route}`, CONFIG), mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const partsOf = (route: string, props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(props);
const named = (parts: ScreenPart[], name: string): ScreenPart => parts.find((part) => part.name === name)!;
interface Ink { x0: number; x1: number; y0: number; y1: number }
/** The type's box of a part placed from the frame's top left. */
const blockOf = (part: ScreenPart): PartBlock => part.block as PartBlock;
const textInk = (part: ScreenPart): Ink => ({ x0: part.at.x + (blockOf(part).x ?? 0), x1: part.at.x + (blockOf(part).x ?? 0) + (blockOf(part).width ?? 0), y0: part.at.y + (blockOf(part).y ?? 0), y1: part.at.y + (blockOf(part).y ?? 0) + (blockOf(part).height ?? 0) });
/** The type's box of a labelled point: its label over its temperature, centred on the point, from 2 px over it. */
function pointInk(part: ScreenPart, values: Values): Ink {
  const k = Number(part.name.replace('hour:', ''));
  const half = Math.max(labelWide(values.get(`hour[${k}].label`)!.text, 'short'), roleWide((k === 0 ? values.get('now.temp') : values.get(`hour[${k}].temp`))!.text, 'value', 'short')) / 2;
  return { x0: part.at.x - half, x1: part.at.x + half, y0: part.at.y - 2, y1: part.at.y + roleHigh('label', 'short') + POINT_GAP.iphone + roleHigh('value', 'short') };
}
const cross = (a: Ink, b: Ink, clear = 0): boolean => a.x0 - clear < b.x1 && b.x0 < a.x1 + clear && a.y0 - clear < b.y1 && b.y0 < a.y1 + clear;
/** The values with one of them written anew. */
function swap(values: Values, name: string, value: Value | undefined): Values {
  return { ...values, get: (asked: string) => (asked === name ? value : values.get(asked as never)), count: (asked: string) => values.count(asked as never) } as unknown as Values;
}

describe('Short: Tonight keeps its sentence and its hours apart', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('the sentence stands beside the title, its last line on the place line\'s row, inside the frame', () => {
    for (const size of PHONES) {
      const props = propsOf(size, 'tonight', showcase);
      expect(props.frame.layout, size.join('x')).toBe('short');
      const parts = partsOf('tonight', props);
      const title = named(parts, 'title');
      const headline = named(parts, 'headline');
      expect(headline.at.x, size.join('x')).toBeCloseTo(title.at.x + (blockOf(title).width ?? 0) + SHORT_ASIDE_GAP, 6);
      // Two lines on the showcase day: the second stands on the place line's row.
      expect(headline.at.y + TITLE_ROWS.iphone.step, size.join('x')).toBeCloseTo(title.at.y + TITLE_ROWS.iphone.place, 6);
      const ink = textInk(headline);
      expect(ink.x1, size.join('x')).toBeLessThanOrEqual(size[0] - props.frame.margin);
      expect(cross(ink, textInk(title)), size.join('x')).toBe(false);
    }
  });

  it('a phone on its side keeps all nine labelled hours, none across the title block', () => {
    for (const size of PHONES) {
      const props = propsOf(size, 'tonight', showcase);
      const parts = partsOf('tonight', props);
      expect(parts.filter((part) => part.name.startsWith('hour:')).map((part) => part.name), size.join('x')).toEqual(HOURS);
      expect(parts.some((part) => part.name === 'own:travel'), size.join('x')).toBe(true);
    }
  });

  it('on every Short frame no labelled point crosses the title or the sentence, with 4 px between them', () => {
    let left = 0;
    for (let W = 560; W <= 1290; W += 10) {
      for (let H = 320; H <= 630; H += 10) {
        const props = propsOf([W, H], 'tonight', showcase);
        if (props.frame.layout !== 'short') continue;
        const parts = partsOf('tonight', props);
        const text = [textInk(named(parts, 'title')), textInk(named(parts, 'headline'))];
        const hours = parts.filter((part) => part.name.startsWith('hour:'));
        left += HOURS.length - hours.length;
        for (const hour of hours) for (const box of text) expect(cross(box, pointInk(hour, showcase), SHORT_TEXT_CLEAR - 0.001), `${hour.name} ${W}x${H}`).toBe(false);
      }
    }
    // The least frames have no room for the first points beside the title: some labels are left out there, and only there.
    expect(left).toBeGreaterThan(0);
    expect(partsOf('tonight', propsOf([560, 320], 'tonight', showcase)).filter((part) => part.name.startsWith('hour:')).length).toBeLessThan(HOURS.length);
  });

  it('a sentence too wide to stand beside the title stays under it, and the points it would cross are not written', () => {
    const long = swap(showcase, 'tonight.summary', { text: 'Rain and thunderstorms ending late this evening across the whole of the Front Range, then clearing skies overnight. A sunny and much warmer morning.', spoken: '', raw: null } as unknown as Value);
    const props = propsOf([667, 375], 'tonight', long);
    const parts = partsOf('tonight', props);
    const title = named(parts, 'title');
    const headline = named(parts, 'headline');
    expect(headline.at.x).toBe(title.at.x);
    expect(headline.at.y).toBeCloseTo(title.at.y + TITLE_ROWS.iphone.sentence, 6);
    for (const hour of parts.filter((part) => part.name.startsWith('hour:'))) expect(cross(textInk(headline), pointInk(hour, long), SHORT_TEXT_CLEAR - 0.001), hour.name).toBe(false);
  });

  it('nothing else changes: Week on Short keeps its sentence under the title; Desktop, iPad and iPhone keep theirs', () => {
    const week = partsOf('week', propsOf([852, 393], 'week', showcase));
    expect(named(week, 'headline').at.x).toBe(named(week, 'title').at.x);
    for (const size of [[1408, 792], [1194, 834], [393, 852]] as const) {
      const parts = partsOf('tonight', propsOf(size, 'tonight', showcase));
      expect(named(parts, 'headline').at.x, size.join('x')).toBe(named(parts, 'title').at.x);
      expect(named(parts, 'headline').at.y, size.join('x')).toBeGreaterThan(named(parts, 'title').at.y);
    }
    const glance = partsOf('tonight', propsOf([320, 240], 'tonight', showcase));
    expect(glance.map((part) => part.name)).toEqual(['title']);
  });
});
