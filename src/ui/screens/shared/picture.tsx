// The name of the picture a screen stands by (kit/spec/SCREENS.md 9, Names read aloud): the showcase, the ribbon,
// an instrument and the storm sculpture are each a "picture" with a name of whole words. The picture is the
// world's and has no element on the page; here is its page element: no ink and no pointer, over the box the
// picture is staged to, so a screen reader finds the name where the picture stands. FOUND Dec 12, 2026: the words
// were in the copy and no screen spoke them (only the Map's picture had its name).
import { loadConfig } from '../../../core/config';
import type { FrameLayout, ScreenPart } from '../contract';
import { phoneStaged } from '../reading/marks';
import { stagedOn } from './staged';

/** The part's name on every screen that has a picture. */
export const PICTURE_PART = 'own:picture';

interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}
type Boxes = Record<string, { box?: Partial<Box> | null } | undefined>;

/** The box the picture of `screen` is staged to on a reference layout (config: `camera.now`, `camera.screens.<screen>`), or null. */
function restBox(screen: string, layout: string): Box | null {
  const camera = loadConfig().camera as unknown as { now?: Boxes; screens?: Record<string, Boxes | undefined> };
  const box = (screen === 'now' ? camera.now : camera.screens?.[screen])?.[layout]?.box;
  if (!box || typeof box.x0 !== 'number' || typeof box.x1 !== 'number' || typeof box.y0 !== 'number' || typeof box.y1 !== 'number') return null;
  return { x0: box.x0, x1: box.x1, y0: box.y0, y1: box.y1 };
}

/**
 * Where the picture of `screen` stands on the frame, px of the frame, cut to the frame. On a Glance frame the
 * picture has the frame; on a phone lower than the reference frame an instrument is laid by the stage's own framing
 * (`phoneStaged`); elsewhere by the screen's staging (`stagedOn`). `instrument`: the screen is a reading page.
 */
export function pictureBox(frame: FrameLayout, screen: string, instrument = false): { x: number; y: number; width: number; height: number } {
  const whole = { x: 0, y: 0, width: frame.W, height: frame.H };
  if (frame.layout === 'glance') return whole;
  const staged = (instrument ? phoneStaged(frame) : null) ?? stagedOn(frame, screen);
  const box = restBox(screen, staged.as);
  if (!box) return whole;
  const x0 = Math.max(0, staged.x(box.x0));
  const y0 = Math.max(0, staged.y(box.y0));
  const x1 = Math.min(frame.W, staged.x(box.x1));
  const y1 = Math.min(frame.H, staged.y(box.y1));
  return x1 > x0 && y1 > y0 ? { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } : whole;
}

/** The picture's page element as a part, or none where the name is not known (a value it needs is absent). `arrives`: the arrival of an opening it follows. */
export function pictureParts(frame: FrameLayout, screen: string, spoken: string | undefined, instrument = false, arrives?: ScreenPart['arrives']): ScreenPart[] {
  if (spoken === undefined || spoken === '') return [];
  // A Glance frame is Now's showcase with the temperature and the condition (SCREENS 2); on another screen it keeps
  // the title and the reading alone, so no picture is named there.
  if (frame.layout === 'glance' && screen !== 'now') return [];
  const box = pictureBox(frame, screen, instrument);
  return [
    {
      name: PICTURE_PART,
      ...(arrives ? { arrives } : {}),
      at: { x: box.x, y: box.y, space: 'frame' },
      // No type: never a block of the scene's shade.
      block: false,
      content: <span role="img" aria-label={spoken} data-picture={screen} style={{ position: 'absolute', left: 0, top: 0, width: box.width, height: box.height, pointerEvents: 'none' }} />,
    },
  ];
}
