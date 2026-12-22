// Now's blocks of type inside a move between two layouts (fault 340; src/ui/screens/shared/reflow.tsx): what a block
// draws for the two numbers the frame hands it. With no move, and at the end of one, the markup is the layout's own
// at rest; at the start every piece both layouts have stands, in px of the frame, where the layout left had it.
import { readFileSync } from 'node:fs';
import { moverOfMove, moveNow } from '../src/motion/mover';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { moveAt, motionBars, moveEndBars, pacedStart, beatsFromShare } from '../src/film/moves';
import { shotState } from '../src/film/shots';
import { ringClock } from '../src/motion';
import { stageFrame } from '../src/scenes';
import { stageMove } from '../src/motion/stageMove';
import { ringSeen } from '../src/scenes/ring';
import { stagingFor } from '../src/capture/layout';
import { rectIn, reflowOf, slideOf, type SlideNow } from '../src/ui/frame/slide';
import { partBlockRect } from '../src/ui/frame/shade';
import { hourClearance } from '../src/ui/frame/hourClearance';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout, type LayoutName } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { screenPanels } from '../src/ui/screens/icons';
import { DAY_ON_NOW, HOUR_ICON } from '../src/ui/screens/now/desktop';
import { HOUR_GAP, HOUR_ROW } from '../src/ui/screens/now/hourWords';
import { SCREENS } from '../src/ui/screens/registry';
import { JUMP_FLOOR, type Reflow } from '../src/ui/screens/shared/reflow';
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

/**
 * A move is handed as the film's road hands it, with the scale each layout rests at (`Reflow.rests`): here the two scales of this one frame, so
 * every number is the one the move had before rests were handed. `own`: the move as a visitor's own window hands it, with no rests.
 */
function propsOf(values: Values, W: number, H: number, layout: LayoutName, move?: Reflow, place = 'denver-co', mode = 'capture', own = false): ScreenProps {
  const address = parseAddress('#/now', CONFIG);
  const reflow: Reflow | undefined = move && !own && !move.rests ? { ...move, rests: [frameLayout(W, H, undefined, null, move.from).s, frameLayout(W, H, undefined, null, layout).s] } : move;
  return {
    frame: frameLayout(W, H, undefined, null, layout),
    address: { ...address, place, mode },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '', savePlace: never },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    reflow,
  } as unknown as ScreenProps;
}
function partsOf(values: Values, W: number, H: number, layout: LayoutName, move?: Reflow, place = 'denver-co', mode = 'capture', own = false): ScreenPart[] {
  return (SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts(propsOf(values, W, H, layout, move, place, mode, own));
}
const html = (part: ScreenPart): string => renderToStaticMarkup(createElement(Fragment, null, part.content));
const named = (parts: ScreenPart[], name: string): ScreenPart => parts.find((part) => part.name === name)!;
const at = (arrange: number, size = arrange): ((from: Layout) => Reflow) => (from) => ({ from, size, arrange: () => arrange });
/** The same values with no place saved and the place in view not the current one, so it is offered "Add". */
const unsaved = (values: Values): Values =>
  Object.assign(Object.create(values as object), {
    ids: (list: string) => (list === 'place' ? [] : values.ids(list as never)),
    get: (name: string) => (name === 'place.is_current' ? undefined : values.get(name as never)),
  }) as Values;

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

// Follow the film's fitted move, including the outgoing copy of an hour that
// has already disappeared from the new layout. A missing row isn't a fade.
function filmedNow(
  values: Values, frame: number, from: 'iphone' | 'ipad', to: 'iphone' | 'ipad',
) {
  const cue = moveAt(frame);
  if (!cue) {
    // The destination cue owns the first settled frame. Measure its normal
    // layout, but never treat a missing move elsewhere as a successful sample.
    const previous = moveAt(frame - 1);
    const sizeOf = (address: string) => new URLSearchParams(address.split('?')[1]).get('size');
    if (previous?.what !== 'size' || sizeOf(previous.from) !== from || sizeOf(previous.to) !== to) {
      throw new Error(`Missing film move at ${frame}`);
    }
    const appFrame = shotState(frame).appFrame;
    if (!appFrame) throw new Error(`Missing settled app frame at ${frame}`);
    const { width, height } = appFrame;
    return measureNow(frame, width, height, propsOf(values, width, height, to));
  }
  const bars = motionBars(frame);
  const end = moveEndBars(cue);
  if (end == null) throw new Error('Missing resize end');
  const address = parseAddress('#/now', CONFIG);
  const source = { address, layout: from };
  const target = { address, layout: to };
  const started = cue.startedAtBars;
  const lengthBeats = (end - started) * 4;
  const scout = moverOfMove(source, target, started, { lengthBeats });
  const probe = moveNow(scout, started + 0.25);
  if (!probe) throw new Error(`Missing size scout at frame ${frame}`);
  const beats = Math.max(2, beatsFromShare(probe.state.share) ?? lengthBeats);
  const start = pacedStart(started, lengthBeats, bars, beats);
  const spec = moverOfMove(source, target, start, { lengthBeats, fit: true });
  const current = moveNow(spec, bars);
  if (!current) throw new Error(`Missing fitted size move at frame ${frame}`);
  function fittedSize({ move, state, from: origin, to: destination }: NonNullable<ReturnType<typeof moveNow>>) {
    const sizeLeft = CONFIG.sizes[from];
    const sizeTo = CONFIG.sizes[to];
    const restLeft = frameLayout(sizeLeft.width, sizeLeft.height, sizeLeft.insets);
    const restTo = frameLayout(sizeTo.width, sizeTo.height, sizeTo.insets);
    const { appFrame } = shotState(frame);
    if (!appFrame) throw new Error(`No app viewport at film frame ${frame}`);
    const way = state.travels.find(one => one.name === 'parts')?.place ?? state.place;
    const { share } = ringClock(move, state);
    const stageAt = (address: typeof destination, size: typeof sizeLeft) => stageFrame({
      address, format: {
        layout: stagingFor(size.width, size.height, CONFIG),
        width: size.width, height: size.height, pixelRatio: 1,
        tier: 'final', capture: true, diagnostic: null,
      }, motionBars: bars, worldMs: Date.parse(CONFIG.showcase.moment),
      place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
      values: null, config: CONFIG,
    });
    const originFrame = stageAt(origin, sizeLeft);
    const destinationFrame = stageAt(destination, sizeTo);
    const asStaged = (one: typeof originFrame) => ({
      camera: one.camera, air: one.air, objects: [...one.objects],
    });
    const staged = state.done ? destinationFrame : {
      ...destinationFrame,
      ...stageMove(asStaged(originFrame), asStaged(destinationFrame), state, undefined, {
        from: origin.place, to: destination.place,
      }),
    };
    const seat = ringSeen(staged);
    if (!seat) throw new Error(`No staged hour ring at ${frame}`);
    const slideNow: SlideNow = {
      from, way, share, seat: { x: seat.x, y: seat.y, r: seat.radiusPx },
      restLeft, restTo, scaleLeft: restLeft.s, scaleTo: restTo.s,
    };
    return { width: appFrame.width, height: appFrame.height, slideNow };
  }
  const { width, height, slideNow } = fittedSize(current);
  const targetProps = propsOf(values, width, height, to);
  if (!targetProps.frame) throw new Error(`Missing target frame at ${frame}`);
  const reflow = reflowOf(slideNow, targetProps.frame, values);
  if (!reflow) throw new Error(`Missing resize reflow at frame ${frame}`);
  const props = propsOf(values, width, height, to, reflow);
  return measureNow(frame, width, height, props, slideNow);
}

function measureNow(
  frame: number, width: number, height: number, props: ReturnType<typeof propsOf>,
  slideNow?: Parameters<typeof slideOf>[2],
) {
  const partsOf = SCREENS.now.parts!;
  const parts = partsOf(props);
  const slide = slideNow ? slideOf(props, partsOf, slideNow) : undefined;
  const hero = parts.find(part => part.feelsBounds);
  if (!hero?.feelsBounds) throw new Error(`Missing Feels like line at ${frame}`);
  const heroSlide = slide?.(hero.name);
  const line = heroSlide ? rectIn(hero.feelsBounds, { ...heroSlide }) : hero.feelsBounds;
  const hours: { name: string; shown: number; box: Parameters<typeof hourClearance>[0] }[] = [];
  for (const part of parts) {
    if (!part.name.startsWith('hour') || !part.block) continue;
    const box = partBlockRect(part, props.frame);
    if (!box) continue;
    const slid = slide?.(part.name);
    hours.push({ name: part.name, shown: slid?.shown ?? 1, box: slid ? rectIn(box, { ...slid }) : box });
  }
  for (const old of slide?.olds ?? []) {
    if (!old.part.name.startsWith('hour') || !old.part.block) continue;
    const box = partBlockRect(old.part, old.frame);
    if (box) hours.push({ name: `was:${old.part.name}`, shown: old.slid.shown, box: rectIn(box, old.slid) });
  }
  return { width, height, line, hours };
}

describe('Now inside a move between two layouts', () => {
  for (const [from, to, first, last] of [
    ['iphone', 'ipad', 2058, 2125],
    ['ipad', 'iphone', 5967, 6034],
  ] as const) {
    it(`keeps incoming and outgoing hours off the feels line throughout the filmed ${from} to ${to} move`, () => {
      const hits: string[] = [];
      const shown = new Set<string>();
      const hidden = new Set<string>();
      const sizes = new Set<string>();
      for (let frame = first; frame <= last; frame++) {
        const sample = filmedNow(day, frame, from, to);
        sizes.add(`${sample.width}x${sample.height}`);
        for (const row of sample.hours) {
          if (row.shown > 0) {
            shown.add(row.name);
            if (hourClearance(row.box, sample.line) === 0) hits.push(`${frame}:${row.name}`);
          } else hidden.add(row.name);
        }
      }
      expect(hits).toEqual([]);
      expect(shown.size).toBeGreaterThan(0);
      expect(hidden.size).toBeGreaterThan(0);
      expect(sizes.size).toBeGreaterThan(1);
    });
  }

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
      const nearly = partsOf(day, step.W, step.H, step.to, at(0.9999)(step.from));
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

  it('two pieces that stand one over the other in one layout and side by side in the other turn in two halves, room first', () => {
    const [toPad, , , toPhone] = STEPS;
    // A reading, iPhone's row to iPad's pair: the value is under the label's line by the half, still at the row's right; then it goes under the label.
    const value = (parts: ScreenPart[]) => pieces(html(named(parts, 'reading:wind')))[1]!;
    const row = value(partsOf(day, toPad!.W, toPad!.H, 'iphone'));
    const pair = value(partsOf(day, toPad!.W, toPad!.H, 'ipad'));
    const half = value(partsOf(day, toPad!.W, toPad!.H, 'ipad', at(0.5)('iphone')));
    expect(half.top).toBeCloseTo(pair.top, 6);
    expect([half.left, half.hung]).toEqual([row.left, row.hung]);
    const quarter = value(partsOf(day, toPad!.W, toPad!.H, 'ipad', at(0.25)('iphone')));
    expect(quarter.top).toBeCloseTo((row.top + pair.top) / 2, 6);
    expect(quarter.left).toBe(row.left);
    // Back, the pair to the row: out from under the label first (the row's right by the half, still on the pair's line), then up.
    const back = value(partsOf(day, toPhone!.W, toPhone!.H, 'iphone', at(0.5)('ipad')));
    const pairWas = value(partsOf(day, toPhone!.W, toPhone!.H, 'ipad'));
    const rowNow = value(partsOf(day, toPhone!.W, toPhone!.H, 'iphone'));
    expect(back.top).toBeCloseTo(pairWas.top, 6);
    expect([back.left, back.hung]).toEqual([rowNow.left, rowNow.hung]);
    // A day, the phone's stack to iPad's line: by the half the high and the low are at the line's x (no shift sideways left) and still at the stack's heights.
    const shifts = (markup: string) => [...markup.matchAll(/translate\((-?[\d.e-]+)px, (-?[\d.e-]+)px\)/g)].map((found) => [Number(found[1]), Number(found[2])]);
    const begun = shifts(html(named(partsOf(day, toPad!.W, toPad!.H, 'ipad', at(0)('iphone')), 'day:3')));
    const turned = shifts(html(named(partsOf(day, toPad!.W, toPad!.H, 'ipad', at(0.5)('iphone')), 'day:3')));
    expect(begun).toHaveLength(2);
    expect(Math.abs(begun[0]![0]!)).toBeGreaterThan(5);
    expect(begun[1]![1]! - begun[0]![1]!).toBeGreaterThan(10);
    for (const i of [0, 1]) {
      expect(turned[i]![0]).toBeCloseTo(0, 6);
      expect(turned[i]![1]).toBeCloseTo(begun[i]![1]!, 6);
    }
    // Back, the line to the stack: by the half the low is at the stack's height under the high, both still at the line's x.
    const day3 = (parts: ScreenPart[]) => pieces(html(named(parts, 'day:3'))).filter(worded);
    const line = day3(partsOf(day, toPhone!.W, toPhone!.H, 'iphone', at(0)('ipad')));
    const stacked = day3(partsOf(day, toPhone!.W, toPhone!.H, 'iphone'));
    const between = day3(partsOf(day, toPhone!.W, toPhone!.H, 'iphone', at(0.5)('ipad')));
    for (const i of [1, 2]) {
      expect(between[i]!.top).toBeCloseTo(stacked[i]!.top, 6);
      expect(between[i]!.left).toBeCloseTo(line[i]!.left, 6);
    }
    expect(line[1]!.left).not.toBeCloseTo(line[2]!.left, 0);
  });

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

  it('the place: a date line that differs in its middle keeps the words both forms have, and the clock time comes a letter at a time as its room opens, the mark after it first', () => {
    const [toPad, , , toPhone] = STEPS;
    // Outside capture the line ends in the day's mode, so the clock time stands in its middle (MEASURED on full size stills, Dec 9, 2026, 12:31 PM MT: crossed whole, the name stood with no date under it about half way; 12:56 PM: room first left a hole one word wide; 1:20 PM: the mark last left '12:00Showcase').
    const line = (layout: Layout, W: number, H: number, reflow?: Reflow): string => html(named(partsOf(day, W, H, layout, reflow, 'denver-co', 'live'), 'place')).split('Thursday')[1]!;
    // What has come of the stretch: its text with each piece that is between (sized) in brackets, and those sizes in order.
    const mid = (markup: string): { word: string; shown: string; sizes: number[] } => {
      const [, word, inner] = /<span data-(comes|goes)="">((?:[^<]|<span style="font-size:[^"]*">[^<]*<\/span>)*)<\/span>/.exec(markup)!;
      const sizes: number[] = [];
      const shown = inner!.replace(/<span style="font-size:([\d.e-]+)em">([^<]*)<\/span>/g, (_all, size: string, text: string) => { sizes.push(Number(size)); return `[${text}]`; });
      return { word: word!, shown, sizes };
    };
    const plain = (markup: string): string => markup.replace(/<[^>]*>/g, '');
    const short = plain(line('iphone', toPad!.W, toPad!.H));
    const long = plain(line('ipad', toPad!.W, toPad!.H));
    let head = 0;
    while (short[head] === long[head]) head += 1;
    const stretch = long.slice(head, long.length - (short.length - head));
    const mark = /[^\p{L}\p{N}]*$/u.exec(stretch)![0];
    const letters = stretch.slice(0, stretch.length - mark.length);
    expect(letters.length).toBeGreaterThan(4);
    expect(mark.trim()).not.toBe('');
    expect(long).toBe(short.slice(0, head) + stretch + short.slice(head));
    for (const way of ['up', 'down'] as const) {
      for (const t of [0, 0.05, 0.1, 0.25, 0.5, 0.75, 0.9]) {
        const markup = way === 'up' ? line('ipad', toPad!.W, toPad!.H, at(t)('iphone')) : line('iphone', toPhone!.W, toPhone!.H, at(t)('ipad'));
        const { word, shown, sizes } = mid(markup);
        const share = (way === 'up' ? t : 1 - t) * (letters.length + 1);
        const come = Math.max(0, share - 1);
        const part = come - Math.floor(come);
        expect(word, `${way} at ${t}`).toBe(way === 'up' ? 'comes' : 'goes');
        // The mark between two facts comes first, as one piece, by its size; no letter stands before it is whole. Then the
        // letters, whole and in order before it; at most ONE is between, and it is the room: no gap, nothing cut.
        const between = part > 1e-9 && 1 - part > 1e-9;
        expect(shown, `${way} at ${t}`).toBe(share <= 0 ? '' : share < 1 ? `[${mark}]` : letters.slice(0, Math.floor(come + 1e-9)) + (between ? `[${letters[Math.floor(come)]}]` : '') + mark);
        expect(sizes.length, `${way} at ${t}`).toBe(share <= 0 ? 0 : share < 1 || between ? 1 : 0);
        if (sizes.length > 0) expect(sizes[0], `${way} at ${t}`).toBeCloseTo(share < 1 ? share : part, 6);
        // The words both forms have are in the markup once, round what has come of the stretch.
        expect(plain(markup), `${way} at ${t}`).toBe(short.slice(0, head) + shown.replace(/[[\]]/g, '') + short.slice(head));
        expect(markup, `${way} at ${t}`).not.toMatch(/visibility|opacity/);
      }
    }
  });

  it('the place: the pill beside the name follows the name\'s end over the half its letters do not move in', () => {
    const [toPad, , , toPhone] = STEPS;
    // The pill's seat on the page: the name's end (times f, R44) and the gap after it.
    const end = (markup: string): number => Number(/style="position:absolute;left:calc\(([\d.e-]+)px \* clamp/.exec(markup)![1]);
    // The sizes are held at one share, so the arrangement alone moves the seat.
    const wider = (t: number) => end(html(named(partsOf(unsaved(day), toPad!.W, toPad!.H, 'ipad', at(t, 0.5)('iphone')), 'place')));
    const narrower = (t: number) => end(html(named(partsOf(unsaved(day), toPhone!.W, toPhone!.H, 'iphone', at(t, 0.5)('ipad')), 'place')));
    // Wider: the pill makes room over the first half, before the letters come.
    expect(wider(0.5) - wider(0)).toBeGreaterThan(40);
    expect(wider(0.25)).toBeCloseTo((wider(0) + wider(0.5)) / 2, 6);
    expect(wider(0.9)).toBe(wider(0.5));
    // Narrower: the letters go over the first half, and the pill closes up over the second.
    expect(narrower(0.5)).toBe(narrower(0));
    expect(narrower(0.75)).toBeCloseTo((narrower(0.5) + narrower(0.9999)) / 2, 1);
    expect(narrower(0) - narrower(0.9999)).toBeGreaterThan(40);
  });

  it('the place: the pill\'s glass for the canvas is the box the page draws the pill in, at rest and inside a move', () => {
    // What the page writes for the pill, with f at 1: its seat from the block's corner, and its own box.
    const drawn = (markup: string): { x: number; y: number; width: number; height: number } => {
      const seat = /style="position:absolute;left:calc\(([\d.e-]+)px \* clamp\(1, var\(--f, 1\), 1\.3\) \+ ([\d.e-]+)px\);top:calc\(\(([\d.e-]+)px \* clamp\(1, var\(--f, 1\), 1\.3\) - ([\d.e-]+)px\) \/ 2\)"/.exec(markup)!;
      const box = /width:calc\(([\d.e-]+)px \+ ([\d.e-]+)px \* clamp\(1, var\(--f, 1\), 1\.3\)\);height:([\d.e-]+)px;border-radius:([\d.e-]+)px/.exec(markup)!;
      expect(Number(box[4])).toBeCloseTo(Number(box[3]) / 2, 9);
      return { x: Number(seat[1]) + Number(seat[2]), y: (Number(seat[3]) - Number(seat[4])) / 2, width: Number(box[1]) + Number(box[2]), height: Number(box[3]) };
    };
    const cases: [string, ScreenProps][] = [
      ...(['desktop', 'ipad', 'iphone'] as const).map((layout): [string, ScreenProps] => [`${layout} at rest`, propsOf(unsaved(day), layout === 'desktop' ? 1440 : layout === 'ipad' ? 1194 : 393, layout === 'iphone' ? 852 : 834, layout)]),
      ...STEPS.flatMap((step) => [0, 0.25, 0.75].map((t): [string, ScreenProps] => [`${step.name} at ${t}`, propsOf(unsaved(day), step.W, step.H, step.to, at(t)(step.from))])),
    ];
    for (const [name, props] of cases) {
      const place = named((SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts(props), 'place');
      const page = drawn(html(place));
      const panels = screenPanels(props);
      expect(panels.map((panel) => panel.id), name).toEqual(['place:add']);
      const { rect, radius, kind, phase } = panels[0]!;
      const corner = place.at.space === 'frame' ? { x: place.at.x, y: place.at.y } : { x: props.frame.x(place.at.x), y: props.frame.y(place.at.y) };
      expect(rect.x - corner.x, name).toBeCloseTo(page.x, 4);
      expect(rect.y - corner.y, name).toBeCloseTo(page.y, 4);
      expect(rect.width, name).toBeCloseTo(page.width, 4);
      expect(rect.height, name).toBeCloseTo(page.height, 4);
      expect(radius, name).toBeCloseTo(page.height / 2, 9);
      expect([kind, phase], name).toEqual(['glass', 1]);
      // The pill is 28 px of the layout high and stands 12 px after the name, which is wider than nothing.
      expect(rect.height, name).toBeCloseTo(28 * props.frame.s, 9);
      expect(page.x, name).toBeGreaterThan(12 * props.frame.s + 40);
    }
    // No pill, no glass: a bare screen, and a place that is saved.
    const bare = propsOf(unsaved(day), 1440, 834, 'desktop');
    expect(screenPanels(bare).length).toBe(1);
    expect(screenPanels({ ...bare, state: { ...bare.state, bare: true } })).toEqual([]);
    expect(screenPanels(propsOf(day, 1440, 834, 'desktop'))).toEqual([]);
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

  it('an hour, ring to list: the words begin as the stack beside the row\'s icon and end on the row\'s seats; the temperature rides, the label crosses in place; the dot and the rule come in the second half', () => {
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
        // At the half the label is out whole and not yet in: it is at one seat or the other, never at both, never between.
        // The chance of rain (a row of three words) is not of the stack that travels: gone after the move's first tenth, back with the row's second half.
        const wet = texts.length === 3 ? 1 : 0;
        expect(drawn.length, `${name} at ${t}`).toBe(texts.length - (t === 0.5 ? 1 : 0) - (t > 0 && t <= 0.5 ? wet : 0));
        const label = pieces(markup).filter(worded).find((piece) => piece.text === texts[0]);
        if (t === 0.25) expect([label!.left, label!.hung, label!.shown], name).toEqual([begun[0]!.left, 0.5, 0.5]);
        if (t === 0.75) expect([label!.left, label!.top, label!.hung, label!.shown], name).toEqual([here[0]!.left, here[0]!.top, 0, 0.5]);
        // The temperature's left side never comes nearer the icon than the stack's own middle: its way crosses nothing.
        const value = pieces(markup).filter(worded).find((piece) => piece.text === texts[texts.length - 1])!;
        expect(value.left, `${name} at ${t}`).toBeGreaterThanOrEqual(HOUR_ROW.hang * s - 1e-6);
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
    // Just past the half the label is already at the row's seat, coming: the cross turns at the half and nowhere else.
    const past = pieces(html(named(partsOf(day, step.W, step.H, 'desktop', at(0.55)('ipad')), hours[1]!))).filter(worded)[0]!;
    expect(past.left).toBe(0);
    expect(past.shown).toBeCloseTo(0.1, 6);
    // The first row's label is lit at rest: it goes out as the ring had it and comes in lit, as the row has it.
    const lit = /class="([^"]*)"/.exec(html(named(rest, hours[0]!)).slice(html(named(rest, hours[0]!)).indexOf(pieces(html(named(rest, hours[0]!))).filter(worded)[0]!.text) - 200))![1]!;
    const plain = /class="([^"]*)"/.exec(html(named(rest, hours[1]!)).slice(html(named(rest, hours[1]!)).indexOf(pieces(html(named(rest, hours[1]!))).filter(worded)[0]!.text) - 200))![1]!;
    expect(lit).not.toBe(plain);
    expect(html(named(partsOf(day, step.W, step.H, 'desktop', at(0.25)('ipad')), hours[0]!))).not.toContain(`class="${lit}"`);
    expect(html(named(partsOf(day, step.W, step.H, 'desktop', at(0.75)('ipad')), hours[0]!))).toContain(`class="${lit}"`);
    expect(html(named(partsOf(day, step.W, step.H, 'desktop', at(0.5)('ipad')), hours[0]!))).not.toContain('--type-white');
  });

  it('an hour, list to ring: the stack is the stack at rest; the temperature is shifted from where the row had it by a shift that ends at nothing, the label goes out at the row\'s seat and comes in at the stack\'s', () => {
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
    // The label stays at the row's seat while it goes (first half), then stands unshifted in the stack while it comes: it is never between.
    const quarter = of(listed[1]!, 0.25);
    expect(shifts(quarter)[0]).toEqual(begun[0]);
    expect(quarter).toMatch(/translate\(calc\([^)]*\), [^)]*\);opacity:0\.5/);
    expect(shifts(quarter)[1]![0]).toBeCloseTo(begun[1]![0]! * 0.75, 6);
    const later = of(listed[1]!, 0.75);
    expect(shifts(later)).toHaveLength(1);
    expect(shifts(later)[0]![0]).toBeCloseTo(begun[1]![0]! * 0.25, 6);
    expect(later).toMatch(/white-space:nowrap;(text-shadow:[^;]*;)?opacity:0\.5"/);
    for (const [x, own, y] of shifts(of(listed[1]!, 0.9999))) {
      expect(Math.abs(x!)).toBeLessThan(0.05);
      expect(Math.abs(own!)).toBeLessThan(0.05);
      expect(Math.abs(y!)).toBeLessThan(0.05);
    }
    // An hour the list did not have is the stack alone; the list's lit label goes out lit and comes in as the ring has it.
    expect(shifts(of(fresh[0]!, 0.25))).toEqual([]);
    expect(of(fresh[0]!, 0.25)).not.toContain('opacity');
    const klass = (markup: string) => /class="([^"]*)"/.exec(markup)![1]!;
    expect(klass(of(listed[0]!, 0.25))).not.toBe(klass(of(listed[1]!, 0.25)));
    expect(klass(of(listed[0]!, 0.75))).toBe(klass(of(listed[1]!, 0.75)));
    const words = (markup: string) => markup.replace(/<[^>]*>/g, '|').split('|').filter(Boolean);
    for (const t of [0, 0.5, 0.9999]) expect(words(of(listed[2]!, t))).toEqual(words(html(named(partsOf(day, step.W, step.H, 'ipad'), listed[2]!))));
  });

  it('an hour, list to ring: the list\'s dot and rule stand where the row had them while the row is open and go out with its label', () => {
    const step = STEPS[2]!;
    const was = frameLayout(step.W, step.H, undefined, null, 'desktop').s;
    const rest = partsOf(day, step.W, step.H, 'desktop');
    const listed = rest.filter((part) => part.name.startsWith('hour:')).map((part) => part.name);
    const fresh = partsOf(day, step.W, step.H, 'ipad').map((part) => part.name).filter((name) => name.startsWith('hour:') && !listed.includes(name));
    const of = (name: string, t: number) => html(named(partsOf(day, step.W, step.H, 'ipad', at(t)('desktop')), name));
    const count = (markup: string, mark: string) => markup.split(`data-${mark}=""`).length - 1;
    listed.forEach((name, i) => {
      // The row at rest: its dot's middle across the row, and how wide the dot's light is, px of the frame.
      const row = /left:([\d.e-]+)px;top:[\d.e-]+px;transform:translateX\(-50%\)"><span data-dot="" style="display:block;width:([\d.e-]+)px/.exec(html(named(rest, name)))!;
      for (const t of [0, 0.25]) {
        const markup = of(name, t);
        expect(count(markup, 'dot'), `${name} at ${t}`).toBe(1);
        expect(count(markup, 'hairline'), `${name} at ${t}`).toBe(i < listed.length - 1 ? 1 : 0);
        // Both hang from the stack's hang point (the middle of its top), which stands the hang's px right of the row's corner.
        expect(markup, `${name} at ${t}`).toContain(`<span data-goes="" style="position:absolute;left:50%;top:0${t === 0 ? '' : ';opacity:0.5'}">`);
        const dot = /data-dot="" style="position:absolute;left:(-?[\d.e-]+)px;top:(-?[\d.e-]+)px;width:([\d.e-]+)px/.exec(markup)!;
        expect(Number(dot[3]), name).toBeCloseTo(Number(row[2]), 6);
        expect(Number(dot[1]) + Number(dot[3]) / 2 + HOUR_ROW.hang * was, name).toBeCloseTo(Number(row[1]), 6);
        expect(Number(dot[2]) + Number(dot[3]) / 2, name).toBeCloseTo(18 * was, 6);
        if (i < listed.length - 1) {
          const rule = /data-hairline="" style="position:absolute;left:(-?[\d.e-]+)px;top:([\d.e-]+)px;width:([\d.e-]+)px;height:1px/.exec(markup)!;
          expect(Number(rule[1]), name).toBeCloseTo(-HOUR_ROW.hang * was, 6);
          expect(Number(rule[2]), name).toBeCloseTo(36 * was, 6);
          expect(Number(rule[3]), name).toBeCloseTo(300 * was, 6);
        }
      }
      // From the half on the row is closed: the stack is the stack, and nothing of the list is in it.
      for (const t of [0.5, 0.75, 0.9999]) expect(of(name, t), `${name} at ${t}`).not.toMatch(/data-dot|data-hairline|position:relative/);
    });
    // An hour the list did not have never has them; nor has any hour between the two rings.
    for (const t of [0, 0.25]) expect(of(fresh[0]!, t)).not.toMatch(/data-dot|data-hairline/);
    const toPad = STEPS[0]!;
    for (const part of partsOf(day, toPad.W, toPad.H, 'ipad', at(0)('iphone'))) if (part.name.startsWith('hour:')) expect(html(part), part.name).not.toMatch(/data-dot|data-hairline/);
  });

  it('the line through the list\'s dots, inside a move: each row draws its own piece, the pieces are the whole line, and the one line is no part', () => {
    const step = STEPS[2]!;
    const up = STEPS[1]!;
    const was = frameLayout(step.W, step.H, undefined, null, 'desktop').s;
    const rest = partsOf(day, step.W, step.H, 'desktop');
    const listed = rest.filter((part) => part.name.startsWith('hour:')).map((part) => part.name);
    // At rest: the one line, and no row has a piece of it.
    const whole = html(named(rest, 'own:trace'));
    const path = / d="([^"]+)"/.exec(whole)![1]!;
    for (const name of listed) expect(html(named(rest, name)), name).not.toContain('data-trace');
    const piece = (markup: string) => /<svg data-trace="" aria-hidden="true" width="([\d.e-]+)" height="([\d.e-]+)" viewBox="0 (-?[\d.]+) 300 ([\d.]+)" style="position:absolute;left:(-?[\d.e-]+)(?:px)?;top:(-?[\d.e-]+)px;overflow:hidden;pointer-events:none">/.exec(markup);
    // To the ring: the stack has the row's piece while the row is open; from the ring: the row has it once its words are half way.
    const ways: [string, (name: string, t: number) => string, number[], number[], (parts: ScreenPart[]) => void][] = [
      ['to the ring', (name, t) => html(named(partsOf(day, step.W, step.H, 'ipad', at(t)('desktop')), name)), [0, 0.25], [0.5, 0.9], () => undefined],
      ['from the ring', (name, t) => html(named(partsOf(day, up.W, up.H, 'desktop', at(t)('ipad')), name)), [0.75, 0.9999], [0, 0.5], (parts) => expect(parts.map((part) => part.name)).not.toContain('own:trace')],
    ];
    for (const [way, of, has, hasNot, also] of ways) {
      also(partsOf(day, up.W, up.H, 'desktop', at(0.75)('ipad')));
      let under = Number.NEGATIVE_INFINITY;
      listed.forEach((name, i) => {
        for (const t of hasNot) expect(of(name, t), `${way}, ${name} at ${t}`).not.toContain('data-trace');
        for (const t of has) {
          const markup = of(name, t);
          expect(markup.split('data-trace').length - 1, `${way}, ${name} at ${t}`).toBe(1);
          // The same line as at rest, with gradients of this row's own names.
          expect(markup, `${way}, ${name}`).toContain(` d="${path}"`);
          expect(markup, `${way}, ${name}`).toContain(`id="hours-trace-colour-${i}"`);
          expect(markup, `${way}, ${name}`).toContain(`stroke="url(#hours-trace-colour-${i})"`);
          expect(markup, `${way}, ${name}`).toContain(`mask="url(#hours-trace-mask-${i})"`);
          const [, wide, high, top, tall, left, y] = piece(markup)!.map(Number) as number[];
          // The band: from this row's dot (18 px down the row) to half a px under the next row's; the first has the line's beginning, the last its end.
          expect(top, `${way}, ${name}`).toBe(i === 0 ? 18 - 17 : i * 36 + 18);
          expect(top! + tall!, `${way}, ${name}`).toBe(i === listed.length - 1 ? i * 36 + 18 + 17 : (i + 1) * 36 + 18.5);
          const scale = wide! / 300;
          expect(high! / tall!, `${way}, ${name}`).toBeCloseTo(scale, 6);
          // It stands in the row's own corner: the list's left edge, and the band's top less the rows over this one.
          expect(left, `${way}, ${name}`).toBeCloseTo(way === 'to the ring' ? -HOUR_ROW.hang * was : 0, 6);
          expect(y! / scale, `${way}, ${name}`).toBeCloseTo(top! - i * 36, 6);
          if (way === 'to the ring') expect(scale, name).toBeCloseTo(was, 6);
        }
        // Row after row with no gap: each band begins where the one over it ended, less the half px under the dot.
        const [, , , top, tall] = piece(of(name, has[0]!))!.map(Number) as number[];
        if (i > 0) expect(top, `${way}, ${name}`).toBe(under - 0.5);
        under = top! + tall!;
      });
    }
  });

  it('an hour with a chance of rain: the chance is of the ring and of the row but never of the narrow stack that travels', () => {
    const [, wider, narrower] = STEPS;
    const rows = partsOf(warned, wider!.W, wider!.H, 'desktop', undefined, 'atlanta-ga').filter((part) => part.name.startsWith('hour:'));
    const wet = rows.find((part) => /\d%/.test(html(part).replace(/<[^>]*>/g, '|')))!;
    expect(wet, 'an hour of the list with a chance of rain').toBeDefined();
    const chance = pieces(html(wet)).filter(worded).find((piece) => /%/.test(piece.text))!;
    const s = frameLayout(wider!.W, wider!.H, undefined, null, 'desktop').s;
    const was = frameLayout(wider!.W, wider!.H, undefined, null, 'ipad').s;
    // Ring to list, the hour's own clock held at 0 (it rides narrow) while the move's size clock runs: the chance goes under the temperature over the first tenth.
    const riding = (size: number) => pieces(html(named(partsOf(warned, wider!.W, wider!.H, 'desktop', at(0, size)('ipad'), 'atlanta-ga'), wet.name))).filter(worded);
    const under = riding(0).find((piece) => piece.text === chance.text)!;
    expect([under.left, under.hung, under.shown]).toEqual([HOUR_ROW.hang * s, 0.5, 1]);
    expect(under.top).toBeCloseTo((12 + HOUR_GAP.ipad + 17 + HOUR_GAP.ipad) * was, 6);
    expect(riding(0.05).find((piece) => piece.text === chance.text)!.shown).toBeCloseTo(0.5, 6);
    for (const size of [0.1, 0.5, 0.9]) {
      const narrow = riding(size);
      expect(narrow.map((piece) => piece.text), `size ${size}`).not.toContain(chance.text);
      // What travels: the label over the temperature, no taller than the list's pitch of 36 px.
      expect(narrow).toHaveLength(2);
      expect(narrow[1]!.top + 17 * s, `size ${size}`).toBeLessThanOrEqual(36 * s);
    }
    // The row opens: the chance comes at the row's seat over the second half of the hour's clock.
    const opening = (t: number) => pieces(html(named(partsOf(warned, wider!.W, wider!.H, 'desktop', at(t, 0.95)('ipad'), 'atlanta-ga'), wet.name))).filter(worded).find((piece) => piece.text === chance.text);
    expect(opening(0.5)).toBeUndefined();
    expect([opening(0.75)!.left, opening(0.75)!.top, opening(0.75)!.shown]).toEqual([chance.left, chance.top, 0.5]);
    // List to ring: it goes at the row's seat over the first half, is not seen while the stack travels, and comes under the temperature over the last tenth.
    const stack = (t: number, size: number) => html(named(partsOf(warned, narrower!.W, narrower!.H, 'ipad', at(t, size)('desktop'), 'atlanta-ga'), wet.name));
    const last = (markup: string) => markup.slice(markup.lastIndexOf('<span class'));
    expect(last(stack(0.25, 0.25))).toMatch(/transform:translate\([^;]*;opacity:0\.5"/);
    expect(last(stack(0.5, 0.5))).toMatch(/nowrap;(text-shadow:[^;]*;)?opacity:0"/);
    expect(last(stack(1, 0.9))).toMatch(/nowrap;(text-shadow:[^;]*;)?opacity:0"/);
    expect(Number(/nowrap;(?:text-shadow:[^;]*;)?opacity:([\d.]+)"/.exec(last(stack(1, 0.95)))![1])).toBeCloseTo(0.5, 6);
    expect(last(stack(1, 0.9999))).not.toContain('transform');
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

  it.each([
    { first: 2071, last: 2089, direction: 'phone to tablet' },
    { first: 6002, last: 6020, direction: 'tablet to phone' },
  ])('keeps moving hour labels clear of the feels line: $direction', async ({ first, last }) => {
    const { shotState } = await import('../src/film/shots/sizes')
    const { slideOf } = await import('../src/ui/frame/slide')
    const draw = (SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts
    // Control: run exactly the same layout and clocks, omitting only the clearance hint.
    const unguarded = (p: ScreenProps) => draw(p).map(({ feelsBounds: _, ...part }) => part)
    const film = moveAt(first)
    const tail = moveAt(last)
    if (!film || !tail || film.what !== 'size' || tail.cue !== film.cue ||
      tail.from !== film.from || tail.to !== film.to) throw new Error('Expected one continuous size move')
    const end = moveEndBars(film)
    if (film.lengthBeats == null || end == null) throw new Error('Expected a timed size move')
    const sizeOf = (address: string): 'iphone' | 'ipad' => {
      const size = /[?&]size=([^&]*)/.exec(address)?.[1]
      if (size !== 'iphone' && size !== 'ipad') throw new Error('Expected a phone or tablet size')
      return size
    }
      const from = sizeOf(film.from)
      const to = sizeOf(film.to)
      const sizeLeft = CONFIG.sizes[from]
      const sizeTo = CONFIG.sizes[to]
      const restLeft = frameLayout(sizeLeft.width, sizeLeft.height, sizeLeft.insets)
      const restTo = frameLayout(sizeTo.width, sizeTo.height, sizeTo.insets)
    expect(from).not.toEqual(to)
    const destination = parseAddress(film.to, CONFIG)
    const mover = moverOfMove(
      { address: parseAddress(film.from, CONFIG), layout: from },
      { address: destination, layout: to }, film.startedAtBars, {
      lengthBeats: film.lengthBeats, reducedMotion: false, fit: film.fit ?? false,
    })
    let hidden = 0, untouched = 0, nowMarks = 0, shared = 0, entering = 0, leaving = 0
    for (let frame = first - 48; frame <= last + 48; frame++) {
      const { appFrame } = shotState(frame)
      if (!appFrame) throw new Error(`No app viewport at film frame ${frame}`)
      const { width: W, height: H } = appFrame
      const bars = motionBars(frame)
      const moving = moveNow(mover, bars)
      // The extra frames cover staggered hours and can extend into a settled layout.
      if (!moving && (frame < first || frame > last)) continue
      if (!moving) throw new Error(`No moving frame at ${frame}`)
      const { move, state } = moving
      const way = state.travels.find(one => one.name === 'parts')?.place ?? state.place
      const { share } = ringClock(move, state)
      const props = propsOf(day, W, H, to, at(way, state.place)(from))
      const parts = draw(props)
      const before = draw(propsOf(day, W, H, from))
      const format: Parameters<typeof stageFrame>[0]['format'] = {
        layout: stagingFor(W, H, CONFIG), width: W, height: H,
        pixelRatio: 1, tier: 'final', capture: true, diagnostic: null,
      };
      const origin = parseAddress(film.from, CONFIG)
      const stageAt = (address: typeof destination, size: typeof sizeLeft) => stageFrame({
        address, format: {
          ...format, layout: stagingFor(size.width, size.height, CONFIG),
          width: size.width, height: size.height,
        }, motionBars: bars,
        worldMs: Date.parse(CONFIG.showcase.moment),
        place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
        values: null, config: CONFIG,
      })
      const originFrame = stageAt(origin, sizeLeft)
      const destinationFrame = stageAt(destination, sizeTo)
      const asStaged = (frame: typeof originFrame) => ({
        camera: frame.camera, air: frame.air, objects: [...frame.objects],
      })
      const staged = state.done ? destinationFrame : {
        ...destinationFrame,
        ...stageMove(asStaged(originFrame), asStaged(destinationFrame), state, undefined, {
          from: origin.place, to: destination.place,
        }),
      }
      const seat = ringSeen(staged)
      if (!seat) throw new Error(`No staged hour ring at ${frame}`)
      const now = {
        from, way, share, seat: { x: seat.x, y: seat.y, r: seat.radiusPx },
        restLeft, restTo, scaleLeft: restLeft.s, scaleTo: restTo.s,
      }
      const slide = slideOf(props, draw, now)!
      const control = slideOf(props, unguarded, now)!
      const endpoints = bars <= film.startedAtBars || bars >= end
      for (const part of parts) {
        const original = control(part.name)
        const moved = slide(part.name)
        if (!original || !moved) {
          expect(moved).toEqual(original)
          continue
        }
        if (part.name === 'own:now-mark') nowMarks++
        if (!part.name.startsWith('hour:') || endpoints) {
          expect(moved, `${frame} ${part.name}`).toEqual(original)
          continue
        }
        if (before.some(p => p.name === part.name)) shared++
        else entering++
        expect({ ...moved, shown: original.shown }).toEqual(original)
        expect(moved.shown).toBeGreaterThanOrEqual(0)
        expect(moved.shown).toBeLessThanOrEqual(original.shown)
        if (original.shown > 0 && moved.shown === 0) hidden++
        if (original.shown > 0 && moved.shown === original.shown) untouched++
      }
      for (const old of control.olds) {
        const match = slide.olds.find(o => o.part.name === old.part.name)
        if (!old.part.name.startsWith('was:hour:') || endpoints) {
          expect(match?.slid).toEqual(old.slid)
          continue
        }
        leaving++
        if (match) expect({ ...match.slid, shown: old.slid.shown }).toEqual(old.slid)
        expect(match?.slid.shown ?? 0).toBeLessThanOrEqual(old.slid.shown)
      }
    }
    expect(nowMarks).toBeGreaterThan(0)
    expect(shared).toBeGreaterThan(0)
    expect(first === 2071 ? entering : leaving).toBeGreaterThan(0)
    expect(hidden).toBeGreaterThan(0)
    expect(untouched).toBeGreaterThan(hidden)
  })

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
  it('a visitor\'s own window (no rests handed): where the layout left would be drawn under the floor every block is the layout at rest, to the byte; inside the floor, and on the film\'s road, it is in the move', () => {
    const toPad = STEPS.find((step) => step.name === 'iPhone to iPad')!, toPhone = STEPS.find((step) => step.name === 'iPad to iPhone')!;
    const markup = (parts: ScreenPart[]): string => parts.map((part) => `${part.name}:${part.sized ?? ''}:${html(part)}`).join('\n');
    // iPad's layout in the frame iPad to iPhone flips on is under the floor of the scale drawn; a jump to iPhone's own size is far under it.
    for (const [W, H] of [[toPhone.W, toPhone.H], [393, 852]] as const) {
      const was = frameLayout(W, H, undefined, null, 'ipad').s, s = frameLayout(W, H, undefined, null, 'iphone').s;
      expect(was / s, `${W} x ${H}`).toBeLessThan(JUMP_FLOOR);
      const rest = markup(partsOf(day, W, H, 'iphone'));
      for (const t of [0, 0.25, 0.5, 0.75, 0.999]) expect(markup(partsOf(day, W, H, 'iphone', at(t)('ipad'), 'denver-co', 'capture', true)), `${W} x ${H} at ${t}`).toBe(rest);
      // The film's road hands rests: the same frame, the same move, and the blocks are in it.
      expect(markup(partsOf(day, W, H, 'iphone', at(0.5)('ipad')))).not.toBe(rest);
      expect(named(partsOf(day, W, H, 'iphone', at(0.5)('ipad')), 'hero').sized).toBe(true);
    }
    // iPhone's layout in the frame iPhone to iPad flips on is inside the floor's inverse: a visitor's window rides there.
    const was = frameLayout(toPad.W, toPad.H, undefined, null, 'iphone').s, s = frameLayout(toPad.W, toPad.H, undefined, null, 'ipad').s;
    expect(was / s).toBeLessThan(1 / JUMP_FLOOR);
    expect(was / s).toBeGreaterThan(JUMP_FLOOR);
    expect(markup(partsOf(day, toPad.W, toPad.H, 'ipad', at(0.5)('iphone'), 'denver-co', 'capture', true))).toBe(markup(partsOf(day, toPad.W, toPad.H, 'ipad', at(0.5)('iphone'))));
    // Over the inverse: iPhone's layout in a tall frame, where it is drawn at its largest and iPad's near its own size.
    const wide = frameLayout(1300, 1400, undefined, null, 'iphone').s / frameLayout(1300, 1400, undefined, null, 'ipad').s;
    expect(wide).toBeGreaterThan(1 / JUMP_FLOOR);
    expect(markup(partsOf(day, 1300, 1400, 'ipad', at(0.5)('iphone'), 'denver-co', 'capture', true))).toBe(markup(partsOf(day, 1300, 1400, 'ipad')));
  });
});
