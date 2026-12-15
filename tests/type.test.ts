// The type of the interface against kit/spec/SCREENS.md, sections 2 and 8,
// read from disk: every rule that can be tested without a screen.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from './helpers';
import { copy } from '../src/ui/copy';
import { typeCss, WHITE_COLOUR } from '../src/ui/type/css';
import { TYPE_WEIGHTS } from '../src/ui/type/font';
import { contrastOfColour, contrastOfWhiteShare, groundLimit } from '../src/ui/type/legibility';
import { TABLE_ROLE_NAMES, TYPE_LAYOUTS, TYPE_ROLE_NAMES, TYPE_ROLES } from '../src/ui/type/roles';
import { NEAR_KINDS, NEAR_PATCH, NEAR_PATCH_KINDS, NEAR_PATCH_LIGHT, NEAR_PATCH_LIGHT_KINDS, NEAR_PATCH_LIGHT_PARTS, NEAR_PATCH_PARTS, NEAR_ROUTES, NEAR_ROW_KINDS, NEAR_ROW_PARTS, NEAR_ROW_SHADOW, NEAR_LINE_VEIL, NEAR_SHADOW, NEAR_VEIL, PICTURE_WHITE, CONTRAST_FLOOR, LABEL_TRACKING_IPHONE_EM, FONT_PUBLIC_PATH, FONT_WEIGHT_RANGE, HERO_FLOOR_IPHONE_PX, PICTURE_TRACKING_EM, READING_TRACKING_EM, READING_UNIT_WEIGHT, READING_UNIT_GAP_PX, READING_PERCENT_GAP_PX, UNIT_GAP_PX, LOOK_VARIABLE, LOOK_WHITE_VARIABLE, TEXT_SIZE_FACTOR, TYPE_SHADOW, TYPE_WHITE_VARIABLE } from '../src/ui/type/settings';

const screens = readFileSync(join(ROOT, 'kit/spec/SCREENS.md'), 'utf8');
const between = (from: RegExp, to: RegExp): string => {
  const start = screens.search(from);
  const end = screens.slice(start + 1).search(to);
  return screens.slice(start, start + 1 + end);
};
const section2 = between(/^## 2\. /m, /^## 3\. /m);
const section8 = between(/^## 8\. /m, /^## 9\. /m);
const cssPath = join(ROOT, 'src/ui/type/type.module.css');
if (process.env.WRITE_TYPE_CSS) writeFileSync(cssPath, typeCss());
const css = existsSync(cssPath) ? readFileSync(cssPath, 'utf8') : '';
const sha256 = (path: string): string => createHash('sha256').update(readFileSync(join(ROOT, path))).digest('hex');

interface Record {
  file: string;
  sha256: string;
  bytes: number;
  source: string;
  sourceSha256: string;
  licence: string;
  licenceText: string;
  licenceTextSha256: string;
  sourceAddress: string;
  credit: string;
  date: string;
  madeWith: { command: string };
  unicodes: string[];
}
const record = JSON.parse(readFileSync(join(ROOT, 'scripts/fonts/InterVariable.record.json'), 'utf8')) as Record;

/** The rows of the table of roles in section 8: role, Desktop, iPad, iPhone, weight, colour, used for. */
const tableRows = section8
  .split('\n')
  .filter((line) => line.startsWith('| ') && !line.startsWith('|---') && !line.startsWith('| Role'))
  .map((line) => line.slice(1, -1).split('|').map((cell) => cell.trim()));
const first = (cell: string): number => Number(cell.match(/\d+/)![0]);
const share = (text: string): number => (/^white/.test(text) ? 1 : Number(text.match(/(\d+)% white/)![1]) / 100);

/** The Unicode code points the font file maps, read from the WOFF2 itself. */
function codePointsOf(path: string): Set<number> {
  const file = readFileSync(join(ROOT, path));
  expect(file.toString('latin1', 0, 4)).toBe('wOF2');
  const KNOWN = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill'];
  const tables = file.readUInt16BE(12);
  const compressed = file.readUInt32BE(20);
  let at = 48;
  const base128 = (): number => {
    let value = 0;
    for (let index = 0; index < 5; index += 1) {
      const byte = file[at++]!;
      value = value * 128 + (byte & 0x7f);
      if ((byte & 0x80) === 0) break;
    }
    return value;
  };
  const entries: { tag: string; length: number }[] = [];
  for (let index = 0; index < tables; index += 1) {
    const flags = file[at++]!;
    let tag = KNOWN[flags & 0x3f];
    if ((flags & 0x3f) === 63) {
      tag = file.toString('latin1', at, at + 4);
      at += 4;
    }
    const version = flags >> 6;
    const original = base128();
    const transformed = tag === 'glyf' || tag === 'loca' ? version === 0 : version !== 0;
    entries.push({ tag: tag!, length: transformed ? base128() : original });
  }
  const data = brotliDecompressSync(file.subarray(at, at + compressed));
  let offset = 0;
  let cmap: Buffer | undefined;
  for (const entry of entries) {
    if (entry.tag === 'cmap') cmap = data.subarray(offset, offset + entry.length);
    offset += entry.length;
  }
  if (!cmap) throw new Error('the font has no cmap table');
  const points = new Set<number>();
  for (let index = 0; index < cmap.readUInt16BE(2); index += 1) {
    const sub = cmap.readUInt32BE(4 + index * 8 + 4);
    const format = cmap.readUInt16BE(sub);
    if (format === 4) {
      const segments = cmap.readUInt16BE(sub + 6) / 2;
      for (let segment = 0; segment < segments; segment += 1) {
        const end = cmap.readUInt16BE(sub + 14 + segment * 2);
        const start = cmap.readUInt16BE(sub + 16 + segments * 2 + segment * 2);
        for (let point = start; point <= end && point < 0xffff; point += 1) points.add(point);
      }
    } else if (format === 12) {
      const groups = cmap.readUInt32BE(sub + 12);
      for (let group = 0; group < groups; group += 1) {
        const start = cmap.readUInt32BE(sub + 16 + group * 12);
        const end = cmap.readUInt32BE(sub + 20 + group * 12);
        for (let point = start; point <= end; point += 1) points.add(point);
      }
    }
  }
  return points;
}

function strings(value: unknown, into: string[] = []): string[] {
  if (typeof value === 'string') into.push(value);
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => strings(item, into));
  return into;
}

describe('the roles of section 8', () => {
  it('holds every role of the table, for the three layouts, with its sizes, weight and colour', () => {
    expect(tableRows.length).toBe(14);
    expect(TABLE_ROLE_NAMES.length).toBe(14);
    // The one role beside the table: the tab pill's words, a departure set by the pictures (tabWord.ts).
    expect(TYPE_ROLE_NAMES).toEqual([...TABLE_ROLE_NAMES, 'tabWord']);
    expect(TYPE_LAYOUTS).toEqual(['desktop', 'ipad', 'iphone']);
    tableRows.forEach((cells, index) => {
      const role = TYPE_ROLES[TABLE_ROLE_NAMES[index]!];
      expect(role.role).toBe(cells[0]);
      expect([role.size.desktop, role.size.ipad, role.size.iphone]).toEqual([first(cells[1]!), first(cells[2]!), first(cells[3]!)]);
      for (const layout of TYPE_LAYOUTS) expect(role.size[layout]).toBeGreaterThan(0);
      expect(role.weight).toBe(first(cells[4]!));
      const lit = cells[4]!.match(/lit (\d+)/);
      expect(role.litWeight).toBe(lit ? Number(lit[1]) : undefined);
      if (cells[5]!.startsWith('#')) expect(role.colour).toBe(cells[5]);
      else {
        expect(role.colour).toBeUndefined();
        expect(role.white).toBe(share(cells[5]!));
      }
      expect(role.usedFor).toBe(cells[6]);
    });
  });

  it('Desktop 01, 02, 03 and 16: the letters of a headline, a title, the condition, a value, a sentence and the body are pulled together as the pictures have them', () => {
    // SCREENS 8 names a spacing for the hero numeral and the labels only; the pictures win on look for the rest.
    // Without it "Denver, Colorado" on Desktop 01 ran 4.6 px wider than the picture's, "Light rain" 5.0 px,
    // "This week" on Desktop 03 4.5 px and "Storms over Atlanta." on Desktop 16 5.7 px.
    expect(PICTURE_TRACKING_EM).toEqual({ headline: -0.018, title: -0.012, condition: -0.018, value: -0.006, sentence: -0.004, body: -0.003 });
    for (const [name, em] of Object.entries(PICTURE_TRACKING_EM)) {
      expect(TYPE_ROLES[name as keyof typeof TYPE_ROLES].tracking, name).toBeUndefined();
      expect(css, name).toMatch(new RegExp(`\\.${name} \\{[^}]*\\n {2}letter-spacing: ${String(em).replace('.', '\\.')}em;`));
    }
    // The layout drawings behind the pictures carry the same shares, on every layout.
    for (const layout of ['desktop', 'ipad', 'iphone']) {
      const drawing = readFileSync(join(ROOT, `references/drafts/layouts/html/${layout}-01.html`), 'utf8');
      expect(drawing, layout).toMatch(/\.t-title \{[^}]*letter-spacing: -0\.012em/);
      expect(drawing, layout).toMatch(/\.hero \.cond \{[^}]*letter-spacing: -0\.018em/);
      expect(drawing, layout).toMatch(/\.t-val \{[^}]*letter-spacing: -0\.006em/);
      expect(drawing, layout).toMatch(/\.t-sent \{[^}]*letter-spacing: -0\.004em/);
      expect(drawing, layout).toMatch(/\.t-body {2}\{[^}]*letter-spacing: -0\.003em/);
      expect(drawing, layout).toMatch(/\.t-unit \{[^}]*letter-spacing: 0;/);
    }
    // SCREENS 8's own two stand, and a unit inside a value keeps its letters as written.
    expect(css).toMatch(/\.heroNumeral \{[^}]*letter-spacing: -0\.05em;/);
    expect(css).toMatch(/\.label \{[^}]*letter-spacing: 0\.06em;/);
    // D213, item 1: iPhone 01, 05, 06, 13 and 14 set their labels 0.05 of the size apart ("SEVERE THUNDERSTORM WARNING" 208.3 px of ink, 211.3 at 0.06).
    expect(LABEL_TRACKING_IPHONE_EM).toBe(0.05);
    expect(css).toMatch(/\.iphone \.label \{\n {2}letter-spacing: 0\.05em;\n\}/);
    for (const layout of ['desktop', 'ipad']) expect(css).not.toMatch(new RegExp(`\\.${layout} \\.label \\{`));
    expect(readFileSync(join(ROOT, 'references/drafts/layouts/html/iphone-13.html'), 'utf8')).toMatch(/\.t-lab \{ line-height: 14px; letter-spacing: 0\.05em; \}/);
    expect(css).toMatch(/\.unit \{[^}]*letter-spacing: 0em;/);
    for (const name of ['line', 'rowWord', 'secondLine', 'chanceOfRain']) expect(css, name).not.toMatch(new RegExp(`\\.${name} \\{[^}]*letter-spacing`));
  });

  it('Desktop 04 to 08: the unit beside the large value is weight 420, heavier than the number, as the pictures have it', () => {
    // SCREENS 8 gives the reading 300 and its unit a size and a share of white. MEASURED on the five pictures:
    // "mph", "%", "in" and "PM" at 420; at 300 ours carried 22 to 27% less ink.
    expect(READING_UNIT_WEIGHT).toBe(420);
    expect(css).toMatch(/\.readingUnit \{[^}]*font-weight: 420;/);
    expect(css).toMatch(/\.reading \{[^}]*font-weight: 300;/);
    expect(TYPE_ROLES.reading.weight).toBe(300);
  });

  it('holds the parts of the table that are not a plain size', () => {
    expect(tableRows[1]![1]).toBe('60, unit 28');
    expect(tableRows[1]![3]).toBe('46, unit 22');
    expect(TYPE_ROLES.reading.unitSize).toEqual({ desktop: 28, ipad: 28, iphone: 22 });
    expect(TYPE_ROLES.reading.unitWhite).toBe(0.74);
    expect(tableRows[2]![1]).toBe('28 on a 32 line');
    expect(tableRows[2]![3]).toBe('22 on a 25 line');
    expect(TYPE_ROLES.headline.lineHeight).toEqual({ desktop: 32, ipad: 32, iphone: 25 });
    expect(TYPE_ROLES.heroNumeral.tracking).toBe(-0.05);
    expect(TYPE_ROLES.label.tracking).toBe(0.06);
    expect(TYPE_ROLES.label.capitals).toBe(true);
    expect(TYPE_ROLES.rowWord.litWhite).toBe(1);
    expect(TYPE_ROLES.label.litWhite).toBe(1);
    // R44: every role except the hero numeral and the reading is multiplied by f.
    expect(TYPE_ROLE_NAMES.filter((name) => TYPE_ROLES[name].fixedAtTextSize)).toEqual(['heroNumeral', 'reading']);
    expect(section8).toContain('held between 1.0 and 1.3');
    expect(TEXT_SIZE_FACTOR).toEqual({ min: 1, max: 1.3 });
    expect(section8).toContain('On iPhone it does not go under 88 px.');
    expect(HERO_FLOOR_IPHONE_PX).toBe(88);
  });

  it('keeps the smallest type at the floor scales of section 2', () => {
    const floors = section2.match(/s at least (\d\.\d+) on Desktop, (\d\.\d+) on iPad\) follow from the tests above and keep the smallest type at (\d+\.\d) px or more/);
    expect(floors).not.toBeNull();
    const [desktopFloor, ipadFloor, smallest] = [Number(floors![1]), Number(floors![2]), Number(floors![3])];
    const least = (layout: 'desktop' | 'ipad' | 'iphone'): number =>
      Math.min(...TYPE_ROLE_NAMES.flatMap((name) => [TYPE_ROLES[name].size[layout], TYPE_ROLES[name].unitSize?.[layout] ?? Infinity]));
    const oneDecimal = (value: number): number => Math.round(value * 10) / 10;
    expect(least('desktop')).toBe(12);
    expect(least('ipad')).toBe(12);
    expect(least('iphone')).toBe(11);
    expect(oneDecimal(least('desktop') * desktopFloor)).toBeGreaterThanOrEqual(smallest);
    expect(oneDecimal(least('ipad') * ipadFloor)).toBeGreaterThanOrEqual(smallest);
    // The floors as they follow from the layout tests of R03.
    const tests = [...section2.matchAll(/W at least (\d+) px and H at least (\d+) px \| (Desktop|iPad) \| min\(W \/ (\d+), H \/ (\d+)\)/g)];
    expect(tests.length).toBe(2);
    for (const test of tests) {
      const floor = Math.min(Number(test[1]) / Number(test[4]), Number(test[2]) / Number(test[5]));
      const layout = test[3] === 'Desktop' ? 'desktop' : 'ipad';
      expect(oneDecimal(least(layout) * floor)).toBeGreaterThanOrEqual(smallest);
    }
    // On iPhone s is held at 1.00 or more and type never goes under the size given.
    expect(section2).toContain('held between 1.00 and 1.60');
    expect(css).toMatch(/\.iphone \{\n {2}--type-s: max\(1, var\(--s, 1\)\);/);
  });
});

describe('the CSS the three layouts read', () => {
  it('is the table of roles, written out: no size, weight or share of white of its own', () => {
    expect(css).toBe(typeCss());
  });

  it('gives every role a class and every layout its sizes, multiplied by s', () => {
    for (const layout of TYPE_LAYOUTS) {
      const block = css.match(new RegExp(`\\.${layout} \\{\\n([^}]+)\\}`))![1]!;
      for (const name of TYPE_ROLE_NAMES) {
        const kebab = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
        expect(block).toContain(`--type-${kebab}: ${TYPE_ROLES[name].size[layout]};`);
      }
    }
    expect(css).toMatch(/\.desktop \{\n {2}--type-s: var\(--s, 1\);/);
    expect(css).toMatch(/\.ipad \{\n {2}--type-s: var\(--s, 1\);/);
    for (const name of TYPE_ROLE_NAMES) {
      const block = css.match(new RegExp(`\\n\\.${name} \\{\\n([^}]+)\\}`))![1]!;
      expect(block).toMatch(/font-size: calc\(var\(--type-[a-z-]+\) \* 1px \* var\(--type-s\)/);
      expect(block).toContain(`font-weight: ${TYPE_ROLES[name].weight};`);
      expect(block.includes('var(--type-f)')).toBe(!TYPE_ROLES[name].fixedAtTextSize);
    }
  });

  it('has tabular figures, no italics, the one soft shadow, and the unit gaps', () => {
    expect(css).toContain('font-variant-numeric: tabular-nums;');
    expect(css).toContain('font-synthesis: none;');
    expect(css).not.toMatch(/italic|oblique/);
    expect(css.match(/font-style: [a-z]+/g)!.every((found) => found === 'font-style: normal')).toBe(true);
    expect(section8).toContain('1 px down, 14 px of blur, colour rgb(4, 6, 22) at 60%');
    expect(TYPE_SHADOW).toEqual({ downPx: 1, blurPx: 14, rgb: [4, 6, 22], share: 0.6 });
    expect(css).toContain('text-shadow: 0 calc(1px * var(--type-s) * var(--type-shade, 1)) calc(14px * var(--type-s) * var(--type-shade, 1)) rgb(4 6 22 / calc(0.6 * var(--type-shade-gain, 1)));');
    // Restated with the near ground (settings.ts): the one soft shadow, and the three near rules' own lines, each of which begins with the same shadow.
    // Restated again Dec 11, 2026 (the lead's word of 5:09 PM MT, the numeral's dark smudge): 2 lines became 4; the fog words' shadow was 0.4em four times at 90% with 6 px twice at 90%, and is 0.7em three times at 55%.
    // Restated Dec 11, 2026: 4 became 5 with the close shadow of a place's words on Places under fog (settings.ts, NEAR_CELL_SHADOW).
    // Restated Dec 12, 2026: 5 became 6 with the small line under the numeral on a phone on its side (settings.ts, NEAR_SHORT_LINE_KINDS; tests/type-short-hero-line.test.ts).
    // Restated Dec 12, 2026: 6 became 7 with the readings' lighter rim on a phone on its side (settings.ts, NEAR_SHORT_LIGHT_KINDS; tests/type-short-readings.test.ts).
    // Restated Dec 12, 2026: 7 became 8 with the warning's words on Now (settings.ts, NEAR_WARNING_SHADOW; tests/type-warning-line.test.ts).
    // Restated Dec 13, 2026: 8 became 9 with the hours and NOW under Windy (settings.ts, NEAR_RING_SHADOW; tests/type-windy-hours-now.test.ts).
    // Restated Dec 14, 2026: 9 became 10 with the unit inside the week row's near ground (settings.ts, NEAR_ROW_UNIT_WIDE_EM; tests/type-short-unit-wide.test.ts),
    // and 10 became 11 with the low of a day on a phone on its side under a rough sea (settings.ts, NEAR_ROW_DEEP_KINDS; tests/type-week-row-low-deep.test.ts).
    // Dec 14, 2026: it stays 11: the readings on Desktop under Ice wear the half rim's own rule, and the one rule more holds no shadow (settings.ts, NEAR_DESKTOP_LIGHT_KINDS; tests/type-desktop-ice-readings.test.ts).
    expect(css.match(/text-shadow/g)!.length).toBe(11);
    expect(NEAR_SHADOW).toEqual({ blurEm: 0.7, share: 0.55, times: 3 });
    expect(NEAR_ROW_SHADOW).toEqual({ wide: { blurEm: 0.4, share: 0.9, times: 4 }, close: { blurPx: 6, share: 0.9, times: 2 } });
    expect(NEAR_VEIL.share).toBe(0.15);
    expect(NEAR_KINDS).toEqual(['fog']);
    // Restated Dec 11, 2026: was ['now']; Places joined when the sky gave it fog's own air (tests/type-places-fog.test.ts).
    expect(NEAR_ROUTES).toEqual(['now', 'places']);
    // The week row's days under a rough sea wear the same shadows, and keep their shares of white.
    expect(NEAR_ROW_KINDS).toEqual(['hurricane', 'windy', 'blizzard', 'tornado']);
    expect(['day:0', 'day:6'].every((name) => NEAR_ROW_PARTS.test(name)) && !['hero', 'hour:2', 'day', 'day:x'].some((name) => NEAR_ROW_PARTS.test(name))).toBe(true);
    expect(css).not.toMatch(/\.nearRow[^{]*\{\n {2}--type-white/);
    const one = '0 calc(1px * var(--type-s) * var(--type-shade, 1)) calc(14px * var(--type-s) * var(--type-shade, 1)) rgb(4 6 22 / calc(0.6 * var(--type-shade-gain, 1)))';
    const nearRule = css.match(/\.near \.type \{\n {2}text-shadow: ([^;]+);/)![1]!;
    expect(nearRule.startsWith(one)).toBe(true);
    expect(nearRule.match(/0 0 calc\(0\.7em \* var\(--type-shade, 1\)\) rgb\(4 6 22 \/ calc\(0\.55 \* var\(--type-shade-gain, 1\)\)\)/g)!.length).toBe(3);
    expect(nearRule.split('))), ')).toHaveLength(4);
    expect(nearRule).not.toMatch(/px \* var\(--type-s\) \* var\(--type-shade, 1\)\) rgb\(4 6 22 \/ calc\(0\.9/);
    const rowRule = css.match(/\.nearRow \.type \{\n {2}text-shadow: ([^;]+);/)![1]!;
    expect(rowRule.startsWith(one)).toBe(true);
    expect(rowRule.match(/0 0 calc\(0\.4em \* var\(--type-shade, 1\)\) rgb\(4 6 22 \/ calc\(0\.9 \* var\(--type-shade-gain, 1\)\)\)/g)!.length).toBe(4);
    expect(rowRule.match(/0 0 calc\(6px \* var\(--type-s\) \* var\(--type-shade, 1\)\) rgb\(4 6 22 \/ calc\(0\.9 \* var\(--type-shade-gain, 1\)\)\)/g)!.length).toBe(2);
    // The large numeral under the near ground: the one soft shadow alone, on a veil that ends in nothing (no box, no edge).
    expect(css).toContain(`.near .heroNumeral {\n  position: relative;\n  isolation: isolate;\n  text-shadow: ${one};\n}`);
    const veil = css.match(/\.near \.heroNumeral::before \{[^}]*background: radial-gradient\(closest-side, ([^;]+)\);/)![1]!;
    expect(veil.startsWith('rgb(4 6 22 / calc(0.15 * var(--type-shade-gain, 1))) 0%')).toBe(true);
    expect(veil.endsWith('rgb(4 6 22 / calc(0 * var(--type-shade-gain, 1))) 100%')).toBe(true);
    expect(NEAR_VEIL.stops.every(([out, part], k, all) => k === 0 || (out > all[k - 1]![0] && part <= all[k - 1]![1]))).toBe(true);
    // The hero's line under the near ground: a band that ends in nothing at its two ends and above and below (no box, no edge).
    expect(NEAR_LINE_VEIL).toEqual({ share: 0.15, sideEm: 1.5, upEm: 0.6, fade: 0.32 });
    expect(css).toContain('.near .line {\n  position: relative;\n  isolation: isolate;\n}');
    const band = css.match(/\.near \.line::before \{[^}]*\}/)![0]!;
    expect(band).toContain('inset: -0.6em -1.5em;');
    expect(band).toContain('background: linear-gradient(to right, rgb(4 6 22 / calc(0 * var(--type-shade-gain, 1))), rgb(4 6 22 / calc(0.15 * var(--type-shade-gain, 1))) 1.5em, rgb(4 6 22 / calc(0.15 * var(--type-shade-gain, 1))) calc(100% - 1.5em), rgb(4 6 22 / calc(0 * var(--type-shade-gain, 1))));');
    expect(band).toContain('mask-image: linear-gradient(to bottom, transparent, #000 32%, #000 68%, transparent);');
    // The patch behind a word of the hours and the readings where bright curtains move behind them (fault 367): the word's box and 0.6em around it, ending in nothing; no shadow of the type is changed by it.
    expect(NEAR_PATCH).toEqual({ share: 0.2, outEm: 0.6, roundEm: 0.5 });
    expect(NEAR_PATCH_KINDS).toEqual(['northern_lights']);
    expect(['hour:0', 'hour:11', 'reading:wind', 'reading:sun', 'own:now-mark'].every((name) => NEAR_PATCH_PARTS.test(name)) && !['hero', 'place', 'day:2', 'own:ring', 'hour', 'reading:'].some((name) => NEAR_PATCH_PARTS.test(name))).toBe(true);
    expect(css).toContain('.nearPatch .type {\n  background-color: rgb(4 6 22 / calc(0.2 * var(--type-shade-gain, 1)));\n  box-shadow: 0 0 0.6em 0.6em rgb(4 6 22 / calc(0.2 * var(--type-shade-gain, 1)));\n  border-radius: 0.5em;\n}');
    expect(css).toContain('.nearPatch .type .type {\n  background-color: transparent;\n  box-shadow: none;\n}');
    expect(css).not.toMatch(/\.nearPatch[^{]*\{[^}]*(text-shadow|--type-white)/);
    // The light patch behind an hour under an overcast sky: the same patch at a tenth of the shadow's colour, on the hours alone.
    expect(NEAR_PATCH_LIGHT).toEqual({ share: 0.1 });
    expect(NEAR_PATCH_LIGHT_KINDS).toEqual(['cloudy', 'ice']);
    expect(['hour:0', 'hour:11'].every((name) => NEAR_PATCH_LIGHT_PARTS.test(name)) && !['hero', 'place', 'day:2', 'own:ring', 'own:now-mark', 'reading:wind', 'hour'].some((name) => NEAR_PATCH_LIGHT_PARTS.test(name))).toBe(true);
    expect(css).toContain('.nearPatchLight .type {\n  background-color: rgb(4 6 22 / calc(0.1 * var(--type-shade-gain, 1)));\n  box-shadow: 0 0 0.6em 0.6em rgb(4 6 22 / calc(0.1 * var(--type-shade-gain, 1)));\n  border-radius: 0.5em;\n}');
    expect(css).toContain('.nearPatchLight .type .type {\n  background-color: transparent;\n  box-shadow: none;\n}');
    // The Map in a change of kind (fault 452): the time bar's hours dip and the word marked as the same stands; a town's degrees, unit and note dip and its name is not touched.
    expect(css).toContain('.dipBar .type {\n  opacity: var(--dip-value, 1);\n}');
    expect(css).toContain('.dipBar .type[data-dip="same"] {\n  opacity: var(--dip-same, 1);\n}');
    expect(css).toContain('.dipBar [data-track] {\n  opacity: var(--dip-value, 1);\n}');
    expect(css).not.toMatch(/\.dipBar \[data-track-night\]/);
    expect(css).toContain('.dipChip [data-chip-value],\n.dipChip [data-chip-unit],\n.dipChip [data-chip-note] {\n  opacity: var(--dip-value, 1);\n}');
    expect(css).not.toMatch(/\.dipChip[^{]*data-chip-name/);
    expect(css).toMatch(/\.unit \{[^}]*margin-left: calc\(var\(--type-unit-gap\) \* 1px \* var\(--type-s\)\);/);
    // iPhone 01, 04 to 08, 13 and 14: the pictures set a unit 2 px after its number on iPhone, 3 px on Desktop and iPad.
    expect(UNIT_GAP_PX).toEqual({ desktop: 3, ipad: 3, iphone: 2 });
    expect(css).toMatch(/\.iphone \{[^}]*--type-unit-gap: 2;/);
    expect(css).toMatch(/\.desktop \{[^}]*--type-unit-gap: 3;/);
    expect(css).toMatch(/\.ipad \{[^}]*--type-unit-gap: 3;/);
    expect(css).toMatch(/\.unit\.percent \{\n {2}margin-left: calc\(1px \* var\(--type-s\)\);/);
    // D49: the large value on a reading page, one rule for the five pages: proportional figures, its tracking and the gap before its unit a layout.
    expect(READING_TRACKING_EM).toEqual({ desktop: -0.035, ipad: -0.035, iphone: -0.035 });
    expect(READING_UNIT_GAP_PX).toEqual({ desktop: 7.5, ipad: 7.5, iphone: 5.8 });
    expect(css).toMatch(/\.reading \{[^}]*letter-spacing: calc\(var\(--type-reading-tracking\) \* 1em\);\n {2}font-variant-numeric: proportional-nums;/);
    expect(css.match(/proportional-nums/g)!.length).toBe(1);
    expect(css).toMatch(/\.iphone \{[^}]*--type-reading-tracking: -0\.035;\n {2}--type-reading-unit-gap: 5\.8;\n {2}--type-reading-percent-gap: 1\.2;/);
    // The tracking that trails the number's last letter is given back, so the gap is the gap asked.
    expect(css).toMatch(/\.readingUnit \{[^}]*margin-left: calc\(\(var\(--type-reading-unit-gap\) - var\(--type-reading-tracking\) \* var\(--type-reading\)\) \* 1px \* var\(--type-s\)\);/);
    // Desktop, iPad and iPhone 05 and 08: "%" after the large value by the pictures' own gap, 1.5 px on Desktop and iPad, 1.2 px on iPhone.
    expect(READING_PERCENT_GAP_PX).toEqual({ desktop: 1.5, ipad: 1.5, iphone: 1.2 });
    expect(css).toMatch(/\.desktop \{[^}]*--type-reading-unit-gap: 7\.5;\n {2}--type-reading-percent-gap: 1\.5;/);
    expect(css).toMatch(/\.readingUnit\.percent \{\n {2}margin-left: calc\(\(var\(--type-reading-percent-gap\) - var\(--type-reading-tracking\) \* var\(--type-reading\)\) \* 1px \* var\(--type-s\)\);/);
    expect(css).toMatch(/\.label \{[^}]*letter-spacing: 0\.06em;[^}]*text-transform: uppercase;/);
    expect(css).toMatch(/\.heroNumeral \{[^}]*letter-spacing: -0\.05em;/);
    expect(css).toMatch(/\.iphone \.heroNumeral \{\n {2}font-size: max\(88px,/);
  });

  it('uses white, shares of white and the one light blue, and no other colour', () => {
    // Decision D74: a share of white is written as a property and read by the one formula; the light blue keeps its own rule.
    const colours = [...css.matchAll(/\n {2}color: ([^;]+);/g)].map((match) => match[1]!);
    expect(new Set(colours)).toEqual(new Set([WHITE_COLOUR, '#9ad6ff']));
    // Restated with the near ground: its rule reads every share as white over a share set on the word itself, so it alone says "!important".
    const shares = [...css.matchAll(/\n {2}--type-white: ([^;]+);/g)].map((match) => Number(match[1]!.replace(/ !important$/, '')));
    // Restated Dec 13, 2026: 1 became 2. The hours and NOW under Windy outrank the shadow the ring sets on the word itself (settings.ts, NEAR_RING_SHADOW); no share of white says it but the near ground's.
    expect(css.match(/!important/g)!.length).toBe(2);
    expect(css.match(/--type-white: [^;]+ !important/g)!.length).toBe(1);
    expect(css).toContain('.near .type,\n.near .type * {\n  --type-white: 1 !important;\n}');
    // SCREENS 8's four shares, and the two the approved pictures set for a whole role (ruling D213: 0.82 for a row word not lit, 0.88 for the line).
    expect([...new Set(shares)].sort()).toEqual([0.74, 0.76, 0.82, 0.85, 0.88, 1]);
    expect(css).not.toMatch(/rgb\(255 255 255 \/ 0\.\d+\)/);
  });

  it('writes each class its own share from the table, and eases toward a look only when a control sets one (decision D74)', () => {
    expect(WHITE_COLOUR).toBe('rgb(255 255 255 / calc(var(--type-white) + (var(--look-white, var(--type-white)) - var(--type-white)) * var(--look, 0)))');
    expect([TYPE_WHITE_VARIABLE, LOOK_WHITE_VARIABLE, LOOK_VARIABLE]).toEqual(['--type-white', '--look-white', '--look']);
    for (const name of TYPE_ROLE_NAMES) {
      const role = TYPE_ROLES[name];
      const block = css.match(new RegExp(`\\n\\.${name} \\{\\n([^}]+)\\}`))![1]!;
      if (role.colour !== undefined) {
        expect(block).toContain(`color: ${role.colour};`);
        expect(block).not.toContain('--type-white');
        continue;
      }
      // The table's share, or the pictures' where a named setting gives one for the whole role (ruling D213).
      expect(block).toContain(`--type-white: ${(PICTURE_WHITE as { [role: string]: number | undefined })[name] ?? role.white};\n  color: ${WHITE_COLOUR};`);
      if (role.litWhite !== undefined) {
        const lit = css.match(new RegExp(`\\n\\.${name}\\.lit \\{\\n([^}]+)\\}`))![1]!;
        expect(lit).toContain(`--type-white: ${role.litWhite};`);
        expect(lit).not.toContain('color:');
      }
      if (role.unitSize) {
        const unit = css.match(new RegExp(`\\n\\.${name}Unit \\{\\n([^}]+)\\}`))![1]!;
        expect(unit).toContain(`--type-white: ${role.unitWhite ?? role.white};\n  color: ${WHITE_COLOUR};`);
      }
    }
    // The arithmetic of the formula: no look, the class's own share; a whole look, the look's share; half way, half way.
    const at = (own: number, look: number | undefined, far: number): number => own + ((look ?? own) - own) * far;
    expect(at(0.74, undefined, 0)).toBe(0.74);
    expect(at(0.74, 1, 0)).toBe(0.74);
    expect(at(0.74, 1, 1)).toBe(1);
    expect(at(1, 0.8, 0.5)).toBeCloseTo(0.9, 10);
  });
});

describe('legibility over any sky, the arithmetic', () => {
  it('finds the ground limits section 8 gives for each share of white and for the light blue', () => {
    const limits = section8.match(/at most (0\.\d+) under white type, (0\.\d+) under 85% white, (0\.\d+) under 76% white, (0\.\d+) under 74% white and (0\.\d+) under #9ad6ff/);
    expect(limits).not.toBeNull();
    const given = limits!.slice(1).map(Number);
    const found = [
      groundLimit((ground) => contrastOfWhiteShare(1, ground)),
      groundLimit((ground) => contrastOfWhiteShare(0.85, ground)),
      groundLimit((ground) => contrastOfWhiteShare(0.76, ground)),
      groundLimit((ground) => contrastOfWhiteShare(0.74, ground)),
      groundLimit((ground) => contrastOfColour('#9ad6ff', ground)),
    ];
    found.forEach((limit, index) => expect(Math.abs(limit - given[index]!)).toBeLessThan(0.0015));
    expect(CONTRAST_FLOOR).toBe(4.5);
    // Every share of white a role uses has a limit in that list.
    const shares = new Set(TYPE_ROLE_NAMES.flatMap((name) => [TYPE_ROLES[name].white, TYPE_ROLES[name].litWhite ?? 1, TYPE_ROLES[name].unitWhite ?? 1]));
    expect([...shares].sort()).toEqual([0.74, 0.76, 0.85, 1]);
  });
});

describe('the font', () => {
  it('is the file the licence record names, by sha256, with the licence text beside it', () => {
    expect(record.file).toBe(`public${FONT_PUBLIC_PATH}`);
    expect(sha256(record.file)).toBe(record.sha256);
    expect(readFileSync(join(ROOT, record.file)).length).toBe(record.bytes);
    expect(record.licenceText).toBe('public/fonts/LICENSE.txt');
    expect(sha256(record.licenceText)).toBe(record.licenceTextSha256);
    expect(readFileSync(join(ROOT, record.licenceText), 'utf8')).toContain('SIL Open Font License');
    expect(sha256('references/drafts/layouts/fonts/LICENSE.txt')).toBe(record.licenceTextSha256);
    expect(sha256(record.source)).toBe(record.sourceSha256);
  });

  it('has a record that holds the file, the address, the licence, the credit, the date and how it was made', () => {
    expect(record.sourceAddress).toMatch(/^https:\/\//);
    expect(record.licence).toBe('SIL Open Font License, Version 1.1');
    expect(record.credit.length).toBeGreaterThan(0);
    expect(record.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(record.madeWith.command).toContain(`--unicodes="${record.unicodes.join(',')}"`);
    expect(record.madeWith.command).toContain(record.source);
  });

  it('keeps every glyph the copy table, the numbers and the signs need, and no em dash', () => {
    const points = codePointsOf(record.file);
    const needed = `${strings(copy).join('')}${copy.backTo('')}0123456789°·‹%+-,.:`;
    const missing = [...new Set(needed)].filter((character) => !points.has(character.codePointAt(0)!));
    expect(missing).toEqual([]);
    expect(points.has(0x2014)).toBe(false);
    // The file maps exactly the ranges its record gives.
    const ranges = record.unicodes.map((range) => range.slice(2).split('-').map((hex) => Number.parseInt(hex, 16)));
    for (const point of points) expect(ranges.some(([start, end = start]) => point >= start! && point <= end!)).toBe(true);
  });

  it('is asked for by one @font-face rule that covers every weight a role uses', () => {
    expect(css.match(/@font-face/g)!.length).toBe(1);
    expect(css).toContain(`src: url('${FONT_PUBLIC_PATH}') format('woff2');`);
    expect(css).toContain(`font-weight: ${FONT_WEIGHT_RANGE[0]} ${FONT_WEIGHT_RANGE[1]};`);
    expect(css).toContain('font-display: block;');
    expect(TYPE_WEIGHTS).toEqual([200, 300, 450, 500, 550, 560, 600]);
    for (const weight of TYPE_WEIGHTS) {
      expect(weight).toBeGreaterThanOrEqual(FONT_WEIGHT_RANGE[0]);
      expect(weight).toBeLessThanOrEqual(FONT_WEIGHT_RANGE[1]);
    }
  });
});
