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
import { frameLayout, type LayoutName } from '../layout/layout';
import type { ScreenPart, ScreenProps } from '../screens/contract';
import { placeStyle } from './PartView';
import type { InterfaceIcon, InterfacePanel, InterfacePanels, PanelRect } from './panels';

/** The slide the frame drawn is in: the layout left, how far the move's word has come (`place`) and its share. */
export interface SlideNow { from: LayoutName; way: number; share: number; /** LAB (the fade cell): a visitor's own window: the address names no size. Never so on the film's road, which hands no slide. */ own?: boolean }

/** One part's pose: a shift in px of the frame and a scale about `at`, its top left at rest; `shown` is how much of it is seen. */
export interface Slid { x: number; y: number; k: number; shown: number; at: readonly [number, number] }

/** The pose of a part of the layout in view, by its name; null where it has none. */
export type Slide = (name: string) => Slid | null;

/** The shared controls' parts by the places they stand in. */
const CONTROLS = [['tabPill', 'tab-pill'], ['searchField', 'search-field'], ['searchButton', 'search-field'], ['backPill', 'back-pill'], ['cancel', 'own:cancel'], ['bottomRow', 'bottom-row']] as const;

const clamp = (n: number): number => Math.min(1, Math.max(0, n));

/** SCREENS.md line 52: the lowest scale a layout is drawn at. */
const SCALE_FLOOR = 0.78;
/** The parts that stand whole where the slide would begin too small. */
const STAND = ['place', 'hero', 'tab-pill', 'search-field'];

function anchors(props: ScreenProps, parts: readonly ScreenPart[]): Map<string, readonly [number, number]> {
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
  }
  return at;
}

/** The slide of one frame, or null where none runs or the layout left is the one in view. */
export function slideOf(props: ScreenProps, partsOf: (props: ScreenProps) => ScreenPart[], now: SlideNow | null): Slide | null {
  const { frame } = props;
  if (now === null || now.from === frame.layout) return null;
  const from: ScreenProps = { ...props, frame: frameLayout(frame.W, frame.H, frame.insets, null, now.from) };
  const parts = partsOf(props);
  const was = anchors(from, partsOf(from)), here = anchors(props, parts);
  // A part that wears its own eased sizes (contract.ts, `sized`) is shifted and never scaled.
  const sized = new Set<string>(parts.filter((part) => part.sized).map((part) => part.name));
  const left = 1 - now.way;
  const begins = from.frame.s / frame.s;
  const k = begins * left + now.way;
  const fits = begins >= SCALE_FLOOR && begins <= 1 / SCALE_FLOOR;
  // From iPhone the tab pill and the four readings stand (see the head of this file).
  const held = now.from === 'iphone' ? /^(tab-p|reading)/ : null;
  // What comes in does so over the move's last quarter: by then the picture under it has under a sixth of its way left.
  // LAB (the fade cell; the lead's D447 item 3 and D449 item 4): on a cut in a visitor's own window (`now.own`) the world stands as arrived
  // from the move's first frame (the seam cell, src/capture/drawn.ts `cutNow`), so what comes in does so with it, over the move's FIRST
  // quarter: nothing is still on its way under the words.
  const shown = now.own && !fits ? clamp(now.share * 4) : clamp(now.share * 4 - 3);
  return (name) => {
    const at = here.get(name);
    if (!at) return null;
    const before = was.get(name);
    return before && fits && !held?.test(name) ? { x: (before[0] - at[0]) * left, y: (before[1] - at[1]) * left, k: sized.has(name) ? 1 : k, shown: 1, at } : { x: 0, y: 0, k: 1, shown: before && (fits || STAND.includes(name)) ? 1 : shown, at };
  };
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
export function slidFace(face: InterfacePanels, slide: Slide): InterfacePanels {
  const posed = <T extends InterfacePanel | InterfaceIcon>(one: T): T => {
    const slid = poseOf(one.id, slide);
    if (slid === null) return one;
    const moved = { ...one, rect: rectIn(one.rect, slid), phase: one.phase * slid.shown };
    return 'radius' in moved ? { ...moved, radius: moved.radius * slid.k } : moved;
  };
  return { ...face, panels: face.panels.map(posed), icons: face.icons.map(posed) };
}
