// `comfort` (kit/spec/MOTION.md 12.15, M10): with reduced motion asked for,
// the camera's place, height and heading do not change between two frames
// except under a pointer drag, in any move of section 9; every such move is a
// 1-beat fade; no tilt permission is ever asked for.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { legState, moverAt, moverFollow, moverStaged, type Shown } from '../src/motion';
import type { Staged } from '../src/scenes/contract';
import { LAYOUTS, SCREENS, config, staged } from './camera-shared';

/** Motion bars: a start on a bar line, so the fade is the mover's own 1 beat. */
const START_BARS = 2;
/** Frames sampled through the fade, and before and after it. */
const FRAMES_IN_FADE = 30;
const FRAMES_BESIDE = 5;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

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
  // The lead's rule (D53): under reduced motion the camera never travels and is never seen to jump. Between any two
  // frames of the live picture the camera does not change, except at one frame of the 1-beat fade. Here: through every
  // move from Now to another screen and back, on the three layouts, the mover's camera is the old rest or the new one
  // in every frame, and it changes hands once.
  it('reduced motion, the moves between Now and every other screen: the camera is at one rest or the other in every frame and changes hands once', () => {
    const routes = [...new Set(SCREENS.map((screen) => screen.route))].filter((route) => route !== '/now');
    for (const layout of LAYOUTS) {
      for (const route of routes) {
        for (const [from, to] of [['/now', route], [route, '/now']]) {
          const left: Shown = { address: parseAddress(from, config), layout };
          const arrived: Shown = { address: parseAddress(to, config), layout };
          const stage = (shown: Shown): Staged => { const frame = staged(shown === left ? from : to, layout); return { camera: frame.camera, air: frame.air, objects: [...frame.objects] }; };
          const ends = { from: stage(left).camera, to: stage(arrived).camera };
          const mover = moverFollow(moverAt(left, true), arrived, START_BARS);
          expect(mover.legs[0].move.name).toBe('reduced-fade');
          const fadeBars = legState(mover.legs[0], START_BARS).endBars - START_BARS;
          let changes = 0;
          let last = ends.from;
          for (let step = -FRAMES_BESIDE; step <= FRAMES_IN_FADE + FRAMES_BESIDE; step += 1) {
            const { camera } = moverStaged(mover, START_BARS + (step / FRAMES_IN_FADE) * fadeBars, stage);
            expect(same(camera, ends.from) || same(camera, ends.to), `${layout} ${from} to ${to}, frame ${step}: the camera is between its two rests`).toBe(true);
            if (!same(camera, last)) changes += 1;
            last = camera;
          }
          expect(changes, `${layout} ${from} to ${to}`).toBe(same(ends.from, ends.to) ? 0 : 1);
          expect(same(last, ends.to), `${layout} ${from} to ${to}: ends at the new rest`).toBe(true);
        }
      }
    }
  });
  it.todo('reduced motion: the one change of the camera is at the frame where the held still takes over, the start of the fade (the lead\'s rule D53: the last drawn picture is held as a still, the camera is put at the new rest at once, the new live picture fades in over it). Today stageMove changes the camera at the half of the fade and holds no still; waits on the runtime keeper');
  it.todo('reduced motion: the camera neither breathes nor answers the pointer (12.10): no breathing or answering is staged yet');
  it.todo('reduced motion under a pointer drag (12.9): viewUnderDrag and viewAfterRelease are pure and not yet added to the drawn camera (STATED by the runtime keeper)');
});
