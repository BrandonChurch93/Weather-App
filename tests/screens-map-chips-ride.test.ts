// The Map's chips and the land that comes (the stage's line of 4:38 PM MT, Dec 11, 2026): on Now to Map the chips
// stood at their rest places from the move's half while the land still rose under them, far from those places.
// Chips are fixed to their points on the slab (kit/spec/MOTION.md 8.2) and the interface knows the points of the
// slab at rest alone, so until the stage hands a point's place inside a move the chips are not drawn while the
// land is far from its rest: none before the slab is CHIPS_LAND_FROM of its way, whole when it rests, and the
// same backwards as it sinks. They do not slide yet.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import { CHIPS_LAND_FROM, SLAB_TRAVELLER, chipsWithLand } from '../src/ui/screens/group3/chips';
import map from '../src/ui/screens/map';
import { fromDisk } from './dataSet';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
const never = () => undefined;
const ROOT = join(__dirname, '..');
const json = (file: string) => fromDisk(join(ROOT, file));
const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
const at = (route: string) => ({ route, place: 'denver-co', layer: 'rain', view: null, step: 0, recorded: null, kind: null, time: null });

/** The Map in a move between `from` and `to` whose slab is `place` of its way; with no `from`, at rest. */
function props(values: Values, size: readonly [number, number], from?: string, to?: string, place = 0, traveller = SLAB_TRAVELLER): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: at('map'),
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    move: from === undefined ? null : { from: at(from), to: at(to!), move: { name: 'screen-to-screen', lengthBeats: 4, travels: [{ name: traveller, word: 'swell', fromBeat: 0, toBeat: 4 }] }, state: { running: true, done: false, beat: 4 * place, share: place, travels: [{ name: traveller, word: 'swell', share: place, place }] } },
  } as unknown as ScreenProps;
}

/** How much of each chip is there by the land: the share on the chips' own wrap, 1 where there is none. */
function rides(given: ScreenProps): number[] {
  return map.parts(given).filter((part) => part.name.startsWith('chip:')).map((part) => {
    const m = /<span style="display:block;opacity:([0-9.]+)" data-chip-ride="([0-9.]+)">/.exec(renderToStaticMarkup(part.content as never));
    if (m) expect(Number(m[1])).toBeCloseTo(Number(m[2]), 3);
    return m ? Number(m[2]) : 1;
  });
}

describe('how much of the chips is there by the land', () => {
  it('none until the slab is CHIPS_LAND_FROM of its way, whole at its rest, and evenly between', () => {
    expect(CHIPS_LAND_FROM).toBe(0.95);
    expect(chipsWithLand(undefined, true)).toBe(1);
    for (const place of [0, 0.5, 0.9, CHIPS_LAND_FROM]) expect(chipsWithLand(place, true)).toBe(0);
    expect(chipsWithLand(0.975, true)).toBeCloseTo(0.5, 9);
    expect(chipsWithLand(1, true)).toBe(1);
  });
  it('the same backwards as the slab sinks', () => {
    expect(chipsWithLand(0, false)).toBe(1);
    expect(chipsWithLand(0.025, false)).toBeCloseTo(0.5, 9);
    for (const place of [0.05, 0.5, 1]) expect(chipsWithLand(place, false)).toBe(0);
  });
});

describe('the Map on the showcase day', () => {
  let values: Values;
  beforeAll(async () => {
    const config = loadConfig();
    const address = parseAddress('/map?mode=capture&place=denver-co&layer=rain', config);
    const source = createSource(config, address, { places: () => json('data/places/places.json'), shipped: json, sameOrigin: json, sameOriginBytes: bytes, shippedBytes: bytes } as never);
    await source.load(address);
    values = source.values(address, Date.parse(config.showcase.moment)) as unknown as Values;
  });

  it('at rest every chip is whole and wears no wrap', () => {
    for (const size of Object.values(FRAMES)) {
      const all = rides(props(values, size));
      expect(all.length, String(size)).toBeGreaterThan(2);
      expect(all.every((one) => one === 1)).toBe(true);
    }
  });

  it('on Now to Map no chip is seen while the land is far from its rest, and all come together as it arrives', () => {
    for (const size of Object.values(FRAMES)) {
      for (const place of [0.5, 0.84, CHIPS_LAND_FROM]) expect(rides(props(values, size, 'now', 'map', place)).every((one) => one === 0), `place ${place}`).toBe(true);
      expect(rides(props(values, size, 'now', 'map', 0.975)).every((one) => one === 0.5)).toBe(true);
      expect(rides(props(values, size, 'now', 'map', 1)).every((one) => one === 1)).toBe(true);
      // The same chips stand in the move as at rest: only how much of them is there differs.
      const names = (given: ScreenProps) => map.parts(given).filter((part) => part.name.startsWith('chip:')).map((part) => part.name);
      expect(names(props(values, size, 'now', 'map', 0.6))).toEqual(names(props(values, size)));
    }
  });

  it('on Map to Now the chips are gone before the land has sunk a twentieth of its way', () => {
    for (const size of Object.values(FRAMES)) {
      expect(rides(props(values, size, 'map', 'now', 0)).every((one) => one === 1)).toBe(true);
      expect(rides(props(values, size, 'map', 'now', 0.025)).every((one) => one === 0.5)).toBe(true);
      for (const place of [0.05, 0.3, 1]) expect(rides(props(values, size, 'map', 'now', place)).every((one) => one === 0), `place ${place}`).toBe(true);
    }
  });

  it('a move that carries no slab leaves the chips whole', () => {
    expect(rides(props(values, FRAMES.desktop, 'now', 'map', 0.3, 'camera')).every((one) => one === 1)).toBe(true);
    // A move inside the Map (a step of the bar, a layer) raises no land.
    expect(rides(props(values, FRAMES.desktop, 'map', 'map', 0.3)).every((one) => one === 1)).toBe(true);
  });
});
