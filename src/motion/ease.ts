// 2. The words for how a move goes (kit/spec/MOTION.md, 9.1).
// The kit gives each word in plain words and gives no formula. Each formula
// below is the plainest one that does what the words say; the words are
// quoted over it.

import { clamp01, type Beats, type Share } from './clock';
import { FORM_BEATS, SETTLE_WAY_AT_HALF, SPRING_PAST } from './settings';

export type EaseWord = 'settle' | 'swell' | 'spring' | 'steady';
export type MoveWord = EaseWord | 'form' | 'unform';

/**
 * "Fast at first, slow to stop. Three quarters of the way is covered in the
 * first half of the time." 1 - (1 - x)^n, with n set so that the way at half
 * the time is `SETTLE_WAY_AT_HALF` (n is 2 for three quarters).
 */
const SETTLE_POWER = Math.log(1 - SETTLE_WAY_AT_HALF) / Math.log(0.5);
export function settle(share: Share): number {
  return 1 - (1 - clamp01(share)) ** SETTLE_POWER;
}

/** "Slow to start and slow to stop." 3x^2 - 2x^3: no speed at either end. */
export function swell(share: Share): number {
  const x = clamp01(share);
  return x * x * (3 - 2 * x);
}

/**
 * "As `settle`, but it passes its mark by no more than 5% and comes back
 * once." 1 - (1 - x)^2 (1 - kx): it starts as `settle` does, crosses its mark
 * once at x = 1 / k, stands furthest past it by 4 (k - 1)^3 / (27 k^2), and
 * comes back to the mark at x = 1 with no speed. k is solved once so that
 * the furthest is `SPRING_PAST`.
 */
function springK(): number {
  let low = 1;
  let high = 8;
  for (let i = 0; i < 60; i += 1) {
    const k = (low + high) / 2;
    if ((4 * (k - 1) ** 3) / (27 * k * k) < SPRING_PAST) low = k;
    else high = k;
  }
  return low;
}
const SPRING_K = springK();
export function spring(share: Share): number {
  const x = clamp01(share);
  return 1 - (1 - x) ** 2 * (1 - SPRING_K * x);
}

/** "Constant speed. Only for things that follow a clock or a finger." */
export function steady(share: Share): number {
  return clamp01(share);
}

export function ease(word: EaseWord, share: Share): number {
  if (word === 'settle') return settle(share);
  if (word === 'swell') return swell(share);
  if (word === 'spring') return spring(share);
  return steady(share);
}

/** The share of a word's time at which its way is `way` (the words rise all the way, so one share answers): halved 40 times. */
export function timeOfWay(word: EaseWord, way: number): number {
  let low = 0, high = 1;
  for (let i = 0; i < 40; i += 1) { const middle = (low + high) / 2; if (ease(word, middle) < way) low = middle; else high = middle; }
  return (low + high) / 2;
}

/** An ease from 0 to 1 over a length in beats, from the beats since it started. A length of 0 is done at once. */
export function easeOverBeats(word: EaseWord, beatsSinceStart: Beats, lengthBeats: Beats): number {
  if (lengthBeats <= 0) return beatsSinceStart >= 0 ? 1 : 0;
  return ease(word, beatsSinceStart / lengthBeats);
}

/**
 * How rigid glass stands during `form` or `unform`. The glass never grows
 * from nothing and never stretches: its size is 1 on every frame.
 */
export interface GlassState {
  /** How far the vapour has gathered into the object's outline, 0 to 1. */
  vapour: Share;
  /** How far the glass has cleared, from its core outward, 0 to 1. */
  glass: Share;
  /** Whether the object's own weather is being born. */
  weatherBorn: boolean;
  /** Whether its first point of light has landed. */
  lit: boolean;
  /** The share of the whole, 0 to 1. */
  share: Share;
  size: 1;
}

/**
 * "How rigid glass arrives, in 2 beats. It never grows from nothing. Beat 1:
 * vapour gathers out of the air into the object's outline. Beat 2: the glass
 * clears from its core outward, and its first point of light lands on the
 * next beat. The object's own weather starts as the glass clears."
 */
export function form(beatsSinceStart: Beats, lengthBeats: Beats = FORM_BEATS): GlassState {
  const half = lengthBeats / 2;
  const beats = Math.min(Math.max(beatsSinceStart, 0), lengthBeats);
  return {
    vapour: clamp01(beats / half),
    glass: clamp01((beats - half) / half),
    weatherBorn: beatsSinceStart >= half,
    lit: beatsSinceStart >= lengthBeats,
    share: beats / lengthBeats,
    size: 1,
  };
}

/**
 * "The reverse, in 2 beats. Beat 1: the glass clouds over into vapour. Beat
 * 2: the vapour thins away. Nothing new is born from the object once
 * `unform` starts; what is already in the air finishes its fall at its own
 * speed."
 */
export function unform(beatsSinceStart: Beats, lengthBeats: Beats = FORM_BEATS): GlassState {
  const half = lengthBeats / 2;
  const beats = Math.min(Math.max(beatsSinceStart, 0), lengthBeats);
  return {
    vapour: 1 - clamp01((beats - half) / half),
    glass: 1 - clamp01(beats / half),
    weatherBorn: beatsSinceStart < 0,
    lit: beatsSinceStart < 0,
    share: beats / lengthBeats,
    size: 1,
  };
}
