// Writes `type.module.css` from the table of roles, so the CSS never holds a
// size, a weight or a share of white that the table does not. The app does
// not import this file; `tests/type.test.ts` holds the CSS on disk to it.
// To write the CSS again after a change to the table:
//   WRITE_TYPE_CSS=1 npm run test -- type

import { TYPE_LAYOUTS, TYPE_ROLE_NAMES, TYPE_ROLES, type TypeLayout, type TypeRoleName } from './roles';
import {
  FONT_FALLBACK,
  FONT_FAMILY,
  FONT_PUBLIC_PATH,
  FONT_WEIGHT_RANGE,
  HERO_FIT_VARIABLE,
  HERO_FLOOR_IPHONE_PX,
  LABEL_TRACKING_IPHONE_EM,
  LINE_HEIGHT_DEFAULT,
  LINE_HEIGHT_NUMERAL,
  LOOK_VARIABLE,
  LOOK_WHITE_VARIABLE,
  PICTURE_TRACKING_EM,
  PICTURE_WHITE,
  READING_TRACKING_EM,
  READING_UNIT_WEIGHT,
  READING_PERCENT_GAP_PX,
  READING_UNIT_GAP_PX,
  SCALE_VARIABLE,
  TEXT_SIZE_FACTOR,
  TEXT_SIZE_VARIABLE,
  TYPE_SHADOW,
  TYPE_WHITE_VARIABLE,
  UNIT_GAP_PERCENT_PX,
  UNIT_GAP_PX,
} from './settings';

const kebab = (name: string): string => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
/** The share of white of a class, as its property (decision D74). */
const share = (white: number): string => `  ${TYPE_WHITE_VARIABLE}: ${white};`;
/**
 * The colour every share of white is read by: the class's own share, moved
 * toward the look's share by how far the look has gone. With no look set it
 * is the class's own share and nothing else.
 */
export const WHITE_COLOUR = `rgb(255 255 255 / calc(var(${TYPE_WHITE_VARIABLE}) + (var(${LOOK_WHITE_VARIABLE}, var(${TYPE_WHITE_VARIABLE})) - var(${TYPE_WHITE_VARIABLE})) * var(${LOOK_VARIABLE}, 0)))`;
const sizeVariable = (name: TypeRoleName): string => `--type-${kebab(name)}`;

function layoutBlock(layout: TypeLayout): string {
  const lines: string[] = [];
  // Desktop and iPad are multiplied by s. On iPhone type never goes under the size given.
  lines.push(`  --type-s: ${layout === 'iphone' ? `max(1, var(${SCALE_VARIABLE}, 1))` : `var(${SCALE_VARIABLE}, 1)`};`);
  for (const name of TYPE_ROLE_NAMES) {
    const role = TYPE_ROLES[name];
    lines.push(`  ${sizeVariable(name)}: ${role.size[layout]};`);
    if (role.unitSize) lines.push(`  ${sizeVariable(name)}-unit: ${role.unitSize[layout]};`);
    if (role.lineHeight) lines.push(`  ${sizeVariable(name)}-line: ${role.lineHeight[layout]};`);
  }
  lines.push(`  --type-reading-tracking: ${READING_TRACKING_EM[layout]};`);
  lines.push(`  --type-reading-unit-gap: ${READING_UNIT_GAP_PX[layout]};`);
  lines.push(`  --type-reading-percent-gap: ${READING_PERCENT_GAP_PX[layout]};`);
  lines.push(`  --type-unit-gap: ${UNIT_GAP_PX[layout]};`);
  lines.push(`  --type-label-tracking: ${layout === 'iphone' ? LABEL_TRACKING_IPHONE_EM : TYPE_ROLES.label.tracking ?? 0};`);
  lines.push(`  --type-unit-percent-gap: ${UNIT_GAP_PERCENT_PX};`);
  return `.${layout} {\n${lines.join('\n')}\n}`;
}

function roleBlock(name: TypeRoleName): string {
  const role = TYPE_ROLES[name];
  const scale = role.fixedAtTextSize ? 'var(--type-s)' : 'var(--type-s) * var(--type-f)';
  const fit = name === 'heroNumeral' ? ` * var(${HERO_FIT_VARIABLE}, 1)` : '';
  const lines: string[] = [];
  lines.push(`  font-size: calc(var(${sizeVariable(name)}) * 1px * ${scale}${fit});`);
  if (role.lineHeight) lines.push(`  line-height: calc(var(${sizeVariable(name)}-line) * 1px * ${scale});`);
  else lines.push(`  line-height: ${role.fixedAtTextSize ? LINE_HEIGHT_NUMERAL : LINE_HEIGHT_DEFAULT};`);
  lines.push(`  font-weight: ${role.weight};`);
  // The one colour that is not a share of white keeps its own rule; a look never eases it.
  if (role.colour !== undefined) lines.push(`  color: ${role.colour};`);
  else lines.push(share((PICTURE_WHITE as Partial<Record<TypeRoleName, number>>)[name] ?? role.white), `  color: ${WHITE_COLOUR};`);
  // SCREENS 8's own spacing first; where it names none, the approved pictures' (PICTURE_TRACKING_EM). A unit
  // inside a value keeps the letters as written, as on the pictures.
  const tracking = role.tracking ?? (PICTURE_TRACKING_EM as Partial<Record<TypeRoleName, number>>)[name] ?? (name === 'unit' ? 0 : undefined);
  if (tracking !== undefined) lines.push(`  letter-spacing: ${tracking}em;`);
  if (name === 'reading') lines.push('  letter-spacing: calc(var(--type-reading-tracking) * 1em);', '  font-variant-numeric: proportional-nums;');
  if (role.capitals) lines.push('  text-transform: uppercase;');
  const blocks = [`.${name} {\n${lines.join('\n')}\n}`];
  if (name === 'heroNumeral') {
    blocks.push(`.iphone .${name} {\n  font-size: max(${HERO_FLOOR_IPHONE_PX}px, calc(var(${sizeVariable(name)}) * 1px * ${scale}${fit}));\n}`);
  }
  if (name === 'label') blocks.push(`.iphone .${name} {\n  letter-spacing: ${LABEL_TRACKING_IPHONE_EM}em;\n}`);
  // Inside a move between two layouts a block wears the label's spacing on its way (src/ui/type/ease.ts, `--type-label-tracking`):
  // 0.05 em on iPhone and 0.06 elsewhere are not one number, so a label stepped about 0.1 px a letter at the move's first instant.
  if (name === 'label') blocks.push(`[data-sized] .${name} {\n  letter-spacing: calc(var(--type-label-tracking) * 1em);\n}`);
  if (role.litWeight !== undefined || role.litWhite !== undefined) {
    const lit: string[] = [];
    if (role.litWeight !== undefined) lit.push(`  font-weight: ${role.litWeight};`);
    if (role.litWhite !== undefined) lit.push(share(role.litWhite));
    blocks.push(`.${name}.lit {\n${lit.join('\n')}\n}`);
  }
  if (role.unitSize) {
    blocks.push(
      [
        `.${name}Unit {`,
        `  font-size: calc(var(${sizeVariable(name)}-unit) * 1px * ${scale});`,
        `  line-height: ${LINE_HEIGHT_NUMERAL};`,
        `  font-weight: ${READING_UNIT_WEIGHT};`,
        share(role.unitWhite ?? role.white),
        `  color: ${WHITE_COLOUR};`,
        `  margin-left: calc((var(--type-reading-unit-gap) - var(--type-reading-tracking) * var(${sizeVariable(name)})) * 1px * var(--type-s));`,
        '}',
      ].join('\n'),
    );
  }
  if (name === 'unit') blocks[0] = blocks[0]!.replace(/\n}$/, `\n  margin-left: calc(var(--type-unit-gap) * 1px * var(--type-s));\n}`);
  return blocks.join('\n\n');
}

export function typeCss(): string {
  const [r, g, b] = TYPE_SHADOW.rgb;
  return [
    '/* Written from roles.ts by typeCss() in css.ts. Do not edit by hand: change the table, then run WRITE_TYPE_CSS=1 npm run test -- type */',
    [
      '@font-face {',
      `  font-family: '${FONT_FAMILY}';`,
      `  src: url('${FONT_PUBLIC_PATH}') format('woff2');`,
      `  font-weight: ${FONT_WEIGHT_RANGE[0]} ${FONT_WEIGHT_RANGE[1]};`,
      '  font-style: normal;',
      '  font-display: block;',
      '}',
    ].join('\n'),
    '/* One of these three on the frame, or on any element that holds type. The frame sets the scale s and may set f (R44). */',
    ...TYPE_LAYOUTS.map(layoutBlock),
    '/* Every piece of type: the family, tabular figures, upright only, the one soft shadow. */',
    [
      '.type {',
      `  --type-f: clamp(${TEXT_SIZE_FACTOR.min}, var(${TEXT_SIZE_VARIABLE}, 1), ${TEXT_SIZE_FACTOR.max});`,
      '  margin: 0;',
      `  font-family: '${FONT_FAMILY}', ${FONT_FALLBACK};`,
      '  font-style: normal;',
      '  font-synthesis: none;',
      '  font-optical-sizing: auto;',
      '  font-variant-numeric: tabular-nums;',
      '  font-kerning: normal;',
      `  text-shadow: 0 calc(${TYPE_SHADOW.downPx}px * var(--type-s)) calc(${TYPE_SHADOW.blurPx}px * var(--type-s)) rgb(${r} ${g} ${b} / ${TYPE_SHADOW.share});`,
      '  -webkit-font-smoothing: antialiased;',
      '  -moz-osx-font-smoothing: grayscale;',
      '  text-rendering: geometricPrecision;',
      '}',
    ].join('\n'),
    '.type :is(em, i, cite, dfn, var, address) {\n  font-style: normal;\n}',
    ...TYPE_ROLE_NAMES.map(roleBlock),
    `/* "%" sits ${UNIT_GAP_PERCENT_PX} px after a small number, and after the large value by the layout's own gap. */`,
    `.unit.percent {\n  margin-left: calc(${UNIT_GAP_PERCENT_PX}px * var(--type-s));\n}`,
    // Inside a move between two layouts the gap is worn on its way (ease.ts): 1 px of each layout is not one px of the frame.
    '[data-sized] .unit.percent {\n  margin-left: calc(var(--type-unit-percent-gap) * 1px * var(--type-s));\n}',
    '.readingUnit.percent {\n  margin-left: calc((var(--type-reading-percent-gap) - var(--type-reading-tracking) * var(--type-reading)) * 1px * var(--type-s));\n}',
    '/* A piece at its own share of white: a word inside a role, or a drawn mark in a control whose paths take currentColor. It sets --type-white on itself and wears the look under the pointer as the roles do. */',
    `.white {\n  color: ${WHITE_COLOUR};\n}`,
    '',
  ].join('\n\n').replace(/\n\n$/, '\n');
}
