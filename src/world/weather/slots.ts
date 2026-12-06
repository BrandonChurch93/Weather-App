// The slot list of the rain, built once from the seed.
import { stream } from '../shared/seed';
import { undersideY, type Lobe } from '../glass/shape';

/** One drop of the loop, as numbers (the readout for the tests of MOTION 2.1). */
export interface Slot { birth: number; x: number; z: number; sizeMm: number; beadY: number; fallShownS: number }

/**
 * Whether slot `id` of a list of `count` is one of the `inUse` a layout draws (MOTION 2.1, iPhone; the levels).
 * A slot's birth goes by its number, so the slots in use are taken evenly through the list: the thinner rain falls
 * all through the loop. (The first `inUse` of the list are all born in the loop's first share: rain for a fifth of
 * the loop on the phone and none after.) Whole numbers only: exactly `inUse` slots are in use.
 */
export const slotInUse = (id: number, inUse: number, count: number): boolean => (id * inUse) % count >= count - inUse;

/** A drop of the loop without its fall: its birth, place and size, the height `under` gave its place (0 with none), and its two own seeds. */
export interface SlotAlone { birth: number; x: number; z: number; sizeMm: number; y: number; seedA: number; seedB: number }

/**
 * The slots alone (Q50): the births, places and sizes of the loop's drops from the seed, with no sculpture. `under`
 * is the height of whatever the drops hang from over a place, under 0 where nothing is; a drop tries places until
 * one is under it. With no `under` every place serves and the height is 0. `buildSlots` is this list with the
 * cloud's underside handed in, so there is one source: the film's rain in the open air reads the same law.
 */
export function slotsAlone(seed: number, count: number, RAIN: { crownShare: number; areaM: number[]; areaMidM?: number[] }, under?: (x: number, z: number) => number): SlotAlone[] {
  const rnd = stream(seed, 'rain.slots');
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
export function buildSlots(seed: number, count: number, lobes: Lobe[], k: number, RAIN: { crownShare: number; areaM: number[]; areaMidM?: number[] }, g: number, S: number): { a: Float32Array; b: Float32Array; list: Slot[] } {
  const a = new Float32Array(count * 4), b = new Float32Array(count * 4);
  const list: Slot[] = [];
  slotsAlone(seed, count, RAIN, (x, z) => undersideY(lobes, k, x, z)).forEach((s, i) => {
    const fallShown = Math.sqrt(2 * s.y / g) / S;
    a.set([s.birth, s.x, s.z, s.sizeMm], i * 4); b.set([s.y, s.seedA, s.seedB, fallShown], i * 4);
    list.push({ birth: s.birth, x: s.x, z: s.z, sizeMm: s.sizeMm, beadY: s.y, fallShownS: fallShown });
  });
  return { a, b, list };
}
