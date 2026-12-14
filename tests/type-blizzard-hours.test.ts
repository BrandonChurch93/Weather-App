// Row 499: the hours on Now under a blizzard stand on the patch behind a word (settings.ts, NEAR_PATCH_HOUR_KINDS).
// MEASURED on iPad Now (1194 x 834) on the build before it: 6 words under 4.5 to 1, the worst "100%" at 3.33.
import { describe, expect, it } from 'vitest';
import { nearClass } from '../src/ui/type';
import { NEAR_PATCH, NEAR_PATCH_HOUR_KINDS, NEAR_PATCH_KINDS, NEAR_PATCH_LIGHT_KINDS } from '../src/ui/type/settings';

describe('the hours under a blizzard', () => {
  const patch = nearClass('now', 'northern_lights', 'hour:0');
  it('the kind is named once, and in no other list of patches', () => {
    expect(NEAR_PATCH_HOUR_KINDS).toEqual(['blizzard']);
    expect(NEAR_PATCH.share).toBe(0.2);
    for (const kind of NEAR_PATCH_HOUR_KINDS) expect([...NEAR_PATCH_KINDS, ...NEAR_PATCH_LIGHT_KINDS], kind).not.toContain(kind);
  });
  // Restated Dec 13, 2026: "on every layout" became every layout but Desktop. Its hours are a list on glass, every word
  // over 4.5 to 1 without the patch, and the judge's still showed the patch there as a darker ground for no gain.
  it('every hour wears the patch, on every layout but Desktop', () => {
    expect(patch).toBeDefined();
    for (const layout of [undefined, 'ipad', 'iphone', 'short', 'glance']) for (let hour = 0; hour < 12; hour += 1) expect(nearClass('now', 'blizzard', `hour:${hour}`, layout), `${layout} ${hour}`).toBe(patch);
  });
  it('Desktop\'s hours wear none, as on main', () => {
    for (let hour = 0; hour < 12; hour += 1) expect(nearClass('now', 'blizzard', `hour:${hour}`, 'desktop'), `${hour}`).toBeUndefined();
  });
  it('the readings, NOW, the hero and the place do not; a day keeps the week row\'s ground', () => {
    for (const part of ['reading:wind', 'reading:sun', 'own:now-mark', 'hero', 'place', 'own:ring']) expect(nearClass('now', 'blizzard', part, 'ipad'), part).not.toBe(patch);
    expect(nearClass('now', 'blizzard', 'day:2', 'ipad')).toBe(nearClass('now', 'hurricane', 'day:2', 'ipad'));
    expect(nearClass('now', 'blizzard', 'day:2', 'ipad')).not.toBe(patch);
  });
  it('no other kind\'s hours change: snow and sunny wear none, cloudy the light patch', () => {
    // Restated Dec 13, 2026: Windy stood in this list with no class; its hours now wear the ring's shadow with one close layer (settings.ts, NEAR_RING_KINDS; tests/type-windy-hours-now.test.ts), and never the patch.
    for (const kind of ['snow', 'sunny', 'tornado', 'hurricane']) expect(nearClass('now', kind, 'hour:3', 'ipad'), kind).toBeUndefined();
    expect(nearClass('now', 'windy', 'hour:3', 'ipad')).toBeDefined();
    expect(nearClass('now', 'windy', 'hour:3', 'ipad')).not.toBe(patch);
    expect(nearClass('now', 'cloudy', 'hour:3', 'ipad')).not.toBe(patch);
    expect(nearClass('now', 'cloudy', 'hour:3', 'ipad')).toBeDefined();
  });
});
