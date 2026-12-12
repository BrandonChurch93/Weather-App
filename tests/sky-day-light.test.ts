// Fault 349 (Snow drew noon darker than its dawn): a kind whose approved picture is pale has a day. The light the
// sky gives the deck's under side (fills, air.ts: the fill from overhead, which lights the stage, the sea and the
// vapour), after the frame's exposure, with the sun 6, 15 and 30 degrees up is not below DAY_HOLDS of what it is
// with the sun on the horizon. Snow and Ice were fitted at their pictures' hour alone (ten minutes before sunrise,
// DECK_SHEET.duskByKind) and named no depth for the day: 0.12 and 0.10 of their sunrise at 6 degrees and after.
// No browser: the same calls setSky makes.
import { describe, expect, it } from 'vitest';
import { deckDusk, deckShare, deckThrough, exposureOf, farVisibilityKm, fills, ownLightOf, swallowOf } from '../src/world/sky/air';
import { DECK, NIGHT } from '../src/world/sky/constants';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

// The kinds whose approved picture is pale: the whole frame's mean of references/approved/showcases at 704 x 396 is 75
// of 255 or more (MEASURED Dec 9, 2026: Snow 76.9 the least of them, Tornado 67.8 the next under), the night's kinds
// left out (their light is not the sun's).
const PALE = ['fog', 'hot', 'cloudy', 'rain', 'cold', 'windy', 'haze', 'partly_cloudy', 'showers', 'dust', 'sunny', 'blizzard', 'hurricane', 'smoke', 'ice', 'heavy_rain', 'snow'];
// The least share of the horizon's light the day keeps: 0.45. Ice's type caps its day (the judge of the type,
// tests/standin-type.mjs, at noon on the three sizes: at a day set that kept 0.55 at 9 degrees it still counted three
// words under 3 to 1 on the low sky, at the set that keeps 0.49 none, MEASURED Dec 9, 2026). The tree's Snow and Ice kept
// 0.10 to 0.14, and every other pale kind keeps 0.675 or more.
const DAY_HOLDS = 0.45;
const luma = (v: readonly number[]) => 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!;
/** The exposed light from overhead for a kind with the sun `alt` degrees up, as setSky reckons it. */
export const dayLight = (kind: string, alt: number): number => {
  const clear = NIGHT.clearKinds.includes(kind);
  const through = clear ? 0 : deckThrough(kind, Math.sin((alt * Math.PI) / 180));
  const dusk = clear ? ([0, 0, 0] as [number, number, number]) : deckDusk(kind, alt);
  // Dust and smoke as setSky has them with the sun low (FAR_AIR.swallow): their own share of the many-times light, and what they keep of the light from above.
  const swallow = swallowOf(kind, alt);
  const fill = fills(alt, SHOWCASE_PLACE.heightM, clear ? 0 : DECK.cover * deckShare(kind), farVisibilityKm(kind, undefined), ownLightOf(kind) || swallow.own, through, dusk);
  return luma(fill.zenith.map((v, i) => v * swallow.keep[i]!)) * exposureOf(alt);
};

describe('a pale kind has a day (fault 349)', () => {
  it('names only kinds of the showcase', () => {
    for (const kind of PALE) expect(Object.keys(showcase.kinds)).toContain(kind);
  });
  for (const kind of PALE) it(`${kind}: the light from overhead by day is not under ${DAY_HOLDS} of the horizon's`, () => {
    const horizon = dayLight(kind, 0);
    expect(horizon).toBeGreaterThan(0);
    const shares = [6, 15, 30].map((alt) => dayLight(kind, alt) / horizon);
    for (const share of shares) expect(share).toBeGreaterThanOrEqual(DAY_HOLDS);
  });
  it('and no hour between is the hole: every 3 degrees from the horizon to 60', () => {
    for (const kind of PALE) { const horizon = dayLight(kind, 0); for (let alt = 3; alt <= 60; alt += 3) expect(dayLight(kind, alt) / horizon, `${kind} at ${alt} degrees`).toBeGreaterThanOrEqual(DAY_HOLDS); }
  });
});
