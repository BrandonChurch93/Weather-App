// The ring's lowest hours in a move between Now and This Week (fault 372): the week's pillars and their icons rise
// through the place under the ring, so those hours' words go in the leaving's first beat and come in the coming's last.
import { readFileSync } from 'node:fs';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { moveNow, moverOfMove, type MoveNow } from '../src/motion';
import { frameLayout, type LayoutName } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { onFace } from '../src/ui/screens/now/hourWords';
import { FOOT_HOURS_FROM } from '../src/ui/screens/now/ring';
import { SCREENS } from '../src/ui/screens/registry';
import { FOOT_HOURS_BEATS, footHoursShown, partShown } from '../src/ui/screens/shared/move';
import { diskSet, SHOWCASE } from './dataSet';

const BEAT = 0.25; // of a bar
const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const on = (hash: string) => parseAddress(hash, CONFIG);
const moveAt = (from: string, to: string, beats: number, reducedMotion = false): MoveNow | null =>
  moveNow(moverOfMove({ address: on(from), layout: 'ipad' as const }, { address: on(to), layout: 'ipad' as const }, 8, { reducedMotion }), 8 + beats * BEAT);
const near = (x: number | null, y: number) => expect(Math.abs((x ?? NaN) - y)).toBeLessThan(1e-6);
const never = () => undefined;
function partsOf(values: Values, W: number, H: number, layout: LayoutName, move: MoveNow | null): ScreenPart[] {
  const props = {
    frame: frameLayout(W, H, undefined, null, layout),
    address: { ...on('#/'), place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '', savePlace: never },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    move,
  } as unknown as ScreenProps;
  return (SCREENS as unknown as Record<string, ScreenDefinition>).now!.parts(props);
}
const html = (part: ScreenPart): string => renderToStaticMarkup(createElement(Fragment, null, part.content));
/** What a visitor sees of an hour's words: the part's box times the words' own share. */
function seen(markup: string): number {
  const box = /data-shown="([\d.]+)"/.exec(markup);
  const foot = /data-foot="([\d.]+)"/.exec(markup);
  return (box ? Number(box[1]) : 1) * (foot ? Number(foot[1]) : 1);
}

describe("the ring's lowest hours in a move between Now and This Week (fault 372)", () => {
  let day: Values;
  beforeAll(async () => {
    day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('the words go over the first three quarters of a beat and are gone at the end of beat 1', () => {
    expect(FOOT_HOURS_BEATS).toBe(0.75);
    near(footHoursShown(moveAt('#/', '#/week', 0.25), on('#/')), 2 / 3);
    near(footHoursShown(moveAt('#/', '#/week', 0.5), on('#/')), 1 / 3);
    expect(footHoursShown(moveAt('#/', '#/week', 0.75), on('#/'))).toBe(0);
    expect(footHoursShown(moveAt('#/', '#/week', 1), on('#/'))).toBe(0);
    // The screen's other type keeps the kit's two beats.
    near(partShown(moveAt('#/', '#/week', 1), on('#/'), 'hour:3'), 0.5);
  });

  it('on the way back they come over the last three quarters of a beat', () => {
    expect(footHoursShown(moveAt('#/week', '#/', 3), on('#/'))).toBe(0);
    expect(footHoursShown(moveAt('#/week', '#/', 3.25), on('#/'))).toBe(0);
    near(footHoursShown(moveAt('#/week', '#/', 3.5), on('#/')), 1 / 3);
    near(footHoursShown(moveAt('#/week', '#/', 3.75), on('#/')), 2 / 3);
  });

  it('no other move and no other side has it, and under reduced motion the fade is the one fade', () => {
    expect(footHoursShown(null, on('#/'))).toBeNull();
    for (const to of ['#/tonight', '#/wind', '#/map', '#/places', '#/?kind=rain']) expect(footHoursShown(moveAt('#/', to, 0.5), on('#/')), to).toBeNull();
    expect(footHoursShown(moveAt('#/', '#/week', 0.5), on('#/week'))).toBeNull();
    expect(footHoursShown(moveAt('#/', '#/week', 0.25, true), on('#/'))).toBeNull();
  });

  it('on iPad the faces 4 to 8 wear it and the others do not; what is seen of each is the rule\'s own share', () => {
    expect(FOOT_HOURS_FROM).toBeGreaterThan(-0.5);
    expect(FOOT_HOURS_FROM).toBeLessThan(0);
    const move = moveAt('#/', '#/week', 0.5);
    const parts = partsOf(day, 1194, 834, 'ipad', move);
    const faces = new Map<number, number>();
    for (const part of parts) {
      const found = /^hour:(\d+)$/.exec(part.name);
      const label = found ? (day.get(`hour[${found[1]}].label` as never) as { text: string } | undefined) : undefined;
      const face = label ? onFace(label.text) : null;
      if (face !== null) faces.set(face, seen(html(part)));
    }
    expect(faces.size).toBe(12);
    for (const [face, share] of faces) {
      if (face >= 4 && face <= 8) expect(share, `face ${face}`).toBeCloseTo(1 / 3, 2);
      else expect(share, `face ${face}`).toBeCloseTo(0.75, 2);
    }
  });

  it('at rest and in a change of kind the hour is drawn as it was: no share of its own', () => {
    // A move to another screen gives every hour a share of its own (tests/now-words-leave.test.ts).
    for (const move of [null, moveAt('#/', '#/?kind=rain', 0.5)]) {
      for (const part of partsOf(day, 1194, 834, 'ipad', move)) if (part.name.startsWith('hour:')) expect(html(part), part.name).not.toMatch(/data-foot/);
    }
  });

  it('on iPhone the ring\'s lower hours wear it too', () => {
    const parts = partsOf(day, 393, 852, 'iphone', moveAt('#/', '#/week', 0.5)).filter((part) => part.name.startsWith('hour:'));
    const worn = parts.filter((part) => /data-foot/.test(html(part)));
    expect(worn.length).toBeGreaterThan(0);
    expect(worn.length).toBeLessThan(parts.length);
    for (const part of worn) expect(seen(html(part)), part.name).toBeCloseTo(1 / 3, 2);
  });
});
