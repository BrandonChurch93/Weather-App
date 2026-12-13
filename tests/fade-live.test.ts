// A changed answer on a Live page, the words (src/data/fadeLive.ts; kit/spec/SCREENS.md 5, `loading`: "the old values
// stay until the new ones arrive, then change by a fade"; kit/FAULTS.md row 573, Pressure's 30.10 cut to 30.03). Held
// here: a changed answer of a view in view is kept for the length and crosses; a first arrival, the same words, a view
// met again and a made page cross nothing; in the frame the old screen lies under the new one, and a word both hold
// never dips.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { createStore, type StoreHost } from '../src/app/store';
import { loadConfig } from '../src/core/config';
import { FADED, OUT_OF_VIEW_MS, VIEWS_KEPT, createFader, wordsOf } from '../src/data/fadeLive';
import { createSource } from '../src/data/source';
import { Frame } from '../src/ui/frame/Frame';
import { lateShares, valuesStood, type LateRead } from '../src/ui/frame/late';
import type { Values } from '../src/ui/screens/contract';

type Got = { text: string };
const slot = (texts: Record<string, string>) => Object.freeze({ get: (name: string): Got | undefined => (name in texts ? { text: texts[name]! } : undefined) });
const LENGTH = 1000;

describe('a changed answer on a Live page, the words', () => {
  it('Pressure 30.10 to 30.03: the answer that stood is kept for the length, and the share runs 0 to 1', () => {
    const fader = createFader<ReturnType<typeof slot>>(LENGTH);
    const old = slot({ 'pres.value': '30.10 inHg', 'now.temp': '77°' });
    const next = slot({ 'pres.value': '30.03 inHg', 'now.temp': '77°' });
    fader.note('pressure|honolulu-hi|', old, 2170);
    expect(fader.fading('pressure|honolulu-hi|', 2170)).toBeNull();
    fader.note('pressure|honolulu-hi|', old, 3000);
    fader.note('pressure|honolulu-hi|', next, 3100);
    const shares: number[] = [];
    for (let ms = 3100; ms < 3100 + LENGTH; ms += 100) {
      fader.note('pressure|honolulu-hi|', next, ms);
      const fade = fader.fading('pressure|honolulu-hi|', ms)!;
      expect(fade.before).toBe(old);
      shares.push(fade.share);
    }
    expect(shares[0]).toBe(0);
    for (let i = 1; i < shares.length; i += 1) expect(shares[i]! - shares[i - 1]!).toBeCloseTo(0.1, 6);
    expect(fader.fading('pressure|honolulu-hi|', 3100 + LENGTH)).toBeNull();
    expect(fader.fading('pressure|honolulu-hi|', 3100 + LENGTH + 500)).toBeNull();
  });

  it('a first arrival, the same slot, and the same words in a new slot cross nothing', () => {
    const fader = createFader<ReturnType<typeof slot>>(LENGTH);
    const none = slot({});
    const first = slot({ 'now.temp': '64°' });
    fader.note('now|denver-co|', none, 0);
    fader.note('now|denver-co|', first, 100);
    expect(fader.fading('now|denver-co|', 100)).toBeNull();
    fader.note('now|denver-co|', first, 200);
    fader.note('now|denver-co|', slot({ 'now.temp': '64°' }), 300);
    expect(fader.fading('now|denver-co|', 300)).toBeNull();
    // A word off the list (the clock of the place) does not start a cross of its own.
    fader.note('now|denver-co|', slot({ 'now.temp': '64°', 'place.time': '7:43 PM' }), 400);
    expect(fader.fading('now|denver-co|', 400)).toBeNull();
    expect(wordsOf(none)).toBe('');
    expect(FADED).toContain('pres.value');
  });

  it('a view met again after it was out of view, and another view, cross nothing; a view in view does', () => {
    const fader = createFader<ReturnType<typeof slot>>(LENGTH);
    fader.note('now|denver-co|', slot({ 'now.temp': '64°' }), 0);
    fader.note('now|miami-fl|', slot({ 'now.temp': '82°' }), 16);
    expect(fader.fading('now|miami-fl|', 16)).toBeNull();
    fader.note('now|denver-co|', slot({ 'now.temp': '61°' }), OUT_OF_VIEW_MS + 1);
    expect(fader.fading('now|denver-co|', OUT_OF_VIEW_MS + 1)).toBeNull();
    fader.note('now|denver-co|', slot({ 'now.temp': '60°' }), OUT_OF_VIEW_MS + 100);
    expect(fader.fading('now|denver-co|', OUT_OF_VIEW_MS + 100)?.before.get('now.temp')?.text).toBe('61°');
  });

  it('a second change: in the first half the old answer stays underneath; in the second the cross begins again from the answer that stood last; the views kept have an end', () => {
    const fader = createFader<ReturnType<typeof slot>>(LENGTH);
    fader.note('now|denver-co|', slot({ 'now.temp': '64°' }), 0);
    fader.note('now|denver-co|', slot({ 'now.temp': '63°' }), 100);
    // Two replies of one round, a moment apart: one cross, from what the visitor read.
    fader.note('now|denver-co|', slot({ 'now.temp': '62°' }), 100);
    fader.note('now|denver-co|', slot({ 'now.temp': '61°' }), 400);
    const early = fader.fading('now|denver-co|', 400)!;
    expect(early.before.get('now.temp')?.text).toBe('64°');
    expect(early.share).toBeCloseTo(0.3, 6);
    fader.note('now|denver-co|', slot({ 'now.temp': '60°' }), 700);
    const fade = fader.fading('now|denver-co|', 700)!;
    expect(fade.before.get('now.temp')?.text).toBe('61°');
    expect(fade.share).toBe(0);
    for (let i = 0; i < VIEWS_KEPT; i += 1) fader.note(`now|place-${i}|`, slot({ 'now.temp': `${i}°` }), 700);
    expect(fader.fading('now|denver-co|', 700)).toBeNull();
  });

  it('a made page, the Map and Search cross nothing', () => {
    const config = loadConfig();
    const made = parseAddress('/?mode=capture', config);
    const source = createSource(config, made, { shipped: async () => null, shippedBytes: async () => null });
    source.values(made, 1000);
    expect(source.fading(made, 1016)).toBeNull();
    const live = parseAddress('/?mode=live', config);
    expect(source.fading({ ...live, route: 'map' as const }, 1016)).toBeNull();
    expect(source.fading({ ...live, route: 'search' as const }, 1016)).toBeNull();
  });
});

describe('the two screens of a changed answer', () => {
  const old = { get: () => undefined } as unknown as Values;
  it('the new comes whole over the old, then the old goes under it: a word both hold never dips', () => {
    expect(lateShares({ taken: true, share: 0, before: old })).toEqual({ before: 1, numbers: 0 });
    expect(lateShares({ taken: true, share: 0.25, before: old })).toEqual({ before: 1, numbers: 0.5 });
    expect(lateShares({ taken: true, share: 0.5, before: old })).toEqual({ before: 1, numbers: 1 });
    expect(lateShares({ taken: true, share: 0.75, before: old })).toEqual({ before: 0.5, numbers: 1 });
    expect(lateShares({ taken: true, share: 1, before: old })).toEqual({ before: 0, numbers: 1 });
    for (let share = 0; share <= 1; share += 0.05) {
      const { before, numbers } = lateShares({ taken: true, share, before: old });
      // What is seen of a word drawn in both screens, one over the other.
      expect(1 - (1 - before) * (1 - numbers)).toBeCloseTo(1, 9);
    }
    // The cross of late values is as it was.
    expect(lateShares({ taken: true, share: 0.25 })).toEqual({ before: 0.75, numbers: 0.25 });
  });
  it('the screen before is the answer that stood, else the state without its values', () => {
    const now = { get: (name: string) => (name === 'now.temp' ? { text: '73°', spoken: '73 degrees' } : undefined), count: () => 0, ids: () => [], mode: 'live', state: null, instantMs: 1 } as unknown as Values;
    expect(valuesStood({ taken: true, share: 0.3, before: old }, now)).toBe(old);
    expect(valuesStood({ taken: true, share: 0.3 }, now).get('now.temp')).toBeUndefined();
    expect(valuesStood(null, now).get('now.temp')).toBeUndefined();
  });
});

describe('the frame drawn while a changed answer crosses', () => {
  const config = loadConfig();
  const OLD = '71°';
  const NEW = '73°';
  const made = (temp: string) => ({
    get: (name: string) => (name === 'now.temp' ? { text: temp, spoken: temp } : name === 'now.condition' ? { text: 'Clear', spoken: 'Clear' } : undefined),
    count: (of: string) => (of === 'place' ? 2 : of === 'hour' ? 24 : 0),
    ids: (of: string) => (of === 'place' ? ['denver-co', 'boise-id'] : of === 'city' ? ['x'] : []),
    of: () => undefined,
    updated: () => undefined,
    mode: 'live',
    state: null,
    instantMs: 1,
  }) as unknown as Values;
  const host: StoreHost = { href: () => 'http://host.test/#/', push: () => undefined, replace: () => undefined, listen: () => () => undefined };
  const drawn = (late: LateRead | null): string =>
    renderToStaticMarkup(createElement(Frame, { W: 1408, H: 792, insets: { top: 0, right: 0, bottom: 0, left: 0 }, store: createStore(config, host, 'hash', '/'), values: made(NEW), worldMinutes: 600, motionBars: 0, reducedMotion: false, late }));
  const whole = drawn(null);
  const count = (text: string, of: string) => text.split(of).length - 1;

  it('at its first frame the screen is the one that stood, alone', () => {
    const first = drawn({ taken: true, share: 0, before: made(OLD) });
    expect(first).toContain(OLD);
    expect(first).not.toContain(NEW);
    expect(first).not.toContain('data-late-before');
  });
  it('on the way the old number lies under, whole and out of reach, and the new one comes over it', () => {
    const quarter = drawn({ taken: true, share: 0.25, before: made(OLD) });
    expect(quarter).toMatch(/opacity:1[^>]*data-late-before=""[^>]*aria-hidden="true"/);
    const under = quarter.indexOf('data-late-before');
    expect(quarter.indexOf(OLD)).toBeGreaterThan(under);
    expect(quarter.indexOf(NEW)).toBeGreaterThan(quarter.indexOf(OLD));
    expect(count(quarter, NEW)).toBe(count(whole, NEW));
    expect(count(quarter, OLD)).toBe(count(whole, NEW));
    expect(quarter).toContain('opacity:0.5');
    const late = drawn({ taken: true, share: 0.75, before: made(OLD) });
    expect(late).toMatch(/opacity:0\.5[^>]*data-late-before=""/);
    expect(late).toContain(NEW);
  });
  it('at its end the frame is the new answer\'s, as with no word of a cross', () => {
    expect(drawn({ taken: true, share: 1, before: made(OLD) })).toBe(whole);
    expect(whole).toContain(NEW);
    expect(whole).not.toContain(OLD);
  });
});
