// The order of entry of the scene's small lights (Q45 of kit/REQUESTS.md; the lead's order of Dec 5, 2026, 10:18 PM MT).
//
// light() carries NEAR.count small lights (./settings.ts, ./bodies.ts). Before this file every drawer wrote into the
// one set of places and who drew first held them: on iPhone the week row's four suns held all four, so the hour
// ring's NOW mark and the light that runs round its ticks were never entered. Here the order is STATED: the groups
// of NEAR_ORDER take their places in that order, a named group first as many as it asks for, the last group the
// rest. Each group's drawers are handed a desk: the same uniforms to write as before, but its places are the
// group's own share of the real ones, written through at once (a drawer's lights stand before its own draw), and
// a light with no place left in the share is held aside and COUNTED, never written. A drawer of no group is handed
// the real uniforms to read. Nothing here reaches a pixel but through the lights, which are formulas of the frame.
import type { WorldObject } from '../../core/frame';
import type { NearUniforms } from './bodies';
import { NEAR } from './settings';

/**
 * The stated order. `named`: the group's lights are named ones (the NOW mark, the runner); it takes as many places
 * as it asks for at the frame's start (`asked`), and a test fails when one of them is dropped. The last group takes
 * the places left, in its own order (the week row's suns, in the frame's order), and what it drops is counted.
 */
export const NEAR_ORDER = [
  // The weather's own short-lived lights (./lightning.ts): entered by the pipeline at the frame's start (the part `light`), before any draw.
  { name: 'lightning', parts: ['light'], named: true },
  { name: 'ring', parts: ['hour-ring'], named: true },
  // The lights inside the jars of Places (../land/dome-inside.ts): entered by their part in the frame's first pass.
  { name: 'jars', parts: ['dome-weather'], named: true },
  { name: 'suns', parts: ['platforms', 'small-icons'], named: false },
] as const;
export type NearGroup = (typeof NEAR_ORDER)[number]['name'];

/**
 * How many lights the hour ring can enter this frame: one for each NOW mark and one runner, while the ring stands
 * (more than one hour staged). The ring's drawer (../small/index.ts) enters them by its own rule; this is the most.
 */
export function ringLightsAsked(objects: readonly WorldObject[]): number {
  const hours = objects.filter((object) => typeof object.values.hour === 'number').length;
  return hours > 1 ? objects.filter((object) => object.values.mark === true).length + 1 : 0;
}

export interface NearCount {
  /** The places light() carries. */
  places: number;
  /** For each group of the stated order: its share of the places this frame and how many of its lights had none. */
  groups: { name: NearGroup; named: boolean; places: number; dropped: number }[];
  /** The lights of named groups with no place: 0, or the order is broken. */
  namedDropped: number;
}

export interface NearBook {
  /** At a frame's start: the places each named group asks for. Clears every place when the shares change, and a named group's places always. */
  open(asked: Partial<Record<NearGroup, number>>): void;
  /** The uniforms a part's drawer is handed: its group's desk, or the real ones to read for a part of no group (in the dev server and the tests a face over them that stops by the part's name on a write). */
  deskOf(part: string | null): NearUniforms;
  count(): NearCount;
}

const AT = 4, COL = 3; // floats a place: centre and radius; colour

/** A list that reads and writes a group's share of the real places and holds the rest aside. */
function deskList(real: number[], aside: number[], size: number, share: () => { from: number; places: number }): number[] {
  const where = (key: string | symbol): number => (typeof key === 'string' && /^(0|[1-9]\d*)$/.test(key) ? Number(key) : -1);
  return new Proxy(aside, {
    get(target, key, receiver) {
      const i = where(key); if (i < 0 || i >= target.length) return Reflect.get(target, key, receiver);
      const s = share(), place = Math.floor(i / size);
      return place < s.places ? real[(s.from + place) * size + (i % size)] : target[i];
    },
    set(target, key, value, receiver) {
      const i = where(key); if (i < 0) return Reflect.set(target, key, value, receiver);
      if (i >= target.length) return true; // past the last place: nothing is written
      const s = share(), place = Math.floor(i / size);
      if (place < s.places) real[(s.from + place) * size + (i % size)] = value as number; else target[i] = value as number;
      return true;
    },
  });
}

/** The book of one pipeline: `real` is what light() reads (every material's uniforms). */
export function nearBook(real: NearUniforms): NearBook {
  const shares = NEAR_ORDER.map(() => ({ from: 0, places: 0 }));
  const aside = NEAR_ORDER.map(() => ({ at: new Array<number>(NEAR.count * AT).fill(0), col: new Array<number>(NEAR.count * COL).fill(0) }));
  const desks = NEAR_ORDER.map((_, g) => ({
    uGlowAt: { value: deskList(real.uGlowAt.value, aside[g].at, AT, () => shares[g]) },
    uGlowCol: { value: deskList(real.uGlowCol.value, aside[g].col, COL, () => shares[g]) },
  }) as NearUniforms);
  const dark = () => { real.uGlowAt.value.fill(0); real.uGlowCol.value.fill(0); };
  let opened = false;
  return {
    open(asked) {
      let left = NEAR.count, changed = !opened;
      NEAR_ORDER.forEach((group, g) => {
        const last = g === NEAR_ORDER.length - 1;
        const places = last ? left : Math.min(left, Math.max(0, Math.floor(asked[group.name] ?? 0)));
        const from = NEAR.count - left;
        if (shares[g].from !== from || shares[g].places !== places) changed = true;
        shares[g].from = from; shares[g].places = places; left -= places;
      });
      if (changed) dark(); // another split of the places: nothing of the old one stays lit
      // A named group's lights are the frame's own (the runner moves, the mark swells): its places are dark at every
      // frame's start, so what is drawn before its drawer enters them never reads the lights of the frame drawn
      // before (a frame's pixels are a formula of the frame alone: tests/twice-same.test.ts).
      NEAR_ORDER.forEach((group, g) => {
        if (!group.named) return;
        real.uGlowAt.value.fill(0, shares[g].from * AT, (shares[g].from + shares[g].places) * AT);
        real.uGlowCol.value.fill(0, shares[g].from * COL, (shares[g].from + shares[g].places) * COL);
      });
      for (const a of aside) { a.at.fill(0); a.col.fill(0); } // what was held aside is this frame's alone
      opened = true;
    },
    deskOf(part) {
      const g = NEAR_ORDER.findIndex((group) => (group.parts as readonly string[]).includes(part ?? ''));
      // A part of no group reads the real places and writes none. In the dev server and in every test it is handed a
      // face over them that stops by the part's name on a write (a drawer of no group that wrote here wrote over every
      // group's places; the lead's ruling of Dec 7, 2026, 5:35 PM MT). In the product the block is dropped at the build
      // (the pattern of src/core/config/index.ts, loadConfig) and the real ones are handed, as before.
      if (import.meta.env.DEV && g < 0) {
        const stop = { set(): boolean { throw new Error(`near: the part ${part} has no group in NEAR_ORDER and writes no light`); } };
        return { uGlowAt: { value: new Proxy(real.uGlowAt.value, stop) }, uGlowCol: { value: new Proxy(real.uGlowCol.value, stop) } } as NearUniforms;
      }
      return g < 0 ? real : desks[g];
    },
    count() {
      const groups = NEAR_ORDER.map((group, g) => {
        let dropped = 0;
        for (let place = shares[g].places; place < NEAR.count; place += 1) {
          const a = aside[g].at, c = aside[g].col;
          if (a[place * AT + 3] !== 0 || c[place * COL] !== 0 || c[place * COL + 1] !== 0 || c[place * COL + 2] !== 0) dropped += 1;
        }
        return { name: group.name, named: group.named, places: shares[g].places, dropped };
      });
      return { places: NEAR.count, groups, namedDropped: groups.filter((group) => group.named).reduce((sum, group) => sum + group.dropped, 0) };
    },
  };
}
