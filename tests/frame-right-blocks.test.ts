// A right block stands at the right margin (the lead's ruling of Dec 8, 2026, 2:31 PM MT, item 3; kit/spec/SCREENS.md
// lines 53 and 54: "Each block stays fixed to the corner or edge it is nearest in the reference: left blocks to the
// left margin, right blocks to the right margin", "at 3440 x 1440 px the left block sits at x 50 s and at 5120 x 1440
// px it sits at x 832 + 50 s"). Now's hour list and its four readings are the right block of Desktop 01: their right
// edge is 50 px from the reference frame's, so on a frame wider than the scaled reference it stands 50 s from the
// right edge of the interface, the mirror of the left block, and the hero the camera centres does not come under it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { screenPropsOf } from '../src/ui/frame/face';
import { placeStyle } from '../src/ui/frame/PartView';
import { frameLayout, type FrameLayout } from '../src/ui/layout/layout';
import type { Navigation, ScreenDefinition, ScreenPart, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const places = async () => JSON.parse(readFileSync('data/places/places.json', 'utf8')) as unknown;
const REFERENCE = config.sizes.desktop;
const RIGHT = ['own:trace', 'own:hours', 'hour:', 'reading:'];

async function rightBlocks(frame: FrameLayout, route: 'now' | 'map' = 'now', starts: readonly string[] = RIGHT): Promise<ScreenPart[]> {
  const address = parseAddress(`http://app.invalid/index.html?mode=capture&size=desktop#/${route === 'map' ? 'map' : ''}`, config);
  const source = createSource(config, address, { places });
  await source.load(address);
  const values = source.values(address, Date.parse(config.showcase.moment)) as unknown as Values;
  const props = screenPropsOf({ frame, address, nav: { go: () => undefined, set: () => undefined } as unknown as Navigation, values, motionBars: 0, worldMinutes: 600, reducedMotion: false, moving: null, opening: null, hours: null, timeBar: null, touch: null, scroll: null });
  return (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(props).filter((part) => starts.some((start) => part.name.startsWith(start)));
}
/** A part's box as the page places it: its left, top and right edge, CSS px of the frame. */
function boxOf(part: ScreenPart, frame: FrameLayout): { left: number; top: number; right: number } {
  const style = placeStyle(part.at, frame);
  return { left: style.left as number, top: style.top as number, right: (style.left as number) + (style.width as number) };
}

describe('Now on Desktop: the hour list and the readings are the right block', () => {
  it('on the reference frame the block\'s right edge is 50 px from the frame\'s, and it holds the hour list, six hours and four readings', async () => {
    const frame = frameLayout(REFERENCE.width, REFERENCE.height);
    const parts = await rightBlocks(frame);
    expect(parts.map((part) => part.name.replace(/:.*/, '')).sort()).toEqual(['hour', 'hour', 'hour', 'hour', 'hour', 'hour', 'own', 'own', 'reading', 'reading', 'reading', 'reading']);
    expect(Math.max(...parts.map((part) => boxOf(part, frame).right))).toBeCloseTo(REFERENCE.width - 50, 6);
  });

  it.each([[3440, 1440, 0], [5120, 1440, 832], [1920, 900, 0]])('%i x %i: every part of it stands as far from the interface\'s right edge as in the reference, times s (the interface begins %i px in)', async (W, H, inset) => {
    const frame = frameLayout(W, H);
    expect(frame.layout).toBe('desktop');
    expect(frame.area.x).toBeCloseTo(inset, 6);
    const parts = await rightBlocks(frame);
    expect(parts.length).toBe(12);
    for (const part of parts) {
      const box = boxOf(part, frame);
      expect([part.name, W - inset - box.right, box.top]).toEqual([part.name, expect.closeTo((REFERENCE.width - part.at.x - (part.at.width ?? 0)) * frame.s, 6), expect.closeTo(part.at.y * frame.s, 6)]);
    }
    expect(Math.max(...parts.map((part) => boxOf(part, frame).right))).toBeCloseTo(W - inset - 50 * frame.s, 6);
  });

  it.each([[1408, 792], [1920, 1080], [2560, 1440], [1408, 1440]])('%i x %i: on a frame no wider than the scaled reference nothing of it moves', async (W, H) => {
    const frame = frameLayout(W, H);
    for (const part of await rightBlocks(frame)) {
      const box = boxOf(part, frame);
      expect([part.name, box.left, box.top]).toEqual([part.name, expect.closeTo(part.at.x * frame.s, 6), expect.closeTo(part.at.y * frame.s, 6)]);
    }
  });
});

// The Map's time bar is the right block of Desktop 09 to 12 (the lead's ruling of Dec 8, 2026, 2:55 PM MT): x 540 to
// 1358 of 1408, its right edge 50 px from the frame's, its foot 50 px over the frame's.
describe('the Map on Desktop: the time bar is a right block', () => {
  it('on the reference frame its right edge is 50 px from the frame\'s', async () => {
    const frame = frameLayout(REFERENCE.width, REFERENCE.height);
    const parts = await rightBlocks(frame, 'map', ['time-']);
    expect(parts.map((part) => part.name)).toEqual(['time-bar']);
    expect(boxOf(parts[0]!, frame).right).toBeCloseTo(REFERENCE.width - 50, 6);
  });

  it.each([[3440, 1440, 0], [5120, 1440, 832], [1920, 900, 0]])('%i x %i: it stands 50 s from the interface\'s right edge, at its own width (the interface begins %i px in)', async (W, H, inset) => {
    const frame = frameLayout(W, H);
    const [bar] = await rightBlocks(frame, 'map', ['time-']);
    const box = boxOf(bar!, frame);
    expect([W - inset - box.right, box.right - box.left]).toEqual([expect.closeTo(50 * frame.s, 6), expect.closeTo(818 * frame.s, 6)]);
  });

  it.each([[1408, 792], [1920, 1080], [2560, 1440], [1408, 1440]])('%i x %i: on a frame no wider than the scaled reference it does not move across', async (W, H) => {
    const frame = frameLayout(W, H);
    const [bar] = await rightBlocks(frame, 'map', ['time-']);
    expect(boxOf(bar!, frame).left).toBeCloseTo(540 * frame.s, 6);
  });
});
