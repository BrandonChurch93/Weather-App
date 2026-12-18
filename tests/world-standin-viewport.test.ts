// THE STAND-IN DRAWER'S OWN RECTANGLE (src/world/index.ts, `createWorld`, the path with no pipeline; LAB, Dec 18, 2026).
// The film's order pin (tests/film-order.test.mjs) found frame 1600 of shot 5 drawn two ways: on a fresh page and after a
// move had been drawn on the page. MEASURED cause: the stand-in path drew into whatever rectangle the renderer had, and
// three.js r187 keeps two rules for it. `setViewport` ROUNDS the size times the pixel ratio (WebGLRenderer.js line 822);
// letting a render target go CUTS IT DOWN (line 3073, `.floor()`), which a move's held still does. An iPad frame of
// 1194 x 834 at 0.647 is 772.518 x 539.598: 773 x 540 by the first rule, 772 x 539 by the second.
// Held here: the picture's rectangle at the stand-in draw is the frame's size times its pixel ratio, rounded (the
// pipeline's own rule for its last pass), the same on a fresh page, after a resize and after a target was bound and let
// go, in either order; and a draw to a bound target leaves the rectangle to the one who bound it.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { readJson } from './helpers';

const seen = vi.hoisted(() => ({ at: [] as { width: number; height: number; target: unknown }[], gl: { width: 0, height: 0 }, target: null as unknown }));

vi.mock('../src/world/standin', async (original) => ({
  ...(await original<typeof import('../src/world/standin')>()),
  // The stand-in drawer notes the rectangle it is asked to draw into, and the target bound, at the moment it draws.
  createStandInDrawer: () => ({ passes: ['behind'], draw() { seen.at.push({ ...seen.gl, target: seen.target }); }, dispose() {} }),
}));

const config = readJson<AppConfig>('config/showcase.json');

/**
 * A renderer that keeps three.js r187's two rules for the rectangle and nothing else: `setViewport` hands the graphics
 * card the size times the pixel ratio ROUNDED; `setRenderTarget(null)` hands it the same CUT DOWN; a bound target's
 * rectangle is the target's own; `setSize` sizes the canvas (cut down) and sets the rectangle.
 */
function rendererOf() {
  let ratio = 1;
  let own = { width: 0, height: 0 };
  let target: { width: number; height: number } | null = null;
  const calls = { setViewport: 0 };
  const renderer = {
    domElement: { width: 0, height: 0 },
    autoClear: true,
    info: { reset() {}, render: { calls: 0, triangles: 0 } },
    getPixelRatio: () => ratio,
    setPixelRatio(value: number) { ratio = value; },
    setSize(width: number, height: number) {
      renderer.domElement.width = Math.floor(width * ratio);
      renderer.domElement.height = Math.floor(height * ratio);
      renderer.setViewport(0, 0, width, height);
    },
    setViewport(_x: number, _y: number, width: number, height: number) {
      calls.setViewport += 1;
      own = { width, height };
      seen.gl = { width: Math.round(width * ratio), height: Math.round(height * ratio) };
    },
    getRenderTarget: () => target,
    setRenderTarget(next: { width: number; height: number } | null) {
      target = next;
      seen.target = next;
      seen.gl = next ? { width: next.width, height: next.height } : { width: Math.floor(own.width * ratio), height: Math.floor(own.height * ratio) };
    },
    setClearColor() {},
    clear() {},
  };
  return { renderer, calls };
}

const frameOf = (layout: 'ipad' | 'desktop' | 'iphone', pixelRatio: number): WorldFrame => ({
  format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio },
  camera: { focalPx: 900, axisX: config.sizes[layout].width / 2, near: 0.1, far: 1000, position: [0, 1, 5], yawDeg: 0, pitchDeg: 0, horizonY: config.sizes[layout].height / 2 },
  objects: [],
}) as unknown as WorldFrame;

/** The page as the film makes it: the renderer sized to the frame, the stand-in drawer alone. */
async function pageOf(layout: 'ipad' | 'desktop' | 'iphone', pixelRatio: number) {
  const { createWorld } = await import('../src/world/index');
  const { renderer, calls } = rendererOf();
  const frame = frameOf(layout, pixelRatio);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(frame.format.width, frame.format.height);
  const world = createWorld({ renderer: renderer as never, config, seed: 1, drawer: 'standins' });
  const drawn = (one: WorldFrame = frame) => { world.draw(one); return seen.at[seen.at.length - 1]; };
  /** A move's held still: a target is bound, drawn into by its owner, and let go. */
  const heldStill = () => { renderer.setRenderTarget({ width: 640, height: 360 }); renderer.setRenderTarget(null); };
  return { renderer, calls, frame, drawn, heldStill };
}

/** The film's iPad frame in a 960 x 540 preview (MEASURED on the film's page). */
const RATIO = 0.647;
const WHOLE = { width: 773, height: 540 };

describe('the stand-in drawer\'s own rectangle', () => {
  beforeEach(() => { seen.at.length = 0; seen.gl = { width: 0, height: 0 }; seen.target = null; });

  it('the renderer here keeps the fault\'s cause: a target let go leaves the rectangle one pixel short each way at this size', async () => {
    const page = await pageOf('ipad', RATIO);
    expect(seen.gl).toEqual(WHOLE);
    page.heldStill();
    expect(seen.gl).toEqual({ width: 772, height: 539 });
  });

  it('a fresh page draws into the frame\'s size times its pixel ratio, rounded', async () => {
    const page = await pageOf('ipad', RATIO);
    expect(page.drawn()).toEqual({ ...WHOLE, target: null });
  });

  it('after a target was bound and let go the next draw has the fresh page\'s rectangle, and again after that', async () => {
    const page = await pageOf('ipad', RATIO);
    const fresh = page.drawn();
    page.heldStill();
    expect(page.drawn()).toEqual(fresh);
    expect(page.drawn()).toEqual(fresh);
    page.heldStill();
    page.heldStill();
    expect(page.drawn()).toEqual(fresh);
  });

  it('the other way round: a page whose first draw comes after a target was let go draws as the fresh page does', async () => {
    const fresh = (await pageOf('ipad', RATIO)).drawn();
    const page = await pageOf('ipad', RATIO);
    page.heldStill();
    expect(page.drawn()).toEqual(fresh);
  });

  it('after a resize, with or without a target let go in between, each size draws as a fresh page of that size', async () => {
    const freshPad = (await pageOf('ipad', RATIO)).drawn();
    const freshDesk = (await pageOf('desktop', 0.5)).drawn();
    for (const letGo of [false, true]) {
      // Desktop first, then sized to the iPad.
      const page = await pageOf('desktop', 0.5);
      expect(page.drawn()).toEqual(freshDesk);
      if (letGo) page.heldStill();
      const pad = frameOf('ipad', RATIO);
      page.renderer.setPixelRatio(RATIO);
      page.renderer.setSize(pad.format.width, pad.format.height);
      if (letGo) page.heldStill();
      expect(page.drawn(pad)).toEqual(freshPad);
      // And back: the iPad first, then sized to the desktop.
      const back = await pageOf('ipad', RATIO);
      expect(back.drawn()).toEqual(freshPad);
      if (letGo) back.heldStill();
      const desk = frameOf('desktop', 0.5);
      back.renderer.setPixelRatio(0.5);
      back.renderer.setSize(desk.format.width, desk.format.height);
      if (letGo) back.heldStill();
      expect(back.drawn(desk)).toEqual(freshDesk);
    }
  });

  it('holds at every pixel ratio and size: fresh and after a target let go are one rectangle, the rounded one', async () => {
    for (const layout of ['ipad', 'desktop', 'iphone'] as const) {
      for (let step = 0; step <= 200; step += 1) {
        const ratio = 0.3 + step * 0.0085;
        const page = await pageOf(layout, ratio);
        const fresh = page.drawn();
        expect(fresh).toEqual({ width: Math.round(page.frame.format.width * ratio), height: Math.round(page.frame.format.height * ratio), target: null });
        page.heldStill();
        expect(page.drawn(), `${layout} at ${ratio}`).toEqual(fresh);
      }
    }
  });

  it('a renderer whose own pixel ratio is not the frame\'s still draws into the frame\'s rectangle', async () => {
    const page = await pageOf('ipad', RATIO);
    page.renderer.setPixelRatio(1);
    page.heldStill();
    expect(page.drawn()).toEqual({ ...WHOLE, target: null });
  });

  it('a draw to a bound target leaves the rectangle to the one who bound it', async () => {
    const page = await pageOf('ipad', RATIO);
    const target = { width: 640, height: 360 };
    page.renderer.setRenderTarget(target);
    const before = page.calls.setViewport;
    expect(page.drawn()).toEqual({ width: 640, height: 360, target });
    expect(page.calls.setViewport).toBe(before);
  });
});
