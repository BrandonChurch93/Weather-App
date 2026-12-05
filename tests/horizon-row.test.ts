// The horizon's row as the pipeline's info() gives it (horizonRowShare): read from the camera's own matrices.
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { horizonRowShare } from '../src/world/shared/horizon';

const RAD = Math.PI / 180;
// The frame's camera as kit/spec/MOTION.md 12.1 has it: an off-centre projection whose axis meets the frame at axisX and the horizon's row.
function viewProj(width: number, height: number, focalPx: number, axisX: number, horizonY: number, pitchDeg: number, yawDeg: number) {
  const near = 0.05, far = 50;
  const cam = new THREE.Camera();
  const ox = (2 * axisX) / width - 1, oy = 1 - (2 * horizonY) / height;
  cam.projectionMatrix.set((2 * focalPx) / width, 0, -ox, 0, 0, (2 * focalPx) / height, -oy, 0, 0, 0, (far + near) / (near - far), (2 * far * near) / (near - far), 0, 0, -1, 0);
  cam.position.set(0.1, 0.3, 1.41);
  cam.rotation.set(-pitchDeg * RAD, yawDeg * RAD, 0, 'YXZ');
  cam.updateMatrixWorld(true);
  cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  return new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
}

describe('the horizon\'s row from the camera\'s matrices', () => {
  it('is the frame\'s own horizon row for a level camera, the same at every column, whatever the yaw', () => {
    for (const yaw of [0, 23, -140]) {
      const r = horizonRowShare(viewProj(1408, 792, 1046, 672, 492, 0, yaw));
      for (const v of [r.left, r.middle, r.right]) expect(v).toBeCloseTo(492 / 792, 9);
    }
  });

  it('rises in the frame by the focal length times the tangent of the pitch when the camera looks down', () => {
    const r = horizonRowShare(viewProj(1408, 792, 1046, 672, 492, 8, 0));
    expect(r.middle).toBeCloseTo((492 - 1046 * Math.tan(8 * RAD)) / 792, 9);
    expect(r.left).toBeCloseTo(r.middle as number, 9);
  });

  it('is null when the horizon is off the frame', () => {
    const r = horizonRowShare(viewProj(1408, 792, 1046, 672, 492, 60, 0));
    expect(r).toEqual({ left: null, middle: null, right: null });
  });
});
