// The shared controls: the tab pill, the Back pill, the search field, the
// round search button and the bottom row of the reading pages. Each takes
// its words as props; the frame hands them the words of src/ui/copy.ts.

import { useEffect, useState } from 'react';
import type { CSSProperties, RefObject } from 'react';
import { CONTROL, FIELD_PLACES, fieldLift, type RowFit } from './places';
import { arrowKeys, Press } from './Press';
import { ringNow, watchActs } from './ring';
import { typeClass } from '../type';
import { TEXT_SIZE_VARIABLE, TYPE_SHADOW, TYPE_WHITE_VARIABLE } from '../type/settings';
import { FLAT } from './standIn';
import styles from './controls.module.css';

/**
 * The page's own fill under a control: the frame sets the three (`--page-glass`, `--page-glass-lit`, `--page-edge`)
 * to nothing where the canvas draws the glass (src/world/panels/); with none set it is the flat fill. `--page-rim` is
 * the lit line along a pill's upper edge, over its edge: none unless the frame names one (iPhone Search, where the
 * pill's fill is fitted to the approved picture; src/ui/frame/panels.ts, `PHONE_SEARCH_PILL`).
 */
const PAGE = { glass: `var(--page-glass, ${FLAT.glass})`, glassLit: `var(--page-glass-lit, ${FLAT.glassLit})`, edge: `var(--page-edge, ${FLAT.edge})`, rim: 'var(--page-rim, transparent)' } as const;

const glass = (s: number, height: number): CSSProperties => ({
  height,
  borderRadius: height / 2,
  background: PAGE.glass,
  boxShadow: `inset 0 0 0 ${Math.max(1, s)}px ${PAGE.edge}, inset 0 ${Math.max(1, s)}px 0 0 ${PAGE.rim}`,
  fontFamily: FLAT.type,
  color: '#fff',
});

export interface TabPillProps<T extends string> {
  /**
   * 0 to 1: how much of the flat stand-in the pill wears while the canvas's glass has not arrived (a live page's
   * opening, the cover up; D756): the word stood on a flat lit fill, the three a faint outline. Left out: none.
   */
  flatLit?: number;
  s: number;
  tabs: readonly { id: T; word: string }[];
  lit: T;
  /** True on Search over another screen: the lit word is dimmed with that screen. */
  dimmed: boolean;
  onTab: (id: T) => void;
  spoken?: string;
  /**
   * The lit inner pill on its way between two words (D197): its fills, each `x` px from the pill's left edge, `width`
   * px wide and `shown` of it there (0 to 1). Given, the lit word wears no fill of its own. Left out or null: the
   * fill is the lit word's own box.
   */
  fills?: readonly { x: number; width: number; shown: number }[] | null;
  /**
   * The word that looks lit, white and heavier, where that is not `lit` (D214): in a move between two tabs the look
   * turns with the lit pill, at the half of its travel, while `lit` (the tab the screen shown belongs to, the one
   * a reader is told is current) turns with the screen. Left out: `lit`.
   */
  litWord?: T;
}

/** The white under the word stood on, and of the outline round the three, while the canvas's glass has not arrived (D756): the flat fill's own two numbers (standIn.ts, `FLAT.glassLit` and `FLAT.edge`). START. */
const FLAT_LIT = 0.3;
// LOOK, lab only (fault row 650, the lead's D2087): the lit word's own near shadow, over the type's one soft shadow
// (TYPE_SHADOW, restated whole: a text-shadow is not added to, it is replaced). The lit fill and the pill stay as they
// are. MEASURED by the type judge on Desktop at 9:00 AM Hot (the ground under "Now", limit 0.183): none 0.215, two of
// 4 px at 0.5 0.190, three of 6 px at 0.45 0.171, two of 8 px at 0.8 0.145.
const LIT_NEAR = { blurPx: 6, share: 0.45, times: 3 } as const;
const SHADE = `rgb(${TYPE_SHADOW.rgb.join(' ')} / `;
const litNear = (s: number): CSSProperties => ({
  textShadow: `0 calc(${TYPE_SHADOW.downPx}px * var(--type-s) * var(--type-shade, 1)) calc(${TYPE_SHADOW.blurPx}px * var(--type-s) * var(--type-shade, 1)) ${SHADE}calc(${TYPE_SHADOW.share} * var(--type-shade-gain, 1)))${`, 0 0 ${LIT_NEAR.blurPx * s}px ${SHADE}${LIT_NEAR.share})`.repeat(LIT_NEAR.times)}`,
});
const FLAT_EDGE = 0.3;

export function TabPill<T extends string>({ s, tabs, lit, dimmed, onTab, spoken, fills = null, litWord = lit, flatLit = 0 }: TabPillProps<T>) {
  const inner = CONTROL.innerPillHeight * s;
  const pill = CONTROL.pillHeight * s;
  return (
    <nav className={styles.pill} style={{ ...glass(s, pill), ...(flatLit > 0 ? { boxShadow: `inset 0 0 0 1px rgba(255, 255, 255, ${(FLAT_EDGE * flatLit).toFixed(3)})` } : null), padding: `0 ${CONTROL.pillInset * s}px`, gap: CONTROL.tabGap * s, position: fills ? 'relative' : undefined }} data-dimmed={dimmed ? '' : undefined} aria-label={spoken} onKeyDown={arrowKeys}>
      {fills
        ? fills.map((fill, i) => (
            <span
              key={`fill:${i}`}
              data-lit-pill=""
              aria-hidden="true"
              style={{ position: 'absolute', left: fill.x, top: (pill - inner) / 2, width: fill.width, height: inner, borderRadius: inner / 2, background: PAGE.glassLit, opacity: fill.shown < 1 ? fill.shown : undefined, pointerEvents: 'none' }}
            />
          ))
        : null}
      {tabs.map((tab) => (
        <Press
          key={tab.id}
          part={`tab:${tab.id}`}
          onPress={() => onTab(tab.id)}
          current={tab.id === lit}
          stop={tab.id === lit}
          className={styles.word}
          style={{
            height: inner,
            padding: `0 ${CONTROL.innerPillPadding * s}px`,
            borderRadius: inner / 2,
            background: tab.id === litWord && flatLit > 0 ? `rgba(255, 255, 255, ${(FLAT_LIT * flatLit).toFixed(3)})` : tab.id === litWord && !fills ? PAGE.glassLit : 'none',
          }}
        >
          <span className={typeClass('tabWord', { lit: tab.id === litWord })} style={tab.id === litWord ? litNear(s) : undefined}>{tab.word}</span>
        </Press>
      ))}
    </nav>
  );
}

/** The Back pill's chevron, a shape (the approved pictures), in the word's own colour so it brightens and dims with it. */
function Chevron({ s }: { s: number }) {
  const { backChevron: wide, backChevronTall: tall, backStroke: stroke } = CONTROL;
  const half = stroke / 2;
  return (
    // The chevron takes the colour of the lit word beside it (the type's class), so it wears the control's look with it (D74).
    <svg className={`${styles.glyph} ${typeClass('rowWord', { lit: true })}`} width={wide * s} height={tall * s} viewBox={`0 0 ${wide} ${tall}`} aria-hidden="true" data-standin="glyph" data-chevron="">
      <path d={`M${wide - half} ${half} L${half} ${tall / 2} L${wide - half} ${tall - half}`} fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** `word` is the tab's own word ("Now"): the pill is read aloud by it, without a sign (D27). */
/** `stop` false: no Tab stop (over the Warning sheet on iPhone, where the dialog holds the focus). */
export function BackPill({ s, word, onBack, stop = true }: { s: number; word: string; onBack: () => void; stop?: boolean }) {
  const height = CONTROL.pillHeight * s;
  return (
    <Press part="back" glass stop={stop} onPress={onBack} className={styles.pill} style={{ ...glass(s, height), padding: `0 ${CONTROL.backRight * s}px 0 ${CONTROL.backLeft * s}px`, gap: CONTROL.backGap * s }}>
      <Chevron s={s} />
      <span className={typeClass('rowWord', { lit: true })}>{word}</span>
    </Press>
  );
}

/**
 * The field's magnifier, a drawn shape in an 18 px box (row `control-glyphs`). MEASURED on approved Desktop 01 with
 * the field from x 1058, y 50: its ink 14.5 px square, x 1077 to 1091.5, y 65 to 79.5 (3 and 2 px inside the box).
 * `button`: the round button's own, larger and heavier. MEASURED on approved iPhone 01 to 14 and 16 (the same to the pixel)
 * with the button from x 329, y 60: its ink 15 px square, x 344 to 359, y 75 to 90 (2 px inside the box), the lens
 * 12.33 px over all with a stroke of 1.67 px at that still's threshold, where this file's 1.5 px reads 1.33.
 */
function SearchGlyph({ size, button }: { size: number; button?: boolean }) {
  const [x, y, r, wide, handle] = button ? [8.25, 8.25, 5.35, 1.8, 'M12.03 12.03 L16.25 16.25'] : [8.75, 7.75, 5, 1.5, 'M12.7 11.7 L16.75 15.75'];
  return (
    <svg className={styles.glyph} width={size} height={size} viewBox="0 0 18 18" aria-hidden="true" data-standin="glyph">
      <circle cx={x} cy={y} r={r} fill="none" stroke="#fff" strokeWidth={wide} />
      <path d={handle} stroke="#fff" strokeWidth={wide} strokeLinecap="round" />
    </svg>
  );
}

export interface SearchFieldProps {
  s: number;
  words: string;
  /** What is typed: the `q` of the address. */
  value: string;
  inUse: boolean;
  onOpen: () => void;
  onType: (text: string) => void;
  /** The clear button's spoken name (it has no visible word) and its act. */
  clearWord: string;
  onClear: () => void;
  field: RefObject<HTMLInputElement | null>;
  /** A capture frame: the text cursor is drawn after the letters while the field is in use (it holds the focus for as long as Search is open). */
  caret?: boolean;
  /** The iPhone's field (`FIELD_PLACES.phone`); absent or false: Desktop's and iPad's. */
  phone?: boolean;
  /** LAB (step 2): in a change of size, how far the control is from the round button (0) to the field (1). Left out: the field. */
  open?: number | undefined;
}

/**
 * The field's drawn text cursor, CSS px at scale 1. MEASURED on approved Desktop 15 and iPad 15 (device px, two to a
 * CSS px): 3 columns wide (Desktop x 2261 to 2263), rows 125 to 162 with soft end rows (19 tall, round ends, its
 * middle the field's), 1.7 px after the advance of "Sea" (2.5 px after its ink). It is a drawn shape, not a box of its own: the browser
 * paints a box's edges on whole CSS px, so a 1.5 px box that began at x .33 was painted 2 px wide (4 device columns;
 * MEASURED twice). `pad` is the room round the bar inside the shape's box, which begins on a whole px after "Sea".
 */
export const CARET = { width: 1.5, height: 19, after: FIELD_PLACES.wide.after, pad: 0.5 } as const;
/**
 * The field's letters, CSS px at scale 1. MEASURED on approved Desktop 01 and 15, iPad 01 and 15 and iPhone 15
 * against ours: the words begin at x 1102.5 (ours began 1104.5 with a gap of 10); the typed word stands 1 px above
 * the field's middle line and the placeholder half a px above that. The browser stands a field's line on whole px,
 * so `lift` is padding at the foot and the placeholder's half px is a move of the field as painted, which is not
 * held to whole px.
 *
 * The role is `body`, the typed word at full white (`typedWhite`): a departure from the row word of SCREENS 3, by
 * the pictures. The approved's letters are 15, 15 and 14 px (iPhone 15: "Sea" 71 device px wide at 3x, the row word's
 * 13 px gives 66), about weight 400 by their ink and width (placeholder 182 device px wide; 185 at 500, 187 at 600),
 * the placeholder at 76% white (peak 203 on 37) and the typed word at full white (peak 254).
 */
export const FIELD_TEXT = { gap: FIELD_PLACES.wide.gap, lift: FIELD_PLACES.wide.lift, placeholderLift: 0.5, typedWhite: 1 } as const;
/** Where the field's letters begin from the pill's left edge, CSS px at scale 1: the pill's padding, the glyph and the gap; then the field's own inline padding, which is not scaled. */
const fieldTextLeft = (at: { pad: number; gap: number }): number => at.pad + 18 + at.gap;
const FIELD_OWN_PADDING = 2;

/** The field's right padding in CSS px at scale 1: 16 at rest; in use the text stops 8 px short of the clear button. */
export const fieldPaddingRight = (clearShown: boolean): number => (clearShown ? CONTROL.clearInset + CONTROL.clearDisc + 8 : 16);
/** The clear button is there while the field in use holds a letter (approved 15, all three layouts). */
export const clearShown = (inUse: boolean, value: string): boolean => inUse && value.length > 0;

/**
 * The letters the field shows. In use: the text of the address. Not in use: none, but for the letters a visitor has
 * just typed into this field. Search opens by a move, and the field is "in use" only when that move has brought
 * Search into view; a visitor types before then. SEEN on a live page (LAND's find, Dec 12, 2026, 5:12 AM MT): the
 * field was emptied after each key until Search was in view, so every key began from nothing: "Seattle" left "e" and
 * "Reno" left "no", with no list for the city meant. `typed` is the text of the last key in this field; it is shown
 * for as long as the address still holds exactly that text, so a field left, cleared or closed shows nothing again.
 */
export const fieldText = (inUse: boolean, value: string, typed: string | null): string => (inUse || (typed !== null && typed === value) ? value : '');

export function SearchField({ s, words, value, inUse, onOpen, onType, clearWord, onClear, field, caret = false, phone = false, open = 1 }: SearchFieldProps) {
  const drawnCaret = caret && inUse;
  // The text of the last key typed here (`fieldText`): the field's own, so the letters stand before the frame is drawn again.
  const [typed, setTyped] = useState<string | null>(null);
  const text = fieldText(inUse, value, typed);
  // The keyboard's ring, worn where a key brought the focus here (ring.ts): read once, as the field takes the focus.
  const [ring, setRing] = useState(false);
  useEffect(() => watchActs(typeof window === 'undefined' ? null : window), []);
  // With nothing typed the placeholder stands where the letters will: the bar then stands BEFORE it, as far before
  // the letters' start as it stands after a word's end, clear of the first letter (the lead's eye, Dec 6, 2026:
  // the bar crossed the "S" of the placeholder, where the approved bar stands clear after its word).
  const bare = drawnCaret && value === '';
  const at = phone ? FIELD_PLACES.phone : FIELD_PLACES.wide;
  const empty = text === '';
  const lift = fieldLift(at.lift);
  // Down the page is positive: the rest of the lift that padding cannot carry, less the placeholder's half px.
  const down = (lift.down - (empty ? FIELD_TEXT.placeholderLift : 0)) * s;
  const height = CONTROL.pillHeight * s;
  const look = glass(s, height);
  const clear = clearShown(inUse, value);
  const disc = CONTROL.clearDisc * s;
  const cross = CONTROL.clearCross / 2;
  return (
    <>
      <label
        className={styles.pill}
        style={{
          ...look,
          // The halo round the field in use: outside the border, so the field's own box does not change.
          boxShadow: inUse ? `${look.boxShadow}, 0 0 0 ${CONTROL.searchHalo * s}px rgb(255 255 255 / ${CONTROL.searchHaloWhite})` : look.boxShadow,
          position: 'relative',
          width: '100%',
          // LAB (step 2): at the round button's end the magnifier stands in the middle of the button's width and nothing else is seen.
          padding: `0 ${fieldPaddingRight(clear) * s * open}px 0 ${((CONTROL.searchButton - 18) / 2 + (at.pad - (CONTROL.searchButton - 18) / 2) * open) * s}px`,
          ...(open < 1 ? { overflow: 'hidden' } : {}),
          gap: at.gap * s,
          fontSize: 15 * s,
        }}
        data-control="search-field"
        data-in-use={inUse ? '' : undefined}
        data-key-focus={ring ? '' : undefined}
      >
        <SearchGlyph size={18 * s} />
        <input
          ref={field}
          className={`${typeClass('body')} ${styles.field}`}
          // The letters stand above the field's middle: the field's own padding is at its foot; the placeholder half a px more.
          // No shadow of the role's under the field's letters: a field clips its own to its box, and on the page's
          // flat fill that showed as a rectangle 3 of 255 darker round the word (MEASURED, iPhone Search, 3x:
          // x 196 to 412, rows 232 to 260 behind the placeholder).
          style={{ textShadow: 'none', paddingTop: 0, paddingBottom: lift.foot * s, ...(open < 1 ? { minWidth: 0, opacity: Math.min(1, Math.max(0, (open - 0.6) / 0.3)) } : {}), ...(down === 0 ? {} : { transform: `translateY(${down}px)` }), ...(empty ? {} : { [TYPE_WHITE_VARIABLE]: FIELD_TEXT.typedWhite }) }}
          type="search"
          role="searchbox"
          aria-label={words}
          placeholder={words}
          value={text}
          autoComplete="off"
          spellCheck={false}
          onFocus={() => { setRing(ringNow()); onOpen(); }}
          onBlur={() => setRing(false)}
          onChange={(event) => {
            setTyped(event.target.value);
            onType(event.target.value);
          }}
          data-caret={drawnCaret ? '' : undefined}
        />
        {drawnCaret ? (
          <span className={`${typeClass('body')} ${styles.caretRow}`} style={{ left: fieldTextLeft(at) * s + FIELD_OWN_PADDING }} aria-hidden="true" data-caret-drawn="">
            <span>{value}</span>
            <svg
              className={styles.caret}
              width={(CARET.width + 2 * CARET.pad) * s}
              height={(CARET.height + 2 * CARET.pad) * s}
              viewBox={`0 0 ${CARET.width + 2 * CARET.pad} ${CARET.height + 2 * CARET.pad}`}
              style={{ marginLeft: (bare ? -(CARET.after + CARET.width + CARET.pad) : CARET.after - CARET.pad) * s }}
              data-caret-bar=""
              data-caret-before={bare ? '' : undefined}
            >
              {/* The browser stands the drawing's box on whole px (MEASURED, iPhone 3x: a third of a px more margin moved the bar 3 device px): what the phone's bar stands further is a move inside the drawing. */}
              <rect x={CARET.pad + (bare ? -1 : 1) * (at.after - CARET.after)} y={CARET.pad} width={CARET.width} height={CARET.height} rx={CARET.width / 2} fill="#fff" />
            </svg>
          </span>
        ) : null}
        <span className={styles.targetUnder} data-target="" />
      </label>
      {clear ? (
        <Press
          part="clear"
          onPress={onClear}
          spoken={clearWord}
          className={styles.word}
          style={{
            position: 'absolute',
            right: CONTROL.clearInset * s,
            top: (height - disc) / 2,
            width: disc,
            height: disc,
            borderRadius: disc / 2,
            background: `rgb(255 255 255 / ${CONTROL.clearWhite})`,
            justifyContent: 'center',
          }}
        >
          <svg width={disc} height={disc} viewBox="-9 -9 18 18" aria-hidden="true" data-standin="glyph" style={{ display: 'block' }}>
            <path d={`M${-cross} ${-cross} L${cross} ${cross} M${cross} ${-cross} L${-cross} ${cross}`} stroke={CONTROL.clearCrossColour} strokeWidth={CONTROL.clearStroke} strokeLinecap="round" fill="none" />
          </svg>
        </Press>
      ) : null}
    </>
  );
}

/** "Cancel" at the right of the field on iPhone Search: a word, in the row word type (D26), with a 44 px target. */
export function CancelWord({ word, onCancel }: { word: string; onCancel: () => void }) {
  return (
    <Press part="cancel" onPress={onCancel} className={styles.word} style={{ width: '100%', height: '100%' }}>
      <span className={typeClass('rowWord', { lit: true })}>{word}</span>
    </Press>
  );
}

export function SearchButton({ s, words, onOpen }: { s: number; words: string; onOpen: () => void }) {
  const size = CONTROL.searchButton * s;
  return (
    <Press part="search-button" glass onPress={onOpen} spoken={words} className={styles.word} style={{ ...glass(s, size), width: size }}>
      <SearchGlyph size={18 * s} button />
    </Press>
  );
}

export interface BottomRowProps<T extends string> {
  s: number;
  phone: boolean;
  pages: readonly { id: T; word: string }[];
  lit: T;
  onPage: (id: T) => void;
  spoken?: string;
  /** The centred row in a window too narrow for it at a text size (places.ts, `rowFit`); null or left out, the layout's own gap and the page's text size. */
  fit?: RowFit | null;
}

export function BottomRow<T extends string>({ s, phone, pages, lit, onPage, spoken, fit }: BottomRowProps<T>) {
  const size = (phone ? CONTROL.rowTypePhone : CONTROL.rowType) * s;
  const gap = fit ? fit.gap : (phone ? CONTROL.rowGapPhone : CONTROL.rowGap) * s;
  return (
    <nav
      className={styles.row}
      style={{ gap, fontFamily: FLAT.type, fontSize: size, lineHeight: 1.4, ...(fit ? { [TEXT_SIZE_VARIABLE]: fit.grow } : null) }}
      data-row-fit={fit ? `${fit.gap.toFixed(1)} ${fit.grow.toFixed(3)}` : undefined}
      aria-label={spoken}
      onKeyDown={(event) => {
        // R09: Left and Right move one page along the row, and the focus goes with the lit word.
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        const at = pages.findIndex((page) => page.id === lit) + (event.key === 'ArrowRight' ? 1 : -1);
        event.preventDefault();
        if (at < 0 || at >= pages.length) return;
        event.currentTarget.querySelectorAll<HTMLElement>('button')[at]?.focus();
        onPage(pages[at].id);
      }}
    >
      {pages.map((page) => (
        <Press
          key={page.id}
          part={`page:${page.id}`}
          onPress={() => onPage(page.id)}
          current={page.id === lit}
          stop={page.id === lit}
          style={{ paddingBottom: 2 * s }}
        >
          <span className={typeClass('rowWord', { lit: page.id === lit })}>{page.word}</span>
          {/* The bar under the lit word (SCREENS line 161): a part of its own, 2 px thick, 2 px under the box, its ends round; as wide as the box and half a px to its right, where the approved pictures have its ends. */}
          {page.id === lit && <span className={styles.bar} style={{ left: s / 2, right: -s / 2, bottom: -4 * s, height: 2 * s, borderRadius: s }} />}
        </Press>
      ))}
    </nav>
  );
}
