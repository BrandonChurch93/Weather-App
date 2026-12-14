// LAB ONLY (D1598, the carry fault): the chosen dome's glass over the sculpture that travels into it, Now to Places and back.
// The move as the stage hands it to the drawers, frame by frame: on iPhone (the two seats closer than the two half widths) the
// glass's floor is over the thing's top until the thing's box is inside both walls; on iPad and Desktop the lift is as it was.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame, WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { moveEndBars, moveState, screenMove } from '../src/motion/moves';
import { LIFT_HEIGHT_SHARE, LIFT_OVER_CHOSEN } from '../src/motion/settings';
import { stageMove } from '../src/motion/stageMove';
import { stageFrame } from '../src/scenes';
import type { SceneValues, Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const FRAME_BARS = 1 / 60 / config.motion.liveBeatSeconds / BEATS_PER_BAR, START_BARS = 3;
/** The frames the glass must have left to come down round the thing (D1598 3: a fifth of the move). */
const LEAST_FRAMES_DOWN = 48;
/** Rounding of the move's own sums, in metres. */
const EPS_M = 1e-9;
const SAVED = ['denver-co', 'boise-id', 'seattle-wa', 'miami-fl', 'chicago-il'];
const VALUES = { get: () => undefined, count: (of: string) => (of === 'place' ? SAVED.length : 0), ids: (of: string) => (of === 'place' ? SAVED : []) } as unknown as SceneValues;
const GLASS = 'places.dome.0', THING = ['now.sculpture', 'places.dome.0.weather'], TRAVELLER = 'dome-glass-lifts';
const NOW = '/?kind=rain', PLACES = '/places?kind=rain';

const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const staged = (path: string, bars: number, layout: Layout): WorldFrame => {
  const address = parseAddress(path, config);
  return { ...stageFrame({ address, format: formatOf(layout), motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: VALUES, config }), reducedMotion: true };
};
const asStaged = (frame: WorldFrame): Staged => ({ camera: frame.camera, air: frame.air, objects: [...frame.objects] });
const half = (object: WorldObject): number => (object.box[0] * object.at.scale[0]) / 2;
const high = (object: WorldObject): number => object.box[1] * object.at.scale[1];

interface Row { frame: number; way: number; glass: WorldObject | undefined; thing: WorldObject | undefined; rest: WorldObject }
/** Every frame of the move between the two addresses on that layout: the glass, the thing, the traveller's way, and the glass at its rest. */
function rowsOf(from: string, to: string, layout: Layout): Row[] {
  const move = screenMove(parseAddress(from, config).route, parseAddress(to, config).route), end = moveEndBars(move, START_BARS);
  const places = { from: parseAddress(from, config).place, to: parseAddress(to, config).place };
  const rows: Row[] = [];
  let frame = 0;
  for (let bars = START_BARS; bars < end + FRAME_BARS / 2; bars += FRAME_BARS, frame += 1) {
    const a = staged(from, bars, layout), b = staged(to, bars, layout), state = moveState(move, START_BARS, Math.min(bars, end));
    const objects = stageMove(asStaged(a), asStaged(b), state, undefined, places).objects as WorldObject[];
    const rest = [...a.objects, ...b.objects].find((one) => one.id === GLASS)!;
    rows.push({ frame, way: state.travels.find((one) => one.name === TRAVELLER)!.place, glass: objects.find((one) => one.id === GLASS), thing: objects.find((one) => THING.includes(one.id)), rest });
  }
  return rows;
}
/** The thing's box is inside both of the glass's walls. */
const inside = (row: Row): boolean => Math.abs(row.thing!.at.position[0] - row.rest.at.position[0]) + half(row.thing!) <= half(row.rest) + EPS_M;
const floorOf = (row: Row): number => row.glass!.at.position[1] - high(row.glass!) / 2;
const topOf = (row: Row): number => row.thing!.at.position[1] + high(row.thing!) / 2;

describe('LAB (D1598): the chosen glass over the thing that travels into it', () => {
  for (const [name, from, to] of [['Now to Places', NOW, PLACES], ['Places to Now', PLACES, NOW]] as const) {
    it(`iPhone, ${name}: the floor is over the thing's top on every frame its box is not inside both walls`, () => {
      const rows = rowsOf(from, to, 'iphone').filter((row) => row.glass && row.thing);
      expect(rows.length).toBeGreaterThan(200);
      const out = rows.filter((row) => !inside(row));
      expect(out.length).toBeGreaterThan(100);
      for (const row of out) expect(floorOf(row) - topOf(row), `F${row.frame}`).toBeGreaterThanOrEqual(LIFT_OVER_CHOSEN.clearM - EPS_M);
      // The glass has a fifth of the move or more to come down round the thing (or to lift off it).
      expect(rows.filter(inside).length).toBeGreaterThanOrEqual(LEAST_FRAMES_DOWN);
      // At the frame the box comes inside, the floor is no higher than it need be: the air named, to within one frame's travel.
      const meets = name === 'Now to Places' ? rows.filter(inside)[0] : rows.filter(inside).at(-1)!;
      expect(floorOf(meets) - topOf(meets)).toBeLessThan(LIFT_OVER_CHOSEN.clearM + 0.02);
    });
    it(`iPhone, ${name}: the glass goes one way only and clears by as much as it has risen`, () => {
      const rows = rowsOf(from, to, 'iphone').filter((row) => row.glass);
      const down = name === 'Now to Places' ? 1 : -1;
      for (let i = 1; i < rows.length; i += 1) expect((floorOf(rows[i - 1]) - floorOf(rows[i])) * down, `F${rows[i].frame}`).toBeGreaterThanOrEqual(-EPS_M);
      for (const row of rows) {
        const arrival = (row.glass as WorldObject & { arrival?: { opacity: number } }).arrival;
        if (!arrival) continue;
        const gone = (row.glass!.at.position[1] - row.rest.at.position[1]) / (high(row.rest) * LIFT_HEIGHT_SHARE);
        expect(arrival.opacity, `F${row.frame}`).toBeCloseTo(1 - gone, 9);
      }
    });
    for (const layout of ['ipad', 'desktop'] as Layout[]) {
      it(`${layout}, ${name}: seats farther apart than the two half widths, the lift is as it was (the traveller's way, number for number)`, () => {
        const rows = rowsOf(from, to, layout).filter((row) => row.glass);
        expect(rows.length).toBeGreaterThan(200);
        for (const row of rows) {
          const gone = name === 'Now to Places' ? 1 - row.way : row.way;
          // To the rounding of this file's own sum; the equal frames themselves are proved against main by the probe (line for line) and by pixels.
          expect(Math.abs(row.glass!.at.position[1] - (row.rest.at.position[1] + high(row.rest) * LIFT_HEIGHT_SHARE * gone)), `F${row.frame}`).toBeLessThan(EPS_M);
        }
      });
    }
  }
});
