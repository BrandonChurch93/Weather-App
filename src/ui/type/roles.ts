// The type roles of the interface: kit/spec/SCREENS.md, section 8, as one
// typed table. Sizes are CSS px in the reference frame of each layout. The
// CSS the layouts read (`type.module.css`) is written from this table by
// `typeCss()` in `css.ts`, and a test holds the two together.

import { TAB_WORD } from './tabWord';

export type TypeLayout = 'desktop' | 'ipad' | 'iphone';
export const TYPE_LAYOUTS: readonly TypeLayout[] = ['desktop', 'ipad', 'iphone'];

export type TypeRoleName =
  | 'heroNumeral'
  | 'reading'
  | 'headline'
  | 'condition'
  | 'title'
  | 'value'
  | 'sentence'
  | 'body'
  | 'line'
  | 'rowWord'
  | 'secondLine'
  | 'unit'
  | 'label'
  | 'chanceOfRain'
  | 'tabWord';

export type Sizes = Readonly<Record<TypeLayout, number>>;

export interface TypeRole {
  /** The name section 8 gives the role. */
  readonly role: string;
  /** Font size, CSS px in the reference frame. */
  readonly size: Sizes;
  /** The size of the unit beside a reading ("mph" at 28 beside 60). */
  readonly unitSize?: Sizes;
  /** Line height, CSS px in the reference frame, where section 8 gives one ("28 on a 32 line"). */
  readonly lineHeight?: Sizes;
  /** Font weight on the variable axis. */
  readonly weight: number;
  /** Weight when lit (the chosen word of a row). */
  readonly litWeight?: number;
  /** Share of white, 0 to 1: white type at this opacity. */
  readonly white: number;
  /** Share of white when lit (the chosen word; NOW and TODAY). */
  readonly litWhite?: number;
  /** Share of white of the unit beside a reading. */
  readonly unitWhite?: number;
  /** The one colour that is not a share of white. */
  readonly colour?: string;
  /** Letter spacing as a share of the size: under zero pulls letters together. */
  readonly tracking?: number;
  /** Drawn in capitals whatever the string holds. */
  readonly capitals?: boolean;
  /** Not multiplied by the device's text size factor f (R44). */
  readonly fixedAtTextSize?: boolean;
  readonly usedFor: string;
}

const sizes = (desktop: number, ipad: number, iphone: number): Sizes => ({ desktop, ipad, iphone });

export const TYPE_ROLES: Readonly<Record<TypeRoleName, TypeRole>> = {
  heroNumeral: {
    role: 'hero numeral',
    size: sizes(188, 164, 112),
    weight: 200,
    white: 1,
    tracking: -0.05,
    fixedAtTextSize: true,
    usedFor: '`now.temp` on Now; letters pulled together by 0.05 of the size',
  },
  reading: {
    role: 'reading',
    size: sizes(60, 60, 46),
    unitSize: sizes(28, 28, 22),
    weight: 300,
    white: 1,
    unitWhite: 0.74,
    fixedAtTextSize: true,
    usedFor: 'the large value on a reading page',
  },
  headline: {
    role: 'headline',
    size: sizes(28, 28, 22),
    lineHeight: sizes(32, 32, 25),
    weight: 560,
    white: 1,
    usedFor: 'Map, Places, Storm',
  },
  condition: { role: 'condition', size: sizes(28, 28, 22), weight: 560, white: 1, usedFor: '`now.condition`' },
  title: { role: 'title', size: sizes(24, 22, 20), weight: 560, white: 1, usedFor: 'place name, page title' },
  value: { role: 'value', size: sizes(17, 17, 15), weight: 600, white: 1, usedFor: 'readings on Now, facts, hours, days' },
  sentence: { role: 'sentence', size: sizes(16, 16, 14), weight: 500, white: 1, usedFor: 'written sentences' },
  body: { role: 'body', size: sizes(15, 15, 14), weight: 450, white: 0.76, usedFor: 'date line, feels line, lines under a headline' },
  line: { role: 'line', size: sizes(15, 15, 13), weight: 500, white: 1, usedFor: 'the line under a reading ("From the west")' },
  rowWord: {
    role: 'row word',
    size: sizes(15, 15, 13),
    weight: 500,
    litWeight: 600,
    white: 0.74,
    litWhite: 1,
    usedFor: 'tab pill, bottom row, layer row',
  },
  secondLine: { role: 'second line', size: sizes(13, 13, 12), weight: 500, white: 0.74, usedFor: 'low temperature, third lines, chip notes' },
  unit: { role: 'unit', size: sizes(13, 13, 11), weight: 500, white: 0.74, usedFor: '"mph", "%", "in", 3 px after the value (1 px for "%")' },
  label: {
    role: 'label',
    size: sizes(12, 12, 11),
    weight: 600,
    white: 0.85,
    litWhite: 1,
    tracking: 0.06,
    capitals: true,
    usedFor: 'small capitals labels, letters spread by 0.06 of the size',
  },
  chanceOfRain: { role: 'chance of rain', size: sizes(13, 13, 12), weight: 600, white: 1, colour: '#9ad6ff', usedFor: 'the percent under a temperature' },
  // Not a row of section 8's table: a departure from its row word, set by the pictures (TAB_WORD in settings.ts).
  tabWord: {
    role: 'tab word',
    size: sizes(15, 15, 13.5),
    weight: TAB_WORD.weight,
    litWeight: TAB_WORD.litWeight,
    white: TAB_WORD.white,
    litWhite: TAB_WORD.litWhite,
    usedFor: 'the words of the tab pill: Now, Map, Places',
  },
};

/** The rows of section 8's table, in its order. `tabWord` is the one role beside them. */
export const TABLE_ROLE_NAMES = (Object.keys(TYPE_ROLES) as TypeRoleName[]).filter((name) => name !== 'tabWord');

export const TYPE_ROLE_NAMES = Object.keys(TYPE_ROLES) as TypeRoleName[];
