// Screen 15, Search (kit/spec/SCREENS.md 4): the list under the field. The
// field, "Cancel" and the dimmed screen behind are the frame's; the icons in
// the rows are the world's. Desktop and iPad set the rows in a glass panel
// under the field; iPhone sets them down the screen with a hairline between.
import { controlPlaces } from '../controls/places';
import { roleWide } from '../frame/typeBox';
import { PAGE_FILLS_PANELS } from './contract';
import { copy } from '../copy';
import type { ScreenDefinition, ScreenPart, ScreenProps, Value, Values } from './contract';
import { Box, Put, StateWords, T, Unseen } from './shared/Type';
import { moved } from './shared/move';
import { whiteAt } from '../type';

/** Reference px inside a row: where the name, the state and the temperature stand, the row's height and the step to the next. */
const WIDE = { inset: 6.5, pad: 8.5, foot: 5.5, step: 45, height: 37, name: 1, state: 21, temp: 9.5, left: 12, plate: 3 };
const PHONE = { first: 119.5, step: 56, height: 44, name: 6.5, state: 26, temp: 14, hairline: 50 };
/** The location row (R31): the `pin` glyph stands in the first GLYPH px (the page's flat one, `PinGlyph`, while the world's is held); the words start GLYPH + GAP in. No picture draws the row; both are named settings. */
const ASK = { glyph: 24, gap: 8 };
/** For `screenIcons`: the `pin`'s side, and the left inset of a wide row's words, where the glyph starts. */
export const ASK_GLYPH = ASK.glyph;
export const WIDE_LEFT = WIDE.left;
/** The letters not typed yet: quieter, at this share of white, at the name's own weight (Desktop 15: "ttle" of "Seattle" is as heavy as "Sea"). */
const QUIET = 0.74;

/**
 * The location row's pin, a drawn shape in the glyph's 24 px box at the place `screenIcons` names for it. The world's
 * `pin` is held out of the app (src/world/small/settings.ts, HELD_GLYPH_PLACES; the lead's ruling of Dec 6, 2026,
 * 9:58 PM MT: where a glyph is held the interface draws its own flat one), and until this shape the row stood with
 * an empty 24 px before its words (MEASURED live on iPhone and at 852 x 393, Dec 12, 2026). A first form: the
 * world's pin by its own numbers (PIN: the head 0.155 of the span over the middle and 0.255 of it in radius, the
 * tip 0.41 under, the hole 0.1), at 0.85 of its size, as a 1.5 px white line like the field's magnifier.
 */
function PinGlyph({ size, left, top }: { size: number; left: number; top: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" data-standin="glyph" data-pin="" style={{ position: 'absolute', left, top, display: 'block' }}>
      <path d="M12 20.36 L16.64 11.19 A5.2 5.2 0 1 0 7.36 11.19 Z" fill="none" stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={12} cy={8.84} r={2.04} fill="none" stroke="#fff" strokeWidth={1.5} />
    </svg>
  );
}

/** The name with the typed letters lit: "Sea" white in "Seattle", the rest quieter. */
function Name({ name, typed }: { name: string; typed: string }) {
  const hit = typed !== '' && name.toLowerCase().startsWith(typed.toLowerCase()) ? typed.length : 0;
  return (
    <T role="value">
      {name.slice(0, hit)}
      {hit < name.length ? <span className={whiteAt(QUIET).className} style={whiteAt(QUIET).style}>{name.slice(hit)}</span> : null}
    </T>
  );
}

export interface ResultRow {
  /** The place the row opens. */
  place: string;
  name: Value;
  state?: Value;
  temp?: Value;
}

/** The rows of Search, six at most, in the order the value map gives them. A row with no name is not a row. */
export function resultRows(values: Values): ResultRow[] {
  const ids = values.ids('result');
  const out: ResultRow[] = [];
  for (let i = 0; i < Math.min(6, values.count('result')); i += 1) {
    const name = values.get(`result[${i}].name`);
    const place = ids[i];
    if (!name || place === undefined) break;
    out.push({ place, name, state: values.get(`result[${i}].state`), temp: values.get(`result[${i}].temp`) });
  }
  return out;
}

/**
 * A row's small icon, the world's: its side, how far its middle stands from the row's right edge and how far above the
 * row's middle, reference px. MEASURED on approved Desktop 15 and iPad 15: the ink, about 24 px, is centred 72 px from
 * the panel's right edge (x 1286 and 1078) and 1.5 px above the row's middle; on iPhone 15 it is centred on x 319,
 * 54 px from the row's right edge, on the row's middle. The box is 28 px (SCREENS 4: 24 to 28 px off Now's list).
 */
export const ROW_ICON = { size: 28, wide: { fromRight: 65.5, up: 1.5 }, phone: { fromRight: 54, up: 0 } };

export interface RowBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The list's side on Desktop and iPad: the state's words begin 18 px in. */
const SAID_SIDE = 18;

/**
 * The state's words as the list sets them, one string to a line. On Desktop and iPad a line that would pass the glass's
 * far edge is broken: SEEN Dec 12, 2026 on a live Desktop page with `outside-us`, "No forecast for where you are.
 * Search a city instead." ran past the glass and off the window (the list is the field's width: 300 px, 236 on iPad).
 * After a sentence where each sentence fits, else at a space. The widths are the font's table at its heavier weight
 * (`roleWide`: 600; the body is 450), a little over the type as drawn, and that margin is the far side's room: a line
 * that stood inside the glass before stays one line ("Try a city in the United States." on iPad, 217.7 px by the table
 * in 218).
 */
export function saidLines(props: Pick<ScreenProps, 'frame' | 'state'>): readonly string[] {
  const { frame, state } = props;
  if (state.slot !== 'list') return [];
  if (frame.layout !== 'desktop' && frame.layout !== 'ipad') return state.words;
  const field = controlPlaces(frame, 'search', false).searchField;
  if (!field || field.width === null) return state.words;
  const room = field.width / frame.s - SAID_SIDE;
  const fits = (text: string): boolean => roleWide(text, 'body', frame.layout) <= room;
  const packed = (pieces: readonly string[]): string[] => {
    const out: string[] = [];
    let now = '';
    for (const piece of pieces) {
      if (now !== '' && !fits(`${now} ${piece}`)) {
        out.push(now);
        now = piece;
      } else now = now === '' ? piece : `${now} ${piece}`;
    }
    if (now !== '') out.push(now);
    return out;
  };
  return state.words.flatMap((line) => {
    if (fits(line)) return [line];
    const sentences = line.split('. ').map((part, i, all) => (i < all.length - 1 ? `${part}.` : part));
    return sentences.every(fits) ? packed(sentences) : packed(line.split(' '));
  });
}

/**
 * Where the rows stand, px of the frame: the location row (null when it does not stand), then one box per result.
 * `parts` places its rows by it and `screenIcons` hangs the world's icons on it, so the two cannot part.
 */
export function rowBoxes(props: Pick<ScreenProps, 'frame' | 'values' | 'address' | 'state'>): { wide: boolean; location: RowBox | null; rows: RowBox[] } {
  const { frame, values, address, state } = props;
  const layout = frame.layout;
  const wide = layout === 'desktop' || layout === 'ipad';
  if (layout === 'glance') return { wide, location: null, rows: [] };
  const s = frame.s;
  const said = saidLines(props);
  const count = state.name === 'no-match' ? 0 : resultRows(values).length;
  const typed = address.q ?? '';
  const recent = typed === '' && count > 0 && values.recent === true;
  const ask = typed === '' && values.locationOn !== true && said.length === 0 && !state.bare;
  const asks = ask ? 1 : 0;
  const rows: RowBox[] = [];
  if (wide) {
    const field = controlPlaces(frame, 'search', false).searchField;
    if (!field || field.width === null) return { wide, location: null, rows: [] };
    const x = field.x + WIDE.inset * s;
    const y = field.y + field.height + 8 * s;
    const width = field.width - 2 * WIDE.inset * s;
    const lead = said.length * 22 + (recent ? 22 : 0);
    for (let i = 0; i < count; i += 1) rows.push({ x, y: y + (WIDE.pad + WIDE.plate + lead + (lead > 0 ? 10 : 0) + (i + asks) * WIDE.step) * s, width, height: WIDE.height * s });
    return { wide, location: ask ? { x, y: y + (WIDE.pad + WIDE.plate) * s, width, height: WIDE.height * s } : null, rows };
  }
  const left = frame.margin;
  const width = layout === 'short' ? Math.min(frame.W - 2 * frame.margin, 353) : frame.W - 2 * frame.margin;
  const top = frame.top + (PHONE.first - 60) * s;
  const lead = (said.length * 22 + (recent ? 22 : 0) + (said.length > 0 || recent ? 10 : 0)) * s;
  const step = (layout === 'short' ? 50 : PHONE.step) * s;
  for (let i = 0; i < count; i += 1) rows.push({ x: left, y: top + lead + (i + asks) * step, width, height: PHONE.height * s });
  return { wide, location: ask ? { x: left, y: top, width, height: PHONE.height * s } : null, rows };
}

/**
 * The list's glass on Desktop and iPad (kit/03-METHOD.md, 15: the panel's glass is the canvas's). Its corner and the lit
 * row's, reference px, read from approved Desktop 15; `fill` and `edge` are what the page draws itself where the
 * canvas draws no panels (`PAGE_FILLS_PANELS`: the named fallback of src/ui/controls/standIn.ts). Where the canvas
 * draws them the page draws type, hairlines and touch areas only.
 */
export const LIST_GLASS = { radius: 22, litRadius: 14, fill: 'rgb(12 16 40 / 0.62)', edge: 'rgb(255 255 255 / 0.2)', litFill: 'rgb(255 255 255 / 0.1)', litEdge: 'rgb(255 255 255 / 0.12)', blur: 18 };
/** True while the page draws the list's glass itself. */
export const PAGE_DRAWS_GLASS: boolean = PAGE_FILLS_PANELS;

/**
 * The list's panel under the field and the lit row's plate, px of the frame: null on iPhone, Short and Glance (the rows
 * stand down the screen with hairlines) and when nothing stands in the list. The first row is the lit one, by the
 * values alone (the row Return opens), so the plate follows from the props. `parts` and `screenPanels` both read it.
 */
export function listBoxes(props: Pick<ScreenProps, 'frame' | 'values' | 'address' | 'state' | 'litRow'>): { list: RowBox; lit: RowBox | null } | null {
  const { frame, values, address } = props;
  if (frame.layout !== 'desktop' && frame.layout !== 'ipad') return null;
  const field = controlPlaces(frame, 'search', false).searchField;
  if (!field || field.width === null) return null;
  const s = frame.s;
  const boxes = rowBoxes(props);
  const said = saidLines(props);
  const typed = address.q ?? '';
  const count = boxes.rows.length;
  const recent = typed === '' && count > 0 && values.recent === true;
  const asks = boxes.location ? 1 : 0;
  const lead = said.length * 22 + (recent ? 22 : 0);
  const inside = lead + (count + asks) * WIDE.step;
  if (inside === 0) return null;
  // Six rows make the panel 282 px tall, as the kit writes it: 8.5 px over the first row's plate, 5.5 under the last.
  const height = (inside + WIDE.pad + WIDE.foot - (count + asks > 0 ? WIDE.step - WIDE.height - 2 * WIDE.plate : 0) + (lead > 0 ? 10 : 0)) * s;
  // The frame's line (row 518, SCREENS line 563): the row the keys have lit, or the first.
  const first = boxes.rows[Math.min(props.litRow ?? 0, count - 1)];
  return {
    list: { x: field.x, y: field.y + field.height + 8 * s, width: field.width, height },
    lit: first ? { x: first.x, y: first.y - WIDE.plate * s, width: first.width, height: first.height + 2 * WIDE.plate * s } : null,
  };
}

const spokenRow = (row: ResultRow): string => `${[row.name.spoken, row.state?.spoken, row.temp?.spoken].filter(Boolean).join(', ')}. ${copy.readAloud.opens(copy.screen.now)}`;

function parts(props: ScreenProps): ScreenPart[] {
  const { frame, values, address, nav, state } = props;
  const layout = frame.layout;
  if (layout === 'glance') return [{ name: 'title', at: { x: frame.margin, y: frame.top, space: 'frame' }, title: true, content: <T role="title" heading>{copy.screen.search}</T> }];
  const wide = layout === 'desktop' || layout === 'ipad';
  const s = frame.s;
  const said = saidLines(props);
  const rows = state.name === 'no-match' ? [] : resultRows(values);
  const typed = address.q ?? '';
  const recent = typed === '' && rows.length > 0 && values.recent === true;
  const go = (row: ResultRow) => () => nav.go('now', { place: row.place });
  // Until location is on, the first row of the empty list asks for it (R31, R37); a state's words take its place.
  const ask = typed === '' && values.locationOn !== true && said.length === 0 && !state.bare;
  const asks = ask ? 1 : 0;
  const out: ScreenPart[] = [];
  const boxes = rowBoxes(props);
  const inFrame = (box: RowBox) => ({ ...box, space: 'frame' as const });

  if (wide) {
    const field = controlPlaces(frame, 'search', false).searchField;
    if (!field || field.width === null) return [];
    const fieldWidth = field.width;
    const x = field.x;
    const y = field.y + field.height + 8 * s;
    const lead = said.length * 22 + (recent ? 22 : 0);
    const inside = lead + (rows.length + asks) * WIDE.step;
    const height = listBoxes(props)?.list.height ?? 0;
    out.push({
      name: 'title',
      at: { x, y, width: fieldWidth, height, space: 'frame' },
      title: true,
      role: 'list',
      // The list's name read aloud: a list with no name is read as "list" alone.
      spoken: copy.screen.search,
      content: (
        <Box fill>
          <Unseen>{copy.screen.search}</Unseen>
          {inside > 0 && PAGE_DRAWS_GLASS ? (
            <span data-panel="" style={{ position: 'absolute', inset: 0, borderRadius: LIST_GLASS.radius * s, background: LIST_GLASS.fill, border: `${Math.max(1, s)}px solid ${LIST_GLASS.edge}`, backdropFilter: `blur(${LIST_GLASS.blur * s}px)` }} />
          ) : null}
          {said.map((line, i) => (
            <Put key={line} frame={frame} x={SAID_SIDE} y={16 + i * 22}><StateWords slot="list" role="body">{line}</StateWords></Put>
          ))}
          {recent ? <Put frame={frame} x={18} y={16 + said.length * 22 + asks * WIDE.step}><T role="label">{copy.search.recent}</T></Put> : null}
        </Box>
      ),
    });
    if (ask) {
      out.push({
        name: 'own:location',
        group: 'rows',
        at: inFrame(boxes.location!),
        press: () => nav.askLocation(),
        spoken: copy.search.useMyLocation,
        content: (
          <Box fill>
            <PinGlyph size={ASK.glyph * s} left={WIDE.left * s} top={(boxes.location!.height - ASK.glyph * s) / 2} />
            <Put frame={frame} x={WIDE.left + ASK.glyph + ASK.gap} y={WIDE.temp}><T role="value">{copy.search.useMyLocation}</T></Put>
          </Box>
        ),
      });
    }
    rows.forEach((row, i) => {
      const lit = i === Math.min(props.litRow ?? 0, rows.length - 1);
      out.push({
        name: `own:row:${i}`,
        group: 'rows',
        at: inFrame(boxes.rows[i]!),
        press: go(row),
        spoken: spokenRow(row),
        content: (
          <Box fill>
            {lit && PAGE_DRAWS_GLASS ? <span data-lit="" style={{ position: 'absolute', left: 0, right: 0, top: -WIDE.plate * s, bottom: -WIDE.plate * s, borderRadius: LIST_GLASS.litRadius * s, background: LIST_GLASS.litFill, border: `${Math.max(1, s)}px solid ${LIST_GLASS.litEdge}` }} /> : null}
            <Put frame={frame} x={WIDE.left} y={WIDE.name}><Name name={row.name.text} typed={typed} /></Put>
            {row.state ? <Put frame={frame} x={WIDE.left} y={WIDE.state}><T role="secondLine">{row.state.text}</T></Put> : null}
            {row.temp ? <Put frame={frame} x={fieldWidth / s - 2 * WIDE.inset - WIDE.left} y={WIDE.temp} align="right"><T role="value">{row.temp.text}</T></Put> : null}
          </Box>
        ),
      });
    });
    return out;
  }

  // iPhone and Short: the rows down the screen from under the field.
  const left = frame.margin;
  const width = (layout === 'short' ? Math.min(frame.W - 2 * frame.margin, 353) : frame.W - 2 * frame.margin);
  const top = frame.top + (PHONE.first - 60) * s;
  // Short is 375 px tall: six rows fit under the field when they stand 50 px apart, each still 44 px tall.
  const step = (layout === 'short' ? 50 : PHONE.step) * s;
  const hairline = (layout === 'short' ? 47 : PHONE.hairline) * s;
  out.push({
    name: 'title',
    at: { x: left, y: top, space: 'frame' },
    title: true,
    // On the phone's plain dark screen the canvas is not seen (`searchCoversCanvas`): its type stands on its own ground.
    block: false,
    role: 'list',
    spoken: copy.screen.search,
    content: (
      <Box>
        <Unseen>{copy.screen.search}</Unseen>
        {said.map((line, i) => (
          <Put key={line} frame={frame} y={PHONE.name + i * 22}><StateWords slot="list" role="body">{line}</StateWords></Put>
        ))}
        {recent ? <Put frame={frame} y={PHONE.name + said.length * 22 + (asks * step) / s}><T role="label">{copy.search.recent}</T></Put> : null}
      </Box>
    ),
  });
  if (ask) {
    out.push({
      name: 'own:location',
      group: 'rows',
      at: inFrame(boxes.location!),
      press: () => nav.askLocation(),
      spoken: copy.search.useMyLocation,
      content: (
        <Box fill>
          <PinGlyph size={ASK.glyph * s} left={0} top={(boxes.location!.height - ASK.glyph * s) / 2} />
          <Put frame={frame} x={ASK.glyph + ASK.gap} y={PHONE.temp}><T role="value">{copy.search.useMyLocation}</T></Put>
          {rows.length > 0 ? <span data-hairline="" style={{ position: 'absolute', left: 0, right: 0, top: hairline, height: 1, background: 'rgb(255 255 255 / 0.12)' }} /> : null}
        </Box>
      ),
    });
  }
  rows.forEach((row, i) => {
    out.push({
      name: `own:row:${i}`,
      group: 'rows',
      at: inFrame(boxes.rows[i]!),
      press: go(row),
      spoken: spokenRow(row),
      content: (
        <Box fill>
          <Put frame={frame} y={PHONE.name}><Name name={row.name.text} typed={typed} /></Put>
          {row.state ? <Put frame={frame} y={PHONE.state}><T role="secondLine">{row.state.text}</T></Put> : null}
          {row.temp ? <Put frame={frame} x={width / s} y={PHONE.temp} align="right"><T role="value">{row.temp.text}</T></Put> : null}
          {i < rows.length - 1 ? <span data-hairline="" style={{ position: 'absolute', left: 0, right: 0, top: hairline, height: 1, background: 'rgb(255 255 255 / 0.12)' }} /> : null}
        </Box>
      ),
    });
  });
  return out;
}

const search: ScreenDefinition = {
  route: 'search',
  title: copy.screen.search,
  standIn: false,
  parts,
};

export default moved(search);
