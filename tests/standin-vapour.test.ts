// Fault 27: the stand-in drawer drew nothing for vapour, so the hero was gone at the half of a kind's change. Its vapour state is the
// same box, paler, and no frame of the move is empty of its hero.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { WorldArrival, WorldObject } from '../src/core/frame';
import * as motion from '../src/motion';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { SCULPTURE_ID } from '../src/scenes/plates';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { Color } from 'three';
import { standInEdge, standInHere, standInPale, standInThin } from '../src/world/standin';
import { EDGE_SHARE, THIN_SEEN_SHARES, VAPOUR_SEEN_SHARE } from '../src/world/standin/settings';
import { config } from './camera-shared';

const FRAMES_PER_BEAT = 30;
const boxOf = (arrival?: Partial<WorldArrival>): WorldObject =>
  ({ id: 'hero', part: 'glass', unit: 'm', at: { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [1, 1, 1], values: {}, ...(arrival ? { arrival: { way: 'cloud', share: 0.5, vapour: 0, glass: 1, opacity: 1, weatherBorn: false, ...arrival } } : {}) }) as WorldObject;
const staged = (kind: string): Staged => {
  const size = config.sizes.desktop;
  const frame = stageFrame({
    address: parseAddress(`/?kind=${kind}`, config),
    format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
  return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
};

describe("the stand-in's vapour state", () => {
  it('a box at rest is whole and not pale; clear glass in a move is as it was', () => {
    expect(standInHere(boxOf())).toBe(1);
    expect(standInPale(boxOf())).toBe(0);
    expect(standInHere(boxOf({ glass: 0.4, vapour: 0 }))).toBeCloseTo(0.4, 12);
    expect(standInPale(boxOf({ glass: 1, vapour: 1 }))).toBe(0);
  });

  it('all vapour and no glass is the paler box, seen at the named share, and a fade still fades it', () => {
    const vapour = boxOf({ glass: 0, vapour: 1 });
    expect(standInHere(vapour)).toBeCloseTo(VAPOUR_SEEN_SHARE, 12);
    expect(standInPale(vapour)).toBe(1);
    expect(standInHere(boxOf({ glass: 0, vapour: 1, opacity: 0.5 }))).toBeCloseTo(VAPOUR_SEEN_SHARE * 0.5, 12);
    expect(standInHere(boxOf({ glass: 0, vapour: 0 }))).toBe(0);
  });

  it('a thin part (light in the sky, Q6) is seen at its named share, at rest and in a move', () => {
    for (const [part, share] of Object.entries(THIN_SEEN_SHARES)) {
      expect(share).toBeGreaterThan(0);
      expect(share).toBeLessThan(0.5);
      expect(standInHere({ ...boxOf(), part })).toBe(share);
      expect(standInHere({ ...boxOf({ glass: 0.5 }), part })).toBeCloseTo(share * 0.5, 12);
    }
  });

  it('in a change of kind the hero is seen on every frame, and at its least it is the vapour at the least of its turn', () => {
    const kind = motion.MOVES['kind-to-kind'];
    const frames = Math.round(kind.lengthBeats * FRAMES_PER_BEAT);
    for (const [from, to] of [['rainbow', 'sunny'], ['sunny', 'thunderstorm'], ['fog', 'snow']] as const) {
      const a = staged(from);
      const b = staged(to);
      let least = 1;
      for (let f = 0; f <= frames; f += 1) {
        const now = motion.stageMove(a, b, motion.moveState(kind, 0, motion.barsOfBeats(f / FRAMES_PER_BEAT), { film: true }));
        const heroes = now.objects.filter((one) => one.id === SCULPTURE_ID || one.id.startsWith(`${SCULPTURE_ID}.`));
        const seen = Math.max(0, ...heroes.map(standInHere));
        expect(seen, `${from} to ${to}, frame ${f}`).toBeGreaterThan(0);
        least = Math.min(least, seen);
      }
      // Restated Dec 11, 2026 (the change of kind by turns, src/motion/stageMove.ts): the hero's least was the whole vapour while the old body held
      // whole to the half and was swapped there; by turns it is the vapour times `KIND_BODIES.least`, and still no frame is empty.
      expect(least, `${from} to ${to}`).toBeGreaterThanOrEqual(VAPOUR_SEEN_SHARE * motion.KIND_BODIES.least - 1e-9);
    }
  });

  it('ONLY in a pair of parts ruled to cross (KIND_BODIES.pairs) both bodies stand thin through the vapour\'s beat, so there the hero\'s least is the vapour times the share at which the two cross; no other pair carries a second body', () => {
    const kind = motion.MOVES['kind-to-kind'];
    const frames = Math.round(kind.lengthBeats * FRAMES_PER_BEAT);
    const bodies = motion.KIND_BODIES, second = (id: string): boolean => id.endsWith(bodies.was) || id.endsWith(bodies.will);
    const part = (side: Staged): string => side.objects.find((one) => one.id === SCULPTURE_ID)!.part;
    const at = (a: Staged, b: Staged, f: number) => motion.stageMove(a, b, motion.moveState(kind, 0, motion.barsOfBeats(f / FRAMES_PER_BEAT), { film: true })).objects;
    // The one pair the lead has seen (Dec 9, 2026, 4:13 AM MT): the crescent of partly cloudy night to the full moon's ball, that way round.
    expect(bodies.pairs).toEqual([['partly-cloudy-night-crescent', 'full-moon-sphere']]);
    const a = staged('partly_cloudy_night'), b = staged('full_moon');
    expect([part(a), part(b)]).toEqual(bodies.pairs[0]);
    let least = 1, two = 0;
    for (let f = 0; f <= frames; f += 1) {
      const heroes = at(a, b, f).filter((one) => one.id === SCULPTURE_ID || one.id.startsWith(`${SCULPTURE_ID}.`));
      const seen = Math.max(0, ...heroes.map(standInHere));
      expect(seen, `frame ${f}`).toBeGreaterThan(0);
      least = Math.min(least, seen);
      if (heroes.some((one) => second(one.id))) two += 1;
    }
    expect(two).toBeGreaterThan(0);
    const cross = bodies.wasGone / (bodies.wasGone + bodies.willRest);
    expect(least).toBeGreaterThanOrEqual(VAPOUR_SEEN_SHARE * cross - 1e-9);
    expect(least).toBeLessThan(VAPOUR_SEEN_SHARE);
    // Every other change of part keeps the tree's form: one body with the name, and none beside it, on every frame. The pair the other way round too.
    for (const [from, to] of [['rainbow', 'sunny'], ['sunny', 'cloudy'], ['sunny', 'thunderstorm'], ['fog', 'snow'], ['clear_night', 'full_moon'], ['full_moon', 'partly_cloudy_night']] as const) {
      const c = staged(from), d = staged(to);
      for (let f = 0; f <= frames; f += 1) expect(at(c, d, f).filter((one) => second(one.id)).map((one) => one.id), `${from} to ${to}, frame ${f}`).toEqual([]);
    }
  });

  it('two parts that are one form (KIND_BODIES.stays; kit/spec/MOTION.md 9.3, "the glass stays") do not cloud over: each small star of partly cloudy night goes whole to the full moon\'s nearest seat through the vapour\'s own beat', () => {
    const kind = motion.MOVES['kind-to-kind'];
    const frames = Math.round(kind.lengthBeats * FRAMES_PER_BEAT);
    const stays = motion.KIND_BODIES.stays;
    // One pair, that way round only: full moon to partly cloudy night keeps the tree's form until it is seen.
    expect(stays).toEqual([['partly-cloudy-night-small-stars', 'full-moon-small-stars']]);
    const a = staged('partly_cloudy_night'), b = staged('full_moon');
    const starsOf = (objects: readonly WorldObject[]) => objects.filter((one) => one.id.startsWith('now.star.'));
    const from = starsOf(a.objects), to = starsOf(b.objects);
    expect(from.map((one) => one.part)).toEqual([stays[0][0], stays[0][0], stays[0][0]]);
    expect(to.map((one) => one.part)).toEqual([stays[0][1], stays[0][1], stays[0][1]]);
    // The names pair near seats: no star's way is longer than it would be under any other pairing of the three.
    const far = (names: readonly string[]): number => from.reduce((sum, one, n) => { const next = to.find((other) => other.id === names[n])!; return sum + Math.hypot(next.at.position[0] - one.at.position[0], next.at.position[1] - one.at.position[1]); }, 0);
    const ids = from.map((one) => one.id), [p, q, r] = ids;
    for (const other of [[p, r, q], [q, p, r], [q, r, p], [r, p, q], [r, q, p]]) expect(far(ids)).toBeLessThan(far(other));
    const wayOf = (one: WorldObject, n: number): number => { const [x0, x1] = [from[n].at.position[0], to.find((other) => other.id === one.id)!.at.position[0]]; return (one.at.position[0] - x0) / (x1 - x0); };
    let before = [0, 0, 0];
    for (let f = 0; f <= frames; f += 1) {
      // By name: the list is in the old kind's order while the move runs and in the new kind's once it has ended.
      const stars = starsOf(motion.stageMove(a, b, motion.moveState(kind, 0, motion.barsOfBeats(f / FRAMES_PER_BEAT), { film: true })).objects).sort((one, other) => ids.indexOf(one.id) - ids.indexOf(other.id));
      // Three stars on every frame, each under its own name, none beside it, and each whole glass.
      expect(stars.map((one) => one.id), `frame ${f}`).toEqual(ids);
      for (const one of stars) expect(one.arrival === undefined || (one.arrival.glass === 1 && one.arrival.vapour === 0 && one.arrival.opacity === 1), `frame ${f} ${one.id}`).toBe(true);
      // Never back: each is as far along its way as on the frame before, or farther. At rest before the beat and after it.
      const ways = stars.map(wayOf);
      ways.forEach((way, n) => expect(way, `frame ${f} ${stars[n].id}`).toBeGreaterThanOrEqual(before[n] - 1e-9));
      if (f <= FRAMES_PER_BEAT) ways.forEach((way) => expect(way, `frame ${f}`).toBeCloseTo(0, 9));
      if (f >= FRAMES_PER_BEAT * 2) ways.forEach((way) => expect(way, `frame ${f}`).toBeCloseTo(1, 9));
      before = ways;
    }
  });

  it('an arriving stand-in shows its `form` share: from the first frame of its form the ring of Wind is seen, and never less than the frame before (the keeper\'s find in Now to Wind)', () => {
    const move = motion.MOVES['screen-to-screen'];
    const frames = Math.round(move.lengthBeats * FRAMES_PER_BEAT);
    const stagedAt = (path: string): Staged => {
      const size = config.sizes.desktop;
      const frame = stageFrame({
        address: parseAddress(path, config),
        format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
        motionBars: 0,
        worldMs: Date.parse(config.showcase.moment),
        place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
        values: null,
        config,
      });
      return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
    };
    const a = stagedAt('/');
    const b = stagedAt('/wind');
    let first = -1;
    let last = 0;
    for (let f = 0; f <= frames; f += 1) {
      const now = motion.stageMove(a, b, motion.moveState(move, 0, motion.barsOfBeats(f / FRAMES_PER_BEAT), { film: true }));
      const ring = now.objects.find((one) => one.id === 'wind.ring');
      if (!ring) continue;
      if (first < 0) first = f;
      const seen = standInHere(ring);
      // The first frame it is handed may be the very start of its form (share 0); from the next it is seen.
      if (f > first) expect(seen, `frame ${f}`).toBeGreaterThan(0);
      expect(seen, `frame ${f}`).toBeGreaterThanOrEqual(last - 1e-9);
      last = seen;
    }
    expect(first).toBeGreaterThanOrEqual(0);
    expect(first).toBeLessThan(frames);
    expect(last).toBe(1);
  });

  it('Places to Now at another place (the Places clip, frames 540 and 659 of 720): what the mover hands of the leaving and of the arriving screen is seen', () => {
    const stagedAt = (path: string): Staged => {
      const size = config.sizes.desktop;
      const address = parseAddress(path, config);
      const frame = stageFrame({
        address,
        format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
        motionBars: 0,
        worldMs: Date.parse(config.showcase.moment),
        place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
        values: null,
        config,
      });
      return { camera: frame.camera, air: frame.air, objects: [...frame.objects] };
    };
    const a = stagedAt('/places');
    const b = stagedAt('/?place=seattle-wa');
    const move = motion.MOVES['screen-to-screen'];
    const at = (beat: number) => motion.stageMove(a, b, motion.moveState(move, 0, motion.barsOfBeats(beat), { film: true })).objects.filter((one) => !one.id.startsWith('world.'));
    // A quarter of the move in: every dome and plate of Places is handed in vapour, and seen at the vapour's share.
    const leaving = at(move.lengthBeats / 4);
    expect(leaving.length).toBeGreaterThan(0);
    for (const one of leaving) {
      expect(one.id.startsWith('places.'), one.id).toBe(true);
      // A thin piece (the fall's box of air under a dome's weather) is seen at its own share of that.
      expect(standInHere(one), one.id).toBeGreaterThanOrEqual((standInThin(one) ?? 1) * VAPOUR_SEEN_SHARE - 1e-9);
    }
    // Three quarters in: Now's sculpture and plates are handed, and seen.
    const arriving = at((move.lengthBeats * 3) / 4);
    expect(arriving.some((one) => one.id === SCULPTURE_ID)).toBe(true);
    for (const one of arriving) expect(standInHere(one), one.id).toBeGreaterThanOrEqual(VAPOUR_SEEN_SHARE - 1e-9);
  });

  it('a box\'s edges are darker than its faces by `EDGE_SHARE` (fault 18: a pale box on a pale ground)', () => {
    const pale = new Color(0xd9e4ee);
    const edge = standInEdge(pale);
    expect(edge.r).toBeCloseTo(pale.r * EDGE_SHARE, 6);
    expect(edge.g).toBeCloseTo(pale.g * EDGE_SHARE, 6);
    expect(edge.b).toBeCloseTo(pale.b * EDGE_SHARE, 6);
    expect(EDGE_SHARE).toBeLessThan(1);
    expect(pale.getHex()).toBe(0xd9e4ee);
  });
});
