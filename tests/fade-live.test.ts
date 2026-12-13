// A changed answer on a Live page, the words (src/data/fadeLive.ts; kit/spec/SCREENS.md 5, `loading`: "the old values
// stay until the new ones arrive, then change by a fade"; kit/FAULTS.md row 573, Pressure's 30.10 cut to 30.03). Held
// here: a changed answer of a view in view is kept for the length and crosses; a first arrival, the same words, a view
// met again and a made page cross nothing; in the frame the part that changed goes out whole before the new one comes
// in (the lead's D1157: never two readable values at once), and a word both hold never dips.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { parseAddress } from '../src/app/address';
import { createStore, type StoreHost } from '../src/app/store';
import { loadConfig } from '../src/core/config';
import { FADED, OUT_OF_VIEW_MS, VIEWS_KEPT, createFader, wordsOf } from '../src/data/fadeLive';
import { createSource } from '../src/data/source';
import { Frame } from '../src/ui/frame/Frame';
import { lateShares, partCross, partsChanged, valuesStood, type LateRead } from '../src/ui/frame/late';
import type { Values } from '../src/ui/screens/contract';
import { unseenInOpening } from '../src/ui/frame/opening';

// The frame's own compare of the two screens' parts is counted here, so a line can hold that it runs only in a cross.
const told = vi.hoisted(() => ({ compared: 0 }));
vi.mock('../src/ui/frame/late', async (original) => {
  const real = await original<typeof import('../src/ui/frame/late')>();
  return { ...real, partsChanged: (...given: Parameters<typeof real.partsChanged>) => { told.compared += 1; return real.partsChanged(...given); } };
});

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
  it('both screens stand whole: the parts that changed carry the cross', () => {
    for (const share of [0, 0.25, 0.5, 0.75, 0.999]) expect(lateShares({ taken: true, share, before: old })).toEqual({ before: 1, numbers: 1 });
    expect(lateShares({ taken: true, share: 1, before: old })).toEqual({ before: 0, numbers: 1 });
    // The cross of late values is as it was.
    expect(lateShares({ taken: true, share: 0.25 })).toEqual({ before: 0.75, numbers: 0.25 });
  });
  it('NEVER TWO READABLE VALUES AT ONCE (D1157): at every stepped frame the lesser of the two is 0.1 or less', () => {
    expect(partCross(0)).toEqual({ before: 1, numbers: 0 });
    expect(partCross(0.25)).toEqual({ before: 0.5, numbers: 0 });
    expect(partCross(0.5)).toEqual({ before: 0, numbers: 0 });
    expect(partCross(0.75)).toEqual({ before: 0, numbers: 0.5 });
    expect(partCross(1)).toEqual({ before: 0, numbers: 1 });
    // Every frame of a 60 a second page over a beat of 0.6 s, of the page proof's 125 ms steps, and a fine sweep.
    const steps = [...Array.from({ length: 37 }, (_, i) => i / 36), ...Array.from({ length: 6 }, (_, i) => (i * 125) / 600).filter((share) => share <= 1), ...Array.from({ length: 1001 }, (_, i) => i / 1000)];
    let last = -1;
    for (const share of steps.sort((x, y) => x - y)) {
      const { before, numbers } = partCross(share);
      expect(Math.min(before, numbers)).toBeLessThanOrEqual(0.1);
      expect(before).toBeGreaterThanOrEqual(0);
      expect(numbers).toBeGreaterThanOrEqual(last === -1 ? 0 : last);
      last = numbers;
    }
    expect(partCross(-1)).toEqual({ before: 1, numbers: 0 });
    expect(partCross(2)).toEqual({ before: 0, numbers: 1 });
  });
  it('a part is changed where what it is made of differs, and where one screen alone holds it', () => {
    const press = () => undefined;
    const part = (name: string, text: string, x = 10) => ({ name, at: { x, y: 4 }, press, content: createElement('span', { style: { margin: 0 }, onClick: () => undefined }, 'Pressure ', createElement('b', null, text)) });
    const stood = [part('title', 'PRESSURE'), part('own:reading', '30.10'), part('own:line', 'Rising'), part('fact:1', '+0.02'), part('own:gone', 'x')];
    const now = [part('title', 'PRESSURE'), part('own:reading', '30.03'), part('own:line', 'Rising', 12), part('fact:1', '+0.02'), part('own:new', 'y')];
    // The same words: not changed, though every handler is a new one. A new number, a new place, a part only one holds: changed.
    expect([...partsChanged(stood, now)].sort()).toEqual(['own:gone', 'own:line', 'own:new', 'own:reading']);
    expect(partsChanged(stood, stood.map((one) => ({ ...one }))).size).toBe(0);
    // A set of values handed to a part is never read through: two sets are two answers.
    const values = (text: string) => ({ get: () => ({ text }) });
    const held = () => [{ name: 'a', content: createElement('i', { values: values('1') }) }];
    expect(partsChanged(held(), held()).has('a')).toBe(true);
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

  /** Every part of a drawn frame that holds `text`: its opacity, and whether it lies in the screen that stood. */
  const partsWith = (markup: string, text: string): { opacity: number; under: boolean }[] => {
    const found: { opacity: number; under: boolean }[] = [];
    for (const one of markup.matchAll(/<div class="[^"]*" style="([^"]*)" data-part="[^"]*"[^>]*>/g)) {
      const end = markup.indexOf('data-part="', one.index! + one[0].length);
      if (!markup.slice(one.index!, end === -1 ? undefined : end).includes(text)) continue;
      const opacity = /(?:^|;)opacity:([0-9.]+)/.exec(one[1]!);
      found.push({ opacity: opacity ? Number(opacity[1]) : 1, under: isUnder(markup, one.index!) });
    }
    return found;
  };
  /** Whether the part at `index` is inside the screen that stood: that screen's own host closes before the next of the frame's own parts. */
  function isUnder(markup: string, index: number): boolean {
    const start = markup.lastIndexOf('data-late-before', index);
    if (start === -1) return false;
    let depth = 1;
    const tags = /<(\/?)div\b[^>]*>/g;
    tags.lastIndex = markup.indexOf('>', start) + 1;
    for (let tag = tags.exec(markup); tag && tag.index < index; tag = tags.exec(markup)) {
      depth += tag[1] ? -1 : 1;
      if (depth === 0) return false;
    }
    return true;
  }
  const most = (list: { opacity: number }[]): number => Math.max(0, ...list.map((one) => one.opacity));

  it('at its first frame the number that stood is whole and the new one is not drawn', () => {
    const first = drawn({ taken: true, share: 0, before: made(OLD) });
    expect(most(partsWith(first, OLD).filter((one) => one.under))).toBe(1);
    expect(most(partsWith(first, NEW))).toBe(0);
  });
  it('NEVER TWO READABLE VALUES AT ONCE (D1157): at every stepped frame the lesser of the old and the new number is 0.1 or less', () => {
    const seen: string[] = [];
    for (let i = 0; i <= 36; i += 1) {
      const share = i / 36;
      const frame = drawn({ taken: true, share, before: made(OLD) });
      const was = most(partsWith(frame, OLD));
      const now = most(partsWith(frame, NEW));
      seen.push(`${share.toFixed(3)} ${was} ${now}`);
      expect(Math.min(was, now), `share ${share}`).toBeLessThanOrEqual(0.1);
      // The old number is only ever in the screen that stood, out of reach.
      expect(partsWith(frame, OLD).every((one) => one.under)).toBe(true);
      expect(frame).toMatch(share < 1 ? /opacity:1[^>]*data-late-before=""[^>]*aria-hidden="true"/ : /^/);
      if (share === 1) expect(frame).not.toContain('data-late-before');
      // What is not seen takes no finger (the frame's term, D656): the new number's part is written under the half, and so
      // held by the frame's effect, until its own strength passes it at three quarters of the cross.
      if (share < 1) expect(partsWith(frame, NEW).every((one) => unseenInOpening(String(one.opacity), true) === share < 0.75), `share ${share}`).toBe(true);
    }
    // It did cross: whole old at the start, nothing readable of either at the half, whole new at the end.
    expect(seen[0]).toBe('0.000 1 0');
    expect(seen[18]).toBe('0.500 0 0');
    expect(seen[27]).toBe('0.750 0 0.5');
  });
  it('a word both answers hold never dips: its part is whole in the new screen and not drawn in the one that stood', () => {
    for (const share of [0, 0.25, 0.5, 0.75]) {
      const frame = drawn({ taken: true, share, before: made(OLD) });
      const word = partsWith(frame, 'Clear');
      // "Clear" stands in a part with no number that changed, or in the number's own part: where it is apart, it is whole.
      const apart = word.filter((one) => !one.under && one.opacity === 1);
      const withNumber = partsWith(frame, NEW).length > 0 && word.every((one) => one.under || one.opacity === partCross(share).numbers);
      expect(apart.length > 0 || withNumber, `share ${share}: ${JSON.stringify(word)}`).toBe(true);
    }
  });
  it('the two screens are told apart only while a changed answer crosses, never at rest (the frame\'s term)', () => {
    const compared = (late: LateRead | null): number => { told.compared = 0; drawn(late); return told.compared; };
    expect(compared(null)).toBe(0);
    expect(compared({ taken: false, share: 0 })).toBe(0);
    // A first arrival crosses whole, as before: no part is compared.
    expect(compared({ taken: true, share: 0.4 })).toBe(0);
    expect(compared({ taken: true, share: 1, before: made(OLD) })).toBe(0);
    expect(compared({ taken: true, share: 0.4, before: made(OLD) })).toBe(1);
  });
  it('at its end the frame is the new answer\'s, as with no word of a cross', () => {
    expect(drawn({ taken: true, share: 1, before: made(OLD) })).toBe(whole);
    expect(whole).toContain(NEW);
    expect(whole).not.toContain(OLD);
  });
});
