// Numbers that land late, the interface's half (src/ui/frame/late.ts; kit/PROGRESS.md O20, D222): what is read of
// the runtime's answer, the values as they stood before the state's own came, and the frame drawn from them: the
// screen without the numbers until their beat, the two pictures crossed by the share after it, whole at the end.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createStore, type StoreHost } from '../src/app/store';
import type { AppConfig } from '../src/core/config';
import { Frame } from '../src/ui/frame/Frame';
import { lateRead, lateShares, NEVER_LATE, STATE_BEFORE, valuesBefore, type LateRead } from '../src/ui/frame/late';
import type { Values } from '../src/ui/screens/contract';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const TEMP = '73°';
const values = {
  get: (name: string) => (name === 'now.temp' ? { text: TEMP, spoken: '73 degrees' } : name === 'now.condition' ? { text: 'Clear', spoken: 'Clear' } : undefined),
  count: (of: string) => (of === 'place' ? 2 : of === 'hour' ? 24 : 0),
  ids: (of: string) => (of === 'place' ? ['denver-co', 'boise-id'] : of === 'city' ? ['x'] : []),
  of: () => undefined,
  updated: () => ({ text: '6:12 PM', spoken: '6:12 PM' }),
  mode: 'showcase',
  state: null,
  instantMs: 1,
} as unknown as Values;

describe('what is read of the runtime', () => {
  it('a runtime without the call, and anything that is not its answer, is never late', () => {
    for (const answer of [undefined, null, 3, 'late', {}, { taken: 'yes' }]) expect(lateRead(answer)).toEqual(NEVER_LATE);
  });
  it('not taken: no share; taken: the share, held to 0 to 1; a share that is no number is whole', () => {
    expect(lateRead({ late: true, taken: false, takenAtBars: null, share: 0.4 })).toEqual({ taken: false, share: 0 });
    expect(lateRead({ late: true, taken: true, takenAtBars: 3, share: 0.25 })).toEqual({ taken: true, share: 0.25 });
    expect(lateRead({ taken: true, share: 1.5 }).share).toBe(1);
    expect(lateRead({ taken: true, share: -1 }).share).toBe(0);
    expect(lateRead({ taken: true }).share).toBe(1);
  });
  it('the two pictures: the one before alone, then crossed by the share, then the numbers alone', () => {
    expect(lateShares({ taken: false, share: 0 })).toEqual({ before: 1, numbers: 0 });
    expect(lateShares({ taken: true, share: 0.25 })).toEqual({ before: 0.75, numbers: 0.25 });
    expect(lateShares(NEVER_LATE)).toEqual({ before: 0, numbers: 1 });
  });
  it('row 573: with the values that stood before in hand both pictures stand whole while they cross, then the numbers alone', () => {
    expect(lateShares({ taken: true, share: 0.25, before: values })).toEqual({ before: 1, numbers: 1 });
    expect(lateShares({ taken: true, share: 1, before: values })).toEqual({ before: 0, numbers: 1 });
    expect(lateShares({ taken: false, share: 0, before: values })).toEqual({ before: 1, numbers: 0 });
  });
});

describe('the values as they stood before the state\'s own came', () => {
  const before = valuesBefore(values);
  it('no value by name, no hour or city, no stamp, no instant; the saved places stay', () => {
    expect(before.get('now.temp')).toBeUndefined();
    expect(before.count('hour')).toBe(0);
    expect(before.ids('city')).toEqual([]);
    expect(before.updated?.('reading')).toBeUndefined();
    expect(before.instantMs).toBeNull();
    expect(before.count('place')).toBe(2);
    expect(before.ids('place')).toEqual(['denver-co', 'boise-id']);
    expect(before.mode).toBe('showcase');
  });
  it('the state is the one the values name, else loading', () => {
    expect(before.state).toBe(STATE_BEFORE);
    expect(valuesBefore({ ...values, state: 'offline' }).state).toBe('offline');
  });
});

describe('the frame drawn', () => {
  const host: StoreHost = { href: () => 'http://host.test/#/', push: () => undefined, replace: () => undefined, listen: () => () => undefined };
  const drawn = (late: LateRead | null | undefined): string =>
    renderToStaticMarkup(createElement(Frame, { W: 1408, H: 792, insets: { top: 0, right: 0, bottom: 0, left: 0 }, store: createStore(config, host, 'hash', '/'), values, worldMinutes: 600, motionBars: 0, reducedMotion: false, ...(late === undefined ? {} : { late }) }));
  const whole = drawn(undefined);

  it('never late: the frame as it is with no word of it, the number in it', () => {
    expect(whole).toContain(TEMP);
    expect(drawn(null)).toBe(whole);
    expect(drawn(NEVER_LATE)).toBe(whole);
    expect(whole).not.toContain('data-late-before');
  });
  it('not taken: the screen without the number, one picture', () => {
    const before = drawn({ taken: false, share: 0 });
    expect(before).not.toContain(TEMP);
    expect(before).not.toContain('data-late-before');
    expect(before).toContain('data-part="tab-pill"');
  });
  it('from the beat: the picture before lies under at what is left of the share, out of reach, and the number comes over it by the share', () => {
    const crossing = drawn({ taken: true, share: 0.25 });
    expect(crossing).toMatch(/opacity:0\.75[^>]*data-late-before=""[^>]*aria-hidden="true"/);
    expect(crossing).toContain(TEMP);
    // The number stands once, after the picture before, in a part at the share.
    const under = crossing.indexOf('data-late-before');
    expect(crossing.indexOf(TEMP)).toBeGreaterThan(under);
    expect(crossing.split(TEMP).length - 1).toBe(whole.split(TEMP).length - 1);
    expect(crossing).toContain('opacity:0.25');
    expect(whole).not.toContain('opacity:0.25');
  });
});
