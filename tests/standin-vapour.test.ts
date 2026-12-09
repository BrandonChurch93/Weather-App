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

  it('in a change of kind the hero is seen on every frame, and at its least it is the vapour', () => {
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
      // Where the hero is another part, both bodies stand through the vapour's beat, the old one running down as the new one rises (`KIND_BODIES`,
      // src/motion/travellers.ts): the hero's least is where the two shares cross. Where it is one part, it is the whole vapour.
      const part = (side: Staged): string => side.objects.find((one) => one.id === SCULPTURE_ID)!.part;
      const cross = part(a) === part(b) ? 1 : motion.KIND_BODIES.wasGone / (motion.KIND_BODIES.wasGone + motion.KIND_BODIES.willRest);
      expect(least, `${from} to ${to}`).toBeGreaterThanOrEqual(VAPOUR_SEEN_SHARE * cross - 1e-9);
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
