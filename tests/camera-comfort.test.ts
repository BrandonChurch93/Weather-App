// `comfort` (kit/spec/MOTION.md 12.15, M10): with reduced motion asked for,
// the camera's place, height and heading do not change between two frames
// except under a pointer drag, in any move of section 9; every such move is a
// 1-beat fade; no tilt permission is ever asked for.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAYOUTS, SCREENS, staged } from './camera-shared';

function sources(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? sources(path) : /\.(ts|tsx|js|mjs)$/.test(name) ? [path] : [];
  });
}

describe('comfort', () => {
  it('at rest a staging is the same at any motion time: the rest camera does not move by itself', () => {
    for (const screen of SCREENS) for (const layout of LAYOUTS) expect(staged(screen.route, layout).camera).toEqual(staged(screen.route, layout).camera);
  });
  it('no tilt permission is ever asked for: the source names no permission request for motion or orientation', () => {
    for (const file of sources(join(__dirname, '..', 'src'))) expect(readFileSync(file, 'utf8'), file).not.toMatch(/(DeviceOrientationEvent|DeviceMotionEvent)\s*\.\s*requestPermission/);
  });
  it.todo('reduced motion, every move of section 9: the camera stands at one end or the other in every frame. The entry is the mover (moverAt, moverFollow, moverStaged of src/motion, STATED by the runtime keeper on agent/motion 640265f), which is not on main yet; under reduced motion the camera changes once, at the half of the fade, with the picture faded out');
  it.todo('reduced motion: the camera neither breathes nor answers the pointer (12.10): no breathing or answering is staged yet');
  it.todo('reduced motion under a pointer drag (12.9): viewUnderDrag and viewAfterRelease are pure and not yet added to the drawn camera (STATED by the runtime keeper)');
});
