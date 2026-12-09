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
// A part whose form in the layout left is the narrower of its two (an hour: a label by the ring there, a row of the
// list here) travels in that form, so it does not sweep the type it passes; it is gone before its new form comes in
// at rest, so no part is seen twice. The tab pill and the four readings are drawn above what they cross.

import { BACK_TREE } from '../../app/store';
import { controlPlaces } from '../controls/places';
import { frameLayout, type FrameLayout, type LayoutName } from '../layout/layout';
import type { ScreenPart, ScreenProps } from '../screens/contract';
import { placeStyle } from './PartView';
import type { InterfaceIcon, InterfacePanel, InterfacePanels, PanelRect } from './panels';
import { roleSize } from './typeBox';

/** The slide the frame drawn is in: the layout left, how far the move's word has come (`place`) and its share. */
export interface SlideNow { from: LayoutName; way: number; share: number }

/** One part's pose: a shift in px of the frame and a scale about `at`, its top left at rest; `shown` is how much of it is seen; `cut`: how much of its own width is not drawn at its right (the search control opens from the width it left by its right edge); `over`: drawn above the parts that have none. */
export interface Slid { x: number; y: number; k: number; shown: number; at: readonly [number, number, number?]; cut?: number; over?: number }

/** A part drawn in the form it left, in the frame it left, travelling to its new place. */
export interface Old { part: ScreenPart; frame: FrameLayout; slid: Slid }

/** The pose of a part of the layout in view, by its name; null where it has none. `olds`: the parts drawn in the form they left. */
export type Slide = ((name: string) => Slid | null) & { olds: Old[] };

/** The shared controls' parts by the places they stand in. */
const CONTROLS = [['tabPill', 'tab-pill'], ['searchField', 'search-field'], ['searchButton', 'search-field'], ['backPill', 'back-pill'], ['cancel', 'own:cancel'], ['bottomRow', 'bottom-row']] as const;

const clamp = (n: number): number => Math.min(1, Math.max(0, n));

/** SCREENS.md line 52: the lowest scale a layout is drawn at. */
const SCALE_FLOOR = 0.78;
/** The parts that stand whole where the slide would begin too small. */
const STAND = ['place', 'hero', 'tab-pill', 'search-field'];

/** Each part's top left and its width (0 where it has none of its own), by its name. */
function anchors(props: ScreenProps, parts: readonly ScreenPart[]): Map<string, readonly [number, number, number?]> {
  const { frame, address } = props;
  const at = new Map<string, readonly [number, number, number?]>();
  const places = controlPlaces(frame, address.route, (BACK_TREE[address.route] ?? null) !== null);
  for (const [place, name] of CONTROLS) {
    const box = places[place];
    if (box) at.set(name, [box.x, box.y, box.width ?? 0]);
  }
  for (const part of parts) {
    const placed = placeStyle(part.at, frame);
    at.set(part.name, [Number(placed.left), Number(placed.top), Number(placed.width ?? 0)]);
  }
  return at;
}

/** The slide of one frame, or null where none runs or the layout left is the one in view. */
export function slideOf(props: ScreenProps, partsOf: (props: ScreenProps) => ScreenPart[], now: SlideNow | null): Slide | null {
  const { frame } = props;
  if (now === null || now.from === frame.layout) return null;
  const from: ScreenProps = { ...props, frame: frameLayout(frame.W, frame.H, frame.insets, null, now.from) };
  const left0 = partsOf(from);
  const was = anchors(from, left0), here = anchors(props, partsOf(props));
  const left = 1 - now.way;
  const begins = from.frame.s / frame.s;
  const k = begins * left + now.way;
  const fits = begins >= SCALE_FLOOR && begins <= 1 / SCALE_FLOOR;
  // The hero goes from the size the layout left drew its numeral at to its own (SCREENS.md R05: "Type sizes change smoothly through the move"): the two layouts set the numeral at different sizes of the reference, so the layouts' scale alone would step it; the whole block takes the numeral's ratio, so its lines keep their places under it. OPEN (fault 311's row): the condition's line and the feels line are set at sizes of their own in each layout, so they dip in size at the first frame and grow back through the move; the mend is the type's.
  // What comes in does so over the move's last quarter: by then the picture under it has under a sixth of its way left.
  const shown = clamp(now.share * 4 - 3);
  // The narrower form travels (see the head of this file): the form left where it is the narrower, gone by three quarters.
  // From iPhone the four readings too travel in the form they left (the column's rows, 23.5 px apart: the cells of the layout arrived at would lie on each other there).
  // A reading's row goes sideways over the first half of the way and up over the second, so two rows bound for one line of cells do not pass through each other; an hour's label goes straight.
  const side = (name: string): number => (name[0] === 'r' ? Math.min(1, now.way * 2) : now.way);
  const inOld = (name: string): boolean => fits && (name.startsWith('hour:') ? (was.get(name)?.[2] ?? 0) < (here.get(name)?.[2] ?? 0) : now.from === 'iphone' && name.startsWith('reading:'));
  const olds: Old[] = [];
  for (const part of left0) {
    const at = here.get(part.name), before = was.get(part.name);
    if (at && before && inOld(part.name)) olds.push({ part: { ...part, name: `was:${part.name}` as ScreenPart['name'] }, frame: from.frame, slid: { x: (at[0] - before[0]) * side(part.name), y: (at[1] - before[1]) * (now.way * 2 - side(part.name)), k: left + now.way / begins, shown: clamp(5 - now.share * 20 / 3), at: before, over: 1 } });
  }
  return Object.assign((name: string): Slid | null => {
    const at = here.get(name);
    if (!at) return null;
    const before = was.get(name);
    if (inOld(name)) return { x: 0, y: 0, k: 1, shown, at };
    return before && fits ? { x: (before[0] - at[0]) * left, y: (before[1] - at[1]) * left, k: name === 'hero' ? begins * roleSize('heroNumeral', now.from) / roleSize('heroNumeral', frame.layout) * left + now.way : k, shown: 1, at, cut: name === 'search-field' ? (at[2] ?? 0) - ((before[2] ?? 0) * left + (at[2] ?? 0) * now.way) / k : undefined, over: Number(/^(tab-p|reading)/.test(name)) } : { x: 0, y: 0, k: 1, shown: before && (fits || STAND.includes(name)) ? 1 : shown, at };
  }, { olds });
}

/** A part's style in its pose: the shift and the scale go before its own hang, about its top left. */
export function slidStyle<T extends { transform?: string; opacity?: number | string }>(style: T, slid: Slid | null): T {
  if (slid === null) return style;
  const moved = { ...style, transform: `translate(${slid.x}px, ${slid.y}px) scale(${slid.k})${style.transform ? ` ${style.transform}` : ''}`, transformOrigin: '0 0', clipPath: slid.cut ? `inset(-99px ${slid.cut}px -99px -99px)` : undefined, zIndex: slid.over };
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
export function slidFace(face: InterfacePanels, slide: Slide): InterfacePanels {
  const posed = <T extends InterfacePanel | InterfaceIcon>(one: T): T => {
    const slid = poseOf(one.id, slide);
    if (slid === null) return one;
    const moved = { ...one, rect: rectIn(one.rect, slid), phase: one.phase * slid.shown };
    return 'radius' in moved ? { ...moved, rect: { ...moved.rect, width: moved.rect.width - slid.k * (slid.cut ?? 0) }, radius: moved.radius * slid.k } : moved;
  };
  return { ...face, panels: face.panels.map(posed), icons: face.icons.map(posed) };
}
