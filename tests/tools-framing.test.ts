// The measuring tool's list of screens (tools/lib/framing-screens.mjs, read by tools/framing.mjs): on each of the 16 screens and
// each of the three layouts, the tool's `hero` pattern matches at least one staged object. A pattern that matches none leaves the
// tool with no stand-in box to measure: it printed "stand-in none" and went on (the lead's finding of Dec 8, 2026, 2:54 AM MT, by
// the stage: Storm and Warning, whose ids are `storm.sculpture.<part>`).
// The staging is the camera tests' own (tests/camera-shared.ts `staged`), the same call the tool makes.
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain Node module of the helper commands
import { NO_HERO, SCREENS as TOOL_SCREENS } from '../tools/lib/framing-screens.mjs';
import { LAYOUTS, SCREENS as CAMERA_SCREENS, staged } from './camera-shared';

interface ToolScreen { n: number; label: string; route: string; key: string; hero: RegExp }
const screens = TOOL_SCREENS as ToolScreen[];
/** Where no hero is staged by rule, with the reason (`<screen number> <layout>`); there the pattern must match nothing, so the line dies with the rule. */
const noHero = NO_HERO as Record<string, string>;

describe("the framing tool's screens", () => {
  it('are the 16 of the camera tests, by number, label, route and key', () => {
    const plain = (list: { n: number; label: string; route: string; key: string }[]) => list.map(({ n, label, route, key }) => ({ n, label, route, key }));
    expect(plain(screens)).toEqual(plain(CAMERA_SCREENS));
  });

  for (const screen of screens) for (const layout of LAYOUTS) {
    const ruledOut = noHero[`${screen.n} ${layout}`];
    it(`${String(screen.n).padStart(2, '0')} ${screen.label} on ${layout}: the hero's pattern ${String(screen.hero)} matches ${ruledOut ? 'nothing, by rule' : 'a staged object'}`, () => {
      const ids = staged(screen.route, layout).objects.map((object) => object.id);
      const heroes = ids.filter((id) => screen.hero.test(id));
      if (ruledOut) expect(heroes, ruledOut).toEqual([]);
      else expect(heroes.length, `no id of the ${ids.length} staged matches: ${ids.join(', ')}`).toBeGreaterThan(0);
    });
  }

  it('holds no exception for a screen or a layout that is not in the list', () => {
    const pairs = screens.flatMap((screen) => LAYOUTS.map((layout) => `${screen.n} ${layout}`));
    expect(Object.keys(noHero).filter((pair) => !pairs.includes(pair))).toEqual([]);
  });
});
