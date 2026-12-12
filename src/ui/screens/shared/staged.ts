// Where the world's things stand in a frame that has no staging of its own. A short or a very small frame is drawn
// by the stage as the nearest of the three reference frames (src/scenes/staging.ts, `stagingOf`), so a word that
// names a thing of the world is laid there by that reference, from the centre and the middle, as the layout itself
// lays it. One place: a staging made for the Short layout changes this file and no screen.
import { REFERENCES, frameLayout, type FrameLayout } from '../../layout/layout';

export type Staging = 'desktop' | 'ipad' | 'iphone';
const STAGINGS: readonly Staging[] = ['desktop', 'ipad', 'iphone'];

/** The reference frame whose shape is nearest the frame's: the stage's own rule, the first of equals. */
export function stagingNear(W: number, H: number): Staging {
  let best: Staging = 'desktop';
  let least = Infinity;
  for (const name of STAGINGS) {
    const off = Math.abs(Math.log(W / H / (REFERENCES[name].width / REFERENCES[name].height)));
    if (off < least) {
      least = off;
      best = name;
    }
  }
  return best;
}

/** The staging a frame is drawn in and the frame laid as that layout: its `x(n, 'centre')` and `y(n, 'middle')` turn a place of the reference picture into px of the frame. */
export function stagedFrame(frame: FrameLayout): { as: Staging; laid: FrameLayout } {
  if (frame.layout === 'desktop' || frame.layout === 'ipad' || frame.layout === 'iphone') return { as: frame.layout, laid: frame };
  const as = stagingNear(frame.W, frame.H);
  return { as, laid: frameLayout(frame.W, frame.H, frame.insets, null, as) };
}
