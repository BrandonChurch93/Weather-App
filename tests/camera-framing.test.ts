// `framing` (kit/spec/MOTION.md 12.15): on each of the 48 screens the hero's
// box is within `framing.boxPx` or `framing.boxShare` of the hero's width,
// whichever is more, of the box of 12.2, 12.6 to 12.8 (the config's; where
// SP27 to SP34 depart from a picture, the ruled box: `ruledBox`). On the
// blockout the hero's box is the staged stand-in boxes seen by the staged
// camera; the Map's slab is seen in true perspective under 12.7's camera.
//
// A case that is over the tolerance today is named in OVER with its reason and
// what it waits on, and run with `it.fails`, so it turns red the day the
// staging comes inside and the name is taken off the list.
// kit/sheets/camera.md holds the figures.
import { describe, expect, it } from 'vitest';
import type { Screen } from './camera-shared';
import { LAYOUTS, SCREENS, config, cornersOf, framing, heroBox, ruled, ruledBox, seenUnderPitch, staged } from './camera-shared';

/** `<screen number> <layout>` to why it is over, and what it waits on. */
const OVER: Record<string, string> = {
  '2 iphone': "Tonight: the highest hour sculpture's top stands 8.9 px under the box's top: the stand-in tube reaches its full rise only at the frame's far edge and the last hour stands half a pitch inside it. Waits on the stager's one line in src/scenes/tonight/index.ts (the rise divided by the square of the last hour's share of the reach)",
  '16 ipad': "Places: the domes' tops stand 34 px under the box's top: the two pictures ask heights 10% apart and the stand-in's 1.30 m fits desktop. Waits on the stager's `DOME_HEIGHT_SHARE` for a dome 1.39 m tall (the lead's ruling D56), which leaves 18 px on desktop and 15 on iPad, inside both tolerances",
};
for (const n of [9, 10, 11, 12]) {
  OVER[`${n} desktop`] = "the Map's slab is a plain box 3.0 m wide, which the camera of 12.7 sees 92 px past the box on the left and 169 on the right (10 and 18 at top and bottom); the states' outline narrows to the south and is not staged. Waits on the states' outline";
  OVER[`${n} ipad`] = "the Map's slab: as desktop, 65 px past on the left, cut by the frame on the right, 20 px short at the bottom";
  OVER[`${n} iphone`] = "the Map's slab on iPhone: its far edge is 31 and 51 px over the pictured rows, the near edge 171 px under, Denver's dot 12 px over. Waits on the stager's slab and on the outline";
}

/** What 12.7 reads on the iPhone picture, where the slab is cut by both side edges and has no box: CSS px. */
const MAP_IPHONE_SEEN = { farEdgeLeftY: 301, farEdgeRightY: 337, nearEdgeLeftY: 537, denver: [196, 438] } as const;

/** The row where the line through two seen points crosses a column. */
const rowAt = (a: [number, number], b: [number, number], x: number) => a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);

describe('framing', () => {
  for (const screen of SCREENS) {
    for (const layout of LAYOUTS) {
      const name = `${screen.n} ${screen.label}, ${layout}`;
      const why = OVER[`${screen.n} ${layout}`];
      const run = why ? it.fails : it;
      const title = `${name}: the hero's box is the ruled box within the tolerance${why ? ` (OVER: ${why})` : ''}`;
      if (screen.key === 'map' && ruled(screen, layout).box === null) {
        run(title, () => {
          // No box on iPhone: the slab's top face against the rows and the dot that 12.7 reads.
          const frame = staged(screen.route, layout);
          const top = Math.max(...cornersOf(frame, screen.hero).map((corner) => corner[1]));
          const face = cornersOf(frame, screen.hero).filter((corner) => corner[1] === top).sort((a, b) => a[2] - b[2] || a[0] - b[0]);
          const [farLeft, farRight, nearLeft, nearRight] = face.map((corner) => seenUnderPitch(frame, layout, corner));
          const width = config.sizes[layout].width;
          const denver = seenUnderPitch(frame, layout, [0, top, 0]);
          expect(Math.abs(rowAt(farLeft, farRight, 0) - MAP_IPHONE_SEEN.farEdgeLeftY), 'far edge at the left').toBeLessThanOrEqual(framing.boxPx);
          expect(Math.abs(rowAt(farLeft, farRight, width) - MAP_IPHONE_SEEN.farEdgeRightY), 'far edge at the right').toBeLessThanOrEqual(framing.boxPx);
          expect(Math.abs(rowAt(nearLeft, nearRight, 0) - MAP_IPHONE_SEEN.nearEdgeLeftY), 'near edge at the left').toBeLessThanOrEqual(framing.boxPx);
          expect(Math.abs(denver[0] - MAP_IPHONE_SEEN.denver[0]), "Denver's column").toBeLessThanOrEqual(framing.boxPx);
          expect(Math.abs(denver[1] - MAP_IPHONE_SEEN.denver[1]), "Denver's row").toBeLessThanOrEqual(framing.boxPx);
        });
        continue;
      }
      if (screen.key === 'places' && layout === 'iphone') {
        // SP32 and the lead's ruling D56: on iPhone the near row alone is held, its plates on the picture's
        // columns and on the water at the picture's row; the kit gives no row for the near domes' top.
        it(`${name}: the near row's plates stand on the picture's columns and meet the water at the picture's row`, () => {
          const frame = staged(screen.route, layout);
          const near: Screen = { ...screen, hero: /^places\.plate\./ };
          const nearRow = { ...frame, objects: frame.objects.filter((object) => object.values.row === 0) };
          const want = ruled(screen, layout).box!;
          const box = heroBox(nearRow, near, layout)!;
          for (const side of ['x0', 'x1', 'y1'] as const) expect(Math.abs(box[side] - want[side]), `${side}: ${box[side]} against ${want[side]}`).toBeLessThanOrEqual(framing.boxPx);
        });
        it.todo(`${name}: the far row (SP32: "The far row's box is UNKNOWN until it is measured on the blockout"; fallback: one row of two cells at the near row's size, paged sideways, if the far cells do not read). Waits on the drawn still with its type, to be judged`);
        continue;
      }
      run(title, () => {
        const want = ruledBox(screen, layout);
        const box = heroBox(staged(screen.route, layout), screen, layout);
        expect(box).not.toBeNull();
        expect(want).not.toBeNull();
        const tolerance = Math.max(framing.boxPx, framing.boxShare * (want!.x1 - want!.x0));
        for (const side of ['x0', 'x1', 'y0', 'y1'] as const) expect(Math.abs(box![side] - want![side]), `${side}: ${box![side]} against ${want![side]}`).toBeLessThanOrEqual(tolerance);
      });
    }
  }
});
