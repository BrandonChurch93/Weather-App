import { describe, expect, it, vi } from 'vitest';
import { createVisitorGraphics, simplePicturesAsked, visitorRatio } from '../src/app/graphics';
import { keepingWord } from '../src/app/store';

function rig(name = 'GPU', cores = 8, href = 'https://example.test/Weather-App/') {
  const doc = Object.assign(new EventTarget(), { hidden: false, defaultView: { navigator: { hardwareConcurrency: cores }, location: { href } } });
  const loseContext = vi.fn();
  const gl = {
    isContextLost: () => false,
    getParameter: () => name,
    getExtension: (id: string) => id === 'WEBGL_lose_context' ? { loseContext } : { UNMASKED_RENDERER_WEBGL: 1 },
  };
  const getContext = vi.fn(() => name ? gl : null);
  const canvas = Object.assign(new EventTarget(), { ownerDocument: doc, getContext });
  const fallback = vi.fn();
  const g = createVisitorGraphics(canvas as unknown as HTMLCanvasElement, fallback);
  let time = 0;
  function run(fps: number, count: number) {
    let changes = 0;
    for (let i = 0; i < count; i++) if (g.completed(time += 1 / fps)) changes++;
    return changes;
  }
  return { g, gl, doc, canvas, fallback, loseContext, getContext, run };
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
  it('`?graphics=light` shows the simple pictures on a machine that could draw the 3D, and never asks the canvas', () => {
    for (const href of ['https://example.test/Weather-App/?graphics=light', 'https://example.test/Weather-App/?place=boise-id&graphics=light#/now', 'https://example.test/Weather-App/#/map?graphics=light']) {
      const { g, getContext, fallback } = rig('GPU', 8, href);
      expect(g.mode()).toBe('light');
      expect(g.read().reason).toBe('asked');
      expect(getContext).not.toHaveBeenCalled();
      expect(fallback).not.toHaveBeenCalled();
    }
    // Any other address is the page as it was: the canvas is asked and the 3D picture drawn.
    for (const href of ['https://example.test/Weather-App/', 'https://example.test/Weather-App/?graphics=lighter', 'https://example.test/Weather-App/?graphics=force', 'https://example.test/Weather-App/?xgraphics=light']) {
      expect(simplePicturesAsked(href)).toBe(false);
      expect(rig('GPU', 8, href).g.mode()).toBe('high');
    }
  });
  it('the word read where the page was opened holds after the app has rewritten its address', () => {
    const doc = Object.assign(new EventTarget(), { hidden: false, defaultView: { navigator: { hardwareConcurrency: 8 }, location: { href: 'https://example.test/Weather-App/?place=here#/' } } });
    const getContext = vi.fn(() => null);
    const g = createVisitorGraphics(Object.assign(new EventTarget(), { ownerDocument: doc, getContext }) as unknown as HTMLCanvasElement, vi.fn(), true);
    expect(g.read().reason).toBe('asked');
    expect(getContext).not.toHaveBeenCalled();
  });
  it('and the word stays in every address the app writes, once, whatever else the address says', () => {
    const written: string[] = [];
    const host = keepingWord({ href: () => '', push: (url) => { written.push(url); }, replace: (url) => { written.push(url); }, listen: () => () => undefined }, 'graphics', 'light');
    host.push('/Weather-App/#/map');
    host.replace('/Weather-App/?place=here#/');
    host.push('/Weather-App/?place=boise-id&layer=temp&graphics=light#/map');
    host.push('/map?place=boise-id');
    expect(written).toEqual([
      '/Weather-App/?graphics=light#/map',
      '/Weather-App/?place=here&graphics=light#/',
      '/Weather-App/?place=boise-id&layer=temp&graphics=light#/map',
      '/map?place=boise-id&graphics=light',
    ]);
    expect(written.every(simplePicturesAsked)).toBe(true);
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
  // THE START PROBE (Dec 28, 2026; src/app/graphics/index.ts): the first window is short, and its step is not for
  // good. Since Dec 29, 2026 (the lead's order of 12:12 PM MST) one window under the floor decides nothing: a second
  // is asked, and the level steps down only where both are under it. The climb back after the probe's step takes
  // `CLIMB_SECONDS.afterProbe` of full-rate frames, counted over the views a visitor passes through (`reset` keeps them).
  it('the start probe steps down on two windows under the floor, not on one, and full-rate frames climb back in a few seconds', () => {
    const { g, run } = rig();
    expect(g.judged()).toBe(false);
    expect(run(30, 13)).toBe(0);
    expect(g.read()).toMatchObject({ mode: 'high', judged: false, probeStep: null });
    expect(g.read().probeRates.length).toBe(1);
    expect(run(30, 11)).toBe(1);
    expect(g.mode()).toBe('medium');
    expect(g.read()).toMatchObject({ judged: true, probeStep: 'high', step: { from: 'high', by: 'probe' } });
    expect(g.read().probeRates.map((rate) => Math.round(rate))).toEqual([30, 30]);
    // Under four seconds of full-rate frames: not yet. Past them: up, once.
    expect(run(60, 200)).toBe(0);
    expect(run(60, 80)).toBe(1);
    expect(g.mode()).toBe('high');
    expect(g.read().step).toMatchObject({ from: 'medium', by: 'climb' });
    expect(run(60, 760)).toBe(0);
  });
  it('a first window under the floor and a second one over it: the level stands, and nothing is held against it', () => {
    const { g, run } = rig();
    expect(run(40, 16)).toBe(0);
    expect(g.judged()).toBe(false);
    expect(run(60, 30)).toBe(0);
    expect(g.read()).toMatchObject({ mode: 'high', judged: true, probeStep: null, changes: 0 });
    expect(g.read().probeRates.map((rate) => Math.round(rate))).toEqual([40, 60]);
    // The standing rule after it is as it was: two windows of 0.85 s under the floor.
    expect(run(30, 35)).toBe(0);
    expect(run(30, 30)).toBe(1);
    expect(g.mode()).toBe('medium');
  });
  it('the climb is counted over the views a visitor passes through, and begins anew with a window under the full rate or a page out of sight', () => {
    const tapping = rig();
    expect(tapping.run(30, 24)).toBe(1);
    // A visitor who taps every two seconds: each arrival drops the window in hand (`reset`), as before, and keeps the seconds.
    let ups = 0;
    for (let view = 0; view < 3 && ups === 0; view += 1) { ups += tapping.run(60, 120); tapping.g.reset(); }
    expect(ups).toBe(1);
    expect(tapping.g.mode()).toBe('high');
    const uneven = rig();
    expect(uneven.run(30, 24)).toBe(1);
    // Three seconds at the full rate, a second under it, three more: no climb. Four unbroken after that: up.
    expect(uneven.run(60, 180) + uneven.run(45, 60) + uneven.run(60, 180)).toBe(0);
    expect(uneven.run(60, 100)).toBe(1);
    const away = rig();
    expect(away.run(30, 24)).toBe(1);
    expect(away.run(60, 180)).toBe(0);
    away.doc.hidden = true;
    away.doc.dispatchEvent(new Event('visibilitychange'));
    away.doc.hidden = false;
    away.doc.dispatchEvent(new Event('visibilitychange'));
    expect(away.run(60, 180)).toBe(0);
    expect(away.run(60, 100)).toBe(1);
  });
  it('the guard: a level climbed to and found too slow is left for good, so it is climbed to once', () => {
    const { g, run } = rig();
    expect(run(30, 24)).toBe(1);
    expect(run(60, 280)).toBe(1);
    expect(g.mode()).toBe('high');
    // At the heavier level the card is too slow, at the lighter one it is at the full rate: down once, and it stays.
    expect(run(30, 60)).toBe(1);
    expect(g.mode()).toBe('medium');
    expect(g.read().step).toMatchObject({ from: 'high', by: 'rule' });
    expect(run(60, 3000)).toBe(0);
    expect(g.mode()).toBe('medium');
  });
  it('the start probe takes a very slow card straight to the lightest level on its two windows, and leaves a full-rate card alone', () => {
    const slow = rig();
    // One window, however slow, decides nothing; the second does.
    expect(slow.run(15, 8)).toBe(0);
    expect(slow.g.judged()).toBe(false);
    expect(slow.run(15, 6)).toBe(1);
    expect(slow.g.mode()).toBe('low');
    const fast = rig();
    expect(fast.run(60, 40)).toBe(0);
    expect(fast.g.read()).toMatchObject({ mode: 'high', judged: true, probeStep: null });
    expect(fast.g.read().probeRates.length).toBe(1);
  });
  it('steps down only on sustained load, holds 30 fps and avoids repeated reallocations', () => {
    const { g, run } = rig();
    // The start probe passes at full rate; what follows is the standing rule.
    expect(run(60, 40)).toBe(0);
    expect(run(30, 35)).toBe(0);
    expect(run(30, 150)).toBe(2);
    expect(g.mode()).toBe('low');
    // Under ten seconds of full-rate frames nothing is asked of the card again.
    expect(run(60, 560)).toBe(0);
  });
  it('a level the standing rule left is climbed back to once, after ten seconds at the full rate, and a second step down from it is for good', () => {
    const { g, run } = rig();
    expect(run(60, 40)).toBe(0);
    expect(run(30, 70)).toBe(1);
    expect(g.mode()).toBe('medium');
    expect(g.read().step).toMatchObject({ from: 'high', by: 'rule' });
    expect(run(60, 560)).toBe(0);
    expect(run(60, 120)).toBe(1);
    expect(g.mode()).toBe('high');
    expect(run(30, 70)).toBe(1);
    expect(g.mode()).toBe('medium');
    expect(run(60, 3000)).toBe(0);
    expect(g.mode()).toBe('medium');
  });
  // THE PAGE'S OWN STEP (Dec 28, 2026; src/app/main.tsx, `judgeCard`): a level drawn above its floor and under the
  // rate the page asks before it shows the 3D picture is left for a lighter one, for good; at the lightest, the simple pictures.
  it('steps down for good when the page asks, says no at the lightest level, and leaves for the simple pictures once', () => {
    const { g, run, fallback } = rig();
    expect(run(40, 40)).toBe(1);
    expect(g.mode()).toBe('medium');
    expect(g.lighten()).toBe(true);
    expect(g.mode()).toBe('low');
    expect(g.read().rate).toBeNull();
    expect(g.lighten()).toBe(false);
    expect(run(60, 760)).toBe(0);
    expect(g.mode()).toBe('low');
    g.leave('slow');
    g.leave('slow');
    expect(g.mode()).toBe('light');
    expect(fallback).toHaveBeenCalledTimes(1);
    expect(g.lighten()).toBe(false);
  });
  it('never steps down or leaves under the check word', () => {
    const { g } = rig('GPU', 8, 'https://example.test/Weather-App/?graphics=force');
    expect(g.lighten()).toBe(false);
    g.leave('slow');
    expect(g.mode()).toBe('high');
  });
  it('lets initially constrained devices earn a higher tier', () => {
    const { g, run } = rig('GPU', 4);
    expect(g.mode()).toBe('medium');
    expect(run(60, 760)).toBe(1);
    expect(g.mode()).toBe('high');
  });
  it('reaches the light view on repeated very slow frames and only notifies once', () => {
    const { g, run, fallback } = rig();
    expect(run(5, 6)).toBe(0);
    expect(run(5, 3)).toBe(1);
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
  it('a card that answers with programs and no frame is not one that stopped answering', () => {
    // Behind the simple picture no frame is drawn between two of the other tabs' doors: each door met says the card answered.
    const { g, fallback } = rig();
    g.completed(1); g.completed(1.02);
    g.recount();
    for (let at = 2; at <= 60; at += 1) { expect(g.active(at)).toBe(true); if (at % 5 === 0) g.answered(); }
    expect(fallback).not.toHaveBeenCalled();
    // One that says nothing for 12 s is left, as before.
    g.answered();
    expect(g.active(61)).toBe(true);
    expect(g.active(72.5)).toBe(true);
    expect(g.active(73)).toBe(false);
    expect(fallback).toHaveBeenCalledExactlyOnceWith('stalled');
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
