// The limit each type block carries (the lead's order of 8:24 AM MT, Dec 6, 2026; kit/spec/SCREENS.md 8, the line
// "4.5 to 1 needs the ground's relative luminance to be at most ..."; kit/03-METHOD.md part 15: a block whose ground
// is over its limit is brought down to it and no further). One table (src/ui/frame/ink.ts) holds the kit's five rows;
// every part of the 16 screens and of Sources that hands a block carries the strictest row of the inks its type is
// DRAWN in, read here off the part's own markup as the page's CSS resolves it (tests/inkOf.ts), on the three layouts.
import { readFileSync } from 'node:fs';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { INK_LIMITS, SHADE_LIMIT_WHITE, limitOfInk, limitUnder } from '../src/ui/frame/ink';
import { partBlockRect } from '../src/ui/frame/shade';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { contrastOfColour, contrastOfWhiteShare, groundLimit } from '../src/ui/type/legibility';
import { TYPE_ROLES } from '../src/ui/type/roles';
import { FEELS_LINE_INK } from '../src/ui/type/settings';
import { diskSet, SHOWCASE } from './dataSet';
import { inksOf, type InkRead } from './inkOf';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const SIZES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
type Layout = keyof typeof SIZES;
const LAYOUTS: readonly Layout[] = ['desktop', 'ipad', 'iphone'];
/** The 16 screens in the order of the approved pictures, and Sources. */
const SCREEN_HASHES = ['#/', '#/tonight', '#/week', '#/wind', '#/humidity', '#/pressure', '#/sun', '#/moon', '#/map?layer=rain', '#/map?layer=temperature', '#/map?layer=wind', '#/map?layer=cloud', '#/storm', '#/warning', '#/search', '#/places'] as const;
const HASHES = [...SCREEN_HASHES, '#/sources'] as const;
const FIVE = INK_LIMITS.map((row) => row.limit);
const never = () => undefined;

interface Handed { name: string; stated: number; inks: InkRead[]; unread: string[] }
let set: ReturnType<typeof setValues>;
function handed(hash: string, layout: Layout): Handed[] {
  const address = parseAddress(hash, CONFIG);
  const values = screenValues(set, 'denver-co', undefined, address.route === 'map' ? ((address as { layer?: string }).layer ?? 'rain') : undefined) as unknown as Values;
  const frame = frameLayout(SIZES[layout][0], SIZES[layout][1], layout === 'iphone' ? { top: 54, right: 0, bottom: 22, left: 0 } : undefined);
  const props = {
    frame,
    address: { ...address, place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
  const parts: ScreenPart[] = (SCREENS as unknown as Record<string, ScreenDefinition>)[props.address.route]!.parts(props);
  return parts
    .filter((part) => partBlockRect(part, frame) !== null)
    .map((part) => {
      const read = inksOf(renderToStaticMarkup(createElement(Fragment, null, part.content)));
      return {
        name: part.name,
        stated: (part.block ? part.block.limit : undefined) ?? SHADE_LIMIT_WHITE,
        inks: [...new Set(read.filter((one) => one.ink !== null).map((one) => one.ink as InkRead))],
        unread: read.filter((one) => one.ink === null).map((one) => one.text),
      };
    });
}
const drawnLimit = (inks: readonly InkRead[]): number => Math.min(SHADE_LIMIT_WHITE, ...inks.map(limitOfInk));

beforeAll(async () => {
  set = setValues(await diskSet(SHOWCASE), 'showcase');
});

describe('the one table of ink to limit', () => {
  it('holds the five rows of SCREENS 8 as the kit writes them', () => {
    const line = readFileSync('kit/spec/SCREENS.md', 'utf8').split('\n').find((one) => one.includes("needs the ground's relative luminance to be at most"))!;
    const kit = line.match(/at most ([\d.]+) under white type, ([\d.]+) under 85% white, ([\d.]+) under 76% white, ([\d.]+) under 74% white and ([\d.]+) under (#[0-9a-f]{6})/)!;
    expect(INK_LIMITS).toEqual([
      { white: 1, limit: Number(kit[1]) },
      { white: 0.85, limit: Number(kit[2]) },
      { white: 0.76, limit: Number(kit[3]) },
      { white: 0.74, limit: Number(kit[4]) },
      { colour: kit[6], limit: Number(kit[5]) },
    ]);
    expect(SHADE_LIMIT_WHITE).toBe(Number(kit[1]));
    expect(TYPE_ROLES.chanceOfRain.colour).toBe(kit[6]);
  });

  it('each row is the arithmetic of 4.5 to 1 for its ink, to the third place as the kit rounds it', () => {
    for (const row of INK_LIMITS) {
      const exact = 'white' in row ? groundLimit((ground) => contrastOfWhiteShare(row.white, ground)) : groundLimit((ground) => contrastOfColour(row.colour, ground));
      expect(Math.abs(exact - row.limit), JSON.stringify(row)).toBeLessThan(0.0006);
    }
  });

  it('an ink between two rows takes the stricter one, and the strictest of a part inks is what it carries', () => {
    expect(limitOfInk(1)).toBe(0.183);
    expect(limitOfInk(0.88)).toBe(0.141);
    expect(limitOfInk(0.86)).toBe(0.141);
    expect(limitOfInk(0.82)).toBe(0.115);
    expect(limitOfInk(0.76)).toBe(0.115);
    expect(limitOfInk(0.74)).toBe(0.109);
    expect(limitOfInk('#9ad6ff')).toBe(0.099);
    // An ink the table cannot place is held to the strictest row, never to a looser one.
    expect(limitOfInk(0.5)).toBe(0.099);
    expect(limitOfInk('#123456')).toBe(0.099);
    // No row is looser than its ink arithmetic: 4.5 to 1 holds on a ground at the row for each of the pictures' shares.
    for (const share of [0.88, 0.86, 0.82]) expect(contrastOfWhiteShare(share, limitOfInk(share)), String(share)).toBeGreaterThanOrEqual(4.5);
    expect(limitUnder()).toBe(0.183);
    expect(limitUnder('heroNumeral', 'condition')).toBe(0.183);
    expect(limitUnder('label')).toBe(0.141);
    expect(limitUnder('label.lit')).toBe(0.183);
    expect(limitUnder('body')).toBe(0.115);
    expect(limitUnder('secondLine')).toBe(0.109);
    expect(limitUnder('reading', 'reading.unit')).toBe(0.109);
    expect(limitUnder('chanceOfRain')).toBe(0.099);
    expect(limitUnder('value', 'label', null, false, undefined)).toBe(0.141);
    expect(limitUnder('value', 'label', 'chanceOfRain')).toBe(0.099);
  });
});

describe('the limit each block carries', () => {
  it('every part that hands a block, on the 16 screens and Sources on the three layouts, carries the strictest row of the inks its type is drawn in', () => {
    const wrong: string[] = [];
    let blocks = 0;
    for (const layout of LAYOUTS) {
      for (const hash of HASHES) {
        for (const part of handed(hash, layout)) {
          blocks += 1;
          // Every run of type that is seen is in one of the type's inks: none is left unread.
          if (part.unread.length > 0) wrong.push(`${layout} ${hash} ${part.name}: type in no ink of the table: ${part.unread.join(' | ')}`);
          const drawn = drawnLimit(part.inks);
          if (part.stated !== drawn) wrong.push(`${layout} ${hash} ${part.name}: states ${part.stated}, drawn in ${part.inks.join(', ') || 'no type'} (${drawn})`);
          if (!FIVE.includes(part.stated as (typeof FIVE)[number])) wrong.push(`${layout} ${hash} ${part.name}: ${part.stated} is not one of the five`);
        }
      }
    }
    expect(wrong).toEqual([]);
    expect(blocks).toBeGreaterThan(300);
  });

  it('on Now on the three layouts, by name: a second line, a label, the chance of rain and the word NOW each carry their row; the temperature shares its part with the feels line', () => {
    for (const layout of LAYOUTS) {
      const parts = handed('#/', layout);
      const named = (name: string): Handed => parts.find((part) => part.name === name)!;
      // The chance of rain (#9ad6ff): the first hour of the showcase carries 40%.
      expect(named('hour:1').inks, layout).toContain('#9ad6ff');
      expect(named('hour:1').stated, layout).toBe(0.099);
      // A second line (74% white): a reading holds one under its value.
      expect(named('reading:wind').inks, layout).toContain(0.74);
      expect(named('reading:wind').stated, layout).toBe(0.109);
      // A label (85% white) over a white value: an hour with no chance of rain.
      const dry = parts.find((part) => part.name.startsWith('hour:') && !part.inks.includes('#9ad6ff'))!;
      expect([...dry.inks].sort(), `${layout} ${dry.name}`).toEqual([0.85, 1]);
      expect(dry.stated, `${layout} ${dry.name}`).toBe(0.141);
      // The temperature is white, and alone it would carry white's row; its part holds the feels line too, which the
      // pictures set at 88% of white (FEELS_LINE_INK, ruling D213), so the part's one block carries the 85% row.
      expect(limitUnder('heroNumeral', 'condition'), layout).toBe(0.183);
      expect([...named('hero').inks].sort(), layout).toEqual([FEELS_LINE_INK.white, 1]);
      expect(named('hero').stated, layout).toBe(0.141);
      // White type alone: the word NOW on the ring (iPad and iPhone).
      if (layout !== 'desktop') {
        expect(named('own:now-mark').inks, layout).toEqual([1]);
        expect(named('own:now-mark').stated, layout).toBe(0.183);
      }
    }
  });

  it('counts the blocks of each of the 16 screens on Desktop and how many are not white (told in the report, held here)', () => {
    const rows = SCREEN_HASHES.map((hash) => {
      const parts = handed(hash, 'desktop');
      return `${hash} ${parts.length} ${parts.filter((part) => part.stated !== SHADE_LIMIT_WHITE).length}`;
    });
    expect(rows).toMatchInlineSnapshot(`
      [
        "#/ 21 19",
        "#/tonight 11 9",
        "#/week 9 8",
        "#/wind 12 9",
        "#/humidity 8 6",
        "#/pressure 6 5",
        "#/sun 9 7",
        "#/moon 7 5",
        "#/map?layer=rain 5 5",
        "#/map?layer=temperature 5 4",
        "#/map?layer=wind 5 4",
        "#/map?layer=cloud 5 4",
        "#/storm 10 10",
        "#/warning 6 6",
        "#/search 2 0",
        "#/places 8 7",
      ]
    `);
  });
});
