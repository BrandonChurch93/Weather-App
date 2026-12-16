// The Map's chips (kit/spec/SCREENS.md, section 4, Chips, R24): a dot on a city and a glass label beside it.
// Where a city stands on the frame is the stage's to say (`src/scenes/map/chips.ts`); which cities get a chip,
// on which side its label stands, which note it keeps and how it looks are worked out here, by pure functions
// of the points, the values and the frame. The label's width is the type's own (`src/ui/type/width.ts`), so
// the same chips are placed in a test as in the page.

import type { ReactNode } from 'react';
import { hashSeed } from '../../../core/random';
import { loopBars, loopPhase } from '../../../motion/clock';
import { HOVER_RIM } from '../../../motion/settings';
import { copy } from '../../copy';
import { TYPE_ROLES, typeClass, whiteAt } from '../../type';
import { TEXT_SIZE_VARIABLE } from '../../type/settings';
import { typeWidth } from '../../type/width';
import type { ScreenPart, Value, ValueName, Values } from '../contract';
import styles from './group3.module.css';
import { BEATS_PER_BAR, type Layer } from './mapPlaces';
import type { Group3Layout } from './places';
import { textSizeNow } from '../shared/textSize';

// ------------------------------------------------------------------- the look

/** A label, CSS px of the reference frame, measured on the approved pictures 09 to 12: its height, the space at its two ends, the gap between its pieces and the gap before a unit. */
export const CHIP_LABEL: Record<Group3Layout, { height: number; pad: number; gap: number; unitGap: number }> = {
  desktop: { height: 24, pad: 9, gap: 6, unitGap: 3 },
  ipad: { height: 24, pad: 9, gap: 6, unitGap: 3 },
  iphone: { height: 22, pad: 8, gap: 5, unitGap: 3 },
};
/** The dot: 6 px, the selected one 10 px with a halo (section 4). `ring` is the dark ring that holds it on bright land, `halo` how far the selected one's halo reaches past the disc. */
export const CHIP_DOT = { plain: 6, selected: 10, ring: 2, selectedRing: 1.5, halo: 4.5 } as const;
/**
 * From the dot's middle to the near end of the label. Section 4's "14 px to its right" is from the dot's far
 * edge on the pictures (11 px from its middle); the selected dot's label stands 6 px clear of its halo, and
 * the storm chip's at the end of its 28 px leader.
 */
export const CHIP_FROM_DOT = { plain: 11, selected: 15.5, storm: 28 } as const;
/** R24: a chip keeps this far from a chip already placed, a text block, the legend, the layer row, the time bar, the tab pill and the margin. */
export const CHIP_CLEAR = 8;
/**
 * Ruling D159: on iPhone the selected chip with its note may stand this near the margin line, for approved
 * iPhone 11 shows "Denver 9 mph Gusts 17" 4.4 px from it and the 8 px would take away a value the picture and
 * section 4 both show. Every other chip, and the selected chip against everything but the margin, keeps `CHIP_CLEAR`.
 */
export const CHIP_CLEAR_SELECTED_NOTE_IPHONE = 4;
/**
 * Ruling D170 (a): a label may slide along its row toward its dot by up to this much to stay inside the
 * margin; the dot does not move. The stage's points are fitted to the pictures within 6 px (D152), and a chip
 * must not hang on a finer fit: at the fitted Denver of iPhone 11 the note "Gusts 17" stands by a slide of
 * about 5 px. At the full slide a label touches its dot's ring or halo and does not cover it.
 */
export const CHIP_SLIDE = 6;
/**
 * Ruling D170 (b): a chip with no note keeps its side while its end is inside the margin line by this much or
 * more, for approved iPad 09 stands "New York 75°" right of its dot with its end 1.5 px inside the line. A
 * note still needs `CHIP_CLEAR` of the margin (D159's 4 px on iPhone for the chosen chip).
 */
export const CHIP_CLEAR_BARE = 0;
/** The most chips a layout shows (kit/spec/DATA.md 7.6). */
export const CHIP_CAP: Record<Group3Layout, number> = { desktop: 12, ipad: 11, iphone: 5 };

export const NAME_WHITE = 0.88;
const NOTE_WHITE = 0.76;
const VALUE_WEIGHT = 600;
export const LABEL_GLASS = 'rgb(7 10 30 / 0.7)';
export const LABEL_EDGE = 'inset 0 0 0 1px rgb(255 255 255 / 0.14), inset 0 1px 0 rgb(255 255 255 / 0.2), 0 6px 14px -6px rgb(1 4 20 / 0.75)';
const SELECTED_GLASS = 'rgb(7 10 30 / 0.78)';
const SELECTED_EDGE = 'inset 0 0 0 1px rgb(255 255 255 / 0.46), 0 6px 14px -6px rgb(1 4 20 / 0.75)';
export const DOT_RING = 'rgb(8 12 34 / 0.55)';
const DOT_GLOW = '0 0 8px rgb(255 255 255 / 0.9)';
const SELECTED_HALO = 'rgb(255 255 255 / 0.25)';
const SELECTED_GLOW = '0 0 14px rgb(255 220 170 / 0.95)';
export const STORM_DOT = '#e3d9ff';
export const STORM_GLOW = '0 0 10px #b79cff';
const LEADER = 'rgb(255 255 255 / 0.72)';

// ------------------------------------------------------------------ the words

/** `plain`: a city. `selected`: the place in view. `storm`: a city under a warning, on the layer that shows its storm. */
export type ChipKind = 'plain' | 'selected' | 'storm';

export interface ChipWords {
  name: string;
  /** The layer's value: "64°", "70%", or the number of "9 mph". Left out, the chip shows the name alone. */
  value?: string;
  /** "mph", after the number. */
  unit?: string;
  /** The notes the chip may carry, the longest first; the longest that fits is shown, and none is the last of them. */
  notes: readonly string[];
  /** Desktop: the note a chip that carries none shows under the pointer. */
  hover?: string;
  /** Its name read aloud. */
  spoken: string;
  /** What a press does: the storm's chip opens Storm on the layers that speak of the storm. */
  opensStorm: boolean;
}

const ZONE_WORD: Record<string, string> = {
  EDT: copy.readAloud.zone.eastern, EST: copy.readAloud.zone.eastern,
  CDT: copy.readAloud.zone.central, CST: copy.readAloud.zone.central,
  MDT: copy.readAloud.zone.mountain, MST: copy.readAloud.zone.mountain,
  PDT: copy.readAloud.zone.pacific, PST: copy.readAloud.zone.pacific,
};

const unique = (words: readonly (string | undefined)[]): string[] => words.filter((word, at): word is string => word !== undefined && word !== '' && words.indexOf(word) === at);

/** A tornado warning, by the event as the service names it. */
export const isTornado = (event: Value | undefined): boolean => typeof event?.raw === 'string' && /tornado/i.test(event.raw);

/**
 * The storm chip's notes on Rain (section 4): "Thunderstorms until 11 PM EDT", then "Thunderstorms", then
 * "Storms". The time is the short form of `storm.untilTime` (row 24).
 */
export function stormNotes(values: Values): string[] {
  const event = values.get('storm.event');
  const tornado = isTornado(event);
  // A hurricane's warning (the made hurricane kind, Dec 11, 2026) is named for what it is, not as thunderstorms.
  const hurricane = typeof event?.raw === 'string' && /hurricane/i.test(event.raw);
  const long = tornado ? copy.conditionWord.tornado : hurricane ? copy.conditionWord.hurricane : copy.thunderstorms.canonical;
  const short = tornado ? copy.conditionWord.tornado : hurricane ? copy.conditionWord.hurricane : copy.thunderstorms.short;
  const until = values.get('storm.untilTime');
  const time = until?.short ?? until?.text;
  return unique([time === undefined ? undefined : `${long} ${copy.until.short(time)}`, long, short]);
}

/** The city the values name for the storm in view (`storm.city`: its headline city, by its id), or null where they name none. */
export function stormCityNamed(values: Values): string | null {
  const id = values.get('storm.city')?.raw;
  return typeof id === 'string' && id !== '' ? id : null;
}

/**
 * The city the storm the values read lies over, among the cities that may get a chip, or null. The slot names
 * no storm for a city yet, so the city is known by the one thing the data gives a city under a warning: its
 * gust is the warning's own highest gust (kit/spec/DATA.md 3.8).
 */
export function stormCity(values: Values): string | null {
  const gust = values.get('storm.gust')?.raw;
  if (typeof gust !== 'number') return null;
  return values.ids('city').find((id) => values.get(`city[${id}].gust`)?.raw === gust) ?? null;
}

/** The words of one city's chip on a layer (section 4, the layer table), or undefined for a city with no name. */
export function chipWords(layer: Layer, id: string, values: Values, kind: ChipKind, warned: boolean, step = 0): ChipWords | undefined {
  const city = (field: 'name' | 'temp' | 'wind' | 'gust' | 'cloud' | 'sky' | 'condition'): Value | undefined => values.get(`city[${id}].${field}` as ValueName);
  const name = city('name')?.text;
  if (name === undefined) return undefined;
  const temp = city('temp');
  const condition = city('condition');
  let value: string | undefined;
  let unit: string | undefined;
  let notes: string[] = [];
  if (layer === 'rain') {
    value = temp?.text;
    notes = unique([condition?.text, condition?.short]);
  } else if (layer === 'temperature') {
    value = temp?.text;
    // The place in view reads its own `now.feels`; another saved place reads its own through `values.of`.
    // `now.feels` is of now: at a step other than 0 the note is not written.
    const feels = step !== 0 ? undefined : kind === 'selected' ? values.get('now.feels') : values.of?.(id)?.get('now.feels');
    notes = unique([feels === undefined ? undefined : copy.feelsLike(feels.text)]);
  } else if (layer === 'wind') {
    const wind = city('wind');
    const gust = city('gust');
    const number = wind?.short !== undefined && wind.text === `${wind.short} ${copy.unit.speed}`;
    value = number ? wind.short : wind?.text;
    unit = number ? copy.unit.speed : undefined;
    notes = unique([gust === undefined ? undefined : copy.gusts.short(gust.short ?? gust.text)]);
  } else {
    value = city('cloud')?.text;
    notes = unique([city('sky')?.text]);
  }
  // The storm's chip speaks of the storm on Rain (its end) and on Wind (its gust); on the other layers it is a city's chip.
  const stormy = warned && (layer === 'rain' || layer === 'wind');
  if (stormy && layer === 'rain') notes = stormNotes(values);
  const shown = kind === 'selected' || stormy;
  let spoken = unique([name, (layer === 'wind' ? city('wind') : layer === 'cloud' ? city('cloud') : temp)?.spoken, notes[0]]).join(', ');
  if (stormy) {
    const until = values.get('storm.untilTime');
    const [hour, zone] = (() => {
      const time = until?.short ?? until?.text ?? '';
      const cut = time.lastIndexOf(' ');
      return cut < 0 ? [time, ''] : [time.slice(0, cut), ZONE_WORD[time.slice(cut + 1)] ?? time.slice(cut + 1)];
    })();
    const event = values.get('storm.event'), hurricane = typeof event?.raw === 'string' && /hurricane/i.test(event.raw);
    spoken = copy.readAloud.stormCell(isTornado(event) ? copy.readAloud.warning.tornado : hurricane ? copy.readAloud.warning.hurricane : copy.readAloud.warning.severeThunderstorm, name, hour!, zone!);
  } else if (layer === 'rain' && temp !== undefined && condition !== undefined) {
    spoken = copy.readAloud.chip(name, temp.text.replace(copy.unit.degree, ''), condition.text);
  }
  return { name, value, unit, notes: shown ? notes : [], hover: shown ? undefined : notes[0], spoken, opensStorm: stormy };
}

// ---------------------------------------------------------------- the placing

/** A city on the frame, as the stage gives it: CSS px of the frame from its top left. */
export interface ChipPoint {
  id: string;
  x: number;
  y: number;
  inFrame: boolean;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PlacedChip {
  id: string;
  kind: ChipKind;
  /** The side of the dot its label stands on. */
  side: 'right' | 'left';
  /** The dot: its middle and its width, CSS px of the frame. */
  dot: { x: number; y: number; size: number };
  /** The label, by the type's own widths. */
  label: Box;
  /** What keeps clear of the rest: the dot with its ring or halo, the leader and the label. */
  body: Box;
  words: ChipWords;
  /** The note it carries, of `words.notes`, or undefined. */
  note: string | undefined;
  /** How far its label has slid toward its dot to stay inside the margin (D170), CSS px of the frame; 0 for most. */
  slide: number;
  /** How much of a held chip shows while the view moves, over 0 and under 1 (`heldShown`); absent, the whole chip. */
  shown?: number;
}

export interface ChipsInput {
  layout: Group3Layout;
  /** What one px of the reference frame is on this frame for a chip: the scale the type is drawn at. */
  scale: number;
  /** The cities in the order of R24, as `ids('city')` gives them. */
  points: readonly ChipPoint[];
  words: (id: string) => ChipWords | undefined;
  kind: (id: string) => ChipKind;
  /** The text blocks, the legend, the layer row, the time bar, the tab pill and the search control: CSS px of the frame. */
  keepOut: readonly Box[];
  /** The frame inside its margins. */
  within: Box;
  cap?: number;
  /**
   * The cities shown at NOW (ruling D516, the lead's order of 4:04 PM, Dec 11): at a step of the time bar they are
   * taken before the rest, in their own order, so the count never drops a town a visitor was looking at. Then the rest, to the cap.
   */
  first?: readonly string[];
  /**
   * The cities the Map's headline or its line names, as the screen reads them off its own words (`citiesNamed`). The
   * words say "21 mph in Omaha": a visitor looks for Omaha on the land. Where the order of R24 leaves such a city out
   * because a chip placed before it stands in its way, the placing is worked again with that city taken first.
   */
  named?: readonly string[];
}

/**
 * The cities of the list whose name stands in one of these words, whole (not "York" in "New York"), in the list's order.
 * The screen's own reading: the values hand the words and each city's name, and no list of the cities the words name.
 */
export function citiesNamed(values: Values, words: readonly (string | undefined)[]): string[] {
  const said = words.filter((text): text is string => text !== undefined && text !== '');
  if (said.length === 0) return [];
  const names = values.ids('city').map((id) => ({ id, name: values.get(`city[${id}].name` as never)?.text ?? '' })).filter((city) => city.name !== '');
  const letter = /[\p{L}\p{N}]/u;
  const whole = (text: string, name: string): boolean => {
    for (let at = text.indexOf(name); at >= 0; at = text.indexOf(name, at + 1)) {
      const before = at === 0 ? '' : text[at - 1]!;
      const after = text[at + name.length] ?? '';
      if (!letter.test(before) && !letter.test(after)) return true;
    }
    return false;
  };
  // A longer name that holds a shorter one takes the words first: "Kansas City" is not also "Kansas".
  const without = (text: string, name: string): string =>
    names.filter((other) => other.name.length > name.length && other.name.includes(name)).reduce((rest, other) => rest.split(other.name).join('\u0000'), text);
  return names.filter((city) => said.some((text) => whole(without(text, city.name), city.name))).map((city) => city.id);
}

/**
 * The width of a label with these words, CSS px at scale 1, at the text size factor `f` of R44. The type grows by
 * the factor on the page; the label's ends and the gaps between its pieces do not. The placing is worked at the
 * factor 1 at every text size, so a larger text size never costs a chip or a note (`chipGrows`).
 */
export function labelWidth(layout: Group3Layout, words: ChipWords, note: string | undefined, f = 1): number {
  const look = CHIP_LABEL[layout];
  const size = TYPE_ROLES.secondLine.size[layout];
  let width = 2 * look.pad + f * typeWidth(words.name, size, 500);
  if (words.value !== undefined) width += look.gap + f * typeWidth(words.value, size, VALUE_WEIGHT);
  if (words.unit !== undefined) width += look.unitGap + f * typeWidth(words.unit, size, 500);
  if (note !== undefined) width += look.gap + f * typeWidth(note, size, 500);
  return width;
}

/** How far two boxes stand apart: the larger of their gaps across and down, 0 when they touch or overlap. */
export function boxGap(a: Box, b: Box): number {
  return Math.max(a.x - (b.x + b.width), b.x - (a.x + a.width), a.y - (b.y + b.height), b.y - (a.y + a.height), 0);
}

function shape(input: ChipsInput, point: ChipPoint, kind: ChipKind, side: 'right' | 'left', words: ChipWords, note: string | undefined, slide = 0): PlacedChip {
  const k = input.scale;
  const size = (kind === 'selected' ? CHIP_DOT.selected : CHIP_DOT.plain) * k;
  const reach = size / 2 + (kind === 'selected' ? CHIP_DOT.halo : CHIP_DOT.ring) * k;
  const height = CHIP_LABEL[input.layout].height * k;
  const width = labelWidth(input.layout, words, note) * k;
  const from = CHIP_FROM_DOT[kind] * k - slide;
  const label = { x: side === 'right' ? point.x + from : point.x - from - width, y: point.y - height / 2, width, height };
  const left = Math.min(point.x - reach, label.x);
  const right = Math.max(point.x + reach, label.x + width);
  return { id: point.id, kind, side, dot: { x: point.x, y: point.y, size }, label, body: { x: left, y: label.y, width: right - left, height }, words, note, slide };
}

const SIDES = ['right', 'left'] as const;

/**
 * R24: the chips of a frame. A city is taken in its order; its label is tried to the right of its dot with the
 * longest of its notes that keeps clear, then to the left; if neither side is clear even with no note, the
 * notes of chips already placed that stand in its way are shortened, for a note is dropped before a chip is;
 * then the plain chips already placed that stand in its way are asked to stand on the other side of their own
 * dots, for a chip changes side before a chip is left out (iPad 12: New York stands because Chicago can turn);
 * if it still collides it is left out, and so is its dot.
 */
export function placeChips(input: ChipsInput): PlacedChip[] {
  const plain = placeInOrder(input);
  const named = input.named ?? [];
  if (named.length === 0) return plain;
  // A city the words name that has a point in the frame and no chip: it is taken first and the placing worked again.
  // What stands is kept only where it costs no chip of the place in view or of a storm, and names more cities than before.
  const stands = new Set(plain.map((chip) => chip.id));
  const seen = new Set(input.points.filter((point) => point.inFrame).map((point) => point.id));
  const missing = named.filter((id) => seen.has(id) && !stands.has(id));
  if (missing.length === 0) return plain;
  const again = placeInOrder({ ...input, first: [...missing, ...(input.first ?? plain.map((chip) => chip.id))] });
  const has = new Set(again.map((chip) => chip.id));
  const count = (set: Set<string>): number => named.filter((id) => set.has(id)).length;
  return plain.every((chip) => chip.kind === 'plain' || has.has(chip.id)) && count(has) > count(stands) ? again : plain;
}

function placeInOrder(input: ChipsInput): PlacedChip[] {
  const clear = CHIP_CLEAR * input.scale;
  const cap = input.cap ?? CHIP_CAP[input.layout];
  const placed: PlacedChip[] = [];
  const points = new Map<string, ChipPoint>();
  const inside = (body: Box, edge: number): boolean =>
    body.x >= input.within.x + edge && body.y >= input.within.y + edge && body.x + body.width <= input.within.x + input.within.width - edge && body.y + body.height <= input.within.y + input.within.height - edge;
  /** How near the margin line a chip may stand: a note keeps clear of it (D159), a chip with no note may stand to it (D170). */
  const edgeOf = (kind: ChipKind, note: string | undefined): number =>
    (note === undefined ? CHIP_CLEAR_BARE : input.layout === 'iphone' && kind === 'selected' ? CHIP_CLEAR_SELECTED_NOTE_IPHONE : CHIP_CLEAR) * input.scale;
  const free = (chip: PlacedChip): boolean => inside(chip.body, edgeOf(chip.kind, chip.note)) && input.keepOut.every((box) => boxGap(chip.body, box) >= clear);
  const apart = (a: Box, b: Box): boolean => boxGap(a, b) >= clear;
  /** A chip on a side with a note, its label slid toward its dot by what its far end is over the margin, up to `CHIP_SLIDE` (D170). */
  const shaped = (point: ChipPoint, kind: ChipKind, side: 'right' | 'left', words: ChipWords, note: string | undefined): PlacedChip => {
    const chip = shape(input, point, kind, side, words, note);
    const edge = edgeOf(kind, note);
    const over = side === 'right' ? chip.body.x + chip.body.width - (input.within.x + input.within.width - edge) : input.within.x + edge - chip.body.x;
    return over > 0 && over <= CHIP_SLIDE * input.scale ? shape(input, point, kind, side, words, note, over) : chip;
  };

  // The towns taken first stand in the order they are handed in (the order NOW placed them), then the rest in the list's order.
  const kept = new Map((input.first ?? []).map((id, at) => [id, at] as const));
  const order = kept.size === 0 ? input.points : [...input.points.filter((point) => kept.has(point.id)).sort((a, b) => kept.get(a.id)! - kept.get(b.id)!), ...input.points.filter((point) => !kept.has(point.id))];
  for (const point of order) {
    if (placed.length >= cap) break;
    if (!point.inFrame || points.has(point.id)) continue;
    const words = input.words(point.id);
    if (!words) continue;
    const kind = input.kind(point.id);
    const forms: (string | undefined)[] = [...words.notes, undefined];
    let found: PlacedChip | null = null;
    for (const side of SIDES) {
      for (const note of forms) {
        const chip = shaped(point, kind, side, words, note);
        if (free(chip) && placed.every((other) => apart(chip.body, other.body))) { found = chip; break; }
      }
      if (found) break;
    }
    if (!found) {
      // The chip with no note, where only the notes of chips already placed stand in its way.
      for (const side of SIDES) {
        const chip = shaped(point, kind, side, words, undefined);
        if (!free(chip)) continue;
        const shorter = new Map<PlacedChip, PlacedChip>();
        const gaveWay = placed.every((other) => {
          if (apart(chip.body, other.body)) return true;
          if (other.note === undefined) return false;
          const rest: (string | undefined)[] = [...other.words.notes.slice(other.words.notes.indexOf(other.note) + 1), undefined];
          const cut = rest.map((note) => shaped(points.get(other.id)!, other.kind, other.side, other.words, note)).find((less) => apart(chip.body, less.body));
          if (cut) shorter.set(other, cut);
          return cut !== undefined;
        });
        if (!gaveWay) continue;
        for (const [other, cut] of shorter) placed[placed.indexOf(other)] = cut;
        found = chip;
        break;
      }
    }
    if (!found) {
      // A chip changes side before a chip is left out: the chip in each of its forms, longest note first, where every
      // chip already placed that stands in its way can stand on the other side of its own dot, with the longest of
      // its notes that keeps clear there. The order of R24 is kept: no chip already placed is left out or loses
      // its place in the order, it only turns.
      turning: for (const side of SIDES) {
        for (const note of forms) {
          const chip = shaped(point, kind, side, words, note);
          if (!free(chip)) continue;
          const turned = new Map<PlacedChip, PlacedChip>();
          const stands = (other: PlacedChip): PlacedChip => turned.get(other) ?? other;
          const gaveWay = placed.every((other) => {
            if (apart(chip.body, other.body)) return true;
            // Only a plain chip turns: the chip of the place in view and a storm's chip keep the side they took.
            if (other.kind !== 'plain') return false;
            const across = other.side === 'right' ? 'left' : 'right';
            const kept: (string | undefined)[] = [...other.words.notes.slice(other.note === undefined ? other.words.notes.length : other.words.notes.indexOf(other.note)), undefined];
            const turn = kept
              .map((less) => shaped(points.get(other.id)!, other.kind, across, other.words, less))
              .find((less) => free(less) && apart(chip.body, less.body) && placed.every((third) => third === other || apart(less.body, stands(third).body)));
            if (turn) turned.set(other, turn);
            return turn !== undefined;
          });
          if (!gaveWay) continue;
          for (const [other, turn] of turned) placed[placed.indexOf(other)] = turn;
          found = chip;
          break turning;
        }
      }
    }
    if (found) {
      placed.push(found);
      points.set(point.id, point);
    }
  }
  return placed;
}

/** How near the margin line a chip may stand: a note keeps clear of it (D159), a chip with no note may stand to it (D170). */
const marginClear = (layout: Group3Layout, kind: ChipKind, note: string | undefined): number =>
  note === undefined ? CHIP_CLEAR_BARE : layout === 'iphone' && kind === 'selected' ? CHIP_CLEAR_SELECTED_NOTE_IPHONE : CHIP_CLEAR;

/**
 * R44 on the Map: the text size each chip's label is set at where it is under the page's own `f`, by the chip's id.
 * FOUND Dec 15, 2026 at 393 x 852 at the text size 1.3: the chips were placed by their widths at the factor 1 and
 * drawn wider, so Denver's note "Light rain" ended 12.2 px past the right margin, and on the recorded day of Dec 5
 * "Wichita Falls 70°" lay on Phoenix's "61°". The placing stays the one of the factor 1: the same chips, sides and
 * notes at every text size. A label grows away from its dot, as far as the room on that side holds it: to the margin
 * line at the clear the placing keeps, to a block of `keepOut`, and to another chip beside it, `CHIP_CLEAR` before
 * each; where the other chip grows toward this one the two share the room evenly. Never under 1, never over f.
 */
export function chipGrows(chips: readonly PlacedChip[], layout: Group3Layout, scale: number, room: { keepOut: readonly Box[]; within: Box }, f: number): Map<string, number> {
  const held = new Map<string, number>();
  if (!(f > 1)) return held;
  const clear = CHIP_CLEAR * scale;
  for (const chip of chips) {
    // What of the label's width is type: the part that grows.
    const type = (labelWidth(layout, chip.words, chip.note, 2) - labelWidth(layout, chip.words, chip.note, 1)) * scale;
    if (!(type > 0)) continue;
    const right = chip.side === 'right';
    const end = right ? chip.label.x + chip.label.width : chip.label.x;
    const beside = (box: Box): boolean => box.y - clear < chip.body.y + chip.body.height && box.y + box.height + clear > chip.body.y;
    /** The gap from the label's far end to a box that lies past it, or under 0 where the box does not. */
    const gapTo = (box: Box): number => (right ? box.x - end : end - (box.x + box.width));
    const edge = marginClear(layout, chip.kind, chip.note) * scale;
    let free = right ? room.within.x + room.within.width - edge - end : end - room.within.x - edge;
    for (const box of room.keepOut) if (beside(box) && gapTo(box) >= 0) free = Math.min(free, gapTo(box) - clear);
    for (const other of chips) {
      if (other === chip || !beside(other.body) || gapTo(other.body) < 0) continue;
      const spare = gapTo(other.body) - clear;
      free = Math.min(free, other.side !== chip.side ? spare / 2 : spare);
    }
    const grow = Math.max(1, Math.min(f, 1 + free / type));
    if (grow < f) held.set(chip.id, Math.floor(grow * 1000) / 1000);
  }
  return held;
}

/** A chip's form: what a placing settles for a city besides where its dot stands. */
export interface ChipForm {
  id: string;
  side: 'right' | 'left';
  note: string | undefined;
  /** The label's slide toward its dot (D170); it is kept while the placing stands and is no change of form. */
  slide?: number;
}

export const formOf = (chip: PlacedChip): ChipForm => ({ id: chip.id, side: chip.side, note: chip.note, slide: chip.slide });
export const sameForm = (a: ChipForm, b: ChipForm): boolean => a.id === b.id && a.side === b.side && a.note === b.note;

/**
 * The chips of a placing that stands, drawn where the points are now: each keeps its side and its note and
 * follows its dot, for a chip is fixed to its point on the slab. A city whose point has left the frame, or
 * that has no words now, is left out; a note its words no longer carry is dropped.
 */
export function heldChips(input: ChipsInput, forms: readonly ChipForm[]): PlacedChip[] {
  const out: PlacedChip[] = [];
  for (const form of forms) {
    const point = input.points.find((one) => one.id === form.id);
    const words = point && point.inFrame ? input.words(form.id) : undefined;
    if (!point || !words) continue;
    const chip = shape(input, point, input.kind(form.id), form.side, words, form.note !== undefined && words.notes.includes(form.note) ? form.note : undefined, form.slide ?? 0);
    const shown = heldShown(input, chip.body);
    if (shown <= 0) continue;
    out.push(shown < 1 ? { ...chip, shown } : chip);
  }
  return out;
}

/** A held chip is gone when its body is this far over the margin line, CSS px at scale 1. */
export const CHIP_HELD_OVER = 24;

/**
 * How much of a held chip shows, 0 to 1. A placing keeps every chip inside the margin and `CHIP_CLEAR` off the
 * boxes it keeps out of (the title, the layer chips, the hours bar); a view that moves carries a held chip
 * past both (fault of Dec 12, 2026, Desktop, two steps of zoom: Atlanta's chip ran 248 px past the frame's
 * right edge and Dallas's lay on the hours bar until the view rested). So a held chip thins as it goes: whole
 * where a placing could have set it, nothing once it is `CHIP_HELD_OVER` over the margin line or touches a box.
 * It thins with the move, so no frame takes a chip away whole.
 */
export function heldShown(input: ChipsInput, body: Box): number {
  const k = input.scale;
  const over = Math.max(input.within.x - body.x, body.x + body.width - (input.within.x + input.within.width), input.within.y - body.y, body.y + body.height - (input.within.y + input.within.height), 0);
  const clear = CHIP_CLEAR * k;
  const gap = input.keepOut.reduce((least, box) => Math.min(least, boxGap(body, box)), clear);
  return Math.max(0, Math.min(1, 1 - over / (CHIP_HELD_OVER * k), gap / clear));
}

// --------------------------------------------------------------- the drawing

/**
 * How far a chip's hover note is open, 0 to 1, from what the runtime tells of the chip (MOTION 9.6: a small
 * thing brightens only, in half a beat, and goes back to rest in 1 beat): the share of the hover's brightening
 * the chip stands at. Null, the chip at rest: 0.
 */
export function chipOver(touch: { rimBrightness: number } | null | undefined): number {
  if (touch === null || touch === undefined) return 0;
  const share = (touch.rimBrightness - 1) / HOVER_RIM;
  // Full within a millionth is full: the sum 1 + 0.15 does not give 0.15 back whole.
  return share >= 1 - 1e-6 ? 1 : Math.max(0, share);
}

/**
 * The dot, the leader and the label of one chip. A chip that carries no note shows its note while it is `over`:
 * under the pointer, by the app's own state (MOTION 9.6). `over` is a share: the note opens with the hover and
 * closes as the chip goes back to rest, the glass growing and shrinking with it, so no frame gains or loses a
 * note whole (M11).
 */
/**
 * START (the keeper's, Dec 11, 2026; no page of the kit gives it): how far the slab has come to its rest, of its whole way, before
 * the chips are seen at all. Chips are fixed to their points on the slab (MOTION 8.2) and the interface knows the points of the
 * slab at rest alone: until the stage hands a point's place inside a move, the chips are not drawn while the land is far from it.
 * Measured on the page, Desktop, Now to Map: at a place of 0.84 the land stands about 70 CSS px under its rest, at 0.96 about 15.
 */
export const CHIPS_LAND_FROM = 0.95;
/** The traveller of Now to Map and back that carries the slab (src/motion/moves.ts). */
export const SLAB_TRAVELLER = 'slab-rises';

/**
 * How much of the chips is there, 0 to 1, by the land's own place in a move that raises or sinks the slab: none until the slab
 * is `CHIPS_LAND_FROM` of its way to its rest, whole when it rests; the same backwards as the slab sinks. 1 in every other move
 * and at rest. `arriving`: the Map is the screen the move goes to.
 */
export function chipsWithLand(slabPlace: number | undefined, arriving: boolean): number {
  if (slabPlace === undefined) return 1;
  const there = arriving ? slabPlace : 1 - slabPlace;
  return Math.min(1, Math.max(0, (there - CHIPS_LAND_FROM) / (1 - CHIPS_LAND_FROM)));
}

/** MOTION 8.2, City chips: "While the time bar plays a number changes on the beat by a quarter-beat cross-fade; digits never roll." */
export const CHIP_CROSS_BEATS = 0.25;

/** The share of a move's time at which the face turns to the address the move goes to (src/app/settings.ts `MOVE_HALF`, src/capture/settings.ts `FACE_TURNS_AT_SHARE`; a test holds the three to one number). */
export const CHIP_TURN_SHARE = 0.5;

/** A change of the Map's layer and nothing else: the same screen, kind, place, time, step and view, another layer. */
export function mapLayerAlone(a: { route: string; layer: string; step: number; kind: string | null; place: string; time: unknown; view: string | null }, b: typeof a): boolean {
  return a.route === 'map' && b.route === 'map' && a.layer !== b.layer && a.step === b.step && a.kind === b.kind && a.place === b.place && a.time === b.time && a.view === b.view;
}

/** A step of the time bar in its first quarter beat: the chips that stood at the step left, and the share of the cross, 0 to 1. */
export interface ChipCross {
  share: number;
  was: readonly PlacedChip[];
  /**
   * A change of kind: the words that left have gone with the part's own dip and the words that come arrive by it
   * (src/ui/screens/shared/move.tsx, `MAP_KIND_DIP`). Only the glass eases from the width left, and a storm's look turns.
   */
  bare?: boolean;
}

/** True where what stands after the name differs: the value, its unit or the note. */
export function tailDiffers(was: PlacedChip, now: PlacedChip): boolean {
  return was.words.value !== now.words.value || was.words.unit !== now.words.unit || was.note !== now.note;
}

/** True where two chips are one chip whose words may cross inside it: the same city on the same side. */
export function sameSeat(a: PlacedChip, b: PlacedChip): boolean {
  return a.id === b.id && a.side === b.side;
}

/** The chip that stood in the same seat, or undefined: its words cross inside the chip that stands now. */
export function crossedFrom(cross: ChipCross | undefined, chip: PlacedChip): PlacedChip | undefined {
  return cross === undefined || cross.share >= 1 ? undefined : cross.was.find((old) => sameSeat(old, chip));
}

/** The chips a step brings and takes whole (a city that comes or goes, a label that changes its side): they fade as chips do after a rest, over the cross's quarter beat. */
export function crossFade(cross: ChipCross, chips: readonly PlacedChip[]): ChipFade {
  return {
    share: cross.share,
    fresh: chips.filter((chip) => !cross.was.some((old) => sameSeat(old, chip))).map((chip) => chip.id),
    leaving: cross.was.filter((old) => !chips.some((chip) => sameSeat(old, chip))),
  };
}

function ChipFace({ chip, layout, scale, over, strength = 1, swell = 0, cross, label = 1, dot = true, grow, f = 1 }: { chip: PlacedChip; layout: Group3Layout; scale: number; over: number; strength?: number; swell?: number; cross?: { was: PlacedChip; share: number; bare?: boolean }; label?: number; dot?: boolean; grow?: number; f?: number }): ReactNode {
  const look = CHIP_LABEL[layout];
  const k = scale;
  const { words, kind } = chip;
  const opening = chip.note === undefined && words.hover !== undefined && over > 0 && over < 1;
  const note = chip.note ?? (over > 0 ? words.hover : undefined);
  // The room the note takes at full, by the type's own width: its gap and its letters.
  // The text size the label's type is set at: the page's, or the chip's own where its room holds less (`chipGrows`).
  const g = grow ?? f;
  const room = opening ? (labelWidth(layout, words, note, g) - labelWidth(layout, words, undefined, g)) * k : 0;
  const height = look.height * k;
  const selected = kind === 'selected';
  const storm = kind === 'storm';
  const dotShadow = selected
    ? `0 0 0 ${CHIP_DOT.selectedRing * k}px ${DOT_RING}, 0 0 0 ${CHIP_DOT.halo * k}px ${SELECTED_HALO}, ${SELECTED_GLOW}`
    : `0 0 0 ${CHIP_DOT.ring * k}px ${DOT_RING}, ${storm ? STORM_GLOW : DOT_GLOW}`;
  // What stands after the name: the value, its unit and the note.
  const tail = (
    <>
      {words.value !== undefined ? <span className={whiteAt(1).className} style={{ ...whiteAt(1).style, fontWeight: VALUE_WEIGHT }} data-chip-value="">{words.value}</span> : null}
      {words.unit !== undefined ? <span className={whiteAt(NOTE_WHITE).className} style={{ ...whiteAt(NOTE_WHITE).style, marginLeft: (look.unitGap - look.gap) * k }} data-chip-unit="">{words.unit}</span> : null}
      {note === undefined ? null : opening ? (
        <span className={whiteAt(NOTE_WHITE).className} style={{ ...whiteAt(NOTE_WHITE).style, flex: 'none', overflow: 'hidden', whiteSpace: 'nowrap', width: Math.max(0, room - look.gap * k) * over, marginLeft: -look.gap * k * (1 - over), opacity: over }} data-chip-note="" data-chip-note-open={Math.floor(over * 1000 + 0.5) / 1000}>{note}</span>
      ) : (
        <span {...whiteAt(NOTE_WHITE)} data-chip-note="">{note}</span>
      )}
    </>
  );
  // A step of the time bar (MOTION 8.2, City chips): what stood after the name leaves and what stands now comes, in one
  // quarter beat, the one over the other; the glass eases from the one width to the other. Digits never roll.
  const crossing = cross !== undefined && cross.share < 1 && tailDiffers(cross.was, chip) ? cross : undefined;
  const was = crossing?.was;
  const gap = look.gap * k;
  // How much wider the label that leaves is than the one that comes, CSS px of the frame; under 0 where the chip grows.
  const wider = crossing && was ? (labelWidth(layout, was.words, was.note, g) - labelWidth(layout, words, chip.note, g)) * k : 0;
  const wide = crossing ? wider * (1 - crossing.share) : 0;
  // Nothing stands past the glass's end (fault of Dec 11, 2026: at Waurika the note that left, "Tornado", stood past the narrowing
  // glass for a few frames): what leaves a narrowing chip, and what comes into a growing one, is cut where the glass's room ends.
  const cut = (px: number): string | undefined => (px > 0 ? `inset(0 ${Math.floor(px * 100 + 0.5) / 100}px 0 0)` : undefined);
  const cutWas = crossing ? cut(wider * crossing.share) : undefined;
  const cutNow = crossing ? cut(-wide) : undefined;
  const bare = words.value === undefined && words.unit === undefined && note === undefined;
  // The storm's chip and a city's chip in one seat (Atlanta from Rain to another layer, and at the first step of the time bar):
  // the storm's chip carries a leader, so its label starts further from the dot. Crossed with no word of it the label jumped
  // by the leader's length in one frame (MEASURED Dec 12, 2026: 326 px to 309 px on the frame of the turn). The leader
  // eases to its new length and fades, and the dot of the look left goes as the new one's comes, over the same quarter beat.
  const turning = cross !== undefined && cross.share < 1 && (cross.was.kind === 'storm') !== storm ? cross : undefined;
  const fromDot = (of: ChipKind): number => CHIP_FROM_DOT[of] * k - chip.slide - chip.dot.size / 2;
  const lead = turning ? fromDot(turning.was.kind) + (fromDot(kind) - fromDot(turning.was.kind)) * turning.share : fromDot(kind);
  const led = storm || turning !== undefined;
  const dotLeft = turning ? `0 0 0 ${CHIP_DOT.ring * k}px ${DOT_RING}, ${storm ? DOT_GLOW : STORM_GLOW}` : undefined;
  return (
    <span
      className={styles.chip}
      style={{ flexDirection: chip.side === 'right' ? 'row' : 'row-reverse', height, opacity: strength < 1 ? strength : undefined }}
      data-chip-fade={strength < 1 ? Math.floor(strength * 1000 + 0.5) / 1000 : undefined}
      data-chip={chip.id}
      data-chip-kind={kind}
      data-chip-side={chip.side}
    >
      <span
        className={styles.chipDot}
        style={{ position: turning ? 'relative' : undefined, width: chip.dot.size, height: chip.dot.size, background: storm ? STORM_DOT : '#fff', boxShadow: dotShadow, transform: swell > 0 ? `scale(${1 + CHIP_SWELL.by * swell})` : undefined, visibility: dot ? undefined : 'hidden' }}
        data-chip-dot=""
        data-chip-swell={swell > 0 ? Math.floor(swell * 1000 + 0.5) / 1000 : undefined}
      >
        {turning ? <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: storm ? '#fff' : STORM_DOT, boxShadow: dotLeft, opacity: 1 - turning.share }} data-chip-dot-left="" /> : null}
      </span>
      <span
        style={{ flex: 'none', width: lead, height: led ? Math.max(1, k) : 0, background: led ? LEADER : undefined, opacity: turning ? (storm ? turning.share : 1 - turning.share) * label : label < 1 ? label : undefined }}
        data-chip-leader={led ? '' : undefined}
        data-chip-turn={turning ? Math.floor(turning.share * 1000 + 0.5) / 1000 : undefined}
      />
      <span
        className={`${styles.chipLabel} ${typeClass('secondLine')}`}
        style={{ height, padding: `0 ${look.pad * k}px`, gap: look.gap * k, borderRadius: height / 2, lineHeight: `${height}px`, background: selected ? SELECTED_GLASS : LABEL_GLASS, boxShadow: selected ? SELECTED_EDGE : LABEL_EDGE, opacity: label < 1 ? label : undefined, ...(grow !== undefined ? { [TEXT_SIZE_VARIABLE]: grow } : null) }}
        data-chip-label=""
        data-held-f={grow !== undefined ? '' : undefined}
        data-chip-label-fade={label < 1 ? Math.floor(label * 1000 + 0.5) / 1000 : undefined}
      >
        <span {...whiteAt(NAME_WHITE)} data-chip-name="">{words.name}</span>
        {crossing && was ? (
          <span style={{ position: 'relative', display: 'flex', flex: 'none', alignItems: 'center', gap, height, marginLeft: bare ? -gap : undefined, marginRight: wide }} data-chip-cross={Math.floor(crossing.share * 1000 + 0.5) / 1000}>
            <span style={{ display: 'flex', flex: 'none', alignItems: 'center', gap, opacity: crossing.bare ? undefined : crossing.share, clipPath: cutNow }} data-chip-tail="now">{tail}</span>
            {crossing.bare ? null : <span aria-hidden="true" style={{ position: 'absolute', left: bare ? gap : 0, top: 0, height, display: 'flex', alignItems: 'center', gap, opacity: 1 - crossing.share, clipPath: cutWas, pointerEvents: 'none' }} data-chip-tail="was">
              {was.words.value !== undefined ? <span className={whiteAt(1).className} style={{ ...whiteAt(1).style, fontWeight: VALUE_WEIGHT }}>{was.words.value}</span> : null}
              {was.words.unit !== undefined ? <span className={whiteAt(NOTE_WHITE).className} style={{ ...whiteAt(NOTE_WHITE).style, marginLeft: (look.unitGap - look.gap) * k }}>{was.words.unit}</span> : null}
              {was.note !== undefined ? <span {...whiteAt(NOTE_WHITE)}>{was.note}</span> : null}
            </span>}
          </span>
        ) : tail}
      </span>
    </span>
  );
}

/**
 * The dots' swell (MOTION 11, City chips): the chosen chip's dot swells on beat 1 of each bar, every other
 * chip's once a bar from its own seeded start; with reduced motion, once a loop. START: no page gives the
 * swell's size or length; the dot grows by this share of its width and comes back, in this many beats.
 */
export const CHIP_SWELL = { by: 0.3, beats: 1 } as const;

/** What the swell reads: the motion time in bars, reduced motion, and the app's seed. */
export interface ChipMotion {
  bars: number;
  reduced: boolean;
  seed: number;
}

/** How far a chip's dot is swollen at a motion time, 0 to 1. One bar later, or one loop later with reduced motion, it is the same. */
export function chipSwell(id: string, selected: boolean, motion: ChipMotion): number {
  const period = motion.reduced ? loopBars() : 1;
  const start = selected ? 0 : (hashSeed(motion.seed, `chip:${id}`) / 4294967296) * period;
  const beats = loopPhase(motion.bars - start, period) * period * BEATS_PER_BAR;
  if (beats >= CHIP_SWELL.beats) return 0;
  const bump = Math.sin((Math.PI * beats) / CHIP_SWELL.beats);
  return bump * bump;
}

/** A change of the chips by a fade: how far it has come, 0 to 1, the chips that come with it and the chips that leave by it. */
export interface ChipFade {
  share: number;
  fresh: readonly string[];
  leaving: readonly PlacedChip[];
}

/**
 * A label that changes its side in a fade (the lead's find of Dec 12, 2026, D673 row c: on a step of the time bar Los Angeles
 * stood twice, a label on each side of its dot, each at half). The dot is one dot and stays whole; the label of the side left
 * goes in the fade's first part and the label of the new side comes in the rest, so a city never has two labels. START: no page
 * gives the share; the half.
 */
export const CHIP_SIDE_TURN_AT = 0.5;

/** How much of a turning chip's label shows at a fade's share, 0 to 1: the label that leaves, or the one that comes. */
export function sideTurnLabel(share: number, leaving: boolean): number {
  const at = Math.max(0, Math.min(1, share));
  return leaving ? Math.max(0, 1 - at / CHIP_SIDE_TURN_AT) : Math.max(0, (at - CHIP_SIDE_TURN_AT) / (1 - CHIP_SIDE_TURN_AT));
}

const chipAt = (chip: PlacedChip): ScreenPart['at'] =>
  chip.side === 'right'
    ? { x: chip.dot.x - chip.dot.size / 2, y: chip.label.y, space: 'frame' }
    : { x: chip.dot.x + chip.dot.size / 2, y: chip.label.y, space: 'frame', hang: ['right', 'top'] };

/**
 * The chips as parts of the Map: one `chip:<id>` a city, in the group `chips`. The part hangs on its dot, so
 * the dot stands on the stage's point whatever the label's width comes to in the page. In a fade the chips
 * that come stand at its share and the forms that leave stand under them at the rest of it, as
 * `own:chip-leaving:<id>`: drawn, never pressed, never read aloud. With a motion time the dots swell.
 */
export function chipParts(chips: readonly PlacedChip[], layout: Group3Layout, scale: number, over: (id: string) => boolean | number, press: (chip: PlacedChip) => void, fade?: ChipFade, motion?: ChipMotion, cross?: ChipCross, room?: { keepOut: readonly Box[]; within: Box }): ScreenPart[] {
  // R44: the page's text size, and each chip's own where the room beside it holds less (`chipGrows`); the chips that leave are held among themselves.
  const f = textSizeNow();
  const held = room ? chipGrows(chips, layout, scale, room, f) : undefined;
  const heldLeaving = room && fade ? chipGrows(fade.leaving, layout, scale, room, f) : undefined;
  const swell = (chip: PlacedChip): number => (motion ? chipSwell(chip.id, chip.kind === 'selected', motion) : 0);
  const fading = fade !== undefined && fade.share < 1;
  const within = (chip: PlacedChip): { was: PlacedChip; share: number; bare?: boolean } | undefined => {
    const was = crossedFrom(cross, chip);
    return was && cross ? { was, share: cross.share, bare: cross.bare } : undefined;
  };
  // A city both ends of the fade have, its label on another side (sideTurnLabel): one dot, one label at a time.
  // A form that changes on the same side (a note that comes or goes after a rest) still crosses whole, the one over the other.
  const turn = (id: string): number | null => {
    if (!fading || !fade.fresh.includes(id)) return null;
    const now = chips.find((chip) => chip.id === id);
    return now && fade.leaving.some((old) => old.id === id && old.side !== now.side) ? fade.share : null;
  };
  const leaving: ScreenPart[] = fading
    ? fade.leaving.map((chip) => ({
        name: `own:chip-leaving:${chip.id}` as const,
        at: chipAt(chip),
        // A chip's type stands on the chip's own glass, not on the open scene (`block`, contract.ts).
        block: false as const,
        content: <span aria-hidden="true" style={{ display: 'block', pointerEvents: 'none' }}>{turn(chip.id) !== null
          ? <ChipFace chip={chip} layout={layout} scale={scale} over={0} strength={chip.shown ?? 1} swell={swell(chip)} label={sideTurnLabel(fade.share, true)} dot={false} grow={heldLeaving?.get(chip.id)} f={f} />
          : <ChipFace chip={chip} layout={layout} scale={scale} over={0} strength={(1 - fade.share) * (chip.shown ?? 1)} swell={swell(chip)} grow={heldLeaving?.get(chip.id)} f={f} />}</span>,
      }))
    : [];
  return [
    ...leaving,
    ...chips.map((chip) => ({
      name: `chip:${chip.id}` as const,
      group: 'chips' as const,
      at: chipAt(chip),
      block: false as const,
      press: () => press(chip),
      spoken: chip.words.spoken,
      content: <ChipFace chip={chip} layout={layout} scale={scale} over={Math.min(1, Math.max(0, Number(over(chip.id))))} strength={(fading && fade.fresh.includes(chip.id) && turn(chip.id) === null ? fade.share : 1) * (chip.shown ?? 1)} swell={swell(chip)} cross={within(chip)} label={sideTurnLabel(turn(chip.id) ?? 1, false)} grow={held?.get(chip.id)} f={f} />,
    })),
  ];
}
