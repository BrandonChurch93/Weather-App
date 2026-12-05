// `level-horizon` (kit/spec/MOTION.md 12.15): on every level screen at rest, on
// each reference frame, the horizon is within `framing.horizonPx` of its row
// from edge to edge. On the blockout the horizon is the staged camera's own
// row, and it is level when the camera neither pitches nor rolls nor turns.
import { describe, expect, it } from 'vitest';
import { LAYOUTS, SCREENS, config, framing, ruled, staged } from './camera-shared';

describe('level-horizon', () => {
  for (const screen of SCREENS) {
    for (const layout of LAYOUTS) {
      const want = ruled(screen, layout);
      if (screen.key === 'map') {
        it(`${screen.n} ${screen.label}, ${layout}: the Map is excepted; it looks down and has no horizon`, () => {
          const { camera } = staged(screen.route, layout);
          expect(camera.horizonY).toBeNull();
          expect(camera.pitchDeg).toBe((config.camera as unknown as { map: { pitchDeg: number } }).map.pitchDeg);
        });
        continue;
      }
      it(`${screen.n} ${screen.label}, ${layout}: the camera is level and the horizon stands at its row`, () => {
        const { camera } = staged(screen.route, layout);
        expect(camera.pitchDeg).toBe(0);
        expect(camera.yawDeg).toBe(0);
        expect(camera.horizonY).not.toBeNull();
        expect(Math.abs(camera.horizonY! - want.horizonY!)).toBeLessThanOrEqual(framing.horizonPx);
      });
    }
  }
  it.todo('the horizon is level edge to edge in the drawn picture: needs a pixel read of the built sea, which the stand-in sea does not give (it ends under the true horizon at the far plane)');
  it.todo('level within 2 CSS px through a turn of the view (12.9): no staging of the pointer drag exists yet');
  it.todo('level within 2 CSS px through a change of layout (12.12): the mover is in main (stageMove); this case is not written yet');
});
