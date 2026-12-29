// The stamps of a list at rest are asked every frame (src/world/pipeline.ts, ringsNow), and which large drops wait
// is by the list alone: `ringStamps` keeps that answer for a list it has seen (src/world/water/rings.ts, ringWaits).
// This test holds the kept answer to the lines it replaced: `before` below is the function as it stood (one question
// of every large drop against every drop, asked on every call), and the two must write the same numbers, bit for
// bit, for the same list asked again at other shares of the loop, for a new list, and for a share of a list.
import { describe, expect, it } from 'vitest';
import { sinceLandS, type Landing } from '../src/world/weather/hits';
import { ringClass, ringCopies, ringSpentS, ringStamps, ringStampsMost, RING_STRIDE } from '../src/world/water/rings';
import { RINGS } from '../src/world/water/settings';

function before(hits: readonly Landing[], loop: number, loopS: number, S: number, out: Float32Array): number {
  let n = 0;
  const most = Math.floor(out.length / RING_STRIDE), B = RINGS.bold;
  for (const hit of hits) {
    if (hit.sizeMm < RINGS.fromMm) continue;
    const cls = ringClass(hit.sizeMm), lifeShownS = RINGS.lifeS[cls] / Math.max(S, 1e-6), spentS = ringSpentS(cls);
    const since = sinceLandS(hit, loop, loopS), copies = ringCopies(cls, loopS, S);
    const waits = hit.sizeMm >= B.fromMm && hits.some((o) => { const d = (((hit.landS - o.landS) % loopS) + loopS) % loopS; return o.sizeMm >= B.fromMm && d > 0 && d * S < B.lifeS && Math.hypot(o.x - hit.x, (o.z - hit.z) / B.alongView) < B.reachM; });
    for (let k = 0; k < copies && n < most; k++) {
      const shownS = since + k * loopS;
      if (shownS >= lifeShownS || shownS * S >= spentS) break;
      out[n * RING_STRIDE] = hit.x; out[n * RING_STRIDE + 1] = hit.z; out[n * RING_STRIDE + 2] = shownS * S; out[n * RING_STRIDE + 3] = waits ? -hit.sizeMm : hit.sizeMm;
      n += 1;
    }
  }
  return n;
}

/** A list of landings by a seeded step, close enough together that many large drops wait. */
function listOf(seed: number, count: number, loopS: number): Landing[] {
  let s = seed >>> 0;
  const next = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  return Array.from({ length: count }, (_, id) => ({ x: (next() - 0.5) * 0.5, z: (next() - 0.5) * 0.3, landS: next() * loopS, sizeMm: 0.3 + next() * 3.6, id }));
}

const same = (hits: readonly Landing[], loop: number, loopS: number, S: number) => {
  const size = Math.max(1, ringStampsMost(hits.length, loopS, S)) * RING_STRIDE;
  const a = new Float32Array(size).fill(-7), b = new Float32Array(size).fill(-7);
  const na = ringStamps(hits, loop, loopS, S, a), nb = before(hits, loop, loopS, S, b);
  expect(na).toBe(nb);
  expect(Array.from(new Uint32Array(a.buffer))).toEqual(Array.from(new Uint32Array(b.buffer)));
  return { n: na, waiting: Array.from(a).filter((v, i) => i % RING_STRIDE === 3 && i < na * RING_STRIDE && v < 0).length };
};

describe('the stamps of a list asked again', () => {
  it('writes what the lines it replaced wrote, at every share of the loop, the same list asked again and again', () => {
    const loopS = 8, S = 0.25, hits = listOf(11, 600, loopS);
    let stamps = 0, waiting = 0;
    for (let f = 0; f < 97; f++) { const got = same(hits, (f * 0.0103) % 1, loopS, S); stamps += got.n; waiting += got.waiting; }
    // The trial is not empty: stamps were written, and some of them were waiting drops.
    expect(stamps).toBeGreaterThan(0);
    expect(waiting).toBeGreaterThan(0);
  });

  it('answers a new list, a share of a list and another loop or rate by themselves', () => {
    const loopS = 8, S = 0.25, hits = listOf(29, 400, loopS);
    same(hits, 0.4, loopS, S);
    // A share of the list (the births not whole: the pipeline hands a filtered list): the drops left out no longer hold a neighbour back.
    const share = hits.filter((hit) => hit.id % 3 !== 0);
    same(share, 0.4, loopS, S);
    same(hits, 0.4, loopS, S);
    // The same array under another loop and another rate: the answer kept for one is not the other's.
    same(hits, 0.4, 5, S);
    same(hits, 0.4, loopS, 1);
    same(hits, 0.4, loopS, S);
    same(listOf(31, 400, loopS), 0.9, loopS, S);
    same([], 0.2, loopS, S);
  });
});
