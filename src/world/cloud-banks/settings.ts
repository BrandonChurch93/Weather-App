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
  /**
   * The share of the sky covered at which a bank begins and at which it is whole. 0.45 and 0.8 since Dec 11, 2026 (0.68 and
   * 0.98 before; the lead's ruling D583, item 4): the showcase day's Denver said "70%, Mostly cloudy" with no bank over it,
   * and a Live Fresno 100% under a narrow deck had none. A place the words call mostly cloudy now stands under a broken
   * bank and an overcast one under a whole one, whatever the grain.
   */
  cover: { from: 0.45, to: 0.8 },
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
   * Reach 0.012 and the lowest sheet from 0.24 to 0.4 since Dec 11, 2026 (0.025, and 0.42 to 0.56 before): MEASURED,
   * Miami at the end of its peninsula read 0.26, less than the sea 60 miles west of San Francisco (0.27), so a Live
   * Miami under 84% of cloud stood with no bank. Now Miami reads 0.38 and that sea 0.10: the lowest sheet stands over
   * the one and not over the other. The north coast is the lean's (below).
   */
  inland: { reach: 0.012, from: [0.24, 0.56] as readonly [number, number], to: [0.4, 0.86] as readonly [number, number] },
  /**
   * A BANK'S TOP DOES NOT HANG PAST THE NORTH COAST (D583, item 3: Seattle's bank stood past the coast to the north-west).
   * A sheet has height and the Map is seen from the south, tilted: the highest sheet is seen over ground `lean` of the
   * field's height north of its own foot, a lower one in its share of that. A sheet stands only where the ground it is
   * SEEN over is land too. MEASURED on the Desktop Cloud map: the top sheet stood about 26 px north of its foot where the
   * field's height is about 330 px. A starting number.
   */
  lean: 0.08,
  /**
   * THE BANKS AT NIGHT (D583, item 2: at the night steps the banks were a white glow, the brightest thing on the Map).
   * The share of its colour a bank keeps (red, green, blue) with the sun `sunDeg[0]` or more under the horizon; whole
   * from `sunDeg[1]` up. The sun's height is read at the field's west and east ends (`ends`: latitude, longitude) and
   * run between them, so the edge of night crosses the banks as it crosses the land. Starting numbers. -15 and -2 (-9
   * and 9 at first, the same day: MEASURED at the showcase's dusk, the sun 1 degree under Chicago's horizon, the Great
   * Lakes bank had gone flat grey where it stood white before; a bank is high and keeps the light after the ground).
   * `lift`: in the night a sheet takes its colour from this share of the way further up the heap (0: its own height's).
   * MEASURED Dec 11, 2026 on a Live night page: a bank one or two sheets deep (Miami, Portland, Montana) showed 50, 58,
   * 81 of 255 over a land of 31, 43, 65 and could hardly be seen, while the top of a full heap showed 120, 131, 151.
   */
  night: { keeps: [0.18, 0.22, 0.34] as readonly [number, number, number], lift: 0.55, sunDeg: [-15, -2] as readonly [number, number], ends: [[39, -126], [39, -66]] as readonly (readonly [number, number])[] },
  /**
   * THE BANKS' COLOUR AND THE PICTURE'S EXPOSURE. `low` and `high` are colours before the exposure, fit at the showcase's
   * dusk (the sun `fitSunDeg` up). The exposure is a fixed curve of the sun's height (src/world/sky/air.ts, `exposureOf`),
   * 12 times as much in deep night as at that dusk: MEASURED Dec 11, 2026, the banks of the 2 AM step were the brightest
   * thing on the Map, whiter than by day, whatever share of their colour they kept. So the colour is given so that colour
   * times exposure stays what it was fit at, and `most` times at the most where the exposure is under the fit's (by day).
   */
  exposure: { fitSunDeg: 7.5, most: 1.25 },
  /** THE SOFT EDGE: the cover is spread over this share of the field's width before a bank is cut from it, so a bank's edge does not follow the field's own cells. A starting number. */
  spread: 0.012,
  /** The pictures held at once (one an hour shown). */
  held: 4,
  /** How long one hour's banks take to give way to the next's, and the first field to come where it lands late, in bars of the motion's time (../land/cross.ts). A starting number. */
  cross: { bars: 0.5 },
  /** A read that gave no field is asked again this long after, by the instant shown (a Live page whose data repository is late). */
  againMs: 60000,
} as const;
