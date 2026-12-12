// A KIND SUN'S FLARE (kit/spec/MOTION.md, Events of Sunny: "`flare`, the rays brighten in turn round the orb over 2 beats and fade over 2 beats"; of Hot: "the glare swells 15% over 2 beats and eases
// over 2 beats"; of Haze: "the peach disc clears and brightens 15% over 1 beat, holds 1 beat and dulls again over 2 beats"; the film's cue `closeups:sunny`, bar 34.1: "The sun flares through the glass;
// all its rays are lit by 34.3"). Until Dec 12, 2026 the event reached the kind suns' drawer and nothing was drawn for it. Held here: the flare's share is 0 with no event, whole at the event's height,
// eased both ways with no step; Haze holds its height a beat; Sunny and Hot have none under reduced motion; and the drawer tells it to the glass for each draw (`fireLight`, `rimTimes`), no dress made by it.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// A dress that writes down each level of the fire and each amount of the bright lines it was told.
const made: { fire: number[]; rim: number[] }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: () => {
      const one = { fire: [] as number[], rim: [] as number[] };
      made.push(one);
      return { draw: () => true, inner() {}, rimTimes(times: number) { one.rim.push(times); }, arrival() {}, milkLight() {}, fireLight(share: number) { one.fire.push(share); }, warmBuffers: () => false, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { createKindSunDrawer, fireShare } from '../src/world/family/index';
import { kindFlare } from '../src/world/family/motion';
import { KIND_FLARE, KIND_SUNS } from '../src/world/family/settings';
import { withRowCodes } from './family-row';

const config = loadConfig();
const renderer = {} as unknown as WebGLRenderer;
const SUN_DEG = 30;
type Drawer = { draw(pass: PartPass): void };
type Event = { name: string; share: number; strength: number; waiting?: boolean };
const flare = (share: number, strength = 1): Event => ({ name: 'flare', share, strength });

function staged(kind: string, events: Event[], reducedMotion = false) {
  const address = parseAddress(`/?kind=${kind}`, config);
  const format = { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null };
  // Loop 0: Sunny's breath is at its middle there (the sine of nothing), so the level told is the hour's own times the flare's alone.
  return { ...withRowCodes(stageFrame({ address, format: format as never, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null as never, config })), reducedMotion, events };
}
/** What one draw of a kind's sun tells its dress: the fire's level as a share of the hour's own, and the bright lines' amount. */
function told(kind: keyof typeof KIND_SUNS, events: Event[], reducedMotion = false): { fire: number; rim: number; dresses: number } {
  made.length = 0;
  const one = createKindSunDrawer(kind, true)({ renderer } as never) as unknown as Drawer, frame = staged(kind, events, reducedMotion);
  const objects = frame.objects.filter((object) => object.part === KIND_SUNS[kind].rows[0]);
  expect(objects.length, kind).toBeGreaterThan(0);
  one.draw({ name: 'glass', mirrored: false, shared: { behind: null, mirror: null, light: { sunAltitudeDeg: SUN_DEG } }, frame, objects, camera: {} as never } as unknown as PartPass);
  const fire = made.flatMap((dress) => dress.fire), rim = made.flatMap((dress) => dress.rim);
  expect(fire.length, kind).toBe(1); expect(rim.length, kind).toBe(1);
  return { fire: fire[0] / fireShare(SUN_DEG), rim: rim[0], dresses: made.length };
}

describe('family-sun-flare: the event `flare` on a kind\'s sun', () => {
  beforeEach(() => { made.length = 0; });

  it('the share is 0 with no flare, 0 at the event\'s two ends and whole at its height (2 beats of 4 for Sunny and Hot)', () => {
    for (const kind of ['sunny', 'hot', 'haze']) {
      expect(kindFlare(kind, [], false), kind).toBe(0);
      expect(kindFlare(kind, undefined, false), kind).toBe(0);
      expect(kindFlare(kind, [{ name: 'gust', share: 0.5, strength: 1 }], false), kind).toBe(0);
      expect(kindFlare(kind, [flare(0)], false), kind).toBe(0);
      expect(kindFlare(kind, [flare(1)], false), kind).toBeCloseTo(0, 12);
      expect(kindFlare(kind, [flare(0.5)], false), kind).toBe(1);
    }
    expect(KIND_FLARE.kinds.sunny.upShare).toBe(0.5); expect(KIND_FLARE.kinds.hot.upShare).toBe(0.5);
    // Half way up and half way down: the ease's middle.
    expect(kindFlare('sunny', [flare(0.25)], false)).toBeCloseTo(0.5, 12);
    expect(kindFlare('sunny', [flare(0.75)], false)).toBeCloseTo(0.5, 12);
  });

  it('it rises and falls with no step: at 137 frames a bar no frame of the event moves the share by 5%, and it goes up once and down once', () => {
    for (const kind of ['sunny', 'hot', 'haze']) {
      const FRAMES = 137, shares: number[] = [];
      for (let f = 0; f <= FRAMES; f++) shares.push(kindFlare(kind, [flare(f / FRAMES)], false));
      let turns = 0;
      for (let f = 1; f <= FRAMES; f++) expect(Math.abs(shares[f] - shares[f - 1]), `${kind} frame ${f}`).toBeLessThan(0.05);
      for (let f = 2; f <= FRAMES; f++) if (Math.sign(shares[f] - shares[f - 1]) < 0 && Math.sign(shares[f - 1] - shares[f - 2]) > 0) turns += 1;
      expect(turns, kind).toBeLessThanOrEqual(1);
      expect(Math.max(...shares), kind).toBeCloseTo(1, 3);
    }
  });

  it('Haze is up in 1 beat of 4, holds 1 beat and dulls over 2', () => {
    expect(KIND_FLARE.kinds.haze.upShare).toBe(0.25); expect(KIND_FLARE.kinds.haze.heldShare).toBe(0.5);
    expect(kindFlare('haze', [flare(0.125)], false)).toBeCloseTo(0.5, 12);
    for (const share of [0.25, 0.3, 0.4, 0.49]) expect(kindFlare('haze', [flare(share)], false), String(share)).toBe(1);
    expect(kindFlare('haze', [flare(0.75)], false)).toBeCloseTo(0.5, 12);
  });

  it('the event\'s strength scales it, a waiting event draws nothing, two that overlap give the higher, and a kind with no flare of its own has none', () => {
    expect(kindFlare('sunny', [flare(0.5, 0.5)], false)).toBe(0.5);
    expect(kindFlare('sunny', [{ ...flare(0.5), waiting: true }], false)).toBe(0);
    expect(kindFlare('sunny', [flare(0.25), flare(0.5), flare(0.9)], false)).toBe(1);
    // Smoke's flare is the smoke's own (`coreLevel`); the showers' sun has none.
    expect(kindFlare('smoke', [flare(0.5)], false)).toBe(0); expect(kindFlare('showers', [flare(0.5)], false)).toBe(0);
    expect(Object.keys(KIND_FLARE.kinds).sort()).toEqual(['haze', 'hot', 'sunny']);
  });

  it('reduced motion: Sunny and Hot have no flare (MOTION: "no `flare`"); Haze keeps its own', () => {
    expect(KIND_FLARE.still).toEqual(['sunny', 'hot']);
    expect(kindFlare('sunny', [flare(0.5)], true)).toBe(0); expect(kindFlare('hot', [flare(0.5)], true)).toBe(0);
    expect(kindFlare('haze', [flare(0.5, 0.5)], true)).toBe(0.5);
  });

  it('the kit\'s 15% stands for Hot and Haze', () => {
    expect(KIND_FLARE.kinds.hot.more).toBe(0.15); expect(KIND_FLARE.kinds.haze.more).toBe(0.15);
  });

  it('the drawer tells the flare to the glass for each draw: the fire\'s level and the rays\' bright lines up at its height, both as they were with none, and no dress is made by it', () => {
    for (const kind of ['sunny', 'hot', 'haze'] as const) {
      const K = KIND_FLARE.kinds[kind], rest = told(kind, []), high = told(kind, [flare(0.5)]), half = told(kind, [flare(K.upShare / 2)]);
      expect(rest.fire, kind).toBeCloseTo(1, 9); expect(rest.rim, kind).toBe(1);
      expect(high.fire, kind).toBeCloseTo(1 + K.more, 9); expect(high.rim, kind).toBeCloseTo(1 + K.rays, 9);
      expect(half.fire, kind).toBeCloseTo(1 + K.more / 2, 9); expect(half.rim, kind).toBeCloseTo(1 + K.rays / 2, 9);
      expect(high.dresses, kind).toBe(rest.dresses);
      expect(high.fire, kind).toBeGreaterThan(rest.fire);
    }
    // All of Sunny's rays are lit at the height: the lines' amount is more than the rest's.
    expect(told('sunny', [flare(0.5)]).rim).toBeGreaterThan(1);
  });

  it('under reduced motion the drawer tells Sunny and Hot the rest\'s level through a flare; smoke and the showers\' sun are not moved by this', () => {
    for (const kind of ['sunny', 'hot'] as const) { const now = told(kind, [flare(0.5, 0.5)], true); expect(now.fire, kind).toBeCloseTo(1, 9); expect(now.rim, kind).toBe(1); }
    expect(told('showers', [flare(0.5)]).rim).toBe(1); expect(told('showers', [flare(0.5)]).fire).toBeCloseTo(1, 9);
    expect(told('smoke', [flare(0.5)]).rim).toBe(1);
  });
});
