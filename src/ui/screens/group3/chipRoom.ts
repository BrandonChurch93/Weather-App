// What a chip of the Map keeps clear of (kit/spec/SCREENS.md, section 4, R24): the text blocks, the legend,
// the layer row, the time bar, the tab pill, the search control and the margin, as boxes in CSS px of the
// frame. A pure function of the frame and of the words in the blocks; the widths are the type's own.

import { copy } from '../../copy';
import { interfacePanels } from '../../frame/panels';
import { LAYOUT_RULES, type FrameLayout } from '../../layout/layout';
import { TYPE_ROLES } from '../../type';
import { typeWidth, type MeasuredWeight } from '../../type/width';
import type { Place } from '../contract';
import { textSizeNow } from '../shared/textSize';
import type { Box } from './chips';
import { MAP_PLACES, MAP_SHORT } from './mapPlaces';
import type { Group3Layout } from './places';

/** Where the Map's blocks stand in a frame: the same places in every file that reads them. */
export interface MapBlockPlaces {
  headline: Place;
  title: Place;
  row: Place;
  legend: Place;
  bar: Place;
  /** The time bar's width, CSS px of the reference frame. */
  barWidth: number;
}

export const group3Layout = (frame: FrameLayout): Group3Layout => (frame.layout === 'desktop' || frame.layout === 'ipad' ? frame.layout : 'iphone');

/** The pitch of the lines of the line under the headline where it wraps (iPhone), as a share of its size. */
export const MAP_LINE_PITCH = 1.36;
/** The weight of the line under the headline, as the pictures measure it. */
const LINE_WEIGHT = 500;
/**
 * A word is taken to the next line this many px before the measure is full: the widths are the font's own
 * without kerning, and a legend that drops for a line that then fits is the lesser fault.
 */
const WRAP_SLACK = 2;

/** The lines a run of words takes in `width` px by the type's own widths: a word that does not fit starts a line. */
export function linesIn(text: string, size: number, weight: MeasuredWeight, width: number): number {
  const space = typeWidth(' ', size, weight);
  let lines = 1;
  let used = 0;
  for (const word of text.split(' ')) {
    if (word.length === 0) continue;
    const wide = typeWidth(word, size, weight);
    if (used > 0 && used + space + wide > width - WRAP_SLACK) {
      lines += 1;
      used = wide;
    } else {
      used += (used > 0 ? space : 0) + wide;
    }
  }
  return lines;
}

/**
 * The line under the headline where it wraps on a phone, as its sentences, each to stand whole: "Overcast north of Nampa." over
 * "Clear southwest of Albuquerque.", not the last town alone on the second line. Null where the words are one sentence, where
 * they fit one line as they are, where a sentence is wider than the measure by itself, or where the sentences kept whole would
 * take more lines than the words as they come: then the line wraps as it always did. A full stop on a word of three letters or
 * more ends a sentence, so "St. Louis" stays whole.
 */
export function sentenceLines(text: string, size: number, width: number): string[] | null {
  const sentences: string[] = [];
  let run: string[] = [];
  for (const word of text.split(' ')) {
    if (word.length === 0) continue;
    run.push(word);
    if (word.length >= 4 && word.endsWith('.')) {
      sentences.push(run.join(' '));
      run = [];
    }
  }
  if (run.length > 0) sentences.push(run.join(' '));
  const plain = linesIn(text, size, LINE_WEIGHT, width);
  if (sentences.length < 2 || plain <= 1) return null;
  const space = typeWidth(' ', size, LINE_WEIGHT);
  let lines = 1;
  let used = 0;
  for (const sentence of sentences) {
    if (linesIn(sentence, size, LINE_WEIGHT, width) > 1) return null;
    const wide = typeWidth(sentence, size, LINE_WEIGHT);
    if (used > 0 && used + space + wide > width - WRAP_SLACK) {
      lines += 1;
      used = wide;
    } else {
      used += (used > 0 ? space : 0) + wide;
    }
  }
  return lines <= plain ? sentences : null;
}

/**
 * A run of words broken into the fewest lines that fit `width` px, the breaks set so that the longest line is as
 * short as it can be (the first of two equal ways): the iPhone pictures 09 to 12 break their headlines so
 * ("Heat in the" over "Southwest.", "Wind across" over "the Plains."). By the type's own widths, so the same
 * words break the same way in every browser.
 */
export function balancedLines(text: string, size: number, weight: MeasuredWeight, width: number): string[] {
  const words = text.split(' ').filter((word) => word.length > 0);
  const count = linesIn(text, size, weight, width);
  if (count <= 1 || words.length <= count) return count <= 1 ? [words.join(' ')] : words;
  const wide = (from: number, to: number): number => typeWidth(words.slice(from, to).join(' '), size, weight);
  // best[k][i]: the least longest line when the words from i on stand in k lines, and where the first of them ends.
  const best: { longest: number; end: number }[][] = [];
  for (let k = 1; k <= count; k += 1) {
    best[k] = [];
    for (let i = words.length - k; i >= 0; i -= 1) {
      if (k === 1) {
        best[k]![i] = { longest: wide(i, words.length), end: words.length };
        continue;
      }
      let found = { longest: Infinity, end: i + 1 };
      for (let end = i + 1; end <= words.length - (k - 1); end += 1) {
        const longest = Math.max(wide(i, end), best[k - 1]![end]!.longest);
        if (longest < found.longest) found = { longest, end };
      }
      best[k]![i] = found;
    }
  }
  const lines: string[] = [];
  for (let k = count, i = 0; k >= 1; k -= 1) {
    const end = best[k]![i]!.end;
    lines.push(words.slice(i, end).join(' '));
    i = end;
  }
  return lines;
}

/**
 * The places of the Map's blocks. Short: the same blocks in the frame's own px (two columns, the text in the
 * left one). On a phone the legend stands under the line: the pictures' line is one line (iPhone 09 to 12),
 * and a line that takes more moves the legend down by its further lines. At a raised text size (R44) the block's
 * type grows and the legend goes down by that growth too (FOUND Dec 14, 2026 by the frame seat on the reference
 * phone at the text size 1.3: the legend's bar ran through the line's second row): `f`, the text size in hand.
 */
export function mapBlockPlaces(
  frame: FrameLayout,
  words: Pick<MapBlockWords, 'headline' | 'line' | 'note'> = {},
  f: number = textSizeNow(),
  clearance?: MapCaptionClearance,
): MapBlockPlaces {
  const layout = group3Layout(frame);
  const phone = layout === 'iphone';
  const short = frame.layout === 'short';
  const at = MAP_PLACES[layout];
  const column = LAYOUT_RULES.short.column - frame.margin;
  const room = frame.area.width / frame.s;
  const foot = frame.H - frame.foot - MAP_SHORT.barOverFoot - at.bar.height;
  // On a phone narrower than the reference frame the bar keeps its margins and closes up its steps.
  const measure = at.headline.width === undefined ? undefined : Math.min(at.headline.width, room - 2 * at.headline.left);
  const lineSize = TYPE_ROLES.line.size[layout];
  const under = phone && !short && words.line !== undefined && measure !== undefined;
  const g = under ? f : 1;
  // The line's rows at the text size in hand, each g times as tall, less the one row the pictures give it.
  const further = under ? linesIn(words.line!, lineSize * g, LINE_WEIGHT, measure) * g - 1 : 0;
  // What the stamp's row and the headline's rows grow by over their height at the text size 1.
  const grown = (g - 1) * (TYPE_ROLES.label.size[layout] + (words.headline === undefined ? 0 : (at.headline.measure === undefined ? 1 : balancedLines(words.headline, TYPE_ROLES.headline.size[layout], HEAVY, at.headline.measure).length) * (TYPE_ROLES.headline.lineHeight ?? TYPE_ROLES.headline.size)[layout]));
  // A note of `source-down` is the last line of the headline block (R49). On the phone the legend stands under that
  // block, so where the line stands and the note follows it the legend goes down by the note's row, as it does by a
  // further row of the line. With no line the note stands in the line's own room and the legend keeps its place.
  const noteRow = phone && !short && words.line !== undefined && words.note !== undefined ? TYPE_ROLES.body.size[layout] * MAP_LINE_PITCH * g : 0;
  const legendTop = Math.max(
    at.legend.top + further * lineSize * MAP_LINE_PITCH + noteRow + grown,
    clearance?.legendFloor ?? 0,
  );
  const barWidth = short ? Math.min(at.bar.width, frame.W - 2 * frame.margin) : phone ? Math.min(at.bar.width, room - 2 * at.bar.left) : at.bar.width;
  return {
    headline: short
      ? { x: frame.margin, y: frame.top + MAP_SHORT.underPill + MAP_SHORT.headline, width: column, space: 'frame' }
      : { x: at.headline.left, y: at.headline.top, width: measure, from: ['left', phone ? 'top' : 'bottom'] },
    title: short ? { x: frame.margin, y: frame.top + MAP_SHORT.underPill, space: 'frame' } : { x: at.title.left, y: at.title.top, from: ['left', 'top'] },
    row: short ? { x: frame.margin, y: foot - MAP_SHORT.rowOverBar, space: 'frame' } : { x: at.row.left, y: at.row.top, from: ['left', phone ? 'bottom' : 'top'] },
    legend: short ? { x: frame.W - frame.margin - at.legend.width, y: frame.top + MAP_SHORT.legendUnderSearch, space: 'frame' } : { x: at.legend.left, y: legendTop, from: ['left', 'top'] },
    bar: short ? { x: frame.margin, y: foot, width: barWidth, height: at.bar.height, space: 'frame' } : { x: at.bar.left, y: at.bar.top, width: barWidth, height: at.bar.height, from: [phone ? 'left' : 'right', 'bottom'] },
    barWidth,
  };
}

/** The words that stand in the Map's blocks, for their widths. */
export interface MapBlockWords {
  title: string;
  date?: string;
  stamp?: string;
  headline?: string;
  line?: string;
  /** A note of `source-down` (SCREENS.md R49): "A note of `source-down` on the Map is the last line of the headline block." */
  note?: string;
}

/**
 * Where the note stands inside the headline block on Desktop and iPad, reference px under the block's top: the row under the
 * last line the block holds. Under the line it is one line's pitch on; with no line it takes the line's own row; with the stamp
 * alone, the headline's. START (the keeper's, Dec 11, 2026): the kit says "the last line of the headline block" and gives no number.
 */
export function mapNoteTop(layout: 'desktop' | 'ipad', words: Pick<MapBlockWords, 'headline' | 'line'>): number {
  const at = MAP_PLACES[layout].headline;
  if (words.line !== undefined) return at.line + TYPE_ROLES.line.size[layout] * LINE_PITCH;
  return words.headline !== undefined ? at.line : at.headline;
}

/** The heaviest of the two measured weights stands in for a role's own weight, so a block is never taken narrower than it is. */
const HEAVY = 600;
/** The lines a headline and its line may take on a phone, where both wrap: two each (iPhone 09 to 12). */
const PHONE_LINES = 2;
const LINE_PITCH = MAP_LINE_PITCH;

/** The box of a block of `width` by `height` px of the reference frame standing at a place. */
function boxAt(frame: FrameLayout, at: Place, width: number, height: number): Box {
  const inFrame = at.space === 'frame';
  const [across, down] = at.from ?? ['left', 'top'];
  const scale = inFrame ? 1 : frame.s;
  return { x: inFrame ? at.x : frame.x(at.x, across), y: inFrame ? at.y : frame.y(at.y, down), width: width * scale, height: height * scale };
}

/** Reserved space for the recorded forecast caption, in the map's layout units. */
export interface MapCaptionClearance {
  legendFloor: number;
  rect: Box;
}

/**
 * The room of the chips: `keepOut` holds the boxes of what a chip keeps 8 px from, `within` the frame inside
 * its margins. Glance shows no chip.
 */
export function chipRoom(frame: FrameLayout, words: MapBlockWords, clearance?: MapCaptionClearance): { keepOut: Box[]; within: Box } {
  const layout = group3Layout(frame);
  const at = MAP_PLACES[layout];
  const place = mapBlockPlaces(frame, words, undefined, clearance);
  const size = (role: keyof typeof TYPE_ROLES): number => TYPE_ROLES[role].size[layout];
  const wide = (text: string | undefined, role: keyof typeof TYPE_ROLES): number => (text === undefined ? 0 : typeWidth(text, size(role), HEAVY));
  const keepOut: Box[] = [];

  // The title block: the view's name over the date.
  keepOut.push(boxAt(frame, place.title, Math.max(wide(words.title, 'title'), wide(words.date, 'body')), at.title.date + size('body')));
  // The layer row: its four words and the lit word's rule.
  const layers = [copy.layer.rain, copy.layer.temperature, copy.layer.wind, copy.layer.cloud];
  keepOut.push(boxAt(frame, place.row, layers.reduce((sum, word) => sum + wide(word, 'rowWord'), 0) + (layers.length - 1) * at.row.gap, at.row.rule + 2));
  // The legend: the bar over its labels.
  keepOut.push(boxAt(frame, place.legend, at.legend.width, at.legend.labels + size('label')));
  // The headline block: the stamp, the headline and the line. On a phone the headline and the line wrap in the block's width.
  if (layout === 'iphone') {
    const width = place.headline.width ?? at.headline.width ?? 0;
    const height = words.headline === undefined && words.line === undefined ? at.headline.stamp + size('label') : at.headline.line + PHONE_LINES * size('line') * LINE_PITCH;
    // The note is the block's last line: one line of body type under what stands.
    // At a raised text size the block is taller: it is kept clear down to the legend, which stands under it.
    keepOut.push(boxAt(frame, place.headline, width, Math.max(height + (words.note !== undefined ? size('body') * LINE_PITCH : 0), place.legend.y > at.legend.top && frame.layout !== 'short' ? place.legend.y - place.headline.y : 0)));
  } else {
    const width = Math.max(wide(words.stamp, 'label') * 1.1, wide(words.headline, 'headline'), wide(words.line, 'line'));
    const height = words.line !== undefined ? at.headline.line + size('line') : words.headline !== undefined ? at.headline.headline + size('headline') : at.headline.stamp + size('label');
    keepOut.push(boxAt(frame, place.headline, Math.max(width, wide(words.note, 'body')), words.note !== undefined ? mapNoteTop(layout, words) + size('body') : height));
  }
  // The time bar.
  keepOut.push(boxAt(frame, place.bar, place.barWidth, at.bar.height));
  // The tab pill and the search control, as the frame places them.
  const rowWord = TYPE_ROLES.rowWord;
  const controls = interfacePanels({ route: 'map', ui: true }, frame, null, (word, lit) => typeWidth(word, rowWord.size[layout], lit ? HEAVY : 500));
  for (const panel of controls.panels) if (panel.id === 'tab-pill' || panel.id === 'search-field' || panel.id === 'search-button') keepOut.push(panel.rect);
  if (clearance) keepOut.push(clearance.rect);

  // The room inside the frame: between the side margins (on a phone on its side they clear the covered sides), under the
  // larger of the layout's own margin and the top inset, over the larger of the frame's foot and the bottom inset. A side
  // margin widened for a covered side is not taken off the top or the foot.
  const own = frame.reference.margin * frame.s;
  const top = Math.max(own, frame.insets.top), foot = Math.max(frame.foot, frame.insets.bottom);
  const within = { x: frame.margin, y: top, width: frame.W - 2 * frame.margin, height: frame.H - top - foot };
  return { keepOut, within };
}
