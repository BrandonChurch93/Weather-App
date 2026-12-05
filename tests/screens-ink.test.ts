// Ruling D213, item 1: where the ink of the approved pictures differs from the table of SCREENS 8, the type takes
// the pictures' (kit/spec/SCREENS.md line 9: the pictures win on look). One named setting each in
// `src/ui/type/settings.ts`, one test each here, by the pictures it was measured on.
import { readFileSync } from 'node:fs';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { typeCss } from '../src/ui/type/css';
import { contrastOfWhiteShare, groundLimit } from '../src/ui/type/legibility';
import { TYPE_ROLES } from '../src/ui/type/roles';
import { CONTRAST_FLOOR, FEELS_LINE_INK, HEADLINE_LINE_WHITE, LINE_WHITE, PAGE_LABEL_WHITE, PICTURE_WHITE, PLACE_LINE_INK, ROW_WORD_WHITE } from '../src/ui/type/settings';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
type Layout = keyof typeof FRAMES;
const LAYOUTS: readonly Layout[] = ['desktop', 'ipad', 'iphone'];
const never = () => undefined;

function partsOf(hash: string, layout: Layout, values: Values): ScreenPart[] {
  const address = parseAddress(hash, CONFIG);
  const [W, H] = FRAMES[layout];
  const props = {
    frame: frameLayout(W, H),
    address: { ...address, place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
  return (SCREENS as unknown as Record<string, ScreenDefinition>)[props.address.route]!.parts(props);
}
const markup = (parts: ScreenPart[]): string => parts.map((part) => renderToStaticMarkup(createElement(Fragment, null, part.content))).join('\n');
/** The opening tag of the element whose own text starts with these words. */
function tagOf(html: string, words: string): string {
  const at = html.indexOf(`>${words}`);
  expect(at, words).toBeGreaterThan(-1);
  return html.slice(html.lastIndexOf('<', at), at + 1);
}
const css = typeCss();
const block = (selector: string): string => css.match(new RegExp(`\\n\\.${selector.replace('.', '\\.')} \\{\\n([^}]+)\\}`))![1]!;

describe('the pictures\' ink where it differs from the table of SCREENS 8 (ruling D213)', () => {
  let day: Values;
  let onLayer: (layer: string) => Values;
  beforeAll(async () => {
    const set = setValues(await diskSet(SHOWCASE), 'showcase');
    day = screenValues(set, 'denver-co') as unknown as Values;
    onLayer = (layer) => screenValues(set, 'denver-co', undefined, layer) as unknown as Values;
  });

  it('Desktop 01, iPad 01 and iPhone 01: the feels line is weight 500 at 88% of white, and the date line keeps the body\'s 450 at 76%', () => {
    expect(FEELS_LINE_INK).toEqual({ weight: 500, white: 0.88 });
    for (const layout of LAYOUTS) {
      const html = markup(partsOf('#/', layout, day));
      const feels = tagOf(html, 'Feels like 62°');
      expect(feels, layout).toContain('font-weight:500');
      expect(feels, layout).toContain('--type-white:0.88');
      const date = tagOf(html, 'Thursday, June 18');
      expect(date, layout).not.toContain('font-weight');
      expect(date, layout).not.toContain('--type-white');
    }
    expect([TYPE_ROLES.body.weight, TYPE_ROLES.body.white]).toEqual([450, 0.76]);
  });

  it('Desktop, iPad and iPhone 02 and 03: the place under a page\'s title is weight 500 at 88% of white', () => {
    expect(PLACE_LINE_INK).toEqual({ weight: 500, white: 0.88 });
    for (const layout of LAYOUTS) {
      for (const hash of ['#/tonight', '#/week']) {
        const place = tagOf(markup(partsOf(hash, layout, day)), 'Denver, Colorado');
        expect(place, `${layout} ${hash}`).toContain('font-weight:500');
        expect(place, `${layout} ${hash}`).toContain('--type-white:0.88');
      }
    }
  });

  it('Desktop 09, Desktop 10 and iPad 10: the line under the Map\'s headline is at 88% of white', () => {
    expect(HEADLINE_LINE_WHITE).toBe(0.88);
    let found = 0;
    for (const layout of LAYOUTS) {
      for (const layer of ['rain', 'temperature', 'wind', 'cloud']) {
        // A layer whose values give no line draws none; every line drawn is at the setting.
        const line = markup(partsOf(`#/map?layer=${layer}`, layout, onLayer(layer))).match(/<[^>]*data-map-line=""[^>]*>/)?.[0];
        if (line === undefined) continue;
        found += 1;
        expect(line, `${layout} ${layer}`).toContain('--type-white:0.88');
        expect(line, `${layout} ${layer}`).toMatch(/class="[^"]*line/);
      }
    }
    expect(found).toBeGreaterThanOrEqual(3);
  });

  it('Desktop, iPad and iPhone 04 to 08: the label that names a reading page is full white', () => {
    expect(PAGE_LABEL_WHITE).toBe(1);
    for (const layout of LAYOUTS) {
      for (const hash of ['#/wind', '#/humidity', '#/pressure', '#/sun', '#/moon']) {
        const label = markup(partsOf(hash, layout, day)).match(/<h1[^>]*data-reading-l[^>]*>/)?.[0] ?? '';
        expect(label, `${layout} ${hash}`).toContain('--type-white:1');
      }
    }
    // Every other label keeps SCREENS 8's 85%.
    expect(block('label')).toContain('--type-white: 0.85;');
  });

  it('Desktop, iPad and iPhone 04 to 08, 13 and 14: the line under a reading and the line that ends the Storm heading are at 88% of white, and 4.5 to 1 still has a limit for it', () => {
    expect(LINE_WHITE).toBe(0.88);
    expect(PICTURE_WHITE.line).toBe(LINE_WHITE);
    expect(block('line')).toContain('--type-white: 0.88;');
    expect(TYPE_ROLES.line.white).toBe(1);
    for (const layout of LAYOUTS) {
      expect(markup(partsOf('#/wind', layout, day)).match(/<p[^>]*data-reading-line=""[^>]*>/)?.[0], layout).toMatch(/class="[^"]*line/);
      for (const hash of ['#/storm', '#/warning']) expect(markup(partsOf(hash, layout, day)).match(/<span[^>]*data-heading-end=""[^>]*>/)?.[0], `${layout} ${hash}`).toMatch(/class="[^"]*line/);
    }
    // SCREENS 8, Legibility: the ground may be this bright under 88% white and still give 4.5 to 1; between the
    // limits the section gives for white (0.183) and for 85% white (0.141).
    const limit = groundLimit((ground) => contrastOfWhiteShare(LINE_WHITE, ground));
    expect(limit).toBeGreaterThan(0.141);
    expect(limit).toBeLessThan(0.183);
    expect(contrastOfWhiteShare(LINE_WHITE, limit)).toBeGreaterThanOrEqual(CONTRAST_FLOOR - 1e-6);
  });

  it('Desktop 10, iPad 10 and iPhone 10: a word not lit in a row of words is at 82% of white, the lit one full white', () => {
    expect(ROW_WORD_WHITE).toBe(0.82);
    expect(PICTURE_WHITE.rowWord).toBe(ROW_WORD_WHITE);
    expect(block('rowWord')).toContain('--type-white: 0.82;');
    expect(block('rowWord.lit')).toContain('--type-white: 1;');
    expect(TYPE_ROLES.rowWord.white).toBe(0.74);
    for (const layout of LAYOUTS) {
      const html = markup(partsOf('#/map?layer=temperature', layout, day));
      expect(html.match(/<span[^>]*data-layer="rain"[^>]*>/)?.[0], layout).not.toMatch(/class="[^"]*lit/);
      expect(html.match(/<span[^>]*data-layer="temperature"[^>]*>/)?.[0], layout).toMatch(/class="[^"]*lit/);
    }
  });

  it('iPad 01 and iPhone 01: on the ring every hour\'s label is a label at its own 85%, the first as the rest, and every temperature is full white; only NOW is lit', () => {
    for (const layout of ['ipad', 'iphone'] as const) {
      const parts = partsOf('#/', layout, day).filter((part) => part.name.startsWith('hour:'));
      expect(parts.length, layout).toBeGreaterThan(5);
      for (const part of parts) {
        const html = markup([part]);
        expect(html, `${layout} ${part.name}`).not.toMatch(/class="[^"]*lit/);
        expect(html, `${layout} ${part.name}`).not.toContain('opacity');
      }
      const now = markup(partsOf('#/', layout, day).filter((part) => part.name === 'own:now-mark'));
      expect(now, layout).toMatch(/class="[^"]*lit[^"]*"[^>]*>NOW/);
    }
  });
});
