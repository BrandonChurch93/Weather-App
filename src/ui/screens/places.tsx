// Screen 16, Places (kit/spec/SCREENS.md 4): the headline block, a cell of
// type under each dome, the page dots and the word "Sources" on the foot
// line. A sideways swipe, the dots and the Left and Right keys change page (R33). The domes and their platforms are the world's.
import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { PageDots, usePageSwipe } from '../controls/PageDots';
import { Press } from '../controls/Press';
import { controlPlaces } from '../controls/places';
import { FLAT } from '../controls/standIn';
import { copy } from '../copy';
import { limitUnder } from '../frame/ink';
import { roleHigh, roleSize, roleWide } from '../frame/typeBox';
import type { InterfacePanel } from '../frame/panels';
import type { ScreenDefinition, ScreenPart, ScreenProps, Value, Values } from './contract';
import { Box, Put, StateWords, T, Unseen } from './shared/Type';
import { sentences } from './shared/words';
import { TAB_PILL_HALF } from './now/desktop';
import { stagingNear, type Staging } from './shared/staged';
import { frameLayout } from '../layout/layout';
import { moved, partShown } from './shared/move';
import { whiteAt } from '../type';
import { PICTURE_TRACKING_EM, PLACES_TEMP_TRACKING_EM, TEXT_SIZE_VARIABLE } from '../type/settings';
import { titleWidth, typeWidth } from '../type/width';
import { textSizeIn, textSizeNow } from './shared/textSize';

type Size = 'desktop' | 'ipad' | 'iphone';

/**
 * Each cell's left and right edge and the top of the row, reference px, as the approved pictures draw them.
 * iPhone holds one row of two cells, the lower row of approved iPhone 16 (ruling D79: SCREENS' fallback and
 * MOTION 12.6 stand, R33's "two under the fallback"); its upper row is not drawn.
 */
const CELLS: Record<Size, { y: number; edges: readonly (readonly [number, number])[] }> = {
  desktop: { y: 670, edges: [[50, 236.6], [329, 512.1], [607.3, 793.9], [885.6, 1071.7], [1165.9, 1358]] },
  ipad: { y: 718, edges: [[44, 205], [285, 438.5], [517, 674.5], [753.5, 908.5], [990, 1150]] },
  iphone: { y: 685, edges: [[20, 186], [207, 373]] },
};
/** Tops inside a cell, reference px: the time, the name and temperature, the third line; and the cell's height. */
const ROWS: Record<Size, { time: number; name: number; third: number; height: number }> = {
  desktop: { time: 1.5, name: 24.5, third: 59, height: 76 },
  ipad: { time: 1.5, name: 25.5, third: 58.5, height: 76 },
  iphone: { time: 1.5, name: 19.5, third: 49, height: 64 },
};
const HEAD: Record<Size, { x: number; y: number; line: number; step: number }> = {
  desktop: { x: 50, y: 48, line: 31, step: 20 },
  ipad: { x: 44, y: 42, line: 29, step: 20 },
  iphone: { x: 20, y: 61.3, line: 26.5, step: 19.3 },
};
const FOOT: Record<Size, number> = { desktop: 768, ipad: 812, iphone: 765 };
/** Cells to a page (R33): five on Desktop and iPad, two on iPhone (D79). */
const PER_PAGE: Record<Size, number> = { desktop: 5, ipad: 5, iphone: 2 };

/**
 * A cell on the Short layout. The stage draws a Short frame as the nearest of the three (five domes to a page, or
 * two), and stands each dome on the middle of the cell that staging's layout would draw on the frame (the cells the
 * app hands it, src/app/main.tsx `placesFor`). So Short's cells are that staging's: as many to a page, each with its
 * middle on that cell's middle, under its own dome. Before, Short laid three cells of its own 187 px apart under
 * five domes, and a name stood under another place's weather. The type keeps Short's size, so a cell is as wide as
 * the domes stand apart less `room`, at most `width`, and is held inside the frame's margin; the name has its row to
 * itself and the temperature leads the third. START: no picture gives Short's cells (SCREENS 21).
 */
const SHORT_CELL = { width: 166, room: 12, over: 100 };
function shortCell(frame: ScreenProps['frame'], as: Staging, i: number): { x: number; y: number; width: number; space: 'frame' } {
  const staged = frameLayout(frame.W, frame.H, frame.insets, null, as);
  const edges = CELLS[as].edges;
  const edge = edges[i % edges.length]!;
  const apart = (edges[1]![0] - edges[0]![0]) * staged.s;
  const width = Math.max(1, Math.min(SHORT_CELL.width * frame.s, apart - SHORT_CELL.room * frame.s));
  const left = staged.x((edge[0] + edge[1]) / 2) - width / 2;
  return { x: Math.min(Math.max(frame.margin, left), Math.max(frame.margin, frame.W - frame.margin - width)), y: frame.H - SHORT_CELL.over, width: width / frame.s, space: 'frame' };
}

/**
 * How far over the cells' tops a finger's swipe is taken, reference px: the band the near domes stand in.
 * START: no page of the kit gives the band; on iPhone it reaches up to y 416, where the far row stood before D79.
 */
const SWIPE_OVER: Record<Size, number> = { desktop: 190, ipad: 190, iphone: 269 };
/** The same on the Short layout, px of the frame over the cells' tops. START. */
const SWIPE_OVER_SHORT = 80;

/**
 * R35, the word "Edit": its right edge from the headline block's left edge and its middle under the block's top,
 * reference px. START: SCREENS gives "the right end of the headline block's first line" and no width for the block.
 */
const EDIT: Record<Size, { x: number; y: number }> = { desktop: { x: 320, y: 14 }, ipad: { x: 320, y: 14 }, iphone: { x: 293, y: 11 } };
/** The headline as a control (R34) ends this far before the word's right edge, so the two targets keep 8 px. */
const EDIT_ROOM = 52;
/** The least room between the headline's line and the word after it, reference px: the room two targets keep. */
export const EDIT_CLEAR = 8;
/**
 * The text size the headline and the word after it are set at on a phone, where the word ("Edit", or "Done" while
 * the cells are edited) stands at the right end of the headline's line (R44). FOUND Dec 14, 2026 by the frame seat
 * on a phone 320 wide at the text size 1.3: the headline ran under the word. MEASURED there on main: at the text
 * size 1 the two stand 8.8 px apart, so the line has no room for either to grow alone; the two take one size.
 * `editX`: the word's right edge from the block's left edge, reference px. Their widths are the title's measure
 * at the text size 1, which is the wider side at a larger one. f where the line ends `EDIT_CLEAR` before the
 * word; else the largest factor at which it does, never under 1 (`textSizeIn`).
 */
export function headlineGrow(headline: string | undefined, word: string, editX: number, layout: ScreenProps['frame']['layout'], f: number): number {
  if (!headline) return f;
  return textSizeIn(titleWidth(headline, roleSize('title', layout), PICTURE_TRACKING_EM.title) + titleWidth(word, roleSize('rowWord', layout)), editX - EDIT_CLEAR, f);
}
/**
 * The one text size of the headline block on a phone: the headline's own (`headlineGrow`), or lower where a line
 * under it would not end `EDIT_CLEAR` before the search button (`room`, reference px from the block's left edge).
 * FOUND Dec 15, 2026 at 320 x 640 at the text size 1.3: "Rain ends in Denver by 10 PM." ran under the search button,
 * and with the headline alone held it stood no larger than the line under it. The block grows as one.
 */
export function headGrow(titleGrow: number, lines: readonly string[], room: number, layout: ScreenProps['frame']['layout'], f: number): number {
  return Math.min(titleGrow, textSizeIn(Math.max(0, ...lines.map((line) => roleWide(line, 'body', layout))), room, f));
}
/**
 * Desktop and iPad: how far each half of the tab pill grows for 1 of text size, reference px. MEASURED Dec 15, 2026
 * on live pages: the pill 243.8 px wide at the text size 1, 259.6 at 1.15 and 275.2 at 1.3 (1408 x 792 and
 * 1194 x 834; 0.857 of each at 1024 x 768). Its three words grow (111.9 px of advance at the text size 1) and
 * its padding does not; half of the words' advance, taken up.
 */
export const TAB_PILL_HALF_GROWS = 56;
/**
 * Desktop and iPad: the room of a line under the headline, reference px from the block's left edge, where the
 * line stands at the tab pill's height (R44). FOUND Dec 15, 2026 at the text size 1.3: "Rain ends in Denver by
 * 10 PM. Quiet elsewhere." ran 17.8 px under the pill's left end at 1024 x 768 and 15.6 px at 1194 x 834.
 * `pillX`: the pill's middle from the block's left edge. The line ends `EDIT_CLEAR` before the pill as it stands at f.
 */
export function pillRoom(pillX: number, f: number): number {
  return pillX - TAB_PILL_HALF - TAB_PILL_HALF_GROWS * (f - 1) - EDIT_CLEAR;
}
/**
 * The lines under the headline, each in its room at the text size 1, reference px: `first` for the line at the
 * height of the control on its right (the search button on a phone, the tab pill on Desktop and iPad), `rest` for
 * the lines under it. A line wider than its room is broken in two at a space: the first part in the room, the two
 * as near in width as that leaves. A line with no such space stands whole. FOUND Dec 15, 2026 at the text size 1
 * with a long place name: "Rain ends in Rancho Santa Margarita by 10 PM. Quiet elsewhere." ran 24.9 px under the
 * tab pill at 1194 x 834, and its first sentence 3.9 px under the search button at 393 x 852.
 */
export function linesInRoom(lines: readonly string[], first: number, rest: number, layout: ScreenProps['frame']['layout']): string[] {
  const wide = (line: string): number => roleWide(line, 'body', layout);
  const out: string[] = [];
  for (const line of lines) {
    const room = out.length === 0 ? first : rest;
    let best: [string, string] | null = null;
    if (wide(line) > room) {
      for (let i = line.indexOf(' '); i > 0; i = line.indexOf(' ', i + 1)) {
        const cut: [string, string] = [line.slice(0, i), line.slice(i + 1)];
        if (wide(cut[0]) > room) break;
        if (best === null || Math.max(wide(cut[0]), wide(cut[1])) <= Math.max(wide(best[0]), wide(best[1]))) best = cut;
      }
    }
    out.push(...(best ?? [line]));
  }
  return out;
}
/** iPhone: the clear room between the word's right edge and the search button, reference px (the button's left edge at 329, the word's right edge at 313). */
const EDIT_BEFORE_BUTTON = 16;
/** The remove button of R35: 44 px wide and round, its middle this far inside the cell's right edge and over its top, reference px. START for the place over the top. */
const REMOVE = { size: 44, in: 22, over: 8 };
/** How far a pointer may travel on a cell and still not drag it, px. START. */
const DRAG_SLOP = 8;

/** The pages of Places: the page shown, counted from 0, how many there are, and the call that shows another. */
interface Turn {
  s: number;
  page: number;
  pages: number;
  onPage: (page: number) => void;
}

/**
 * A finger's sideways swipe that starts inside this band changes page (R33); a mouse does not swipe. The band
 * lies under the cells, and a cell is a control whose own target takes the finger first, so the band listens on
 * the page and takes every touch that starts inside its box, on a cell or between them.
 */
function Swipe({ turn, props }: { turn: Turn; props: ScreenProps }) {
  // In edit state a finger on a cell drags the cell, so the page does not turn under it.
  const fixed = props.address.editing;
  const swipe = usePageSwipe(turn.s, turn.page, fixed ? 1 : turn.pages, turn.onPage);
  const band = useRef<HTMLSpanElement | null>(null);
  const latest = useRef(swipe);
  latest.current = swipe;
  useEffect(() => {
    const page = band.current?.ownerDocument;
    if (!page) return undefined;
    const inside = (x: number, y: number): boolean => {
      const box = band.current?.getBoundingClientRect();
      return Boolean(box) && x >= box!.left && x <= box!.right && y >= box!.top && y <= box!.bottom;
    };
    // A finger: the touch's own events, which go on to the lift even where the browser takes the move for a scroll.
    const finger = (event: TouchEvent) => {
      const touch = event.changedTouches[0];
      return touch ? { pointerType: 'touch', pointerId: touch.identifier, clientX: touch.clientX, clientY: touch.clientY } : null;
    };
    const touchDown = (event: TouchEvent) => {
      const at = finger(event);
      if (at && event.touches.length === 1 && inside(at.clientX, at.clientY)) latest.current.onPointerDown(at as never);
      else latest.current.onPointerCancel();
    };
    const touchUp = (event: TouchEvent) => {
      const at = finger(event);
      if (at) latest.current.onPointerUp(at as never);
    };
    // A pen has no touch events: its pointer events are read.
    const penDown = (event: PointerEvent) => {
      if (event.pointerType === 'pen' && inside(event.clientX, event.clientY)) latest.current.onPointerDown(event as never);
    };
    const penUp = (event: PointerEvent) => {
      if (event.pointerType === 'pen') latest.current.onPointerUp(event as never);
    };
    const cancel = () => latest.current.onPointerCancel();
    page.addEventListener('touchstart', touchDown, { passive: true });
    page.addEventListener('touchend', touchUp);
    page.addEventListener('touchcancel', cancel);
    page.addEventListener('pointerdown', penDown);
    page.addEventListener('pointerup', penUp);
    return () => {
      page.removeEventListener('touchstart', touchDown);
      page.removeEventListener('touchend', touchUp);
      page.removeEventListener('touchcancel', cancel);
      page.removeEventListener('pointerdown', penDown);
      page.removeEventListener('pointerup', penUp);
    };
  }, []);
  return <span ref={band} data-swipe="" style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }} />;
}

/** What the edit state needs of the screen, read fresh at each key and each drag. */
interface EditView {
  props: ScreenProps;
  /** The saved places in saved order, and how many at the front cannot be moved or removed (the current place, R33). */
  ids: readonly string[];
  held: number;
  /** The index of the first cell shown. */
  first: number;
}

const cellOf = (element: Element | null): { id: string; part: HTMLElement } | null => {
  const part = element?.closest<HTMLElement>('[data-part^="cell:"]') ?? null;
  return part ? { id: part.dataset.part!.slice('cell:'.length), part } : null;
};

/**
 * The keys of a cell in edit state (R35): Delete removes it, Alt with Left or Right moves it one place. The
 * first `held` cells (the current place) are neither removed nor moved, and nothing goes before them. Null:
 * the key is not one of these; 'none': it is, and there is nothing to do.
 */
export function editKey(key: string, alt: boolean, id: string, ids: readonly string[], held: number, repeat = false): { act: 'remove' } | { act: 'move'; index: number } | 'none' | null {
  const at = ids.indexOf(id);
  if (at < 0 || at < held) return null;
  if (key === 'Delete') return repeat ? 'none' : { act: 'remove' };
  if (alt && (key === 'ArrowLeft' || key === 'ArrowRight')) {
    const to = at + (key === 'ArrowRight' ? 1 : -1);
    return to >= held && to < ids.length ? { act: 'move', index: to } : 'none';
  }
  return null;
}

/**
 * The word "Edit", "Done" in edit state (R35). In edit state it also reads the keys and the drags of the cells:
 * Delete removes the cell in focus, Alt with Left or Right moves it, a cell dragged sideways goes to where it is
 * let go, and a tap on a cell opens nothing.
 */
function EditWord({ view, grow, f }: { view: EditView; grow: number; f: number }) {
  const on = view.props.address.editing;
  const latest = useRef(view);
  latest.current = view;
  useEffect(() => {
    if (!on) return undefined;
    const page = document;
    const movable = (id: string): boolean => latest.current.ids.indexOf(id) >= latest.current.held;
    const key = (event: KeyboardEvent) => {
      const cell = cellOf(page.activeElement);
      if (!cell) return;
      const { props, ids, held } = latest.current;
    const asked = editKey(event.key, event.altKey, cell.id, ids, held, event.repeat);
      if (asked === null) return;
      if (asked !== 'none' && asked.act === 'remove') props.nav.removePlace(cell.id);
      else if (asked !== 'none') props.nav.movePlace(cell.id, asked.index);
      event.preventDefault();
      if (event.key !== 'Delete') event.stopPropagation();
    };
    let drag: { id: string; part: HTMLElement; pointer: number; x: number; moved: boolean } | null = null;
    const down = (event: PointerEvent) => {
      const cell = event.target instanceof Element ? cellOf(event.target) : null;
      drag = cell && movable(cell.id) ? { ...cell, pointer: event.pointerId, x: event.clientX, moved: false } : null;
    };
    const move = (event: PointerEvent) => {
      if (!drag || drag.pointer !== event.pointerId) return;
      const by = event.clientX - drag.x;
      if (!drag.moved && Math.abs(by) < DRAG_SLOP) return;
      drag.moved = true;
      drag.part.style.translate = `${by}px 0`;
      drag.part.style.zIndex = '1';
    };
    const drop = (event: PointerEvent, lifted: boolean) => {
      if (!drag || drag.pointer !== event.pointerId) return;
      const { id, part, moved } = drag;
      drag = null;
      if (!moved) return;
      const middle = (box: DOMRect): number => box.left + box.width / 2;
      const mine = middle(part.getBoundingClientRect());
      part.style.translate = '';
      part.style.zIndex = '';
      if (!lifted) return;
      // Where it is let go: after every other cell of the page whose middle lies to its left.
      const others = Array.from(page.querySelectorAll<HTMLElement>('[data-part^="cell:"]')).filter((other) => other !== part);
      const to = Math.max(latest.current.held, latest.current.first + others.filter((other) => middle(other.getBoundingClientRect()) < mine).length);
      if (to !== latest.current.ids.indexOf(id)) latest.current.props.nav.movePlace(id, to);
    };
    const up = (event: PointerEvent) => drop(event, true);
    const cancel = (event: PointerEvent) => drop(event, false);
    // A cell opens nothing while Places is edited: its click ends here, before the control hears it.
    const click = (event: MouseEvent) => {
      if (event.target instanceof Element && cellOf(event.target)) {
        event.stopPropagation();
        event.preventDefault();
      }
    };
    page.addEventListener('keydown', key, true);
    page.addEventListener('pointerdown', down, true);
    page.addEventListener('pointermove', move, true);
    page.addEventListener('pointerup', up, true);
    page.addEventListener('pointercancel', cancel, true);
    page.addEventListener('click', click, true);
    return () => {
      page.removeEventListener('keydown', key, true);
      page.removeEventListener('pointerdown', down, true);
      page.removeEventListener('pointermove', move, true);
      page.removeEventListener('pointerup', up, true);
      page.removeEventListener('pointercancel', cancel, true);
      page.removeEventListener('click', click, true);
    };
  }, [on]);
  return (
    <>
      {on ? <style>{'[data-part^="cell:"] { touch-action: none; } [data-part^="cell:"] button { cursor: grab; }'}</style> : null}
      <Press part="edit" onPress={() => view.props.nav.setEditing(!on)} style={{ display: 'block' }}>
        <span data-edit={on ? 'on' : 'off'}><Held grow={grow} f={f}><T role="rowWord" lit>{on ? copy.action.done : copy.action.edit}</T></Held></span>
      </Press>
    </>
  );
}

/**
 * The round remove button of a cell, drawn only in edit state (R35). Its glass is the canvas's (`removePanels`); the
 * fill here is the page's own, the named fallback, which the frame sets to nothing where the canvas draws the glass.
 */
function Remove({ props, id, name, size }: { props: ScreenProps; id: string; name: string; size: number }) {
  if (!props.address.editing) return null;
  const stroke = size / 22;
  return (
    <Press glass part={`remove:${id}`} spoken={copy.readAloud.removePlace(name)} onPress={() => props.nav.removePlace(id)} style={{ display: 'block', width: size, height: size, borderRadius: size / 2, background: `var(--page-glass, ${FLAT.glass})`, boxShadow: `inset 0 0 0 ${Math.max(1, stroke)}px var(--page-edge, ${FLAT.edge})` }}>
      <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden="true" className={whiteAt(1).className} style={{ ...whiteAt(1).style, display: 'block' }}>
        <path d="M15 22 H29" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </Press>
  );
}

/** The small arrow that marks the current place. */
function Arrow({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" aria-hidden="true" className={whiteAt(1).className} style={{ ...whiteAt(1).style, display: 'block' }}>
      <path d="M9 1 L5.6 9 L4.6 5.4 L1 4.4 Z" fill="currentColor" />
    </svg>
  );
}

/** The room after a letter and after the high in "H 84° L 57°", in the line's own size: 3 and 9 px at 13 px, as Desktop 16 sets them. */
export const HIGH_LOW_GAP_EM = { letter: 3 / 13, pair: 9 / 13 };

/** A space of the written line, held to a width the font does not decide. */
function Gap({ em }: { em: number }) {
  return <span style={{ display: 'inline-block', width: `${em}em`, whiteSpace: 'pre' }}> </span>;
}

/** "H 84° L 57°" with the high set in white and heavy, as the cells draw it: the written line cut at its spaces. */
function HighLow({ high, low }: { high: Value; low: Value }) {
  const words = copy.highLow.short(high.text, low.text).split(' ');
  const lit = words.indexOf(high.text);
  return (
    <T role="secondLine" style={{ whiteSpace: 'pre' }}>
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 ? <Gap em={words[i - 1]!.length === 1 ? HIGH_LOW_GAP_EM.letter : HIGH_LOW_GAP_EM.pair} /> : null}
          {i === lit ? <span data-high="" className={whiteAt(1).className} style={{ ...whiteAt(1).style, fontWeight: 600 }}>{word}</span> : word}
        </Fragment>
      ))}
    </T>
  );
}

/** The width of "H 84° L 57°" as the cells draw it at the text size 1, reference px: its words and the room held between them. */
export function highLowWide(high: string, low: string, layout: ScreenProps['frame']['layout']): number {
  const size = roleSize('secondLine', layout);
  const words = copy.highLow.short(high, low).split(' ');
  return words.reduce((sum, word, i) => sum + typeWidth(word, size, word === high ? 600 : 500) + (i > 0 ? (words[i - 1]!.length === 1 ? HIGH_LOW_GAP_EM.letter : HIGH_LOW_GAP_EM.pair) * size : 0), 0);
}

/** The least room between the two pieces of type that share a row of a cell (the name and the temperature, the condition and the high and low), reference px. */
export const CELL_ROW_CLEAR = 8;

/** The words a cell sets side by side, as written. */
export interface CellWords { name: string; temp?: string; condition?: string; high?: string; low?: string }

/** How wide the two sides of each of a cell's two rows stand at the text size 1, reference px: the left piece and the right one. */
export function cellRows(words: CellWords, layout: ScreenProps['frame']['layout']): { name: [number, number]; third: [number, number] } {
  const size = roleSize('secondLine', layout);
  return {
    name: [roleWide(words.name, 'title', layout), roleWide(words.temp, 'title', layout)],
    third: [words.condition ? typeWidth(words.condition, size, 500) : 0, words.high !== undefined && words.low !== undefined ? highLowWide(words.high, words.low, layout) : 0],
  };
}

/**
 * The text size each of the two rows of a page's cells is set at (R44), one factor to a row for every cell of the
 * page, so that two cells side by side are set alike. FOUND Dec 13, 2026, on iPhone 393 x 852: "Partly cloudy" and
 * "H 82° L 57°" share 166 px with 21 px between them at the text size 1, touched at 1.15 and lay over one another at
 * 1.3; nothing held the row's size. A row whose two pieces at f leave `CELL_ROW_CLEAR` between them in the cell's
 * width keeps f; else the largest factor under f at which they do, never under 1 (`textSizeIn`).
 */
export function cellGrow(cells: readonly { words: CellWords; width: number }[], layout: ScreenProps['frame']['layout'], f: number): { name: number; third: number } {
  const held = (row: 'name' | 'third'): number =>
    Math.min(f, ...cells.map(({ words, width }) => {
      const [left, right] = cellRows(words, layout)[row];
      return left > 0 && right > 0 ? textSizeIn(left + right, width - CELL_ROW_CLEAR, f) : f;
    }));
  return { name: held('name'), third: held('third') };
}

/**
 * The most the left piece of a row may take at the row's factor, reference px, where it would else reach the right
 * piece (a long name beside its temperature at the text size 1, where no factor is left to give): it is cut there
 * with the mark of a cut line. `undefined` where the row holds both pieces, and the row is then drawn as before.
 * It is cut only where the two pieces would else stand nearer than `CELL_ROW_LEAST`: a row a little under
 * `CELL_ROW_CLEAR` at the text size 1 is the layout's own and stays whole (360 px wide: the longest made condition stands under 3 px
 * from its high and low, whole before this rule and whole under it), and a row held to its room is never cut by the rounding of
 * its own factor (SEEN Dec 13, 2026, on a still).
 */
export function cellCut(left: number, right: number, width: number, grow: number): number | undefined {
  if (left <= 0 || right <= 0) return undefined;
  if ((left + right) * grow + CELL_ROW_LEAST <= width) return undefined;
  return Math.max(0, width - CELL_ROW_CLEAR - right * grow);
}

/** The least room between a row's two pieces before the left one is cut, reference px: under it the two read as one word. */
export const CELL_ROW_LEAST = 2;

const CUT = { display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } as const;

/** A row of a cell at a text size held under the page's: its type reads the factor from here. Drawn bare where nothing is held. */
function Held({ grow, f, children }: { grow: number; f: number; children: ReactNode }) {
  return grow < f ? <span data-held-f="" style={{ display: 'contents', [TEXT_SIZE_VARIABLE]: grow } as CSSProperties}>{children}</span> : <>{children}</>;
}

/**
 * A cell of the iPhone layout, px of the frame (its width in reference px, as Short's is). R03: "Each block stays fixed to the
 * corner or edge it is nearest in the reference". The cells are nearest the foot: they keep their distance from it, as the tab
 * pill under them does, so on a frame lower than the reference they stand over the pill and not under the frame's foot (MEASURED
 * Dec 11, 2026, at 360 x 640: their first line at y 647). The left cell keeps the left margin and the right cell the right one;
 * on a frame narrower than the reference the two share the width the margins leave, the 21 px between them kept. On the
 * reference frame these are the kit's own numbers: (20, 685) and (207, 685), 166 px wide.
 */
export function phoneCell(frame: ScreenProps['frame'], i: number): { x: number; y: number; width: number; space: 'frame' } {
  const [left, right] = CELLS.iphone.edges as [readonly [number, number], readonly [number, number]];
  const gap = right[0] - left[1];
  const width = Math.min(left[1] - left[0], (frame.area.width - 2 * frame.margin) / frame.s / 2 - gap / 2);
  const x = i % 2 === 0 ? frame.area.x + frame.margin : frame.area.x + frame.area.width - frame.margin - width * frame.s;
  return { x, y: frame.y(CELLS.iphone.y, 'bottom'), width, space: 'frame' };
}

/** The words a place's cell sets side by side, from the place's own values; `null` with no name, where no cell is drawn. */
function cellWords(own: Values): CellWords | null {
  const name = own.get('place.name');
  if (!name) return null;
  return { name: name.text, temp: own.get('now.temp')?.text, condition: (own.get('now.condition_short') ?? own.get('now.condition'))?.text, high: own.get('day[0].high')?.text, low: own.get('day[0].low')?.text };
}

function cell(props: ScreenProps, id: string, own: Values, at: { x: number; y: number; width: number; space?: 'frame' }, size: Size, grow: { name: number; third: number; f: number }): ScreenPart | null {
  const { frame, nav } = props;
  const name = own.get('place.name');
  if (!name) return null;
  const time = own.get('place.time');
  const temp = own.get('now.temp');
  const condition = own.get('now.condition_short') ?? own.get('now.condition');
  const high = own.get('day[0].high');
  const low = own.get('day[0].low');
  const current = own.get('place.is_current')?.raw === true && props.state.name !== 'location-off' && props.state.name !== 'outside-us';
  const rows = ROWS[size];
  const width = at.width;
  // Short: a cell is as narrow as the domes stand apart, so the name keeps its row and the temperature leads the third.
  const narrow = frame.layout === 'short';
  const wide = cellRows(cellWords(own)!, frame.layout);
  const nameCut = cellCut(wide.name[0], wide.name[1], width, grow.name);
  const thirdCut = cellCut(wide.third[0], wide.third[1], width, grow.third);
  const type = narrow ? (
    <Box fill>
      {time ? (
        <Put frame={frame} y={rows.time}>
          <span style={{ display: 'flex', alignItems: 'center', gap: frame.px(7) }}>
            <T role="label">{time.text}</T>
            {current ? <Arrow size={frame.px(9)} /> : null}
          </span>
        </Put>
      ) : null}
      <Put frame={frame} y={rows.name}>
        <T role="title" style={{ display: 'block', maxWidth: frame.px(width), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name.text}</T>
      </Put>
      {temp || condition ? (
        <Put frame={frame} y={rows.third}>
          <T role="secondLine" style={{ display: 'block', maxWidth: frame.px(width), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {temp ? <span data-temp="" className={whiteAt(1).className} style={{ ...whiteAt(1).style, fontWeight: 600 }}>{temp.text}</span> : null}
            {temp && condition ? ' ' : null}
            {condition ? condition.text : null}
          </T>
        </Put>
      ) : null}
    </Box>
  ) : (
    <Box fill>
      {time ? (
        <Put frame={frame} y={rows.time}>
          <span style={{ display: 'flex', alignItems: 'center', gap: frame.px(7) }}>
            <T role="label">{time.text}</T>
            {current ? <Arrow size={frame.px(9)} /> : null}
          </span>
        </Put>
      ) : null}
      <Held grow={grow.name} f={grow.f}>
        <Put frame={frame} y={rows.name}><T role="title" style={nameCut !== undefined ? { ...CUT, maxWidth: frame.px(nameCut) } : undefined}>{name.text}</T></Put>
        {temp ? <Put frame={frame} x={width} y={rows.name} align="right"><T role="title" style={{ fontWeight: 400, letterSpacing: `${PLACES_TEMP_TRACKING_EM}em` }}>{temp.text}</T></Put> : null}
      </Held>
      <Held grow={grow.third} f={grow.f}>
        {condition ? <Put frame={frame} y={rows.third}><T role="secondLine" style={thirdCut !== undefined ? { ...CUT, maxWidth: frame.px(thirdCut) } : undefined}>{condition.text}</T></Put> : null}
        {high && low ? <Put frame={frame} x={width} y={rows.third} align="right"><HighLow high={high} low={low} /></Put> : null}
      </Held>
    </Box>
  );
  return {
    name: `cell:${id}`,
    group: 'cells',
    at: { x: at.x, y: at.y, width: at.space === 'frame' ? width * frame.s : width, height: at.space === 'frame' ? rows.height * frame.s : rows.height, space: at.space },
    // The place's time is a label, its name and temperature the title's white, its condition and its high and low the second line's.
    block: { limit: limitUnder(time ? 'label' : null, 'title', condition || (high && low) ? 'secondLine' : null) },
      press: () => nav.selectPlace(id),
    spoken: temp && condition && time ? copy.readAloud.dome(name.spoken, current, temp.spoken.replace(/\D+$/, ''), condition.text, time.spoken) : `${name.spoken}. ${copy.readAloud.opens(copy.screen.now)}`,
    content: type,
  };
}

function parts(props: ScreenProps): ScreenPart[] {
  const { frame, values, address, nav, state } = props;
  const layout = frame.layout;
  const size: Size = layout === 'desktop' || layout === 'ipad' ? layout : 'iphone';
  const inFrame = layout === 'short' || layout === 'glance';
  const s = frame.s;
  const head = HEAD[size];
  const said = state.slot === 'headline' || state.slot === 'line' ? state.words : [];
  const headline = state.slot === 'headline' && said.length > 0 ? null : state.bare ? undefined : values.get('places.headline');
  const written = said.length > 0 || state.bare ? undefined : values.get('places.line');
  const stated = state.slot === 'headline' ? said : [];
  // The control at the first line's height on its right, and the room before it at the text size 1 (`linesInRoom`).
  const button = layout === 'iphone' ? controlPlaces(frame, 'places', false).searchButton : null;
  const pill = layout === 'desktop' || layout === 'ipad' ? controlPlaces(frame, 'places', false).tabPill : null;
  const firstRoom = button ? (button.x - frame.area.x) / s - head.x - EDIT_CLEAR : pill ? pillRoom((pill.x - frame.area.x) / s - head.x, 1) : Infinity;
  const restRoom = button || pill ? frame.area.width / s - 2 * head.x : Infinity;
  const inRoom = (all: readonly string[]): string[] => linesInRoom(all, firstRoom, restRoom, layout);
  const under = state.slot === 'line' ? said : stated.slice(1);
  // Desktop and iPad: one line where it ends before the tab pill, else a sentence to a line as on a phone.
  const lines = written ? inRoom(size === 'iphone' || roleWide(written.text, 'body', layout) > firstRoom ? sentences(written.text) : [written.text]) : [];
  const storms = values.count('storm') > 0 && state.name !== 'no-storm' ? values.ids('storm') : [];
  const unit = inFrame ? s : 1;
  // The word "Edit", its right edge from the headline block's left edge, reference px. On an iPhone frame narrower than the
  // reference it keeps the reference's 16 px before the search button (MEASURED Dec 11, 2026, at 360 x 640: the word under the button).
  const editX = button ? Math.min(EDIT.iphone.x, (button.x - frame.area.x) / s - EDIT_BEFORE_BUTTON - head.x) : EDIT[size].x;
  // The cells: the saved places in saved order, a page at a time (R33).
  const ids = state.bare ? [] : values.ids('place');
  // R44: on a phone the headline keeps before the word "Edit", which stands wherever a place is saved (`headlineGrow`).
  const f = textSizeNow();
  // On Desktop and iPad the headline keeps before the word too, and a line under it before the tab pill (`pillRoom`); each takes its own size.
  const titleAlone = (button || pill) && ids.length > 0 ? headlineGrow(headline?.text ?? stated[0], address.editing ? copy.action.done : copy.action.edit, editX, layout, f) : f;
  const titleGrow = button ? headGrow(titleAlone, [...under, ...lines], (button.x - frame.area.x) / s - head.x - EDIT_CLEAR, layout, f) : titleAlone;
  const lineGrow = pill ? headGrow(f, [...under, ...lines], pillRoom((pill.x - frame.area.x) / s - head.x, f), layout, f) : titleGrow;
  const headUnder = Math.max(under.length, lines.length);
  const headWide = Math.max(roleWide(headline?.text ?? stated[0], 'title', layout), ...under.map((line) => roleWide(line, 'body', layout)), ...lines.map((line) => roleWide(line, 'body', layout)));
  const out: ScreenPart[] = [
    {
      name: 'headline',
      at: inFrame ? { x: frame.margin, y: frame.top + (layout === 'short' ? 56 : 0), space: 'frame' } : { x: head.x, y: head.y },
      title: true,
      // The box of its type, for the scene's shade (`block`, contract.ts): the headline's line and the lines under it, from 3 px over.
      block: headWide > 0 ? { y: -3 * unit, width: headWide * unit, height: (3 + (headUnder > 0 ? head.line + (headUnder - 1) * head.step + roleHigh('body', layout) : roleHigh('title', layout))) * unit, limit: limitUnder(headline || stated.length > 0 ? 'title' : null, headUnder > 0 ? 'body' : null) } : false,
      content: (
        <Box>
          {headline ? <Put frame={frame} y={0}><Held grow={titleGrow} f={f}><T role="title" heading>{headline.text}</T></Held></Put> : stated.length > 0 ? null : <Unseen>{copy.screen.places}</Unseen>}
          {stated.slice(0, 1).map((line) => (
            <Put key={line} frame={frame} y={0}><span data-state-words="headline" style={{ display: 'block' }}><Held grow={titleGrow} f={f}><T role="title" heading>{line}</T></Held></span></Put>
          ))}
          {under.map((line, i) => (
            <Put key={line} frame={frame} y={head.line + i * head.step}><Held grow={lineGrow} f={f}><StateWords slot={state.slot!} role="body">{line}</StateWords></Held></Put>
          ))}
          {lines.map((line, i) => (
            <Put key={line} frame={frame} y={head.line + i * head.step}><Held grow={lineGrow} f={f}><T role="body">{line}</T></Held></Put>
          ))}
        </Box>
      ),
    },
  ];
  if (layout === 'glance') return out;
  // With a storm on the map the headline opens it (R34): the control lies over the headline, which stays the title.
  if (headline && storms.length > 0) {
    out.push({
      name: 'own:storm',
      at: inFrame ? { x: frame.margin, y: frame.top + 56, width: (EDIT.iphone.x - EDIT_ROOM) * s, height: 44 * s, space: 'frame' } : { x: head.x, y: head.y - 10, width: editX - EDIT_ROOM, height: 44 },
      // A touch area over the headline: it holds no type of its own.
      block: false,
      press: () => nav.go('storm', { storm: storms[0] }),
      spoken: `${headline.spoken} ${copy.readAloud.opens(copy.screen.storm)}`,
      content: <Box fill />,
    });
  }

  // Short: the stage's own page (the nearest of the three's), so a cell and its dome are one place's.
  const staged = layout === 'short' ? stagingNear(frame.W, frame.H) : null;
  const per = staged ? PER_PAGE[staged] : PER_PAGE[size];
  const pages = Math.max(1, Math.ceil(ids.length / per));
  const page = Math.min(Math.max(1, address.page ?? 1), pages);
  const shown = ids.slice((page - 1) * per, page * per);
  // A page change stays on Places and leaves no step in the browser's history, as a drag of the map leaves none.
  const onPage = (to: number) => nav.set({ page: to + 1 }, 'replace');
  const turn: Turn | null = pages > 1 ? { s, page: page - 1, pages, onPage } : null;
  const grid = CELLS[size];
  if (turn) {
    // Under the cells, over the band the domes stand in: a swipe that starts on a dome or on a cell turns the page.
    out.push({
      name: 'own:pages',
      at: inFrame
        ? { x: frame.area.x, y: frame.H - SHORT_CELL.over - SWIPE_OVER_SHORT, width: frame.area.width, height: SWIPE_OVER_SHORT + ROWS[size].height * s, space: 'frame' }
        : { x: frame.area.x, y: frame.y(grid.y - SWIPE_OVER[size], layout === 'iphone' ? 'bottom' : 'top'), width: frame.area.width, height: (SWIPE_OVER[size] + ROWS[size].height) * s, space: 'frame' },
      content: <Swipe turn={turn} props={props} />,
    });
  }
  const valuesOf = (id: string): Values | undefined => values.of?.(id) ?? (id === address.place || ids.length === 1 ? values : undefined);
  // The current place is always the first cell and cannot be removed (R33): it is not moved either, and nothing goes before it.
  const held = ids.length > 0 && valuesOf(ids[0]!)?.get('place.is_current')?.raw === true && state.name !== 'location-off' && state.name !== 'outside-us' ? 1 : 0;
  if (ids.length > 0) {
    // R35: the word "Edit" at the right end of the headline block's first line.
    out.push({
      name: 'own:edit',
      at: inFrame ? { x: frame.margin + EDIT.iphone.x * s, y: frame.top + 56 + EDIT.iphone.y * s, space: 'frame', hang: ['right', 'middle'] } : { x: head.x + editX, y: head.y + EDIT[size].y, hang: ['right', 'middle'] },
      // One word of the row word's type, the longer of its two words.
      block: { width: Math.max(roleWide(copy.action.edit, 'rowWord', layout), roleWide(copy.action.done, 'rowWord', layout)) * unit, height: roleHigh('rowWord', layout) * unit },
      content: <EditWord view={{ props, ids, held, first: (page - 1) * per }} grow={titleGrow} f={f} />,
    });
  }
  const cellAt = (i: number): { x: number; y: number; width: number; space?: 'frame' } => {
    const edge = grid.edges[i % grid.edges.length]!;
    return staged ? shortCell(frame, staged, i) : layout === 'iphone' ? phoneCell(frame, i) : { x: edge[0], y: grid.y, width: edge[1] - edge[0] };
  };
  // R44: one text size to each of the cells' two rows on the page, the largest at which every cell's row holds its two pieces.
  const grow = { ...cellGrow(shown.flatMap((id, i) => { const words = valuesOf(id) ? cellWords(valuesOf(id)!) : null; return words ? [{ words, width: cellAt(i).width }] : []; }), layout, f), f };
  shown.forEach((id, i) => {
    const own = valuesOf(id);
    if (!own) return;
    const at = cellAt(i);
    const made = cell(props, id, own, at, size, grow);
    if (!made) return;
    out.push(made);
    if (ids.indexOf(id) < held) return;
    // The remove button at the cell's top right, drawn in edit state only (R35).
    const k = at.space === 'frame' ? s : 1;
    out.push({
      name: `own:remove:${id}`,
      at: { x: at.x + (at.width - REMOVE.in) * k, y: at.y - REMOVE.over * k, space: at.space, hang: ['centre', 'middle'] },
      // A drawn button, in edit state only: no type.
      block: false,
      content: <Remove props={props} id={id} name={own.get('place.name')?.spoken ?? id} size={REMOVE.size * s} />,
    });
  });

  const footY = layout === 'short' ? frame.H - Math.max(20, frame.foot + 8) : frame.y(FOOT[size], 'bottom');
  if (pages > 1) {
    // The page dots (R33, D66): one control of the frame's, read aloud by the copy's words.
    out.push({
      name: 'own:dots',
      at: { x: frame.area.x + frame.area.width / 2, y: footY, space: 'frame', hang: ['centre', 'middle'] },
      // Drawn dots: no type.
      block: false,
      content: <PageDots s={s} count={pages} page={page - 1} spoken={copy.readAloud.pageOf(page, pages)} onPage={onPage} />,
    });
  }
  out.push({
    name: 'own:sources',
    at: { x: frame.area.x + frame.area.width - frame.margin, y: footY, space: 'frame', hang: ['right', 'middle'] },
    press: () => nav.go('sources'),
    spoken: copy.readAloud.sourcesLink,
    role: 'link',
    block: { width: roleWide(copy.sources, 'secondLine', layout) * s, height: roleHigh('secondLine', layout) * s, limit: limitUnder('secondLine') },
    content: <T role="secondLine">{copy.sources}</T>,
  });
  return out;
}

/**
 * The glass of the remove buttons, for the canvas (`screenPanels`, icons.ts): one round panel under each button of
 * the cells in view, in edit state only, where and as large as the page draws the button (the part's own place, so
 * one arithmetic places both). Named as its part is, so a move of the parts moves the glass with them.
 */
export function removePanels(props: ScreenProps): InterfacePanel[] {
  if (!props.address.editing) return [];
  const { frame } = props;
  const size = REMOVE.size * frame.s;
  const phase = partShown(props.move ?? null, props.address);
  return parts(props)
    .filter((part) => part.name.startsWith('own:remove:'))
    .map((part) => {
      const inFrame = part.at.space === 'frame';
      const x = inFrame ? part.at.x : frame.x(part.at.x);
      const y = inFrame ? part.at.y : frame.y(part.at.y);
      return { id: part.name, rect: { x: x - size / 2, y: y - size / 2, width: size, height: size }, radius: size / 2, kind: 'glass' as const, brightness: 1, state: 'rest', phase };
    });
}

const places: ScreenDefinition = {
  route: 'places',
  title: copy.tab.places,
  standIn: false,
  parts,
};

export default moved(places);
