// Screen 16, Places (kit/spec/SCREENS.md 4): the headline block, a cell of
// type under each dome, the page dots and the word "Sources" on the foot
// line. A sideways swipe, the dots and the Left and Right keys change page (R33). The domes and their platforms are the world's.
import { useEffect, useRef } from 'react';
import { PageDots, usePageSwipe } from '../controls/PageDots';
import { copy } from '../copy';
import type { ScreenDefinition, ScreenPart, ScreenProps, Value, Values } from './contract';
import { Box, Put, StateWords, T, Unseen } from './shared/Type';
import { sentences } from './shared/words';

type Size = 'desktop' | 'ipad' | 'iphone';

/**
 * Each cell's left and right edge and the top of the row, reference px, as the approved pictures draw them.
 * iPhone holds one row of two cells, the lower row of approved iPhone 16 (ruling D79: SCREENS' fallback and
 * MOTION 12.6 stand, R33's "two under the fallback"); its upper row is not drawn.
 */
const CELLS: Record<Size, { y: number; edges: readonly (readonly [number, number])[] }> = {
  desktop: { y: 670, edges: [[50, 237], [329, 512.5], [607, 794], [886, 1071.5], [1166, 1358]] },
  ipad: { y: 718, edges: [[44, 205], [285, 438.5], [517, 674.5], [753.5, 908.5], [990, 1150]] },
  iphone: { y: 685, edges: [[20, 186], [207, 373]] },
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
/** Cells to a page (R33): five on Desktop and iPad, two on iPhone (D79). */
const PER_PAGE: Record<Size, number> = { desktop: 5, ipad: 5, iphone: 2 };

/**
 * How far over the cells' tops a finger's swipe is taken, reference px: the band the near domes stand in.
 * START: no page of the kit gives the band; on iPhone it reaches up to y 416, where the far row stood before D79.
 */
const SWIPE_OVER: Record<Size, number> = { desktop: 190, ipad: 190, iphone: 269 };
/** The same on the Short layout, px of the frame over the cells' tops. START. */
const SWIPE_OVER_SHORT = 80;

/** The pages of Places: the page shown, counted from 0, how many there are, and the call that shows another. */
interface Turn {
  s: number;
  page: number;
  pages: number;
  onPage: (page: number) => void;
}

/**
 * A finger's sideways swipe that starts inside this band changes page (R33); a mouse does not swipe. The band
 * lies under the cells, and a cell is a control whose own target takes the finger first, so the band listens on
 * the page and takes every touch that starts inside its box, on a cell or between them.
 */
function Swipe({ turn }: { turn: Turn }) {
  const swipe = usePageSwipe(turn.s, turn.page, turn.pages, turn.onPage);
  const band = useRef<HTMLSpanElement | null>(null);
  const latest = useRef(swipe);
  latest.current = swipe;
  useEffect(() => {
    const page = band.current?.ownerDocument;
    if (!page) return undefined;
    const inside = (x: number, y: number): boolean => {
      const box = band.current?.getBoundingClientRect();
      return Boolean(box) && x >= box!.left && x <= box!.right && y >= box!.top && y <= box!.bottom;
    };
    // A finger: the touch's own events, which go on to the lift even where the browser takes the move for a scroll.
    const finger = (event: TouchEvent) => {
      const touch = event.changedTouches[0];
      return touch ? { pointerType: 'touch', pointerId: touch.identifier, clientX: touch.clientX, clientY: touch.clientY } : null;
    };
    const touchDown = (event: TouchEvent) => {
      const at = finger(event);
      if (at && event.touches.length === 1 && inside(at.clientX, at.clientY)) latest.current.onPointerDown(at as never);
      else latest.current.onPointerCancel();
    };
    const touchUp = (event: TouchEvent) => {
      const at = finger(event);
      if (at) latest.current.onPointerUp(at as never);
    };
    // A pen has no touch events: its pointer events are read.
    const penDown = (event: PointerEvent) => {
      if (event.pointerType === 'pen' && inside(event.clientX, event.clientY)) latest.current.onPointerDown(event as never);
    };
    const penUp = (event: PointerEvent) => {
      if (event.pointerType === 'pen') latest.current.onPointerUp(event as never);
    };
    const cancel = () => latest.current.onPointerCancel();
    page.addEventListener('touchstart', touchDown, { passive: true });
    page.addEventListener('touchend', touchUp);
    page.addEventListener('touchcancel', cancel);
    page.addEventListener('pointerdown', penDown);
    page.addEventListener('pointerup', penUp);
    return () => {
      page.removeEventListener('touchstart', touchDown);
      page.removeEventListener('touchend', touchUp);
      page.removeEventListener('touchcancel', cancel);
      page.removeEventListener('pointerdown', penDown);
      page.removeEventListener('pointerup', penUp);
    };
  }, []);
  return <span ref={band} data-swipe="" style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }} />;
}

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
  const condition = own.get('now.condition_short') ?? own.get('now.condition');
  const high = own.get('day[0].high');
  const low = own.get('day[0].low');
  const current = own.get('place.is_current')?.raw === true && props.state.name !== 'location-off' && props.state.name !== 'outside-us';
  const rows = ROWS[size];
  const width = at.width;
  const type = (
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
  );
  return {
    name: `cell:${id}`,
    group: 'cells',
    at: { x: at.x, y: at.y, width: at.space === 'frame' ? width * frame.s : width, height: at.space === 'frame' ? rows.height * frame.s : rows.height, space: at.space },
    press: () => nav.go('now', { place: id }),
    spoken: temp && condition && time ? copy.readAloud.dome(name.spoken, current, temp.spoken.replace(/\D+$/, ''), condition.text, time.spoken) : `${name.spoken}. ${copy.readAloud.opens(copy.screen.now)}`,
    content: type,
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
  // A page change stays on Places and leaves no step in the browser's history, as a drag of the map leaves none.
  const onPage = (to: number) => nav.set({ page: to + 1 }, 'replace');
  const turn: Turn | null = pages > 1 ? { s, page: page - 1, pages, onPage } : null;
  const grid = CELLS[size];
  if (turn) {
    // Under the cells, over the band the domes stand in: a swipe that starts on a dome or on a cell turns the page.
    out.push({
      name: 'own:pages',
      at: inFrame
        ? { x: frame.area.x, y: frame.H - 100 - SWIPE_OVER_SHORT, width: frame.area.width, height: SWIPE_OVER_SHORT + ROWS[size].height * s, space: 'frame' }
        : { x: frame.area.x, y: frame.y(grid.y - SWIPE_OVER[size]), width: frame.area.width, height: (SWIPE_OVER[size] + ROWS[size].height) * s, space: 'frame' },
      content: <Swipe turn={turn} />,
    });
  }
  shown.forEach((id, i) => {
    const own = values.of?.(id) ?? (id === address.place || ids.length === 1 ? values : undefined);
    if (!own) return;
    const edge = grid.edges[i % grid.edges.length]!;
    const at =
      layout === 'short'
        ? { x: frame.margin + i * 187, y: frame.H - 100, width: 166, space: 'frame' as const }
        : { x: edge[0], y: grid.y, width: edge[1] - edge[0] };
    const made = cell(props, id, own, at, size);
    if (made) out.push(made);
  });

  const footY = layout === 'short' ? frame.H - 20 : frame.y(FOOT[size], 'bottom');
  if (pages > 1) {
    // The page dots (R33, D66): one control of the frame's, read aloud by the copy's words.
    out.push({
      name: 'own:dots',
      at: { x: frame.area.x + frame.area.width / 2, y: footY, space: 'frame', hang: ['centre', 'middle'] },
      content: <PageDots s={s} count={pages} page={page - 1} spoken={copy.readAloud.pageOf(page, pages)} onPage={onPage} />,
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
