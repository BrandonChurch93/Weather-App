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
import { HEADING, PLACE_TRACKING_EM, ROD, SHEET, STORM_PLACES } from '../src/ui/screens/group3/places';
import { warningParts } from '../src/ui/screens/group3/sheet';
import { rodMarks, rodY, stormFacts } from '../src/ui/screens/group3/storm';
import storm from '../src/ui/screens/storm';
import warning from '../src/ui/screens/warning';
import wind from '../src/ui/screens/wind';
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
    // Restated: the picture's name read aloud is a part of the page too (tests/pictures-named.test.ts).
    // Restated again: so is the polite status that says the place in view (tests/place-announced.test.ts).
    expect(parts.map((p) => p.name)).toEqual(['title', 'fact:0', 'fact:1', 'fact:2', 'fact:3', 'own:rod-top', 'own:rod-40000', 'own:rod-30000', 'own:rod-20000', 'own:rod-10000', 'own:picture', 'own:said-place']);
    expect(textOf(named(parts, 'title'))).toBe(`${day.get('storm.event')!.text}|${day.get('storm.place')!.text}, ${day.get('storm.state')!.text}|${day.get('storm.until')!.text}`);
    const short = layout === 'iphone';
    expect(textOf(named(parts, 'fact:0'))).toBe(`MOVING|NE 25|mph${day.get('storm.toward') ? `|${day.get('storm.toward')!.text}` : ''}`);
    expect(textOf(named(parts, 'fact:1'))).toBe(`${short ? 'GUST' : 'TOP GUST'}|70|mph`);
    expect(textOf(named(parts, 'fact:2'))).toBe(`${short ? 'HAIL' : 'LARGEST HAIL'}|1.00|in|Quarter size`);
    expect(textOf(named(parts, 'fact:3'))).toBe('CLOUD TOP|50,000|ft');
    expect(textOf(named(parts, 'own:rod-top'))).toBe('50,000|ft');
    expect(['own:rod-40000', 'own:rod-30000', 'own:rod-20000', 'own:rod-10000'].map((name) => textOf(named(parts, name)))).toEqual(['40,000', '30,000', '20,000', '10,000']);
  });

  it.each(REFERENCE)('%s: exactly one part is the title; it names the screen in a heading and holds the one control, which opens Warning', (layout) => {
    const parts = storm.parts(props(layout, day, 'storm'));
    const titles = parts.filter((p) => p.title);
    expect(titles.map((p) => p.name)).toEqual(['title']);
    const markup = html(titles[0]);
    expect(markup).toMatch(/^<div[^>]*><h1[^>]*><button[^>]*aria-label="[^"]*Opens Warning\."[^>]*data-control="heading"/);
    expect(parts.map((p) => html(p)).join('').match(/<button/g)).toHaveLength(1);
    expect(parts.filter((p) => p.press)).toEqual([]);
    expect(html(partsOf(warning, layout, day).at(-1)!)).toMatch(/<h1[^>]*>.*SEVERE THUNDERSTORM WARNING.*<\/h1>/);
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
    expect(html(parts[0])).not.toContain('<button');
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

  it.each(REFERENCE)('%s 13: "ft" at the rod\'s top mark is written at the mark\'s own size, as the picture has it', (layout) => {
    // MEASURED on approved Desktop 13: "ft" at 12 px beside "50,000" at 12 px; as the unit role it stood at 13 px.
    expect(html(named(partsOf(storm, layout, day), 'own:rod-top'))).toMatch(/<span class="[^"]*unit[^"]*" style="[^"]*font-size:inherit[^"]*">ft<\/span>/);
  });

  it('Desktop 14, iPad 14, iPhone 14: the hazard reads in full white at weight 500 and the other parts keep the body\'s 450', () => {
    // MEASURED on approved Desktop 14: "70 mph wind gusts and quarter size hail." carries a tenth more ink than at the body's 450.
    const css = readFileSync(join(ROOT, 'src/ui/screens/group3/group3.module.css'), 'utf8');
    expect(css).toMatch(/\.hazard \{ color: #fff; font-weight: 500; \}/);
    expect(css).not.toMatch(/\.office \{[^}]*font-weight/);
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
  it.each(REFERENCE)('%s 14: the rod keeps its five marks behind the sheet, where Storm has them, and the sheet is drawn last, over them', (layout) => {
    // Desktop 14, iPad 14 and iPhone 14 show "50,000 ft", "40,000", "30,000" beside the rod with the sheet open
    // (and "20,000", "10,000" where the sheet does not cover them): opening the sheet moves nothing behind it.
    const marks = (parts: ScreenPart[]) => parts.filter((p) => p.name.startsWith('own:rod-')).map((p) => [p.name, textOf(p), p.at.x, p.at.y]);
    const parts = partsOf(warning, layout, day);
    expect(parts.map((p) => p.name)).toEqual(['own:rod-top', 'own:rod-40000', 'own:rod-30000', 'own:rod-20000', 'own:rod-10000', 'own:sheet']);
    expect(marks(parts)).toEqual(marks(partsOf(storm, layout, day)));
    expect(marks(parts).map((mark) => mark[1])).toEqual(['50,000|ft', '40,000', '30,000', '20,000', '10,000']);
    // No storm top, no marks; the sheet alone.
    expect(partsOf(warning, layout, without(day, 'storm.top')).map((p) => p.name)).toEqual(['own:sheet']);
  });

  it.each(REFERENCE)('%s: the sheet, a dialog named as SCREENS 9 names it, in its box', (layout) => {
    const parts = partsOf(warning, layout, day);
    expect(parts.filter((p) => !p.name.startsWith('own:rod-')).map((p) => p.name)).toEqual(['own:sheet']);
    const sheet = parts.at(-1)!;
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
    const text = textOf(partsOf(warning, layout, day).at(-1)!);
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
    const text = textOf(partsOf(warning, 'desktop', without(day, 'warning.impact')).at(-1)!);
    expect(text).not.toContain('IMPACT');
    expect(warningParts(without(day, 'warning.issued')).at(-1)!.text).toBe(day.get('warning.office')!.text);
    expect(warningParts(EMPTY)).toEqual([]);
  });

  it.each(REFERENCE)('%s: with an empty slot the sheet still names the screen and keeps its close control', (layout) => {
    const markup = html(partsOf(warning, layout, EMPTY).at(-1)!);
    expect(/<h1[^>]*>([^<]*)<\/h1>/.exec(markup)![1]).toBe('Warning');
    expect(markup).toMatch(/<button[^>]*aria-label="Close"/);
    expect(markup).not.toContain('data-warning-part');
    expect(markup).not.toContain('data-storm-fact');
  });

  it('the close control is a real control named "Close", and the sheet holds no other', () => {
    const markup = html(partsOf(warning, 'desktop', day).at(-1)!);
    expect(markup.match(/<button/g)).toHaveLength(1);
    expect(markup).toMatch(/<button[^>]*aria-label="Close"/);
    expect(html(partsOf(warning, 'iphone', day).at(-1)!)).toContain('data-grab');
    expect(markup).not.toContain('data-grab');
  });
});

describe('the data note (R49)', () => {
  const offline = { name: 'offline', note: 'No connection \u00b7 Updated 6:12 PM' } as never;

  it.each(REFERENCE)('%s: on a reading page it follows the line under the reading, after a raised dot', (layout) => {
    const line = named(wind.parts(props(layout, day, 'wind', [], offline)), 'own:line');
    expect(html(line)).toContain('data-state-note');
    expect(textOf(line)).toMatch(/\| \u00b7 \|?No connection \u00b7 Updated 6:12 PM$/);
    expect(html(named(partsOf(wind, layout, day), 'own:line'))).not.toContain('data-state-note');
    // With nothing left to show, the note stands alone, with no dot before it.
    const bare = named(wind.parts(props(layout, EMPTY, 'wind', [], { ...(offline as object), bare: true } as never)), 'own:line');
    expect(textOf(bare)).toBe('No connection \u00b7 Updated 6:12 PM');
  });

  it.each(REFERENCE)('%s: on Storm and Warning it follows the end line', (layout) => {
    const title = named(storm.parts(props(layout, day, 'storm', [], offline)), 'title');
    expect(textOf(title)).toMatch(/Until 11:00 PM EDT\| \u00b7 \|?No connection \u00b7 Updated 6:12 PM$/);
    expect(html(warning.parts(props(layout, day, 'warning', [], offline)).at(-1)!)).toContain('data-state-note');
    expect(html(partsOf(storm, layout, day)[0])).not.toContain('data-state-note');
  });
});

describe('the smallest phones of section 9 (360 x 640, 375 x 667) hold every part whole', () => {
  const small = (W: number, H: number, values: Values): ScreenPart[] => {
    const frame = frameLayout(W, H);
    expect(frame.layout).toBe('iphone');
    return wind.parts({ ...props('iphone', values, 'wind'), frame } as ScreenProps);
  };
  const widthOf = (part: ScreenPart): number => Number(/style="[^"]*?width:([\d.]+)px/.exec(html(part))![1]);

  it.each([[360, 640], [375, 667], [393, 852]] as const)('%i x %i: the third fact ends inside the frame, as far from its edge as on the reference frame', (W, H) => {
    const frame = frameLayout(W, H);
    const facts = small(W, H, day).filter((p) => p.name.startsWith('fact:'));
    expect(facts.length).toBeGreaterThan(0);
    // The reference frame leaves 19 px at the right of the third fact (393 - 20 - 3 x 118); a narrower phone keeps them.
    for (const fact of facts) expect(frame.x(fact.at.x) + widthOf(fact)).toBeLessThanOrEqual(W - 19 + 0.001);
    if (W === 393) expect(widthOf(facts[0]!)).toBe(118);
  });

  it.each([[360, 640], [375, 667], [393, 852]] as const)('%i x %i: the hour chart ends inside the frame', (W, H) => {
    const frame = frameLayout(W, H);
    const chart = named(small(W, H, day), 'own:chart');
    expect(chart).toBeDefined();
    expect(frame.x(chart!.at.x) + widthOf(chart!)).toBeLessThanOrEqual(W + 0.001);
  });

  it.each([[360, 640, 4], [375, 667, 4], [393, 852, 4]] as const)('%i x %i: the marks of the ring stand clear of the row of pages and the tab pill', (W, H, count) => {
    const frame = frameLayout(W, H);
    const marks = small(W, H, day).filter((p) => p.name.startsWith('own:mark-'));
    expect(marks).toHaveLength(count);
    for (const mark of marks) expect(frame.y(mark.at.y) + 6).toBeLessThanOrEqual(frame.bands!.tabPillTop - 52);
  });
});

describe('Storm on the smallest phones of section 9', () => {
  it.each([[360, 640, 5, '50,000'], [375, 667, 5, '50,000'], [390, 844, 5, '50,000|ft'], [393, 852, 5, '50,000|ft']] as const)('%i x %i: the four facts stand inside the frame over its foot, and the rod marks where each has room (the top one its number alone where "ft" has none)', (W, H, marks, top) => {
    const frame = frameLayout(W, H);
    expect(frame.layout).toBe('iphone');
    const parts = storm.parts({ ...props('iphone', day, 'storm'), frame } as ScreenProps);
    const facts = parts.filter((p) => p.name.startsWith('fact:'));
    expect(facts).toHaveLength(4);
    // The widths of the day's four facts as drawn at 393 x 852: "NE 25 mph", "70 mph", "Quarter size", "50,000 ft".
    const drawn = [86, 46, 70, 70];
    for (const [i, fact] of facts.entries()) {
      expect(fact.at.from).toEqual(['left', 'bottom']);
      expect(frame.x(fact.at.x) + drawn[i]!).toBeLessThanOrEqual(W);
      if (i > 0) expect(frame.x(fact.at.x)).toBeGreaterThanOrEqual(frame.x(facts[i - 1]!.at.x) + drawn[i - 1]! + 8);
      expect(frame.y(fact.at.y, 'bottom')).toBeLessThan(H - 49);
      expect(frame.y(fact.at.y, 'bottom')).toBeGreaterThan(frame.y(120 + 65, 'top'));
    }
    const xs = facts.map((fact) => fact.at.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    if (W === 393) expect(xs).toEqual(STORM_PLACES.iphone.facts.map(([x]) => x));
    const rod = parts.filter((p) => p.name.startsWith('own:rod-'));
    expect(rod).toHaveLength(marks);
    expect(textOf(named(parts, 'own:rod-top'))).toBe(top);
    expect(rod.slice(1).map((p) => textOf(p))).toEqual(['40,000', '30,000', '20,000', '10,000']);
    // Each mark ends 6 px or more inside the frame's right edge (its type's safe width) and stands under the search button.
    for (const mark of rod) {
      const block = mark.block || { x: 0, width: 0 };
      expect(frame.x(mark.at.x, 'centre') + ((block.x ?? 0) + (block.width ?? 0)) * frame.s).toBeLessThanOrEqual(W - 6 + 0.001);
      expect(frame.y(mark.at.y, 'middle')).toBeGreaterThan(frame.y(88, 'top'));
    }
  });

  it('320 x 640, under the least frame of the full app: the rod has no room for a mark at its right, so none stands', () => {
    const frame = frameLayout(320, 640);
    expect(frame.layout).toBe('iphone');
    const parts = storm.parts({ ...props('iphone', day, 'storm'), frame } as ScreenProps);
    expect(parts.filter((p) => p.name.startsWith('own:rod-'))).toHaveLength(0);
    expect(parts.filter((p) => p.name.startsWith('fact:'))).toHaveLength(4);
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

describe('The Warning sheet: its drag and its focus (R30, section 9)', () => {
  it('takes the three tops of R30 from the frame, and its own box rests at the first', async () => {
    const { SHEET_TOPS } = await import('../src/ui/frame/sheet');
    const { SHEET, SHEET_GRIP } = await import('../src/ui/screens/group3/places');
    expect(SHEET.iphone.box.top).toBe(SHEET_TOPS.rest);
    expect(SHEET_TOPS).toEqual({ rest: 371, raised: 104, close: 500 });
    // The strip that takes the drag is a 44 px target and ends left of the close button.
    expect(SHEET_GRIP.height).toBeGreaterThanOrEqual(44);
    expect(SHEET_GRIP.rightIn).toBeGreaterThanOrEqual(SHEET.iphone.closeIn + SHEET.iphone.close);
    const sheet = html(warning.parts(props('iphone', day, 'warning')).at(-1)!);
    expect(sheet).toContain('data-sheet-grip=""');
    expect(sheet).toContain('data-sheet-at="rest"');
    expect(html(warning.parts(props('desktop', day, 'warning')).at(-1)!)).not.toContain('data-sheet-grip');
  });

  it('let go short of the closing line, springs back to its rest in 1 beat (MOTION 8.4, Leaves; 9.1 `spring`)', async () => {
    const { sheetSprung, SHEET_BACK_BEATS } = await import('../src/ui/screens/group3/sheet');
    expect(SHEET_BACK_BEATS).toBe(1);
    // Let go 100 px under its rest: it starts where the finger left it and is at rest on the beat.
    expect(sheetSprung(100, 0, 0)).toBe(100);
    expect(sheetSprung(100, 0, 1)).toBeCloseTo(0, 9);
    expect(sheetSprung(100, 0, 3)).toBeCloseTo(0, 9);
    // Fast at first: over three quarters of the way in the first half of the beat.
    expect(sheetSprung(100, 0, 0.5)).toBeLessThan(25);
    // It passes its rest by no more than 5% of the way, once, and comes back.
    const way = Array.from({ length: 201 }, (_, at) => sheetSprung(100, 0, at / 200));
    expect(Math.min(...way)).toBeLessThan(0);
    expect(Math.min(...way)).toBeGreaterThanOrEqual(-5 - 1e-9);
    expect(way.filter((top, at) => at > 0 && Math.sign(top) !== Math.sign(way[at - 1]!) && top !== 0 && way[at - 1] !== 0)).toHaveLength(1);
    // To the raised rest the same, from wherever it was let go.
    expect(sheetSprung(-200, -267, 0)).toBe(-200);
    expect(sheetSprung(-200, -267, 1)).toBeCloseTo(-267, 9);
    // The sheet at rest draws no way back: the page as it is opened stands at its rest.
    expect(html(warning.parts(props('iphone', day, 'warning')).at(-1)!)).toContain('data-sheet-at="rest"');
  });

  it('keeps the words of the iPhone sheet off the home bar (R01, SCREENS 10: type keeps to the insets)', () => {
    const [W, H] = FRAMES.iphone;
    const frame = frameLayout(W, H, { top: 54, right: 0, bottom: 22, left: 0 });
    const phone = html(warning.parts({ ...props('iphone', day, 'warning'), frame }).at(-1)!);
    const scroll = /<div[^>]*data-sheet-scroll=""[^>]*>/.exec(phone)![0];
    // The words' column ends at the bottom inset and its last line's height fades out; the glass still runs to the foot.
    expect(scroll).toContain('bottom:22px');
    expect(scroll).toMatch(/mask-image:linear-gradient\(to bottom, ?#000 calc\(100% - \d+(\.\d+)?px\), ?transparent\)/);
    // Desktop and iPad: a panel inside the frame, no foot of its own.
    for (const layout of ['desktop', 'ipad'] as const) {
      const wide = /<div[^>]*data-sheet-scroll=""[^>]*>/.exec(html(warning.parts(props(layout, day, 'warning')).at(-1)!))![0];
      expect(wide).not.toContain('mask-image');
      expect(wide).not.toContain('bottom:');
    }
  });

  it('keeps Tab inside the dialog', async () => {
    const { nextStop } = await import('../src/ui/screens/group3/sheet');
    expect(nextStop(1, -1, false)).toBe(0);
    expect(nextStop(1, 0, false)).toBe(0);
    expect(nextStop(1, 0, true)).toBe(0);
    expect(nextStop(3, 2, false)).toBe(0);
    expect(nextStop(3, 0, true)).toBe(2);
    expect(nextStop(3, 1, false)).toBeNull();
    expect(nextStop(3, -1, true)).toBe(2);
    expect(nextStop(0, -1, false)).toBe(-1);
  });
});

describe('iPhone 13 and iPhone 14: a fact\'s value under its label', () => {
  it('iPhone 13 and iPhone 14: a fact\'s value stands 14 px under its label\'s top, on the Storm page and in the Warning sheet', () => {
    // MEASURED on the two approved pictures by the ink, ours minus the picture's before the mend: "NE 25", "70", "1.00" and "50,000"
    // y +0.8 on iPhone 13 and +1.1 on iPhone 14, their labels within 0.4.
    expect(STORM_PLACES.iphone.value).toBe(14);
  });

  it('Desktop and iPad 13 and 14: a fact\'s value stands 17.8 px under its label\'s top and its third line 40.4 px under it', () => {
    // MEASURED Dec 5, 2026, 7:45 PM MT on the approved pictures by the middle of the ink, ours minus the picture's: the values 0.0 on
    // Desktop 13 and 14 at 17.8 (at 17, the drawings' number, they stand 1.0 high: a line of type moves by whole px). "Toward Athens"
    // and "Quarter size" stood -1.0 on Desktop 13 and -1.0 and -1.5 on Desktop 14 at 39.2; at 40.4, iPad's number, 0.0, 0.0 and -0.5.
    expect(STORM_PLACES.desktop.value).toBe(17.8);
    expect(STORM_PLACES.ipad.value).toBe(17.8);
    expect(STORM_PLACES.desktop.third).toBe(40.4);
    expect(STORM_PLACES.ipad.third).toBe(40.4);
    for (const screen of [storm, warning]) {
      const drawn = partsOf(screen, 'desktop', day).map((part) => html(part)).join('');
      const thirds = drawn.match(/<span[^>]*data-fact-third=""[^>]*>/g) ?? [];
      expect(thirds.length, screen.route).toBeGreaterThan(0);
      for (const third of thirds) expect(third, screen.route).toContain('margin-top:40.4px');
    }
  });

  it('Short: a third line reads at the label\'s share of white on the Storm page; the three layouts and the Warning sheet keep the role\'s own', () => {
    // MEASURED Dec 13, 2026 (fault 598) against the bright end of the ground under it, at 0.74 of white: "Quarter size" 3.79 to 1 at
    // 568 x 320 and 3.70 at 640 x 360, where the lower facts stand on the lit ground.
    const thirdsOf = (screen: ScreenDefinition, layout: Layout): string[] => partsOf(screen, layout, day).map((part) => html(part)).join('').match(/<span[^>]*data-fact-third=""[^>]*>/g) ?? [];
    expect(thirdsOf(storm, 'short').length).toBeGreaterThan(0);
    for (const third of thirdsOf(storm, 'short')) expect(third).toContain('--type-white:0.85');
    for (const layout of REFERENCE) for (const screen of [storm, warning]) for (const third of thirdsOf(screen, layout)) expect(third, `${screen.route} ${layout}`).not.toContain('--type-white');
    for (const third of thirdsOf(warning, 'short')) expect(third).not.toContain('--type-white');
    // The units beside the values, the same way (fault 609; at 568 x 320 "ft" and "in" gave 3.68 and 4.08 to 1 at 0.74).
    const drawn = (screen: ScreenDefinition, layout: Layout): string => partsOf(screen, layout, day).filter((part) => part.name.startsWith('fact:')).map((part) => html(part)).join('');
    expect(drawn(storm, 'short').match(/--type-white:0\.92/g)?.length).toBe(4);
    for (const layout of REFERENCE) expect(drawn(storm, layout), layout).not.toContain('--type-white:0.92');
    expect(drawn(warning, 'short')).not.toContain('--type-white:0.92');
  });

  it('Storm on the lit slab: on Short the facts wear the close shadow four times and the rod\'s numbers twice; on iPhone the rod\'s numbers once; nothing else changes', () => {
    // MEASURED Dec 13, 2026 by the type judge's own run at its noon (fault 617), main 4b7d0fe1 and then this: at 568 x 320 nine words
    // under 3 to 1 ("ft" 1.91, "in" 1.98, "10,000" 2.42) and then none ("in" 3.40 the least); at 640 x 360 five and then none
    // ("Quarter size" 3.45 the least); on iPhone "10,000" 2.65 and then 3.22. The slab is glass and takes no shade from the scene.
    // The counts are the fewest that pass: one fewer of each failed ("in" 2.97 at three, "10,000" 2.95 at one and 2.65 at none).
    const close = (text: string): number => text.match(/0 0 calc\(6px \* var\(--type-s\) \* var\(--type-shade, 1\)\)/g)?.length ?? 0;
    const spans = (screen: ScreenDefinition, layout: Layout, start: string): string[] => partsOf(screen, layout, day).filter((part) => part.name.startsWith(start)).map((part) => html(part)).join('').match(/<span[^>]*text-shadow[^>]*>/g) ?? [];
    const facts = spans(storm, 'short', 'fact:');
    // Every label, value, unit and third line of the page, and no other span.
    const all = partsOf(storm, 'short', day).filter((part) => part.name.startsWith('fact:')).map((part) => html(part)).join('');
    const kinds = ['data-fact-label=""', 'data-fact-value=""', 'data-fact-third=""', '--type-white:0.92'].map((mark) => all.split(mark).length - 1);
    expect(kinds.every((count) => count > 0), kinds.join(' ')).toBe(true);
    expect(facts.length, kinds.join(' ')).toBe(kinds.reduce((a, b) => a + b, 0));
    for (const span of facts) expect(close(span)).toBe(4);
    const rodShort = spans(storm, 'short', 'own:rod-');
    expect(rodShort.length).toBeGreaterThan(0);
    for (const span of rodShort) expect(close(span)).toBe(2);
    const rodPhone = spans(storm, 'iphone', 'own:rod-');
    // Five numbers and the top mark's unit.
    expect(rodPhone.length).toBe(6);
    for (const span of rodPhone) expect(close(span)).toBe(1);
    for (const span of [...facts, ...rodShort, ...rodPhone]) expect(span).toContain('calc(14px * var(--type-s) * var(--type-shade, 1)) rgb(4 6 22 / calc(0.6 * var(--type-shade-gain, 1)))');
    expect(spans(storm, 'iphone', 'fact:')).toEqual([]);
    for (const layout of ['desktop', 'ipad'] as const) expect(spans(storm, layout, ''), layout).toEqual([]);
    // The Warning sheet's facts stand on its glass and keep the role's own shadow; its rod is the same rod on the same slab.
    for (const layout of [...REFERENCE, 'short'] as const) expect(spans(warning, layout, 'fact:'), layout).toEqual([]);
    for (const span of spans(warning, 'short', 'own:rod-')) expect(close(span)).toBe(2);
    for (const span of spans(warning, 'iphone', 'own:rod-')) expect(close(span)).toBe(1);
    for (const layout of ['desktop', 'ipad'] as const) expect(spans(warning, layout, ''), layout).toEqual([]);
  });

  it('13 and 14: the place line is tracked -0.018 em, and the end line stands 63.4 px under the block\'s top on Desktop and iPad', () => {
    // MEASURED Dec 5, 2026, 7:45 PM MT by the ink, ours minus the picture's: the right edge of "Atlanta, Georgia" +1.0 px before the
    // mend and 0.0 after on Desktop 13 and 14 (the drawings behind the pictures track the place -0.018 em); "Until 11:00 PM EDT"
    // +1.0 and +0.5 before, 0.0 and -0.5 after. The place line stays at 25.7: it reads +0.5 there and -0.5 at 25.
    expect(PLACE_TRACKING_EM).toBe(-0.018);
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      expect(readFileSync(join(ROOT, `references/drafts/layouts/html/${layout}-13.html`), 'utf8'), layout).toMatch(/\.m2-title \{[^}]*letter-spacing: -0\.018em/);
    }
    for (const layout of ['desktop', 'ipad'] as const) expect([HEADING[layout].place, HEADING[layout].until], layout).toEqual([25.7, 63.4]);
  });

  it('Desktop, iPad and iPhone 13 and 14: the warning\'s name starts 14 px from the block\'s left, the dot\'s 6 and a gap of 8', () => {
    // MEASURED on the six approved pictures by the ink's left edge, ours minus the picture's before the mend: +1.0 on
    // Desktop and iPad (a gap of 9), -1.0 on iPhone (a gap of 7); the drawings behind them give the dot a margin of 8.
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      expect([HEADING[layout].dot, HEADING[layout].dotGap], layout).toEqual([6, 8]);
      expect(readFileSync(join(ROOT, `references/drafts/layouts/html/${layout}-13.html`), 'utf8'), layout).toMatch(/\.m2-warn \{[^}]*width: 6px;[^}]*margin-right: 8px;/);
      for (const screen of [storm, warning]) {
        const drawn = partsOf(screen, layout, day).map((part) => html(part)).join('');
        expect(drawn.match(/<span[^>]*data-warning-dot="live"[^>]*>/)?.[0], `${layout} ${screen.route}`).toContain('margin-right:8px');
      }
    }
  });

  it('iPad 13 and iPad 14: a fact\'s third line stands 40.4 px under its label\'s top', () => {
    // MEASURED on the two approved pictures by the ink, ours minus the picture's before the mend: "Quarter size" y -1.3 to -1.6
    // and "Toward Athens" y -0.8 to -1.0 on iPad 13 and iPad 14, the labels and values over them within 0.5.
    expect(STORM_PLACES.ipad.third).toBe(40.4);
    for (const screen of [storm, warning]) {
      const drawn = partsOf(screen, 'ipad', day).map((part) => html(part)).join('');
      const thirds = drawn.match(/<span[^>]*data-fact-third=""[^>]*>/g) ?? [];
      expect(thirds.length, screen.route).toBeGreaterThan(0);
      for (const third of thirds) expect(third, screen.route).toContain('margin-top:40.4px');
    }
  });
});
