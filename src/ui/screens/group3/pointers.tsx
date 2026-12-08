// The storm pointers of the Map (kit/spec/SCREENS.md, section 4, R25): when a warned storm lies outside the
// view, a pointer stands at the edge of the map nearest to it, a violet dot and the city's name, three at most.
// Pressed, it moves the map to the storm. No picture shows one (section 12, row 21): it wears a chip's glass
// and a storm chip's dot, so it reads as one of the chips and as a thing to press.

import type { ReactNode } from 'react';
import { TYPE_ROLES, typeClass, whiteAt } from '../../type';
import { typeWidth } from '../../type/width';
import type { ScreenPart } from '../contract';
import { boxGap, CHIP_CLEAR, CHIP_DOT, CHIP_LABEL, DOT_RING, LABEL_EDGE, LABEL_GLASS, NAME_WHITE, STORM_DOT, STORM_GLOW, type Box } from './chips';
import styles from './group3.module.css';
import type { Group3Layout } from './places';

/** R25: at most three. */
export const POINTER_CAP = 3;
/**
 * How far outside the frame a storm's point is when its pointer stands whole, px of the reference frame. Nearer,
 * the pointer is fainter by the share, so it is gone as the storm comes into the view and no frame loses it
 * whole. START: no picture shows a pointer.
 */
export const POINTER_FADE = 24;
/** The step by which a pointer is tried along its edge when its own spot is taken, px of the reference frame. START. */
export const POINTER_STEP = 2;

export type PointerEdge = 'left' | 'right' | 'top' | 'bottom';

/** A warned storm as the stage gives its point: CSS px of the frame, wherever it lies. */
export interface StormPoint {
  id: string;
  x: number;
  y: number;
  /** The city's name: the pointer's word. */
  name: string;
}

export interface PointersInput {
  layout: Group3Layout;
  scale: number;
  /** The frame's own size, CSS px. */
  frame: { width: number; height: number };
  /** The warned storms, in the order of the chips. One whose point lies on the frame gets no pointer. */
  storms: readonly StormPoint[];
  /** What a pointer keeps clear of: the Map's blocks and the chips that stand. */
  keepOut: readonly Box[];
  /** The frame inside its margins: the edges the pointers stand at. */
  within: Box;
}

export interface PlacedPointer {
  id: string;
  name: string;
  edge: PointerEdge;
  /** The glass, by the type's own width. */
  box: Box;
  /** 0 to 1: how whole it stands (`POINTER_FADE`). */
  strength: number;
}

/** The width of a pointer's glass with this name, CSS px at scale 1: the dot, the gap and the name between the label's pads. */
export function pointerWidth(layout: Group3Layout, name: string): number {
  const look = CHIP_LABEL[layout];
  return 2 * look.pad + CHIP_DOT.plain + look.gap + typeWidth(name, TYPE_ROLES.secondLine.size[layout], 500);
}

/**
 * R25, the placing. A storm outside the frame is taken to the edge of `within` it lies beyond (the one it lies
 * farthest beyond, when it lies beyond two), level with its own point. Where that spot is within 8 px of a block,
 * a chip or a pointer already placed, the pointer is tried along its edge, nearest first; with no room on the
 * edge it is left out (R25's own fallback).
 */
export function placePointers(input: PointersInput): PlacedPointer[] {
  const k = input.scale;
  const clear = CHIP_CLEAR * k;
  const height = CHIP_LABEL[input.layout].height * k;
  const { within, frame } = input;
  const right = within.x + within.width;
  const bottom = within.y + within.height;
  const placed: PlacedPointer[] = [];
  const free = (box: Box): boolean =>
    box.x >= within.x && box.y >= within.y && box.x + box.width <= right && box.y + box.height <= bottom && input.keepOut.every((other) => boxGap(box, other) >= clear) && placed.every((other) => boxGap(box, other.box) >= clear);

  for (const storm of input.storms) {
    if (placed.length >= POINTER_CAP) break;
    const beyond = { left: -storm.x, right: storm.x - frame.width, top: -storm.y, bottom: storm.y - frame.height };
    const edge = (Object.keys(beyond) as PointerEdge[]).reduce((most, side) => (beyond[side] > beyond[most] ? side : most), 'right' as PointerEdge);
    if (beyond[edge] <= 0) continue;
    const width = pointerWidth(input.layout, storm.name) * k;
    const upright = edge === 'left' || edge === 'right';
    // Along its edge: the middle of the glass level with the storm, held to the edge's own length.
    const span = upright ? within.height - height : within.width - width;
    if (span < 0) continue;
    const first = Math.min(span, Math.max(0, upright ? storm.y - height / 2 - within.y : storm.x - width / 2 - within.x));
    const boxAt = (along: number): Box =>
      upright ? { x: edge === 'left' ? within.x : right - width, y: within.y + along, width, height } : { x: within.x + along, y: edge === 'top' ? within.y : bottom - height, width, height };
    const step = POINTER_STEP * k;
    let found: Box | null = null;
    for (let n = 0; n * step <= span && !found; n += 1) {
      for (const along of n === 0 ? [first] : [first + n * step, first - n * step]) {
        if (along < 0 || along > span) continue;
        const box = boxAt(along);
        if (free(box)) { found = box; break; }
      }
    }
    if (found) placed.push({ id: storm.id, name: storm.name, edge, box: found, strength: Math.min(1, beyond[edge] / (POINTER_FADE * k)) });
  }
  return placed;
}

/** The glass of one pointer: the violet dot on the side of its edge, then the name. */
function PointerFace({ pointer, layout, scale }: { pointer: PlacedPointer; layout: Group3Layout; scale: number }): ReactNode {
  const look = CHIP_LABEL[layout];
  const k = scale;
  const height = look.height * k;
  const dot = CHIP_DOT.plain * k;
  return (
    <span
      className={`${styles.chipLabel} ${typeClass('secondLine')}`}
      style={{ flexDirection: pointer.edge === 'right' ? 'row-reverse' : 'row', height, padding: `0 ${look.pad * k}px`, gap: look.gap * k, borderRadius: height / 2, lineHeight: `${height}px`, whiteSpace: 'nowrap', background: LABEL_GLASS, boxShadow: LABEL_EDGE, opacity: pointer.strength < 1 ? pointer.strength : undefined }}
      data-storm-pointer={pointer.id}
      data-storm-pointer-edge={pointer.edge}
      data-storm-pointer-strength={pointer.strength < 1 ? Math.floor(pointer.strength * 1000 + 0.5) / 1000 : undefined}
    >
      <span className={styles.chipDot} style={{ width: dot, height: dot, background: STORM_DOT, boxShadow: `0 0 0 ${CHIP_DOT.ring * k}px ${DOT_RING}, ${STORM_GLOW}` }} data-storm-pointer-dot="" />
      <span {...whiteAt(NAME_WHITE)} data-storm-pointer-name="">{pointer.name}</span>
    </span>
  );
}

/**
 * The pointers as parts of the Map: one `own:storm-pointer:<id>` a storm, in the group `chips`, after the chips.
 * A pointer at the right edge hangs on its right end, so it stands to the margin whatever its name's width
 * comes to in the page.
 */
export function pointerParts(pointers: readonly PlacedPointer[], layout: Group3Layout, scale: number, spoken: (pointer: PlacedPointer) => string, press: (pointer: PlacedPointer) => void): ScreenPart[] {
  return pointers.map((pointer) => ({
    name: `own:storm-pointer:${pointer.id}` as const,
    group: 'chips' as const,
    // A pointer's name stands on its own glass, as a chip's does (`block`, contract.ts).
    block: false as const,
    at: pointer.edge === 'right' ? { x: pointer.box.x + pointer.box.width, y: pointer.box.y, space: 'frame', hang: ['right', 'top'] } : { x: pointer.box.x, y: pointer.box.y, space: 'frame' },
    press: () => press(pointer),
    spoken: spoken(pointer),
    content: <PointerFace pointer={pointer} layout={layout} scale={scale} />,
  }));
}
