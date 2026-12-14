import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { cameraOf } from '../src/world';
import { CROWN } from '../src/world/water/settings';
import { CROWN_FRAG, CROWN_VERT } from '../src/world/water/shaders';
import { LAYOUTS, staged } from './camera-shared';

// The crowns' spray by the frame's reach (row 503; the lead's ruling D1312 of Dec 13, 2026). At Now every landing
// stands at the foot of the hour ring. Desktop's frame takes in about 1.1 m of the world there and its approved
// screen shows the specks of spray; iPad's and iPhone's take in more, a speck is under a pixel of theirs, and their
// approved screens show none: drawn there, the specks stood as a row of dots at the ring's foot. So the thrown beads
// and the fine spray are whole under the first of CROWN.burst.sprayFrameM, gone from the second, and thin between
// (a size change passes through the between: no step). The rule is pinned by layout, not by a count of pixels.

const [WHOLE_M, GONE_M] = CROWN.burst.sprayFrameM;
const KINDS = ['rain', 'rainbow', 'thunderstorm'];

/** The metres of the world the frame's height takes in at the rain's place on the water: the shader's own `frameM`. */
function reachM(kind: string, layout: (typeof LAYOUTS)[number]): number {
  const frame = staged(`/#/now?kind=${kind}`, layout), camera = cameraOf(frame);
  const rain = frame.objects.find((object) => object.part === 'rain');
  if (!rain) throw new Error(`no rain on Now, kind ${kind}, ${layout}`);
  const seen = new Vector3(rain.at.position[0], 0, rain.at.position[2]).applyMatrix4(camera.matrixWorldInverse);
  return (2 * Math.max(-seen.z, 0)) / camera.projectionMatrix.elements[5];
}

/** The share of the spray drawn at a reach: the shader's own line. */
function sprayShare(m: number): number {
  const t = Math.min(Math.max((m - WHOLE_M) / (GONE_M - WHOLE_M), 0), 1);
  return 1 - t * t * (3 - 2 * t);
}

describe('the crowns\' spray by the frame\'s reach', () => {
  it('has sane numbers: whole before gone, a band between for a size change to pass through', () => {
    expect(WHOLE_M).toBeGreaterThan(0);
    expect(GONE_M - WHOLE_M).toBeGreaterThanOrEqual(0.2);
    expect(sprayShare(WHOLE_M)).toBe(1);
    expect(sprayShare(GONE_M)).toBe(0);
    const mid = sprayShare((WHOLE_M + GONE_M) / 2);
    expect(mid).toBeGreaterThan(0.4);
    expect(mid).toBeLessThan(0.6);
  });

  it('is whole on Desktop Now, under every kind of rain', () => {
    for (const kind of KINDS) {
      const m = reachM(kind, 'desktop');
      expect(m, `${kind} desktop`).toBeLessThan(WHOLE_M);
      expect(sprayShare(m), `${kind} desktop`).toBe(1);
    }
  });

  it('is gone on iPad Now and iPhone Now, under every kind of rain', () => {
    for (const kind of KINDS) for (const layout of ['ipad', 'iphone'] as const) {
      const m = reachM(kind, layout);
      expect(m, `${kind} ${layout}`).toBeGreaterThan(GONE_M);
      expect(sprayShare(m), `${kind} ${layout}`).toBe(0);
    }
  });

  it('is read in the shader from the frame itself, at the landing, by these numbers', () => {
    expect(CROWN_VERT).toMatch(/float frameM = 2\.0 \* max\(-\(viewMatrix \* vec4\(c\.x \+ uPlace\.x, 0\.0, c\.y \+ uPlace\.y, 1\.0\)\)\.z, 0\.0\) \/ projectionMatrix\[1\]\[1\];/);
    expect(CROWN_VERT).toMatch(new RegExp(`1\\.0 - smoothstep\\(${String(WHOLE_M).replace('.', '\\.')}0*, ${String(GONE_M).replace('.', '\\.')}0*, frameM\\)`));
  });

  it('takes the thrown beads and the fine spray, and nothing else of the crown', () => {
    expect(CROWN_FRAG.split('vFall.z').length - 1).toBe(2);
    expect(CROWN_FRAG).toMatch(/\(1\.0 - uCrownStill\) \* vFall\.z;\n/); // the beads: `on`
    expect(CROWN_FRAG).toMatch(/fine \*= \(1\.0 - uCrownStill\) \* vFall\.z;/);
  });
});
