// The look of a control from motion time (D24, D74; kit/spec/MOTION.md 9.6): hover in half a beat, pressed
// within one frame, the release in 1 beat with `spring`.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HOVER_LOOK, LOOK_AT_REST, LOOK_BEATS, LOOK_WHITE, lookAt, lookTo, PRESSED_LOOK, type Look } from '../src/ui/controls/look';
import { LookTime, Press } from '../src/ui/controls/Press';
import { LOOK_VARIABLE, LOOK_WHITE_VARIABLE } from '../src/ui/type';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './helpers';

const readText = (path: string): string => readFileSync(join(ROOT, path), 'utf8');

const BEAT = 1 / 4;
/** What the type shows: its own white eased toward the look's (src/ui/type/css.ts). */
const seen = (own: number, look: Look): number => own + (look.white - own) * look.share;

describe('the look of a control', () => {
  it('at rest it is nothing: the type keeps its own share', () => {
    expect(lookAt(LOOK_AT_REST, 0).share).toBe(0);
    expect(lookAt(LOOK_AT_REST, 12.5).share).toBe(0);
  });
  it('hover comes in half a beat, fast at first, to full white', () => {
    expect(LOOK_BEATS.hover).toBe(0.5);
    const hover = lookTo(LOOK_AT_REST, 3, 'hover');
    expect(lookAt(hover, 3)).toEqual({ white: 1, share: 0 });
    const half = lookAt(hover, 3 + BEAT / 4);
    expect(half.white).toBe(1);
    expect(half.share).toBeCloseTo(0.75, 6);
    expect(lookAt(hover, 3 + BEAT / 2)).toEqual({ white: 1, share: 1 });
    expect(lookAt(hover, 40)).toEqual({ white: 1, share: 1 });
  });
  it('pressed stands in the frame it is set in and dims: 80% of the white the type has, never brighter (SCREENS.md 4)', () => {
    expect(LOOK_WHITE.pressed).toBe(0.8);
    // From rest: a fifth of the way to no white, so a 74% second line reads 59.2% and a full white word 80%.
    const pressed = lookAt(lookTo(LOOK_AT_REST, 3, 'pressed'), 3);
    expect(pressed).toEqual({ white: 0, share: 0.2 });
    expect(pressed).toEqual(PRESSED_LOOK);
    for (const own of [1, 0.82, 0.74, 0.6]) expect(seen(own, pressed)).toBeCloseTo(own * 0.8, 9);
    // From hover the word stood at full white: it dims to 80%, whatever its own share.
    const hover = lookTo(LOOK_AT_REST, 3, 'hover');
    const over = lookAt(lookTo(hover, 3 + BEAT, 'pressed'), 3 + BEAT);
    expect(over.share).toBe(1);
    expect(over.white).toBeCloseTo(0.8, 9);
    for (const own of [1, 0.82, 0.74]) expect(seen(own, over)).toBeCloseTo(0.8, 9);
    // The whole hover look, alone.
    expect(HOVER_LOOK).toEqual({ white: 1, share: 1 });
  });
  it('the release goes back in 1 beat with spring: past its mark by no more than 5%, at rest on the beat', () => {
    const pressed = lookTo(LOOK_AT_REST, 3, 'pressed');
    const release = lookTo(pressed, 4, 'rest');
    expect(lookAt(release, 4)).toEqual(PRESSED_LOOK);
    let least = 1;
    for (let i = 0; i <= 100; i += 1) {
      const look = lookAt(release, 4 + (BEAT * i) / 100);
      // No hover in it: the look only ever goes toward no white, or a hair past rest the other way.
      if (look.share !== 0) expect(look.white).toBe(0);
      least = Math.min(least, look.share);
    }
    expect(least).toBeLessThan(0);
    expect(least).toBeGreaterThanOrEqual(-0.05 * 0.2 - 1e-9);
    expect(lookAt(release, 4 + BEAT).share).toBe(0);
    // Half way through its time it is still on the way.
    expect(lookAt(release, 4 + BEAT / 2).share).not.toBe(0);
  });
  it('a mouse lifted over the control releases toward the hover look, from 80% of its own white to full', () => {
    const pressed = lookTo(LOOK_AT_REST, 3, 'pressed');
    const lifted = lookTo(pressed, 4, 'hover');
    expect(lookAt(lifted, 4)).toEqual(PRESSED_LOOK);
    expect(lookAt(lifted, 4 + BEAT)).toEqual({ white: 1, share: 1 });
    expect(lifted.beats).toBe(LOOK_BEATS.release);
    expect(lifted.ease).toBe('spring');
  });
  it('a pointer that leaves half way through the hover goes back from where the look stood', () => {
    const hover = lookTo(LOOK_AT_REST, 3, 'hover');
    const left = lookTo(hover, 3 + BEAT / 4, 'rest');
    expect(lookAt(left, 3 + BEAT / 4).share).toBeCloseTo(0.75, 6);
    expect(lookAt(left, 3 + BEAT / 4 + BEAT).share).toBe(0);
  });
  it('the same state at the same motion time is the same look', () => {
    const one = lookAt(lookTo(lookTo(LOOK_AT_REST, 1, 'hover'), 1.07, 'rest'), 1.11);
    const two = lookAt(lookTo(lookTo(LOOK_AT_REST, 1, 'hover'), 1.07, 'rest'), 1.11);
    expect(one).toEqual(two);
  });
});

describe('Press and the look', () => {
  it('at rest the control writes neither property', () => {
    const html = renderToStaticMarkup(createElement(LookTime.Provider, { value: 7 }, createElement(Press, { onPress: () => undefined }, 'Wind')));
    expect(html).not.toContain(LOOK_VARIABLE);
    expect(html).toContain('data-state="rest"');
  });
  it('the names are the type\'s, and no rule of the controls or the frame overrides a colour', () => {
    expect([LOOK_WHITE_VARIABLE, LOOK_VARIABLE]).toEqual(['--look-white', '--look']);
    for (const file of ['src/ui/controls/controls.module.css', 'src/ui/frame/Frame.module.css']) expect(readText(file)).not.toContain('!important');
    expect(readText('src/ui/controls/controls.module.css')).toContain('var(--look-glass-hover, 0)');
    expect(readText('src/ui/frame/Frame.module.css')).toContain('--look: calc(1 - var(--pressed-white, 0.8))');
  });
});
