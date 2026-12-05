// The film's own objects and its camera at their starting numbers (kit/spec/MOTION.md, 10 and 12.14;
// kit/spec/FILM.md, The film's own camera): the desk's push and glow, the close-ups' pushes, the home
// screen's glint, press and sheen, the frosted stage. All stand-ins, each a function of the frame number.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
g.__FILM_RECORDED__ = ['20261205T0639Z'];

let shots: typeof import('../src/film/shots');
let timeline: typeof import('../src/film/timeline');
beforeAll(async () => {
  shots = await import('../src/film/shots');
  timeline = await import('../src/film/timeline');
});

describe('film-objects', () => {
  it('the desk pushes 2% a bar from desk:dark, and the dive starts where the push has come to', async () => {
    const desk = await import('../src/film/shots/desk');
    const { BAR_FRAMES } = await import('../src/film/shots/common');
    const dark = timeline.cueFrame('desk:dark');
    const dive = timeline.cueFrame('desk:dive');
    expect(desk.deskPush(dark)).toBe(1);
    expect(desk.deskPush(dark + BAR_FRAMES)).toBeCloseTo(1.02, 6);
    expect(desk.deskPush(dive + 500)).toBe(desk.deskPush(dive));
    const before = desk.divePane(dive).pane;
    const after = desk.divePane(dive + 1).pane;
    expect(Math.abs(after.width - before.width)).toBeLessThan(2);
    expect(shots.shotState(dark + 10).camera.lensMm).toBe(35);
  });

  it('the violet glow rises and falls by 5% once every 2 bars, highest on the bar line', async () => {
    const desk = await import('../src/film/shots/desk');
    const { BAR_FRAMES } = await import('../src/film/shots/common');
    const dark = timeline.cueFrame('desk:dark');
    expect(desk.deskGlow(dark)).toBeCloseTo(1.05, 6);
    expect(desk.deskGlow(dark + BAR_FRAMES)).toBeCloseTo(0.95, 6);
    expect(desk.deskGlow(dark + 2 * BAR_FRAMES)).toBeCloseTo(1.05, 6);
  });

  it('a close-up pushes 4% a bar, and 2% a beat in the run', async () => {
    const close = await import('../src/film/shots/closeups');
    const { BAR_FRAMES, BEAT_FRAMES } = await import('../src/film/shots/common');
    expect(close.closePush(1000 + BAR_FRAMES, 1000)).toBeCloseTo(1.04, 6);
    expect(close.closePush(1000 + BEAT_FRAMES, 1000, 'closeups:run2')).toBeCloseTo(1.02, 6);
    expect(shots.shotState(timeline.cueFrame('closeups:sunny') + 5).camera.lensMm).toBe(85);
  });

  it('the home screen: the glint is half a beat, the press is on the tap, the sheen ends with the tap', async () => {
    const { BEAT_FRAMES } = await import('../src/film/shots/common');
    const glint = timeline.cueFrame('home:glint');
    const tap = timeline.cueFrame('home:tap');
    expect(shots.shotState(glint + Math.floor(BEAT_FRAMES * 0.25)).layer.icon!.glint).toBeGreaterThan(0);
    expect(shots.shotState(glint + Math.ceil(BEAT_FRAMES * 0.5) + 1).layer.icon!.glint).toBe(0);
    expect(shots.shotState(tap).layer.icon!.press).toBe(1);
    expect(shots.shotState(tap + Math.round(BEAT_FRAMES * 0.125)).layer.icon!.press).toBeLessThan(0.95);
    expect(shots.shotState(tap + Math.ceil(BEAT_FRAMES * 0.25)).layer.icon!.press).toBe(1);
    expect(shots.shotState(tap - 1).layer.sheen).not.toBeNull();
    expect(shots.shotState(tap).layer.sheen).toBeNull();
  });

  it('the frosted stage shows only while the pane is narrower than the frame', () => {
    expect(shots.shotState(timeline.cueFrame('sizes:phone')).layer.stage).not.toBeNull();
    expect(shots.shotState(timeline.cueFrame('sizes:desktop')).layer.stage).toBeNull();
    expect(shots.shotState(timeline.cueFrame('closeups:desktop')).layer.stage).toBeNull();
    expect(shots.shotState(timeline.cueFrame('closeups:ipad')).layer.stage).not.toBeNull();
  });
});
