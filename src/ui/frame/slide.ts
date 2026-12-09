// A step of layout's slide (fault 305, way 1; MOTION 12.12): through a size-to-size move the type and the glass of
// the layout arrived at travel from where the layout left had them, at its scale, by the move's own word, so the
// interface moves with the picture and does not stand at its rest places from the move's first frame.
//
// One rule for the page and the canvas: a part both layouts have (by its name) is drawn as the new layout draws it,
// shifted and scaled about its own top left; one the new layout has alone comes in over the move's second half; one
// the old layout had alone stands as the old layout drew it and goes over the first half.

import { BACK_TREE } from '../../app/store';
import { controlPlaces } from '../controls/places';
import { frameLayout, type LayoutName } from '../layout/layout';
import type { ScreenPart, ScreenProps } from '../screens/contract';
import { placeStyle } from './PartView';
import type { InterfaceIcon, InterfacePanel, InterfacePanels, PanelRect } from './panels';

/** The slide the frame drawn is in: the layout left, how far the move's word has come (`place`) and its share. */
export interface SlideNow { from: LayoutName; way: number; share: number }

/** One part's pose: a shift in px of the frame and a scale about `at`, its top left at rest; `shown` is how much of it is seen. */
export interface Slid { x: number; y: number; k: number; shown: number; at: readonly [number, number] }

export interface Slide {
  /** The pose of a part of the layout in view, by its name; null where it has none. */
  of(name: string): Slid | null;
  /** The layout left, laid on this frame, and its parts the layout in view has not. */
  from: ScreenProps;
  leaves: ScreenPart[];
  /** How much of what leaves is seen. */
  leaving: number;
}

/** The shared controls' parts by the places they stand in. */
const CONTROLS = [['tabPill', 'tab-pill'], ['searchField', 'search-field'], ['searchButton', 'search-field'], ['backPill', 'back-pill'], ['cancel', 'own:cancel'], ['bottomRow', 'bottom-row']] as const;

const clamp = (n: number): number => Math.min(1, Math.max(0, n));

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
  const old = partsOf(from);
  const was = anchors(from, old), here = anchors(props, partsOf(props));
  const left = 1 - now.way;
  const k = (from.frame.s / frame.s) * left + now.way;
  const shown = clamp(now.share * 2 - 1);
  return {
    of: (name) => {
      const at = here.get(name);
      if (!at) return null;
      const before = was.get(name);
      return before ? { x: (before[0] - at[0]) * left, y: (before[1] - at[1]) * left, k, shown: 1, at } : { x: 0, y: 0, k: 1, shown, at };
    },
    from,
    leaves: old.filter((part) => !here.has(part.name)),
    leaving: 1 - clamp(now.share * 2),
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
    const slid = slide.of(name);
    if (slid !== null || !name.includes(':')) return slid;
  }
}

const rectIn = (rect: PanelRect, slid: Slid): PanelRect => ({
  x: slid.at[0] + slid.x + slid.k * (rect.x - slid.at[0]),
  y: slid.at[1] + slid.y + slid.k * (rect.y - slid.at[1]),
  width: rect.width * slid.k,
  height: rect.height * slid.k,
});

/**
 * The canvas's panels and icons in the same poses as the page's parts. `left`: the face of the layout left on this
 * frame, asked only while something still leaves; what belongs to a part that leaves is handed with it, by the leaving share.
 */
export function slidFace(face: InterfacePanels, slide: Slide, left: () => InterfacePanels): InterfacePanels {
  const posed = <T extends InterfacePanel | InterfaceIcon>(one: T): T => {
    const slid = poseOf(one.id, slide);
    if (slid === null) return one;
    const moved = { ...one, rect: rectIn(one.rect, slid), phase: one.phase * slid.shown };
    return 'radius' in moved ? { ...moved, radius: moved.radius * slid.k } : moved;
  };
  const gone = new Set<string>(slide.leaves.map((part) => part.name));
  const old = slide.leaving > 0 ? left() : null;
  const goes = <T extends InterfacePanel | InterfaceIcon>(all: readonly T[]): T[] =>
    all.filter((one) => gone.has(one.id) || gone.has(one.id.slice(0, Math.max(0, one.id.lastIndexOf(':'))))).map((one) => ({ ...one, phase: one.phase * slide.leaving }));
  return { ...face, panels: [...(old ? goes(old.panels) : []), ...face.panels.map(posed)], icons: [...(old ? goes(old.icons) : []), ...face.icons.map(posed)] };
}
