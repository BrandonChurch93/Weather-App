// The type of the interface: the roles of kit/spec/SCREENS.md, section 8,
// the classes the three layouts read, and the wait for the font.

import styles from './type.module.css';
import type { TypeLayout, TypeRoleName } from './roles';
import { NEAR_DESKTOP_KINDS, NEAR_DESKTOP_LIGHT_KINDS, NEAR_DESKTOP_SMALL_PARTS, NEAR_DESKTOP_LAYOUT, NEAR_KEPT_PARTS, NEAR_KINDS, NEAR_PATCH_HOUR_KINDS, NEAR_PATCH_KINDS, NEAR_PATCH_LIGHT_KINDS, NEAR_PATCH_LIGHT_PARTS, NEAR_PATCH_PARTS, NEAR_RING_KINDS, NEAR_RING_PARTS, NEAR_RING_PATCH_KINDS, NEAR_RING_PATCH_LAYOUT, NEAR_ROUTES, NEAR_ROW_DEEP_KINDS, NEAR_ROW_KINDS, NEAR_ROW_LIGHT_KINDS, NEAR_ROW_PARTS, NEAR_SHORT_FACT_PARTS, NEAR_SHORT_FACT_ROUTES, NEAR_SHORT_KINDS, NEAR_SHORT_LAYOUT, NEAR_SHORT_LIGHT_KINDS, NEAR_SHORT_LINE_KINDS, NEAR_SHORT_LINE_PARTS, NEAR_SHORT_PARTS, NEAR_SHORT_ROW_KINDS, NEAR_SHORT_ROW_LIGHT_KINDS, NEAR_SHORT_WARNING_KINDS, NEAR_SKY_PARTS, NEAR_WARNING_PARTS } from './settings';

export * from './roles';
export * from './settings';
export { TAB_WORD, TAB_WORD_MEASURES } from './tabWord';
export * from './legibility';
export { typeFontReady, TYPE_WEIGHTS, fontRequest } from './font';

/**
 * The class that gives a layout its sizes. Put it on the frame, or on any
 * element that holds type. The frame sets `--s` (the scale s of section 2)
 * on the same element or above it; unset, s is 1.
 */
export function layoutClass(layout: TypeLayout): string {
  return styles[layout]!;
}

/**
 * The class of a box whose words wear the near ground (settings.ts, `NEAR_SHADOW`), on a screen of `NEAR_ROUTES`: every
 * box where the kind in view is one of `NEAR_KINDS`; a day of the week row (`part`, one of `NEAR_ROW_PARTS`) where the
 * kind is one of `NEAR_ROW_KINDS` (its low with more close layers on Now on the Short layout where the kind is one of `NEAR_ROW_DEEP_KINDS`), or on Now with half the rim one of `NEAR_ROW_LIGHT_KINDS`, or on the Short layout one of `NEAR_SHORT_ROW_KINDS` (half the rim where it is also one of `NEAR_SHORT_ROW_LIGHT_KINDS`), with the shares of white kept; an hour or a reading (`NEAR_PATCH_PARTS`) where the
 * kind is one of `NEAR_PATCH_KINDS`, each word on its patch; a reading on Now in the Short layout (`layout`,
 * `NEAR_SHORT_PARTS`) where the kind is one of `NEAR_SHORT_KINDS`, as a day of the week row, or with half that rim where the kind is also one of `NEAR_SHORT_LIGHT_KINDS`; the hero there
 * (`NEAR_SHORT_LINE_PARTS`) where the kind is one of `NEAR_SHORT_LINE_KINDS`, its small line alone wearing the same; an hour (`NEAR_PATCH_LIGHT_PARTS`) where the kind is one of
 * `NEAR_PATCH_LIGHT_KINDS`, each word on the light patch, or on the patch itself where the kind is one of `NEAR_PATCH_HOUR_KINDS`; an hour or NOW on Now (`NEAR_RING_PARTS`) where the kind is one of `NEAR_RING_KINDS`, the ring's shadow with one close layer over it. On a screen named in `NEAR_SKY_PARTS` (Places) the first is
 * for those parts and the frame's own words alone, and a part of `NEAR_KEPT_PARTS` wears the close shadow (`NEAR_CELL_SHADOW`). None on every
 * other screen, part and kind.
 */
export function nearClass(route: string, kind: string | null | undefined, part?: string, layout?: string): string | undefined {
  // A phone on its side: the facts of a reading page and of Storm wear the one close shadow, under every kind (settings.ts, NEAR_SHORT_FACT_ROUTES).
  // Storm's lower facts stand on the lit ground on the lowest frames (568 x 320, 640 x 360): they wear a place's three close shadows (fault 598).
  if (layout === NEAR_SHORT_LAYOUT && part !== undefined && NEAR_SHORT_FACT_PARTS.test(part) && NEAR_SHORT_FACT_ROUTES.includes(route)) return route === 'storm' ? styles.nearCell : styles.nearWarning;
  if (kind == null || !NEAR_ROUTES.includes(route)) return undefined;
  if (NEAR_KINDS.includes(kind)) {
    // A screen with its sky's parts named (Places): those and the frame's own words wear it; a part on the water wears the close shadow, its whites kept.
    const sky = NEAR_SKY_PARTS[route];
    if (sky === undefined || part === undefined || sky.test(part)) return styles.near;
    return NEAR_KEPT_PARTS[route]?.test(part) ? styles.nearCell : undefined;
  }
  if (part === undefined) return undefined;
  // A phone on its side under a rough sea: the day's low wears more close layers over the row's own (settings.ts, NEAR_ROW_DEEP_KINDS).
  if (layout === NEAR_SHORT_LAYOUT && route === 'now' && NEAR_ROW_PARTS.test(part) && NEAR_ROW_DEEP_KINDS.includes(kind)) return `${styles.nearRow} ${styles.nearRowDeep}`;
  if (NEAR_ROW_PARTS.test(part) && NEAR_ROW_KINDS.includes(kind)) return styles.nearRow;
  // A phone on its side: the week row stands on the ground's lit band, and under a low warm sun it wears the same (settings.ts, NEAR_SHORT_ROW_KINDS).
  if (layout === NEAR_SHORT_LAYOUT && route === 'now' && NEAR_ROW_PARTS.test(part) && NEAR_SHORT_ROW_KINDS.includes(kind)) return NEAR_SHORT_ROW_LIGHT_KINDS.includes(kind) ? styles.nearShort : styles.nearRow;
  // A day under a kind whose sea stands pale under the row wears half that rim on every layout (settings.ts, NEAR_ROW_LIGHT_KINDS; the lead's D1387 and D1491).
  if (route === 'now' && NEAR_ROW_PARTS.test(part) && NEAR_ROW_LIGHT_KINDS.includes(kind)) return styles.nearShort;
  // A phone on its side: the readings stand at the horizon's height and wear the week row's near ground (settings.ts, NEAR_SHORT_KINDS).
  if (layout === NEAR_SHORT_LAYOUT && route === 'now' && NEAR_SHORT_PARTS.test(part) && NEAR_SHORT_KINDS.includes(kind)) return NEAR_SHORT_LIGHT_KINDS.includes(kind) ? styles.nearShort : styles.nearRow;
  // And the small line under the numeral there, alone of the hero's words (settings.ts, NEAR_SHORT_LINE_KINDS).
  if (layout === NEAR_SHORT_LAYOUT && route === 'now' && NEAR_SHORT_LINE_PARTS.test(part) && NEAR_SHORT_LINE_KINDS.includes(kind)) return styles.nearLine;
  // The warning's label line on a phone on its side stands in the hero's block: where the small line over it wears the week row's shadow, it wears it too (settings.ts, NEAR_SHORT_LINE_KINDS).
  if (layout === NEAR_SHORT_LAYOUT && route === 'now' && NEAR_WARNING_PARTS.test(part) && NEAR_SHORT_LINE_KINDS.includes(kind)) return styles.nearRow;
  // And under a kind whose pale sky stands behind it there, three close shadows (settings.ts, NEAR_SHORT_WARNING_KINDS).
  if (layout === NEAR_SHORT_LAYOUT && route === 'now' && NEAR_WARNING_PARTS.test(part) && NEAR_SHORT_WARNING_KINDS.includes(kind)) return styles.nearCell;
  // Desktop under a kind whose pale cloud band lies behind the right column and the warning: the readings wear the week row's rim, their second lines its deep close layers, and the warning three close shadows (settings.ts, NEAR_DESKTOP_KINDS). Under a pale sky the readings wear the half rim and their dim words stand in white (NEAR_DESKTOP_LIGHT_KINDS).
  if (layout === NEAR_DESKTOP_LAYOUT && route === 'now' && NEAR_SHORT_PARTS.test(part) && NEAR_DESKTOP_KINDS.includes(kind)) return NEAR_DESKTOP_LIGHT_KINDS.includes(kind) ? `${styles.nearShort} ${styles.nearSmall}` : `${styles.nearRow} ${styles.nearRowDeep}`;
  if (layout === NEAR_DESKTOP_LAYOUT && route === 'now' && NEAR_WARNING_PARTS.test(part) && NEAR_DESKTOP_KINDS.includes(kind)) return styles.nearCell;
  // And there the line under the numeral and an hour's chance of rain wear the half rim, alone of their boxes; an hour keeps its light patch (settings.ts, NEAR_DESKTOP_SMALL_PARTS).
  if (layout === NEAR_DESKTOP_LAYOUT && route === 'now' && NEAR_DESKTOP_SMALL_PARTS.test(part) && NEAR_DESKTOP_LIGHT_KINDS.includes(kind)) return part === 'hero' ? styles.nearSmall : `${styles.nearPatchLight} ${styles.nearSmall}`;
  // The warning's words on Now, under every kind (settings.ts, NEAR_WARNING_SHADOW).
  if (route === 'now' && NEAR_WARNING_PARTS.test(part)) return styles.nearWarning;
  // The hours and NOW under Windy: the ring's shadow and one close layer over it, on every layout (settings.ts, NEAR_RING_KINDS).
  if (route === 'now' && NEAR_RING_PARTS.test(part) && NEAR_RING_KINDS.includes(kind)) return styles.nearRing;
  // An hour on iPad under Ice: its light patch, and the ring's class over it (settings.ts, NEAR_RING_PATCH_KINDS).
  if (layout === NEAR_RING_PATCH_LAYOUT && route === 'now' && NEAR_PATCH_LIGHT_PARTS.test(part) && NEAR_RING_PATCH_KINDS.includes(kind)) return `${styles.nearPatchLight} ${styles.nearRing}`;
  if (NEAR_PATCH_PARTS.test(part) && NEAR_PATCH_KINDS.includes(kind)) return styles.nearPatch;
  // An hour under a blizzard: the same patch, for the hours alone (settings.ts, NEAR_PATCH_HOUR_KINDS; row 499). Not on Desktop, whose hours are a list on glass.
  if (layout !== 'desktop' && NEAR_PATCH_LIGHT_PARTS.test(part) && NEAR_PATCH_HOUR_KINDS.includes(kind)) return styles.nearPatch;
  return NEAR_PATCH_LIGHT_PARTS.test(part) && NEAR_PATCH_LIGHT_KINDS.includes(kind) ? styles.nearPatchLight : undefined;
}

export interface TypeOptions {
  /** The chosen word of a row; NOW and TODAY among the labels. */
  lit?: boolean;
}

/** The classes of one piece of type in a role. */
export function typeClass(role: TypeRoleName, options: TypeOptions = {}): string {
  return [styles.type, styles[role], options.lit ? styles.lit : ''].filter(Boolean).join(' ');
}

/**
 * The classes of a unit after its number: "mph", "in", "%". `reading` is
 * the larger unit beside the large value on a reading page. `percent` sets
 * the sign 1 px after the number instead of 3.
 */
export function unitClass(options: { reading?: boolean; percent?: boolean } = {}): string {
  return [styles.type, options.reading ? styles.readingUnit : styles.unit, options.percent ? styles.percent : ''].filter(Boolean).join(' ');
}

/**
 * A piece at its own share of white, 0 to 1: a word inside a role that is lighter or quieter than the role, or a
 * drawn mark in a control (its paths take `currentColor`). Spread it on the element: `<span {...whiteAt(0.74)}>`.
 * Unlike a colour set by hand it brightens and dims with the control it is in.
 */
export function whiteAt(share: number): { className: string; style: Record<string, number> } {
  return { className: styles.white!, style: { '--type-white': share } };
}

/**
 * The style of a piece whose ink the approved pictures set apart from its role's (settings.ts, ruling D213): its
 * weight and its share of white, the share written as the property the role's colour reads, so a look still eases it.
 */
export function inkStyle(ink: { weight?: number; white?: number }): Record<string, number> {
  const style: Record<string, number> = {};
  if (ink.weight !== undefined) style.fontWeight = ink.weight;
  if (ink.white !== undefined) style['--type-white'] = ink.white;
  return style;
}

/**
 * The classes of a box some of whose words keep the cross in a change of kind while its values dip (src/ui/screens/shared/move.tsx,
 * `partSame`). `label`: every piece of type inside stands at `--dip-value` of the box, the role label at `--dip-same`.
 * `date`: every piece of type inside stands at `--dip-same`, the role body (the line under a name) at `--dip-value`.
 * `bar` (the Map's time bar): every piece of type at `--dip-value`, the one marked `data-dip="same"` at `--dip-same`.
 * `chip` (a town on the Map): its degrees, unit and note at `--dip-value`; its name is not touched.
 */
export function dipClass(words: 'label' | 'date' | 'bar' | 'chip'): string {
  return { label: styles.dipLabel!, date: styles.dipDate!, bar: styles.dipBar!, chip: styles.dipChip! }[words];
}
