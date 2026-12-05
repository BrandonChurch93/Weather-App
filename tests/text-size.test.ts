// R44: f = the device's base text size divided by 16 px, held between 1.0 and 1.3, written on the root as `--f`.
import { describe, expect, it } from 'vitest';
import { BASE_TEXT_PX, textSizeFactor } from '../src/app/textSize';
import { TEXT_SIZE_FACTOR, TEXT_SIZE_VARIABLE } from '../src/ui/type';

describe('R44, the device\'s text size', () => {
  it('is the base text size over 16 px', () => {
    expect(BASE_TEXT_PX).toBe(16);
    expect(textSizeFactor(16)).toBe(1);
    expect(textSizeFactor(18)).toBe(1.125);
    expect(textSizeFactor(20)).toBe(1.25);
  });
  it('is held between 1.0 and 1.3', () => {
    expect(TEXT_SIZE_FACTOR).toEqual({ min: 1, max: 1.3 });
    expect(textSizeFactor(12)).toBe(1);
    expect(textSizeFactor(20.8)).toBe(1.3);
    expect(textSizeFactor(32)).toBe(1.3);
  });
  it('reads as 1 when there is no size to read', () => {
    for (const none of [Number.NaN, 0, -4, Number.POSITIVE_INFINITY]) expect(textSizeFactor(none)).toBe(1);
  });
  it('is written under the type\'s own name', () => {
    expect(TEXT_SIZE_VARIABLE).toBe('--f');
  });
});
