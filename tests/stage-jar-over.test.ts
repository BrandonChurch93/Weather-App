// LAB ONLY (D1598, D1605, the carry fault): the chosen dome's glass over the sculpture that travels into it, Now to Places and back.
// The move as the stage hands it to the drawers, frame by frame: on iPhone (the two boxes meet in the plan) the glass stays lifted
// and clear until the thing changes hands at the half, and comes down in the half after it, never fainter than the thing forming
// inside it.
// RESTATED under the lead's D1722 (Dec 14, 2026, 6:00 AM MT; way (a) on all three layouts: the thing goes straight to its rest seat and is not raised,
// the glass alone lifts and comes down over it): the law of the raise went with the raise. The lift now answers to the motion's own step bound
// (tests/motion-chosen.test.ts, the lift's step: the jar's height over the move's frames times FASTEST); on iPad and Desktop the glass is up until
// the thing is seated and comes down over it; the count of frames that carry the jar's own body has the floor of D1687 item 4.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame, WorldObject } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { moveEndBars, moveState, screenMove } from '../src/motion/moves';
import { LIFT_HEIGHT_SHARE } from '../src/motion/settings';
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
/** The lift's fastest step, as a multiple of the even step (the jar's height over the move's frames): tests/motion-chosen.test.ts, FASTEST. */
const LIFT_STEP_FASTEST = 4.2;
/** The least frames that carry the jar's own body in the move (the lead's D1687 item 4). */
const LEAST_BODY_FRAMES = 60;
/** The thing is on its seat when it stands this near the jar's own body's place at rest, in metres. */
const SEATED_M = 1e-6;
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

interface Row { frame: number; way: number; glass: WorldObject | undefined; thing: WorldObject | undefined; rest: WorldObject; seat: WorldObject }
/** Every frame of the move between the two addresses on that layout: the glass, the thing, the traveller's way, and the glass at its rest. */
function rowsOf(from: string, to: string, layout: Layout): Row[] {
  const move = screenMove(parseAddress(from, config).route, parseAddress(to, config).route), end = moveEndBars(move, START_BARS);
  const places = { from: parseAddress(from, config).place, to: parseAddress(to, config).place };
  const rows: Row[] = [];
  let frame = 0;
  for (let bars = START_BARS; bars < end + FRAME_BARS / 2; bars += FRAME_BARS, frame += 1) {
    const a = staged(from, bars, layout), b = staged(to, bars, layout), state = moveState(move, START_BARS, Math.min(bars, end));
    const objects = stageMove(asStaged(a), asStaged(b), state, undefined, places).objects as WorldObject[];
    const rest = [...a.objects, ...b.objects].find((one) => one.id === GLASS)!, seat = [...a.objects, ...b.objects].find((one) => one.id === THING[1])!;
    rows.push({ frame, way: state.travels.find((one) => one.name === TRAVELLER)!.place, glass: objects.find((one) => one.id === GLASS), thing: objects.find((one) => THING.includes(one.id)), rest, seat });
  }
  return rows;
}
/** The share of the thing's way to the glass: the traveller's way there, what is left of it back. */
const toIt = (row: Row, there: boolean): number => (there ? row.way : 1 - row.way);
const floorOf = (row: Row): number => row.glass!.at.position[1] - high(row.glass!) / 2;
const topOf = (row: Row): number => row.thing!.at.position[1] + high(row.thing!) / 2;
/** How far the thing stands from its seat, and whether its box meets the glass's in the plan. */
const fromSeat = (row: Row): number => Math.hypot(...row.thing!.at.position.map((n, i) => n - row.seat.at.position[i]));
const meets = (row: Row): boolean => Math.hypot(row.thing!.at.position[0] - row.glass!.at.position[0], row.thing!.at.position[2] - row.glass!.at.position[2]) < (row.glass!.box[0] * row.glass!.at.scale[0] + row.thing!.box[0] * row.thing!.at.scale[0]) / 2;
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
    it(`iPhone, ${name}: the lift steps by no more than the motion's own bound on every frame, the hold's release included (D1722)`, () => {
      const rows = rowsOf(from, to, 'iphone').filter((row) => row.glass);
      expect(rows.length).toBeGreaterThan(200);
      for (let i = 1; i < rows.length; i += 1) {
        const step = Math.abs(rows[i].glass!.at.position[1] - rows[i - 1].glass!.at.position[1]);
        expect(step, `F${rows[i].frame}`).toBeLessThanOrEqual(((high(rows[i].rest) * LIFT_HEIGHT_SHARE) / (rows.length - 1)) * LIFT_STEP_FASTEST + EPS_M);
      }
    });
    it(`iPhone, ${name}: the thing forming inside is never ahead of its glass (D1605 a)`, () => {
      const rows = rowsOf(from, to, 'iphone').filter((row) => row.glass && row.thing && row.thing.id !== 'now.sculpture');
      expect(rows.length).toBeGreaterThanOrEqual(LEAST_BODY_FRAMES);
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
      it(`${layout}, ${name}: the glass is up until the thing is seated and comes down over it, one way, and at the move's two ends it stands as at rest (D1722)`, () => {
        const rows = rowsOf(from, to, layout).filter((row) => row.glass);
        expect(rows.length).toBeGreaterThan(200);
        const down = there ? 1 : -1, liftOf = (row: Row): number => (row.glass!.at.position[1] - row.rest.at.position[1]) / (high(row.rest) * LIFT_HEIGHT_SHARE);
        for (let i = 1; i < rows.length; i += 1) expect((floorOf(rows[i - 1]) - floorOf(rows[i])) * down, `F${rows[i].frame}`).toBeGreaterThanOrEqual(-EPS_M);
        // Up: while the thing is off its seat and its box meets the glass's in the plan, the glass's floor is over the thing's top. The rest frames themselves are proved against main by pixels (0 px), not here.
        for (const row of rows) if (row.thing && fromSeat(row) > SEATED_M && meets(row)) expect(floorOf(row) - topOf(row), `F${row.frame}`).toBeGreaterThanOrEqual(LEAST_CLEAR_M);
        const [now, places] = there ? [rows[0], rows[rows.length - 1]] : [rows[rows.length - 1], rows[0]];
        expect(liftOf(now), 'the end at Now').toBeCloseTo(1, 9);
        expect(liftOf(places), 'the end at Places').toBeCloseTo(0, 9);
      });
    }
  }
});
