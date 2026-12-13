// Screens 1 to 3 (Now, Tonight, This week): for the showcase day each screen
// gives the parts kit/spec/SCREENS.md 4 names on each layout, with the texts
// of section 7; with an empty slot no part that needs a value is given.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout, ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import now from '../src/ui/screens/now';
import { NOTE_LINE_UNDER_BAR } from '../src/ui/screens/now/desktop';
import { IPAD_DAY_NUDGE, IPAD_HOUR_NUDGE } from '../src/ui/screens/now/ipad';
import { PHONE_HOUR_GAP, PHONE_HOUR_NUDGE } from '../src/ui/screens/now/phone';
import { TITLE_ROWS } from '../src/ui/screens/shared/TitleBlock';
import { hourAtDown, hourForKey, hourOnLine, lastHourOf } from '../src/ui/screens/now/ring';
import { placeAfter, SWIPE_NOT_ON } from '../src/ui/screens/now/swipe';
import tonight, { crossed, POINT_GAP, travelAt, TRAVEL } from '../src/ui/screens/tonight';
import week from '../src/ui/screens/week';
import { arrivalOf } from '../src/ui/frame/opening';
import { diskSet, SHOWCASE } from './dataSet';

const FRAMES: Record<string, FrameLayout> = {
  desktop: frameLayout(1408, 792),
  ipad: frameLayout(1194, 834),
  iphone: frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 }),
  short: frameLayout(704, 396),
};
const THREE = ['desktop', 'ipad', 'iphone'] as const;

let day: Values;
const went: string[] = [];
beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
});

function props(frame: FrameLayout, values: Values, mode = 'capture', state: ScreenProps['state'] = { name: null, words: [], slot: null, note: null, bare: false }): ScreenProps {
  return {
    frame,
    address: { mode, data: 'showcase', state: null } as unknown as ScreenProps['address'],
    nav: { go: (route: string) => went.push(route), set: () => {}, back: () => {}, openSearch: () => {}, closeSearch: () => {} } as unknown as ScreenProps['nav'],
    values,
    state,
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  };
}
// The empty slot: every value absent (the frame's stand-in file that gave this is gone since the value source's plug).
const empty = (): Values => ({ get: () => undefined, count: () => 0, ids: () => [], mode: 'showcase', state: null }) as unknown as Values;
/** The pieces of type a part draws, in order. */
const pieces = (part: ScreenPart): string[] => renderToStaticMarkup(createElement(Fragment, null, part.content)).replace(/<[^>]+>/g, '\u0001').split('\u0001').map((t) => t.replace(/&#x27;/g, "'").trim()).filter((t) => t !== '');
const give = (screen: ScreenDefinition, layout: string, values: Values = day, mode = 'capture', state?: ScreenProps['state']) => screen.parts(props(FRAMES[layout]!, values, mode, state));
const named = (parts: ScreenPart[], name: string) => parts.find((part) => part.name === name);
const text = (parts: ScreenPart[], name: string) => pieces(named(parts, name)!);

describe('every screen, every layout', () => {
  it('part names are unique and exactly one part carries the title', () => {
    for (const screen of [now, tonight, week]) {
      for (const layout of Object.keys(FRAMES)) {
        const parts = give(screen, layout);
        expect(new Set(parts.map((p) => p.name)).size, `${screen.route} ${layout}`).toBe(parts.length);
        expect(parts.filter((p) => p.title).length, `${screen.route} ${layout}`).toBe(1);
      }
    }
  });
  it('the three screens are real: standIn is false', () => {
    for (const screen of [now, tonight, week]) expect(screen.standIn).toBe(false);
  });
  it('each control has a name read aloud and a touch target of at least 44 x 44 px (SCREENS.md 9)', () => {
    for (const screen of [now, tonight, week]) {
      for (const [layout, frame] of Object.entries(FRAMES)) {
        for (const part of give(screen, layout).filter((p) => p.press)) {
          const scale = part.at.space === 'frame' ? 1 : frame.s;
          expect(part.spoken, `${screen.route} ${layout} ${part.name}`).toBeTruthy();
          expect(part.at.width! * scale, `${screen.route} ${layout} ${part.name} width`).toBeGreaterThanOrEqual(44);
          expect(part.at.height! * scale, `${screen.route} ${layout} ${part.name} height`).toBeGreaterThanOrEqual(44);
        }
      }
    }
  });
  it('with an empty slot no part that needs a value is given, and the one title part stays', () => {
    for (const layout of Object.keys(FRAMES)) {
      const parts = give(now, layout, empty());
      expect(parts.map((p) => p.name), `now ${layout}`).toEqual(['place']);
      expect(parts[0]!.title).toBe(true);
      expect(renderToStaticMarkup(createElement(Fragment, null, parts[0]!.content))).toMatch(/<h1[^>]*>Now<\/h1>/);
      for (const screen of [tonight, week]) {
        const parts = give(screen, layout, empty());
        expect(parts.map((p) => p.name), `${screen.route} ${layout}`).toEqual(['title']);
        expect(pieces(parts[0]!).length).toBe(1);
      }
    }
    const glance = now.parts(props(frameLayout(300, 300), empty()));
    expect(glance.map((p) => [p.name, p.title])).toEqual([['hero', true]]);
  });
  it('the words of the state stand in their slot, one element to a line, and a bare state hides the numbers (SCREENS.md 5)', () => {
    const words = (part: ScreenPart) => Array.from(renderToStaticMarkup(createElement(Fragment, null, part.content)).matchAll(/data-state-words="([a-z-]+)"[^>]*>(?:<[^>]+>)*([^<]+)/g)).map((m) => `${m[1]}: ${m[2]}`);
    const sizes: Record<string, FrameLayout> = { ...FRAMES, glance: frameLayout(300, 300) };
    for (const [layout, frame] of Object.entries(sizes)) {
      for (const values of [day, empty()]) {
        const reading = now.parts(props(frame, values, 'capture', { name: 'first-open', words: ['Reading the sky.'], slot: 'condition', note: null, bare: true }));
        expect(reading.filter((p) => p.title).length, layout).toBe(1);
        expect(reading.flatMap(words), layout).toEqual(['condition: Reading the sky.']);
        expect(reading.flatMap(pieces).join(' '), layout).not.toMatch(/[0-9]/);
        const offline = now.parts(props(frame, values, 'capture', { name: 'offline', words: ['No connection.', 'The weather returns when you are back online.'], slot: 'hero', note: null, bare: true }));
        expect(offline.filter((p) => p.title).length, layout).toBe(1);
        expect(offline.flatMap(words), layout).toEqual(['hero: No connection.', 'hero: The weather returns when you are back online.']);
        expect(offline.flatMap(pieces).join(' '), layout).not.toMatch(/[0-9]/);
      }
      const loading = now.parts(props(frame, day, 'capture', { name: 'loading', words: ['Reading the sky.'], slot: 'condition', note: null, bare: false }));
      expect(loading.flatMap(words), layout).toEqual(['condition: Reading the sky.']);
      expect(text(loading, 'hero')[0], layout).toBe('64°');
      expect(loading.flatMap(pieces), layout).not.toContain('Light rain');
    }
  });
  it('the data note of R49 ends the date line on Now and follows the place on Tonight and This week', () => {
    const noted = { name: 'stale' as const, words: [], slot: null, note: 'Updated 6:12 PM', bare: false };
    const markup = (part: ScreenPart) => renderToStaticMarkup(createElement(Fragment, null, part.content));
    expect(text(give(now, 'desktop', day, 'capture', noted), 'place')).toEqual(['Denver, Colorado', 'Thursday, June 18 · 7:42 PM ·', 'Updated 6:12 PM']);
    expect(text(give(now, 'desktop', day, 'live', noted), 'place').slice(1)).toEqual(['Thursday, June 18 · 7:42 PM · Showcase ·', 'Updated 6:12 PM']);
    for (const screen of [tonight, week]) {
      for (const layout of THREE) {
        const title = named(give(screen, layout, day, 'capture', noted), 'title')!;
        expect(markup(title), `${screen.route} ${layout}`).toContain('Denver, Colorado · <span data-state-note="">Updated 6:12 PM</span>');
      }
    }
    expect(markup(named(give(now, 'iphone', day, 'capture', noted), 'place')!)).toContain('Thursday, June 18 · <span data-state-note="">Updated 6:12 PM</span>');
  });
  it('nothing reads a clock or a random number, and no screen formats a number', () => {
    const folder = join(__dirname, '..', 'src', 'ui', 'screens');
    const files = ['now.tsx', 'tonight.tsx', 'week.tsx', ...['now', 'shared'].flatMap((d) => readdirSync(join(folder, d)).map((f) => join(d, f)))];
    for (const file of files) {
      const code = readFileSync(join(folder, file), 'utf8');
      expect(code, file).not.toMatch(/\bDate\b|performance\.|Math\.random|setTimeout|setInterval|requestAnimationFrame/);
      expect(code, file).not.toMatch(/toFixed|toLocale|Intl\.|Math\.round/);
    }
  });
});

describe('Now', () => {
  it('Desktop 01: a temperature in the hours list is the value at its own weight, 600, as the days\' are', () => {
    // MEASURED on approved Desktop 01: "62°" to "58°" carry the ink of the days' "84°" beside them; at weight 500
    // ours carried 13 to 15% less. SCREENS 8 gives the value 600 for readings, facts, hours and days.
    const parts = give(now, 'desktop');
    for (const name of ['hour:1', 'hour:6', 'day:0']) {
      const drawn = renderToStaticMarkup(createElement(Fragment, null, named(parts, name)!.content));
      const temp = /<[a-z0-9]+ class="([^"]*value[^"]*)" style="([^"]*)">\d+°</.exec(drawn);
      expect(temp, name).not.toBeNull();
      expect(temp![2], name).not.toContain('font-weight');
    }
  });

  it('Desktop: the place block, the hero block, six hours, four readings with a third line, seven days', () => {
    const parts = give(now, 'desktop');
    // Restated: the picture's name read aloud is a part of the page too (tests/pictures-named.test.ts).
    // Restated again: and the hours as a list read aloud (tests/lists-named.test.ts).
    // Restated a third time: and the polite status that says a change of place once (tests/place-announced.test.ts).
    expect(parts.map((p) => p.name)).toEqual(['place', 'hero', 'own:trace', 'hour:1', 'hour:2', 'hour:3', 'hour:4', 'hour:5', 'hour:6', 'own:hours', 'reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun', 'day:0', 'day:1', 'day:2', 'day:3', 'day:4', 'day:5', 'day:6', 'own:picture', 'own:said-hours', 'own:said-place', 'own:swipe']);
    // The line through the six dots (approved Desktop 01) lies under the rows, starts and ends 15 px past the first and last dot, and passes through each dot.
    const trace = parts.find((p) => p.name === 'own:trace')!;
    expect(trace.press).toBeUndefined();
    const drawn = renderToStaticMarkup(createElement(Fragment, null, trace.content));
    const numbers = /<path d="([^"]+)"/.exec(drawn)![1]!.replace(/[MC]/g, ' ').trim().split(/\s+/).map(Number);
    // M x y, then seven curves of three points each: the last point of each is where the line passes.
    expect(numbers.length).toBe(2 + 7 * 6);
    const ends = [[numbers[0]!, numbers[1]!], ...Array.from({ length: 7 }, (_, k) => [numbers[2 + k * 6 + 4]!, numbers[2 + k * 6 + 5]!])];
    // 62, 61, 60, 59, 59, 58 degrees: the warmest dot's centre at 236 (x 1294, its disc's left edge at 1289), the coolest at 164 (x 1222, left edge 1218), the rest in proportion; rows 36 px apart.
    expect(ends.slice(1, 7).map(([x, y]) => [x, y])).toEqual([[236, 18], [218, 54], [200, 90], [182, 126], [182, 162], [164, 198]]);
    expect(Math.hypot(ends[0]![0]! - 236, ends[0]![1]! - 18)).toBeCloseTo(15, 5);
    expect(Math.hypot(ends[7]![0]! - 164, ends[7]![1]! - 198)).toBeCloseTo(15, 5);
    expect(ends[0]![1]!).toBeLessThan(18);
    expect(ends[7]![1]!).toBeGreaterThan(198);
    expect(drawn).toContain('aria-hidden="true"');
    expect(text(parts, 'place')).toEqual(['Denver, Colorado', 'Thursday, June 18 · 7:42 PM']);
    expect(text(parts, 'hero')).toEqual(['64°', 'Light rain', 'Feels like 62° · High 84° · Low 57°', 'Sun breaking through.', 'Rainbow in the eastern sky.']);
    expect([1, 2, 3, 4, 5, 6].map((k) => text(parts, `hour:${k}`))).toEqual([['8 PM', '40%', '62°'], ['9 PM', '61°'], ['10 PM', '60°'], ['11 PM', '59°'], ['12 AM', '59°'], ['1 AM', '58°']]);
    expect(text(parts, 'reading:wind')).toEqual(['WIND', 'W 9', 'mph', 'Gusts 17']);
    expect(text(parts, 'reading:humidity')).toEqual(['HUMIDITY', '71', '%', 'Dew point 54°']);
    expect(text(parts, 'reading:pressure')).toEqual(['PRESSURE', '29.92', 'in', 'Steady']);
    expect(text(parts, 'reading:sun')).toEqual(['SUNSET', '8:30', 'PM', 'In 48 min']);
    expect([0, 1, 2, 3, 4, 5, 6].map((d) => text(parts, `day:${d}`))).toEqual([['TODAY', '84°', '57°'], ['FRI', '86°', '58°'], ['SAT', '88°', '60°'], ['SUN', '91°', '62°'], ['MON', '85°', '59°'], ['TUE', '74°', '54°'], ['WED', '79°', '55°']]);
  });
  it('Desktop: the names read aloud, and where each control goes', () => {
    const parts = give(now, 'desktop');
    expect(named(parts, 'hero')!.spoken).toBe('64 degrees. Light rain. Feels like 62. High 84, low 57.');
    expect(named(parts, 'reading:wind')!.spoken).toBe('Wind, 9 miles per hour from the west, gusts 17. Opens Wind.');
    expect(named(parts, 'day:1')!.spoken).toBe('Friday, sunny, high 86, low 58. Opens This week.');
    went.length = 0;
    for (const name of ['own:hours', 'reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun', 'day:3']) named(parts, name)!.press!();
    expect(went).toEqual(['tonight', 'wind', 'humidity', 'pressure', 'sun', 'week']);
  });
  it('iPad: twelve hours round the ring with the word NOW, the readings with label and value only', () => {
    const parts = give(now, 'ipad');
    expect(parts.filter((p) => p.name.startsWith('hour:')).map((p) => pieces(p).slice(0, 2).join(' '))).toEqual(['8 PM 62°', '9 PM 61°', '10 PM 60°', '11 PM 59°', '12 AM 59°', '1 AM 58°', '2 AM 58°', '3 AM 57°', '4 AM 57°', '5 AM 57°', '6 AM 58°', '7 AM 61°']);
    expect(text(parts, 'hour:1')).toEqual(['8 PM', '62°', '40%']);
    expect(text(parts, 'own:now-mark')).toEqual(['NOW']);
    expect(text(parts, 'place')).toEqual(['Denver, Colorado', 'Thursday, June 18 · 7:42 PM']);
    expect(text(parts, 'hero').length).toBe(5);
    expect(text(parts, 'reading:wind')).toEqual(['WIND', 'W 9', 'mph']);
    expect(text(parts, 'reading:sun')).toEqual(['SUNSET', '8:30', 'PM']);
    expect(parts.filter((p) => p.name.startsWith('day:')).length).toBe(7);
  });
  it('iPhone: the short place block, no note, six hours round the ring, the four readings as one control', () => {
    const parts = give(now, 'iphone');
    expect(text(parts, 'place')).toEqual(['Denver', 'Thursday, June 18']);
    expect(text(parts, 'hero')).toEqual(['64°', 'Light rain', 'Feels like 62° · High 84° · Low 57°']);
    expect(parts.filter((p) => p.name.startsWith('hour:')).map((p) => pieces(p).slice(0, 2).join(' '))).toEqual(['8 PM 62°', '10 PM 60°', '12 AM 59°', '2 AM 58°', '4 AM 57°', '6 AM 58°']);
    expect(text(parts, 'reading:pressure')).toEqual(['PRESSURE', '29.92', 'in']);
    expect(parts.filter((p) => p.press).map((p) => p.name)).toEqual(['own:readings', 'day:0', 'day:1', 'day:2', 'day:3', 'day:4', 'day:5', 'day:6']);
    const one = named(parts, 'own:readings')!;
    expect([one.at.width, one.at.height]).toEqual([140, 94]);
    expect(text(parts, 'day:4')).toEqual(['MON', '85°', '59°']);
  });
  it('a value that is absent takes its separator with it: no feels line ends in a hanging dot', () => {
    const without = (...gone: string[]): Values => ({ ...day, get: (name: string) => (gone.includes(name) ? undefined : day.get(name as never)), count: day.count } as unknown as Values);
    for (const layout of THREE) {
      expect(text(give(now, layout, without('day[0].high')), 'hero')[2], layout).toBe('Feels like 62°');
      expect(text(give(now, layout, without('day[0].low')), 'hero')[2], layout).toBe('Feels like 62°');
      expect(text(give(now, layout, without('now.feels')), 'hero')[2], layout).toBe('High 84° · Low 57°');
      expect(text(give(now, layout, without('now.feels', 'day[0].high')), 'hero').slice(0, 2), layout).toEqual(['64°', 'Light rain']);
      for (const screen of [now, tonight, week]) {
        for (const gone of ['place.state', 'place.time', 'place.date', 'wind.dir', 'wind.gust', 'hum.dew', 'sun.until', 'day[0].high', 'day[2].low', 'day[3].pop', 'hour[1].pop', 'now.feels']) {
          for (const part of give(screen, layout, without(gone))) {
            for (const piece of pieces(part)) expect(piece, `${screen.route} ${layout} ${part.name} without ${gone}`).not.toMatch(/^[·,]|[·,]$|·\s*·|undefined|null/);
          }
        }
      }
    }
  });
  it('the date line carries the word Showcase outside capture, and not in capture', () => {
    expect(text(give(now, 'desktop', day, 'live'), 'place')[1]).toBe('Thursday, June 18 · 7:42 PM · Showcase');
    expect(text(give(now, 'desktop', day, 'capture'), 'place')[1]).toBe('Thursday, June 18 · 7:42 PM');
    expect(text(give(now, 'desktop', { ...day, get: day.get, recorded: '20261205T0639Z' }, 'live'), 'place')[1]).toBe('Thursday, June 18 · 7:42 PM · Recorded');
    expect(text(give(now, 'iphone', day, 'live'), 'place')[1]).toBe('Thursday, June 18 · Showcase');
  });
  it('an absent note hides the note and its bar (R11); an absent value leaves its part out', () => {
    const without = (...gone: string[]): Values => ({ ...day, get: (name) => (gone.includes(name) ? undefined : day.get(name)) });
    const hero = named(give(now, 'desktop', without('now.note')), 'hero')!;
    expect(pieces(hero).length).toBe(3);
    expect(renderToStaticMarkup(createElement(Fragment, null, hero.content))).not.toContain('data-bar');
    const parts = give(now, 'desktop', without('pres.value', 'hour[3].temp', 'wind.gust'));
    expect(named(parts, 'reading:pressure')).toBeUndefined();
    expect(named(parts, 'hour:3')).toBeUndefined();
    expect(text(parts, 'reading:wind')).toEqual(['WIND', 'W 9', 'mph']);
  });
  it('Short keeps the hero block, the four readings, six hours and seven days; Glance keeps the temperature and the condition, with no control', () => {
    const short = give(now, 'short').map((p) => p.name);
    expect(short.filter((n) => n.startsWith('reading:')).length).toBe(4);
    expect(short.filter((n) => n.startsWith('hour:')).length).toBe(6);
    expect(short.filter((n) => n.startsWith('day:')).length).toBe(7);
    expect(short).toContain('hero');
    const glance = now.parts(props({ ...FRAMES.short!, layout: 'glance' }, day));
    // Restated: and the showcase's name read aloud, which is no control and has no ink (tests/pictures-named.test.ts).
    expect(glance.map((p) => p.name)).toEqual(['hero', 'own:picture']);
    expect(pieces(glance[0]!)).toEqual(['64°', 'Light rain']);
    expect(glance.some((p) => p.press)).toBe(false);
  });
});

describe('Now in an opening (SCREENS.md R47; MOTION 9.3)', () => {
  const opening = (condition: number) => ({ state: 'opening', parts: { condition, readings: 0, hours: 0, week: 0, 'tab-pill': 0 }, numbers: true, words: false });
  const hero = (layout: string, view: unknown) => renderToStaticMarkup(createElement(Fragment, null, now.parts({ ...props(FRAMES[layout]!, day), opening: view } as unknown as ScreenProps).find((part) => part.name === 'hero')!.content));

  it.each(THREE)('%s: the temperature stands whole and what follows it in the hero comes up with the condition', (layout) => {
    const half = hero(layout, opening(0.5));
    // One box holds the condition, the feels line and the note; the numeral stands before it, outside.
    expect(half.match(/data-arriving=/g)).toHaveLength(1);
    const [before, inside] = half.split(/<div data-arriving="0\.5" style="opacity:0\.5">/);
    expect(before).toContain('64°');
    expect(before).not.toContain('Light rain');
    expect(inside).toContain('Light rain');
    expect(inside).toContain('Feels like');
    expect(hero(layout, opening(0))).toContain('<div data-arriving="0" style="opacity:0">');
  });

  it('with no opening, and with one that has arrived, the hero is the same drawing with nothing faded', () => {
    const still = hero('desktop', null);
    expect(still).not.toContain('data-arriving');
    expect(still).not.toContain('opacity');
    expect(hero('desktop', opening(1))).toBe(still);
    // The box is there in both, so the end of the opening makes nothing again.
    expect(hero('desktop', opening(0.25)).replace(/ data-arriving="0\.25" style="opacity:0\.25"/, '')).toBe(still);
  });

  it('the ring and the line through the hour dots name the hours as their arrival, and the line carries no fade of its own; the frame reads the rest from groups and names', () => {
    expect(named(give(now, 'ipad'), 'own:ring')!.arrives).toBe('hours');
    expect(named(give(now, 'iphone'), 'own:ring')!.arrives).toBe('hours');
    const trace = (hours: number | null) => {
      const view = hours === null ? null : { state: 'opening', parts: { condition: 1, readings: 1, hours, week: 0, 'tab-pill': 0 }, numbers: true, words: true };
      const part = now.parts({ ...props(FRAMES.desktop!, day), opening: view } as unknown as ScreenProps).find((one) => one.name === 'own:trace')!;
      expect(part.arrives).toBe('hours');
      return renderToStaticMarkup(createElement(Fragment, null, part.content));
    };
    // The frame fades the part by the hours' share, so the drawing inside is the same at every share.
    expect(trace(0.375)).toBe(trace(null));
    expect(trace(0)).toBe(trace(null));
    expect(trace(null)).not.toContain('data-arriving');
    expect(trace(null)).not.toContain('opacity:');
    for (const layout of THREE) {
      for (const part of give(now, layout)) {
        if (part.name === 'own:trace' || part.name === 'own:ring') expect(arrivalOf(part), part.name).toBe('hours');
      }
    }
    for (const layout of THREE) {
      for (const part of give(now, layout)) {
        if (['place', 'hero', 'own:swipe'].includes(part.name)) expect(arrivalOf(part), part.name).toBeNull();
        else expect(arrivalOf(part), part.name).not.toBeNull();
      }
    }
  });
});

describe('Tonight', () => {
  it('the title block and the sentence on two lines, on the three layouts', () => {
    for (const layout of THREE) {
      const parts = give(tonight, layout);
      expect(text(parts, 'title'), layout).toEqual(['Tonight', 'Denver, Colorado']);
      expect(text(parts, 'headline'), layout).toEqual(['Rain ends by 10 PM. Clear overnight.', 'A sunny morning.']);
      expect(parts.some((p) => p.press), layout).toBe(false);
    }
  });
  it('Desktop and iPad: nine labelled points; iPhone: five', () => {
    const nine = ['NOW 64°', '9 PM 61°', '11 PM 59°', '1 AM 58°', '3 AM 57°', '5 AM 57°', '7 AM 61°', '9 AM 68°', '11 AM 74°'];
    const points = (layout: string) => give(tonight, layout).filter((p) => p.name.startsWith('hour:')).map((p) => pieces(p).join(' '));
    expect(points('desktop')).toEqual(nine);
    expect(points('ipad')).toEqual(nine);
    expect(points('iphone')).toEqual(['NOW 64°', '12 AM 59°', '3 AM 57°', '6 AM 58°', '9 AM 68°']);
  });
  it('R15: the title reads Today when the nearest whole hour is from 4 AM to 3 PM', () => {
    const at = (label: string): Values => ({ ...day, get: (name) => (name === 'hour[1].label' ? { text: label, spoken: label, raw: 0 } : day.get(name)) });
    expect(text(give(tonight, 'desktop', at('4 AM')), 'title')[0]).toBe('Today');
    expect(text(give(tonight, 'desktop', at('3 PM')), 'title')[0]).toBe('Today');
    expect(text(give(tonight, 'desktop', at('4 PM')), 'title')[0]).toBe('Tonight');
    expect(text(give(tonight, 'desktop', at('3 AM')), 'title')[0]).toBe('Tonight');
  });
});

describe('Desktop 01: the sentence beside its bar', () => {
  it('Desktop 01: the bar of the note stands 251.5 px under the hero and the two sentences 0.5 and 22.5 px under the bar\'s top', () => {
    // MEASURED on the picture, by its ink: the bar from y 401.5 to 441.5, where ours stood from 401 to 441; the two sentences 2.0 px above ours.
    const hero = named(give(now, 'desktop'), 'hero')!;
    const markup = renderToStaticMarkup(createElement(Fragment, null, hero.content));
    const bar = /top:([\d.]+)px[^>]*><span data-bar=""/.exec(markup);
    expect(Number(bar![1])).toBe(251.5);
    const lines = ['Sun breaking through.', 'Rainbow in the eastern sky.'].map((line) => {
      const before = markup.slice(0, markup.indexOf(`>${line}<`));
      return Number(/top:([\d.]+)px/.exec(before.slice(before.lastIndexOf('position:absolute')))![1]);
    });
    expect(lines).toEqual([251.5 + NOTE_LINE_UNDER_BAR, 251.5 + NOTE_LINE_UNDER_BAR + 22]);
    expect(NOTE_LINE_UNDER_BAR).toBe(0.5);
  });
});

describe('This week', () => {
  it('the title block, the sentence, and four rows a day with the chance of rain only where the value map gives one', () => {
    for (const layout of THREE) {
      const parts = give(week, layout);
      expect(text(parts, 'title'), layout).toEqual(['This week', 'Denver, Colorado']);
      expect(text(parts, 'headline'), layout).toEqual(['Warmest on Sunday.', 'Thunderstorms Monday afternoon.']);
      expect([0, 1, 2, 3, 4, 5, 6].map((d) => text(parts, `day:${d}`)), layout).toEqual([['TODAY', '84°', '57°', '40%'], ['FRI', '86°', '58°'], ['SAT', '88°', '60°'], ['SUN', '91°', '62°'], ['MON', '85°', '59°', '60%'], ['TUE', '74°', '54°', '40%'], ['WED', '79°', '55°']]);
      expect(parts.some((p) => p.press), `${layout}: a day is not a control (R17)`).toBe(false);
    }
  });

  it('Desktop 03: the first day is centred at x 234.8 and the days step 156.4; the high stands 19 px and the low 40.5 px under the column\'s top', () => {
    // MEASURED on the picture, by its ink: every day's type stood 1.2 px right of the picture's, the highs 1.5 px above it and the
    // lows 1.0 px above it; the days' names and the chance of rain stood level with it.
    const parts = give(week, 'desktop');
    const centres = [0, 1, 2, 3, 4, 5, 6].map((d) => named(parts, `day:${d}`)!.at.x + named(parts, `day:${d}`)!.at.width! / 2);
    centres.forEach((x, d) => expect(x, `day ${d}`).toBeCloseTo(234.8 + d * 156.4, 5));
    const tops = [...renderToStaticMarkup(named(parts, 'day:0')!.content as never).matchAll(/top:([\d.]+)px/g)].map((m) => Number(m[1]));
    expect(tops).toEqual([2, 19, 40.5, 58.5]);
  });
});

describe('Now on the short and narrow frames of SCREENS 2', () => {
  const SIZES: [number, number, number][] = [[360, 640, 24], [375, 667, 20], [393, 852, 54], [430, 932, 54], [704, 396, 0], [667, 375, 0], [560, 320, 0]];
  const boxOf = (part: ScreenPart) => {
    const { x, y, width = 0, height = 0, hang = ['left', 'top'] } = part.at;
    return { name: part.name, x: x - (hang[0] === 'centre' ? width / 2 : hang[0] === 'right' ? width : 0), y: y - (hang[1] === 'middle' ? height / 2 : hang[1] === 'bottom' ? height : 0), width, height };
  };
  it('every two controls keep 8 px between their boxes on one axis, and none is cut by the frame', () => {
    for (const [W, H, top] of SIZES) {
      const frame = frameLayout(W, H, { top, right: 0, bottom: 0, left: 0 });
      const parts = now.parts(props(frame, day));
      const controls = parts.filter((part) => part.press && part.at.space === 'frame' && part.at.width !== undefined && part.at.height !== undefined).map(boxOf);
      expect(controls.length, `${W}x${H}`).toBeGreaterThanOrEqual(7);
      for (const box of controls) {
        expect(box.x, `${W}x${H} ${box.name}`).toBeGreaterThanOrEqual(-0.5);
        expect(box.x + box.width, `${W}x${H} ${box.name}`).toBeLessThanOrEqual(W + 0.5);
        expect(box.y + box.height, `${W}x${H} ${box.name}`).toBeLessThanOrEqual(H + 0.5);
      }
      for (let i = 0; i < controls.length; i += 1) for (let j = i + 1; j < controls.length; j += 1) {
        const a = controls[i]!;
        const b = controls[j]!;
        const apart = a.x + a.width + 8 <= b.x + 1e-6 || b.x + b.width + 8 <= a.x + 1e-6 || a.y + a.height + 8 <= b.y + 1e-6 || b.y + b.height + 8 <= a.y + 1e-6;
        expect(apart, `${W}x${H}: ${a.name} and ${b.name}`).toBe(true);
      }
    }
  });
  it('Short sets the seven days along the foot across the frame, and a narrow phone keeps all seven', () => {
    const short = now.parts(props(frameLayout(704, 396), day)).filter((part) => part.group === 'days');
    expect(short.length).toBe(7);
    expect(short[6]!.at.x - short[0]!.at.x).toBeGreaterThan(500);
    expect(now.parts(props(frameLayout(360, 640, { top: 24, right: 0, bottom: 0, left: 0 }), day)).filter((part) => part.group === 'days').length).toBe(7);
  });
});

describe('the hour ring as a control on iPad and iPhone (SCREENS.md 4, R50)', () => {
  const calls: unknown[][] = [];
  const hand = (shown: number | null, more: Record<string, boolean> = {}): ScreenProps['hours'] => ({
    drag: (finger: number, last: number) => void calls.push(['drag', finger, last]),
    letGo: () => void calls.push(['letGo']),
    toNow: () => void calls.push(['toNow']),
    read: () => (shown === null ? null : { shownHour: shown, skyHour: shown, skyHoursFromNow: 0, atNow: false, settling: false, returning: false, vapour: false, ...more }),
    nowHour: () => 19.7,
  });
  const turned = (layout: string, shown: number | null, more?: Record<string, boolean>) => now.parts({ ...props(FRAMES[layout]!, day), hours: hand(shown, more) });
  const markup = (part: ScreenPart) => renderToStaticMarkup(createElement(Fragment, null, part.content));

  it('the band is the ring the world draws, 44 px wide, under the type; Desktop and Short have none', () => {
    const seen = JSON.parse(readFileSync(join(__dirname, '..', 'config', 'showcase.json'), 'utf8')).camera.ring;
    for (const layout of ['ipad', 'iphone'] as const) {
      const parts = turned(layout, null);
      const ring = named(parts, 'own:ring')!;
      expect(parts.indexOf(ring), layout).toBeLessThan(parts.findIndex((p) => p.name.startsWith('hour:')));
      expect(parts.indexOf(ring), layout).toBeLessThan(parts.findIndex((p) => p.name === 'own:now-mark'));
      expect([ring.at.x, ring.at.y], layout).toEqual([seen[layout].seen.x, seen[layout].seen.y]);
      expect(ring.at.width, layout).toBeUndefined();
      const drawn = markup(ring);
      expect(drawn, layout).toContain(`r="${seen[layout].seen.radiusPx}"`);
      expect(drawn, layout).toContain('stroke-width="44"');
      expect(drawn, layout).toContain('pointer-events:stroke');
      expect(drawn, layout).toContain('aria-label="Next hours. Now, 7:42 PM. Opens Tonight. Left and Right turn the hours."');
      expect(drawn, layout).toContain('data-touch="ring"');
    }
    for (const layout of ['desktop', 'short']) expect(named(turned(layout, 23), 'own:ring'), layout).toBeUndefined();
  });

  it('the ring as the layout places it is one function of the frame (D153): on every window it is the laid-out band, within 0.5 px', async () => {
    const { ringSeen, ringSeenIn } = await import('../src/ui/screens/icons');
    const seen = JSON.parse(readFileSync(join(__dirname, '..', 'config', 'showcase.json'), 'utf8')).camera.ring;
    // On the two reference frames it is the ring the world is staged by.
    expect(ringSeenIn(1194, 834)).toEqual(seen.ipad.seen);
    expect(ringSeenIn(393, 852, { top: 54, right: 0, bottom: 22, left: 0 })).toEqual(seen.iphone.seen);
    // The two reference frames and windows that are neither: a short phone with a 20 px top inset, a small tablet, a tall phone, a tablet upright.
    const windows = [[393, 852, 54, 22], [1194, 834, 0, 0], [375, 667, 20, 0], [1024, 768, 0, 0], [430, 932, 59, 34], [768, 1024, 24, 20]] as const;
    for (const [W, H, top, bottom] of windows) {
      const insets = { top, right: 0, bottom, left: 0 };
      const frame = frameLayout(W, H, insets);
      const ring = ringSeenIn(W, H, insets)!;
      expect(ring, `${W} x ${H}`).not.toBeNull();
      expect(ringSeen(frame), `${W} x ${H}`).toEqual(ring);
      const band = named(now.parts({ ...props(frame, day), hours: hand(null) }), 'own:ring')!;
      expect(Math.abs(band.at.x - ring.x), `${W} x ${H}`).toBeLessThanOrEqual(0.5);
      expect(Math.abs(band.at.y - ring.y), `${W} x ${H}`).toBeLessThanOrEqual(0.5);
      // The band's own circle: the centre line a finger's 44 px lie about.
      const drawn = Number(/<circle[^>]* r="([\d.]+)"/.exec(markup(band))![1]);
      expect(Math.abs(drawn - ring.radiusPx), `${W} x ${H}`).toBeLessThanOrEqual(0.5);
      expect(ring.radiusPx, `${W} x ${H}`).toBeGreaterThan(0);
    }
    expect(ringSeenIn(375, 667, { top: 20, right: 0, bottom: 0, left: 0 })).toEqual({ x: 186, y: 364.5, radiusPx: 96.5 });
    // Where the layout has no ring: Desktop, Short, Glance.
    for (const [W, H] of [[1408, 792], [1366, 1024], [704, 396], [667, 375], [320, 240]] as const) {
      expect(ringSeenIn(W, H), `${W} x ${H}`).toBeNull();
      expect(named(now.parts({ ...props(frameLayout(W, H), day), hours: hand(null) }), 'own:ring'), `${W} x ${H}`).toBeUndefined();
    }
  });

  it('the control\'s own box, and so the focus ring, ends at the tube\'s outer edge, not the band\'s: it stays clear of the hours\' type', () => {
    const seen = JSON.parse(readFileSync(join(__dirname, '..', 'config', 'showcase.json'), 'utf8')).camera.ring;
    // SCREENS screen 1: the tube is about 12 px thick on iPad and 10 px on iPhone.
    for (const [layout, tube] of [['ipad', 12], ['iphone', 10]] as const) {
      const edge = seen[layout].seen.radiusPx + tube / 2;
      const drawn = markup(named(turned(layout, null), 'own:ring')!);
      const button = /<button[^>]*style="([^"]*)"/.exec(drawn)![1]!;
      expect(button, layout).toContain(`left:${-edge}px;top:${-edge}px;width:${2 * edge}px;height:${2 * edge}px;border-radius:50%`);
      // The band a finger may land on keeps its 44 px.
      expect(drawn, layout).toContain('stroke-width="44"');
    }
    // Approved iPhone 01: "59°" over the ring ends on row 314. The focus ring is 2 px clear and 2 px thick (SCREENS 9).
    const top = seen.iphone.seen.y - (seen.iphone.seen.radiusPx + 10 / 2 + 2 + 2);
    expect(top).toBe(327);
    expect(top - 314).toBeGreaterThanOrEqual(8);
  });

  it('the keys of the ring: Right one hour on, Left one hour back and to now from the first, Home to now (D98)', () => {
    // Now is 7:42 PM (19.7); the ring carries 8 PM (20) to 7 AM (31).
    expect(hourForKey('ArrowRight', null, 19.7, 31)).toBe(20);
    expect(hourForKey('ArrowRight', 20, 19.7, 31)).toBe(21);
    expect(hourForKey('ArrowRight', 22.4, 19.7, 31)).toBe(23); // pressed while the point still settles on 10 PM
    expect(hourForKey('ArrowRight', 31, 19.7, 31)).toBeNull();
    expect(hourForKey('ArrowLeft', 23, 19.7, 31)).toBe(22);
    expect(hourForKey('ArrowLeft', 20, 19.7, 31)).toBe('now');
    expect(hourForKey('ArrowLeft', null, 19.7, 31)).toBeNull();
    expect(hourForKey('Home', 23, 19.7, 31)).toBe('now');
    expect(hourForKey('Home', null, 19.7, 31)).toBeNull();
    expect(hourForKey('ArrowRight', null, 20, 32)).toBe(21); // now on the hour: the next one
    for (const key of ['Enter', ' ', 'ArrowUp', 'ArrowDown', 'End', 'a']) expect(hourForKey(key, 23, 19.7, 31), key).toBeNull();
  });

  it('the ring\'s band carries no shade of the browser\'s on a touch tap, on every layout (a dark box stood over the whole ring for the press frame)', () => {
    for (const layout of ['desktop', 'ipad', 'iphone', 'short']) {
      const drawn = now.parts(props(FRAMES[layout]!, day)).map((part) => renderToStaticMarkup(createElement(Fragment, null, part.content))).join('');
      const band = /<circle[^>]*data-ring-band[^>]*>/.exec(drawn);
      if (layout === 'ipad' || layout === 'iphone') expect(band, layout).not.toBeNull();
      if (band) expect(band[0], layout).toContain('-webkit-tap-highlight-color:transparent');
    }
  });

  it('the swipe from place to place (R50): left to the next saved place, right to the previous, no wrap, the first from a place not saved', () => {
    const saved = ['denver-co', 'nampa-id', 'seattle-wa'];
    expect(placeAfter(saved, 'denver-co', 1)).toBe('nampa-id');
    expect(placeAfter(saved, 'nampa-id', -1)).toBe('denver-co');
    expect(placeAfter(saved, 'denver-co', -1)).toBeNull();
    expect(placeAfter(saved, 'seattle-wa', 1)).toBeNull();
    expect(placeAfter(saved, 'nampa-id', 0)).toBeNull();
    expect(placeAfter(saved, 'seatac-wa', 1)).toBe('denver-co');
    expect(placeAfter(saved, 'seatac-wa', -1)).toBe('denver-co');
    expect(placeAfter(['denver-co'], 'denver-co', 1)).toBeNull();
    expect(placeAfter(['denver-co'], 'denver-co', -1)).toBeNull();
    expect(placeAfter([], 'denver-co', 1)).toBeNull();
    expect(SWIPE_NOT_ON).toContain('[data-ring-band]');
    expect(SWIPE_NOT_ON).toContain('[data-control]');
    for (const layout of ['desktop', 'ipad', 'iphone', 'short']) {
      const swipe = now.parts(props(FRAMES[layout]!, day)).filter((part) => part.name === 'own:swipe');
      expect(swipe.length, layout).toBe(1);
      const drawn = renderToStaticMarkup(createElement(Fragment, null, swipe[0]!.content));
      expect(drawn).toContain('pointer-events:none');
      expect(drawn).toContain('aria-hidden="true"');
    }
  });

  it('a pointer that comes down on the band stands at its clock position from now forward; a drag keeps to the nearest turn', () => {
    // Now is 7:42 PM (19.7); the ring carries 8 PM (20) to 7 AM (31).
    expect(lastHourOf(19.7)).toBe(31);
    expect(hourAtDown(11, 19.7, 31)).toBe(23); // eleven o'clock: 11 PM
    expect(hourAtDown(2, 19.7, 31)).toBe(26); // two o'clock: 2 AM
    expect(hourAtDown(7.1, 19.7, 31)).toBeCloseTo(31.1); // just past the last hour: the hand holds it at 7 AM
    expect(hourAtDown(7.6, 19.7, 31)).toBeCloseTo(19.6); // just behind now: the hand holds it at now
    expect(hourOnLine(6, 19.7)).toBe(18); // dragged back past the word NOW: before now, so the time shown stays now
    expect(hourOnLine(8, 31)).toBe(32); // dragged on past the last hour: beyond it, so the time shown stays the last hour
    expect(hourOnLine(11.5, 23)).toBe(23.5);
  });

  it('turned to 11 PM the numeral reads 59°, the feels line and the note are not shown, and the rest stays', () => {
    for (const layout of ['ipad', 'iphone'] as const) {
      const rest = turned(layout, null);
      const parts = turned(layout, 23);
      expect(text(parts, 'hero'), layout).toEqual(['59°', 'Clear']);
      expect(text(rest, 'hero')[0], layout).toBe('64°');
      for (const name of rest.map((p) => p.name).filter((n) => n.startsWith('reading:') || n.startsWith('day:') || n.startsWith('hour:'))) expect(text(parts, name), `${layout} ${name}`).toEqual(text(rest, name));
      expect(named(parts, 'own:now-mark')!.at, layout).toEqual(named(rest, 'own:now-mark')!.at);
      expect(markup(named(parts, 'own:now-mark')!), layout).toContain('aria-label="Now. Returns to the weather now."');
      expect(markup(named(rest, 'own:now-mark')!), layout).not.toContain('<button');
      expect(markup(named(parts, 'own:ring')!), layout).toContain('aria-label="Next hours. Showing 11 PM. Opens Tonight. Left and Right turn the hours."');
      expect(markup(named(parts, 'own:ring')!), layout).toContain('Showing 11 PM, 59 degrees');
    }
    expect(text(turned('ipad', 23), 'place')[1]).toBe('Thursday, June 18 · 11:00 PM');
    expect(text(turned('iphone', 23), 'place')[1]).toBe('Thursday, June 18');
    expect(text(turned('ipad', 25), 'place')[1]).toBe('Friday · 1:00 AM');
  });

  it('while the hand says the time shown is now, or settles, Now reads as at rest and nothing is announced', () => {
    expect(text(turned('ipad', 19.8, { atNow: true }), 'hero')).toEqual(text(turned('ipad', null), 'hero'));
    expect(markup(named(turned('ipad', 22.4, { settling: true }), 'own:ring')!)).not.toContain('degrees');
    expect(text(turned('desktop', 23), 'hero')).toEqual(text(give(now, 'desktop'), 'hero'));
  });
});

describe('Add on Now (SCREENS.md 4, R13)', () => {
  it('a place that is neither saved nor the current one is followed by the pill Add; a saved one is not', async () => {
    const other = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'seatac-wa') as unknown as Values;
    const at = (layout: string, values: Values, place: string) => now.parts({ ...props(FRAMES[layout]!, values), address: { mode: 'capture', data: 'showcase', state: null, place } as unknown as ScreenProps['address'] });
    expect(day.ids('place')).toContain('denver-co');
    expect(other.ids('place')).not.toContain('seatac-wa');
    for (const layout of [...THREE, 'short']) {
      expect(text(at(layout, day, 'denver-co'), 'place'), layout).not.toContain('Add');
      const place = named(at(layout, other, 'seatac-wa'), 'place')!;
      expect(pieces(place).slice(0, 2), layout).toEqual([layout === 'iphone' || layout === 'short' ? 'SeaTac' : 'SeaTac, Washington', 'Add']);
      expect(renderToStaticMarkup(createElement(Fragment, null, place.content)), layout).toContain('data-control="add"');
    }
  });
});

describe('the travelling label of Tonight (SCREENS.md 4, R16)', () => {
  const points = [{ k: 0, x: 100, y: 300 }, { k: 2, x: 300, y: 340 }, { k: 4, x: 500, y: 380 }];
  it('snaps to whole hours, the hours between two labelled points lying evenly between them', () => {
    expect(travelAt(points, 100, 310, 1)).toEqual({ k: 0, x: 100, y: 300 });
    expect(travelAt(points, 149, 310, 1)).toEqual({ k: 0, x: 100, y: 300 });
    expect(travelAt(points, 151, 330, 1)).toEqual({ k: 1, x: 200, y: 320 });
    expect(travelAt(points, 249, 330, 1)).toEqual({ k: 1, x: 200, y: 320 });
    expect(travelAt(points, 251, 350, 1)).toEqual({ k: 2, x: 300, y: 340 });
    expect(travelAt(points, 420, 370, 1)).toEqual({ k: 3, x: 400, y: 360 });
    expect(travelAt(points, 549, 390, 1)).toEqual({ k: 4, x: 500, y: 380 });
  });
  it('answers nothing past the first and the last hour, over the band or under it', () => {
    expect(travelAt(points, 49, 310, 1)).toBeNull();
    expect(travelAt(points, 551, 390, 1)).toBeNull();
    expect(travelAt(points, 200, 320 - TRAVEL.above - 1, 1)).toBeNull();
    expect(travelAt(points, 200, 320 + TRAVEL.below + 1, 1)).toBeNull();
    expect(travelAt(points, 200, 320 + TRAVEL.below, 1)).not.toBeNull();
    expect(travelAt(points, 200, 320 + 2 * TRAVEL.below, 2)).not.toBeNull();
    expect(travelAt([points[0]!], 100, 310, 1)).toBeNull();
  });
  it('is a part that takes no pointer and draws nothing until a pointer is on the ribbon; the labelled points stay as they are', () => {
    for (const size of ['desktop', 'ipad', 'iphone'] as const) {
      const parts = tonight.parts(props(FRAMES[size], day));
      const travel = parts.find((part) => part.name === 'own:travel')!;
      expect(travel.at).toEqual({ x: 0, y: 0, space: 'frame' });
      const drawn = renderToStaticMarkup(createElement(Fragment, null, travel.content));
      expect(drawn).toContain('pointer-events:none');
      expect(drawn).toContain('aria-hidden="true"');
      expect(drawn.replace(/<[^>]+>/g, '')).toBe('');
      expect(travel.press).toBeUndefined();
      expect(parts.filter((part) => part.name.startsWith('hour:')).length).toBeGreaterThanOrEqual(5);
    }
    expect(TRAVEL.stayBars).toBe(0.5);
  });
  it('a labelled point gives way only to a travelling label that would cross its type, never to its own hour', () => {
    const point = { k: 5, x: 128, y: 404 };
    expect(crossed(null, point, 1)).toBe(false);
    expect(crossed({ k: 5, x: 128, y: 404 }, point, 1)).toBe(false);
    expect(crossed({ k: 4, x: 113, y: 398 }, point, 1)).toBe(true);
    expect(crossed({ k: 2, x: 128 - TRAVEL.apart, y: 404 }, point, 1)).toBe(false);
    expect(crossed({ k: 2, x: 128 - TRAVEL.apart + 1, y: 404 }, point, 1)).toBe(true);
    expect(crossed({ k: 4, x: 113, y: 404 - TRAVEL.tall }, point, 1)).toBe(false);
    expect(crossed({ k: 3, x: 128 - 85, y: 404 }, point, 2)).toBe(true);
    // Desktop and iPad: neighbouring hours stand 58 px or more apart, so no labelled point ever gives way there.
    for (const size of ['desktop', 'ipad'] as const) {
      const hours = tonight.parts(props(FRAMES[size], day)).filter((part) => part.name.startsWith('hour:'));
      for (let i = 1; i < hours.length; i += 1) {
        const a = hours[i - 1]!.at as { x: number };
        const b = hours[i]!.at as { x: number };
        const step = Number(hours[i]!.name.slice(5)) - Number(hours[i - 1]!.name.slice(5));
        expect((b.x - a.x) / step).toBeGreaterThanOrEqual(TRAVEL.apart);
      }
    }
  });
});

describe('the sweep by eye on iPad and iPhone: the type where the pictures set it', () => {
  const html = (part: ScreenPart) => renderToStaticMarkup(createElement(Fragment, null, part.content));
  const tops = (part: ScreenPart) => [...html(part).matchAll(/top:(-?[\d.]+)px/g)].map((m) => Number(m[1]));
  const TURN = Math.PI / 6;

  it('iPad 01: each hour\'s type stands where the picture sets it by hand, up to 11.5 px further out than the reach where the ring\'s moons and stars stand', () => {
    // MEASURED on approved iPad 01 by the type's ink, ours minus the picture's before the mend: 8 PM x +7.0 y +3.5, 10 PM x +4.2, 11 PM x +4.8 y +4.2,
    // 1 AM x -5.3 y +5.3, 2 AM x -6.1 y +1.6, 4 AM x -5.0 y -4.9, 5 AM x -4.3 y -11.6, 7 AM y -2.7; 12 AM and 6 AM stood on it.
    expect(IPAD_HOUR_NUDGE).toEqual({ 1: [5.5, -5.5], 2: [6, -1.5], 3: [0, 0.5], 4: [5, 5], 5: [4.5, 11.5], 7: [0.5, 2.5], 8: [-7, -3.5], 9: [-1, 0.5], 10: [-4, -0.5], 11: [-5, -4.5] });
    const parts = give(now, 'ipad');
    // hour[k] is k hours after 7 PM: the hour of the clock face is (7 + k) % 12.
    for (let k = 1; k <= 12; k += 1) {
      const face = (7 + k) % 12;
      const [nx, ny] = IPAD_HOUR_NUDGE[face] ?? [0, 0];
      const at = named(parts, `hour:${k}`)!.at;
      expect(at.x, `hour ${k} x`).toBeCloseTo(598 + Math.sin(face * TURN) * 243 - 1 + nx, 5);
      expect(at.y, `hour ${k} y`).toBeCloseTo(366.5 - Math.cos(face * TURN) * 243 - 17 - 1.5 + 3.5 * Math.sin(face * TURN) ** 2 + ny, 5);
    }
    // 5 AM, the furthest: the picture's label is centred at x 722.8 with its top at y 570.4.
    expect(named(parts, 'hour:10')!.at.x).toBeCloseTo(723, 1);
    expect(named(parts, 'hour:10')!.at.y).toBeCloseTo(570.8, 1);
  });

  it('iPad 01: the days stand by their own words\' widths as the picture sets them, the readings\' labels 2 px and values 20 px under their box\'s top, the numeral 15 px over the hero\'s', () => {
    // MEASURED on approved iPad 01 by the ink, ours minus the picture's before the mend: SAT x +1.6, SUN +1.9, MON +3.3, TUE +3.3 (FRI +0.3, WED -0.2);
    // the readings' labels y -1.2 and -0.7, their values -1.7 and -1.2; "64°" y -1.5 to -1.9.
    expect([...IPAD_DAY_NUDGE]).toEqual([0, 0, -1.5, -2, -3.5, -3.5, 0]);
    const parts = give(now, 'ipad');
    [0, 1, 2, 3, 4, 5, 6].forEach((d) => expect(named(parts, `day:${d}`)!.at.x + named(parts, `day:${d}`)!.at.width! / 2, `day ${d}`).toBeCloseTo(192.2 + d * 136.67 + IPAD_DAY_NUDGE[d]!, 5));
    for (const name of ['wind', 'humidity', 'pressure', 'sun']) expect(tops(named(parts, `reading:${name}`)!), name).toEqual([2, 20]);
    expect(tops(named(parts, 'hero')!)[0]).toBe(-15);
  });

  it('iPhone 01: 8 PM stands 6 px higher over its chance of rain and 10 PM 2.5 px higher, a temperature 3.5 px under its label, a reading\'s label 6.5 px and its value 3 px under the row\'s top', () => {
    // MEASURED on approved iPhone 01 by the ink, ours minus the picture's before the mend: 8 PM y +6.0, 10 PM y +2.3, 12 AM x -1.5, 6 AM x -1.7,
    // 4 AM x +1.1; every temperature a further +0.7 under its label; the readings' labels y -1.0 to -1.3, their values +0.7.
    expect(PHONE_HOUR_NUDGE).toEqual({ 0: [1.5, 0], 4: [-1, 0], 6: [1.5, -0.5], 8: [-0.5, -6], 10: [-1, -2.5] });
    expect(PHONE_HOUR_GAP).toBe(3.5);
    const parts = give(now, 'iphone');
    // 8 PM and 4 AM stand at mirrored hours of the face: without the picture's hand 8 PM would stand level with 4 AM.
    const [eight, four, ten, two] = [1, 9, 3, 7].map((k) => named(parts, `hour:${k}`)!.at);
    expect(eight!.y - four!.y).toBeCloseTo(-6, 5);
    expect(ten!.y - two!.y).toBeCloseTo(-2.5, 5);
    expect(html(named(parts, 'hour:1')!)).toContain('gap:3.5px');
    for (const name of ['wind', 'humidity', 'pressure', 'sun']) expect(tops(named(parts, `reading:${name}`)!), name).toEqual([6.5, 3]);
  });

  it('Desktop 02, iPad 02 and iPhone 02: each hour\'s label stands at the picture\'s top, and its temperature 5.5 px under it on Desktop and iPad, 3.5 px on iPhone', () => {
    // MEASURED on the three approved pictures by the ink, ours minus the picture's before the mend. Desktop: labels y -1.0, -1.1, then -0.6 five times,
    // -0.3, +0.1, each temperature a further -0.5. iPad: NOW y -1.5 x -0.7, 9 PM x -1.4, the rest y -0.5 to -0.7, each temperature a further -0.5.
    // iPhone: labels y -0.8, -1.0, 0.0, -0.7, +0.1 and temperatures +0.9, +0.7, +1.6, +0.9, +1.7.
    expect(POINT_GAP).toEqual({ desktop: 5.5, ipad: 5.5, iphone: 3.5 });
    const want: Record<string, [number, number][]> = {
      desktop: [[116, 312], [287, 336], [457, 375.5], [608, 375.5], [747, 375.5], [890, 375.5], [1036, 359.5], [1173, 304], [1313, 251]],
      ipad: [[99.5, 317.5], [245.5, 338.5], [388, 374.5], [504.5, 362.5], [629.5, 362.5], [756.5, 362.5], [875.5, 357.5], [993, 310], [1112, 264.5]],
      iphone: [[55, 412.5], [128, 444.5], [206, 452.5], [276, 433.5], [343, 372.5]],
    };
    for (const layout of THREE) {
      const hours = give(tonight, layout).filter((part) => part.name.startsWith('hour:'));
      expect(hours.map((part) => [part.at.x, part.at.y]), layout).toEqual(want[layout]);
      for (const part of hours) expect(html(part), `${layout} ${part.name}`).toContain(`gap:${POINT_GAP[layout]}px`);
    }
  });

  it('iPhone 02 and iPhone 03: the title stands 2 px, the place 31.5 px and the sentence 61.5 px under the block\'s top, its second line 19 px on', () => {
    // MEASURED on approved iPhone 02 and 03 by the ink, ours minus the picture's before the mend: the title y -1.0, the place -1.3,
    // the sentence's first line -2.1 and its second -1.1.
    expect(TITLE_ROWS.iphone).toEqual({ title: 2, place: 31.5, sentence: 61.5, step: 19 });
  });

  it('iPad 03: the first day is centred at x 181; the high stands 19 px, the low 40.5 px and the chance of rain 58.5 px under the column\'s top', () => {
    // MEASURED on approved iPad 03 by the ink, ours minus the picture's before the mend: every day x -0.8, the highs y +0.5, the lows and the chance of rain y -1.0.
    const parts = give(week, 'ipad');
    [0, 1, 2, 3, 4, 5, 6].forEach((d) => expect(named(parts, `day:${d}`)!.at.x + named(parts, `day:${d}`)!.at.width! / 2, `day ${d}`).toBeCloseTo(181 + d * 138.7, 5));
    expect(tops(named(parts, 'day:0')!)).toEqual([2, 19, 40.5, 58.5]);
  });
});
