// A step of layout's slide (fault 305, way 1; MOTION 12.12): through a size-to-size move the type and the glass of
// the layout arrived at travel from where the layout left had them, at its scale, by the move's own word, so the
// interface moves with the picture and does not stand at its rest places from the move's first frame.
//
// One rule for the page and the canvas (SCREENS.md R05): a part both layouts have (by its name) keeps its identity
// and travels, drawn as the new layout draws it, shifted and scaled about its own top left; one the new layout has
// alone comes in at its place, late in the move's second half. What the old layout had alone goes with the old
// layout, at the step.
//
// Where the layout left would be drawn under the floor of SCREENS.md line 52 (or over its inverse) nothing travels:
// the place, the hero, the tab pill and the search control stand whole in the new layout from the first frame, and
// the rest comes in as a new part does.
//
// From iPhone, where the slide fits, two things stand in the new layout from the first frame and the rest travels:
// the tab pill, which is at the foot there (its way would be the frame's height, a step of over 40 px a frame),
// and the four readings, a column of rows there and a grid of cells elsewhere (drawn on each other on the way).

import { BACK_TREE } from '../../app/store';
import { controlPlaces } from '../controls/places';
import { PLATE_SPREAD, RING_GONE_BY_SHARE } from '../../scenes/now/settings';
import { settle, swell } from '../../motion';
import { frameLayout, type FrameLayout, type LayoutName } from '../layout/layout';
import { listedHours } from '../screens/now/desktop';
import { HOUR_ROW } from '../screens/now/hourWords';
import { ringSeen } from '../screens/now/ringSeen';
import type { ScreenPart, ScreenProps } from '../screens/contract';
import { blockClock, furniture, gridAndColumn, ringAndList, rowOf, type BlockClock } from './clocks';
import { placeStyle } from './PartView';
import type { InterfaceIcon, InterfacePanel, InterfacePanels, PanelRect } from './panels';

/** The slide the frame drawn is in: the layout left, how far the move's word has come (`place`) and its share. */
export interface SlideNow { from: LayoutName; way: number; share: number; ring?: { x: number; y: number; r: number } | null; /** The middles of the week row's plates as the world stages them in this frame, CSS px across. */ week?: readonly (number | null)[] }

/** One part's pose: a shift in px of the frame and a scale about `at`, its top left at rest; `shown` is how much of it is seen. */
export interface Slid { x: number; y: number; k: number; shown: number; at: readonly [number, number]; /** How much of the part's icons of the canvas is seen, where it is not `shown`. */ icon?: number }

/** The pose of a part of the layout in view, by its name; null where it has none. */
export type Slide = ((name: string) => Slid | null) & { olds: Old[]; left: ScreenProps | null; was: (name: string) => Shift | null };

/** Where an icon of the layout left stands now, from its place there, and how much of it is seen. */
export interface Shift { x: number; y: number; shown: number }

/** A part drawn in the form it left, in the frame it left (ported by name from b8405dff; no mask). */
export interface Old { part: ScreenPart; frame: FrameLayout; slid: Slid }

/** The shared controls' parts by the places they stand in. */
const CONTROLS = [['tabPill', 'tab-pill'], ['searchField', 'search-field'], ['searchButton', 'search-field'], ['backPill', 'back-pill'], ['cancel', 'own:cancel'], ['bottomRow', 'bottom-row']] as const;

const clamp = (n: number): number => Math.min(1, Math.max(0, n));

/** SCREENS.md line 52: the lowest scale a layout is drawn at. */
const SCALE_FLOOR = 0.78;
/** The parts that stand whole where the slide would begin too small. */
const STAND = ['place', 'hero', 'tab-pill', 'search-field'];

function anchors(props: ScreenProps, parts: readonly ScreenPart[], wide: Map<string, number>): Map<string, readonly [number, number]> {
  const { frame, address } = props;
  const at = new Map<string, readonly [number, number]>();
  const places = controlPlaces(frame, address.route, (BACK_TREE[address.route] ?? null) !== null);
  for (const [place, name] of CONTROLS) {
    const box = places[place];
    if (box) at.set(name, [box.x, box.y]);
  }
  for (const part of parts) {
    const placed = placeStyle(part.at, frame);
    at.set(part.name, [Number(placed.left), Number(placed.top)]);
    if (placed.width !== undefined) wide.set(part.name, Number(placed.width));
  }
  return at;
}

/** The slide of one frame, or null where none runs or the layout left is the one in view. */
export function slideOf(props: ScreenProps, partsOf: (props: ScreenProps) => ScreenPart[], now: SlideNow | null): Slide | null {
  const { frame } = props;
  if (now === null || now.from === frame.layout) return null;
  const from: ScreenProps = { ...props, frame: frameLayout(frame.W, frame.H, frame.insets, null, now.from) };
  const parts = partsOf(props);
  const left0 = partsOf(from);
  const wideHere = new Map<string, number>();
  const was = anchors(from, left0, new Map()), here = anchors(props, parts, wideHere);
  // A part that wears its own eased sizes (contract.ts, `sized`) is shifted and never scaled.
  const sized = new Set<string>(parts.filter((part) => part.sized).map((part) => part.name));
  const left = 1 - now.way;
  // LAB FL (row 340): where the layout left would be drawn under the floor the ride's start is held at the floor, not dropped.
  const begins = Math.min(1 / SCALE_FLOOR, Math.max(SCALE_FLOOR, from.frame.s / frame.s));
  const k = begins * left + now.way;
  const fits = begins >= SCALE_FLOOR && begins <= 1 / SCALE_FLOOR;
  // From iPhone and to it the tab pill stands (see the head of this file), and a reading that does not wear its own sizes.
  // LAB P (row 340): between iPad and iPhone a reading that does (the type's block) is carried from its old corner on its own clock.
  const column = gridAndColumn(now.from, frame.layout);
  const stands = (name: string): boolean => (now.from === 'iphone' || frame.layout === 'iphone') && (name.startsWith('tab-p') || (name.startsWith('reading') && !(column && sized.has(name))));
  // What comes in does so over the move's last quarter: by then the picture under it has under a sixth of its way left.
  const shown = clamp(now.share * 4 - 3);
  // LAB D (row 340, INTERIM, iPad to Desktop and back; the clocks are clocks.ts): an hour the ring and the list both
  // have is ONE block: the ring's stack on the ring as the world stages it (`now.ring`: the marks' middle and reach),
  // then it flies to its row and opens there; back, its row closes, then it flies to the ring. An hour the list has
  // not (and the word NOW) rides the ring and is there as much as the ring is (MEASURED on tree 35: 1 to 0 over the
  // move's second quarter; 0 to 1 over its third on the way back). The readings go first, on an arc.
  const pair = fits && ringAndList(now.from, frame.layout);
  const up = pair && frame.layout === 'desktop', down = pair && !up;
  const listed = pair ? listedHours(props.values) : [];
  const clock = (name: string): BlockClock => blockClock(now.from, frame.layout, name, now.share, now.way, listed);
  const RING = /^(hour:|own:(now-mark|ring))/, LIST = /^own:(hours|trace)/;
  const seen = up ? ringSeen(from.frame) : down ? ringSeen(frame) : null;
  const ringK = seen && now.ring ? now.ring.r / seen.radiusPx : 1;
  /** A point of the ring's layout, where the ring as drawn carries it. */
  const onRing = (at: readonly [number, number]): readonly [number, number] => (seen && now.ring ? [now.ring.x + ringK * (at[0] - seen.x), now.ring.y + ringK * (at[1] - seen.y)] : at);
  // The ring as the stage thins it (its cell A2; settings.ts, `RING_GONE_BY_SHARE`): whole at its own layout's rest, gone that share of the move's time from it.
  const ringShown = clamp(1 - swell(up ? now.share : 1 - now.share) / swell(RING_GONE_BY_SHARE));
  const listShown = furniture(up ? now.share : 1 - now.share);
  const gap = (a: string, b: string, i: 0 | 1): number => { const w0 = was.get(a), w1 = was.get(b), h0 = here.get(a), h1 = here.get(b); return w0 && w1 && h0 && h1 && h1[i] !== h0[i] ? (w1[i] - w0[i]) / (h1[i] - h0[i]) : begins; };
  const small = Math.min(begins, gap('reading:wind', 'reading:humidity', 0), gap('reading:wind', 'reading:pressure', 1));
  const olds: Old[] = [];
  if (pair) for (const part of left0) {
    const at = was.get(part.name);
    if (!at || here.has(part.name) || !(up ? RING : LIST).test(part.name)) continue;
    const to = up ? onRing(at) : at;
    olds.push({ part: { ...part, name: `was:${part.name}` as ScreenPart['name'] }, frame: from.frame, slid: { x: to[0] - at[0], y: to[1] - at[1], k: 1, shown: up ? ringShown : listShown, at } });
  }
  // LAB W (row 340): between iPad and iPhone a day's words stand over their plate as the world stages it in this frame
  // (`now.week`), not on the straight line between the two layouts' columns: the plates' row, drawn in by the spread the
  // plates have over the words (the stage's `PLATE_SPREAD`), and the middle of the day's words on it. Up and down it rides the move's word.
  const week = column && now.week?.length === 7 && now.week.every((x) => x !== null) ? (now.week as number[]) : null;
  const spread = PLATE_SPREAD[now.from === 'iphone' ? 'iphone' : 'ipad'] * left + PLATE_SPREAD[frame.layout === 'iphone' ? 'iphone' : 'ipad'] * now.way;
  const overPlate = (name: string): number | null => {
    const day = /^day:(\d)$/.exec(name), wide = wideHere.get(name);
    if (!week || !day || wide === undefined) return null;
    // The day's words are set about the middle of the box the layout in view gives it, through the whole move (MEASURED on the type's block).
    const middle = (week[0] + week[6]) / 2;
    return middle + (week[Number(day[1])] - middle) / spread - wide / 2;
  };
  const pose = (name: string): Slid | null => {
    const at = here.get(name);
    if (!at) return null;
    const before = was.get(name);
    if (pair && before && rowOf(name, listed) !== null) {
      // The share of the way from the ring to the list: sideways by swell, up or down by settle, the same way both ways.
      const travel = clock(name).travel, toList = up ? travel : 1 - travel;
      // The point the part is placed by: Desktop's row by its corner, the ring's stack by its hang point, `HOUR_ROW.hang` right of that corner (hourWords.tsx).
      const hung = onRing(up ? before : at);
      const ring = up ? [hung[0] - HOUR_ROW.hang * frame.s, hung[1]] : hung;
      const list = up ? at : [before[0] + HOUR_ROW.hang * from.frame.s, before[1]];
      return { x: ring[0] + (list[0] - ring[0]) * swell(toList) - at[0], y: ring[1] + (list[1] - ring[1]) * settle(toList) - at[1], k: 1, shown: 1, icon: clamp(2 * toList), at };
    }
    if (up && LIST.test(name)) return { x: 0, y: 0, k: 1, shown: listShown, at };
    if (down && RING.test(name)) { const to = onRing(at); return { x: to[0] - at[0], y: to[1] - at[1], k: 1, shown: ringShown, at }; }
    if (pair && before && name.startsWith('reading:')) {
      // The share of the way from iPad's place to Desktop's: the same arc both ways.
      const travel = clock(name).travel, toDesk = up ? travel : 1 - travel;
      const ipad = up ? before : at, desk = up ? at : before;
      const grown = up ? swell(travel) : 1 - swell(1 - travel);
      return { x: ipad[0] + (desk[0] - ipad[0]) * swell(toDesk) - at[0], y: ipad[1] + (desk[1] - ipad[1]) * settle(toDesk) - at[1], k: sized.has(name) ? 1 : small * (1 - grown) + grown, shown: 1, icon: up ? clamp(2 * travel - 1) : 1, at };
    }
    const rest = column && name.startsWith('reading') ? 1 - clock(name).travel : left;
    const plate = overPlate(name);
    return before && fits && !stands(name) ? { x: plate === null ? (before[0] - at[0]) * rest : plate - at[0], y: (before[1] - at[1]) * rest, k: sized.has(name) ? 1 : k, shown: 1, at } : { x: 0, y: 0, k: 1, shown: before && (fits || STAND.includes(name)) ? 1 : shown, at };
  };
  // Back, the list's own icons (an hour's, a reading's glyph) are of the layout left: an hour's stays beside its block
  // until the block is half way to the ring, a reading's glyph goes over the first half of the reading's way.
  const wasAt = (name: string): Shift | null => {
    const at = here.get(name), before = was.get(name), slid = down && before ? pose(name) : null;
    if (!at || !before || !slid) return null;
    const travel = clock(name).travel;
    if (rowOf(name, listed) !== null) return { x: at[0] + slid.x - (before[0] + HOUR_ROW.hang * from.frame.s), y: at[1] + slid.y - before[1], shown: clamp(2 * (1 - travel)) };
    return name.startsWith('reading:') ? { x: at[0] + slid.x - before[0], y: at[1] + slid.y - before[1], shown: clamp(1 - 2 * travel) } : null;
  };
  return Object.assign(pose, { olds, left: down ? from : null, was: wasAt });
}

/** A part's style in its pose: the shift and the scale go before its own hang, about its top left. */
export function slidStyle<T extends { transform?: string; opacity?: number | string }>(style: T, slid: Slid | null): T {
  if (slid === null) return style;
  const moved = { ...style, transform: `translate(${slid.x}px, ${slid.y}px) scale(${slid.k})${style.transform ? ` ${style.transform}` : ''}`, transformOrigin: '0 0' };
  return slid.shown < 1 ? { ...moved, opacity: Number(style.opacity ?? 1) * slid.shown } : moved;
}

/** The part a panel or an icon of the canvas belongs to: its own id, or the id less its last segments; the iPhone search button stands in the field's part. */
function poseOf(id: string, slide: Slide): Slid | null {
  for (let name = id === 'search-button' ? 'search-field' : id; ; name = name.slice(0, name.lastIndexOf(':'))) {
    const slid = slide(name);
    if (slid !== null || !name.includes(':')) return slid;
  }
}

const rectIn = (rect: PanelRect, slid: Slid): PanelRect => ({
  x: slid.at[0] + slid.x + slid.k * (rect.x - slid.at[0]),
  y: slid.at[1] + slid.y + slid.k * (rect.y - slid.at[1]),
  width: rect.width * slid.k,
  height: rect.height * slid.k,
});

/** The canvas's panels and icons in the same poses as the page's parts. */
export function slidFace(face: InterfacePanels, slide: Slide, iconsOf?: (props: ScreenProps) => readonly InterfaceIcon[]): InterfacePanels {
  // The icons of the layout left that the layout in view has not: each by the part it stood in.
  const left = iconsOf && slide.left ? iconsOf(slide.left).flatMap((icon) => {
    const shift = slide.was(icon.id.slice(0, icon.id.lastIndexOf(':')));
    return shift && shift.shown > 0 ? [{ ...icon, rect: { ...icon.rect, x: icon.rect.x + shift.x, y: icon.rect.y + shift.y }, phase: icon.phase * shift.shown }] : [];
  }) : [];
  const posed = <T extends InterfacePanel | InterfaceIcon>(one: T): T => {
    const slid = poseOf(one.id, slide);
    if (slid === null) return one;
    const moved = { ...one, rect: rectIn(one.rect, slid) };
    return 'radius' in moved ? { ...moved, phase: one.phase * slid.shown, radius: moved.radius * slid.k } : { ...moved, phase: one.phase * (slid.icon ?? slid.shown) };
  };
  return { ...face, panels: face.panels.map(posed), icons: [...face.icons.map(posed), ...left] };
}
