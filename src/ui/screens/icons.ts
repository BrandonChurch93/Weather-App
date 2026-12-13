// The small icons and glyphs of a screen, for the canvas to draw
// (kit/spec/SCREENS.md 4; kit/sheets/interface.md 8): a list of icon boxes,
// each with its rectangle in CSS px of the frame, its code and its state.
// A pure function of the screen's props: it reads no DOM, no clock and no
// timer, so a frame may be staged from it. Every box hangs on the same
// numbers the screen's own parts are placed by.
//
// The ids are the part's name and what stands in it: `hour:<k>:icon`,
// `reading:<name>:glyph`, `title:glyph`, `own:row:<i>:icon`,
// `own:location:glyph`.
import type { WorldIcon } from '../../core/frame';
import type { InterfacePanel } from '../frame/panels';
import type { Route, ScreenProps } from './contract';
import { HOURS, HOUR_ICON, READING_AT, READING_GLYPH, addPanelBox, listedHours, readings, type ReadingName } from './now/desktop';
import { ipadReadingBoxes } from './now/ipad';
import { phoneReadingBoxes } from './now/phone';
import { shortHourIcons } from './now/small';
import { removePanels } from './places';
import { labelGlyphBox } from './reading/parts';
import { ASK_GLYPH, LIST_GLASS, ROW_ICON, WIDE_LEFT, listBoxes, resultRows, rowBoxes } from './search';
import { partShown } from './shared/move';

/** The glyph beside each reading's label (SCREENS 4, Now's words and the five reading pages). The sun's follows `sun.next` (R21). */
const GLYPH_OF: Record<Exclude<ReadingName, 'sun'> | 'moon', string> = { wind: 'wind', humidity: 'drop', pressure: 'gauge', moon: 'clear-night' };
/** The Moon's glyph is `clear-night` mirrored (SCREENS, screen 8): the state says so. */
const MIRRORED = 'mirrored';
const REST = 'rest';

/** The side of the glyph a reading's move carries from iPad's and iPhone's Now, px of the reference frame, at its start. START: no page gives it. */
export const READING_GLYPH_CARRIED = { ipad: 20, iphone: 16 } as const;
/** The height of a reading's label line there, px of the reference frame: the glyph starts on the label. */
const READING_LABEL_LINE = 20;

const sunGlyph = (props: ScreenProps): string => (props.values.get('sun.next')?.raw === 'sunrise' ? 'sunrise' : 'sunset');

/**
 * Now on Desktop: the six icons of the hours list and the four glyphs of the readings. iPad and iPhone show neither.
 * Short: the 24 px icon of each hour of its row (SCREENS 2, Short layout), under the label and over the temperature.
 */
function nowIcons(props: ScreenProps, shown: number): WorldIcon[] {
  const { frame, values, state, opening } = props;
  if (state.bare) return [];
  if (frame.layout === 'short') {
    const phase = shown * (opening ? opening.parts.hours : 1);
    return shortHourIcons(props).map(({ k, code, rect }) => ({ id: `hour:${k}:icon`, rect, code, state: REST, phase }));
  }
  if (frame.layout === 'ipad' || frame.layout === 'iphone') {
    // No glyph stands beside a reading here (approved iPad 01, iPhone 01). The box is handed all the same, with nothing of it
    // standing, at the head of the reading's label: the move to the reading's page carries it from there (src/motion/glyph.ts;
    // fault row 25, D801), so the tapped reading goes to its figure as Desktop's does and the half of the move is not empty.
    const boxes = frame.layout === 'ipad' ? ipadReadingBoxes(props) : phoneReadingBoxes(props);
    const side = frame.px(READING_GLYPH_CARRIED[frame.layout]);
    const line = frame.px(READING_LABEL_LINE);
    return boxes.map(({ name, ...box }) => ({
      id: `reading:${name}:glyph`,
      rect: { x: box.x, y: box.y + (Math.min(box.height, line) - side) / 2, width: side, height: side },
      code: name === 'sun' ? sunGlyph(props) : GLYPH_OF[name],
      state: REST,
      phase: 0,
    }));
  }
  if (frame.layout !== 'desktop') return [];
  const out: WorldIcon[] = [];
  const side = frame.px(HOUR_ICON.size);
  listedHours(values).forEach((k, i) => {
    const code = values.get(`hour[${k}].icon`)?.raw;
    if (typeof code !== 'string') return;
    out.push({
      id: `hour:${k}:icon`,
      rect: { x: frame.x(HOURS.x + HOUR_ICON.x, 'right'), y: frame.y(HOURS.y + i * HOURS.step + HOUR_ICON.y), width: side, height: side },
      code,
      state: REST,
      phase: shown * (opening ? opening.parts.hours : 1),
    });
  });
  const glyph = frame.px(READING_GLYPH.size);
  for (const reading of readings(props)) {
    const [x, y] = READING_AT[reading.name];
    out.push({
      id: `reading:${reading.name}:glyph`,
      rect: { x: frame.x(x + READING_GLYPH.x, 'right'), y: frame.y(y + READING_GLYPH.y), width: glyph, height: glyph },
      code: reading.name === 'sun' ? sunGlyph(props) : GLYPH_OF[reading.name],
      state: REST,
      phase: shown * (opening ? opening.parts.readings : 1),
    });
  }
  return out;
}

/** A reading page, every layout: the glyph beside the label. */
function pageIcons(props: ScreenProps, page: ReadingName | 'moon', shown: number): WorldIcon[] {
  return [{ id: 'title:glyph', rect: labelGlyphBox(props.frame, page), code: page === 'sun' ? sunGlyph(props) : GLYPH_OF[page], state: page === 'moon' ? MIRRORED : REST, phase: shown }];
}

/** Search: each row's icon when it has arrived (the row does not wait for it), and the `pin` of the location row (R31). */
function searchIcons(props: ScreenProps, shown: number): WorldIcon[] {
  const { frame, values } = props;
  const boxes = rowBoxes(props);
  const s = frame.s;
  const out: WorldIcon[] = [];
  if (boxes.location) {
    const side = ASK_GLYPH * s;
    const box = boxes.location;
    out.push({ id: 'own:location:glyph', rect: { x: box.x + (boxes.wide ? WIDE_LEFT * s : 0), y: box.y + (box.height - side) / 2, width: side, height: side }, code: 'pin', state: REST, phase: shown });
  }
  const at = boxes.wide ? ROW_ICON.wide : ROW_ICON.phone;
  const side = ROW_ICON.size * s;
  // The value map numbers the results as `resultRows` reads them: row i is `result[i]`.
  resultRows(values).forEach((_row, i) => {
    const box = boxes.rows[i];
    const code = values.get(`result[${i}].icon`)?.raw;
    if (!box || typeof code !== 'string') return;
    out.push({
      id: `own:row:${i}:icon`,
      rect: { x: box.x + box.width - at.fromRight * s - side / 2, y: box.y + box.height / 2 - at.up * s - side / 2, width: side, height: side },
      code,
      state: REST,
      phase: shown,
    });
  });
  return out;
}

const PAGES: Partial<Record<Route, ReadingName | 'moon'>> = { wind: 'wind', humidity: 'humidity', pressure: 'pressure', sun: 'sun', moon: 'moon' };

/**
 * The icon boxes of the screen in view, for `WorldFrame.icons`. `phase` is how much of the icon has arrived: the
 * share the move gives the screen's parts (`partShown`), times the opening's share of the part it stands in.
 * A screen with no small icon of its own gives none; the shared controls' glyphs are the frame's.
 */
export function screenIcons(props: ScreenProps): WorldIcon[] {
  const shown = partShown(props.move ?? null, props.address);
  const route = props.address.route;
  if (route === 'now') return nowIcons(props, shown);
  if (route === 'search') return searchIcons(props, shown);
  const page = PAGES[route];
  return page ? pageIcons(props, page, shown) : [];
}

/** The whole-frame glass under Search's rows off Desktop and iPad, and how far outside the frame its edges stand, reference px. */
export const SEARCH_GROUND = 'search-ground';
const SEARCH_GROUND_OUT = 48;

/**
 * A screen's own glass, for the canvas to draw with the frame's panels (kit/03-METHOD.md, 15: "the panel's glass is
 * drawn by the canvas, not by the page"). Pure, as `screenIcons` is: no DOM, no clock. Search on Desktop and
 * iPad: `search-list`, the list's box under the field (the `title` part's box), and over it
 * `search-row-lit`, the first row's plate, which follows from the values alone. Back to front. `phase` is the share
 * by which the list stands on the page at that instant (`partShown`), so the glass comes and goes with the words.
 * No panel when the list is empty, and none on iPhone, where the rows stand on the dimmed screen.
 * Now: `place:add`, the pill after the place name while "Add" or "Added" stands (named under its part, `place`, so a
 * move of the part moves it). Places in edit state: `own:remove:<id>`, the round button over each cell that can go.
 */
export function screenPanels(props: ScreenProps): InterfacePanel[] {
  const route = props.address.route;
  if (route === 'places') return removePanels(props);
  if (route === 'now') {
    const box = addPanelBox(props);
    return box ? [{ id: 'place:add', rect: box, radius: box.height / 2, kind: 'glass', brightness: 1, state: REST, phase: partShown(props.move ?? null, props.address) }] : [];
  }
  if (route !== 'search') return [];
  // Off Desktop and iPad the rows stand on the scene itself, soft and dimmed, as approved iPhone 15 has it (a first
  // form, the world's builder's line, Dec 11, 2026): one glass panel over the whole frame, its edges outside it, so
  // the rows' icons stand on glass and are drawn in the pass after the panels. Its look is `search-ground`'s
  // (src/world/panels/settings.ts). Handed whatever draws: where the page lays its own layer nothing reads it.
  if (props.frame.layout === 'glance') return [];
  if (props.frame.layout !== 'desktop' && props.frame.layout !== 'ipad') {
    const { W, H } = props.frame, out = SEARCH_GROUND_OUT * props.frame.s;
    return [{ id: SEARCH_GROUND, rect: { x: -out, y: -out, width: W + 2 * out, height: H + 2 * out }, radius: 0, kind: 'glass', brightness: 1, state: REST, phase: 1 }];
  }
  const boxes = listBoxes(props);
  if (!boxes || boxes.list.height === 0) return [];
  const s = props.frame.s;
  const phase = partShown(props.move ?? null, props.address);
  const out: InterfacePanel[] = [{ id: 'search-list', rect: boxes.list, radius: LIST_GLASS.radius * s, kind: 'glass', brightness: 1, state: REST, phase }];
  if (boxes.lit) out.push({ id: 'search-row-lit', rect: boxes.lit, radius: LIST_GLASS.litRadius * s, kind: 'glass', brightness: 1, state: 'chosen', phase });
  return out;
}

// The hour ring as the layout places it, for the same callers (ruling D153).
export { ringSeen, ringSeenIn, type RingSeen } from './now/ringSeen';
