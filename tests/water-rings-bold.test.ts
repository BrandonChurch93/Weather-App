// LAB r25 fit 2e (toward a head, not passed as row 342's answer): which large drops of the film's loop ring boldly.
// Two things decide it. (1) "The younger waits" (src/world/water/rings.ts, ringStamps): a large drop that lands
// within the reach of an older large drop's ring still in its life is written with its size below nought. That is
// the BUILT rule and this test reads it from `ringStamps` itself. (2) The landing is seen clear of the plates: that
// lives in the stamp's shader (RING_VERT), which no test here can run, so `clearOf` below is a MIRROR of its lines
// with the settings' own numbers. If the shader's lines change, the mirror must change with them.
// The list is a RECORD, not made here: the large drops (2.5 mm and over), the plates and the eye of the loop of
// Rain, Desktop, Now at the film's size, read from tree 37 (939550c6) by the lab's reader on Dec 10. Smaller drops
// take no part in the rule. If the rain's landings or the stage change, the record is stale and is read again.
import { describe, expect, it } from 'vitest';
import type { Landing } from '../src/world/weather/hits';
import { ringStamps, ringStampsMost, RING_STRIDE } from '../src/world/water/rings';
import { RINGS } from '../src/world/water/settings';
import { RAIN } from '../src/world/weather/settings';

const LOOP_S = 8, FPS = 60, B = RINGS.bold;
/** x, z (m), the landing's place in the loop (shown s), the drop's size (mm). */
const RECORD: [number, number, number, number][] = [
  [-0.025092624012758385, -0.0653465427663814, 0.2982919307398699, 2.5155856255258255],
  [0.08294243323172203, 0.0062331929416476846, 1.5054258447587916, 2.986481833665583],
  [-0.16429622759131907, 0.0018628987880763663, 2.0848735357730845, 3.256282511055415],
  [-0.05299860696450828, 0.07776785708614976, 2.380466085171891, 3.661922414848746],
  [-0.14761289981667514, -0.06553273684224377, 2.653040206246118, 2.5542584860691453],
  [-0.02378902608895623, -0.013946641275842537, 2.935385818923926, 3.1748302613406185],
  [0.014233821855230897, -0.09588489980359453, 3.1345164631583255, 2.6496526916845093],
  [0.15691571494503048, -0.009592791388334805, 3.472116200172927, 2.8014902868689853],
  [-0.08312773441607316, -0.0525359839082478, 3.4892139364191657, 3.0088075643345564],
  [0.023215341542613323, 0.021779585690899824, 3.5610264632314887, 2.561178565771014],
  [0.014912928228428449, 0.036200242512479636, 3.9426947305035593, 2.6408545870380427],
  [0.06145828930135759, 0.04583242247275876, 4.412858380569922, 2.8347308448858572],
  [0.005638169272083257, 0.01770506478668935, 5.194908432329576, 3.045950337637304],
  [-0.1350575954518093, 0.007664510068013009, 5.5720409895556955, 2.518631450390734],
  [-0.12880661073240623, 0.038353176157993774, 5.68001069906785, 3.3201868172690556],
  [-0.08229998263509634, 0.014454483896866273, 6.086691165029055, 2.6531181514024196],
  [0.12039953451490652, 0.05068863703140322, 6.2652325631571095, 2.9536825217997356],
  [0.16465097666140166, 0.009570058024568142, 6.530924410060225, 2.5701799320382386],
  [-0.13768088217158242, 0.00468332799994833, 6.926521989201326, 2.5362941027587844],
  [-0.06255271002174986, 0.06370264129806576, 7.541336752639779, 2.927099463970075],
];
/** The plates on the water: x, z, radius (m). */
const PLATES: [number, number, number][] = [
  [-0.278255110849292, 0.7782849467156314, 0.03994668719298212],
  [-0.17912183706424614, 0.7782849467156314, 0.03994668719298212],
  [-0.0799885632792003, 0.7782849467156314, 0.03994668719298212],
  [0.01914471050584561, 0.7782849467156314, 0.03994668719298212],
  [0.11827798429089145, 0.7782849467156314, 0.03994668719298212],
  [0.2174112580759373, 0.7782849467156314, 0.03994668719298212],
  [0.3165445318609832, 0.7782849467156314, 0.03994668719298212],
];
/** The eye's x and z (m). */
const EYE: [number, number] = [0.0008845773839368063, 1.41];

const hits: Landing[] = RECORD.map(([x, z, landS, sizeMm], id) => ({ x, z, landS, sizeMm, id }));
const frameOf = (hit: Landing) => Math.round(hit.landS * FPS);
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** MIRROR of RING_VERT's lines: how clear of the plates the eye sees the landing, 0 to 1. */
const clearOf = (hit: Landing): number => {
  let wx = hit.x - EYE[0], wz = hit.z - EYE[1]; const far = Math.hypot(wx, wz); wx /= far; wz /= far;
  let clear = 1;
  for (const [px, pz, r] of PLATES) {
    const tx = px - EYE[0], tz = pz - EYE[1], along = tx * wx + tz * wz;
    if (along > 0 && along < far) clear = Math.min(clear, smooth(r * B.clear[0], r * B.clear[1], Math.abs(tx * wz - tz * wx)));
  }
  return clear;
};
/** The BUILT rule: the stamp of this drop just after it lands, as `ringStamps` writes it; true where its size is below nought. */
const waits = (hit: Landing): boolean => {
  const out = new Float32Array(ringStampsMost(hits.length, LOOP_S, RAIN.S) * RING_STRIDE);
  const n = ringStamps(hits, ((hit.landS + 0.01) % LOOP_S) / LOOP_S, LOOP_S, RAIN.S, out);
  const rows = Array.from({ length: n }, (_, i) => Array.from(out.subarray(i * RING_STRIDE, (i + 1) * RING_STRIDE)));
  const own = rows.find((r) => Math.abs(r[3]) === Math.fround(hit.sizeMm) && Math.abs(r[0] - hit.x) < 1e-6 && Math.abs(r[1] - hit.z) < 1e-6);
  expect(own).toBeDefined();
  return own![3] < 0;
};

describe('the bold rings of the film\'s loop (LAB r25 fit 2e)', () => {
  it('names the drops that ring boldly, by the landing\'s frame: at least half clear of the plates and not waiting', () => {
    const bold = hits.filter((hit) => clearOf(hit) >= 0.5 && !waits(hit)).map(frameOf);
    expect(bold).toEqual([143, 208, 376]);
    expect(bold.length).toBeGreaterThanOrEqual(3);
    expect(bold.length).toBeLessThanOrEqual(7);
  });

  it('keeps the price in sight: seven large drops land clear, and the rule lets four of them wait', () => {
    const clear = hits.filter((hit) => clearOf(hit) >= 0.5);
    expect(clear.map(frameOf)).toEqual([143, 208, 209, 365, 376, 392, 452]);
    expect(clear.filter(waits).map(frameOf)).toEqual([209, 365, 392, 452]);
  });

  it('lets no bold ring be born inside another: no two bold drops within the reach and the life of each other', () => {
    const bold = hits.filter((hit) => !waits(hit));
    for (const young of bold) for (const old of bold) {
      const since = (((young.landS - old.landS) % LOOP_S) + LOOP_S) % LOOP_S;
      if (since > 0 && since * RAIN.S < B.lifeS) expect(Math.hypot(old.x - young.x, (old.z - young.z) / B.alongView)).toBeGreaterThanOrEqual(B.reachM);
    }
  });

  it('writes a waiting drop\'s size below nought and no other\'s, so the tree\'s own ring keeps its size', () => {
    for (const hit of hits) expect(waits(hit)).toBe(hit.sizeMm >= B.fromMm && hits.some((old) => {
      const since = (((hit.landS - old.landS) % LOOP_S) + LOOP_S) % LOOP_S;
      return since > 0 && since * RAIN.S < B.lifeS && Math.hypot(old.x - hit.x, (old.z - hit.z) / B.alongView) < B.reachM;
    }));
  });
});
