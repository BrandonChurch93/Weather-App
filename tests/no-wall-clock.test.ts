// `no-wall-clock`: no Date.now, performance.now, `new Date()` with nothing in
// it, or browser timer anywhere in src/ but the one injected live clock.
import { describe, expect, it } from 'vitest';
import { findInCode, LIVE_CLOCK, sources } from './helpers';

describe('no-wall-clock', () => {
  it('the one injected live clock exists', () => {
    expect(sources().some((file) => file.path === LIVE_CLOCK)).toBe(true);
  });
  it('no Date.now or performance.now outside the live clock', () => {
    expect(findInCode(/Date\s*\.\s*now|performance\s*\.\s*(now|timeOrigin|mark|measure)|new\s+Date\s*\(\s*\)|\bDate\s*\(\s*\)/, [LIVE_CLOCK])).toEqual([]);
  });
  it('no browser timer in src/ (setTimeout, setInterval)', () => {
    expect(findInCode(/\bset(Timeout|Interval)\s*\(/)).toEqual([]);
  });
  it('the capture clock is given no live clock', () => {
    const main = sources().find((file) => file.path === 'src/app/main.tsx');
    // The runtime's clock is the one live clock, and its motion clock the page's own over it (src/app/hold.ts): a capture page has neither.
    expect(main?.text).toMatch(/const wall = capture \? null : createLiveClock\(\);/);
    expect(main?.text).toMatch(/pictureClock = wall === null \? null : createHeldClock\(wall, /);
    expect(main?.text).toMatch(/\bclock: wall,/);
    expect(main?.text).toMatch(/\bmotionClock: pictureClock,/);
  });
});
