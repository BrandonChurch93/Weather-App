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
import { PLATE_SPREAD } from '../../scenes/now/settings';
import { swell } from '../../motion';
import { frameLayout, type FrameLayout, type LayoutName } from '../layout/layout';
import { listedHours } from '../screens/now/desktop';
import { HOUR_ROW } from '../screens/now/hourWords';
import { ringSeen } from '../screens/now/ringSeen';
import type { ScreenPart, ScreenProps } from '../screens/contract';
import { blockClock, furniture, gridAndColumn, ringAndList, rowOf, type BlockClock } from './clocks';
import { placeStyle } from './PartView';
import type { InterfaceIcon, InterfacePanel, InterfacePanels, PanelRect } from './panels';

/** The slide the frame drawn is in: the layout left, how far the move's word has come (`place`) and its share. */
export interface SlideNow { from: LayoutName; way: number; share: number; ring?: { x: number; y: number; r: number } | null; /** The middles of the week row's plates as the world stages them in this frame, CSS px across. */ week?: readonly (number | null)[]; /** The row those plates stand on as staged in this frame, CSS px down, and each layout's rise of that row over the day words on its reference picture. */ weekY?: number | null; rise?: Readonly<Partial<Record<LayoutName, number | null>>>; /** The scale of the frame the slide left, at the size it was left at. */ scaleLeft?: number | null }

/** One part's pose: a shift in px of the frame and a scale about `at`, its top left at rest; `shown` is how much of it is seen. */
export interface Slid { x: number; y: number; k: number; shown: number; at: readonly [number, number]; /** LAB (row 358, 5): the search field's own width before `k`, from the layout left's to this one's by the way left (the two layouts state two widths; without it the glass is the new width in the move's first frame). */ wide?: number | undefined; /** Of a part both layouts have that travels: its place in the layout left and how much of its way is left, 1 to 0 (the shade's block of it, shade.ts). */ from?: { at: readonly [number, number]; left: number }; /** How much of the part's icons of the canvas is seen, where it is not `shown`. */ icon?: number }

/** The pose of a part of the layout in view, by its name; null where it has none. */
export type Slide = ((name: string) => Slid | null) & { olds: Old[]; left: ScreenProps | null; /** The layout left: its parts and its frame at this size. */ before: { parts: ScreenPart[]; frame: FrameLayout }; was: (name: string) => Shift | null; room: () => Room };

/**
 * LAB R: whether the room is made, that is, whether the frame's blocks stand at the spacing of the ring's layout (the capture's
 * readout `room`): `px` the farthest any block that travels stands from its place there (its shift, and its scale's share of 100 px),
 * `part` that block's name, `rows` how many of the list's rows are seen at all, `made` true where `px` is 1 or less and `rows` is 0.
 * The ring is drawn and undrawn, and an hour comes or goes, only in a frame where `made` is true.
 */
export interface Room { made: boolean; px: number; part: string | null; rows: number }

/** Where an icon of the layout left stands now, from its place there, and how much of it is seen. */
export interface Shift { x: number; y: number; shown: number }

/** A part drawn in the form it left, in the frame it left (ported by name from b8405dff; no mask). */
export interface Old { part: ScreenPart; frame: FrameLayout; slid: Slid }

/** The shared controls' parts by the places they stand in. */
const CONTROLS = [['tabPill', 'tab-pill'], ['searchField', 'search-field'], ['searchButton', 'search-field'], ['backPill', 'back-pill'], ['cancel', 'own:cancel'], ['bottomRow', 'bottom-row']] as const;

const clamp = (n: number): number => Math.min(1, Math.max(0, n));

/** SCREENS.md line 52: the lowest scale a layout is drawn at. */
const SCALE_FLOOR = 0.78;
/** LAB R: how far inside its seat, reference px toward the ring's middle, an hour's type begins its way in (and ends its way out). */
const RING_RISE = 14;
/** A plate's own point as the stage reads it out stands this far under the row of its top face, px of the layout's reference frame (MEASURED at rest, Dec 9, 2026). */
const PLATE_UNDER: Readonly<Partial<Record<LayoutName, number>>> = { desktop: 3, ipad: 2.8 };
/** Between iPad and Desktop a reading goes sideways over this much less of its way than it goes up or down: the bend in its way. */
const READ_BEND = 0.3;
/** On the way to iPhone the left pair of readings stand this far over their row, CSS px (the rows' pitch is not scaled either), while they are there in the grid's form: iPad's two lines are taller than the column's row, and the value that goes across needs air over the row under it (clocks.ts, `COLUMN`). */
const READ_LIFT = 6;
/** A reading's ease between iPad and Desktop: slower into its end than `swell` (the last tenth of a second of 270 px in 1.5 s is under 1 px; `swell`'s is 3.6). */
const soft = (x: number): number => x * x * x * (x * (6 * x - 15) + 10);
/** The parts that stand whole where the slide would begin too small. */
const STAND = ['place', 'hero', 'tab-pill', 'search-field'];

function anchors(props: ScreenProps, parts: readonly ScreenPart[], wide: Map<string, number>): Map<string, readonly [number, number]> {
  const { frame, address } = props;
  const at = new Map<string, readonly [number, number]>();
  const places = controlPlaces(frame, address.route, (BACK_TREE[address.route] ?? null) !== null);
  for (const [place, name] of CONTROLS) {
    const box = places[place];
    if (box) at.set(name, [box.x, box.y]);
    if (box?.width && place === 'searchField') wide.set(name, box.width);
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
  const wideWas = new Map<string, number>();
  const was = anchors(from, left0, wideWas), here = anchors(props, parts, wideHere);
  // A part that wears its own eased sizes (contract.ts, `sized`) is shifted and never scaled.
  const sized = new Set<string>(parts.filter((part) => part.sized).map((part) => part.name));
  // LAB R: between iPad and Desktop the move's own word is the room's (the stage re-timed the mover's `parts` traveller over the room's step).
  const way = now.way;
  const left = 1 - way;
  // LAB FL (row 340): where the layout left would be drawn under the floor the ride's start is held at the floor, not dropped.
  const begins = Math.min(1 / SCALE_FLOOR, Math.max(SCALE_FLOOR, from.frame.s / frame.s));
  const k = begins * left + way;
  const fits = begins >= SCALE_FLOOR && begins <= 1 / SCALE_FLOOR;
  // From iPhone and to it the tab pill stands (see the head of this file), and a reading that does not wear its own sizes.
  // LAB P (row 340): between iPad and iPhone a reading that does (the type's block) is carried from its old corner on its own clock.
  const column = gridAndColumn(now.from, frame.layout);
  const stands = (name: string): boolean => (now.from === 'iphone' || frame.layout === 'iphone') && (name.startsWith('tab-p') || (name.startsWith('reading') && !(column && sized.has(name))));
  // What comes in does so over the move's last quarter: by then the picture under it has under a sixth of its way left.
  const shown = clamp(now.share * 4 - 3);
  // LAB R (row 340, INTERIM, iPad and Desktop; the clocks are clocks.ts): an hour the ring and the list both have is ONE
  // block, its row in the list or its stack on the ring as the world stages it (`now.ring`: the marks' middle and
  // reach) and never on the way between; an hour the list has not, the word NOW and the ring's control are seen on
  // their seat's clock, none of them before the ring is whole. The readings travel inside the room's step, on an arc.
  const pair = fits && ringAndList(now.from, frame.layout);
  const up = pair && frame.layout === 'desktop', down = pair && !up;
  const listed = pair ? listedHours(props.values) : [];
  const clock = (name: string): BlockClock => blockClock(now.from, frame.layout, name, now.share, way, listed);
  const RING = /^(hour:|own:(now-mark|ring))/, LIST = /^own:(hours|trace)/;
  const seen = up ? ringSeen(from.frame) : down ? ringSeen(frame) : null;
  const ringK = seen && now.ring ? now.ring.r / seen.radiusPx : 1;
  /** A point of the ring's layout, where the ring as drawn carries it. */
  const onRing = (at: readonly [number, number]): readonly [number, number] => (seen && now.ring ? [now.ring.x + ringK * (at[0] - seen.x), now.ring.y + ringK * (at[1] - seen.y)] : at);
  const listShown = furniture(up, now.share);
  /** A point of the ring's type on its way out of the ring: `RING_RISE` px of the ring's layout nearer the ring's middle while none of it is seen, at its seat when all of it is. */
  const risen = (to: readonly [number, number], shownNow: number): readonly [number, number] => {
    const middle = now.ring ?? seen;
    if (!middle) return to;
    const far = Math.hypot(middle.x - to[0], middle.y - to[1]), short = far > 0 ? Math.min(1, ((1 - swell(shownNow)) * RING_RISE * (up ? from.frame.s : frame.s)) / far) : 0;
    return [to[0] + (middle.x - to[0]) * short, to[1] + (middle.y - to[1]) * short];
  };
  const gap = (a: string, b: string, i: 0 | 1): number => { const w0 = was.get(a), w1 = was.get(b), h0 = here.get(a), h1 = here.get(b); return w0 && w1 && h0 && h1 && h1[i] !== h0[i] ? (w1[i] - w0[i]) / (h1[i] - h0[i]) : begins; };
  const small = Math.min(begins, gap('reading:wind', 'reading:humidity', 0), gap('reading:wind', 'reading:pressure', 1));
  const olds: Old[] = [];
  if (pair) for (const part of left0) {
    const at = was.get(part.name);
    // The list's line is not a leaving part: each row carries its own piece of it (the type's, hourWords.tsx), so the line goes with its rows.
    if (!at || here.has(part.name) || !(up ? RING : /^own:hours/).test(part.name)) continue;
    const shownNow = up ? clock(part.name).seen ?? 0 : listShown;
    const to = up ? risen(onRing(at), shownNow) : at;
    olds.push({ part: { ...part, name: `was:${part.name}` as ScreenPart['name'] }, frame: from.frame, slid: { x: to[0] - at[0], y: to[1] - at[1], k: 1, shown: shownNow, at } });
  }
  // LAB W (row 340): between iPad and iPhone a day's words stand over their plate as the world stages it in this frame
  // (`now.week`), not on the straight line between the two layouts' columns: the plates' row, drawn in by the spread the
  // plates have over the words (the stage's `PLATE_SPREAD`), and the middle of the day's words on it. Up and down it rides the move's word.
  const week = (column || pair) && now.week?.length === 7 && now.week.every((x) => x !== null) ? (now.week as number[]) : null;
  // LAB (the lead's order of Dec 9, 2026, 1:45 PM MT): between iPad and Desktop a day's words keep their gap to the plates' row as the
  // world stages it in this frame: the gap of the layout left in px of the size it was left at at the first instant, the one arrived at at the last, on the move's word
  // between; never the picture's own scale. Across, the words' middle is carried, not their corner (the two layouts' boxes differ in width).
  const gapOf = (layout: LayoutName, s: number): number | null => { const rise = now.rise?.[layout]; return rise === null || rise === undefined ? null : (rise - (PLATE_UNDER[layout] ?? 0)) * s; };
  const gapWas = gapOf(now.from, now.scaleLeft ?? from.frame.s), gapHere = gapOf(frame.layout, frame.s);
  // Over the move's last twentieth the words come off the plate onto the layout's own place: the end is the layout at rest to the px (the plates' row is read to about half a px).
  const onPlate = 1 - clamp((way - 0.95) / 0.05) ** 2;
  const underPlate = pair && typeof now.weekY === 'number' && gapWas !== null && gapHere !== null ? now.weekY + gapWas * left + gapHere * way : null;
  const spreadOf = (layout: LayoutName): number => PLATE_SPREAD[layout === 'iphone' || layout === 'desktop' ? layout : 'ipad'];
  const spread = spreadOf(now.from) * left + spreadOf(frame.layout) * way;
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
      // In the list or on the ring, nothing between (clocks.ts): the row goes and comes a third of its height under its place.
      const { travel, seen = 1 } = clock(name), inList = (up ? travel : 1 - travel) === 1;
      // The point the part is placed by: Desktop's row by its corner, the ring's stack by its hang point, `HOUR_ROW.hang` right of that corner (hourWords.tsx).
      const hung = onRing(up ? before : at);
      const ring = up ? [hung[0] - HOUR_ROW.hang * frame.s, hung[1]] : hung;
      const list = up ? at : [before[0] + HOUR_ROW.hang * from.frame.s, before[1] + (1 - swell(seen)) * 12 * from.frame.s];
      const to = inList ? (up ? [at[0], at[1] + (1 - swell(seen)) * 12 * frame.s] : list) : risen([ring[0], ring[1]], seen);
      return { x: to[0] - at[0], y: to[1] - at[1], k: 1, shown: seen, icon: inList ? seen : 0, at };
    }
    if (up && LIST.test(name)) return { x: 0, y: 0, k: 1, shown: listShown, at };
    if (down && RING.test(name)) { const shownNow = clock(name).seen ?? 0, to = risen(onRing(at), shownNow); return { x: to[0] - at[0], y: to[1] - at[1], k: 1, shown: shownNow, at }; }
    if (pair && before && name.startsWith('reading:')) {
      // The share of the way from iPad's place to Desktop's: the same bent way both ways, slow to start and slow to stop on each axis (no step at either end).
      const travel = clock(name).travel, toDesk = up ? travel : 1 - travel;
      const ipad = up ? before : at, desk = up ? at : before;
      const grown = up ? swell(travel) : 1 - swell(1 - travel);
      return { x: ipad[0] + (desk[0] - ipad[0]) * soft(clamp((toDesk - READ_BEND) / (1 - READ_BEND))) - at[0], y: ipad[1] + (desk[1] - ipad[1]) * soft(toDesk) - at[1], k: sized.has(name) ? 1 : small * (1 - grown) + grown, shown: 1, icon: up ? clamp(2 * travel - 1) : 1, at, from: { at: before, left: 1 - travel } };
    }
    const rest = column && name.startsWith('reading') ? 1 - clock(name).travel : left;
    const lift = column && frame.layout === 'iphone' && /^reading:(wind|pressure)/.test(name) ? READ_LIFT * clock(name).travel * (1 - clock(name).arrange) : 0;
    const plate = overPlate(name);
    const day = /^day:\d$/.test(name), wide = day ? (wideWas.get(name) ?? 0) - (wideHere.get(name) ?? 0) : 0;
    const span = name === 'search-field' && wideWas.has(name) && wideHere.has(name) ? (wideWas.get(name)! * rest + wideHere.get(name)! * (1 - rest)) / k : undefined;
    return before && fits && !stands(name) ? { x: plate === null ? (before[0] + (pair && day ? wide / 2 : 0) - at[0]) * rest : (plate - at[0]) * (pair ? onPlate : 1), y: day && underPlate !== null ? (underPlate - at[1]) * onPlate : (before[1] - at[1]) * rest - lift, k: sized.has(name) ? 1 : k, shown: 1, at, wide: span, from: { at: [before[0] + (pair && day ? wide / 2 : 0), before[1]], left: rest } } : { x: 0, y: 0, k: 1, shown: before && (fits || STAND.includes(name)) ? 1 : shown, at };
  };
  // Back, the list's own icons (an hour's, a reading's glyph) are of the layout left: an hour's stays beside its block
  // until the block is half way to the ring, a reading's glyph goes over the first half of the reading's way.
  const wasAt = (name: string): Shift | null => {
    // An hour in the form of the layout left, either way (the shade's block of it, shade.ts): the list's row by its corner, the ring's stack by its hang point.
    const row = pair && rowOf(name, listed) !== null;
    const at = here.get(name), before = was.get(name), slid = (down || row) && before ? pose(name) : null;
    if (!at || !before || !slid) return null;
    const { travel, seen = 1 } = clock(name);
    if (row) return { x: at[0] + slid.x - (before[0] + HOUR_ROW.hang * (down ? from.frame.s : -frame.s)), y: at[1] + slid.y - before[1], shown: travel === 0 ? seen : 0 };
    return name.startsWith('reading:') ? { x: at[0] + slid.x - before[0], y: at[1] + slid.y - before[1], shown: clamp(1 - 2 * travel) } : null;
  };
  const room = (): Room => {
    let px = 0, part: string | null = null, rows = olds.filter((old) => down && old.slid.shown > 0).length;
    if (pair) for (const [name, at] of here) {
      const slid = pose(name), before = was.get(name);
      if (!slid || slid.shown <= 0) continue;
      // Of the list: a row in its row's form, and on the way up the list's own furniture.
      if (rowOf(name, listed) !== null ? clock(name).travel === (up ? 1 : 0) : up && LIST.test(name)) { rows += 1; continue; }
      if (RING.test(name) || (up && !before)) continue;
      // From its place in the ring's layout: the layout in view on the way to it, the layout left on the way from it.
      // A day's words are carried by their middle (the two layouts' boxes differ in width), and their place in the ring's layout is under its plates, the gap in px of the size left.
      const day = /^day:\d$/.test(name), mid = day ? ((wideWas.get(name) ?? 0) - (wideHere.get(name) ?? 0)) / 2 : 0;
      const far = up && before ? Math.max(Math.abs(at[0] + slid.x - before[0] - mid), Math.abs(at[1] + slid.y - (day && underPlate !== null ? now.weekY! + gapWas! : before[1]))) : Math.max(Math.abs(slid.x), Math.abs(slid.y));
      const off = far + 100 * Math.abs(slid.k - (down || sized.has(name) ? 1 : name.startsWith('reading:') ? small : begins));
      if (off > px) { px = off; part = name; }
    }
    return { made: px <= 1 && rows === 0, px, part, rows };
  };
  return Object.assign(pose, { olds, left: down ? from : null, before: { parts: left0, frame: from.frame }, was: wasAt, room });
}

/** A part's style in its pose: the shift and the scale go before its own hang, about its top left. */
export function slidStyle<T extends { transform?: string; opacity?: number | string }>(style: T, slid: Slid | null): T {
  if (slid === null) return style;
  const moved = { ...style, transform: `translate(${slid.x}px, ${slid.y}px) scale(${slid.k})${style.transform ? ` ${style.transform}` : ''}`, transformOrigin: '0 0' };
  if (slid.wide !== undefined) Object.assign(moved, { width: slid.wide });
  return slid.shown < 1 ? { ...moved, opacity: Number(style.opacity ?? 1) * slid.shown } : moved;
}

/** The part a panel or an icon of the canvas belongs to: its own id, or the id less its last segments; the iPhone search button stands in the field's part. */
function poseOf(id: string, slide: Slide): Slid | null {
  for (let name = id === 'search-button' ? 'search-field' : id; ; name = name.slice(0, name.lastIndexOf(':'))) {
    const slid = slide(name);
    if (slid !== null || !name.includes(':')) return slid;
  }
}

export const rectIn = (rect: PanelRect, slid: Slid): PanelRect => ({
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
    if (slid.wide !== undefined && one.id === 'search-field') moved.rect.width = slid.wide * slid.k;
    return 'radius' in moved ? { ...moved, phase: one.phase * slid.shown, radius: moved.radius * slid.k } : { ...moved, phase: one.phase * (slid.icon ?? slid.shown) };
  };
  return { ...face, panels: face.panels.map(posed), icons: [...face.icons.map(posed), ...left], room: slide.room() };
}
