// The shared controls in their true places (kit/spec/SCREENS.md 3).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BackPill, CARET, clearShown, FIELD_TEXT, fieldPaddingRight, fieldText, SearchField, TabPill } from '../src/ui/controls/Controls';
import { FIELD_PLACES, fieldLift } from '../src/ui/controls/places';
import { controlName, copy } from '../src/ui/copy';
import { controlPlaces, CONTROL } from '../src/ui/controls/places';
import { FocusShown, LookShown, nearestControl, Press } from '../src/ui/controls/Press';
import { statusClock } from '../src/ui/frame/Frame';
import { frameLayout } from '../src/ui/layout/layout';
import { placeStyle } from '../src/ui/frame/PartView';
import { typeClass } from '../src/ui/type';

const desktop = frameLayout(1408, 792);
const ipad = frameLayout(1194, 834);
const iphone = frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 });

describe('the tab pill', () => {
  it('Desktop and iPad: top centre, top edge at the margin, 44 px tall', () => {
    expect(controlPlaces(desktop, 'now', false).tabPill).toMatchObject({ x: 704, y: 50, height: 44, centred: true });
    expect(controlPlaces(ipad, 'map', false).tabPill).toMatchObject({ x: 597, y: 44, height: 44, centred: true });
  });
  it('iPhone: bottom centre, bottom edge 22 px above the bottom edge, on every phone', () => {
    const pill = controlPlaces(iphone, 'now', false).tabPill!;
    expect(pill.y + pill.height).toBe(852 - 22);
    expect(pill.x).toBe(196.5);
    const small = controlPlaces(frameLayout(360, 640, { top: 24, right: 0, bottom: 0, left: 0 }), 'now', false).tabPill!;
    expect(small.y + small.height).toBe(640 - 22);
    const upright = controlPlaces(frameLayout(834, 1194), 'now', false).tabPill!;
    expect(upright.y + upright.height).toBe(1194 - 22);
  });
  it('is hidden only under the Warning sheet on iPhone and on the iPhone Search screen', () => {
    expect(controlPlaces(iphone, 'warning', true).tabPill).toBeNull();
    expect(controlPlaces(iphone, 'search', false).tabPill).toBeNull();
    for (const route of ['now', 'tonight', 'wind', 'map', 'storm', 'places', 'sources'] as const) expect(controlPlaces(iphone, route, false).tabPill).not.toBeNull();
    expect(controlPlaces(desktop, 'warning', true).tabPill).not.toBeNull();
    expect(controlPlaces(desktop, 'search', false).tabPill).not.toBeNull();
  });
});

describe('the Back pill', () => {
  it('44 px tall at the top left, at the margin', () => {
    expect(controlPlaces(desktop, 'wind', true).backPill).toMatchObject({ x: 50, y: 50, height: 44 });
    expect(controlPlaces(ipad, 'storm', true).backPill).toMatchObject({ x: 44, y: 44, height: 44 });
    expect(controlPlaces(iphone, 'tonight', true).backPill).toMatchObject({ x: 20, y: 60, height: 44 });
    expect(controlPlaces(desktop, 'now', false).backPill).toBeNull();
  });
  it('stands above the open Warning sheet on iPhone (the frame covers it only under the raised sheet); on iPhone Search there is none', () => {
    expect(controlPlaces(iphone, 'warning', true).backPill).toMatchObject({ x: 20, y: 60, height: 44 });
    expect(controlPlaces(iphone, 'search', true).backPill).toBeNull();
  });
});

describe('the search field', () => {
  it('D73: 300 x 44 px on Desktop and 236 x 44 px on iPad, top right, on every screen, at rest and in use (the approved pictures)', () => {
    for (const route of ['now', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'storm', 'warning', 'search', 'places', 'sources'] as const) {
      expect(controlPlaces(desktop, route, false).searchField).toMatchObject({ x: 1058, y: 50, width: 300, height: 44 });
      expect(controlPlaces(ipad, route, false).searchField).toMatchObject({ x: 914, y: 44, width: 236, height: 44 });
    }
    expect(controlPlaces(desktop, 'now', false).searchButton).toBeNull();
  });
  it('iPhone: a round button 44 x 44 px at right 20, top 60', () => {
    expect(controlPlaces(iphone, 'now', false).searchButton).toEqual({ x: 393 - 20 - 44, y: 60, width: 44, height: 44, centred: false });
    expect(controlPlaces(iphone, 'now', false).searchField).toBeNull();
  });
  it('iPhone Search: the field 289 px and "Cancel" 8 px clear of it at 393; on a narrower phone the field gives way and "Cancel" ends at the right margin', () => {
    const at393 = controlPlaces(iphone, 'search', false);
    expect(at393.searchField).toEqual({ x: 20, y: 60, width: 289, height: 44, centred: false });
    expect(at393.cancel).toEqual({ x: 317, y: 60, width: 56, height: 44, centred: false });
    for (const [W, H] of [[360, 640], [375, 667], [320, 640]] as const) {
      const frame = frameLayout(W, H), places = controlPlaces(frame, 'search', false);
      const field = places.searchField!, cancel = places.cancel!;
      expect(frame.layout, `${W}x${H}`).toBe('iphone');
      expect(cancel.x + cancel.width!, `${W}x${H}`).toBeCloseTo(W - frame.margin, 6);
      expect(cancel.x - (field.x + field.width!), `${W}x${H}`).toBeCloseTo(CONTROL.cancelGap * frame.s, 6);
      expect(cancel.width, `${W}x${H}`).toBeCloseTo(CONTROL.cancelWidth * frame.s, 6);
      expect(field.width!, `${W}x${H}`).toBeLessThan(CONTROL.searchPhone * frame.s);
    }
    // Wider than iPhone 15: the field keeps its own width.
    const wide = frameLayout(430, 932);
    expect(controlPlaces(wide, 'search', false).searchField!.width).toBeCloseTo(CONTROL.searchPhone * wide.s, 6);
  });
});

describe('the bottom row of the reading pages', () => {
  it('Desktop: left edge at the margin, top 715. iPad: top 763. iPhone: centred, at y 742', () => {
    expect(controlPlaces(desktop, 'wind', true).bottomRow).toMatchObject({ x: 50, y: 715, centred: false });
    expect(controlPlaces(ipad, 'sun', true).bottomRow).toMatchObject({ x: 44, y: 763, centred: false });
    expect(controlPlaces(iphone, 'moon', true).bottomRow).toMatchObject({ x: 196.5, y: 742, centred: true });
  });
  it('is on the five reading pages and nowhere else', () => {
    for (const route of ['wind', 'humidity', 'pressure', 'sun', 'moon'] as const) expect(controlPlaces(desktop, route, true).bottomRow).not.toBeNull();
    for (const route of ['now', 'tonight', 'week', 'map', 'storm', 'warning', 'search', 'places', 'sources'] as const) expect(controlPlaces(desktop, route, false).bottomRow).toBeNull();
  });
  it('holds to the bottom on a taller frame', () => {
    const tall = frameLayout(1408, 900);
    expect(controlPlaces(tall, 'wind', true).bottomRow!.y).toBe(900 - (792 - 715));
  });
});

describe('the other layouts', () => {
  it('Short: the tab pill top centre and the search button top right, both 12 px from the top', () => {
    const short = frameLayout(704, 396);
    const places = controlPlaces(short, 'now', false);
    expect(places.tabPill).toMatchObject({ x: 352, y: 12 });
    expect(places.searchButton).toMatchObject({ x: 704 - 12 - 44, y: 12, width: 44 });
  });
  it('Glance has no controls', () => {
    expect(controlPlaces(frameLayout(300, 300), 'now', false)).toEqual({ tabPill: null, backPill: null, searchField: null, searchButton: null, cancel: null, bottomRow: null });
  });
  it('iPhone Search: the field 289 px wide from the left margin, "Cancel" at its right, 8 px clear, ending on the right margin', () => {
    const places = controlPlaces(frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 }), 'search', false);
    expect(places.searchField).toEqual({ x: 20, y: 60, width: 289, height: 44, centred: false });
    expect(places.cancel).toEqual({ x: 20 + 289 + 8, y: 60, width: 56, height: 44, centred: false });
    const cancel = places.cancel ?? { x: 0, width: 0 };
    expect(cancel.x + (cancel.width ?? 0)).toBe(393 - 20);
    expect(places.searchButton).toBeNull();
    expect(places.tabPill).toBeNull();
  });
  it('controls scale with s and never ask for a target under 44 px', () => {
    const small = frameLayout(1300, 634);
    expect(controlPlaces(small, 'now', false).tabPill!.height).toBeCloseTo(44 * small.s, 6);
    expect(CONTROL.target).toBe(44);
  });
});

describe('a part is placed as the specification writes it', () => {
  it('reference px, held to the edge named, times s', () => {
    const wide = frameLayout(1920, 900);
    expect(placeStyle({ x: 50, y: 126 }, wide)).toMatchObject({ left: 50 * wide.s, top: 126 * wide.s });
    expect(placeStyle({ x: 1058, y: 126, width: 300, from: ['right', 'top'] }, wide)).toMatchObject({ left: 1920 - 350 * wide.s, width: 300 * wide.s });
    expect(placeStyle({ x: 10, y: 20, space: 'frame', hang: ['centre', 'middle'] }, wide)).toMatchObject({ left: 10, top: 20, transform: 'translate(-50%, -50%)' });
  });
});

describe('R01, the status bar clock under chrome=1', () => {
  it('shows world time without AM or PM', () => {
    expect(statusClock(19 * 60 + 42)).toBe('7:42');
    expect(statusClock(5)).toBe('12:05');
    expect(statusClock(12 * 60)).toBe('12:00');
  });
});

describe('where two targets overlap', () => {
  const word = (control: string, left: number, width: number) => ({
    control,
    drawn: { left, top: 10, width, height: 16 },
    target: { left: left + width / 2 - 22, top: -4, width: 44, height: 44 },
  });
  const row = [word('sun', 100, 20), word('moon', 136, 30)];
  it('the tap goes to the control whose drawn centre is nearest', () => {
    expect(nearestControl(128, 18, row)).toBe('sun');
    expect(nearestControl(132, 18, row)).toBe('moon');
    expect(nearestControl(110, 18, row)).toBe('sun');
  });
  it('a tap outside every target goes to none', () => {
    expect(nearestControl(300, 18, row)).toBeNull();
    expect(nearestControl(110, 80, row)).toBeNull();
  });
});

describe('the field in use (approved 15)', () => {
  const field = (inUse: boolean, value: string): string =>
    renderToStaticMarkup(createElement(SearchField, { s: 1, words: copy.searchField, value, inUse, onOpen: () => undefined, onType: () => undefined, clearWord: controlName('clear'), onClear: () => undefined, field: { current: null } }));
  it('the measured sizes: a 4 px halo of 7% white; an 18 px disc of 34% white, 13 px from the right edge', () => {
    expect(CONTROL).toMatchObject({ searchHalo: 4, searchHaloWhite: 0.07, clearDisc: 18, clearInset: 13, clearWhite: 0.34 });
    // The disc's 44 px target is the field's right end: its centre lies half a target from the edge.
    expect(CONTROL.clearInset + CONTROL.clearDisc / 2).toBe(CONTROL.target / 2);
  });
  it('the letters typed before Search is in view stay in the field: each key goes on from the last', () => {
    // SEEN live, Dec 12, 2026: the field was emptied after each key until the opening move had brought Search into view.
    // In use: the address's text, whatever was typed here.
    expect(fieldText(true, 'Reno', null)).toBe('Reno');
    expect(fieldText(true, 'Reno', 'Re')).toBe('Reno');
    // Not yet in use: the letters just typed, for as long as the address holds exactly them.
    expect(fieldText(false, 'R', 'R')).toBe('R');
    expect(fieldText(false, 'Re', 'Re')).toBe('Re');
    // Never typed here (an address opened with a text, a move's first frames): nothing, as before.
    expect(fieldText(false, 'Reno', null)).toBe('');
    // Cleared, closed or left: the address holds no text, or another; the field shows none.
    expect(fieldText(false, '', 'Re')).toBe('');
    expect(fieldText(false, 'Den', 'Re')).toBe('');
    expect(fieldText(false, '', '')).toBe('');
    expect(fieldText(false, '', null)).toBe('');
    // As drawn at rest with nothing typed here: the field holds no letters though the address has a text.
    expect(field(false, 'Sea')).toContain('value=""');
    expect(field(true, 'Sea')).toContain('value="Sea"');
  });
  it('the halo is worn only in use', () => {
    expect(field(false, '')).not.toContain('0 0 0 4px');
    expect(field(true, '')).toContain('0 0 0 4px rgb(255 255 255 / 0.07)');
  });
  it('the clear button is there while the field in use holds a letter, named aloud from copy', () => {
    expect(clearShown(false, 'Sea')).toBe(false);
    expect(clearShown(true, '')).toBe(false);
    expect(clearShown(true, 'S')).toBe(true);
    expect(field(true, '')).not.toContain('data-control="clear"');
    expect(field(false, 'Sea')).not.toContain('data-control="clear"');
    const shown = field(true, 'Sea');
    expect(shown).toContain('data-control="clear"');
    expect(shown).toContain(`aria-label="${copy.readAloud.clear}"`);
    expect(shown).toContain('value="Sea"');
  });
  it('the typed word stops 8 px short of the disc', () => {
    expect(fieldPaddingRight(false)).toBe(16);
    expect(fieldPaddingRight(true)).toBe(13 + 18 + 8);
  });
});

describe('focus and the field\'s text cursor in a capture frame (O-order of Dec 5, item 3)', () => {
  const field = (inUse: boolean, value: string, caret: boolean): string =>
    renderToStaticMarkup(createElement(SearchField, { s: 2, words: copy.searchField, value, inUse, onOpen: () => undefined, onType: () => undefined, clearWord: controlName('clear'), onClear: () => undefined, field: { current: null }, caret }));
  it('the cursor is drawn after the letters typed while the field is in use in capture, and the browser\'s own is put out under it', () => {
    const drawn = field(true, 'Sea', true);
    expect(drawn).toContain('data-caret-drawn');
    expect(drawn).toContain('<span>Sea</span>');
    // A drawn bar with round ends, 1.5 by 19 at scale 1, in a box half a px larger a side.
    expect(CARET).toEqual({ width: 1.5, height: 19, after: 1.7, pad: 0.5 });
    expect(drawn).toContain('width="5" height="40" viewBox="0 0 2.5 20"');
    expect(drawn).toContain('<rect x="0.5" y="0.5" width="1.5" height="19" rx="0.75" fill="#fff"');
    expect(drawn).toContain('data-caret=""');
    // With nothing typed the placeholder is still read, and the bar stands clear BEFORE it: its right edge as far
    // before the letters' start (1.7) as its left edge stands after a word's end; the box begins 1.7 + 1.5 + 0.5
    // before the start, at scale 2.
    const bare = field(true, '', true);
    expect(bare).toContain('<span></span>');
    expect(bare).toContain('data-caret-before=""');
    expect(bare).toMatch(/style="margin-left:-7\.4px"/);
    expect(drawn).not.toContain('data-caret-before');
    expect(drawn).toMatch(/style="margin-left:2\.4px"/);
  });
  it('the iPhone\'s field stands its glyph 3 px and its letters 4 px nearer the left edge, the typed word a third of a px above the middle (approved iPhone 15)', () => {
    const phone = renderToStaticMarkup(createElement(SearchField, { s: 1, words: copy.searchField, value: 'Sea', inUse: true, onOpen: () => undefined, onType: () => undefined, clearWord: controlName('clear'), onClear: () => undefined, field: { current: null }, caret: true, phone: true }));
    const wide = renderToStaticMarkup(createElement(SearchField, { s: 1, words: copy.searchField, value: 'Sea', inUse: true, onOpen: () => undefined, onType: () => undefined, clearWord: controlName('clear'), onClear: () => undefined, field: { current: null }, caret: true }));
    expect(FIELD_PLACES).toEqual({ wide: { pad: 16, gap: 8, lift: 1, after: 1.7 }, phone: { pad: 13, gap: 7, lift: 1 / 3, after: 1.7 + 1 / 3 } });
    expect(phone).toContain('0 13px;gap:7px');
    expect(wide).toContain('0 16px;gap:8px');
    // The drawn cursor's row begins where the letters do: padding, the glyph's 18, the gap, the field's own 2.
    expect(phone).toContain('left:40px');
    expect(wide).toContain('left:44px');
    // A field's line stands on whole px: the lift's whole px are padding at the foot, the rest a move as painted.
    expect(fieldLift(1)).toEqual({ foot: 2, down: 0 });
    expect(fieldLift(1 / 3).foot).toBe(2);
    expect(fieldLift(1 / 3).down).toBeCloseTo(2 / 3, 12);
    expect(phone).toContain('padding-bottom:2px');
    expect(phone).toContain(`transform:translateY(${1 - 1 / 3}px)`);
    expect(wide).not.toContain('translateY');
    // The cursor a third of a px further after the word than Desktop's.
    expect(phone).toContain(`margin-left:${1.7 - 0.5}px`);
    expect(phone).toContain(`<rect x="${0.5 + (1.7 + 1 / 3 - 1.7)}"`);
    expect(wide).toContain('<rect x="0.5"');
  });
  it('the field\'s letters are the body role\'s, the typed word at full white; they begin a gap of 8 after the glyph and stand above the middle line by the approved\'s measure', () => {
    const drawn = field(true, 'Sea', true);
    expect(FIELD_TEXT).toEqual({ gap: 8, lift: 1, placeholderLift: 0.5, typedWhite: 1 });
    expect(drawn).toContain(`gap:${FIELD_TEXT.gap * 2}px`);
    expect(drawn).toContain(`padding-top:0;padding-bottom:${2 * FIELD_TEXT.lift * 2}px`);
    // The role's shadow is not laid under a field's letters (the field would clip it to a rectangle).
    expect(drawn).toContain('text-shadow:none;padding-top:0');
    // The typed word stands on the lift alone; the placeholder half a px higher (1 px at this scale of 2).
    expect(drawn).not.toContain('translateY');
    expect(field(true, '', true)).toContain('transform:translateY(-1px)');
    expect(field(false, 'Sea', false)).toContain('transform:translateY(-1px)');
    // The lit row word's heavier weight is the tab's and the bottom row's, not the field's.
    const input = drawn.slice(drawn.indexOf('<input'), drawn.indexOf('>', drawn.indexOf('<input')));
    expect(input).toContain(typeClass('body'));
    expect(input).not.toContain(typeClass('rowWord', { lit: true }));
    // Typed, the word is at full white; the placeholder keeps the role's own.
    expect(input).toContain('--type-white:1');
    expect(field(true, '', true)).not.toContain('--type-white');
  });
  it('live, and at rest, nothing is drawn: the cursor is the browser\'s own', () => {
    for (const html of [field(true, 'Sea', false), field(false, 'Sea', true), field(false, '', false)]) {
      expect(html).not.toContain('data-caret');
    }
  });
  it('the control the frame names wears `data-focus`, by its own name, and no other does', () => {
    const two = (focus: string | null): string =>
      renderToStaticMarkup(createElement(FocusShown.Provider, { value: focus }, createElement(Press, { part: 'own:ring', onPress: () => undefined }), createElement(Press, { part: 'tab:map', onPress: () => undefined })));
    expect(two(null)).not.toContain('data-focus');
    const ring = two('own:ring');
    expect(ring.match(/data-focus/g)).toHaveLength(1);
    expect(ring).toMatch(/data-control="own:ring"[^>]*data-focus=""/);
    expect(two('tab:map')).toMatch(/data-control="tab:map"[^>]*data-focus=""/);
    expect(two('nothing')).not.toContain('data-focus');
  });
  it('the control the frame names wears its hover or its pressed look whole, and no other does (SCREENS.md 4)', () => {
    const two = (look: { control: string; state: 'hover' | 'pressed' } | null): string =>
      renderToStaticMarkup(createElement(LookShown.Provider, { value: look }, createElement(Press, { part: 'tab:map', onPress: () => undefined }), createElement(Press, { part: 'tab:places', onPress: () => undefined })));
    expect(two(null)).not.toContain('--look');
    const hover = two({ control: 'tab:map', state: 'hover' });
    // Under the pointer the type goes to full white (`--look` 1); pressed it dims to 80% of its own white, a fifth of the way to none.
    expect(hover).toMatch(/style="--look-white:1;--look:1"[^>]*data-control="tab:map"[^>]*data-state="hover"/);
    expect(hover).toMatch(/data-control="tab:places"[^>]*data-state="rest"/);
    expect(hover.match(/--look-white/g)).toHaveLength(1);
    expect(two({ control: 'tab:places', state: 'pressed' })).toMatch(/style="--look-white:0;--look:0.2"[^>]*data-control="tab:places"[^>]*data-state="pressed"/);
    expect(two({ control: 'nothing', state: 'hover' })).not.toContain('--look');
  });
});

describe('the tab pill\'s words (src/ui/type/tabWord.ts)', () => {
  const tabs = (['now', 'map', 'places'] as const).map((id) => ({ id, word: copy.tab[id] }));
  it('wear the tab word\'s type, the lit one its lit look, and the row word nowhere', () => {
    const pill = renderToStaticMarkup(createElement(TabPill, { s: 1, tabs, lit: 'map' as const, dimmed: false, onTab: () => undefined, spoken: 'x' }));
    const classOf = (word: string) => pill.match(new RegExp(`<span class="([^"]*)">${word}</span>`))?.[1];
    expect(classOf(copy.tab.map)).toBe(typeClass('tabWord', { lit: true }));
    expect(classOf(copy.tab.now)).toBe(typeClass('tabWord', { lit: false }));
    expect(classOf(copy.tab.places)).toBe(typeClass('tabWord', { lit: false }));
    expect(pill).not.toContain(typeClass('rowWord', { lit: true }));
  });
});

describe('the Back pill (approved 02, 04, 13)', () => {
  it('draws its chevron as a shape and reads the tab\'s word alone', () => {
    const pill = renderToStaticMarkup(createElement(BackPill, { s: 1, word: copy.tab.now, onBack: () => undefined }));
    expect(pill).toContain('data-chevron');
    expect(pill).not.toContain('‹');
    expect(pill.replace(/<[^>]+>/g, '')).toBe(controlName('back.now'));
  });
  it('the measured sizes: chevron 6.5 x 11 px from 16.5 px in, the word 9 px after it, 18 px to the pill\'s end', () => {
    expect(CONTROL).toMatchObject({ backLeft: 16.5, backChevron: 6.5, backChevronTall: 11, backStroke: 2, backGap: 9, backRight: 18 });
    // Approved Desktop 04: the pill starts at x 50 and the word at x 82.
    expect(50 + CONTROL.backLeft + CONTROL.backChevron + CONTROL.backGap).toBe(82);
  });
});
