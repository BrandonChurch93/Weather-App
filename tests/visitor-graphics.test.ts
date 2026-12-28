import { describe, expect, it, vi } from 'vitest';
import { createVisitorGraphics, visitorRatio } from '../src/app/graphics';

function rig(name = 'GPU', cores = 8) {
  const doc = Object.assign(new EventTarget(), { hidden: false, defaultView: { navigator: { hardwareConcurrency: cores } } });
  const loseContext = vi.fn();
  const gl = {
    isContextLost: () => false,
    getParameter: () => name,
    getExtension: (id: string) => id === 'WEBGL_lose_context' ? { loseContext } : { UNMASKED_RENDERER_WEBGL: 1 },
  };
  const canvas = Object.assign(new EventTarget(), { ownerDocument: doc, getContext: () => name ? gl : null });
  const fallback = vi.fn();
  const g = createVisitorGraphics(canvas as unknown as HTMLCanvasElement, fallback);
  let time = 0;
  function run(fps: number, count: number) {
    let changes = 0;
    for (let i = 0; i < count; i++) if (g.completed(time += 1 / fps)) changes++;
    return changes;
  }
  return { g, gl, doc, canvas, fallback, loseContext, run };
}

describe('visitor graphics', () => {
  it('caps pixels and the long edge, never supersampling above device DPR', () => {
    const w = 3840, h = 2160;
    const high = visitorRatio('high', w, h, 2), low = visitorRatio('low', w, h, 2);
    expect(w * h * high ** 2).toBeCloseTo(2_100_000);
    expect(w * h * low ** 2).toBeCloseTo(520_000);
    expect(visitorRatio('high', 400, 800, 1)).toBe(1);
    expect(visitorRatio('high', 10000, 100, 3) * 10000).toBeLessThanOrEqual(4096);
  });
  it.each(['', 'ANGLE SwiftShader', 'Mesa llvmpipe', 'Microsoft Basic Render Driver'])('rejects %s without importing a world', name => {
    const { g, fallback } = rig(name);
    expect(g.mode()).toBe('light');
    expect(g.read().reason).toBe(name ? 'software' : 'no-webgl2');
    expect(fallback).not.toHaveBeenCalled();
  });
  it('gives a software drawer its context back at once, and keeps a card\'s', () => {
    // Beneath the simple pictures the canvas is never drawn on: a software drawer would hold a surface for it all the same.
    expect(rig('ANGLE SwiftShader').loseContext).toHaveBeenCalledTimes(1);
    expect(rig('Mesa llvmpipe').loseContext).toHaveBeenCalledTimes(1);
    expect(rig('GPU').loseContext).not.toHaveBeenCalled();
  });
  it('ignores startup, one shader spike, duplicate fences and hidden time', () => {
    const { g, doc, run } = rig();
    g.completed(0);
    g.completed(0);
    run(0.25, 1);
    run(60, 130);
    expect(g.read()).toMatchObject({ mode: 'high', changes: 0, longFrames: 1, measured: 131 });
    doc.hidden = true;
    doc.dispatchEvent(new Event('visibilitychange'));
    run(1, 12);
    doc.hidden = false;
    doc.dispatchEvent(new Event('visibilitychange'));
    run(60, 120);
    expect(g.read()).toMatchObject({ mode: 'high', changes: 0, longFrames: 1 });
  });
  // THE START PROBE (Dec 28, 2026; src/app/graphics/index.ts): the first window is short and acts at once, and its
  // step is not for good. The standing rule after it is as before: sustained load alone, and its step is for good.
  it('the start probe steps down at once on frames under the floor, and full-rate frames climb back', () => {
    const { g, run } = rig();
    expect(g.judged()).toBe(false);
    expect(run(30, 13)).toBe(1);
    expect(g.mode()).toBe('medium');
    expect(g.read()).toMatchObject({ judged: true, probeStep: 'high' });
    expect(run(60, 760)).toBe(1);
    expect(g.mode()).toBe('high');
  });
  it('the start probe takes a very slow card straight to the lightest level, and leaves a full-rate card alone', () => {
    const slow = rig();
    expect(slow.run(15, 8)).toBe(1);
    expect(slow.g.mode()).toBe('low');
    const fast = rig();
    expect(fast.run(60, 40)).toBe(0);
    expect(fast.g.read()).toMatchObject({ mode: 'high', judged: true, probeStep: null });
  });
  it('steps down only on sustained load, holds 30 fps and avoids repeated reallocations', () => {
    const { g, run } = rig();
    // The start probe passes at full rate; what follows is the standing rule.
    expect(run(60, 40)).toBe(0);
    expect(run(30, 35)).toBe(0);
    expect(run(30, 150)).toBe(2);
    expect(g.mode()).toBe('low');
    expect(run(60, 760)).toBe(0);
  });
  it('lets initially constrained devices earn a higher tier', () => {
    const { g, run } = rig('GPU', 4);
    expect(g.mode()).toBe('medium');
    expect(run(60, 760)).toBe(1);
    expect(g.mode()).toBe('high');
  });
  it('reaches the light view on repeated very slow frames and only notifies once', () => {
    const { g, run, fallback } = rig();
    expect(run(5, 6)).toBe(1);
    expect(g.mode()).toBe('low');
    run(5, 25);
    expect(g.mode()).toBe('light');
    expect(fallback).toHaveBeenCalledExactlyOnceWith('slow');
  });
  it('does not resurrect a stale scene after loss and releases the context once', () => {
    const { g, canvas, fallback, loseContext, run } = rig();
    canvas.dispatchEvent(new Event('webglcontextlost'));
    canvas.dispatchEvent(new Event('webglcontextrestored'));
    run(60, 3);
    expect(g.mode()).toBe('light');
    g.dispose();
    g.dispose();
    canvas.dispatchEvent(new Event('webglcontextlost'));
    expect(fallback).toHaveBeenCalledExactlyOnceWith('context-lost');
    expect(loseContext).toHaveBeenCalledTimes(1);
  });
  it('bounds first shader startup separately from stalled fences', () => {
    const cold = rig();
    expect(cold.g.active(1)).toBe(true);
    expect(cold.g.active(12)).toBe(true);
    expect(cold.g.active(13)).toBe(false);
    expect(cold.fallback).toHaveBeenCalledExactlyOnceWith('stalled');
    const warm = rig();
    warm.g.completed(4);
    expect(warm.g.active(7)).toBe(true);
    expect(warm.g.active(8)).toBe(false);
    expect(warm.fallback).toHaveBeenCalledExactlyOnceWith('stalled');
  });
  it('detects loss even before a lost-context event and excludes time away', () => {
    const { g, gl, doc, fallback } = rig();
    g.completed(5);
    doc.hidden = true;
    doc.dispatchEvent(new Event('visibilitychange'));
    expect(g.active(90)).toBe(true);
    doc.hidden = false;
    doc.dispatchEvent(new Event('visibilitychange'));
    expect(g.active(120)).toBe(true);
    gl.isContextLost = () => true;
    expect(g.active(121)).toBe(false);
    expect(fallback).toHaveBeenCalledExactlyOnceWith('context-lost');
  });
});
