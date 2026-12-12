// THE MAP'S CLOUD BANKS (kit/spec/SCREENS.md, the Map's Cloud layer; picture Desktop 12 Map Cloud): every number of the
// first making. src/world/cloud-banks/index.ts says what is drawn.
import type { PassName } from '../index';

export const BANKS = {
  part: 'map-cloud-banks',
  /** The Map's layer the banks stand on, as the address names it. */
  layer: 'cloud',
  /** After the glass, before the interface's panels: the chips stand over the banks. */
  passes: ['front'] as readonly PassName[],
  /** The sheet's lattice over the field's rectangle: cells across and down. */
  mesh: { across: 90, down: 53 },
  /** The sheets, one over another: the lowest and the highest over the slab's top, metres (the land is 3 m coast to coast, its highest ground 0.041 m). */
  shells: 9,
  /** The sheets a visitor's page draws at each level it runs at (src/app/level.ts): fewer where the card is slow, the lowest and the highest always among them. A capture page draws `shells`. Starting numbers. */
  shellsAt: { low: 4, medium: 6, high: 9, final: 9 } as Readonly<Record<'low' | 'medium' | 'high' | 'final', number>>,
  liftM: [0.045, 0.14] as readonly [number, number],
  /** The share of the sky covered at which a bank begins and at which it is whole. */
  cover: { from: 0.68, to: 0.98 },
  /** The break-up: how far it moves the cover (shares of the sky), and its three grains: cells across the field's width, share of the whole. */
  grain: { reach: 0.8, sizes: [[9, 0.45], [23, 0.33], [57, 0.22]] as readonly (readonly [number, number])[] },
  /** The drift of the break-up, widths of the field a beat: east, south. */
  drift: [0.006, 0.002] as readonly [number, number],
  /** How much more of a bank the highest sheet asks than the lowest (0: every sheet alike, a flat slab; 1: the top only where the bank is whole). */
  heap: 0.75,
  /** The lumps of a bank's top: the share of a bank's height the grain takes away where it is low, and the grain's readings between which it does. */
  lumps: { share: 0.6, from: 0.32, to: 0.68 },
  /** The soft edge of a sheet, in the bank's own share. */
  soft: 0.25,
  /** The colour of the lowest sheet and of the highest, and the most a sheet covers. */
  low: [0.66, 0.68, 0.84] as readonly [number, number, number],
  high: [1.9, 1.88, 1.86] as readonly [number, number, number],
  opacity: 0.9,
  /** Where the banks end: none at the field's own edge and `beyond` of the slab's width past the slab's, whole `edgeFade` inward of each. */
  edgeFade: 0.05,
  beyond: 0.04,
  /**
   * THE BANKS KEEP INSIDE THE LAND'S OUTLINE (the lead's word of Dec 11, 2026, 5:09 PM MT: the live field stood past the
   * land's north edge). The land's own small first file (public/land/, its distance to the coast) says where the land is;
   * that is spread over `reach` of the field's width, so it reads one half at a straight coast and 1 that far inland. A
   * sheet begins at `from` and is whole at `to` of it, the lowest sheet first and the highest second: a higher sheet
   * stands further inland, so a bank slopes down to the coast and its top does not hang over the sea. Starting numbers.
   */
  inland: { reach: 0.025, from: [0.42, 0.56] as readonly [number, number], to: [0.56, 0.86] as readonly [number, number] },
  /** THE SOFT EDGE: the cover is spread over this share of the field's width before a bank is cut from it, so a bank's edge does not follow the field's own cells. A starting number. */
  spread: 0.012,
  /** The pictures held at once (one an hour shown). */
  held: 4,
  /** How long one hour's banks take to give way to the next's, and the first field to come where it lands late, in bars of the motion's time (../land/cross.ts). A starting number. */
  cross: { bars: 0.5 },
  /** A read that gave no field is asked again this long after, by the instant shown (a Live page whose data repository is late). */
  againMs: 60000,
} as const;
