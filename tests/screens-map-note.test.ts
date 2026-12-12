// The Map's note of `source-down` (kit/spec/SCREENS.md R49: "A note of `source-down` on the Map is the last line of the
// headline block"; kit/spec/DATA.md 12.1: "Warnings unavailable", "Radar unavailable", "Rain map unavailable"). The
// frame handed the note (src/ui/frame/states.ts) and the Map drew none, so a visitor was never told that a source
// was down (DATA's line of 6:36 PM MT, Dec 11, 2026, measured on a Live page with the warnings failing).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { stateView } from '../src/ui/frame/states';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import { chipRoom, mapBlockPlaces, MAP_LINE_PITCH, mapNoteTop } from '../src/ui/screens/group3/chipRoom';
import { MAP_PLACES } from '../src/ui/screens/group3/mapPlaces';
import { TYPE_ROLES } from '../src/ui/type/roles';
import map from '../src/ui/screens/map';
import { copy } from '../src/ui/copy';
import { fromDisk } from './dataSet';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
const SIZES = ['desktop', 'ipad', 'iphone'] as const;
const never = () => undefined;
const ROOT = join(__dirname, '..');
const json = (file: string) => fromDisk(join(ROOT, file));
const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);

function props(values: Values, size: readonly [number, number], step: number, note: string | null): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { route: 'map', place: 'denver-co', layer: 'rain', view: null, step, recorded: null, kind: null, time: null },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: note === null ? null : 'source-down', words: [], slot: null, note, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const block = (given: ScreenProps): string => renderToStaticMarkup(map.parts(given).find((part) => part.name === 'headline')!.content as never);
const lastWords = (markup: string): string => {
  const all = [...markup.matchAll(/>([^<>]+)</g)].map((m) => m[1]!.trim()).filter((one) => one !== '');
  return all[all.length - 1] ?? '';
};

describe('the Map says which source is down', () => {
  const values = new Map<number, Values>();
  beforeAll(async () => {
    const config = loadConfig();
    for (const step of [0, 3]) {
      const address = parseAddress(`/map?mode=capture&place=denver-co&layer=rain&step=${step}`, config);
      const source = createSource(config, address, { places: () => json('data/places/places.json'), shipped: json, sameOrigin: json, sameOriginBytes: bytes, shippedBytes: bytes } as never);
      await source.load(address);
      values.set(step, source.values(address, Date.parse(config.showcase.moment)) as unknown as Values);
    }
  });

  it('the note is the last line of the headline block, on three sizes, under the line at NOW and under the stamp at a step', () => {
    for (const size of SIZES) for (const step of [0, 3]) for (const note of [copy.dataNote.warningsUnavailable, copy.dataNote.radarUnavailable, copy.dataNote.rainMapUnavailable]) {
      const markup = block(props(values.get(step)!, FRAMES[size], step, note));
      const where = `${size} step ${step} ${note}`;
      expect(markup, where).toContain(`data-state-note="">${note}</span>`);
      expect(lastWords(markup), where).toBe(note);
      // Once, and in body type.
      expect(markup.split('data-state-note').length - 1, where).toBe(1);
    }
  });

  it('with no note the block is as it was: no note is drawn', () => {
    for (const size of SIZES) for (const step of [0, 3]) expect(block(props(values.get(step)!, FRAMES[size], step, null)), `${size} ${step}`).not.toContain('data-state-note');
  });

  it('on Desktop and iPad it stands one row under the last line the block holds', () => {
    for (const layout of ['desktop', 'ipad'] as const) {
      const at = MAP_PLACES[layout].headline;
      expect(mapNoteTop(layout, { headline: 'Storms over Atlanta.', line: 'Thunderstorms until 11 PM EDT.' })).toBeGreaterThan(at.line + 15);
      expect(mapNoteTop(layout, { headline: 'Storms over Atlanta.' })).toBe(at.line);
      expect(mapNoteTop(layout, {})).toBe(at.headline);
      // Inside the frame, above its foot's margin.
      const frame = frameLayout(FRAMES[layout][0], FRAMES[layout][1]);
      const lowest = at.top + mapNoteTop(layout, { headline: 'a', line: 'b' }) + 15;
      expect(lowest, layout).toBeLessThan(frame.H / frame.s - 20);
    }
  });

  it('the chips keep clear of the note: the headline block they keep out of is larger by it', () => {
    for (const size of SIZES) for (const step of [0, 3]) {
      const frame = frameLayout(FRAMES[size][0], FRAMES[size][1]);
      const words = { title: 'United States', date: 'Thursday, June 18', stamp: 'NOW · 7:42 PM', ...(step === 0 ? { headline: 'Storms over Atlanta.', line: 'Thunderstorms until 11 PM EDT.' } : {}) };
      const without = chipRoom(frame, words).keepOut;
      const withNote = chipRoom(frame, { ...words, note: copy.dataNote.warningsUnavailable }).keepOut;
      expect(withNote.length).toBe(without.length);
      const grew = withNote.filter((box, at) => box.height > without[at]!.height);
      expect(grew.length, `${size} step ${step}`).toBe(1);
      // No chip of the screen stands on the block that holds the note.
      const given = props(values.get(step)!, FRAMES[size], step, copy.dataNote.warningsUnavailable);
      const parts = map.parts(given);
      expect(parts.filter((part) => part.name.startsWith('chip:')).length, `${size} step ${step}`).toBeGreaterThan(1);
    }
  });

  it('the frame hands the Map the note of the source that is down', () => {
    for (const [down, words] of [['warnings', copy.dataNote.warningsUnavailable], ['radar', copy.dataNote.radarUnavailable], ['rain-map', copy.dataNote.rainMapUnavailable]] as const) {
      const base = values.get(0)!;
      const view = stateView({ route: 'map', state: 'source-down' } as never, { ...base, get: base.get, count: base.count, ids: base.ids, state: 'source-down', down } as never);
      expect(view.note, down).toBe(words);
    }
  });
  it('on a phone the legend stands under the block: with the line and the note it goes down by the note\'s row, and the note is not drawn under the legend', () => {
    // Read on the page at 393x852, Dec 11, 2026, 8:59 PM MT: the legend's bar lay across "Radar unavailable".
    const phone = frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 });
    const line = 'Moving east at 18 mph. Rain ends in Denver by 10 PM.';
    const row = TYPE_ROLES.body.size.iphone * MAP_LINE_PITCH;
    expect(mapBlockPlaces(phone, { line }).legend.y).toBe(232);
    expect(mapBlockPlaces(phone, { line, note: copy.dataNote.radarUnavailable }).legend.y).toBeCloseTo(232 + row, 6);
    // With no line the note stands in the line's own room: the legend keeps its place.
    expect(mapBlockPlaces(phone, { note: copy.dataNote.radarUnavailable }).legend.y).toBe(232);
    // Desktop and iPad: the legend is not under the block; it does not move.
    for (const size of ['desktop', 'ipad'] as const) {
      const frame = frameLayout(FRAMES[size][0], FRAMES[size][1]);
      expect(mapBlockPlaces(frame, { line, note: copy.dataNote.radarUnavailable }).legend.y).toBe(mapBlockPlaces(frame, { line }).legend.y);
    }
  });
});
