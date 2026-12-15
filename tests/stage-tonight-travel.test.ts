// LAB: THE HOURS TRAVEL FROM THE RING TO THEIR PLACES OVER THE RIBBON (kit/spec/MOTION.md 9.4, Now to Tonight; the lead's
// D1830 (4) and D1847 (6): on main the stage stood empty near frame 120 of the move and the hours came up late as flat shapes).
// The ring's hour and Tonight's hour that read the same hour of the list are one thing all the way (src/motion/travellers.ts,
// CARRIED_BY_VALUE; the keeper's files, a lab touch), and the showcase sculpture becomes the first hour (CARRIED).
// The numbers are read from the settings and the staged frames, never typed.
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import { TONIGHT_SHOWCASE_BEATS, TONIGHT_TRAVEL_BEATS } from '../src/motion/moves';
import { CARRIED, CARRIED_BY_VALUE, CARRIED_UNDER_VAPOUR, numberIn } from '../src/motion/travellers';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { HOVER_ID_START, HOVER_NOT_PARTS, WORLD_ID_START } from '../src/scenes/settings';
import { TONIGHT_HOURS_PART, TONIGHT_HOURS_SHARE } from '../src/world/small/settings';

const config = loadConfig();
const moment = Date.parse(config.showcase.moment);
/** The layouts whose Now stages the ring. */
const RINGED: Layout[] = ['ipad', 'iphone'];
const START_BARS = 3.37;
const FRAMES_PER_BAR = 60 * motion.liveSecondsOfBars(1);
const FRAME_BARS = 1 / FRAMES_PER_BAR;
const PAIR = CARRIED_BY_VALUE[0];

const address = (path: string): Address => parseAddress(`${path}?mode=capture`, config);
const shown = (path: string, layout: Layout): motion.Shown => ({ address: address(path), layout });
function frameOf(state: motion.Shown, motionBars: number): WorldFrame {
  const size = config.sizes[state.layout];
  return stageFrame({
    address: state.address,
    format: { layout: state.layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars,
    worldMs: moment,
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -420 },
    values: null,
    config,
  });
}
const real = (state: motion.Shown, motionBars: number): Staged => {
  const frame = frameOf(state, motionBars);
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};
/** Every frame of the move between two screens: the frame's number and its objects. */
function walk(from: motion.Shown, to: motion.Shown): { frames: WorldObject[][]; a: Staged; b: Staged; startsAt: number } {
  let mover = motion.moverFollow(motion.moverAt(from), to, START_BARS);
  expect(mover.legs.length).toBe(1);
  const count = Math.round((mover.legs[0].move.lengthBeats / 4) * FRAMES_PER_BAR) + Math.ceil(FRAMES_PER_BAR / 4);
  // The frame of this walk at which the hours' travel starts, read from the leg the mover made: a live move ends on a beat
  // (moveEndBars), so its travellers' beats are a share of a longer time than the written one.
  const leg = mover.legs[0];
  const share = leg.move.travels.find((one) => one.name === PAIR.traveller)!.fromBeat / leg.move.lengthBeats;
  const startsAt = (leg.startedAtBars - START_BARS + share * (motion.moveEndBars(leg.move, leg.startedAtBars) - leg.startedAtBars)) * FRAMES_PER_BAR;
  const frames: WorldObject[][] = [];
  for (let f = 0; f <= count; f += 1) {
    const bars = START_BARS + f * FRAME_BARS;
    mover = motion.moverSettle(mover, bars);
    frames.push([...motion.moverStaged(mover, bars, (state) => real(state, bars)).objects]);
  }
  return { frames, a: real(from, START_BARS), b: real(to, START_BARS), startsAt };
}
const ringHours = (staged: Staged): WorldObject[] => staged.objects.filter((object) => numberIn(PAIR.one, object.id) !== null);
const tonightHours = (staged: Staged): WorldObject[] => staged.objects.filter((object) => numberIn(PAIR.other, object.id) !== null);
/** The ends of the pair on a layout: Tonight's hours the ring shows too, each with its ring hour; not the hour the showcase becomes (CARRIED). */
const ends = (a: Staged, b: Staged): { ring: WorldObject; hour: WorldObject }[] => tonightHours(b).filter((hour) => !CARRIED.some((pair) => pair.other === hour.id)).flatMap((hour) => {
  const ring = ringHours(a).find((one) => one.values[PAIR.key] === hour.values[PAIR.key]);
  return ring ? [{ ring, hour }] : [];
});

describe('LAB: Now into Tonight, the hours travel from the ring', () => {
  it('the pair draws by the small things own share of the box', () => {
    expect(PAIR.spanOne).toBe(TONIGHT_HOURS_SHARE);
    expect(CARRIED.some((pair) => pair.traveller === 'showcase-to-first-hour')).toBe(true);
  });
  it('the showcase starts no later than the hours and is at the first hour before the hours are at rest', () => {
    expect(TONIGHT_SHOWCASE_BEATS[0]).toBeLessThanOrEqual(TONIGHT_TRAVEL_BEATS[0]);
    expect(TONIGHT_SHOWCASE_BEATS[1]).toBeLessThan(TONIGHT_TRAVEL_BEATS[1]);
  });
  for (const layout of RINGED) {
    it(`${layout}: some of Tonight's hours are the ring's, and no frame of the move is without them`, () => {
      const { frames, a, b, startsAt } = walk(shown('/now', layout), shown('/tonight', layout));
      const pairs = ends(a, b);
      expect(pairs.length).toBeGreaterThan(0);
      // The first frame after the travel's start: until then the hour is the ring's own, in the ring's part.
      const firstAway = Math.floor(startsAt + 1e-9) + 1;
      for (const [f, objects] of frames.entries()) {
        for (const { ring, hour } of pairs) {
          const one = objects.filter((object) => object.id === ring.id || object.id === hour.id);
          expect(one.length, `frame ${f}, ${ring.id}`).toBe(1);
          // Until its travel starts (TONIGHT_TRAVEL_BEATS, after the showcase has begun to draw back) it is the ring's own hour in
          // the ring's part; on its way it is whole (no arrival) and it wears Tonight's part, so the tube goes by the hours that stay.
          const first = frames.findIndex((those) => those.some((object) => (object.id === ring.id || object.id === hour.id) && object.part === TONIGHT_HOURS_PART));
          expect(first, `${ring.id} first wears Tonight's part`).toBe(firstAway);
          if (f > 0 && f < first) expect(one[0].part, `frame ${f}, ${ring.id}`).toBe(ring.part);
          if (f >= first && f < frames.length - 1) {
            expect(one[0].arrival, `frame ${f}, ${ring.id}`).toBeUndefined();
            expect(one[0].part, `frame ${f}, ${ring.id}`).toBe(TONIGHT_HOURS_PART);
          }
        }
      }
    });
    it(`${layout}: a travelling hour never holds or turns back, and its drawn width eases from the ring's to Tonight's`, () => {
      const { frames, a, b } = walk(shown('/now', layout), shown('/tonight', layout));
      for (const { ring, hour } of ends(a, b)) {
        const way = frames.map((objects) => objects.find((object) => object.id === ring.id || object.id === hour.id)!);
        const whole = Math.hypot(...hour.at.position.map((v, i) => v - ring.at.position[i]));
        let gone = 0;
        const bore: number[] = [];
        for (let f = 1; f < way.length; f += 1) {
          const now = Math.hypot(...way[f].at.position.map((v, i) => v - ring.at.position[i]));
          expect(now, `frame ${f}, ${ring.id}`).toBeGreaterThanOrEqual(gone - 1e-9);
          gone = now;
          // On its way it bears the pair's share for its drawer: 1 at the ring, 0 at Tonight's place, never turning back.
          const share = way[f].values[PAIR.shareKey!], before = way[f - 1].values[PAIR.shareKey!];
          if (typeof share === 'number') {
            bore.push(share);
            expect(share, `frame ${f}, ${ring.id}`).toBeGreaterThanOrEqual(0);
            expect(share, `frame ${f}, ${ring.id}`).toBeLessThanOrEqual(1);
            if (typeof before === 'number') expect(share, `frame ${f}, ${ring.id}`).toBeLessThanOrEqual(before + 1e-9);
          }
          const drawn = way[f].box[0] * (way[f].part === TONIGHT_HOURS_PART ? TONIGHT_HOURS_SHARE : 1);
          const low = Math.min(ring.box[0], hour.box[0] * TONIGHT_HOURS_SHARE), high = Math.max(ring.box[0], hour.box[0] * TONIGHT_HOURS_SHARE);
          expect(drawn, `frame ${f}, ${ring.id}`).toBeGreaterThanOrEqual(low - 1e-9);
          expect(drawn, `frame ${f}, ${ring.id}`).toBeLessThanOrEqual(high + 1e-9);
        }
        expect(gone).toBeCloseTo(whole, 9);
        expect(bore.length).toBeGreaterThan(100);
        expect(bore[0]).toBeGreaterThan(0.99);
        expect(bore[bore.length - 1]).toBeLessThan(0.01);
      }
    });
    it(`${layout}: the way back is the mirror, ending on the ring's own hours`, () => {
      const { frames, a, b } = walk(shown('/tonight', layout), shown('/now', layout));
      const last = frames[frames.length - 1];
      for (const { ring } of ends(b, a)) expect(last.find((object) => object.id === ring.id)).toEqual(b.objects.find((object) => object.id === ring.id));
      for (const objects of frames) expect(new Set(objects.map((object) => object.id)).size).toBe(objects.length);
    });
    it(`${layout}: the ring keeps the place of every hour that travels, there and back, and nothing of the place-giver stands`, () => {
      expect(PAIR.placeGiver).toBeDefined();
      expect(PAIR.shareKey).toBe('ring');
      for (const [from, to] of [['/now', '/tonight'], ['/tonight', '/now']] as const) {
        const { frames, a, b } = walk(shown(from, layout), shown(to, layout));
        const now = from === '/now' ? a : b, rings = ringHours(now), ringPart = rings[0].part;
        const pairs = from === '/now' ? ends(a, b) : ends(b, a);
        // While the ring's end is staged at all (the move's own frames), its part holds as many hours as the ring has, each at its rest place.
        for (const [f, objects] of frames.entries()) {
          const inPart = objects.filter((object) => object.part === ringPart && typeof object.values.hour === 'number');
          if (inPart.length === 0) continue;
          expect(inPart.length, `${from}, frame ${f}`).toBe(rings.length);
          for (const { ring } of pairs) {
            const giver = objects.find((object) => object.id === PAIR.placeGiver + ring.id);
            if (objects.some((object) => object.id === ring.id && object.part === ringPart)) { expect(giver, `${from}, frame ${f}`).toBeUndefined(); continue; }
            expect(giver, `${from}, frame ${f}, ${ring.id}`).toBeDefined();
            expect(giver!.at.position).toEqual(ring.at.position);
            expect(giver!.box).toEqual(ring.box);
            expect([giver!.arrival?.glass, giver!.arrival?.vapour, giver!.arrival?.opacity]).toEqual([0, 0, 0]);
          }
        }
      }
    });
  }
});

describe('LAB: Now into Tonight, the showcase draws back and becomes the first hour', () => {
  const pair = CARRIED.find((one) => one.traveller === 'showcase-to-first-hour')!;
  const law = CARRIED_UNDER_VAPOUR.find((one) => one.traveller === pair.traveller)!;
  it('its drawn width is read by the small things own share of the box', () => {
    expect(law.spanOther).toBe(TONIGHT_HOURS_SHARE);
    expect(law.at + law.over).toBeLessThanOrEqual(1);
    expect(law.at - law.over).toBeGreaterThan(0.5);
  });
  for (const layout of ['desktop', 'ipad', 'iphone'] as Layout[]) {
    it(`${layout}: no frame is without it, no frame swaps a whole body for another, and the two bodies are one size where both stand`, () => {
      const { frames } = walk(shown('/now', layout), shown('/tonight', layout));
      let together = 0, firstNew = -1, lastOld = -1;
      for (const [f, objects] of frames.entries()) {
        const was = objects.find((object) => object.id === pair.one), will = objects.find((object) => object.id === pair.other);
        expect(Boolean(was) || Boolean(will), `frame ${f}`).toBe(true);
        if (was) lastOld = f;
        // Rigid glass (kit/spec/MOTION.md 2.3, line 257): from its first glass the new body's box is its own at rest; it eases only while it is vapour alone.
        if (will && (will.arrival?.glass ?? 1) > 0) expect(will.box, `frame ${f}`).toEqual(frames[frames.length - 1].find((object) => object.id === pair.other)!.box);
        if (will && firstNew < 0) firstNew = f;
        if (was && will) {
          together += 1;
          // The one thins as the other gathers, in one box as it is drawn. On the joined schedule (D1897, `glassUntil` past `-cross`) the old body thins as
          // one thing: no frame shows its vapour without its glass, and its glass is never more whole than its vapour. The new one is vapour alone.
          // At the kit's letter (`glassUntil` at `-cross`, MOTION 9.1) the old glass is clouded over before its vapour thins: no glass here.
          if (law.glassUntil <= -law.cross) expect(was.arrival?.glass, `frame ${f}`).toBe(0);
          else {
            expect(was.arrival?.glass ?? 0, `frame ${f}`).toBeGreaterThan(0);
            expect(was.arrival?.glass ?? 0, `frame ${f}`).toBeLessThanOrEqual((was.arrival?.vapour ?? 0) + 1e-9);
          }
          expect(will.arrival?.glass, `frame ${f}`).toBe(0);
          expect((was.arrival?.vapour ?? 0) + (will.arrival?.vapour ?? 0), `frame ${f}`).toBeCloseTo(1, 9);
          expect(was.box[0], `frame ${f}`).toBeCloseTo(will.box[0] * TONIGHT_HOURS_SHARE, 9);
          // One place across and in depth; the old body stands no lower, and higher by no more than `riseOne` of the hour's box.
          expect(was.at.position[0], `frame ${f}`).toBeCloseTo(will.at.position[0], 9);
          expect(was.at.position[2], `frame ${f}`).toBeCloseTo(will.at.position[2], 9);
          const rise = was.at.position[1] - will.at.position[1], most = law.riseOne * frames[frames.length - 1].find((object) => object.id === pair.other)!.box[1];
          expect(rise, `frame ${f}`).toBeGreaterThanOrEqual(0);
          expect(rise, `frame ${f}`).toBeLessThanOrEqual(most + 1e-9);
        }
      }
      expect(together).toBeGreaterThan(2);
      expect(firstNew).toBeLessThan(lastOld);
      // It draws back before it changes hands: where the new body is first seen the old one is nearer the hour's size than its own.
      const start = frames[0].find((object) => object.id === pair.one)!, end = frames[frames.length - 1].find((object) => object.id === pair.other)!;
      const atChange = frames[firstNew].find((object) => object.id === pair.one)!;
      expect(Math.abs(atChange.box[0] - end.box[0] * TONIGHT_HOURS_SHARE)).toBeLessThan(Math.abs(atChange.box[0] - start.box[0]));
    });
  }
  it('the rise is the cloud own (risesFor); a crescent ends by its own span, rise and aside (endsFor)', () => {
    const of = (path: string, kind: string): motion.Shown => ({ address: parseAddress(`${path}?mode=capture&kind=${kind}`, config), layout: 'iphone' });
    expect(law.risesFor).toEqual(['glass']);
    const own = law.endsFor['clear-night-crescent'];
    expect(own.span).toBeGreaterThan(0);
    expect(own.span).toBeLessThan(law.spanOther);
    expect(own.rise).toBeGreaterThan(0);
    expect(own.rise).toBeLessThan(law.riseOne);
    for (const [kind, rise, aside, span] of [['clear_night', own.rise, own.aside, own.span], ['cloudy', law.riseOne, 0, law.spanOther]] as const) {
      const { frames } = walk(of('/now', kind), of('/tonight', kind));
      const end = frames[frames.length - 1].find((object) => object.id === pair.other)!;
      type One = (typeof frames)[number][number];
      let together = 0, last: { was: One; will: One } | undefined;
      for (const objects of frames) {
        const was = objects.find((object) => object.id === pair.one), will = objects.find((object) => object.id === pair.other);
        if (was && will) { together += 1; last = { was, will }; }
      }
      expect(together, kind).toBeGreaterThan(2);
      // The old body draws toward the hour's place lifted by its rise and set aside by its aside, and toward the hour's box at its span:
      // on the last frame the two stand together it is over the hour's middle, right of it only where an aside is named, and never under its span.
      const up = last!.was.at.position[1] - last!.will.at.position[1], right = last!.was.at.position[0] - last!.will.at.position[0];
      expect(rise, kind).toBeGreaterThan(0);
      expect(up, kind).toBeGreaterThan(0);
      if (aside === 0) expect(right, kind).toBeCloseTo(0, 9);
      else expect(right, kind).toBeGreaterThan(0);
      expect(last!.was.box[0], kind).toBeGreaterThanOrEqual(end.box[0] * span);
    }
  });
  // LAB: the showcase is its body with its pieces and its fall. "The showcase sculpture draws back and becomes the first hour sculpture" (kit/spec/MOTION.md line 1142);
  // "The sculpture's rain is born at the beads on its underside" (line 174). MEASURED on b362af8c8 at 393 x 852, frame 56: the pieces stood where the showcase had stood
  // with the body 0.14 to 0.17 m left of them; on c5a3dbd8f the rain as well.
  for (const kind of ['showers', 'cold', 'tornado', 'ice', 'cloudy']) {
    it(`${kind}: every piece of the showcase keeps its place about the body's middle at the body's share, and clouds over no sooner than the body`, () => {
      const of = (path: string): motion.Shown => ({ address: parseAddress(`${path}?mode=capture&kind=${kind}`, config), layout: 'iphone' });
      const { frames, a, b } = walk(of('/now'), of('/tonight'));
      const there = new Set(b.objects.map((object) => object.id));
      const restBody = a.objects.find((object) => object.id === pair.one)!;
      const pieces = a.objects.filter((object) => object !== restBody && object.id.startsWith(HOVER_ID_START) && !HOVER_NOT_PARTS.includes(object.part) && !there.has(object.id));
      expect(pieces.length, kind).toBeGreaterThan(0);
      let moved = 0;
      for (const [f, objects] of frames.entries()) {
        const body = objects.find((object) => object.id === pair.one);
        if (!body) {
          // The body gone, no piece of it is left behind.
          if (f > 0 && objects.some((object) => object.id === pair.other)) for (const piece of pieces) expect(objects.some((object) => object.id === piece.id), `frame ${f} ${piece.id}`).toBe(false);
          continue;
        }
        const by = body.box[0] / restBody.box[0];
        if (by >= 1) continue;
        // The old screen as it stands on this frame's own beat (a piece hovers by its own start, src/scenes/hover.ts): the piece's place about the body is read there.
        const now = real(of('/now'), START_BARS + f * FRAME_BARS).objects, nowBody = now.find((object) => object.id === pair.one)!;
        for (const still of pieces) {
          const piece = objects.find((object) => object.id === still.id), rest = now.find((object) => object.id === still.id)!;
          if (!piece) continue;
          moved += 1;
          for (const i of [0, 1, 2]) {
            expect(piece.at.position[i] - body.at.position[i], `frame ${f} ${rest.id} place ${i}`).toBeCloseTo((rest.at.position[i] - nowBody.at.position[i]) * by, 9);
            expect(piece.box[i], `frame ${f} ${rest.id} box ${i}`).toBeCloseTo(rest.box[i] * by, 9);
          }
          expect(piece.arrival?.glass ?? 1, `frame ${f} ${rest.id} glass`).toBeCloseTo(body.arrival?.glass ?? 1, 9);
          expect(piece.arrival?.vapour ?? 1, `frame ${f} ${rest.id} vapour`).toBeCloseTo(body.arrival?.vapour ?? 1, 9);
        }
      }
      expect(moved, kind).toBeGreaterThan(pieces.length * 10);
    });
  }
  it('a fall of the world goes with the body it hangs from: under its middle, as wide as its share, its foot where it stood', () => {
    const of = (path: string): motion.Shown => ({ address: parseAddress(`${path}?mode=capture&kind=showers`, config), layout: 'iphone' });
    const { frames, a } = walk(of('/now'), of('/tonight'));
    const restBody = a.objects.find((object) => object.id === pair.one)!;
    const restFall = a.objects.find((object) => object.id.startsWith(WORLD_ID_START) && object.part === 'rain')!;
    expect(restFall).toBeDefined();
    const foot = (one: WorldObject): number => one.at.position[1] - (one.box[1] * one.at.scale[1]) / 2;
    let moved = 0;
    for (const [f, objects] of frames.entries()) {
      const body = objects.find((object) => object.id === pair.one), fall = objects.find((object) => object.id === restFall.id);
      if (!body || !fall || body.box[0] >= restBody.box[0]) continue;
      moved += 1;
      expect(fall.at.position[0] - body.at.position[0], `frame ${f}`).toBeCloseTo(restFall.at.position[0] - restBody.at.position[0], 9);
      expect(fall.box[0] / restFall.box[0], `frame ${f}`).toBeCloseTo(body.box[0] / restBody.box[0], 9);
      expect(foot(fall), `frame ${f}`).toBeCloseTo(foot(restFall), 9);
    }
    expect(moved).toBeGreaterThan(10);
  });
});
