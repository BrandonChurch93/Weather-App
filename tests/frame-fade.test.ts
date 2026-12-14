// A reduced fade on the page (src/ui/frame/fade.ts; Q41; kit/spec/MOTION.md 9.2): the canvas is the blend of the
// picture held and the live one by the fade's share, and the page's parts go with it: both sides are drawn, the
// side left at 1 less the share and the side arrived at at the share, whichever the frame stands on. Read here at
// shares .25, .5 and .75.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { createStore, type StoreHost } from '../src/app/store';
import type { AppConfig } from '../src/core/config';
import { moveNow, moverOfMove, type MoveNow } from '../src/motion';
import { controlShares } from '../src/ui/frame/face';
import { fadeOther, fadeSides } from '../src/ui/frame/fade';
import { Frame } from '../src/ui/frame/Frame';
import { frameLayout } from '../src/ui/layout/layout';
import type { Values } from '../src/ui/screens/contract';
import { partShown } from '../src/ui/screens/shared/move';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const BEAT = 0.25; // of a bar
const [A, B] = ['#/?place=denver-co', '#/?place=nampa-id'];
const [NOW, TONIGHT] = ['#/', '#/tonight'];
const on = (hash: string) => parseAddress(hash, config);
const at = (hash: string) => ({ address: on(hash), layout: 'desktop' as const });
/** The move between two addresses, started on bar 8, at this many beats in. The reduced fade is 1 beat: the beats are its share. */
const moveAt = (from: string, to: string, beats: number, reducedMotion = true): MoveNow | null => moveNow(moverOfMove(at(from), at(to), 8, { reducedMotion }), 8 + beats * BEAT);

const valuesWith = (temp: string): Values =>
  ({
    get: (name: string) => (name === 'now.temp' ? { text: temp, spoken: temp } : name === 'now.condition' ? { text: 'Clear', spoken: 'Clear' } : undefined),
    count: (of: string) => (of === 'place' ? 2 : 0),
    ids: (of: string) => (of === 'place' ? ['denver-co', 'nampa-id'] : []),
    of: () => undefined,
    updated: () => ({ text: '6:12 PM', spoken: '6:12 PM' }),
    mode: 'showcase',
    state: null,
    instantMs: 1,
  }) as unknown as Values;
const [TEMP_A, TEMP_B] = ['73°', '41°'];
const [valuesA, valuesB] = [valuesWith(TEMP_A), valuesWith(TEMP_B)];
const SHARES = [0.25, 0.5, 0.75];

describe('the two sides of a reduced fade', () => {
  it('the side left is there at 1 less the share and the side arrived at at the share, from either address', () => {
    for (const share of SHARES) {
      const moving = moveAt(A, B, share);
      expect(moving?.move.name).toBe('reduced-fade');
      const left = fadeSides(moving, on(A)), arrived = fadeSides(moving, on(B));
      expect(left?.own).toBeCloseTo(1 - share, 9);
      expect(left?.other.place).toBe('nampa-id');
      expect(left?.otherShare).toBeCloseTo(share, 9);
      expect(arrived?.own).toBeCloseTo(share, 9);
      expect(arrived?.other.place).toBe('denver-co');
      expect(arrived?.otherShare).toBeCloseTo(1 - share, 9);
      // The two sides sum to 1 at every instant, which the screens' own halves do not (out, then in).
      expect(left!.own + left!.otherShare).toBeCloseTo(1, 9);
      // Restated by the keeper, Dec 14, 2026 (the lead's ruling D1826, term 3: "Reduced motion: one fade, no doubled words"): between two
      // places the screens' halves are the words' own (`dips`: the frame hands the screens the move and lays no share on them), asked by
      // a part's name; whoever asks with none gets 1, as a screen handed no move does.
      expect(left!.dips && arrived!.dips).toBe(true);
      expect(partShown(moving, on(A), 'hero') + partShown(moving, on(B), 'hero')).toBeLessThan(1);
      expect(partShown(moving, on(A)) + partShown(moving, on(B))).toBe(2);
    }
  });
  it('between two screens too; and there is none at the fade\'s ends, off the move, in full motion, or where the screens draw both ends alike', () => {
    expect(fadeOther(moveAt(NOW, TONIGHT, 0.25), on(NOW))?.route).toBe('tonight');
    expect(fadeOther(moveAt(NOW, TONIGHT, 0.75), on(TONIGHT))?.route).toBe('now');
    expect(fadeSides(moveAt(NOW, TONIGHT, 0), on(NOW))).toBeNull();
    expect(fadeSides(moveAt(NOW, TONIGHT, 1), on(TONIGHT))).toBeNull();
    expect(fadeSides(null, on(NOW))).toBeNull();
    expect(fadeSides(moveAt(NOW, TONIGHT, 0.5), on('#/wind'))).toBeNull();
    expect(fadeSides(moveAt(NOW, TONIGHT, 0.5, false), on(NOW))).toBeNull();
    expect(fadeSides(moveAt('#/map?layer=rain', '#/map?layer=wind', 0.5), on('#/map?layer=rain'))).toBeNull();
  });
  it('a control only one side has goes by that side\'s share; one both have stays whole', () => {
    const frame = frameLayout(1408, 792);
    for (const share of SHARES) {
      const moving = moveAt(NOW, TONIGHT, share);
      // Tonight has the Back pill and Now has none: it comes with Tonight, by the share.
      expect(controlShares(moving, on(TONIGHT), frame, fadeSides(moving, on(TONIGHT))!.own).backPill).toBeCloseTo(share, 9);
      // The tab pill's panel and the search field are no part of this: both sides have them.
      const between = moveAt('#/wind', '#/humidity', share);
      expect(controlShares(between, on('#/wind'), frame, fadeSides(between, on('#/wind'))!.own)).toEqual({ backPill: 1, bottomRow: 1 });
    }
  });
});

describe('the frame drawn in a reduced fade', () => {
  const host: StoreHost = { href: () => `http://host.test/${A}`, push: () => undefined, replace: () => undefined, listen: () => () => undefined };
  /** The page at this share, the frame standing on the address the move leaves until its half (as capture's `setMove` stands). */
  const drawn = (from: string, to: string, share: number, stands = share >= 0.5 ? to : from): string => {
    const moving = moveAt(from, to, share);
    const other = fadeOther(moving, on(stands));
    const valuesOf = (hash: string): Values => (on(hash).place === 'nampa-id' ? valuesB : valuesA);
    return renderToStaticMarkup(
      createElement(Frame, {
        W: 1408, H: 792, insets: { top: 0, right: 0, bottom: 0, left: 0 }, store: createStore(config, host, 'hash', '/'), values: valuesOf(stands), worldMinutes: 600, motionBars: 8 + share * BEAT, reducedMotion: true,
        moving, shown: on(stands), ...(other ? { other: { address: other, values: valuesOf(stands === from ? to : from) } } : {}),
      }),
    );
  };
  /** The opacity laid on the part that holds `text`: the last one written before it. */
  const shareOf = (page: string, text: string): number => {
    const before = page.slice(0, page.lastIndexOf(text));
    const part = before.slice(before.lastIndexOf('data-part='));
    const style = before.slice(before.lastIndexOf('<div', before.lastIndexOf('data-part=')));
    const found = /opacity:([\d.]+)/.exec(style.slice(0, style.indexOf('>') + 1));
    expect(part).not.toContain('opacity:0;');
    return found ? Number(found[1]) : 1;
  };

  /** How much of the part that holds `text` its own screen gives it (src/ui/screens/shared/move.tsx, the box inside the frame's): 1 where it says none. */
  const dipOf = (page: string, text: string): number => {
    const before = page.slice(0, page.lastIndexOf(text));
    const found = /data-shown="([\d.]+)"/.exec(before.slice(before.lastIndexOf('data-part=')));
    return found ? Number(found[1]) : 1;
  };
  const [out, back] = [(share: number) => Math.max(0, 1 - 2 * share), (share: number) => Math.max(0, 2 * share - 1)];

  // Restated by the keeper, Dec 14, 2026 (the lead's ruling D1826, term 3: "Reduced motion: one fade, no doubled words"). These two read
  // "both places' numbers are on the page, the one left at 1 less the share and the one arrived at at the share": two temperatures one over
  // the other through the whole fade (MEASURED on the live page, iPhone, Denver to Nampa: frames 5 to 112 of 115).
  it('at .25, .5 and .75 the two places\' numbers are never seen together: the one left is out over the first half, the one arrived at in over the second; the frame lays no share of its own on them', () => {
    for (const share of SHARES) {
      const page = drawn(A, B, share);
      // Both sides are drawn (the frame seat's line, Dec 14, 2026, 3:14 PM MT).
      expect(page).toContain(TEMP_A);
      expect(page).toContain(TEMP_B);
      expect(dipOf(page, TEMP_A)).toBeCloseTo(out(share), 6);
      expect(dipOf(page, TEMP_B)).toBeCloseTo(back(share), 6);
      expect(Math.min(dipOf(page, TEMP_A), dipOf(page, TEMP_B))).toBe(0);
      // The frame's own boxes are whole: the fade is the words' own.
      expect(shareOf(page, TEMP_A)).toBe(1);
      expect(shareOf(page, TEMP_B)).toBe(1);
      expect(page).toContain(`data-fade-own="${(share >= 0.5 ? share : 1 - share).toFixed(3)}"`);
    }
  });
  it('the picture is the same whichever side the frame stands on: the shares are the sides\', not the standing\'s', () => {
    for (const share of SHARES) {
      for (const stands of [A, B]) {
        const page = drawn(A, B, share, stands);
        expect(page).toContain(TEMP_A);
        expect(page).toContain(TEMP_B);
        expect(dipOf(page, TEMP_A)).toBeCloseTo(out(share), 6);
        expect(dipOf(page, TEMP_B)).toBeCloseTo(back(share), 6);
        // The other side lies under the one stood on, out of reach.
        expect(page).toContain(`data-move-other="${stands === A ? 'nampa-id' : 'denver-co'}"`);
      }
    }
  });
  it('at the fade\'s ends one side stands alone and whole', () => {
    const first = drawn(A, B, 0), last = drawn(A, B, 1);
    expect(first).toContain(TEMP_A);
    expect(first).not.toContain(TEMP_B);
    expect(first).not.toContain('data-move-other');
    expect(last).toContain(TEMP_B);
    expect(last).not.toContain(TEMP_A);
    expect(last).not.toContain('data-move-other');
  });
  it('between two screens the Back pill of the side that has one is on the page at that side\'s share, stood on or not', () => {
    for (const share of SHARES) {
      for (const stands of [NOW, TONIGHT]) {
        const page = drawn(NOW, TONIGHT, share, stands);
        const mark = stands === TONIGHT ? 'data-part="back-pill"' : 'data-other-part="back-pill"';
        expect(page).toContain(mark);
        const open = page.slice(page.lastIndexOf('<div', page.indexOf(mark)), page.indexOf(mark));
        expect(Number(/opacity:([\d.]+)/.exec(open)?.[1] ?? 1)).toBeCloseTo(share, 6);
      }
    }
  });
});
