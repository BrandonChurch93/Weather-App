import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { createLiveClock, timelineMs, timelineSpan } from '../../core/liveClock';
import type { ScreenProps } from '../screens/contract';
import { LEGEND_BAR, STEPS } from '../screens/group3/mapPlaces';
import { copy } from '../copy';
import { geography, locate, weather, type Base } from './raster';
import { paintBare, paintSoon, paintsAfter } from './offPage';
import { createPlayback, requestPainting } from './controls';
import styles from './map.module.css';

import { rainFile, stampWords } from '../screens/group3/map';

type Props = Pick<ScreenProps, 'address' | 'nav' | 'values' | 'state'> & Partial<Pick<ScreenProps, 'frame'>> & {
  /**
   * Drawn ahead of its page beneath the cover, for the display to have met it (src/app/main.tsx, `wordsAhead`): the
   * land, the towns and the words as the page has them, and no weather asked.
   */
  ahead?: boolean;
};
const layers = ['rain', 'temperature', 'wind', 'cloud'] as const;
/** An hour's words on the Map: its layer's legend, its stamp, and each town's value, condition and storm. */
interface HourWords {
  layer: Props['address']['layer'];
  stamp: string | undefined;
  towns: Map<string, Town>;
}
/** A town's chip as an hour has it: its name and point, and its value, condition and storm. */
interface Town { name?: string; lat?: unknown; lon?: unknown; value?: string; title?: string; storm?: string }
const bound = (v: number, n: number) => Math.max(-n, Math.min(n, v));

// Visitor-only; a scrub cancels the pending read and background tabs do
// not queue a series of forecast steps while animation frames are paused.
function after(seconds: number, run: () => void) {
  const clock = createLiveClock();
  let request: number;
  const tick = () => {
    if (clock.seconds() >= seconds) run();
    else request = requestAnimationFrame(tick);
  };
  request = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(request);
}

export function LightMap({ address, values, nav, frame, state, ahead }: Props) {
  const { layer, step, kind, data, place } = address;
  const ms = values.get('place.time')?.raw;
  const canvas = useRef<HTMLCanvasElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const [base, setBase] = useState<Base>();
  const [status, setStatus] = useState('Loading map…');
  const [playing, play] = useState(false);
  const playback = useRef<ReturnType<typeof createPlayback> | null>(null);
  const [size, resize] = useState({ w: 0, h: 0 });
  const [view, move] = useState({ zoom: 1, x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const max = Math.min(STEPS, values.count('hour') || STEPS);
  const bare = !!state?.bare;
  const offline = state?.name === 'offline';
  const off = bare || offline;
  // The canvas itself holds the last successful image. Never carry a field
  // across a selection change, even when no replacement can be fetched.
  const painted = useRef<string | null>(null);
  const selection = JSON.stringify([place, data, kind, layer, step, ms]);
  useLayoutEffect(() => {
    const controller = createPlayback(after, play);
    playback.current = controller;
    return () => {
      playback.current = null;
      controller.dispose();
    };
  }, []);
  useLayoutEffect(() => {
    playback.current?.update({
      step, max, bare, offline, loading: status.startsWith('Loading'),
      go: next => nav.set({ step: next }, 'replace'),
    });
  }, [step, max, bare, offline, status, nav]);
  const clock = values.get('place.time')?.text;
  const date = values.get('place.date')?.text;
  const file = !bare && layer === 'rain' ? rainFile(values.updated?.('rain')) : undefined;
  const stamp = bare ? undefined : stampWords(step, clock, date, file);
  // AN HOUR'S WORDS COME WITH ITS PICTURE (round 42; root's Order 7, Dec 30, 2026, 7:48 AM MT: "an hour's words and chip
  // values can't show before that hour's picture"). At a step of the hour or a change of layer, the stamp, the legend and
  // the towns' values, conditions and storms stay those of the picture on the canvas till the new picture is put there
  // or the page says it has none (`landed`), and then come in the same task as it. The tabs and the hour's slider move
  // at once, as before; a place, a minute of its clock or anything else changes the words at once, as before.
  const shown = `${layer}|${step}`;
  const [landed, setLanded] = useState(ahead ? shown : '');
  const held = useRef<HourWords | null>(null);
  const holding = useRef(false);
  const landedAt = useRef<number | null>(null);
  // THE MAP'S FIRST WORDS COME WITH ITS FIRST PICTURE (round 43; root's Order 8, Dec 30, 2026, 8:56 AM MT: "Words and chips
  // never before their picture: first paint, hour steps, layer changes"). Till the Map's first picture is put there (or the
  // page says it has none), the stamp, the legend and the towns stand in their places unseen, and come in the same task as
  // it. Drawn ahead beneath the cover, with no weather (bare), offline or with the land unavailable, they stand at once, as before.
  const unseen = !ahead && !off && held.current === null && landed !== shown && status !== 'Map unavailable';
  const hide = unseen ? { visibility: 'hidden' as const } : undefined;
  // The towns themselves are the hour's too (round 43): which towns stand, their names and points are held with their
  // values till the new picture is put, so no chip comes or goes before its picture (a layer's towns can differ).
  const towns = new Map<string, Town>();
  if (base && !bare) {
    const measure = layer === 'wind' || layer === 'cloud' ? layer : 'temp';
    for (const id of values.ids('city')) {
      towns.set(id, {
        name: values.get(`city[${id}].name`)?.text,
        lat: values.get(`city[${id}].lat`)?.raw,
        lon: values.get(`city[${id}].lon`)?.raw,
        value: values.get(`city[${id}].${measure}`)?.text,
        title: values.get(`city[${id}].condition`)?.text,
        storm: values.ids('storm').find(s => values.get(`storm[${s}].city`)?.raw === id),
      });
    }
  }
  const live: HourWords = { layer, stamp, towns };
  const hour = landed !== shown && held.current !== null ? held.current : live;
  useLayoutEffect(() => {
    if (unseen || (landed !== shown && held.current !== null)) {
      if (!holding.current) { holding.current = true; landedAt.current = null; }
      return;
    }
    if (holding.current) {
      holding.current = false;
      if (landedAt.current !== null) timelineSpan('wa:map-words', landedAt.current, { words: shown });
    }
    held.current = live;
  });

  useLayoutEffect(() => {
    const node = pane.current!;
    const measure = () => resize({ w: node.clientWidth, h: node.clientHeight });
    measure();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(node);
    window.addEventListener('resize', measure);
    return () => { observer?.disconnect(); window.removeEventListener('resize', measure); };
  }, []);

  useEffect(() => {
    let active = true;
    geography().then(b => { if (active) setBase(b); }, () => { if (active) setStatus('Map unavailable'); });
    return () => { active = false; };
  }, []);

  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    const words = `${layer}|${step}`;
    if (!base) return;
    if (!ctx) { setStatus('Map unavailable'); setLanded(words); return; }
    const missing = copy.layer[layer] + ' map unavailable';
    let image: ImageData;
    const clear = () => {
      image = ctx.createImageData(base.lines.width, base.lines.height);
      paintBare(base, layer, image.data);
      ctx.putImageData(image, 0, 0);
    };
    if (typeof ms !== 'number' || !Number.isFinite(ms)) {
      painted.current = null;
      clear();
      setStatus(bare ? '' : missing);
      setLanded(words);
      return;
    }
    let forecast = false;
    let asked = true;
    const retire = requestPainting(after, {
      selection, painted, bare: bare || !!ahead, offline, clear,
      // The Map's first forecast picture is painted on the page; the worker that paints the later ones is made once it is
      // put, in a task of its own (./offPage.ts, `paintsAfter`).
      load: () => weather(layer, ms, step, data === 'showcase', kind),
      draw: read => paintSoon(base, layer, read, image.data, () => asked, ok => {
        ctx.putImageData(image, 0, 0);
        landedAt.current = timelineMs();
        forecast = !!read && (('from' in read && read.from === 'forecast') || ('family' in read && read.family === 'forecast'));
        return ok;
      }),
      report: result => {
        const tell = () => {
          if (result === 'loading') setStatus('Loading ' + copy.layer[layer].toLowerCase() + '…');
          else if (result === 'forecast') setStatus(!step && forecast ? 'Forecast' : '');
          else if (result === 'bare') setStatus('');
          else setStatus(missing);
          if (result !== 'loading') setLanded(words);
        };
        // The hour's words come in the task its picture was put in (or the page found none), not a frame after it.
        if (result === 'forecast' || result === 'missing') flushSync(tell);
        else tell();
        if (result === 'forecast') paintsAfter(base);
      },
    });
    return () => { asked = false; retire(); };
  }, [base, layer, step, ms, data, kind, bare, ahead, offline, selection]);

  const ratio = base ? base.lines.width / base.lines.height : 1;
  const w = Math.min(size.w, size.h * ratio) * view.zoom, h = w / ratio;
  const limit = (x: number, y: number, zoom: number) => ({
    zoom, x: bound(x, Math.max(0, (w * zoom / view.zoom - size.w) / 2)),
    y: bound(y, Math.max(0, (h * zoom / view.zoom - size.h) / 2)),
  });
  const { x, y } = limit(view.x, view.y, view.zoom);
  const left = (size.w - w) / 2 + x, top = (size.h - h) / 2 + y;
  const scale = (factor: number) => move(limit(x * factor, y * factor, Math.min(4, Math.max(1, view.zoom * factor))));
  const seats: { x: number; y: number; width: number }[] = [];
  const chips = !base || bare ? null : [...hour.towns].map(([id, town]) => {
    const { lat, lon, name } = town;
    if (typeof lat !== 'number' || typeof lon !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lon) || !name) return null;
    const { u, v } = locate(base, lat, lon);
    if (!Number.isFinite(u) || !Number.isFinite(v) || u < 0 || u > 1 || v < 0 || v > 1) return null;
    const cx = left + u * w, cy = top + v * h;
    if (cx < 0 || cx > size.w || cy < 0 || cy > size.h) return null;
    const value = town.value;
    const width = Math.min(175, 24 + (name.length + (value?.length ?? 0)) * 8);
    const bx = Math.max(width / 2, Math.min(size.w - width / 2, cx));
    const by = cy < 40 ? cy + 23 : cy - 23;
    if (seats.some(s => Math.abs(s.x - bx) < (width + s.width) / 2 + 6 && Math.abs(s.y - by) < 42)) return null;
    if (seats.length >= (size.w < 510 || size.h < 260 ? 4 : 11)) return null;
    seats.push({ x: bx, y: by, width });
    const storm = town.storm;
    return <span key={id} className={styles.pin} style={{ left: cx, top: cy, ...hide }} data-selected={place === id} data-warning={!!storm}>
      <button style={{ left: bx - cx, top: by - cy, maxWidth: width }} title={town.title}
        onClick={() => storm ? nav.go('storm', { storm }) : id === place ? nav.go('now') : nav.set({ place: id })}>
        {name}{value && <strong> {value}</strong>}
      </button>
    </span>;
  });
  const legend = copy.legend[hour.layer];
  const bar = Math.max(44, 44 * (frame?.s ?? 1));
  const inset = frame && {
    top: frame.top + bar + 10,
    bottom: frame.layout === 'iphone' ? Math.max(22, frame.insets.bottom + 4) + bar + 8 : Math.max(8, frame.insets.bottom),
    left: frame.insets.left, right: frame.insets.right,
  };
  return <section className={styles.root} data-light-map="" data-part="visitor-map" style={inset} aria-label="Weather map">
    <header>
      <div className={styles.title}>{copy.mapTitle.wide}<small>{values.get('place.date')?.text}</small></div>
      <div className={styles.tabs} data-layer-row="">
        {layers.map(l => <button key={l} aria-pressed={l === layer} onClick={() => { if (playing) playback.current?.toggle(); nav.set({ layer: l }); }}>{copy.layer[l]}</button>)}
      </div>
      <div className={styles.legend} style={hide}><i style={{ background: LEGEND_BAR[hour.layer] }}/>
        <span>{legend.low}</span><span>{legend.high}{'unit' in legend ? ' ' + legend.unit : ''}</span>
      </div>
    </header>
    <div ref={pane} className={styles.map}>
      <canvas ref={canvas} width={base?.lines.width} height={base?.lines.height}
        style={{ width: w, height: h, left, top, cursor: view.zoom > 1 ? 'grab' : 'default' }}
        tabIndex={0} aria-label={'United States ' + copy.layer[layer] + ' map. Plus and minus to zoom, arrows to pan.'}
        onKeyDown={e => {
          if (e.key === '+' || e.key === '=') scale(2);
          else if (e.key === '-') scale(.5);
          else if (e.key.startsWith('Arrow')) move(limit(x + (e.key === 'ArrowLeft' ? 60 : e.key === 'ArrowRight' ? -60 : 0),
            y + (e.key === 'ArrowUp' ? 60 : e.key === 'ArrowDown' ? -60 : 0), view.zoom));
          else return;
          e.preventDefault(); e.stopPropagation();
        }}
        onPointerDown={e => { if (view.zoom > 1) { drag.current = { x: e.clientX - x, y: e.clientY - y }; e.currentTarget.setPointerCapture(e.pointerId); } }}
        onPointerMove={e => { if (drag.current) move(limit(e.clientX - drag.current.x, e.clientY - drag.current.y, view.zoom)); }}
        onLostPointerCapture={() => { drag.current = null; }} />
      {chips}
      <div className={styles.zoom}><button aria-label="Zoom in" disabled={view.zoom >= 4} onClick={() => scale(2)}>+</button>
        <button aria-label="Zoom out" disabled={view.zoom <= 1} onClick={() => scale(.5)}>−</button></div>
    </div>
    <div className={styles.caption} role="status">
      {state?.words || (bare ? copy.state.noWeather : status || (!step && view.zoom === 1 && values.get('map.headline')?.text))}
      {state?.note && <small>{state.note}</small>}
    </div>
    <footer>
      <button aria-label={playing ? copy.readAloud.pause : copy.readAloud.play} disabled={off} onClick={() => playback.current?.toggle()}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d={playing ? 'M4 2h3v14H4zM11 2h3v14h-3z' : 'M4 2l12 7-12 7z'}/></svg>
      </button>
      <button onClick={() => playback.current?.now()}>{copy.nowLabel}</button>
      <input type="range" aria-label="Forecast hour" min={0} max={max} step={1} value={step} aria-valuetext={unseen ? undefined : hour.stamp}
        disabled={bare} onChange={e => playback.current?.scrub(Number(e.target.value))}/>
      {!bare && <output style={hide}>{hour.stamp}</output>}
    </footer>
  </section>;
}
