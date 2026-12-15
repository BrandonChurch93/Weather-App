// The Warning sheet (kit/spec/SCREENS.md, section 4, screen 14): dark glass
// over the Storm page with the Storm heading, the four facts two by two, a
// rule, and the warning in the weather service's own words. It scrolls inside
// itself (R30). The close button, a tap outside the sheet, the drag down on
// iPhone and the frame's Escape key return to Storm.

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { controlName, copy } from '../../copy';
import { Press } from '../../controls/Press';
import { typeClass, whiteAt } from '../../type';
import type { LayoutName, ScreenProps, ValueName, Values } from '../contract';
import styles from './group3.module.css';
import { limitUnder } from '../../frame/ink';
import { labelWide, roleWide } from '../../frame/typeBox';
import { holdSheet, sheetDrag, sheetHeld, sheetLetGo, sheetTop, shortPanel } from '../../frame/sheet';
import { factPieces } from '../reading/parts';
import { partShown } from '../shared/move';
import { textSizeIn, textSizeNow } from '../shared/textSize';
import { spring } from '../../../motion/ease';
import { BEATS_PER_BAR } from './mapPlaces';
import { HEADING, SHEET, SHEET_EDGE, SHEET_GLASS, SHEET_GRIP, SHEET_RULE, STORM_PLACES, type Group3Layout } from './places';
import { FactBlock, Heading, headingAt, headingWords, stormFacts, type StormFact } from './storm';

export interface WarningPart {
  id: 'text' | 'hazard' | 'source' | 'impact' | 'action' | 'path' | 'office';
  label: string | undefined;
  text: string;
  /** True when the label stands above its text, not beside it. */
  stacked: boolean;
}

/**
 * The seven parts of the warning in order. A part the warning does not have
 * is left out with its label. The office line is the office, a middle dot and
 * "Issued" with the time, or the half of it the warning has.
 */
/**
 * The limit the sheet's one block carries (SCREENS 8): the strictest of the
 * inks its type is drawn in, by the same conditions the sheet draws by. The
 * office line is the second line's 74% (`.office`), the hazard full white.
 */
export function sheetLimit(props: ScreenProps): number {
  const { values, state } = props;
  const words = headingWords(props);
  const facts = state.bare ? [] : stormFacts(values, false);
  const parts = state.bare ? [] : warningParts(values);
  return limitUnder(
    words.event !== undefined ? 'label.lit' : null,
    words.place !== undefined ? 'condition' : null,
    words.end !== undefined ? 'line' : null,
    words.note !== null ? 'body' : null,
    ...facts.flatMap((fact) => ['label', 'value', factPieces(fact.texts.join(' ')).some((piece) => piece.unit) ? 'unit' : null, fact.third !== undefined ? 'secondLine' : null] as const),
    ...parts.flatMap((part) => [part.label !== undefined ? 'label' : null, part.id === 'hazard' ? 'label.lit' : part.id === 'office' ? 'secondLine' : 'body'] as const),
  );
}

export function warningParts(values: Values): WarningPart[] {
  const text = (name: ValueName): string | undefined => values.get(name)?.text;
  const labels = copy.warningLabel;
  const office = [text('warning.office'), text('warning.issued') === undefined ? undefined : `${ISSUED} ${text('warning.issued')}`].filter((part) => part !== undefined).join(' \u00b7 ');
  const all: [WarningPart['id'], string | undefined, string | undefined, boolean][] = [
    ['text', undefined, text('warning.text'), false],
    ['hazard', labels.hazard, text('warning.hazard'), false],
    ['source', labels.source, text('warning.source'), false],
    ['impact', labels.impact, text('warning.impact'), false],
    ['action', labels.whatToDo, text('warning.action'), true],
    ['path', labels.inThePath, text('warning.path'), true],
    ['office', undefined, office === '' ? undefined : office, false],
  ];
  return all.flatMap(([id, label, words, stacked]) => (words === undefined ? [] : [{ id, label, text: words, stacked }]));
}

/**
 * The least room between a label that stands beside its text and that text, reference px, by the label's safe width
 * (src/ui/frame/typeBox.ts), which is about 4 px over the label as drawn at these sizes (MEASURED on stills, Dec 13,
 * 2026: 8 px from ink to ink on iPhone at f 1.15 and on Desktop at f 1.3, where the safe width leaves 3.96 and 4.43).
 * So 3 here is 7 px or more of clear ground between the label and its text.
 */
export const SIDE_LABEL_CLEAR = 3;

/**
 * How wide the column of the labels that stand beside their text is, reference px (R44; FOUND Dec 13, 2026, on iPhone
 * 393 x 852 at f 1.3: the first two labels ran into their text, the label growing with the page and its column not).
 * The layout's own column where the widest label at f keeps `SIDE_LABEL_CLEAR` in it: at the factor 1 on every
 * layout, on Desktop and iPad at every factor, on iPhone to 1.15. Else that label's width at f and the clear room.
 */
export function sideLabelColumn(layout: Group3Layout, labels: readonly string[], f: number): number {
  const widest = Math.max(0, ...labels.map((label) => labelWide(label, layout)));
  return Math.max(SHEET[layout].labelColumn, widest * f + SIDE_LABEL_CLEAR);
}

/**
 * The size and the pitch of the sheet's lines of text at the text size f, reference px (R44: every role but the hero
 * numeral and the reading grows by f). FOUND Dec 13, 2026: the lines kept the layout's 15 px at every text size, for
 * the size is set on the line itself (iPhone 14 has 15 px where the `body` role is 14) and so the page's factor never
 * reached it; a reader with large text read the warning's own words no larger. The pitch grows with the size.
 */
export function sheetLine(layout: Group3Layout, f: number): { size: number; pitch: number } {
  return { size: SHEET[layout].textSize * f, pitch: SHEET[layout].pitch * f };
}

/**
 * Where the parts of the sheet's top block stand at the text size f, reference px (R44): the two rows of facts and
 * the rule under them, each as far under the heading's top as at 1, times f, and the value and the third line of a
 * fact as far under its label. FOUND Dec 13, 2026, on iPhone at 1.3: the heading's lines and each fact's label, value
 * and third line stood where they stand at 1 with type 1.3 times as high, so their ink met. The type and the room
 * grow as one; at 1 every number is the layout's own.
 */
export function sheetHead(layout: Group3Layout, f: number): { rows: readonly [number, number]; rule: number; value: number; third: number } {
  const at = SHEET[layout];
  const under = (y: number): number => at.heading + (y - at.heading) * f;
  return { rows: [under(at.rows[0]), under(at.rows[1])], rule: under(at.rule), value: STORM_PLACES[layout].value * f, third: STORM_PLACES[layout].third * f };
}

/** The least room between the warning's name in the heading and the close button, reference px, by the name's safe width. */
export const EVENT_CLOSE_CLEAR = 8;

/**
 * The text size the warning's name in the heading is set at, on a sheet `width` wide in reference px (R44). FOUND
 * Dec 13, 2026, on Short 667 x 375, whose panel is 320 wide: the name stood 17 px from the close button at the text
 * size 1, touched its ring at 1.15 and ran under its cross at 1.3. f where the name at f keeps `EVENT_CLOSE_CLEAR`
 * before the button; else the largest factor at which it does, never under 1 (`textSizeIn`).
 */
export function eventGrow(layout: Group3Layout, event: string | undefined, width: number, f: number, type: LayoutName = layout): number {
  if (event === undefined) return f;
  const at = SHEET[layout];
  const room = width - at.pad - HEADING[layout].dot - HEADING[layout].dotGap - at.closeIn - at.close - EVENT_CLOSE_CLEAR;
  // `type`: the layout whose type sizes the name is drawn at. Short stands in the iPad panel's places with its own type sizes (MEASURED: 11 px there, 210 px wide).
  return textSizeIn(labelWide(event, type), room, f);
}

/**
 * The room the warning's name is cut to with an ellipsis, reference px, where one line at the size it is held at
 * (`eventGrow`, never under 1) still runs past the room before the close button; else undefined, and the name is
 * drawn as it was. The name stays on one line, so the held bar is no taller than the button and its two gaps.
 */
export function eventCut(layout: Group3Layout, event: string | undefined, width: number, f: number, type: LayoutName = layout): number | undefined {
  if (event === undefined) return undefined;
  const at = SHEET[layout];
  const room = width - at.pad - HEADING[layout].dot - HEADING[layout].dotGap - at.closeIn - at.close - EVENT_CLOSE_CLEAR;
  return labelWide(event, type) * eventGrow(layout, event, width, f, type) > room + 1e-6 ? room : undefined;
}

/**
 * The room between the close button's foot and the bar's foot, reference px: the room a control keeps clear. The
 * bar is the button and its two gaps, no taller. MEASURED Dec 14, 2026, on Short at the text sizes 1.15 and 1.3:
 * at 4 the nearest scrolled word stood 5 px under the button.
 */
export const BAR_CLEAR = 8;

/**
 * How far under the bar's foot the scrolling words stand whole again, reference px. At 2 a line cut by the bar's
 * foot showed the lower half of its letters, hard (the lead's eye, Dec 14, 2026): over 12 no half letter stands.
 */
export const BAR_FADE = 12;

/** The fade's height at the first px scrolled, reference px; it grows by each px scrolled to `BAR_FADE`. */
export const BAR_EDGE = 2;

/**
 * Short has no held bar: 60 px of bar took 2 to 3 of its 4 to 8 lines (MEASURED Dec 14, 2026, 667 x 375 and
 * 568 x 320 at the text size 1.3). It gives up width, not height: every line of the sheet ends short of the close
 * button's column, so the words pass beside the button, never under it, and leave by the sheet's own top edge.
 * The right inset of the words there, reference px: the button's width and its two gaps.
 */
export function wordsIn(layout: Group3Layout): number {
  const at = SHEET[layout];
  return at.closeIn + at.close + BAR_CLEAR;
}

/**
 * The room under the last line on Short where the words keep to the left of the button, reference px. The column is
 * narrower there, so the last labelled part takes a line more; with the sheet's own pad under it its label left by
 * the sheet's top at the scroll's end (667 x 375 at the text size 1.3). With this room the part stands whole.
 */
export const SHORT_FOOT = 14;

/** The least room between the two columns of facts, reference px. */
export const FACT_GAP = 12;

/**
 * Where the second column of facts starts on Short, on a sheet `width` wide, reference px: the layout's place, or
 * as far left of it as its widest line (by the type's safe width at the text size f) needs to end short of the
 * button's column; never nearer than `FACT_GAP` to the first column's widest line.
 */
export function secondColumn(layout: Group3Layout, facts: readonly StormFact[], width: number, f: number, type: LayoutName = layout): number {
  const at = SHEET[layout];
  const most = (odd: number): number => Math.max(0, ...facts.filter((_, i) => i % 2 === odd).map((fact) => Math.max(labelWide(fact.label, type), roleWide(fact.texts.join(' '), 'value', type), roleWide(fact.third, 'secondLine', type)))) * f;
  return Math.max(Math.min(at.second, width - wordsIn(layout) - most(1)), Math.min(at.second, at.pad + most(0) + FACT_GAP));
}

/**
 * The held bar of the sheet: the close button stays at the sheet's top right while its words scroll, so the words
 * that scroll are gone at the bar's foot, `BAR_CLEAR` under the button's, and the warning's name is held in the bar
 * (drawn there only once the words have scrolled, the name in the words gone by then). FOUND Dec 13, 2026, on Short
 * 667 x 375 at the text size 1.3, scrolled 150 px: a fact's label passed under the button's ring, and at every size
 * the lines of text did. `bar`: the bar's foot under the sheet's top; `first`: the top of the first line that
 * scrolls (the place), both reference px.
 */
export function sheetBar(layout: Group3Layout, f: number): { bar: number; first: number } {
  const at = SHEET[layout];
  return { bar: at.closeIn + at.close + BAR_CLEAR, first: at.heading + headingAt(layout, f).place };
}

/**
 * The mask of the scrolling words, px of the frame, `scrolled` px down: none at rest (the sheet as the pictures
 * have it). Scrolled, the words are gone above a line and whole `fade` under it, with no hard edge between. The
 * line starts `BAR_EDGE` above the first scrolling line's top, so the first px scrolled takes nothing from it and
 * the name in the words is gone at once; the fade grows to `fade` and the line goes down to the bar's foot. It is set on the words, which have moved up by `scrolled`, so it
 * stands that much further down their own box.
 */
export function barFade(scrolled: number, first: number, bar: number, fade: number): string {
  if (!(scrolled > 0)) return '';
  const px2 = (n: number): number => Math.round(n * 100) / 100;
  const soft = Math.min(fade, BAR_EDGE + scrolled);
  const gone = scrolled + Math.min(bar, first - soft + scrolled);
  return `linear-gradient(to bottom, transparent ${px2(gone)}px, #000 ${px2(gone + soft)}px)`;
}

/** The word before the time in the office line (section 4, part 7). */
const ISSUED = 'Issued';

/** The cross of the close button, drawn, so that no glyph of a font decides its weight. */
function Cross({ size }: { size: number }): ReactNode {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" aria-hidden="true" {...whiteAt(1)}>
      <path d="M1 1 L9 9 M9 1 L1 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** The stop Tab goes to among `count` stops inside the dialog when focus is on stop `on` (-1: on none of them), or null when the browser's own step stays inside. */
export function nextStop(count: number, on: number, back: boolean): number | null {
  if (count === 0) return -1;
  if (on === -1) return back ? count - 1 : 0;
  if (back && on === 0) return count - 1;
  if (!back && on === count - 1) return 0;
  return null;
}

/** The controls of the sheet that Tab stops at, in the order of the page. */
function sheetStops(sheet: HTMLElement | null): HTMLElement[] {
  if (sheet === null) return [];
  return Array.from(sheet.querySelectorAll<HTMLElement>('button, a[href], [tabindex]')).filter((el) => el.tabIndex >= 0 && !el.hasAttribute('disabled'));
}

/** Let go short of the closing line, the sheet springs back to its rest in this many beats (kit/spec/MOTION.md 8.4, Leaves). */
export const SHEET_BACK_BEATS = 1;

/**
 * Where the sheet stands `beats` after the finger let it go at `from`, on its way to the rest at `to` (both px
 * from the resting top): by `spring`, which is fast at first, passes its mark by no more than 5% of the way
 * and comes back once (MOTION 9.1). A pure function of motion time; the sheet keeps no timer.
 */
export function sheetSprung(from: number, to: number, beats: number): number {
  return from + (to - from) * spring(beats / SHEET_BACK_BEATS);
}

export function Sheet(props: ScreenProps & { layout: Group3Layout; px: (n: number) => number }): ReactNode {
  const { values, state, nav, layout, px, frame, time, reducedMotion } = props;
  const at = SHEET[layout];
  const facts = state.bare ? [] : stormFacts(values, false);
  const parts = state.bare ? [] : warningParts(values);
  const rows = Math.ceil(facts.length / 2);
  const f = textSizeNow();
  const head = sheetHead(layout, f);
  // The sheet's width in the px its places are written in: the panel's on Short, the frame's on a phone, the box's on Desktop and iPad.
  const wide = frame.layout === 'short' ? shortPanel(frame).width : layout !== 'iphone' ? at.box.width : frame.layout === 'iphone' ? frame.W / frame.s : frame.W;
  const bar = sheetBar(layout, f);
  const pitch = head.rows[1] - head.rows[0];
  // With fewer rows of facts the rule and the text move up by the rows not there.
  const lift = (2 - rows) * pitch;
  const close = (): void => nav.go('storm');
  const words = headingWords(props);
  const cut = eventCut(layout, words.event, wide, f, frame.layout);
  // Short: there is no held bar, and over the text size 1 the words keep to the left of the close button's column
  // (`wordsIn`). At 1 the panel is the one it was, px for px.
  const short = frame.layout === 'short';
  const beside = short && f > 1;
  const textIn = beside ? wordsIn(layout) : at.textIn;
  const second = beside ? secondColumn(layout, facts, wide, f, frame.layout) : at.second;

  // R30, iPhone: how far the sheet stands from its rest, px of the frame; under 0 it is raised.
  // A sheet drawn anew as it leaves begins where the finger left the one before it (the frame's `sheetHeld`, 0 at every other time).
  const [drag, setDrag] = useState(sheetHeld);
  const held = useRef<{ pointer: number; from: number; start: number } | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  // The words that scroll, masked under the held bar as they do (`barFade`), and the held name, drawn only then.
  // Both are set in the scroll's own turn, so the name in the words goes and the held one comes in one frame.
  const scrolling = useRef<HTMLDivElement>(null);
  const holding = useRef<HTMLSpanElement>(null);
  const onScroll = (top: number): void => {
    if (short) return;
    const mask = barFade(top, px(bar.first), px(bar.bar), px(BAR_FADE));
    if (scrolling.current !== null) {
      scrolling.current.style.maskImage = mask;
      scrolling.current.style.setProperty('-webkit-mask-image', mask);
    }
    if (holding.current !== null) holding.current.style.display = top > 0 ? '' : 'none';
  };
  // The three tops of R30 are the frame's (`src/ui/frame/sheet.ts`), in px of this frame.
  const rest = sheetTop(frame, 'rest');
  const up = sheetTop(frame, 'raised') - rest;
  const drags = frame.layout === 'iphone' && at.grab !== undefined;
  // The way back after a let go: from where the finger left the sheet to the rest `drag` already names, since a motion time in bars.
  const [back, setBack] = useState<{ from: number; since: number } | null>(null);
  const beats = back === null ? 0 : (time.motionBars - back.since) * BEATS_PER_BAR;
  const springing = back !== null && beats >= 0 && beats < SHEET_BACK_BEATS;
  /** Where the sheet is drawn, px from its resting top. */
  const shown = springing ? sheetSprung(back.from, drag, beats) : drag;
  useEffect(() => {
    if (back !== null && !springing) setBack(null);
  }, [back, springing]);
  // The frame keeps where the sheet stands, so its way off the frame begins there (kit/spec/MOTION.md 8.4, Leaves).
  useEffect(() => {
    holdSheet(shown);
  }, [shown]);
  /** The finger lifted with the sheet at `from`: it goes to `to`, at once with reduced motion. */
  const settle = (from: number, to: number): void => {
    setDrag(to);
    setBack(reducedMotion || from === to ? null : { from, since: time.motionBars });
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      // The Escape key is the frame's: it closes the sheet (src/app/store.ts). A second answer here would go one screen too far.
      if (event.key !== 'Tab') return;
      // The sheet is a dialog: Tab goes round the controls inside it and does not leave it.
      const stops = sheetStops(sheet.current);
      const turn = nextStop(stops.length, stops.indexOf(document.activeElement as HTMLElement), event.shiftKey);
      if (turn === null) return;
      event.preventDefault();
      stops[turn]?.focus();
    };
    // A tap on the storm outside the sheet closes it; a tap on another part of the page is that part's.
    const onTap = (event: MouseEvent): void => {
      const on = event.target instanceof Element ? event.target : null;
      if (on !== null && on.closest('[data-part]') === null && on.closest('[data-interface]') !== null) nav.go('storm');
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('click', onTap);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('click', onTap);
    };
  }, [nav]);

  const grip = drags
    ? {
        onPointerDown: (event: ReactPointerEvent<HTMLSpanElement>): void => {
          // A finger that comes down on a sheet still on its way back takes it where it is.
          held.current = { pointer: event.pointerId, from: event.clientY, start: shown };
          setBack(null);
          setDrag(shown);
          event.currentTarget.setPointerCapture?.(event.pointerId);
        },
        onPointerMove: (event: ReactPointerEvent<HTMLSpanElement>): void => {
          const hold = held.current;
          if (hold === null || hold.pointer !== event.pointerId) return;
          setDrag(sheetDrag(frame, rest + hold.start, event.clientY - hold.from).top - rest);
        },
        onPointerUp: (event: ReactPointerEvent<HTMLSpanElement>): void => {
          const hold = held.current;
          if (hold === null || hold.pointer !== event.pointerId) return;
          held.current = null;
          const top = sheetDrag(frame, rest + hold.start, event.clientY - hold.from).top;
          const goes = sheetLetGo(frame, top);
          if (goes === 'closed') close();
          else settle(top - rest, goes === 'raised' ? up : 0);
        },
        onPointerCancel: (): void => {
          held.current = null;
          settle(drag, sheetLetGo(frame, rest + drag) === 'raised' ? up : 0);
        },
      }
    : null;

  const lines = sheetLine(layout, f);
  const line = { fontSize: px(lines.size), lineHeight: `${px(lines.pitch)}px` } as const;
  const labelColumn = sideLabelColumn(layout, parts.flatMap((part) => (part.label !== undefined && !part.stacked ? [part.label] : [])), f);
  // iPhone: the sheet's glass runs to the frame's foot, its words do not. They keep to the bottom inset (SCREENS 10:
  // type and controls keep to the insets; R01: the home bar is the device's) and the last line's height of the
  // column fades out, so that no line is crossed by the home bar and a line that does not fit is not cut in half.
  const fade = `linear-gradient(to bottom, #000 calc(100% - ${px(lines.pitch)}px), transparent)`;
  const foot = layout === 'iphone' ? ({ bottom: frame.insets.bottom, maskImage: fade, WebkitMaskImage: fade } as const) : undefined;
  const corner = px(at.corner);
  // The frame's line (Dec 11, 2026): how much of the sheet's type is there in the sheet's move; 1 at rest.
  const type = partShown(props.move ?? null, props.address);
  return (
    <div
      ref={sheet}
      className={styles.sheet}
      style={{ top: shown, height: shown === 0 ? undefined : `calc(100% - ${shown}px)`, background: SHEET_GLASS, boxShadow: `inset 0 0 0 1px ${SHEET_EDGE}, 0 24px 60px rgb(0 0 0 / 0.35)`, borderRadius: layout === 'iphone' ? `${corner}px ${corner}px 0 0` : corner }}
      data-sheet=""
      data-sheet-at={drag === 0 ? 'rest' : drag === up ? 'up' : 'held'}
    >
      {grip !== null ? <span className={styles.grip} style={{ height: px(SHEET_GRIP.height), right: px(SHEET_GRIP.rightIn) }} data-sheet-grip="" {...grip} /> : null}
      {at.grab ? <span className={styles.grab} style={{ top: px(at.grab.top), width: px(at.grab.width), height: px(at.grab.height) }} data-grab="" /> : null}
      <span className={styles.close} style={{ top: px(at.closeIn), right: px(at.closeIn), width: px(at.close), height: px(at.close) }}>
        <Press onPress={close} spoken={controlName('close')} part="close" style={{ width: '100%', height: '100%', display: 'block' }}>
          <span className={styles.closeFace}><Cross size={px(11)} /></span>
        </Press>
      </span>
      {/* A stop of its own, so the keys scroll the seven parts (R30) in every browser. */}
      {/* The frame's line (Dec 11, 2026; src/ui/frame/sheet.ts; MOTION 8.4): the glass arrives whole and "the sheet's text fades up over the second beat". */}
      {/* The held bar (`sheetBar`): once the words scroll, the warning's name stands here beside the close button and the words are gone at the bar's foot. At rest it is not drawn (`display: none`), so the sheet at rest is the one it was, px for px. */}
      {words.event !== undefined && !short ? (
        <span ref={holding} className={styles.at} style={{ display: 'none', left: px(at.pad), top: px(at.heading), pointerEvents: 'none', ...(type < 1 ? { opacity: type } : null) }} aria-hidden="true" data-sheet-name="">
          <Heading words={words} layout={layout} px={px} grow={f} eventGrow={eventGrow(layout, words.event, wide, f, frame.layout)} cut={cut} show="name" />
        </span>
      ) : null}
      <div className={styles.scroll} style={type < 1 ? { ...foot, opacity: type } : foot} data-sheet-scroll="" data-sheet-type={type < 1 ? type.toFixed(3) : undefined} tabIndex={0} role="group" aria-label={copy.screen.warning} onScroll={(event) => onScroll(event.currentTarget.scrollTop)}>
        <div ref={scrolling} data-sheet-words="">
        <div className={styles.top} style={{ height: px(head.rule - lift) }}>
          <span className={styles.at} style={{ left: px(at.pad), top: px(at.heading) }}>
            {/* The heading names the screen; with no warning to show, the screen's own name is there to be read aloud. */}
            {words.event !== undefined || words.place !== undefined || words.end !== undefined || words.note !== null ? (
              <h1 style={{ margin: 0, font: 'inherit', fontWeight: 'inherit' }}>
                <Heading words={words} layout={layout} px={px} grow={f} eventGrow={eventGrow(layout, words.event, wide, f, frame.layout)} cut={cut} />
              </h1>
            ) : (
              <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', margin: 0 }}>{copy.screen.warning}</h1>
            )}
          </span>
          {facts.map((fact, i) => (
            <span key={fact.id} className={styles.at} style={{ left: px(i % 2 === 0 ? at.pad : second), top: px(head.rows[Math.floor(i / 2)]!) }}>
              <FactBlock fact={fact} value={px(head.value)} third={px(head.third)} />
            </span>
          ))}
        </div>
        <div style={{ margin: `0 ${px(beside ? textIn : at.pad)}px 0 ${px(at.pad)}px`, height: 1, background: SHEET_RULE }} data-sheet-rule="" />
        <div style={{ padding: `${px(at.text - at.rule) - 1}px ${px(textIn)}px ${px(beside ? SHORT_FOOT : at.pad)}px ${px(at.pad)}px` }} data-sheet-text="">
          {parts.map((part, i) => {
            const before = i === 0 ? 0 : part.stacked ? at.beforeStacked : parts[i - 1]!.label === undefined ? at.afterText : part.label === undefined ? at.beforeStacked : at.between;
            const words = `${styles.words} ${typeClass('body')}${part.id === 'hazard' ? ` ${styles.hazard}` : ''}${part.id === 'office' ? ` ${styles.office}` : ''}`;
            if (part.label === undefined) {
              return <p key={part.id} className={words} style={{ marginTop: px(before), ...(part.id === 'text' && at.opening !== undefined ? { maxWidth: px(at.opening * f) } : {}), ...line }} data-warning-part={part.id}>{part.text}</p>;
            }
            if (part.stacked) {
              return (
                <div key={part.id} style={{ marginTop: px(before) }} data-warning-part={part.id}>
                  <div className={typeClass('label')} style={{ lineHeight: 1 }} data-warning-label="">{part.label}</div>
                  <p className={words} style={{ marginTop: px(at.underLabel), ...line }}>{part.text}</p>
                </div>
              );
            }
            return (
              <div key={part.id} className={styles.beside} style={{ marginTop: px(before) }} data-warning-part={part.id}>
                <span className={`${styles.sideLabel} ${typeClass('label')}`} style={{ width: px(labelColumn), lineHeight: line.lineHeight }} data-warning-label="">{part.label}</span>
                <p className={words} style={line}>{part.text}</p>
              </div>
            );
          })}
        </div>
        </div>
      </div>
    </div>
  );
}
