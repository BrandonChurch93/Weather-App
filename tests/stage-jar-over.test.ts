// LAB ONLY (D1598, D1605, the carry fault): the chosen dome's glass over the sculpture that travels into it, Now to Places and back.
// The move as the stage hands it to the drawers, frame by frame: on iPhone (the two boxes meet in the plan) the glass stays lifted
// and clear until the thing changes hands at the half, and comes down in the half after it, never fainter than the thing forming
// inside it; on iPad and Desktop the lift is as it was.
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
/** The least air between the glass's floor and the thing's top on every frame before the thing changes hands, in metres. */
const LEAST_CLEAR_M = 0.03;
/** The half of the way: where the thing changes hands (src/motion/stageMove.ts, HALF). */
const HALF = 0.5;
/** Rounding of the move's own sums, in metres. */
const EPS_M = 1e-9;
/** The least frames the thing wears its jar's own name, as a share of the move's frames: a quarter, which is 60 frames of a 240 frame move.
 *  A guard against a blink, not a law of where the name changes (D1689; measured between the ends: the lab cell 68, main 119). */
const LEAST_JAR_NAMED_SHARE = 1 / 4;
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
/** The share of the thing's way to the glass: the traveller's way there, what is left of it back. */
const toIt = (row: Row, there: boolean): number => (there ? row.way : 1 - row.way);
const floorOf = (row: Row): number => row.glass!.at.position[1] - high(row.glass!) / 2;
const topOf = (row: Row): number => row.thing!.at.position[1] + high(row.thing!) / 2;
const arrivalOf = (object: WorldObject): { opacity: number; glass: number } | undefined => (object as WorldObject & { arrival?: { opacity: number; glass: number } }).arrival;

describe('LAB (D1598, D1605): the chosen glass over the thing that travels into it', () => {
  for (const [name, from, to] of [['Now to Places', NOW, PLACES], ['Places to Now', PLACES, NOW]] as const) {
    const there = name === 'Now to Places';
    it(`iPhone, ${name}: to the half the glass is lifted whole and clear, its floor over the thing's top on every frame`, () => {
      const rows = rowsOf(from, to, 'iphone').filter((row) => row.glass && row.thing && toIt(row, there) <= HALF);
      expect(rows.length).toBeGreaterThan(100);
      for (const row of rows) {
        expect(floorOf(row) - topOf(row), `F${row.frame}`).toBeGreaterThanOrEqual(LEAST_CLEAR_M);
        expect(arrivalOf(row.glass!)!.opacity, `F${row.frame}`).toBe(0);
      }
    });
    it(`iPhone, ${name}: from the half the lift is what is left of the half to the power named, one law on every frame`, () => {
      const rows = rowsOf(from, to, 'iphone').filter((row) => row.glass);
      expect(rows.length).toBeGreaterThan(200);
      for (const row of rows) {
        const share = toIt(row, there), gone = share <= HALF ? 1 : (1 - (share - HALF) / (1 - HALF)) ** LIFT_OVER_CHOSEN.power;
        expect(Math.abs(row.glass!.at.position[1] - (row.rest.at.position[1] + high(row.rest) * LIFT_HEIGHT_SHARE * gone)), `F${row.frame}`).toBeLessThan(EPS_M);
      }
    });
    it(`iPhone, ${name}: the thing forming inside is never ahead of its glass (D1605 a)`, () => {
      const all = rowsOf(from, to, 'iphone'), moveFrames = all.length - 1;
      const rows = all.filter((row) => row.glass && row.thing && row.thing.id !== 'now.sculpture');
      // The guard: the jar's name is worn for at least a quarter of the move's frames, counted from the move's own frame count,
      // and on every frame from its first to the jar's end of the move (the last frame there, the first frame back).
      expect(rows.length).toBeGreaterThanOrEqual(Math.round(moveFrames * LEAST_JAR_NAMED_SHARE));
      expect(there ? rows[rows.length - 1].frame : rows[0].frame, 'the end of the move at the jar').toBe(there ? moveFrames : 0);
      expect(rows[rows.length - 1].frame - rows[0].frame + 1, 'no frame between them under another name').toBe(rows.length);
      for (const row of rows) {
        const glass = arrivalOf(row.glass!), thing = arrivalOf(row.thing!);
        expect((glass ? glass.opacity : 1) - (thing ? thing.glass : 1), `F${row.frame}`).toBeGreaterThanOrEqual(-EPS_M);
      }
    });
    it(`iPhone, ${name}: the glass goes one way only and clears by as much as it has risen`, () => {
      const rows = rowsOf(from, to, 'iphone').filter((row) => row.glass);
      const down = there ? 1 : -1;
      for (let i = 1; i < rows.length; i += 1) expect((floorOf(rows[i - 1]) - floorOf(rows[i])) * down, `F${rows[i].frame}`).toBeGreaterThanOrEqual(-EPS_M);
      for (const row of rows) {
        const arrival = arrivalOf(row.glass!);
        if (!arrival) continue;
        const gone = (row.glass!.at.position[1] - row.rest.at.position[1]) / (high(row.rest) * LIFT_HEIGHT_SHARE);
        expect(arrival.opacity, `F${row.frame}`).toBeCloseTo(1 - gone, 9);
      }
    });
    for (const layout of ['ipad', 'desktop'] as Layout[]) {
      it(`${layout}, ${name}: the two boxes do not meet in the plan, the lift is as it was (the traveller's way, number for number)`, () => {
        const rows = rowsOf(from, to, layout).filter((row) => row.glass);
        expect(rows.length).toBeGreaterThan(200);
        for (const row of rows) {
          const gone = there ? 1 - row.way : row.way;
          // To the rounding of this file's own sum; the equal frames themselves are proved against main by the probe (line for line) and by pixels.
          expect(Math.abs(row.glass!.at.position[1] - (row.rest.at.position[1] + high(row.rest) * LIFT_HEIGHT_SHARE * gone)), `F${row.frame}`).toBeLessThan(EPS_M);
        }
      });
    }
  }
});
