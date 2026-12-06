// The large cloud at a kind's own size (the lead's order of Dec 6, 2026, 2:55 PM MT). The cloud is built once at
// `world.sculptureWidthM`; a frame whose glass object has another width is drawn through a camera moved by
// src/world/glass/size.ts. Pinned here: at the built width the frame's own camera draws (nothing of the size's code
// is run); at another width a point of the built cloud falls where the same point of the frame's cloud falls for the
// frame's camera, at the same depth, also in the water's mirror; and the small lights of light() fall on it as before.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { sculptureSize, sizeCamera, sizeNear, toBuilt, toFrame } from '../src/world/glass/size';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { world: { sculptureWidthM: number; sculptureLowM: number } };
const W = config.world.sculptureWidthM, LOW = config.world.sculptureLowM;
const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const low = [0.05, LOW, -0.02] as const;

/** A camera as the pipeline holds one: written whole, a turn and a pitch, the lens's middle off the frame's. */
function camera(mirror: boolean): THREE.Camera {
  const c = new THREE.PerspectiveCamera(31, 16 / 9, 0.05, 400);
  c.position.set(0.3, 0.55, 2.4); c.rotation.set(-0.08, 0.11, 0); c.updateMatrixWorld(true); c.updateProjectionMatrix();
  c.projectionMatrix.elements[9] += 0.12;
  if (mirror) c.matrixWorld.premultiply(new THREE.Matrix4().makeScale(1, -1, 1));
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
  return c;
}
const seen = (c: THREE.Camera, p: readonly [number, number, number]) => new THREE.Vector3(p[0], p[1], p[2]).applyMatrix4(c.matrixWorldInverse).applyMatrix4(c.projectionMatrix);

describe('the large cloud at a kind\'s own size', () => {
  it('the share is the glass object\'s width over the built width: exactly 1 at the built width, 1 where no glass stands', () => {
    expect(sculptureSize({ box: [W, 0.4, W / 2] }, W)).toBe(1);
    expect(sculptureSize({ box: [W * 0.5, 0.2, W / 4] }, W)).toBeCloseTo(0.5, 12);
    expect(sculptureSize(undefined, W)).toBe(1);
  });

  it('at a share of 1 the frame\'s own camera draws the cloud, and what the size moved is given back after the draw', () => {
    expect(pipeline).toContain('const seen = sized.share === 1 ? c : sizedOpen(c);');
    expect(pipeline).toContain('if (seen !== c) sizedClose();');
    expect(pipeline).toContain('viewProj.copy(viewProjKept);');
    expect(pipeline).toContain('for (let i = 0; i < at.length; i++) at[i] = nearKept[i];');
  });

  it('a point of the built cloud falls on the pixel and at the depth of the same point of the frame\'s cloud, seen straight and in the mirror', () => {
    for (const share of [0.6, 630 / 667, 1.3]) for (const mirror of [false, true]) {
      const c = camera(mirror), sized = sizeCamera(new THREE.Camera(), c, low, share);
      for (const q of [[0.2, LOW + 0.3, 0.05], [-0.31, LOW + 0.02, -0.1], [0, LOW + 0.47, 0.12]] as const) {
        const here = seen(c, toFrame(q, low, share)), built = seen(sized, q);
        expect(built.x).toBeCloseTo(here.x, 9); expect(built.y).toBeCloseTo(here.y, 9); expect(built.z).toBeCloseTo(here.z, 9);
        const back = toBuilt(toFrame(q, low, share), low, share);
        back.forEach((v, k) => expect(v).toBeCloseTo(q[k], 12));
      }
      // The same turn: only the camera's place and the lens's one length move.
      const a = c.matrixWorld.elements, b = sized.matrixWorld.elements;
      for (const k of [0, 1, 2, 4, 5, 6, 8, 9, 10]) expect(b[k]).toBe(a[k]);
    }
  });

  it('a small light of light() falls on the built cloud as it does on the frame\'s: its radius over its distance is the same', () => {
    const share = 0.6, light = [0.1, LOW + 0.2, 0.03, 0.04], q = [0.25, LOW + 0.31, 0.08] as const;
    const built: number[] = []; sizeNear(built, light, low, share);
    const p = toFrame(q, low, share);
    const here = light[3] / Math.hypot(light[0] - p[0], light[1] - p[1], light[2] - p[2]);
    const there = built[3] / Math.hypot(built[0] - q[0], built[1] - q[1], built[2] - q[2]);
    expect(there).toBeCloseTo(here, 12);
  });
});
