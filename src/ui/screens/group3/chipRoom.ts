// What a chip of the Map keeps clear of (kit/spec/SCREENS.md, section 4, R24): the text blocks, the legend,
// the layer row, the time bar, the tab pill, the search control and the margin, as boxes in CSS px of the
// frame. A pure function of the frame and of the words in the blocks; the widths are the type's own.

import { copy } from '../../copy';
import { interfacePanels } from '../../frame/panels';
import { LAYOUT_RULES, type FrameLayout } from '../../layout/layout';
import { TYPE_ROLES } from '../../type';
import { typeWidth } from '../../type/width';
import type { Place } from '../contract';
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

/** The places of the Map's blocks. Short: the same blocks in the frame's own px (two columns, the text in the left one). */
export function mapBlockPlaces(frame: FrameLayout): MapBlockPlaces {
  const layout = group3Layout(frame);
  const phone = layout === 'iphone';
  const short = frame.layout === 'short';
  const at = MAP_PLACES[layout];
  const column = LAYOUT_RULES.short.column - frame.margin;
  const room = frame.area.width / frame.s;
  const foot = frame.H - frame.margin - MAP_SHORT.barOverFoot - at.bar.height;
  // On a phone narrower than the reference frame the bar keeps its margins and closes up its steps.
  const barWidth = short ? Math.min(at.bar.width, frame.W - 2 * frame.margin) : phone ? Math.min(at.bar.width, room - 2 * at.bar.left) : at.bar.width;
  return {
    headline: short
      ? { x: frame.margin, y: frame.top + MAP_SHORT.underPill + MAP_SHORT.headline, width: column, space: 'frame' }
      : { x: at.headline.left, y: at.headline.top, width: at.headline.width === undefined ? undefined : Math.min(at.headline.width, room - 2 * at.headline.left), from: ['left', phone ? 'top' : 'bottom'] },
    title: short ? { x: frame.margin, y: frame.top + MAP_SHORT.underPill, space: 'frame' } : { x: at.title.left, y: at.title.top, from: ['left', 'top'] },
    row: short ? { x: frame.margin, y: foot - MAP_SHORT.rowOverBar, space: 'frame' } : { x: at.row.left, y: at.row.top, from: ['left', phone ? 'bottom' : 'top'] },
    legend: short ? { x: frame.W - frame.margin - at.legend.width, y: frame.top + MAP_SHORT.legendUnderSearch, space: 'frame' } : { x: at.legend.left, y: at.legend.top, from: ['left', 'top'] },
    bar: short ? { x: frame.margin, y: foot, width: barWidth, height: at.bar.height, space: 'frame' } : { x: at.bar.left, y: at.bar.top, width: barWidth, height: at.bar.height, from: ['left', 'bottom'] },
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
}

/** The heaviest of the two measured weights stands in for a role's own weight, so a block is never taken narrower than it is. */
const HEAVY = 600;
/** The lines a headline and its line may take on a phone, where both wrap: two each (iPhone 09 to 12). */
const PHONE_LINES = 2;
const LINE_PITCH = 1.36;

/** The box of a block of `width` by `height` px of the reference frame standing at a place. */
function boxAt(frame: FrameLayout, at: Place, width: number, height: number): Box {
  const inFrame = at.space === 'frame';
  const [across, down] = at.from ?? ['left', 'top'];
  const scale = inFrame ? 1 : frame.s;
  return { x: inFrame ? at.x : frame.x(at.x, across), y: inFrame ? at.y : frame.y(at.y, down), width: width * scale, height: height * scale };
}

/**
 * The room of the chips: `keepOut` holds the boxes of what a chip keeps 8 px from, `within` the frame inside
 * its margins. Glance shows no chip.
 */
export function chipRoom(frame: FrameLayout, words: MapBlockWords): { keepOut: Box[]; within: Box } {
  const layout = group3Layout(frame);
  const at = MAP_PLACES[layout];
  const place = mapBlockPlaces(frame);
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
    keepOut.push(boxAt(frame, place.headline, width, height));
  } else {
    const width = Math.max(wide(words.stamp, 'label') * 1.1, wide(words.headline, 'headline'), wide(words.line, 'line'));
    const height = words.line !== undefined ? at.headline.line + size('line') : words.headline !== undefined ? at.headline.headline + size('headline') : at.headline.stamp + size('label');
    keepOut.push(boxAt(frame, place.headline, width, height));
  }
  // The time bar.
  keepOut.push(boxAt(frame, place.bar, place.barWidth, at.bar.height));
  // The tab pill and the search control, as the frame places them.
  const rowWord = TYPE_ROLES.rowWord;
  const controls = interfacePanels({ route: 'map', ui: true }, frame, null, (word, lit) => typeWidth(word, rowWord.size[layout], lit ? HEAVY : 500));
  for (const panel of controls.panels) if (panel.id === 'tab-pill' || panel.id === 'search-field' || panel.id === 'search-button') keepOut.push(panel.rect);

  const within = { x: frame.margin, y: Math.max(frame.margin, frame.insets.top), width: frame.W - 2 * frame.margin, height: frame.H - Math.max(frame.margin, frame.insets.top) - Math.max(frame.margin, frame.insets.bottom) };
  return { keepOut, within };
}
