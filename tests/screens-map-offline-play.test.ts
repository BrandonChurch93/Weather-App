// With no connection the Map does not play (kit/spec/SCREENS.md, section 5, row `offline`, What still moves:
// "everything; the map does not play"). Until Dec 12, 2026 the play control stood under "No connection" as it
// stands with a connection, and a press of it played (FRAME's find, 11:52 AM MT that day). Now a play in hand
// ends, the control is off and dim and read aloud as unavailable, and the knob still goes to any step.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues } from '../src/data/load';
import { copy } from '../src/ui/copy';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { playToggled, stepForKey } from '../src/ui/screens/group3/map';
import { PLAY_HELD_SHARE, TICK, TICK_DIM } from '../src/ui/screens/group3/mapPlaces';
import map from '../src/ui/screens/map';
import { diskSet, SHOWCASE } from './dataSet';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852], short: [852, 393] } as const;

let day: Values;
beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co');
});

function props(size: readonly [number, number], state: Partial<ScreenProps['state']> = {}, set: unknown[] = []): ScreenProps {
  const never = () => undefined;
  return {
    frame: frameLayout(size[0], size[1]),
    address: { route: 'map', place: 'denver-co', layer: 'rain', view: null, step: 0 },
    nav: { go: never, set: (change: unknown) => set.push(change), back: never, openSearch: never, closeSearch: never, href: () => '' },
    values: day,
    state: { name: null, words: [], slot: null, note: null, bare: false, ...state },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const html = (part: ScreenPart | undefined): string => (part === undefined ? '' : renderToStaticMarkup(part.content as ReactElement));
const bar = (size: readonly [number, number], state: Partial<ScreenProps['state']> = {}): string => html(map.parts(props(size, state)).find((part) => part.name === 'time-bar'));
/** The play control's own tag in the bar's markup. */
const play = (markup: string): string => /<button[^>]*data-control="play"[^>]*>/.exec(markup)?.[0] ?? '';
/** The round face inside it. */
const face = (markup: string): string => /<span[^>]*data-held=""[^>]*>/.exec(markup)?.[0] ?? '';

const STORED = { name: 'offline', note: 'No connection' } as const;
const NOTHING = { name: 'offline', words: ['No connection.', 'The weather returns when you are back online.'], slot: 'headline', bare: true } as const;

describe('the Map with no connection does not play (SCREENS.md 5, row `offline`)', () => {
  it('a press of the play control, or Space on the bar, begins no play; with a connection it plays and pauses as before', () => {
    // Held: nothing, from rest and from a play in hand.
    expect(playToggled(null, 12, 0, true)).toBeNull();
    expect(playToggled(3, 12, 5, true)).toBeNull();
    // Not held: a play from the step in view (one hour step per beat, 4 beats to a bar: R27), then a pause.
    expect(playToggled(null, 12, 0, false)).toBe(12);
    expect(playToggled(null, 12, 8, false)).toBe(10);
    expect(playToggled(10, 13, 8, false)).toBeNull();
  });

  for (const [name, size] of Object.entries(FRAMES)) {
    it(`${name}: with stored weather the control stands off and dim, and is read aloud as unavailable`, () => {
      const held = bar(size, STORED);
      expect(play(held)).toContain('aria-disabled="true"');
      // Its name is still the kit's (SCREENS.md 9: "Play the next 24 hours"): it never plays, so it never says "Pause".
      expect(play(held)).toContain(`aria-label="${copy.readAloud.play}"`);
      expect(face(held)).toContain(`opacity:${PLAY_HELD_SHARE}`);
      expect(held).not.toContain('data-playing');
      // It keeps its place and its Tab stop: nothing on the bar moves when the connection goes.
      expect(play(held)).toContain('tabindex="0"');
      const live = bar(size);
      expect(play(live)).not.toBe('');
      expect(play(live)).not.toContain('aria-disabled');
      expect(live).not.toContain('data-held');
      expect(live).not.toContain('opacity');
      const place = (markup: string): string => /left:[^;"]*;top:[^;"]*;width:[^;"]*;height:[^;"]*/.exec(play(markup))?.[0] ?? '';
      expect(place(held)).not.toBe('');
      expect(place(held)).toBe(place(live));
    });
  }

  it('with nothing stored the control is off as well', () => {
    for (const size of Object.values(FRAMES)) {
      const held = bar(size, NOTHING);
      expect(play(held)).toContain('aria-disabled="true"');
      expect(face(held)).toContain(`opacity:${PLAY_HELD_SHARE}`);
    }
  });

  it('no other state takes the play control away', () => {
    for (const name of ['loading', 'stale', 'source-down', 'location-off', 'outside-us', 'no-storm'] as const) {
      expect(play(bar(FRAMES.desktop, { name }))).not.toContain('aria-disabled');
    }
  });

  it('the knob still goes to a step: the slider keeps its reach, its Tab stop and its name', () => {
    const slider = (markup: string): string => /<span[^>]*role="slider"[^>]*>/.exec(markup)?.[0] ?? '';
    for (const size of Object.values(FRAMES)) {
      const held = slider(bar(size, STORED));
      expect(held).not.toBe('');
      expect(held).not.toContain('aria-disabled');
      // Nothing of the slider differs from the one a connection gives: the same reach, the same step, the same words.
      expect(held).toBe(slider(bar(size)));
      expect(held).toMatch(/aria-valuemax="24"/);
    }
  });

  it('two quick keys move two hours: a key steps from the step last asked, not the step last drawn', () => {
    // The page had drawn step 3 when both keys came (MEASURED live, Dec 12, 2026: the second 22 ms after the first).
    const first = stepForKey('ArrowRight', 3, 24);
    expect(first).toBe(4);
    expect(stepForKey('ArrowRight', first ?? 3, 24)).toBe(5);
    expect(stepForKey('ArrowLeft', first ?? 3, 24)).toBe(3);
    // The ends hold, Home goes to now, and a key that is no step's asks none.
    expect(stepForKey('ArrowRight', 24, 24)).toBe(24);
    expect(stepForKey('ArrowLeft', 0, 24)).toBe(0);
    expect(stepForKey('Home', 17, 24)).toBe(0);
    expect(stepForKey(' ', 3, 24)).toBeNull();
    expect(stepForKey('Enter', 3, 24)).toBeNull();
  });

  it('the dim is the ruled one (D673): 0.55, above the bar\'s own tick that cannot be reached over a tick', () => {
    const share = (paint: string): number => Number(/\/ ([0-9.]+)\)/.exec(paint)?.[1]);
    expect(PLAY_HELD_SHARE).toBe(0.55);
    expect(PLAY_HELD_SHARE).toBeGreaterThan(share(TICK_DIM) / share(TICK));
  });
});
