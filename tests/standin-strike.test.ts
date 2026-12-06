// The strike as an event on the stand-in drawer (the lead's order of Dec 5, 2026): while the frame carries `lightning.strike` the
// Storm's stand-in is lit by the event's strength times what is left of it; a waiting event and any other event light nothing.
import { describe, expect, it } from 'vitest';
import type { WorldEvent } from '../src/core/frame';
import { standInStrike } from '../src/world/standin';
import { STRIKE_EVENT, STRIKE_PARTS } from '../src/world/standin/settings';

const event = (name: string, share: number, more: Partial<WorldEvent> = {}): WorldEvent => ({ name, share, startBars: 1, strength: 1, by: 'cue', fade: false, ...more });

describe('the strike on a stand-in', () => {
  it('lights nothing with no event, another event, or a strike that waits', () => {
    expect(standInStrike({})).toBe(0);
    expect(standInStrike({ events: [] })).toBe(0);
    expect(standInStrike({ events: [event('gust', 0.2), event('lightning.glow', 0.1)] })).toBe(0);
    expect(standInStrike({ events: [event(STRIKE_EVENT, 0, { waiting: true })] })).toBe(0);
  });

  it('is whole at the strike\'s start, falls to none at its end, takes the strength, and the strongest of two', () => {
    expect(standInStrike({ events: [event(STRIKE_EVENT, 0)] })).toBe(1);
    expect(standInStrike({ events: [event(STRIKE_EVENT, 0.25)] })).toBeCloseTo(0.75, 9);
    expect(standInStrike({ events: [event(STRIKE_EVENT, 1)] })).toBe(0);
    expect(standInStrike({ events: [event(STRIKE_EVENT, 0, { strength: 0.5 })] })).toBe(0.5);
    expect(standInStrike({ events: [event(STRIKE_EVENT, 0.8), event(STRIKE_EVENT, 0.1)] })).toBeCloseTo(0.9, 9);
  });

  it('is the Storm sculpture\'s', () => {
    expect([...STRIKE_PARTS]).toEqual(['storm-sculpture']);
  });
});
