// The saved places' three acts as a visitor does them (kit/spec/SCREENS.md 4, R13, R33, R34, R35): the word
// "Edit", the remove buttons, the keys of a cell, and the pill "Add" on Now, pressed here against a fake of
// the value source's `savedPlaces(act)`. The frame's `Press` is replaced by one that keeps what it was given,
// so a button is pressed by calling its `onPress`, and each press is followed by a fresh drawing.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createElement, Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const kept = vi.hoisted(() => ({ presses: [] as { part?: string; spoken?: string; onPress: () => void }[] }));
vi.mock('../src/ui/controls/Press', async () => {
  const react = await import('react');
  return {
    Press: (given: { part?: string; spoken?: string; onPress: () => void; children?: ReactNode }) => {
      kept.presses.push(given);
      return react.createElement('button', { 'data-control': given.part, 'aria-label': given.spoken }, given.children);
    },
  };
});

import { copy } from '../src/ui/copy';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { SavedPlacesAct, ScreenDefinition, ScreenProps, Values } from '../src/ui/screens/contract';
import now from '../src/ui/screens/now';
import { HERE } from '../src/data/load';
import { addShows, HERE_ID, savedFull } from '../src/ui/screens/now/desktop';
import places, { editKey } from '../src/ui/screens/places';
import { diskSet, SHOWCASE } from './dataSet';

/** DATA.md 9.4 as the store will carry it: save to the end, at most twelve; remove; move to an index. True when the list changed. */
function fakeSource(start: readonly string[]) {
  let saved = [...start];
  const acts: SavedPlacesAct[] = [];
  return {
    acts,
    saved: () => saved,
    savedPlaces(act: SavedPlacesAct): boolean {
      acts.push(act);
      const was = saved.join();
      if (act.act === 'save') saved = saved.includes(act.place) || saved.length >= 12 ? saved : [...saved, act.place];
      else if (act.act === 'remove') saved = saved.filter((id) => id !== act.place);
      else if (saved.includes(act.place)) {
        const rest = saved.filter((id) => id !== act.place);
        rest.splice(Math.min(act.index, rest.length), 0, act.place);
        saved = rest;
      }
      return saved.join() !== was;
    },
  };
}
type Source = ReturnType<typeof fakeSource>;

let set: ReturnType<typeof setValues>;
beforeAll(async () => {
  set = setValues(await diskSet(SHOWCASE), 'showcase');
});

/** The showcase day's values for a place, with the saved list the fake source holds. A saved place the day has no values for borrows Nampa's. */
function valuesFor(place: string, source: Source): Values {
  const base = screenValues(set, place) as unknown as Values;
  const day = (id: string): Values => screenValues(set, id) as unknown as Values;
  const of = (id: string): Values | undefined => (set.places.some((one) => one.id === id) ? day(id) : source.saved().includes(id) ? day('nampa-id') : undefined);
  return { ...base, get: (name) => base.get(name), count: (what) => (what === 'place' ? source.saved().length : base.count(what)), ids: (what) => (what === 'place' ? source.saved() : base.ids(what)), of } as Values;
}

const went: unknown[][] = [];
/** Places' edit state as the frame keeps it in the address (D86): `nav.setEditing` writes it, `address.editing` reads it. */
let editingNow = false;
function propsFor(route: string, place: string, source: Source, bars = 0): ScreenProps {
  const act = (given: SavedPlacesAct): void => void source.savedPlaces(given);
  const nav = {
      go: (...a: unknown[]) => went.push(['go', ...a]),
      selectPlace: (place: string) => went.push(['go', 'now', { place }]),
    set: (...a: unknown[]) => went.push(['set', ...a]),
    back() {},
    openSearch() {},
    closeSearch() {},
    askLocation() {},
    href: () => '',
    savePlace: (id: string) => act({ act: 'save', place: id }),
    removePlace: (id: string) => act({ act: 'remove', place: id }),
    movePlace: (id: string, index: number) => act({ act: 'move', place: id, index }),
    setEditing: (to: boolean) => { if (route === 'places') editingNow = to; },
  };
  return {
    frame: frameLayout(1408, 792),
    address: { route, mode: 'live', data: 'showcase', state: null, place, q: '', page: 1, editing: route === 'places' && editingNow },
    nav,
    values: valuesFor(place, source),
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: bars, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}

/** Draws a screen and gives its text and the buttons it drew. */
function draw(screen: ScreenDefinition, props: ScreenProps) {
  kept.presses.length = 0;
  const parts = screen.parts(props);
  const html = renderToStaticMarkup(createElement(Fragment, null, ...parts.map((part) => createElement('div', { key: part.name, 'data-part': part.name }, part.content))));
  const presses = [...kept.presses];
  return {
    html,
    text: html.replace(/<[^>]+>/g, '|').replace(/\|+/g, '|'),
    names: parts.map((part) => part.name),
    controls: presses.map((one) => one.part ?? ''),
    press(part: string): void {
      const found = presses.find((one) => one.part === part);
      if (!found) throw new Error(`no button "${part}" among ${presses.map((one) => one.part).join(', ')}`);
      found.onPress();
    },
    spoken: (part: string) => presses.find((one) => one.part === part)?.spoken,
  };
}

const FIVE = ['denver-co', 'nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny'];
const removes = (controls: string[]) => controls.filter((part) => part.startsWith('remove:'));

describe('Places, the edit state pressed (R35)', () => {
  it('Edit shows a remove button on every cell but the current place; a press removes that place; Done ends it', () => {
    const source = fakeSource(FIVE);
    let page = draw(places, propsFor('places', 'denver-co', source));
    expect(page.text).toContain(`|${copy.action.edit}|`);
    expect(removes(page.controls)).toEqual([]);

    page.press('edit');
    page = draw(places, propsFor('places', 'denver-co', source));
    expect(page.text).toContain(`|${copy.action.done}|`);
    expect(page.text).not.toContain(`|${copy.action.edit}|`);
    expect(removes(page.controls)).toEqual(['remove:nampa-id', 'remove:seattle-wa', 'remove:atlanta-ga', 'remove:new-york-ny']);
    expect(page.spoken('remove:nampa-id')).toBe(copy.readAloud.removePlace('Nampa'));
    expect(page.spoken('remove:nampa-id')).toBe('Remove Nampa');
    expect(page.names).toContain('cell:nampa-id');

    page.press('remove:nampa-id');
    expect(source.acts).toEqual([{ act: 'remove', place: 'nampa-id' }]);
    expect(source.saved()).toEqual(['denver-co', 'seattle-wa', 'atlanta-ga', 'new-york-ny']);
    page = draw(places, propsFor('places', 'denver-co', source));
    expect(page.names).not.toContain('cell:nampa-id');
    expect(page.text).not.toContain('|Nampa|');
    expect(removes(page.controls)).toEqual(['remove:seattle-wa', 'remove:atlanta-ga', 'remove:new-york-ny']);
    expect(page.text).toContain(`|${copy.action.done}|`);

    page.press('edit');
    page = draw(places, propsFor('places', 'denver-co', source));
    expect(page.text).toContain(`|${copy.action.edit}|`);
    expect(removes(page.controls)).toEqual([]);
    expect(page.names).toContain('cell:seattle-wa');
    expect(source.acts.length).toBe(1);
  });

  it('the keys of a cell: Delete removes it, Alt with Left or Right moves it one place, never the current place and never before it', () => {
    expect(editKey('Delete', false, 'seattle-wa', FIVE, 1)).toEqual({ act: 'remove' });
    expect(editKey('Delete', false, 'denver-co', FIVE, 1)).toBeNull();
    expect(editKey('ArrowRight', true, 'seattle-wa', FIVE, 1)).toEqual({ act: 'move', index: 3 });
    expect(editKey('ArrowLeft', true, 'seattle-wa', FIVE, 1)).toEqual({ act: 'move', index: 1 });
    expect(editKey('ArrowLeft', true, 'nampa-id', FIVE, 1)).toBe('none');
    expect(editKey('ArrowLeft', true, 'nampa-id', FIVE, 0)).toEqual({ act: 'move', index: 0 });
    expect(editKey('ArrowRight', true, 'new-york-ny', FIVE, 1)).toBe('none');
    expect(editKey('ArrowRight', true, 'denver-co', FIVE, 1)).toBeNull();
    expect(editKey('ArrowRight', false, 'seattle-wa', FIVE, 1)).toBeNull();
    expect(editKey('Enter', false, 'seattle-wa', FIVE, 1)).toBeNull();
    expect(editKey('Delete', false, 'boise-id', FIVE, 1)).toBeNull();
    // Carried out by the source: Seattle one place on, and the cells are drawn in the new order.
    const source = fakeSource(FIVE);
    const asked = editKey('ArrowRight', true, 'seattle-wa', source.saved(), 1);
    const props = propsFor('places', 'denver-co', source);
    if (asked !== null && asked !== 'none' && asked.act === 'move') props.nav.movePlace('seattle-wa', asked.index);
    expect(source.saved()).toEqual(['denver-co', 'nampa-id', 'atlanta-ga', 'seattle-wa', 'new-york-ny']);
    const cells = draw(places, propsFor('places', 'denver-co', source)).names.filter((name) => name.startsWith('cell:'));
    expect(cells).toEqual(['cell:denver-co', 'cell:nampa-id', 'cell:atlanta-ga', 'cell:seattle-wa', 'cell:new-york-ny']);
  });
});

describe('Now, the pill "Add" pressed (R13, R34)', () => {
  const twelve = [...FIVE, 'boise-id', 'austin-tx', 'miami-fl', 'chicago-il', 'phoenix-az', 'portland-or', 'omaha-ne'];

  it('a place neither current nor saved offers Add; a press saves it, "Added" stands for 2 beats and leaves', () => {
    const source = fakeSource(FIVE);
    let page = draw(now, propsFor('now', 'seatac-wa', source, 10));
    expect(page.controls).toContain('add');
    expect(page.text).toContain(`|${copy.action.add}|`);

    page.press('add');
    expect(source.acts).toEqual([{ act: 'save', place: 'seatac-wa' }]);
    expect(source.saved()).toEqual([...FIVE, 'seatac-wa']);
    page = draw(now, propsFor('now', 'seatac-wa', source, 10.1));
    expect(page.controls).not.toContain('add');
    expect(page.html).toContain('data-add="added"');
    expect(page.text).toContain(`|${copy.action.added}|`);
    page = draw(now, propsFor('now', 'seatac-wa', source, 10.49));
    expect(page.html).toContain('data-add="added"');
    page = draw(now, propsFor('now', 'seatac-wa', source, 10.5));
    expect(page.html).not.toContain('data-add=');
    expect(page.controls).not.toContain('add');
    expect(page.text).not.toContain(`|${copy.action.added}|`);
    // A saved place and the current place offer nothing.
    expect(draw(now, propsFor('now', 'nampa-id', source, 20)).controls).not.toContain('add');
    expect(draw(now, propsFor('now', 'denver-co', source, 20)).controls).not.toContain('add');
  });

  it('with twelve places saved the thirteenth is refused: nothing is saved and the line of R34 stands where "Added" would, for 2 beats', () => {
    const source = fakeSource(twelve);
    expect(source.saved().length).toBe(12);
    let page = draw(now, propsFor('now', 'seatac-wa', source, 30));
    expect(page.controls).toContain('add');

    page.press('add');
    expect(source.acts).toEqual([]);
    expect(source.saved()).toEqual(twelve);
    page = draw(now, propsFor('now', 'seatac-wa', source, 30.25));
    expect(page.html).toContain('data-add="refused"');
    expect(page.text).toContain('|Twelve places is the limit. Remove one first.|');
    expect(page.text).toContain(`|${copy.placesLimit}|`);
    expect(page.text).not.toContain(`|${copy.action.added}|`);
    expect(page.controls).not.toContain('add');
    page = draw(now, propsFor('now', 'seatac-wa', source, 30.5));
    expect(page.html).not.toContain('data-add=');
    expect(page.controls).toContain('add');
    // Another place in view meanwhile shows neither line.
    expect(draw(now, propsFor('now', 'nampa-id', source, 30.25)).html).not.toContain('data-add=');
  });

  it('what stands after the place name, by the tap, the place and the time', () => {
    expect(addShows(null, 'seatac-wa', 0, true)).toBe('add');
    expect(addShows(null, 'nampa-id', 0, false)).toBeNull();
    expect(addShows({ place: 'seatac-wa', bars: 4, refused: false }, 'seatac-wa', 4.2, false)).toBe('added');
    expect(addShows({ place: 'seatac-wa', bars: 4, refused: true }, 'seatac-wa', 4.2, true)).toBe('refused');
    expect(addShows({ place: 'seatac-wa', bars: 4, refused: false }, 'seatac-wa', 4.5, false)).toBeNull();
    expect(addShows({ place: 'seatac-wa', bars: 4, refused: false }, 'boise-id', 4.2, true)).toBe('add');
    // Motion time set back (the film, a capture): an old tap shows nothing.
    expect(addShows({ place: 'seatac-wa', bars: 4, refused: false }, 'seatac-wa', 2, true)).toBe('add');
  });

  it('the current location stands in the list and is not one of the twelve (D123)', () => {
    expect(HERE_ID).toBe(HERE);
    const twelve = Array.from({ length: 12 }, (_, i) => `place-${i}`);
    expect(savedFull(twelve)).toBe(true);
    expect(savedFull(twelve.slice(1))).toBe(false);
    expect(savedFull([HERE, ...twelve.slice(1)])).toBe(false);
    expect(savedFull([HERE, ...twelve])).toBe(true);
  });
});
