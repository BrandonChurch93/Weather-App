// The Map's chips at a change of layer (tab to tab). The face turns to the new layer at the move's half
// (src/app/settings.ts `MOVE_HALF`). Before, the chips of the layer left stood one frame and were gone the next: a
// chip's glass changed its width in one frame and a chip only one of the two layers has came or went in one frame
// (the type seat's find, Dec 11, 2026). Now, in the quarter beat after the turn, they cross as at a step of the
// time bar (MOTION 8.2, City chips): what stood after the name crosses inside a chip that stays, a chip that comes
// or goes fades whole; from a quarter beat after the turn, before the turn, and with no move, nothing differs.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { MOVE_HALF } from '../src/app/settings';
import { FACE_TURNS_AT_SHARE } from '../src/capture/settings';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { MOVES } from '../src/motion/moves';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import { CHIP_CROSS_BEATS, CHIP_TURN_SHARE, mapLayerAlone } from '../src/ui/screens/group3/chips';
import map from '../src/ui/screens/map';
import { fromDisk } from './dataSet';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
const SIZES = ['desktop', 'ipad', 'iphone'] as const;
const LAYERS = ['rain', 'temperature', 'wind', 'cloud'] as const;
const never = () => undefined;
const ROOT = join(__dirname, '..');
const json = (file: string) => fromDisk(join(ROOT, file));
const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
const LENGTH = MOVES['tab-to-tab'].lengthBeats;
const TURN = LENGTH * CHIP_TURN_SHARE;

const address = (layer: string, step = 0) => ({ route: 'map', place: 'denver-co', layer, view: null, step, recorded: null, kind: null, time: null });

/** The Map on `layer`; with `from` and `beat` it is that far into the move from the layer `from`, the face showing `layer`. */
function props(values: Values, size: readonly [number, number], layer: string, from?: string, beat = 0, name = 'tab-to-tab'): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: address(layer),
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    move: from === undefined ? null : { from: address(from), to: address(layer), move: { ...MOVES['tab-to-tab'], name }, state: { beat, share: beat / LENGTH, running: true, done: false, travels: [] } },
  } as unknown as ScreenProps;
}

/** The values of the Map on a layer, as the page has them: a city's `condition` is the note of the layer of the address. */
async function valuesAt(layer: string): Promise<Values> {
  const config = loadConfig();
  const at = parseAddress(`/map?mode=capture&place=denver-co&layer=${layer}&step=0`, config);
  const source = createSource(config, at, { places: () => json('data/places/places.json'), shipped: json, sameOrigin: json, sameOriginBytes: bytes, shippedBytes: bytes } as never);
  await source.load(at);
  return source.values(at, Date.parse(config.showcase.moment)) as unknown as Values;
}

function drawn(given: ScreenProps) {
  const parts = map.parts(given);
  const chips = new Map(parts.filter((part) => part.name.startsWith('chip:')).map((part) => [part.name.slice(5), renderToStaticMarkup(part.content as never)]));
  const leaving = new Map(parts.filter((part) => part.name.startsWith('own:chip-leaving:')).map((part) => [part.name.slice(17), renderToStaticMarkup(part.content as never)]));
  return { chips, leaving };
}
const text = (markup: string): string => markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const crossOf = (markup: string): number | null => { const m = /data-chip-cross="([0-9.]+)"/.exec(markup); return m ? Number(m[1]) : null; };
const fadeOf = (markup: string): number | null => { const m = /data-chip-fade="([0-9.]+)"/.exec(markup); return m ? Number(m[1]) : null; };

describe('the turn of the face', () => {
  it('is one number in the app, the capture and the chips', () => {
    expect(CHIP_TURN_SHARE).toBe(MOVE_HALF);
    expect(CHIP_TURN_SHARE).toBe(FACE_TURNS_AT_SHARE);
  });
  it('a change of layer alone: the Map to the Map, another layer, all else the same', () => {
    expect(mapLayerAlone(address('rain'), address('wind'))).toBe(true);
    expect(mapLayerAlone(address('rain'), address('rain'))).toBe(false);
    expect(mapLayerAlone(address('rain'), address('wind', 2))).toBe(false);
    expect(mapLayerAlone(address('rain'), { ...address('wind'), place: 'miami-fl' })).toBe(false);
    expect(mapLayerAlone(address('rain'), { ...address('wind'), view: '40,-100,20' })).toBe(false);
    expect(mapLayerAlone({ ...address('rain'), route: 'now' }, address('wind'))).toBe(false);
  });
});

describe('a change of layer on the showcase day', () => {
  const all: Record<string, Values> = {};
  beforeAll(async () => { for (const layer of LAYERS) all[layer] = await valuesAt(layer); });

  it('the values of one layer hand those of another: the place in view reads its own note on each', () => {
    const note = (values: Values | undefined) => values?.get('city[denver-co].condition')?.text;
    expect(note(all.rain)).toBe('Light rain');
    expect(note(all.temperature)).not.toBe('Light rain');
    expect(note(all.temperature!.layer?.('rain'))).toBe('Light rain');
    expect(note(all.rain!.layer?.('temperature'))).toBe(note(all.temperature));
    expect(note(all.cloud!.layer?.('wind'))).toBe(note(all.wind));
  });

  it('Rain to Temperature: the chip of the place in view crosses from "Light rain" to "Feels like 62 degrees"', () => {
    const turn = drawn(props(all.temperature, FRAMES.desktop, 'temperature', 'rain', TURN + CHIP_CROSS_BEATS / 4));
    const denver = turn.chips.get('denver-co') ?? '';
    expect(crossOf(denver)).toBeCloseTo(0.25, 6);
    expect(/data-chip-tail="now".*Feels like 62/.test(denver)).toBe(true);
    expect(/data-chip-tail="was".*Light rain/.test(denver)).toBe(true);
  });

  it('on the frame of the turn every chip that stays still reads the layer left; chips of one layer alone fade whole', () => {
    let crossed = 0, came = 0, went = 0, turned = 0;
    for (const size of SIZES) for (const from of LAYERS) for (const to of LAYERS) {
      if (from === to) continue;
      const before = drawn(props(all[from], FRAMES[size], from));
      const rest = drawn(props(all[to], FRAMES[size], to));
      const turn = drawn(props(all[to], FRAMES[size], to, from, TURN));
      // The chips that stand are the new layer's own, each at its own place.
      expect([...turn.chips.keys()]).toEqual([...rest.chips.keys()]);
      for (const [id, markup] of turn.chips) {
        const old = before.chips.get(id);
        if (crossOf(markup) !== null) {
          // A chip that stays and whose words differ: at share 0 the new words are not seen yet, the old stand under them.
          crossed += 1;
          expect(crossOf(markup), `${size} ${from} ${to} ${id}`).toBe(0);
          expect(old, `${size} ${from} ${to} ${id}`).toBeDefined();
        } else if (fadeOf(markup) !== null) {
          // A chip the layer left did not have on this side: it comes by a fade, from nothing.
          came += 1;
          expect(fadeOf(markup), `${size} ${from} ${to} ${id}`).toBe(0);
        } else if (/data-chip-label-fade="0"/.test(markup)) {
          // A chip whose label stands on the other side on the new layer: its dot stays, its new label is not seen yet, and the
          // label of the layer left stands whole under it with no dot of its own (chips.tsx, sideTurnLabel).
          turned += 1;
          expect(turn.leaving.get(id), `${size} ${from} ${to} ${id}`).toBeDefined();
          expect(turn.leaving.get(id)!, `${size} ${from} ${to} ${id}`).toMatch(/visibility:hidden[^>]*data-chip-dot/);
          expect(turn.leaving.get(id)!, `${size} ${from} ${to} ${id}`).not.toContain('data-chip-label-fade');
          expect(text(turn.leaving.get(id)!), `${size} ${from} ${to} ${id}`).toBe(text(old ?? ''));
        } else {
          // Same city, same side, same words: nothing to cross.
          expect(text(markup), `${size} ${from} ${to} ${id}`).toBe(text(old ?? ''));
        }
      }
      // A chip the new layer does not have on that side goes by the fade, whole on the frame of the turn.
      for (const [id, markup] of turn.leaving) {
        went += 1;
        expect(before.chips.has(id), `${size} ${from} ${to} ${id}`).toBe(true);
        expect(fadeOf(markup), `${size} ${from} ${to} ${id} leaving`).toBeNull();
      }
    }
    expect(crossed).toBeGreaterThan(30);
    expect(came + went).toBeGreaterThan(0);
    // New York on iPad from Rain to Wind is one such label.
    expect(turned).toBeGreaterThan(0);
  });

  it('Rain to Temperature: the storm chip turns into the city chip in its own glass; the leader eases and fades, the dots cross', () => {
    const turnOf = (markup: string): number | null => { const m = /data-chip-turn="([0-9.]+)"/.exec(markup); return m ? Number(m[1]) : null; };
    const leadOf = (markup: string): number => Number(/<span style="[^"]*?width:([0-9.]+)px[^"]*"[^>]*data-chip-leader=""/.exec(markup)?.[1] ?? NaN);
    const at = (beat: number) => drawn(props(all.temperature, FRAMES.desktop, 'temperature', 'rain', beat));
    const first = at(TURN), half = at(TURN + CHIP_CROSS_BEATS / 2), late = at(TURN + CHIP_CROSS_BEATS);
    const storm = drawn(props(all.rain, FRAMES.desktop, 'rain')).chips.get('atlanta-ga') ?? '';
    // One chip all the way: nothing of Atlanta leaves or comes whole.
    for (const one of [first, half, late]) expect(one.leaving.has('atlanta-ga')).toBe(false);
    const a0 = first.chips.get('atlanta-ga') ?? '', a1 = half.chips.get('atlanta-ga') ?? '', a2 = late.chips.get('atlanta-ga') ?? '';
    expect(/data-chip-kind="storm"/.test(storm)).toBe(true);
    expect(/data-chip-kind="plain"/.test(a0)).toBe(true);
    expect(turnOf(a0)).toBe(0);
    expect(turnOf(a1)).toBeCloseTo(0.5, 6);
    expect(turnOf(a2)).toBeNull();
    // On the frame of the turn the leader is as long as the storm chip's was, so the label has not moved.
    expect(leadOf(a0)).toBeCloseTo(leadOf(storm), 6);
    expect(leadOf(a1)).toBeLessThan(leadOf(a0));
    expect(leadOf(a1)).toBeGreaterThan(Number(/<span style="[^"]*?width:([0-9.]+)px;height:0/.exec(a2)?.[1] ?? NaN));
    // The dot of the look left stands over the new one and goes.
    expect(/data-chip-dot-left=""/.test(a0)).toBe(true);
    expect(/data-chip-dot-left=""/.test(a2)).toBe(false);
    expect(fadeOf(a1)).toBeNull();
  });

  it('half way through the quarter beat the cross stands at a half', () => {
    const half = drawn(props(all['temperature'], FRAMES.desktop, 'temperature', 'rain', TURN + CHIP_CROSS_BEATS / 2));
    const shares = [...half.chips.values()].map(crossOf).filter((one): one is number => one !== null);
    expect(shares.length).toBeGreaterThan(0);
    for (const share of shares) expect(share).toBeCloseTo(0.5, 6);
    for (const markup of half.leaving.values()) expect(fadeOf(markup)).toBeCloseTo(0.5, 6);
  });

  it('from a quarter beat after the turn, before the turn, in a reduced fade and with no move the chips are as at rest', () => {
    for (const size of SIZES) for (const [from, to] of [['rain', 'temperature'], ['wind', 'rain'], ['cloud', 'wind']] as const) {
      const rest = drawn(props(all[to], FRAMES[size], to));
      for (const beat of [TURN + CHIP_CROSS_BEATS, TURN + 0.5, LENGTH]) {
        const late = drawn(props(all[to], FRAMES[size], to, from, beat));
        expect([...late.chips.entries()]).toEqual([...rest.chips.entries()]);
        expect(late.leaving.size).toBe(0);
      }
      const reduced = drawn(props(all[to], FRAMES[size], to, from, TURN, 'reduced-fade'));
      expect([...reduced.chips.entries()]).toEqual([...rest.chips.entries()]);
      // Before the turn the face shows the layer left: its chips as at rest.
      const early = map.parts({ ...props(all[from], FRAMES[size], from), move: { from: address(from), to: address(to), move: MOVES['tab-to-tab'], state: { beat: TURN - 0.01, share: (TURN - 0.01) / LENGTH, running: true, done: false, travels: [] } } } as unknown as ScreenProps);
      const still = map.parts(props(all[from], FRAMES[size], from));
      const chipsOf = (parts: ReturnType<typeof map.parts>): string[] => parts.filter((part) => /chip/.test(part.name)).map((part) => part.name + renderToStaticMarkup(part.content as never));
      expect(chipsOf(early)).toEqual(chipsOf(still));
    }
  });
});
