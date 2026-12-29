// The slot list of the rain, built once from the seed.
import { stream } from '../shared/seed';
import { undersideY, type Lobe } from '../glass/shape';
import { poolTiers } from './births';

/** One drop of the loop, as numbers (the readout for the tests of MOTION 2.1). */
export interface Slot { birth: number; x: number; z: number; sizeMm: number; beadY: number; fallShownS: number; tier?: number }

/** The further lists of the pool the pipeline builds (`RAIN.rate.poolMmH`). */
const FURTHER = poolTiers() - 1;

/**
 * Whether slot `id` of a list of `count` is one of the `inUse` a layout draws (MOTION 2.1, iPhone; the levels).
 * A slot's birth goes by its number, so the slots in use are taken evenly through the list: the thinner rain falls
 * all through the loop. (The first `inUse` of the list are all born in the loop's first share: rain for a fifth of
 * the loop on the phone and none after.) Whole numbers only: exactly `inUse` slots are in use.
 * A slot past the list (`id` of `count` and over) is one of the pool's further lists (`buildSlots`), `further` of
 * them, woven: it is in use where the list's drop of its own number is (the lead's ruling of Dec 6, 2026, fault 144
 * b), so a level's share reaches every list and each list keeps exactly `inUse`. Whether a held slot of a further
 * list falls is still the frame's rate's to say (the shaders' `slotLive()`).
 */
/** The middle height the drops of a list are born at, in metres over the sea (their mean): the veil's lean is counted down from it. None in the list: 0. */
export const bornMidM = (list: readonly { beadY: number }[]): number => (list.length ? list.reduce((sum, s) => sum + s.beadY, 0) / list.length : 0);

export const slotInUse = (id: number, inUse: number, count: number, further = FURTHER): boolean =>
  ((id < count ? id : Math.floor((id - count) / Math.max(further, 1))) * inUse) % count >= count - inUse;

/** A drop of the loop without its fall: its birth, place and size, the height `under` gave its place (0 with none), and its two own seeds. */
export interface SlotAlone { birth: number; x: number; z: number; sizeMm: number; y: number; seedA: number; seedB: number }

/**
 * The slots alone (Q50): the births, places and sizes of the loop's drops from the seed, with no sculpture. `under`
 * is the height of whatever the drops hang from over a place, under 0 where nothing is; a drop tries places until
 * one is under it. With no `under` every place serves and the height is 0. `buildSlots` is this list with the
 * cloud's underside handed in, so there is one source: the film's rain in the open air reads the same law.
 */
export function slotsAlone(seed: number, count: number, RAIN: { crownShare: number; areaM: number[]; areaMidM?: number[] }, under?: (x: number, z: number) => number, name = 'rain.slots'): SlotAlone[] {
  const rnd = stream(seed, name);
  const lam = -Math.log(RAIN.crownShare) / (1.2 - 0.5); // so that crownShare of drops are 1.2 mm and over
  const out: SlotAlone[] = [];
  for (let i = 0; i < count; i++) {
    let x = 0, z = 0, y = -1;
    for (let tries = 0; tries < 20 && y < 0; tries++) {
      const ang = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
      x = (RAIN.areaMidM?.[0] ?? 0) + Math.cos(ang) * rr * RAIN.areaM[0] / 2; z = (RAIN.areaMidM?.[1] ?? 0) + Math.sin(ang) * rr * RAIN.areaM[1] / 2;
      y = under ? under(x, z) : 0;
    }
    const sizeMm = Math.min(0.5 - Math.log(1 - rnd()) / lam, 5);
    const birth = (i + rnd()) / count; // even births with a seeded jitter
    const seedA = rnd(), seedB = rnd();
    out.push({ birth, x, z, sizeMm, y, seedA, seedB });
  }
  return out;
}

// The slot list (MOTION 2.1, Slot): birth phase, bead place, size, fall. Never changes with time.
// With `poolMmH` the list is a pool (the lead's ruling of Dec 6, 2026, fault 114: the count is the table's, by the
// rate): the first `count` slots are the list as it always was, number for number, and after them stands one more
// list of `count` for each further multiple of the list's births that rate asks (`poolTiers`), each from its own
// named stream of the seed. A slot of a further list carries its list's number: `tier` in the readout, and added
// whole to its birth in the attribute (every reader of the birth takes its fraction), so the shader knows it.
type SlotArgs = [seed: number, count: number, lobes: Lobe[], k: number, RAIN: { crownShare: number; areaM: number[]; areaMidM?: number[] }, g: number, S: number, poolMmH?: number];
/** What a list is made from, as a key: the numbers `buildSlots` reads and no others. */
export const slotsKey = (...[seed, count, lobes, k, RAIN, g, S, poolMmH]: SlotArgs): string => JSON.stringify([seed, count, lobes, k, RAIN.crownShare, RAIN.areaM, RAIN.areaMidM ?? null, g, S, poolMmH ?? null]);
const slotsMade = new Map<string, { a: Float32Array; b: Float32Array; list: Slot[] }>();
/** A list made elsewhere (off the page's thread, ../prebuild.ts): the next `buildSlots` of the same numbers takes it, once. */
export function primeSlots(key: string, made: { a: Float32Array; b: Float32Array; list: Slot[] }): void { slotsMade.set(key, made); }

export function buildSlots(...args: SlotArgs): { a: Float32Array; b: Float32Array; list: Slot[] } {
  const key = slotsKey(...args), held = slotsMade.get(key);
  if (held) { slotsMade.delete(key); return held; }
  return makeSlots(...args);
}

/** The making itself: nothing kept. */
export function makeSlots(seed: number, count: number, lobes: Lobe[], k: number, RAIN: { crownShare: number; areaM: number[]; areaMidM?: number[] }, g: number, S: number, poolMmH?: number): { a: Float32Array; b: Float32Array; list: Slot[] } {
  const tiers = poolMmH == null ? 1 : poolTiers(poolMmH);
  const a = new Float32Array(count * 4 * tiers), b = new Float32Array(count * 4 * tiers);
  const list: Slot[] = [];
  for (let tier = 0; tier < tiers; tier++) {
    slotsAlone(seed, count, RAIN, (x, z) => undersideY(lobes, k, x, z), tier === 0 ? undefined : `rain.slots.pool.${tier}`).forEach((s, n) => {
      // The further lists stand woven: after the list, the first drop of each further list, then the second of each,
      // and so on. A list's births rise with its numbers, so the woven lists stand in the order of birth together and
      // one run of them (./flight.ts) holds the drops of every further list born in one share of the loop.
      const i = tier === 0 ? n : count + n * (tiers - 1) + (tier - 1), fallShown = Math.sqrt(2 * s.y / g) / S;
      a.set([s.birth + tier, s.x, s.z, s.sizeMm], i * 4); b.set([s.y, s.seedA, s.seedB, fallShown], i * 4);
      list[i] = (tier === 0 ? { birth: s.birth, x: s.x, z: s.z, sizeMm: s.sizeMm, beadY: s.y, fallShownS: fallShown } : { birth: s.birth, x: s.x, z: s.z, sizeMm: s.sizeMm, beadY: s.y, fallShownS: fallShown, tier }) as Slot;
    });
  }
  return { a, b, list };
}
