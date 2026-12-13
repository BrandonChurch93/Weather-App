// Where the world's things stand in a frame that has no reference picture of its own. A short or a very small frame
// is drawn by the stage as the nearest of the three reference frames (src/scenes/staging.ts, `stagingOf`), laid by
// the fitted framing or, on a Short frame, by Short's own (src/scenes/camera.ts, `shortFraming`: the screen's hero
// in the room right of the text column). A word that names a thing of the world is laid by that same framing, so
// it stands with the thing. One place: a change of the stage's rule changes this file and no screen.
import { loadConfig } from '../../../core/config';
import { cameraConfig, fitFraming, screenRest, shortFraming, type Framing } from '../../../scenes/camera';
import { stormFraming } from '../../../scenes/storm/framing';
import { REFERENCES, type FrameLayout } from '../../layout/layout';

/** The screen whose picture has a framing of its own on a short phone. */
const STORM = 'storm';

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

/** How a screen's reference picture lies on a frame: the staging, its scale, and a place of that picture in px of the frame. */
export interface Staged {
  as: Staging;
  scale: number;
  x(referenceX: number): number;
  y(referenceY: number): number;
}

/**
 * The picture of `screen` on the frame. On one of the three layouts it is the layout's own, from the centre and the
 * middle, but the Storm page's on a phone lower than the reference frame, which is the stage's own there. On a Short or a Glance frame it is the stage's framing of the nearest reference frame: Short's own where
 * the stage gives the screen one, else the fitted.
 */
export function stagedOn(frame: FrameLayout, screen: string): Staged {
  // A phone lower than the reference frame: the Storm page's picture is laid by the stage's own framing there (src/scenes/storm/framing.ts,
  // the tower in the room between the heading and the facts); null on every other frame and for every other screen.
  const phone = frame.layout === 'iphone' && screen === STORM ? stormFraming(loadConfig(), { layout: 'iphone', width: frame.W, height: frame.H }) : null;
  if (phone) return { as: 'iphone', scale: phone.scale, x: (n) => n * phone.scale + phone.shiftX, y: (n) => n * phone.scale + phone.shiftY };
  if (frame.layout === 'desktop' || frame.layout === 'ipad' || frame.layout === 'iphone') {
    return { as: frame.layout, scale: frame.s, x: (n) => frame.x(n, 'centre'), y: (n) => frame.y(n, 'middle') };
  }
  const config = loadConfig();
  const as = stagingNear(frame.W, frame.H);
  const format = { layout: as, width: frame.W, height: frame.H, ...(frame.layout === 'short' ? { short: true } : {}) };
  let own: Framing | null = null;
  try {
    own = shortFraming(config, format, screenRest(config, screen, as).box, screen === 'now');
  } catch {
    own = null; // A screen with no level rest value keeps the fitted framing.
  }
  const { scale, shiftX, shiftY } = own ?? fitFraming(config, format);
  return { as, scale, x: (n) => n * scale + shiftX, y: (n) => n * scale + shiftY };
}

/**
 * The box of Now's showcase (the kind's sculpture) on a Short frame, px of the frame: the stage's own framing of it
 * (src/scenes/camera.ts, `shortFraming` with `now`; src/scenes/now/stage.ts lays the picture by the same call). Null on
 * every other frame and where the stage keeps the fitted framing. A word of Now that must stand clear of the sculpture
 * reads it here (now/small.tsx, the warning's label line).
 */
export function nowShowcaseOn(frame: FrameLayout): { x0: number; x1: number; y0: number; y1: number } | null {
  if (frame.layout !== 'short') return null;
  const config = loadConfig();
  const as = stagingNear(frame.W, frame.H);
  const box = cameraConfig(config).now[as].box;
  const own = shortFraming(config, { layout: as, width: frame.W, height: frame.H, short: true }, box, true);
  return own ? { x0: box.x0 * own.scale + own.shiftX, x1: box.x1 * own.scale + own.shiftX, y0: box.y0 * own.scale + own.shiftY, y1: box.y1 * own.scale + own.shiftY } : null;
}
