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
  NEAR_CELL_SHADOW,
  NEAR_WARNING_SHADOW,
  NEAR_PATCH,
  NEAR_PATCH_LIGHT,
  NEAR_RING_SHADOW,
  RING_NEAR_SHADOW,
  NEAR_ROW_DEEP_CLOSE_TIMES,
  NEAR_DESKTOP_LIGHT_DEEP_CLOSE_TIMES,
  NEAR_DESKTOP_LIGHT_SHADOW,
  NEAR_ROW_SHADOW,
  NEAR_ROW_UNIT_WIDE_EM,
  NEAR_SHORT_LIGHT_SHADOW,
  NEAR_SHADOW,
  NEAR_LINE_VEIL,
  NEAR_VEIL,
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
  // What the lengths of a word's shadow are multiplied by: 1 at rest; a block eased inside a move between two layouts writes its own (ease.ts).
  lines.push('  --type-shade: 1;');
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
  // The shadow's colour at a share, times the gain a fading word's shadow wears (wordFade.ts); and the one soft shadow of every piece of type.
  const shadeAt = (share: number): string => `rgb(${r} ${g} ${b} / calc(${share} * var(--type-shade-gain, 1)))`;
  const ONE_SHADOW = `0 calc(${TYPE_SHADOW.downPx}px * var(--type-s) * var(--type-shade, 1)) calc(${TYPE_SHADOW.blurPx}px * var(--type-s) * var(--type-shade, 1)) ${shadeAt(TYPE_SHADOW.share)}`;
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
      `  text-shadow: 0 calc(${TYPE_SHADOW.downPx}px * var(--type-s) * var(--type-shade, 1)) calc(${TYPE_SHADOW.blurPx}px * var(--type-s) * var(--type-shade, 1)) rgb(${r} ${g} ${b} / calc(${TYPE_SHADOW.share} * var(--type-shade-gain, 1)));`,
      '  -webkit-font-smoothing: antialiased;',
      '  -moz-osx-font-smoothing: grayscale;',
      '  text-rendering: geometricPrecision;',
      '}',
    ].join('\n'),
    '.type :is(em, i, cite, dfn, var, address) {\n  font-style: normal;\n}',
    ...TYPE_ROLE_NAMES.map(roleBlock),
    `/* "%" sits ${UNIT_GAP_PERCENT_PX} px after a small number, and after the large value by the layout's own gap. */`,
    `.unit.percent {\n  margin-left: calc(${UNIT_GAP_PERCENT_PX}px * var(--type-s));\n}`,
    '.readingUnit.percent {\n  margin-left: calc((var(--type-reading-percent-gap) - var(--type-reading-tracking) * var(--type-reading)) * 1px * var(--type-s));\n}',
    '/* A piece at its own share of white: a word inside a role, or a drawn mark in a control whose paths take currentColor. It sets --type-white on itself and wears the look under the pointer as the roles do. */',
    `.white {\n  color: ${WHITE_COLOUR};\n}`,
    '/* The near ground (settings.ts): inside a .near box every word has, over its one soft shadow, a wide weak shadow by its own size, every share of white is read as white, and the large numeral stands on a veil with no edge in place of the wide shadow; inside a .nearRow box (a day of the week row) a word has a wide and a close shadow and the shares stay. */',
    `.near .type {\n  text-shadow: ${[ONE_SHADOW, ...Array.from({ length: NEAR_SHADOW.times }, () => `0 0 calc(${NEAR_SHADOW.blurEm}em * var(--type-shade, 1)) ${shadeAt(NEAR_SHADOW.share)}`)].join(', ')};\n}`,
    [
      '.nearRow .type {',
      `  text-shadow: ${[
        ONE_SHADOW,
        ...Array.from({ length: NEAR_ROW_SHADOW.wide.times }, () => `0 0 calc(${NEAR_ROW_SHADOW.wide.blurEm}em * var(--type-shade, 1)) ${shadeAt(NEAR_ROW_SHADOW.wide.share)}`),
        ...Array.from({ length: NEAR_ROW_SHADOW.close.times }, () => `0 0 calc(${NEAR_ROW_SHADOW.close.blurPx}px * var(--type-s) * var(--type-shade, 1)) ${shadeAt(NEAR_ROW_SHADOW.close.share)}`),
      ].join(', ')};`,
      '}',
    ].join('\n'),
    '/* The readings on Desktop under a pale sky (settings.ts, NEAR_DESKTOP_LIGHT_KINDS): a box that is .nearRow and .nearLight both: a word has about two thirds of the row\'s layers, a second line more close ones; these two rules stand after the row\'s and before its unit\'s, so the unit keeps the row\'s layers whole. */',
    ...['.type', '.secondLine'].map((word) =>
      [
        `.nearLight ${word} {`,
        `  text-shadow: ${[
          ONE_SHADOW,
          ...Array.from({ length: NEAR_DESKTOP_LIGHT_SHADOW.wide.times }, () => `0 0 calc(${NEAR_DESKTOP_LIGHT_SHADOW.wide.blurEm}em * var(--type-shade, 1)) ${shadeAt(NEAR_DESKTOP_LIGHT_SHADOW.wide.share)}`),
          ...Array.from({ length: word === '.type' ? NEAR_DESKTOP_LIGHT_SHADOW.close.times : NEAR_DESKTOP_LIGHT_DEEP_CLOSE_TIMES }, () => `0 0 calc(${NEAR_DESKTOP_LIGHT_SHADOW.close.blurPx}px * var(--type-s) * var(--type-shade, 1)) ${shadeAt(NEAR_DESKTOP_LIGHT_SHADOW.close.share)}`),
        ].join(', ')};`,
        '}',
      ].join('\n'),
    ),
    '/* A unit inside a .nearRow box (settings.ts, NEAR_ROW_UNIT_WIDE_EM): the same layers, the wide ones by its number\'s reach. */',
    [
      '.nearRow .unit {',
      `  text-shadow: ${[
        ONE_SHADOW,
        ...Array.from({ length: NEAR_ROW_SHADOW.wide.times }, () => `0 0 calc(${NEAR_ROW_UNIT_WIDE_EM}em * var(--type-shade, 1)) ${shadeAt(NEAR_ROW_SHADOW.wide.share)}`),
        ...Array.from({ length: NEAR_ROW_SHADOW.close.times }, () => `0 0 calc(${NEAR_ROW_SHADOW.close.blurPx}px * var(--type-s) * var(--type-shade, 1)) ${shadeAt(NEAR_ROW_SHADOW.close.share)}`),
      ].join(', ')};`,
      '}',
    ].join('\n'),
    '/* A day\'s low on a phone on its side under a rough sea (settings.ts, NEAR_ROW_DEEP_KINDS): inside a .nearRowDeep box the low wears the row\'s layers with more close ones. */',
    [
      '.nearRowDeep .secondLine {',
      `  text-shadow: ${[
        ONE_SHADOW,
        ...Array.from({ length: NEAR_ROW_SHADOW.wide.times }, () => `0 0 calc(${NEAR_ROW_SHADOW.wide.blurEm}em * var(--type-shade, 1)) ${shadeAt(NEAR_ROW_SHADOW.wide.share)}`),
        ...Array.from({ length: NEAR_ROW_DEEP_CLOSE_TIMES }, () => `0 0 calc(${NEAR_ROW_SHADOW.close.blurPx}px * var(--type-s) * var(--type-shade, 1)) ${shadeAt(NEAR_ROW_SHADOW.close.share)}`),
      ].join(', ')};`,
      '}',
    ].join('\n'),
    '/* The readings on a phone on its side in a kind whose days row is bare (settings.ts, NEAR_SHORT_LIGHT_KINDS): inside a .nearShort box a word has half the week row\'s wide and close shadow, the shares kept. Inside a .nearSmall box (settings.ts, NEAR_DESKTOP_SMALL_PARTS) the line under the numeral and an hour\'s chance of rain wear the same, alone. */',
    [
      '.nearSmall .line,\n.nearSmall .chanceOfRain,\n.nearShort .type {',
      `  text-shadow: ${[
        ONE_SHADOW,
        ...Array.from({ length: NEAR_SHORT_LIGHT_SHADOW.wide.times }, () => `0 0 calc(${NEAR_SHORT_LIGHT_SHADOW.wide.blurEm}em * var(--type-shade, 1)) ${shadeAt(NEAR_SHORT_LIGHT_SHADOW.wide.share)}`),
        ...Array.from({ length: NEAR_SHORT_LIGHT_SHADOW.close.times }, () => `0 0 calc(${NEAR_SHORT_LIGHT_SHADOW.close.blurPx}px * var(--type-s) * var(--type-shade, 1)) ${shadeAt(NEAR_SHORT_LIGHT_SHADOW.close.share)}`),
      ].join(', ')};`,
      '}',
    ].join('\n'),
    '/* The small line under the numeral on a phone on its side (settings.ts, NEAR_SHORT_LINE_KINDS): inside a .nearLine box the line alone wears the week row\'s wide and close shadow. */',
    [
      '.nearLine .line {',
      `  text-shadow: ${[
        ONE_SHADOW,
        ...Array.from({ length: NEAR_ROW_SHADOW.wide.times }, () => `0 0 calc(${NEAR_ROW_SHADOW.wide.blurEm}em * var(--type-shade, 1)) ${shadeAt(NEAR_ROW_SHADOW.wide.share)}`),
        ...Array.from({ length: NEAR_ROW_SHADOW.close.times }, () => `0 0 calc(${NEAR_ROW_SHADOW.close.blurPx}px * var(--type-s) * var(--type-shade, 1)) ${shadeAt(NEAR_ROW_SHADOW.close.share)}`),
      ].join(', ')};`,
      '}',
    ].join('\n'),
    '/* The warning\'s words on Now (settings.ts, NEAR_WARNING_SHADOW): inside a .nearWarning box a word has one close shadow over the one soft shadow, the shares kept. */',
    `.nearWarning .type {\n  text-shadow: ${[ONE_SHADOW, ...Array.from({ length: NEAR_WARNING_SHADOW.times }, () => `0 0 calc(${NEAR_WARNING_SHADOW.blurPx}px * var(--type-s) * var(--type-shade, 1)) ${shadeAt(NEAR_WARNING_SHADOW.share)}`)].join(', ')};\n}`,
    '/* A place\'s words on Places in those kinds (settings.ts, NEAR_CELL_SHADOW): a close shadow by the layout\'s scale, the shares kept. */',
    `.nearCell .type {\n  text-shadow: ${[ONE_SHADOW, ...Array.from({ length: NEAR_CELL_SHADOW.times }, () => `0 0 calc(${NEAR_CELL_SHADOW.blurPx}px * var(--type-s) * var(--type-shade, 1)) ${shadeAt(NEAR_CELL_SHADOW.share)}`)].join(', ')};\n}`,
    `.near .heroNumeral {\n  position: relative;\n  isolation: isolate;\n  text-shadow: ${ONE_SHADOW};\n}`,
    [
      '.near .heroNumeral::before {',
      "  content: '';",
      '  position: absolute;',
      '  z-index: -1;',
      `  inset: -${NEAR_VEIL.upEm}em -${NEAR_VEIL.sideEm}em;`,
      '  pointer-events: none;',
      `  background: radial-gradient(closest-side, ${NEAR_VEIL.stops.map(([out, part]) => `${shadeAt(Math.round(NEAR_VEIL.share * part * 1000) / 1000)} ${Math.round(out * 100)}%`).join(', ')});`,
      '}',
    ].join('\n'),
    '.near .line {\n  position: relative;\n  isolation: isolate;\n}',
    [
      '.near .line::before {',
      "  content: '';",
      '  position: absolute;',
      '  z-index: -1;',
      `  inset: -${NEAR_LINE_VEIL.upEm}em -${NEAR_LINE_VEIL.sideEm}em;`,
      '  pointer-events: none;',
      `  background: linear-gradient(to right, ${shadeAt(0)}, ${shadeAt(NEAR_LINE_VEIL.share)} ${NEAR_LINE_VEIL.sideEm}em, ${shadeAt(NEAR_LINE_VEIL.share)} calc(100% - ${NEAR_LINE_VEIL.sideEm}em), ${shadeAt(0)});`,
      ...['-webkit-mask-image', 'mask-image'].map((name) => `  ${name}: linear-gradient(to bottom, transparent, #000 ${Math.round(NEAR_LINE_VEIL.fade * 100)}%, #000 ${Math.round((1 - NEAR_LINE_VEIL.fade) * 100)}%, transparent);`),
      '}',
    ].join('\n'),
    '/* The patch behind a word (settings.ts, NEAR_PATCH): inside a .nearPatch box a word stands on a patch of the shadow\'s colour that fills its own box and ends in nothing around it; a piece of type inside another has none of its own. */',
    `.nearPatch .type {\n  background-color: ${shadeAt(NEAR_PATCH.share)};\n  box-shadow: 0 0 ${NEAR_PATCH.outEm}em ${NEAR_PATCH.outEm}em ${shadeAt(NEAR_PATCH.share)};\n  border-radius: ${NEAR_PATCH.roundEm}em;\n}`,
    '.nearPatch .type .type {\n  background-color: transparent;\n  box-shadow: none;\n}',
    '/* The light patch behind an hour (settings.ts, NEAR_PATCH_LIGHT): the same patch at a lighter share. */',
    `.nearPatchLight .type {\n  background-color: ${shadeAt(NEAR_PATCH_LIGHT.share)};\n  box-shadow: 0 0 ${NEAR_PATCH.outEm}em ${NEAR_PATCH.outEm}em ${shadeAt(NEAR_PATCH_LIGHT.share)};\n  border-radius: ${NEAR_PATCH.roundEm}em;\n}`,
    '.nearPatchLight .type .type {\n  background-color: transparent;\n  box-shadow: none;\n}',
    '/* The hours and NOW under Windy (settings.ts, NEAR_RING_SHADOW): inside a .nearRing box a word has the ring\'s shadow and one close layer over it, the shares kept. It outranks the shadow the ring sets on the word itself. */',
    `.nearRing .type {\n  text-shadow: ${[
      ONE_SHADOW,
      ...Array.from({ length: RING_NEAR_SHADOW.times }, () => `0 0 calc(${RING_NEAR_SHADOW.blurPx}px * var(--type-s) * var(--type-shade, 1)) ${shadeAt(RING_NEAR_SHADOW.share)}`),
      ...Array.from({ length: NEAR_RING_SHADOW.times }, () => `0 0 calc(${NEAR_RING_SHADOW.blurEm}em * var(--type-shade, 1)) ${shadeAt(NEAR_RING_SHADOW.share)}`),
    ].join(', ')} !important;\n}`,
    '/* A change of kind (src/ui/screens/shared/move.tsx, partSame): a box some of whose words are the same on both sides. In .dipLabel the type stands at --dip-value of the box and the labels at --dip-same; in .dipDate the type stands at --dip-same and the line under the name at --dip-value. A piece of type inside another takes its share once. */',
    '.dipLabel .type {\n  opacity: var(--dip-value, 1);\n}',
    '.dipDate .type {\n  opacity: var(--dip-same, 1);\n}',
    '.dipLabel .label {\n  opacity: var(--dip-same, 1);\n}',
    '.dipDate .body {\n  opacity: var(--dip-value, 1);\n}',
    '/* A mark in such a box that is not type says which it is: data-dip="value" goes with the values, data-dip="same" with the labels. */',
    '.dipLabel [data-dip="value"] {\n  opacity: var(--dip-value, 1);\n}',
    '.dipLabel [data-dip="same"] {\n  opacity: var(--dip-same, 1);\n}',
    '.dipLabel .type .type,\n.dipDate .type .type {\n  opacity: 1;\n}',
    '/* The Map in a change of kind: in .dipBar (the time bar) every hour dips and the rest stands, the word marked data-dip="same" (NOW) with it; in .dipChip (a town) the degrees, the unit and the note dip and the name stands. */',
    '.dipBar .type {\n  opacity: var(--dip-value, 1);\n}',
    '.dipBar .type[data-dip="same"] {\n  opacity: var(--dip-same, 1);\n}',
    '/* The time bar\'s track in the same change: the day\'s amber goes out over the night\'s blue under it and comes back at its new hours. */',
    '.dipBar [data-track] {\n  opacity: var(--dip-value, 1);\n}',
    '.dipChip [data-chip-value],\n.dipChip [data-chip-unit],\n.dipChip [data-chip-note] {\n  opacity: var(--dip-value, 1);\n}',
    `.near .type,\n.near .type * {\n  ${TYPE_WHITE_VARIABLE}: 1 !important;\n}`,
    '',
  ].join('\n\n').replace(/\n\n$/, '\n');
}
