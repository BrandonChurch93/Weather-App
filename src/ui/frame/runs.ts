// The runs of type as they stand on the page, each with the tight box of its glyphs, for the judge of
// kit/spec/SCREENS.md 8, "Legibility over any sky" (the lead's rulings of 11:40 AM MT, Dec 6, 2026).
//
// 1. TIGHT BOXES. The ground of a run of type is judged inside the tight box of that run's glyphs. The wide blocks
//    of shade.ts only say how deep the scene's shade is; a wide block may hold an icon or a curve beside the type,
//    and those are not the ground of any letter. A run is one line of one piece of text; its tight box is where
//    its ink is: across by the line's own box on the page, down by the ink of those very letters in that very
//    font (a line of capitals is as high as a capital, not as the line).
// 2. TYPE HIDDEN. For the ground's still the glyphs are hidden and their shadow is kept (`hideType`): the shadow on
//    the type is the third means of SCREENS 8 and is part of the ground a letter stands on.
// 3. GLASS. A run on a glass panel is judged against the panel as drawn over the scene: the panel stays in the
//    ground's still, and the run says which panel it stands on (`ground`, `panel`).
//
// Read off the page, after the frame is drawn: a judge reads it for the frame it has just drawn, BEFORE it hides
// the type (a hidden letter has no ink to read). The frame's own shade never reads this (it is arithmetic alone,
// shade.ts), so nothing drawn depends on it.

import { limitOfInk } from './ink';
import type { BlockRect } from './shade';

/** One line of one piece of text on the page. */
export interface TypeRun {
  /** The part of the screen the run belongs to (`data-part`), or the control it is the word of (`data-touch`); null where neither. */
  part: string | null;
  /** The letters as drawn (capitals where the type sets capitals). */
  text: string;
  /** The tight box of the run's glyphs, CSS px of the frame from its top left. */
  rect: BlockRect;
  /** The line's own box on the page (the font's height by the letters' advance), the same px. */
  line: BlockRect;
  /** The ink: a share of white 0 to 1, or the colour as `#rrggbb` where the type is not white. */
  ink: number | string;
  /** How much of the run is seen, 0 to 1: its own and its holders' `opacity` together (an arrival, a cross). */
  share: number;
  /** The ground's relative luminance the ink may stand on for 4.5 to 1 (the one table of ink.ts). */
  limit: number;
  /** `glass`: the run stands on a glass panel; `scene`: on the open scene. */
  ground: 'scene' | 'glass';
  /** The panel it stands on, by its id; null on the open scene. */
  panel: string | null;
}

/** What the ink of a line of letters measures, in px from the letters' start on the baseline (a canvas's `TextMetrics`). */
export interface InkMetrics {
  /** The font's own height over and under the baseline: what the line's box on the page is made of. */
  fontAscent: number;
  fontDescent: number;
  /** The ink of these letters over and under the baseline. */
  inkAscent: number;
  inkDescent: number;
  /** The ink's left edge, to the left of the start (under 0: the ink starts inside); its right edge from the start. */
  inkLeft: number;
  inkRight: number;
  /** The letters' advance. */
  advance: number;
}

/** A glass panel a run can stand on: the frame's own (drawn by the canvas) or one the page draws. */
export interface RunPanel { id: string; rect: BlockRect }

/** The widest the measured advance may differ from the line's box on the page before the measure is not trusted across. */
export const ADVANCE_TRUST = 0.2;

/**
 * The tight box of a line's ink. Down: the baseline stands where the font's ascent puts it in the line's box (the
 * box is the font's ascent and descent, scaled to the box as drawn), and the ink reaches its own ascent over it and
 * its own descent under it. Across: the ink's two edges by the measure, scaled to the box as drawn; where the
 * measure and the page differ by more than `ADVANCE_TRUST` (a font the canvas does not set as the page does) the
 * line's own edges stand.
 */
export function tightBox(line: BlockRect, ink: InkMetrics): BlockRect {
  const fontHigh = ink.fontAscent + ink.fontDescent;
  const down = fontHigh > 0 ? line.height / fontHigh : 1;
  const baseline = line.y + ink.fontAscent * down;
  const top = Math.max(line.y, baseline - ink.inkAscent * down);
  const bottom = Math.min(line.y + line.height, baseline + ink.inkDescent * down);
  const across = ink.advance > 0 ? line.width / ink.advance : 1;
  const trusted = Math.abs(across - 1) <= ADVANCE_TRUST;
  const left = trusted ? line.x - ink.inkLeft * across : line.x;
  const right = trusted ? line.x + ink.inkRight * across : line.x + line.width;
  return { x: left, y: top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
}

/** A computed colour as an ink: white at a share, or `#rrggbb` with its own share. Null where it is no colour. */
export function inkOfColour(colour: string): { ink: number | string; alpha: number } | null {
  const numbers = colour.match(/-?[0-9]*\.?[0-9]+(?:e-?[0-9]+)?/g)?.map(Number) ?? [];
  if (numbers.length < 3) return null;
  // `color(srgb 1 1 1 / 0.76)` states channels 0 to 1; `rgb()` and `rgba()` state them 0 to 255.
  const unit = colour.trim().startsWith('color(') ? 255 : 1;
  const [r, g, b] = numbers.slice(0, 3).map((channel) => Math.round(Math.min(255, Math.max(0, channel * unit))));
  const alpha = numbers.length > 3 ? Math.min(1, Math.max(0, numbers[3]!)) : 1;
  if (r === 255 && g === 255 && b === 255) return { ink: alpha, alpha };
  const hex = (channel: number): string => channel.toString(16).padStart(2, '0');
  return { ink: `#${hex(r!)}${hex(g!)}${hex(b!)}`, alpha };
}

/** The part of `rect` inside `clip`. */
export function clipped(rect: BlockRect, clip: BlockRect): BlockRect {
  const x = Math.max(rect.x, clip.x), y = Math.max(rect.y, clip.y);
  return { x, y, width: Math.max(0, Math.min(rect.x + rect.width, clip.x + clip.width) - x), height: Math.max(0, Math.min(rect.y + rect.height, clip.y + clip.height) - y) };
}

/** The panel a box stands on: the last of the list (the one drawn over the others) that holds the box's middle. */
export function panelUnder(rect: BlockRect, panels: readonly RunPanel[]): RunPanel | null {
  const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
  let found: RunPanel | null = null;
  for (const panel of panels) if (x >= panel.rect.x && x <= panel.rect.x + panel.rect.width && y >= panel.rect.y && y <= panel.rect.y + panel.rect.height) found = panel;
  return found;
}

/** A run under this many CSS px either way is not drawn to be read (a heading kept for the reader alone, clipped to a point). */
export const SEEN_LEAST_PX = 1.5;

const STYLE_ID = 'type-hidden';

/**
 * Type hidden, for the ground's still: no glyph is drawn and each glyph's shadow stays (ruling 2). Only the colour
 * the letters are filled with is taken away; the shadow has a colour of its own and is drawn all the same.
 */
export function hideType(page: Document, hidden: boolean): void {
  const was = page.getElementById(STYLE_ID);
  if (!hidden) { was?.remove(); return; }
  if (was) return;
  const style = page.createElement('style');
  style.id = STYLE_ID;
  style.textContent = '[data-frame="app"] *, [data-frame="app"] *::placeholder { color: transparent !important; -webkit-text-fill-color: transparent !important; caret-color: transparent !important; }';
  page.head.appendChild(style);
}

const rectOf = (box: DOMRect, origin: DOMRect): BlockRect => ({ x: box.left - origin.left, y: box.top - origin.top, width: box.width, height: box.height });

/** The lines of one text node: its letters by the line they stand on, with that line's box. */
function linesOf(node: Text, range: Range): { text: string; box: DOMRect }[] {
  const whole = node.data;
  range.selectNodeContents(node);
  const boxes = [...range.getClientRects()].filter((box) => box.width > 0 && box.height > 0);
  if (boxes.length === 0) return [];
  if (boxes.length === 1) return [{ text: whole, box: boxes[0]! }];
  // More lines than one: each letter goes to the line whose box holds its middle.
  const lines = boxes.map((box) => ({ text: '', box }));
  for (let i = 0; i < whole.length; i += 1) {
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    const at = range.getBoundingClientRect();
    if (!(at.width > 0)) continue;
    const middle = at.top + at.height / 2;
    const line = lines.find((one) => middle >= one.box.top && middle <= one.box.bottom) ?? lines[lines.length - 1]!;
    line.text += whole[i];
  }
  return lines.filter((line) => line.text.trim() !== '');
}

/** The letters as the type sets them: capitals where it sets capitals. */
function asSet(text: string, transform: string): string {
  if (transform === 'uppercase') return text.toUpperCase();
  if (transform === 'lowercase') return text.toLowerCase();
  return text;
}

/**
 * Every run of type inside the frame's element, in the page's order. `panels`: the glass panels of the same frame
 * as the canvas draws them (the frame's own answer); a holder on the page with a ground or a blur of its own
 * behind it is a glass panel too, named by its part.
 */
export function typeRuns(frame: Element, panels: readonly RunPanel[]): TypeRun[] {
  const page = frame.ownerDocument;
  const view = page.defaultView;
  if (view === null) return [];
  const origin = frame.getBoundingClientRect();
  const whole: BlockRect = { x: 0, y: 0, width: origin.width, height: origin.height };
  const pen = page.createElement('canvas').getContext('2d');
  const range = page.createRange();
  const walker = page.createTreeWalker(frame, 4 /* NodeFilter.SHOW_TEXT */);
  const out: TypeRun[] = [];
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    const text = node as Text;
    const holder = text.parentElement;
    if (holder === null || text.data.trim() === '') continue;
    const style = view.getComputedStyle(holder);
    if (style.visibility !== 'visible') continue;
    const colour = inkOfColour(style.color);
    if (colour === null) continue;
    // Up the holders: how much is seen, what clips it, and whether a holder draws a ground of its own.
    if (!(colour.alpha > 0)) continue;
    let share = 1;
    let clip = whole;
    let own: RunPanel | null = null;
    for (let el: Element | null = holder; el !== null && el !== frame; el = el.parentElement) {
      const held = el === holder ? style : view.getComputedStyle(el);
      share *= Number(held.opacity);
      if (held.overflow !== 'visible' || (held.clipPath !== 'none' && held.clipPath !== '')) clip = clipped(clip, rectOf(el.getBoundingClientRect(), origin));
      if (own === null) {
        const ground = inkOfColour(held.backgroundColor);
        const blur = held.getPropertyValue('backdrop-filter') || held.getPropertyValue('-webkit-backdrop-filter');
        if ((ground !== null && ground.alpha > 0) || (blur !== '' && blur !== 'none')) {
          own = { id: el.closest('[data-part]')?.getAttribute('data-part') ?? el.getAttribute('data-touch') ?? 'page', rect: rectOf(el.getBoundingClientRect(), origin) };
        }
      }
    }
    if (!(share > 0)) continue;
    const part = holder.closest('[data-part]')?.getAttribute('data-part') ?? holder.closest('[data-touch]')?.getAttribute('data-touch') ?? null;
    if (pen) {
      pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      (pen as unknown as { letterSpacing: string }).letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
    }
    for (const found of linesOf(text, range)) {
      const letters = asSet(found.text, style.textTransform).trim();
      const line = rectOf(found.box, origin);
      let rect = line;
      if (pen) {
        // A space at either end of the node is in the line's box, so the advance is measured with it and the ink starts after it.
        const drawn = asSet(found.text, style.textTransform);
        const lead = drawn.length - drawn.trimStart().length;
        const before = lead > 0 ? pen.measureText(drawn.slice(0, lead)).width : 0;
        const inked = pen.measureText(letters);
        rect = tightBox(line, {
          fontAscent: inked.fontBoundingBoxAscent,
          fontDescent: inked.fontBoundingBoxDescent,
          inkAscent: inked.actualBoundingBoxAscent,
          inkDescent: inked.actualBoundingBoxDescent,
          inkLeft: inked.actualBoundingBoxLeft - before,
          inkRight: inked.actualBoundingBoxRight + before,
          advance: pen.measureText(drawn).width,
        });
      }
      const seen = clipped(rect, clip);
      if (seen.width < SEEN_LEAST_PX || seen.height < SEEN_LEAST_PX) continue;
      const panel = own ?? panelUnder(seen, panels);
      out.push({ part, text: letters, rect: seen, line, ink: colour.ink, share: Math.min(1, share), limit: limitOfInk(colour.ink), ground: panel === null ? 'scene' : 'glass', panel: panel === null ? null : panel.id });
    }
  }
  return out;
}
