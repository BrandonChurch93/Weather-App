// The slot list of the rain, built once from the seed.
import { stream } from '../shared/seed';
import { undersideY, type Lobe } from '../glass/shape';

/** One drop of the loop, as numbers (the readout for the tests of MOTION 2.1). */
export interface Slot { birth: number; x: number; z: number; sizeMm: number; beadY: number; fallShownS: number }

// The slot list (MOTION 2.1, Slot): birth phase, bead place, size, fall. Never changes with time.
export function buildSlots(seed: number, count: number, lobes: Lobe[], k: number, RAIN: { crownShare: number; areaM: number[]; areaMidM?: number[] }, g: number, S: number): { a: Float32Array; b: Float32Array; list: Slot[] } {
  const rnd = stream(seed, 'rain.slots');
  const lam = -Math.log(RAIN.crownShare) / (1.2 - 0.5); // so that crownShare of drops are 1.2 mm and over
  const a = new Float32Array(count * 4), b = new Float32Array(count * 4);
  const list: Slot[] = [];
  for (let i = 0; i < count; i++) {
    let x = 0, z = 0, y = -1;
    for (let tries = 0; tries < 20 && y < 0; tries++) {
      const ang = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
      x = (RAIN.areaMidM?.[0] ?? 0) + Math.cos(ang) * rr * RAIN.areaM[0] / 2; z = (RAIN.areaMidM?.[1] ?? 0) + Math.sin(ang) * rr * RAIN.areaM[1] / 2;
      y = undersideY(lobes, k, x, z);
    }
    const size = Math.min(0.5 - Math.log(1 - rnd()) / lam, 5);
    const birth = (i + rnd()) / count; // even births with a seeded jitter
    const fallShown = Math.sqrt(2 * y / g) / S;
    a.set([birth, x, z, size], i * 4); b.set([y, rnd(), rnd(), fallShown], i * 4);
    list.push({ birth, x, z, sizeMm: size, beadY: y, fallShownS: fallShown });
  }
  return { a, b, list };
}
