// A card that cannot play a move cuts it (src/app/hold.ts, `createSlowCard`; src/capture/seams.ts, `moverOfLiveFrame`).
// FOUND by the type's keeper, MEASURED Dec 12, 2026, 4:43 PM MT, in a browser that draws in software, Desktop, the
// showcase day: a press on Humidity set the address at once and the words stayed Now's for 57 s, each frame 2.5 to
// 2.9 s. Motion time takes no more than its cap from one frame, and the interface stands on the address a move leaves
// until the move's half (D120): on that card the half was most of a minute away.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress, type Address } from '../src/app/address';
import { createSlowCard, OPENING_SLOW_CAPS, OPENING_SLOW_RUN } from '../src/app/hold';
import { moverOfLiveFrame } from '../src/capture/seams';
import { loadConfig, type Layout } from '../src/core/config';
import * as motion from '../src/motion';
import { LIVE_FRAME_CAP_SECONDS } from '../src/motion/settings';

const config = loadConfig();
const address = (path: string): Address => parseAddress(path, config);
const shown = (path: string, layout: Layout = 'desktop'): motion.Shown => ({ address: address(path), layout });
const over = OPENING_SLOW_CAPS * LIVE_FRAME_CAP_SECONDS;

describe('the slow card rule', () => {
  it('is not slow before frames are shown, nor after frames at speed', () => {
    const card = createSlowCard(LIVE_FRAME_CAP_SECONDS);
    expect(card.slow()).toBe(false);
    for (let n = 0; n < 30; n += 1) card.shown(n / 60);
    expect(card.slow()).toBe(false);
  });
  it('is slow once the frames shown last each came more than the caps after the one before', () => {
    const card = createSlowCard(LIVE_FRAME_CAP_SECONDS);
    let at = 0;
    card.shown(at);
    for (let n = 0; n < OPENING_SLOW_RUN; n += 1) {
      expect(card.slow()).toBe(false);
      at += over + 0.01;
      card.shown(at);
    }
    expect(card.slow()).toBe(true);
  });
  it('one long frame alone is not a slow card (a tab come back to)', () => {
    const card = createSlowCard(LIVE_FRAME_CAP_SECONDS);
    card.shown(0);
    card.shown(1 / 60);
    card.shown(40);
    expect(card.slow()).toBe(false);
    card.shown(40 + 1 / 60);
    expect(card.slow()).toBe(false);
  });
  it('is not latched: a card that comes back to speed plays its moves again', () => {
    const card = createSlowCard(LIVE_FRAME_CAP_SECONDS);
    let at = 0;
    card.shown(at);
    for (let n = 0; n < OPENING_SLOW_RUN + 1; n += 1) card.shown((at += 2.7));
    expect(card.slow()).toBe(true);
    card.shown(at + 1 / 60);
    expect(card.slow()).toBe(false);
  });
});

describe('a frame of a slow card', () => {
  it('stages the screen asked at rest: no move, so the words are the screen asked from that frame', () => {
    const made = motion.moverAt(shown('/now'));
    const cut = moverOfLiveFrame(made, shown('/humidity'), 12, false, { cut: true });
    expect(cut.legs).toEqual([]);
    expect(cut.queued).toBeNull();
    expect(motion.moveNow(cut, 12)).toBeNull();
    expect(motion.sameShown(cut.shown, shown('/humidity'))).toBe(true);
  });
  it('cuts a move already running when the card turns slow', () => {
    const running = moverOfLiveFrame(motion.moverAt(shown('/now')), shown('/map'), 12, false);
    expect(motion.moveNow(running, 12)).not.toBeNull();
    const cut = moverOfLiveFrame(running, shown('/map'), 12.05, false, { cut: true });
    expect(motion.moveNow(cut, 12.05)).toBeNull();
    expect(motion.sameShown(cut.shown, shown('/map'))).toBe(true);
  });
  it('leaves a mover at rest as it stands, and keeps reduced motion as it was asked', () => {
    const rest = motion.moverAt(shown('/now'), true);
    const same = moverOfLiveFrame(rest, shown('/now'), 4, false, { cut: true });
    expect(motion.sameShown(same.shown, shown('/now'))).toBe(true);
    expect(same.reducedMotion).toBe(true);
    const cut = moverOfLiveFrame(rest, shown('/map'), 4, false, { cut: true });
    expect(cut.reducedMotion).toBe(true);
  });
  it('a card at speed follows a change as a move, as before', () => {
    const moved = moverOfLiveFrame(motion.moverAt(shown('/now')), shown('/map'), 12, false, { cut: false });
    expect(motion.moveNow(moved, 12)).not.toBeNull();
  });
});

describe('the page', () => {
  const main = readFileSync('src/app/main.tsx', 'utf8');
  it('tells the rule every frame shown and draws its frames by it, never on a stepped page', () => {
    expect(main).toContain('slowCard.shown(liveClock!.seconds());');
    expect(main).toContain('live.drawLive(frameGateOn && slowCard.slow());');
  });
});
