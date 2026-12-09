// Now's blocks of type inside a move between two layouts (fault 340; src/ui/screens/shared/reflow.tsx): what a block
// draws for the two numbers the frame hands it. With no move, and at the end of one, the markup is the layout's own
// at rest; at the start every piece both layouts have stands, in px of the frame, where the layout left had it.
import { readFileSync } from 'node:fs';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout, type LayoutName } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { DAY_ON_NOW, HOUR_ICON } from '../src/ui/screens/now/desktop';
import { HOUR_GAP, HOUR_ROW } from '../src/ui/screens/now/hourWords';
import { SCREENS } from '../src/ui/screens/registry';
import type { Reflow } from '../src/ui/screens/shared/reflow';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
type Layout = 'desktop' | 'ipad' | 'iphone';
/** The four steps of layout, each on the frame it flips on (src/ui/layout/layout.ts; the frame's sweep). */
const STEPS: readonly { name: string; from: Layout; to: Layout; W: number; H: number }[] = [
  { name: 'iPhone to iPad', from: 'iphone', to: 'ipad', W: 957, H: 839 },
  { name: 'iPad to Desktop', from: 'ipad', to: 'desktop', W: 1324, H: 808 },
  { name: 'Desktop to iPad', from: 'desktop', to: 'ipad', W: 1276, H: 818 },
  { name: 'iPad to iPhone', from: 'ipad', to: 'iphone', W: 907, H: 840 },
];
const never = () => undefined;

function partsOf(values: Values, W: number, H: number, layout: LayoutName, reflow?: Reflow, place = 'denver-co'): ScreenPart[] {
  const address = parseAddress('#/now', CONFIG);
  const props = {
    frame: frameLayout(W, H, undefined, null, layout),
    address: { ...address, place, mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '', savePlace: never },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    reflow,
  } as unknown as ScreenProps;
  return (SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts(props);
}
const html = (part: ScreenPart): string => renderToStaticMarkup(createElement(Fragment, null, part.content));
const named = (parts: ScreenPart[], name: string): ScreenPart => parts.find((part) => part.name === name)!;
const at = (arrange: number, size = arrange): ((from: Layout) => Reflow) => (from) => ({ from, size, arrange: () => arrange });

/** The pieces put in a part, in order: left and top in px, the share of its width it hangs by, and how much of it is seen. */
function pieces(markup: string): { left: number; top: number; hung: number; shown: number; text: string }[] {
  const out: { left: number; top: number; hung: number; shown: number; text: string }[] = [];
  const tag = /<span (?:data-(?:comes|goes)="" )?style="position:absolute;left:(-?[\d.e-]+)(?:px)?;top:(-?[\d.e-]+)(?:px)?(?:;transform:translateX\((-?[\d.e-]+)%\))?(?:;opacity:([\d.e-]+))?">/g;
  for (let found = tag.exec(markup); found; found = tag.exec(markup)) {
    const rest = markup.slice(found.index + found[0].length);
    out.push({ left: Number(found[1]), top: Number(found[2]), hung: found[3] ? -Number(found[3]) / 100 : 0, shown: found[4] ? Number(found[4]) : 1, text: rest.slice(0, rest.indexOf('</span></span>') + 1).replace(/<[^>]*>/g, '') });
  }
  return out;
}

/** A piece that is words, not a dot or a bar. */
const worded = (piece: { text: string }): boolean => /[A-Za-z0-9]/.test(piece.text);

describe('Now inside a move between two layouts', () => {
  let day: Values;
  let warned: Values;
  beforeAll(async () => {
    const set = setValues(await diskSet(SHOWCASE), 'showcase');
    day = screenValues(set, 'denver-co') as unknown as Values;
    warned = screenValues(set, 'atlanta-ga') as unknown as Values;
  });

  for (const step of STEPS) {
    it(`${step.name}: at the end of the move every part is the layout at rest, to the byte`, () => {
      const rest = partsOf(day, step.W, step.H, step.to);
      const ended = partsOf(day, step.W, step.H, step.to, at(1)(step.from));
      expect(ended.map((part) => part.name)).toEqual(rest.map((part) => part.name));
      for (const part of rest) expect(html(named(ended, part.name)), part.name).toBe(html(part));
    });

    it(`${step.name}: a reading's label and value begin where the layout left had them and end where this one has them`, () => {
      const old = partsOf(day, step.W, step.H, step.from);
      const rest = partsOf(day, step.W, step.H, step.to);
      const begun = partsOf(day, step.W, step.H, step.to, at(0)(step.from));
      const nearly = partsOf(day, step.W, step.H, step.to, at(0.999)(step.from));
      for (const name of ['reading:wind', 'reading:humidity', 'reading:pressure', 'reading:sun']) {
        const was = pieces(html(named(old, name)));
        const now = pieces(html(named(begun, name)));
        const last = pieces(html(named(nearly, name)));
        const here = pieces(html(named(rest, name)));
        expect(was.length, name).toBeGreaterThanOrEqual(2);
        for (const i of [0, 1]) {
          expect(now[i]!.text).toBe(was[i]!.text);
          expect(now[i]!.left, `${name} piece ${i} left`).toBeCloseTo(was[i]!.left, 6);
          expect(now[i]!.top, `${name} piece ${i} top`).toBeCloseTo(was[i]!.top, 6);
          expect(now[i]!.hung).toBeCloseTo(was[i]!.hung, 6);
          expect(Math.abs(last[i]!.left - here[i]!.left)).toBeLessThan(0.2);
          expect(Math.abs(last[i]!.top - here[i]!.top)).toBeLessThan(0.2);
          expect(now[i]!.shown).toBe(1);
        }
      }
    });

    it(`${step.name}: a day's name, high and low are never drawn twice and end at rest`, () => {
      const rest = partsOf(day, step.W, step.H, step.to);
      for (const share of [0, 0.25, 0.5, 0.75, 0.999]) {
        const moved = partsOf(day, step.W, step.H, step.to, at(share)(step.from));
        for (const name of ['day:0', 'day:3', 'day:6']) {
          const text = html(named(moved, name)).replace(/<[^>]*>/g, '|').split('|').filter(Boolean);
          expect(text, `${name} at ${share}`).toEqual(html(named(rest, name)).replace(/<[^>]*>/g, '|').split('|').filter(Boolean));
        }
      }
      // At the very end the shifts of the pair are nothing and the seats are the rest's.
      const nearly = html(named(partsOf(day, step.W, step.H, step.to, at(0.9999)(step.from)), 'day:3'));
      for (const shift of nearly.matchAll(/translate\((-?[\d.e-]+)px, (-?[\d.e-]+)px\)/g)) {
        expect(Math.abs(Number(shift[1]))).toBeLessThan(0.05);
        expect(Math.abs(Number(shift[2]))).toBeLessThan(0.05);
      }
    });
  }

  it('iPad to Desktop: the third line is not there in the first half and comes in over the second; back, it goes over the first half', () => {
    const [, wider, narrower] = STEPS;
    const third = (parts: ScreenPart[]) => pieces(html(named(parts, 'reading:wind')))[2];
    expect(third(partsOf(day, wider!.W, wider!.H, 'desktop'))!.text).toMatch(/^Gusts/);
    expect(third(partsOf(day, wider!.W, wider!.H, 'desktop', at(0.5)('ipad')))).toBeUndefined();
    expect(third(partsOf(day, wider!.W, wider!.H, 'desktop', at(0.75)('ipad')))!.shown).toBeCloseTo(0.5, 6);
    expect(third(partsOf(day, narrower!.W, narrower!.H, 'ipad', at(0.25)('desktop')))!.shown).toBeCloseTo(0.5, 6);
    expect(third(partsOf(day, narrower!.W, narrower!.H, 'ipad', at(0.5)('desktop')))).toBeUndefined();
  });

  it('a day of the week row: the three layouts hand weekRow the arrangement the move reads', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const [W, H] = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] }[layout];
      const markup = html(named(partsOf(day, W!, H!, layout), 'day:1'));
      expect(markup.includes('display:flex'), layout).toBe(DAY_ON_NOW[layout].form === 'line');
      expect(pieces(markup)[0]!.top / frameLayout(W!, H!).s).toBeCloseTo(DAY_ON_NOW[layout].rows[0], 6);
    }
  });

  it('the place: the name stands through the move; ", Colorado" and the clock time come over the second half and go over the first', () => {
    const [toPad, , , toPhone] = STEPS;
    const words = (markup: string): string => markup.replace(/<span data-(comes|goes)=\"\" style=\"visibility:hidden\">[^<]*<\/span>/g, '').replace(/<[^>]*>/g, '');
    const share = (markup: string, kind: 'comes' | 'goes'): number[] => [...markup.matchAll(new RegExp(`data-${kind}="" style="(?:opacity:([\\d.e-]+))?"`, 'g'))].map((found) => (found[1] ? Number(found[1]) : 1));
    const short = words(html(named(partsOf(day, toPad!.W, toPad!.H, 'iphone'), 'place')));
    const long = words(html(named(partsOf(day, toPad!.W, toPad!.H, 'ipad'), 'place')));
    expect(long.startsWith('Denver, Colorado')).toBe(true);
    expect(short.startsWith('Denver')).toBe(true);
    expect(short).not.toContain('Colorado');
    // Wider: the first half shows the short words alone, the second brings the rest in.
    for (const t of [0, 0.25, 0.5]) expect(words(html(named(partsOf(day, toPad!.W, toPad!.H, 'ipad', at(t)('iphone')), 'place'))), `at ${t}`).toBe(short);
    const coming = html(named(partsOf(day, toPad!.W, toPad!.H, 'ipad', at(0.75)('iphone')), 'place'));
    expect(words(coming)).toBe(long);
    expect(share(coming, 'comes')).toEqual([0.5, 0.5]);
    // Narrower: the rest goes over the first half and is not seen from the half on.
    const going = html(named(partsOf(day, toPhone!.W, toPhone!.H, 'iphone', at(0.25)('ipad')), 'place'));
    expect(words(going)).toBe(long);
    expect(share(going, 'goes')).toEqual([0.5, 0.5]);
    for (const t of [0.5, 0.75, 0.999]) expect(words(html(named(partsOf(day, toPhone!.W, toPhone!.H, 'iphone', at(t)('ipad')), 'place'))), `at ${t}`).toBe(short);
    // No word of the block is drawn twice at any share: the name is in the markup once.
    for (const t of [0, 0.25, 0.5, 0.75, 0.999]) {
      for (const [step, from, to] of [[toPad!, 'iphone', 'ipad'], [toPhone!, 'ipad', 'iphone']] as const) {
        expect(html(named(partsOf(day, step.W, step.H, to, at(t)(from)), 'place')).split('Denver').length - 1, `${from} to ${to} at ${t}`).toBe(1);
      }
    }
  });

  it('the place: the pill beside the name is shifted by the width of the words to come, and by nothing at the end', () => {
    const [toPad, , , toPhone] = STEPS;
    const shift = (markup: string): number => Number(/data-rides="" style="display:block(?:;transform:translateX\((-?[\d.e-]+)px\))?"/.exec(markup)?.[1] ?? 0);
    const wider = (t: number) => shift(html(named(partsOf(day, toPad!.W, toPad!.H, 'ipad', at(t)('iphone')), 'place')));
    const narrower = (t: number) => shift(html(named(partsOf(day, toPhone!.W, toPhone!.H, 'iphone', at(t)('ipad')), 'place')));
    expect(wider(0)).toBeLessThan(-40);
    expect(wider(0.25)).toBeCloseTo(wider(0) / 2, 6);
    expect(wider(0.5)).toBe(0);
    expect(wider(0.9)).toBe(0);
    expect(narrower(0)).toBe(0);
    expect(narrower(0.5)).toBe(0);
    expect(narrower(0.75)).toBeCloseTo(narrower(0.9999) / 2, 1);
    expect(narrower(0.9999)).toBeLessThan(-40);
  });

  it('the place: the date line begins on the row the layout left had it and ends on this one', () => {
    for (const step of STEPS) {
      const row = (parts: ScreenPart[]) => pieces(html(named(parts, 'place')))[1]!.top;
      const was = row(partsOf(day, step.W, step.H, step.from));
      const here = row(partsOf(day, step.W, step.H, step.to));
      expect(row(partsOf(day, step.W, step.H, step.to, at(0)(step.from))), step.name).toBeCloseTo(was, 6);
      expect(Math.abs(row(partsOf(day, step.W, step.H, step.to, at(0.9999)(step.from))) - here), step.name).toBeLessThan(0.05);
    }
  });

  it('the hero: the numeral, the condition and the feels line begin on the rows the layout left had and end on this one\'s', () => {
    for (const step of STEPS) {
      const was = pieces(html(named(partsOf(day, step.W, step.H, step.from), 'hero')));
      const here = pieces(html(named(partsOf(day, step.W, step.H, step.to), 'hero')));
      const begun = pieces(html(named(partsOf(day, step.W, step.H, step.to, at(0)(step.from)), 'hero')));
      const nearly = pieces(html(named(partsOf(day, step.W, step.H, step.to, at(0.9999)(step.from)), 'hero')));
      for (const i of [0, 1, 2]) {
        expect(begun[i]!.text, `${step.name} line ${i}`).toBe(was[i]!.text);
        expect(begun[i]!.left, `${step.name} line ${i} left`).toBeCloseTo(was[i]!.left, 6);
        expect(begun[i]!.top, `${step.name} line ${i} top`).toBeCloseTo(was[i]!.top, 6);
        expect(Math.abs(nearly[i]!.left - here[i]!.left), `${step.name} line ${i}`).toBeLessThan(0.05);
        expect(Math.abs(nearly[i]!.top - here[i]!.top), `${step.name} line ${i}`).toBeLessThan(0.05);
        expect(begun[i]!.shown).toBe(1);
      }
      // No line of the block is drawn twice at any share.
      for (const t of [0, 0.25, 0.5, 0.75, 0.9999]) {
        const texts = pieces(html(named(partsOf(day, step.W, step.H, step.to, at(t)(step.from)), 'hero'))).map((piece) => piece.text).filter(Boolean);
        expect(new Set(texts).size, `${step.name} at ${t}`).toBe(texts.length);
      }
    }
  });

  it('the hero: the note, which iPhone has no room for, comes over the second half from iPhone and goes over the first half to it', () => {
    const [toPad, , , toPhone] = STEPS;
    const count = (parts: ScreenPart[]) => pieces(html(named(parts, 'hero'))).length;
    const least = (parts: ScreenPart[]) => Math.min(...pieces(html(named(parts, 'hero'))).map((piece) => piece.shown));
    const atRest = count(partsOf(day, toPad!.W, toPad!.H, 'ipad'));
    const onPhone = count(partsOf(day, toPad!.W, toPad!.H, 'iphone'));
    expect(atRest).toBeGreaterThan(onPhone);
    expect(count(partsOf(day, toPad!.W, toPad!.H, 'ipad', at(0.5)('iphone')))).toBe(onPhone);
    expect(count(partsOf(day, toPad!.W, toPad!.H, 'ipad', at(0.75)('iphone')))).toBe(atRest);
    expect(least(partsOf(day, toPad!.W, toPad!.H, 'ipad', at(0.75)('iphone')))).toBeCloseTo(0.5, 6);
    expect(count(partsOf(day, toPhone!.W, toPhone!.H, 'iphone', at(0.25)('ipad')))).toBe(atRest);
    expect(least(partsOf(day, toPhone!.W, toPhone!.H, 'iphone', at(0.25)('ipad')))).toBeCloseTo(0.5, 6);
    expect(count(partsOf(day, toPhone!.W, toPhone!.H, 'iphone', at(0.5)('ipad')))).toBe(onPhone);
    // The numeral's fit on a phone is eased with the sizes, and is the layout's own at the end.
    const fit = (parts: ScreenPart[]) => /--hero-fit:([\d.e-]+)/.exec(html(named(parts, 'hero')))?.[1];
    const phoneFit = Number(fit(partsOf(day, toPhone!.W, toPhone!.H, 'iphone')) ?? 1);
    const half = Number(fit(partsOf(day, toPhone!.W, toPhone!.H, 'iphone', at(0.5)('ipad'))) ?? 1);
    expect(half).toBeCloseTo((1 + phoneFit) / 2, 6);
  });

  it('the warning: the bar with its two lines and iPhone\'s one label line cross in place, one form in a frame', () => {
    const [toPad, toDesktop, , toPhone] = STEPS;
    const of = (step: (typeof STEPS)[number], t: number) => html(named(partsOf(warned, step.W, step.H, step.to, at(t)(step.from), 'atlanta-ga'), 'own:warning'));
    for (const t of [0, 0.25, 0.5, 0.75, 0.9999]) {
      for (const step of [toPad!, toDesktop!, toPhone!]) expect(of(step, t).split('Severe Thunderstorm Warning').length - 1, `${step.name} at ${t}`).toBe(1);
    }
    expect(of(toPad!, 0.25)).toContain('data-dot');
    expect(of(toPad!, 0.25)).not.toContain('data-bar');
    expect(of(toPad!, 0.25)).toMatch(/data-goes="" style="display:block;opacity:0.5"/);
    expect(of(toPad!, 0.75)).toContain('data-bar');
    expect(of(toPad!, 0.75)).not.toContain('data-dot');
    expect(of(toPad!, 0.75)).toMatch(/data-comes="" style="display:block;opacity:0.5"/);
    expect(of(toPhone!, 0.25)).toContain('data-bar');
    expect(of(toPhone!, 0.75)).toContain('data-dot');
    // Between iPad and Desktop the form is one: nothing goes and nothing comes.
    expect(of(toDesktop!, 0.5)).not.toMatch(/data-(goes|comes)/);
    // The form left is drawn at its own lengths: the label's top in px of the frame is the one iPhone had.
    const was = pieces(html(named(partsOf(warned, toPad!.W, toPad!.H, 'iphone', undefined, 'atlanta-ga'), 'own:warning')));
    const begun = pieces(of(toPad!, 0));
    expect(begun.map((piece) => piece.top)).toEqual(was.map((piece) => expect.closeTo(piece.top, 6)));
    expect(begun.map((piece) => piece.left)).toEqual(was.map((piece) => expect.closeTo(piece.left, 6)));
  });

  it('an hour, ring to list: the three words begin as the stack beside the row\'s icon and end on the row\'s seats; the dot and the rule come in the second half', () => {
    const step = STEPS[1]!;
    const was = frameLayout(step.W, step.H, undefined, null, 'ipad').s;
    const s = frameLayout(step.W, step.H, undefined, null, 'desktop').s;
    const rest = partsOf(day, step.W, step.H, 'desktop');
    const hours = rest.filter((part) => part.name.startsWith('hour:')).map((part) => part.name);
    expect(hours).toHaveLength(HOUR_ROW.rows);
    // Every hour of the list is an hour of iPad's ring: the same part, in two forms.
    const onRing = partsOf(day, step.W, step.H, 'ipad').map((part) => part.name);
    for (const name of hours) expect(onRing, name).toContain(name);
    for (const name of hours) {
      const here = pieces(html(named(rest, name))).filter(worded);
      const begun = pieces(html(named(partsOf(day, step.W, step.H, 'desktop', at(0)('ipad')), name))).filter(worded);
      expect(html(named(partsOf(day, step.W, step.H, 'desktop', at(0)('ipad')), name))).not.toMatch(/data-dot|data-hairline/);
      const texts = here.map((piece) => piece.text);
      // At the start: the words alone (no dot, no rule), each hung by its middle on the hang point, the label at the top.
      expect(begun.map((piece) => piece.text).sort(), name).toEqual([...texts].sort());
      for (const piece of begun) {
        expect(piece.left, name).toBeCloseTo(HOUR_ROW.hang * s, 6);
        expect(piece.hung, name).toBeCloseTo(0.5, 6);
      }
      expect(begun[0]!.top).toBeCloseTo(0, 6);
      // The temperature stands one label and one gap of iPad's ring under the label's top.
      const value = begun[begun.length - 1]!;
      expect(value.top, name).toBeCloseTo(12 * was + HOUR_GAP.ipad * was, 6);
      for (const t of [0, 0.25, 0.5, 0.75, 0.9999]) {
        const markup = html(named(partsOf(day, step.W, step.H, 'desktop', at(t)('ipad')), name));
        const drawn = pieces(markup).filter(worded).map((piece) => piece.text);
        expect(new Set(drawn).size, `${name} at ${t}`).toBe(drawn.length);
        expect(drawn.length, `${name} at ${t}`).toBe(texts.length);
        expect(markup.includes('data-dot'), `${name} dot at ${t}`).toBe(t > 0.5);
      }
      const nearly = pieces(html(named(partsOf(day, step.W, step.H, 'desktop', at(0.9999)('ipad')), name))).filter(worded);
      const seated = here.filter(worded);
      for (const piece of seated) {
        const moved = nearly.find((other) => other.text === piece.text)!;
        expect(Math.abs(moved.left - piece.left), `${name} ${piece.text}`).toBeLessThan(0.05);
        expect(Math.abs(moved.top - piece.top), `${name} ${piece.text}`).toBeLessThan(0.05);
        expect(Math.abs(moved.hung - piece.hung), `${name} ${piece.text}`).toBeLessThan(0.001);
      }
    }
    expect(html(named(partsOf(day, step.W, step.H, 'desktop', at(0.75)('ipad')), hours[0]!))).toMatch(/data-dot="" data-comes="" style="[^"]*opacity:0\.5"/);
    // The first row's label is lit at rest: on the way its white goes from the ring's to the lit one.
    expect(html(named(partsOf(day, step.W, step.H, 'desktop', at(0.5)('ipad')), hours[0]!))).toContain('--type-white:0.925');
    expect(html(named(partsOf(day, step.W, step.H, 'desktop', at(0.5)('ipad')), hours[1]!))).not.toContain('--type-white');
  });

  it('an hour, list to ring: the stack is the stack at rest, each word shifted from where the row had it by a shift that ends at nothing', () => {
    const step = STEPS[2]!;
    const was = frameLayout(step.W, step.H, undefined, null, 'desktop').s;
    const listed = partsOf(day, step.W, step.H, 'desktop').filter((part) => part.name.startsWith('hour:')).map((part) => part.name);
    const ring = partsOf(day, step.W, step.H, 'ipad').filter((part) => part.name.startsWith('hour:')).map((part) => part.name);
    const fresh = ring.filter((name) => !listed.includes(name));
    expect(fresh.length).toBeGreaterThan(0);
    const of = (name: string, t: number) => html(named(partsOf(day, step.W, step.H, 'ipad', at(t)('desktop')), name));
    const shifts = (markup: string) => [...markup.matchAll(/transform:translate\(calc\((-?[\d.e-]+)px \+ (-?[\d.e-]+)%\), (-?[\d.e-]+)px\)/g)].map((found) => [Number(found[1]), Number(found[2]), Number(found[3])]);
    const begun = shifts(of(listed[1]!, 0));
    // The label: its left edge the hang's px of Desktop left of the hang point, 12 px down the row. The temperature: its right edge at the row's right.
    expect(begun[0]![0]).toBeCloseTo(-HOUR_ROW.hang * was, 6);
    expect(begun[0]![1]).toBe(50);
    expect(begun[0]![2]).toBeCloseTo(12 * was, 6);
    expect(begun[1]![0]).toBeCloseTo((300 - HOUR_ROW.hang) * was, 6);
    expect(begun[1]![1]).toBe(-50);
    const half = shifts(of(listed[1]!, 0.5));
    expect(half[0]![0]).toBeCloseTo(begun[0]![0]! / 2, 6);
    expect(half[0]![1]).toBe(25);
    for (const [x, own, y] of shifts(of(listed[1]!, 0.9999))) {
      expect(Math.abs(x!)).toBeLessThan(0.05);
      expect(Math.abs(own!)).toBeLessThan(0.05);
      expect(Math.abs(y!)).toBeLessThan(0.05);
    }
    // An hour the list did not have is the stack alone; the list's lit label gives its white back.
    expect(shifts(of(fresh[0]!, 0.25))).toEqual([]);
    expect(of(listed[0]!, 0.5)).toContain('--type-white:0.925');
    expect(of(listed[1]!, 0.5)).not.toContain('--type-white');
    const words = (markup: string) => markup.replace(/<[^>]*>/g, '|').split('|').filter(Boolean);
    for (const t of [0, 0.5, 0.9999]) expect(words(of(listed[2]!, t))).toEqual(words(html(named(partsOf(day, step.W, step.H, 'ipad'), listed[2]!))));
  });

  it('an hour, ring to ring: one form, and the gap between its lines goes from the old ring\'s to this one\'s', () => {
    const step = STEPS[0]!;
    const was = frameLayout(step.W, step.H, undefined, null, 'iphone').s;
    const s = frameLayout(step.W, step.H, undefined, null, 'ipad').s;
    const both = partsOf(day, step.W, step.H, 'iphone').filter((part) => part.name.startsWith('hour:')).map((part) => part.name);
    const gap = (t: number) => Number(/gap:([\d.e-]+)px/.exec(html(named(partsOf(day, step.W, step.H, 'ipad', at(t)('iphone')), both[0]!)))![1]);
    expect(gap(0)).toBeCloseTo(HOUR_GAP.iphone * was, 6);
    expect(gap(0.5)).toBeCloseTo((HOUR_GAP.iphone * was + HOUR_GAP.ipad * s) / 2, 6);
    expect(html(named(partsOf(day, step.W, step.H, 'ipad', at(0.5)('iphone')), both[0]!))).not.toContain('transform');
  });

  it('every block that draws itself by the move says so to the frame (`sized`), and says nothing at rest', () => {
    for (const step of STEPS) {
      const moved = partsOf(warned, step.W, step.H, step.to, at(0.5)(step.from), 'atlanta-ga');
      const old = new Set(partsOf(warned, step.W, step.H, step.from, undefined, 'atlanta-ga').map((part) => part.name));
      const mine = moved.filter((part) => /^(place|hero|own:warning|reading:|day:|hour:)/.test(part.name) && old.has(part.name));
      expect(mine.length, step.name).toBeGreaterThan(15);
      for (const part of mine) expect(part.sized, `${step.name} ${part.name}`).toBe(true);
      for (const part of moved.filter((part) => !/^(place|hero|own:warning|reading:|day:|hour:)/.test(part.name))) expect(part.sized, `${step.name} ${part.name}`).toBeUndefined();
      for (const part of partsOf(warned, step.W, step.H, step.to, undefined, 'atlanta-ga')) expect(part.sized, part.name).toBeUndefined();
      for (const part of partsOf(warned, step.W, step.H, step.to, at(1)(step.from), 'atlanta-ga')) expect(part.sized, part.name).toBeUndefined();
    }
  });

  it('a reading at Desktop: the words make room for the glyph over the first half and close up over the second half back; the stack of an hour clears the row\'s icon', () => {
    const [, wider, narrower] = STEPS;
    const label = (parts: ScreenPart[]) => pieces(html(named(parts, 'reading:wind')))[0]!.left;
    const s = frameLayout(wider!.W, wider!.H, undefined, null, 'desktop').s;
    // Wider: the label is at Desktop's seat (40 px in) from the half on; the glyph's 30 px are clear before the third line begins to come.
    expect(label(partsOf(day, wider!.W, wider!.H, 'desktop', at(0)('ipad')))).toBeCloseTo(0, 6);
    expect(label(partsOf(day, wider!.W, wider!.H, 'desktop', at(0.25)('ipad')))).toBeCloseTo(20 * s, 6);
    expect(label(partsOf(day, wider!.W, wider!.H, 'desktop', at(0.5)('ipad')))).toBeCloseTo(40 * s, 6);
    expect(label(partsOf(day, wider!.W, wider!.H, 'desktop', at(0.75)('ipad')))).toBeCloseTo(40 * s, 6);
    // Narrower: the label stays at Desktop's seat while the glyph and the third line go, then closes up.
    const was = frameLayout(narrower!.W, narrower!.H, undefined, null, 'desktop').s;
    expect(label(partsOf(day, narrower!.W, narrower!.H, 'ipad', at(0.25)('desktop')))).toBeCloseTo(40 * was, 6);
    expect(label(partsOf(day, narrower!.W, narrower!.H, 'ipad', at(0.5)('desktop')))).toBeCloseTo(40 * was, 6);
    expect(label(partsOf(day, narrower!.W, narrower!.H, 'ipad', at(0.75)('desktop')))).toBeCloseTo(20 * was, 6);
    // The row's icon is 30 px wide from x 62 (HOUR_ICON): the stack, at most 44 px wide, hangs clear of it.
    expect(HOUR_ROW.hang - 22).toBeGreaterThanOrEqual(HOUR_ICON.x + HOUR_ICON.size + 4);
  });

  it('inside a move the block wears its eased sizes, and none at the end', () => {
    const step = STEPS[0]!;
    const half = html(named(partsOf(day, step.W, step.H, 'ipad', at(0.5)('iphone')), 'reading:wind'));
    expect(half).toMatch(/data-sized="0\.5" style="display:contents;--type-hero-numeral:/);
    expect(html(named(partsOf(day, step.W, step.H, 'ipad', at(1)('iphone')), 'reading:wind'))).not.toContain('data-sized');
  });
});
