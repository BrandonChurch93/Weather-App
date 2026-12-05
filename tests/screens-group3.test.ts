// Storm and Warning (kit/spec/SCREENS.md, section 4, screens 13 and 14): on
// the showcase day each gives the parts SCREENS names with the day's values;
// a part with no value is left out; the heading opens Warning and the sheet's
// close control returns to Storm.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Value, Values } from '../src/ui/screens/contract';
import { ROD, SHEET, STORM_PLACES } from '../src/ui/screens/group3/places';
import { warningParts } from '../src/ui/screens/group3/sheet';
import { rodMarks, rodY, stormFacts } from '../src/ui/screens/group3/storm';
import storm from '../src/ui/screens/storm';
import warning from '../src/ui/screens/warning';
import { diskSet, SHOWCASE } from './dataSet';
import { ROOT } from './helpers';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852], short: [740, 360], glance: [300, 300] } as const;
type Layout = keyof typeof FRAMES;
const REFERENCE = ['desktop', 'ipad', 'iphone'] as const;

const EMPTY: Values = { get: () => undefined, count: () => 0, ids: () => [], mode: 'showcase' } as unknown as Values;
let day: Values;

beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co');
});

const without = (values: Values, ...gone: string[]): Values => ({ ...values, get: (name: string) => (gone.includes(name) ? undefined : values.get(name as never)) }) as unknown as Values;
const withValue = (values: Values, name: string, value: Value): Values => ({ ...values, get: (asked: string) => (asked === name ? value : values.get(asked as never)) }) as unknown as Values;

function props(layout: Layout, values: Values, route: string, went: string[] = [], state: Partial<ScreenProps['state']> = {}): ScreenProps {
  const [W, H] = FRAMES[layout];
  const frame = frameLayout(W, H);
  expect(frame.layout).toBe(layout);
  const never = () => undefined;
  return {
    frame,
    address: { route, place: 'denver-co' },
    nav: { go: (to: string) => went.push(to), set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false, ...state },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}

const partsOf = (screen: ScreenDefinition, layout: Layout, values: Values): ScreenPart[] => screen.parts(props(layout, values, screen.route));
const html = (part: ScreenPart | undefined): string => (part === undefined ? '' : renderToStaticMarkup(part.content as ReactElement));
const textOf = (part: ScreenPart | undefined): string => html(part).replace(/<[^>]+>/g, '\u0001').replace(/\u0001+/g, '|').replace(/^\||\|$/g, '').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
const named = (parts: ScreenPart[], name: string): ScreenPart | undefined => parts.find((p) => p.name === name);

describe('Storm', () => {
  it('is no longer a stand-in, and neither is Warning', () => {
    expect(storm.standIn).toBe(false);
    expect(warning.standIn).toBe(false);
  });

  it.each(REFERENCE)('%s: the heading, the four facts and the rod marks of the showcase day', (layout) => {
    const parts = partsOf(storm, layout, day);
    expect(parts.map((p) => p.name)).toEqual(['title', 'fact:0', 'fact:1', 'fact:2', 'fact:3', 'own:rod-top', 'own:rod-40000', 'own:rod-30000', 'own:rod-20000', 'own:rod-10000']);
    expect(textOf(named(parts, 'title'))).toBe(`${day.get('storm.event')!.text}|${day.get('storm.place')!.text}, ${day.get('storm.state')!.text}|${day.get('storm.until')!.text}`);
    const short = layout === 'iphone';
    expect(textOf(named(parts, 'fact:0'))).toBe(`MOVING|NE 25|mph${day.get('storm.toward') ? `|${day.get('storm.toward')!.text}` : ''}`);
    expect(textOf(named(parts, 'fact:1'))).toBe(`${short ? 'GUST' : 'TOP GUST'}|70|mph`);
    expect(textOf(named(parts, 'fact:2'))).toBe(`${short ? 'HAIL' : 'LARGEST HAIL'}|1.00|in|Quarter size`);
    expect(textOf(named(parts, 'fact:3'))).toBe('CLOUD TOP|50,000|ft');
    expect(textOf(named(parts, 'own:rod-top'))).toBe('50,000|ft');
    expect(['own:rod-40000', 'own:rod-30000', 'own:rod-20000', 'own:rod-10000'].map((name) => textOf(named(parts, name)))).toEqual(['40,000', '30,000', '20,000', '10,000']);
  });

  it.each(REFERENCE)('%s: exactly one part is the title, and it is the control that opens Warning', (layout) => {
    const went: string[] = [];
    const parts = storm.parts(props(layout, day, 'storm', went));
    const titles = parts.filter((p) => p.title);
    expect(titles.map((p) => p.name)).toEqual(['title']);
    expect(titles[0]!.spoken).toMatch(/Opens Warning\.$/);
    titles[0]!.press!();
    expect(went).toEqual(['warning']);
    expect(parts.filter((p) => p.press).map((p) => p.name)).toEqual(['title']);
  });

  it.each(REFERENCE)('%s: a fact with no value is hidden and the others close up', (layout) => {
    const parts = partsOf(storm, layout, without(day, 'storm.gust'));
    expect(parts.filter((p) => p.name.startsWith('fact:')).map((p) => p.name)).toEqual(['fact:0', 'fact:1', 'fact:2']);
    expect(textOf(named(parts, 'fact:1'))).toMatch(/^(LARGEST )?HAIL\|/);
    expect(named(parts, 'fact:1')!.at.x).toBe(STORM_PLACES[layout].facts[1]![0]);
  });

  it.each(['desktop', 'ipad', 'iphone', 'short', 'glance'] as const)('%s: with an empty slot nothing that needs a value is given, and the title is still there', (layout) => {
    const parts = partsOf(storm, layout, EMPTY);
    expect(parts.map((p) => p.name)).toEqual(['title']);
    expect(parts[0]!.press).toBeUndefined();
    expect(textOf(parts[0])).toBe('Storm');
  });

  it('storm-ended: the end line is the state\'s and the dot is no longer violet', () => {
    const went: string[] = [];
    const ended = storm.parts(props('desktop', day, 'storm', went, { name: 'storm-ended', slot: 'end-line', words: ['Ended 11:00 PM EDT'] } as never));
    expect(textOf(named(ended, 'title'))).toMatch(/\|Ended 11:00 PM EDT$/);
    expect(html(named(ended, 'title'))).toContain('data-warning-dot="ended"');
    expect(html(named(partsOf(storm, 'desktop', day), 'title'))).toContain('data-warning-dot="live"');
    expect(ended.filter((p) => p.name.startsWith('fact:'))).toHaveLength(4);
  });

  it('R28: a top that is not a round 10,000 stands at its true height and a round mark within 4,000 ft is left out', () => {
    expect(rodMarks({ text: '47,000 ft', spoken: '', raw: 47000 }).map((m) => m.ft)).toEqual([47000, 40000, 30000, 20000, 10000]);
    expect(rodMarks({ text: '42,000 ft', spoken: '', raw: 42000 }).map((m) => m.ft)).toEqual([42000, 30000, 20000, 10000]);
    expect(rodMarks(undefined)).toEqual([]);
  });

  it.each(REFERENCE)('%s: the rod marks stand on the rod box of the config, evenly spaced, the top mark by its top', (layout) => {
    const box = (loadConfig().camera as never as { screens: Record<string, Record<string, { rodBox: { x0: number; x1: number; y0: number; y1: number } }>> }).screens.storm![layout]!.rodBox;
    const parts = partsOf(storm, layout, day).filter((p) => p.name.startsWith('own:rod-'));
    const ys = parts.map((p) => p.at.y);
    expect(ys[0]).toBeCloseTo(box.y0 + ROD[layout].topDrop, 6);
    const steps = ys.slice(1).map((y, i) => y - ys[i]!);
    for (const step of steps) expect(step).toBeCloseTo(steps[0]!, 3);
    expect(rodY(box, layout, 50000, 0)).toBeCloseTo(box.y1 - ROD[layout].footLift, 6);
    for (const p of parts) expect(p.at.x).toBe(box.x1 + ROD[layout].out);
    expect(storm.parts(props(layout, withValue(day, 'storm.top', { text: '47,000 ft', spoken: '', raw: 47000 }), 'storm')).find((p) => p.name === 'own:rod-top')!.at.y).toBeCloseTo(ys[0]!, 6);
  });

  it('the facts carry the long labels unless asked for the short ones', () => {
    expect(stormFacts(day, false).map((f) => f.label)).toEqual(['MOVING', 'TOP GUST', 'LARGEST HAIL', 'CLOUD TOP']);
    expect(stormFacts(day, true).map((f) => f.label)).toEqual(['MOVING', 'GUST', 'HAIL', 'CLOUD TOP']);
  });
});

describe('Warning', () => {
  it.each(REFERENCE)('%s: one part, the sheet, a dialog named as SCREENS 9 names it, in its box', (layout) => {
    const parts = partsOf(warning, layout, day);
    expect(parts.map((p) => p.name)).toEqual(['own:sheet']);
    const sheet = parts[0]!;
    expect(sheet.role).toBe('dialog');
    expect(sheet.title).toBe(true);
    expect(sheet.spoken).toBe('Severe thunderstorm warning');
    const box = SHEET[layout].box;
    if (layout === 'iphone') {
      // From its top to the foot of the frame, at the frame's own width.
      const frame = frameLayout(393, 852);
      expect([sheet.at.x, sheet.at.y, sheet.at.width, sheet.at.space]).toEqual([0, frame.y(box.top, 'top'), 393, 'frame']);
      expect(sheet.at.y + sheet.at.height!).toBe(852);
    }
    else expect([sheet.at.x, sheet.at.y, sheet.at.width, sheet.at.height]).toEqual([box.left, box.top, box.width, box.height]);
  });

  it.each(REFERENCE)('%s: the heading, the four facts with the long labels, and the seven parts in order', (layout) => {
    const text = textOf(partsOf(warning, layout, day)[0]);
    const wanted = [
      day.get('storm.event')!.text, 'MOVING', 'TOP GUST', 'LARGEST HAIL', 'CLOUD TOP',
      day.get('warning.text')!.text, 'HAZARD', day.get('warning.hazard')!.text, 'SOURCE', day.get('warning.source')!.text, 'IMPACT', day.get('warning.impact')!.text,
      'WHAT TO DO', day.get('warning.action')!.text, 'IN THE PATH', day.get('warning.path')!.text,
      `${day.get('warning.office')!.text} \u00b7 Issued ${day.get('warning.issued')!.text}`,
    ];
    let from = 0;
    for (const words of wanted) {
      const at = text.indexOf(words, from);
      expect(at, words).toBeGreaterThanOrEqual(from);
      from = at + words.length;
    }
    expect(text).not.toMatch(/\|(GUST|HAIL)\|/);
  });

  it('a part the warning does not have is hidden with its label', () => {
    expect(warningParts(day).map((p) => p.id)).toEqual(['text', 'hazard', 'source', 'impact', 'action', 'path', 'office']);
    expect(warningParts(without(day, 'warning.impact', 'warning.path')).map((p) => p.id)).toEqual(['text', 'hazard', 'source', 'action', 'office']);
    const text = textOf(partsOf(warning, 'desktop', without(day, 'warning.impact'))[0]);
    expect(text).not.toContain('IMPACT');
    expect(warningParts(without(day, 'warning.issued')).at(-1)!.text).toBe(day.get('warning.office')!.text);
    expect(warningParts(EMPTY)).toEqual([]);
  });

  it('the close control is a real control named "Close", and the sheet holds no other', () => {
    const markup = html(partsOf(warning, 'desktop', day)[0]);
    expect(markup.match(/<button/g)).toHaveLength(1);
    expect(markup).toMatch(/<button[^>]*aria-label="Close"/);
    expect(html(partsOf(warning, 'iphone', day)[0])).toContain('data-grab');
    expect(markup).not.toContain('data-grab');
  });
});

describe('group 3 files', () => {
  it('nothing in them reads a clock or a random number, and no copy breaks the rules', () => {
    const dir = join(ROOT, 'src/ui/screens/group3');
    const files = [...readdirSync(dir).map((name) => join(dir, name)), join(ROOT, 'src/ui/screens/storm.tsx'), join(ROOT, 'src/ui/screens/warning.tsx')];
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      expect(text, file).not.toMatch(/Math\.random|Date\.now|performance\.now|new Date\(/);
      expect(text, file).not.toMatch(/\u2014|°C|km\/h|hPa/);
    }
  });
});
