// Screen 13, Storm (kit/spec/SCREENS.md, section 4): one storm's own page.
// The heading block is one control and opens Warning; the facts are not
// controls. The sculpture, the slab and the measuring rod are the world's.

import { copy } from '../copy';
import { limitUnder } from '../frame/ink';
import { labelWide, roleHigh, roleWide } from '../frame/typeBox';
import { Press } from '../controls/Press';
import type { ScreenDefinition, ScreenPart } from './contract';
import { HEADING, STORM_PLACES, type Group3Layout } from './group3/places';
import { FactBlock, factFigure, factLine, factRest, factsAt, factWide, figuresAt, Heading, headingAt, headingWords, rodParts, shortRodParts, stormFacts } from './group3/storm';
import { factPieces } from './reading/parts';
import { announceParts } from './shared/announce';
import { moved } from './shared/move';
import { pictureParts } from './shared/picture';
import { stormName } from './shared/pictureNames';
import { textSizeNow } from './shared/textSize';
import { STORM_PHONE_ROOM } from '../../scenes/storm/settings';
import { TEXT_SIZE_VARIABLE } from '../type/settings';
import type { CSSProperties } from 'react';

/** The Short layout's column: the text block left at the iPhone sizes (section 2). */
const SHORT_TOP = 68;
const SHORT_FACTS_TOP = 150;
const SHORT_FACT_STEP = 150;
const SHORT_FACT_ROW = 62;
/** Short: the facts keep inside the left column (section 2: 300 px). */
const SHORT_COLUMN = 300;
/** Desktop and iPad: the facts keep inside this share of the reference frame's width, left of the sculpture. SEEN Dec 13, 2026 at 1440 x 900: the anvil's left edge stands at 582 px. */
const FACTS_SHARE = 0.38;

/** With no storm to show, the page's name is still there to be read aloud, and nothing is drawn. */
const HIDDEN = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', margin: 0 } as const;

/** The heading element carries no type of its own: the lines inside it carry their roles. */
export const PLAIN = { margin: 0, font: 'inherit', fontWeight: 'inherit' } as const;

const storm: ScreenDefinition = {
  route: 'storm',
  title: copy.screen.storm,
  standIn: false,
  parts(props) {
    const { frame, values, state, nav } = props;
    const reference = frame.layout === 'desktop' || frame.layout === 'ipad' || frame.layout === 'iphone';
    const layout: Group3Layout = reference ? (frame.layout as Group3Layout) : 'iphone';
    const places = STORM_PLACES[layout];
    const px = reference ? (n: number) => frame.px(n) : (n: number) => n;
    const space = reference ? ('reference' as const) : ('frame' as const);
    const words = headingWords(props);
    const f = textSizeNow();
    const heading = headingAt(layout, f);
    const parts: ScreenPart[] = [];

    // The heading: the page's title, and with a warning to open, one control.
    const spoken = [values.get('storm.event')?.spoken, words.place, state.slot === 'end-line' ? words.end : values.get('storm.until')?.spoken].filter((said) => said !== undefined).join(', ');
    const has = words.event !== undefined || words.place !== undefined || words.end !== undefined || words.note !== null;
    parts.push({
      name: 'title',
      title: true,
      at: { x: reference ? places.left : frame.margin, y: reference ? places.top : SHORT_TOP, space, from: ['left', 'top'] },
      // The box of its type, for the scene's shade (`block`, contract.ts): the warning's line after its dot, the place and the end line, from 1 px over the block.
      ...(has
        ? {
            block: {
              y: -1,
              width: Math.max(words.event !== undefined ? heading.dot + heading.dotGap + labelWide(words.event, layout) * f : 0, roleWide(words.place, 'condition', layout) * f, roleWide(`${words.end ?? ''}${words.note !== null ? `   ${words.note}` : ''}`, 'line', layout) * f),
              height: 1 + Math.max(heading.height, heading.until + roleHigh('line', layout) * f),
              // The warning's line is lit; the end line is the `line` role at the pictures' share; a data note after it is the body's.
              limit: limitUnder(words.event !== undefined ? 'label.lit' : null, words.place !== undefined ? 'condition' : null, words.end !== undefined ? 'line' : null, words.note !== null ? 'body' : null),
            },
          }
        : { block: false as const }),
      // The block names the screen and is one control: the button stands inside the heading.
      content: has ? (
        <h1 style={PLAIN}>
          <Press onPress={() => nav.go('warning')} spoken={`${spoken}. ${copy.readAloud.opens(copy.screen.warning)}`} part="heading" style={{ display: 'block', textAlign: 'inherit' }}>
            <Heading words={words} layout={layout} px={px} grow={f} />
          </Press>
        </h1>
      ) : (
        <h1 style={HIDDEN}>{copy.screen.storm}</h1>
      ),
    });
    if (frame.layout === 'glance') return parts;

    // The facts: a fact with no value is hidden and the others close up.
    const facts = state.bare ? [] : stormFacts(values, layout === 'iphone');
    // On iPhone the facts stand in the lower band, so they keep their distance from the foot of the
    // frame; on a phone narrower than the reference frame (section 9) the row closes up to the width it has.
    const phone = frame.layout === 'iphone';
    const fit = phone ? Math.min(1, (frame.area.width / frame.s - 2 * places.left) / (frame.reference.width - 2 * places.left)) : 1;
    // The text size (R44): the heading's lines and each fact's stand apart as the type grows, and the facts keep
    // their row where it holds them at f, else stand two by two (`factsAt`). At 1 every place is the layout's own.
    // A row closes up before it breaks; on the phone two rows would stand on the picture, so the one row is kept there.
    const xs = facts.map((_, i) => (reference ? places.left + (places.facts[i]![0] - places.left) * fit : frame.margin + (i % 2) * SHORT_FACT_STEP));
    const ys = facts.map((_, i) => (reference ? places.facts[i]![1] : SHORT_FACTS_TOP + Math.floor(i / 2) * SHORT_FACT_ROW));
    const room = !reference ? frame.margin + SHORT_COLUMN : phone ? frame.area.width / frame.s - places.left : frame.reference.width * FACTS_SHARE;
    const laid = factsAt({ layout, f, xs, ys, wide: facts.map((fact) => factLine(fact, layout)), room, tops: !phone, drop: heading.height - HEADING[layout].height, ...(reference ? {} : { floor: frame.H - frame.margin }), ...(phone ? { ceiling: STORM_PHONE_ROOM.footPx } : {}) });
    // The value figures alone: where the phone's one row holds the facts under f, the values still grow as far as the
    // row closes, the labels and the third lines at the held size. FOUND Dec 14, 2026, on 320 x 640: at 1.15 and 1.3
    // nothing of a fact grew.
    const figures = facts.map((fact) => factFigure(fact, layout));
    const grown = phone && laid.grow < f && facts.length > 0
      ? figuresAt({
          lefts: laid.places.map(([x]) => x),
          rest: facts.map((fact) => factRest(fact, layout) * laid.grow),
          figure: figures,
          end: Math.max(room, laid.places[facts.length - 1]![0] + factLine(facts[facts.length - 1]!, layout) * laid.grow),
          g: laid.grow,
          f,
        })
      : null;
    const figure = grown !== null && grown.grow > laid.grow ? grown.grow : undefined;
    facts.forEach((fact, i) => {
      const [x0, y] = laid.places[i]!;
      const x = figure === undefined ? x0 : grown!.lefts[i]!;
      const block = <FactBlock fact={fact} value={px(laid.value)} third={px(laid.third)} lit={!reference} {...(figure === undefined ? {} : { figure })} />;
      parts.push({
        name: `fact:${i}`,
        at: { x, y, space, from: ['left', phone ? 'bottom' : 'top'] },
        // A label's line, the value's and the third's where there is one, from 2 px over the block and 2 px wider than the widest.
        block: {
          y: -2,
          width: 2 + Math.max(factWide(fact, layout) * laid.grow, figures[i]! * (figure ?? 0)),
          height: 2 + (fact.third !== undefined ? laid.third + roleHigh('secondLine', layout) * laid.grow : laid.value + roleHigh('value', layout) * (figure ?? laid.grow)),
          limit: limitUnder('label', 'value', factPieces(fact.texts.join(' ')).some((piece) => piece.unit) ? 'unit' : null, fact.third !== undefined ? 'secondLine' : null),
        },
        content: laid.grow < f ? <span data-held-f="" style={{ display: 'contents', [TEXT_SIZE_VARIABLE]: laid.grow } as CSSProperties}>{block}</span> : block,
      });
    });

    // The rod's marks: at their measured places on the three layouts, by the stage's framing on Short.
    return [...parts, ...rodParts(props), ...shortRodParts(props), ...(state.bare ? [] : [...pictureParts(frame, 'storm', stormName(values)), ...announceParts(values)])];
  },
};

export default moved(storm);
