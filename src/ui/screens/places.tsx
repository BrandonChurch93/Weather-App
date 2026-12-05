// Screen 16, Places (kit/spec/SCREENS.md 4): the headline block, a cell of
// type under each dome, the page dots and the word "Sources" on the foot
// line. The domes and their platforms are the world's.
import { copy } from '../copy';
import type { ScreenDefinition, ScreenPart, ScreenProps, Value, Values } from './contract';
import { placeValues, read } from './group4/slot';
import { Box, Put, StateWords, T, Unseen } from './shared/Type';
import { sentences } from './shared/words';

type Size = 'desktop' | 'ipad' | 'iphone';

/** Each cell's left and right edge and the top of the row, reference px, as the approved pictures draw them. */
const CELLS: Record<Size, { y: readonly number[]; edges: readonly (readonly [number, number])[] }> = {
  desktop: { y: [670], edges: [[50, 237], [329, 512.5], [607, 794], [886, 1071.5], [1166, 1358]] },
  ipad: { y: [718], edges: [[44, 205], [285, 438.5], [517, 674.5], [753.5, 908.5], [990, 1150]] },
  iphone: { y: [416, 685], edges: [[20, 186], [207, 373], [20, 186], [207, 373]] },
};
/** Tops inside a cell, reference px: the time, the name and temperature, the third line; and the cell's height. */
const ROWS: Record<Size, { time: number; name: number; third: number; height: number }> = {
  desktop: { time: 1.5, name: 24, third: 58.5, height: 76 },
  ipad: { time: 1.5, name: 25.5, third: 58.5, height: 76 },
  iphone: { time: 1.5, name: 19.5, third: 49, height: 64 },
};
const HEAD: Record<Size, { x: number; y: number; line: number; step: number }> = {
  desktop: { x: 50, y: 48, line: 31, step: 20 },
  ipad: { x: 44, y: 42, line: 29, step: 20 },
  iphone: { x: 20, y: 61.3, line: 26.5, step: 19.3 },
};
const FOOT: Record<Size, number> = { desktop: 768, ipad: 812, iphone: 765 };
const PER_PAGE: Record<Size, number> = { desktop: 5, ipad: 5, iphone: 4 };

/** The small arrow that marks the current place. */
function Arrow({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" aria-hidden="true" style={{ display: 'block' }}>
      <path d="M9 1 L5.6 9 L4.6 5.4 L1 4.4 Z" fill="#fff" />
    </svg>
  );
}

/** "H 84° L 57°" with the high set in white and heavy, as the cells draw it: the written line cut at its two values. */
function HighLow({ high, low }: { high: Value; low: Value }) {
  const line = copy.highLow.short(high.text, low.text);
  const at = line.indexOf(high.text);
  const end = at + high.text.length;
  return (
    <T role="secondLine" style={{ whiteSpace: 'pre' }}>
      {line.slice(0, at)}
      <span style={{ fontWeight: 600, color: '#fff' }}>{line.slice(at, end)}</span>
      {' '}
      {line.slice(end)}
    </T>
  );
}

function cell(props: ScreenProps, id: string, own: Values, at: { x: number; y: number; width: number; space?: 'frame' }, size: Size): ScreenPart | null {
  const { frame, nav } = props;
  const name = own.get('place.name');
  if (!name) return null;
  const time = own.get('place.time');
  const temp = own.get('now.temp');
  const condition = read(own, 'now.condition_short') ?? own.get('now.condition');
  const high = own.get('day[0].high');
  const low = own.get('day[0].low');
  const current = own.get('place.is_current')?.raw === true && props.state.name !== 'location-off' && props.state.name !== 'outside-us';
  const rows = ROWS[size];
  const width = at.width;
  return {
    name: `cell:${id}`,
    group: 'cells',
    at: { x: at.x, y: at.y, width: at.space === 'frame' ? width * frame.s : width, height: at.space === 'frame' ? rows.height * frame.s : rows.height, space: at.space },
    press: () => nav.go('now', { place: id }),
    spoken: temp && condition && time ? copy.readAloud.dome(name.spoken, current, temp.spoken.replace(/\D+$/, ''), condition.text, time.spoken) : `${name.spoken}. ${copy.readAloud.opens(copy.screen.now)}`,
    content: (
      <Box fill>
        {time ? (
          <Put frame={frame} y={rows.time}>
            <span style={{ display: 'flex', alignItems: 'center', gap: frame.px(7) }}>
              <T role="label" lit>{time.text}</T>
              {current ? <Arrow size={frame.px(9)} /> : null}
            </span>
          </Put>
        ) : null}
        <Put frame={frame} y={rows.name}><T role="title">{name.text}</T></Put>
        {temp ? <Put frame={frame} x={width} y={rows.name} align="right"><T role="title" style={{ fontWeight: 400 }}>{temp.text}</T></Put> : null}
        {condition ? <Put frame={frame} y={rows.third}><T role="secondLine">{condition.text}</T></Put> : null}
        {high && low ? <Put frame={frame} x={width} y={rows.third} align="right"><HighLow high={high} low={low} /></Put> : null}
      </Box>
    ),
  };
}

function parts(props: ScreenProps): ScreenPart[] {
  const { frame, values, address, nav, state } = props;
  const layout = frame.layout;
  const size: Size = layout === 'desktop' || layout === 'ipad' ? layout : 'iphone';
  const inFrame = layout === 'short' || layout === 'glance';
  const s = frame.s;
  const head = HEAD[size];
  const said = state.slot === 'headline' || state.slot === 'line' ? state.words : [];
  const headline = state.slot === 'headline' && said.length > 0 ? null : state.bare ? undefined : values.get('places.headline');
  const written = said.length > 0 || state.bare ? undefined : values.get('places.line');
  const stated = state.slot === 'headline' ? said : [];
  const under = state.slot === 'line' ? said : stated.slice(1);
  const lines = written ? (size === 'iphone' ? sentences(written.text) : [written.text]) : [];
  const storms = values.count('storm') > 0 && state.name !== 'no-storm' ? values.ids('storm') : [];
  const out: ScreenPart[] = [
    {
      name: 'headline',
      at: inFrame ? { x: frame.margin, y: frame.top + (layout === 'short' ? 56 : 0), space: 'frame' } : { x: head.x, y: head.y },
      title: true,
      content: (
        <Box>
          {headline ? <Put frame={frame} y={0}><T role="title" heading>{headline.text}</T></Put> : stated.length > 0 ? null : <Unseen>{copy.screen.places}</Unseen>}
          {stated.slice(0, 1).map((line) => (
            <Put key={line} frame={frame} y={0}><span data-state-words="headline" style={{ display: 'block' }}><T role="title" heading>{line}</T></span></Put>
          ))}
          {under.map((line, i) => (
            <Put key={line} frame={frame} y={head.line + i * head.step}><StateWords slot={state.slot!} role="body">{line}</StateWords></Put>
          ))}
          {lines.map((line, i) => (
            <Put key={line} frame={frame} y={head.line + i * head.step}><T role="body">{line}</T></Put>
          ))}
        </Box>
      ),
    },
  ];
  if (layout === 'glance') return out;
  // With a storm on the map the headline opens it (R34): the control lies over the headline, which stays the title.
  if (headline && storms.length > 0) {
    out.push({
      name: 'own:storm',
      at: inFrame ? { x: frame.margin, y: frame.top + 56, width: 280 * s, height: 44 * s, space: 'frame' } : { x: head.x, y: head.y - 10, width: 320, height: 44 },
      press: () => nav.go('storm', { storm: storms[0] }),
      spoken: `${headline.spoken} ${copy.readAloud.opens(copy.screen.storm)}`,
      content: <Box fill />,
    });
  }

  // The cells: the saved places in saved order, a page at a time (R33).
  const ids = state.bare ? [] : values.ids('place');
  const per = layout === 'short' ? Math.max(1, Math.floor((frame.W - 2 * frame.margin + 21) / 187)) : PER_PAGE[size];
  const pages = Math.max(1, Math.ceil(ids.length / per));
  const page = Math.min(Math.max(1, address.page ?? 1), pages);
  const shown = ids.slice((page - 1) * per, page * per);
  const grid = CELLS[size];
  shown.forEach((id, i) => {
    const own = placeValues(values, id) ?? (id === address.place || ids.length === 1 ? values : undefined);
    if (!own) return;
    const edge = grid.edges[i % grid.edges.length]!;
    const at =
      layout === 'short'
        ? { x: frame.margin + i * 187, y: frame.H - 100, width: 166, space: 'frame' as const }
        : { x: edge[0], y: grid.y[size === 'iphone' ? Math.floor(i / 2) : 0]!, width: edge[1] - edge[0] };
    const made = cell(props, id, own, at, size);
    if (made) out.push(made);
  });

  const footY = layout === 'short' ? frame.H - 20 : frame.y(FOOT[size], 'bottom');
  if (pages > 1) {
    // The dots show the page. They are not yet a control: no word is written for them to be read aloud by.
    out.push({
      name: 'own:dots',
      at: { x: frame.area.x + frame.area.width / 2, y: footY, space: 'frame', hang: ['centre', 'middle'] },
      content: (
        <span aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: frame.px(8) }}>
          {Array.from({ length: pages }, (_, k) => (
            <span key={k} data-dot={k + 1 === page ? 'lit' : ''} style={{ width: frame.px(6), height: frame.px(6), borderRadius: '50%', background: k + 1 === page ? '#fff' : 'rgb(255 255 255 / 0.4)' }} />
          ))}
        </span>
      ),
    });
  }
  out.push({
    name: 'own:sources',
    at: { x: frame.area.x + frame.area.width - frame.margin, y: footY, space: 'frame', hang: ['right', 'middle'] },
    press: () => nav.go('sources'),
    spoken: copy.readAloud.sourcesLink,
    role: 'link',
    content: <T role="secondLine">{copy.sources}</T>,
  });
  return out;
}

const places: ScreenDefinition = {
  route: 'places',
  title: copy.tab.places,
  standIn: false,
  parts,
};

export default places;
