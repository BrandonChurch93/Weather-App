import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { firstHour, hourColumns } from './hourRail';
import type { ForecastPeriod, ForecastView } from '../../data/forecastView';
import { writePercent, writeTemp } from '../../data/units';
import type { FrameLayout } from '../layout/layout';
import { copy, joined, visitorNavigationCopy } from '../copy';
import { hourName, nextIndex, selected, temperature, type ForecastMode, type Selection } from './selection';
import styles from './forecast.module.css';

export interface ForecastProps {
  data?: ForecastView | null;
  place?: string;
  status?: string | null;
  frame?: FrameLayout;
  onNow: () => void;
  initialMode?: ForecastMode;
  onMode?: (mode: ForecastMode) => void;
  onPreview?: (period: ForecastPeriod, mode: ForecastMode) => void;
}

function clearance(frame?: FrameLayout): CSSProperties | undefined {
  if (!frame) return;
  const height = Math.max(44, 44 * frame.s);
  // Reference pitches from screens/week.tsx. The whole track is centred on
  // the stage, even when a wide screen letterboxes the reference picture.
  const pitch = { desktop: 156.4, ipad: 138.7, iphone: 51.3, short: 0, glance: 0 }[frame.layout];
  return {
    ...(pitch ? { ['--week-width' as string]: (7 * pitch * frame.s) + 'px' } : {}),
    top: frame.top + height + 10,
    bottom: frame.layout === 'iphone' ? Math.max(22, frame.insets.bottom + 4) + height + 8 : frame.foot,
    left: frame.insets.left, right: frame.insets.right,
  };
}

function Conditions({ period }: { period: ForecastPeriod }) {
  const extra = period.detail && period.detail !== period.summary ? period.detail : null;
  return <>
    <div className={styles.reading}>
      {period.tempF !== null && <strong>{writeTemp(period.tempF)}</strong>}
      <div>
        {period.summary && <h2>{period.summary}</h2>}
        <div className={styles.metrics}>
          <span>{copy.page.wind} <b>{period.wind ?? 'Unavailable'}</b></span>
          <span>Precipitation <b>{period.pop === null ? 'Unavailable' : writePercent(period.pop)}</b></span>
        </div>
      </div>
    </div>
    {(extra || period.humidity !== null || period.dewpointF !== null) &&
      <details className={styles.details}>
        <summary>Forecast details</summary>
        <div>
          {extra && <p>{extra}</p>}
          <div className={styles.metrics}>
            {period.humidity !== null && <span>{copy.page.humidity} <b>{writePercent(period.humidity)}</b></span>}
            {period.dewpointF !== null && <span>{copy.dewPoint(writeTemp(period.dewpointF))}</span>}
          </div>
        </div>
      </details>}
  </>;
}

function Timeline({ data, mode, index, choose }: {
  data: ForecastView; mode: ForecastMode; index: number; choose: (index: number) => void;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const daily = mode === 'daily';
  const { days, hours, zone } = data;
  const count = daily ? days.length : hours.length;
  useLayoutEffect(() => {
    const row = rail.current;
    if (!row) return;
    const reveal = () => {
      const item = row.children[index] as HTMLElement | undefined;
      if (!item) return;
      if (!daily) {
        const style = getComputedStyle(row);
        const width = row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        if (width <= 0) return;
        const gap = parseFloat(style.columnGap) || 0;
      const resolved = parseFloat(getComputedStyle(item).minWidth);
      const minimum = Math.max(width * 0.08, Number.isFinite(resolved) ? resolved : 72);
        const visible = hourColumns(width, minimum, gap, count);
        const slot = (width + gap) / visible - gap;
        row.style.setProperty('--hour-slot', `${slot}px`);
        const first = Math.round(row.scrollLeft / (slot + gap));
        const start = index < first || index >= first + visible
          ? firstHour(index, visible, count)
          : Math.max(0, Math.min(count - visible, first));
        row.scrollLeft = start * (slot + gap);
        return;
      }
      const left = item.offsetLeft, right = left + item.offsetWidth;
      if (left < row.scrollLeft || right > row.scrollLeft + row.clientWidth) {
        row.scrollLeft = left - (row.clientWidth - item.offsetWidth) / 2;
      }
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(row);
    return () => observer.disconnect();
  }, [index, mode, count]);

  return <div className={styles.timeline}>
    <div className={styles.rail} data-mode={mode} ref={rail} role="group" aria-label={daily ? 'Forecast days' : 'Forecast hours'}
      onKeyDown={event => {
        const next = nextIndex(event.key, index, count);
        if (next === null || event.metaKey || event.ctrlKey || event.altKey) return;
        event.preventDefault();
        choose(next);
        (rail.current?.children[next] as HTMLButtonElement | undefined)?.focus({ preventScroll: true });
      }}>
      {daily ? days.map((day, i) => (
        <button key={day.date} type="button" aria-pressed={i === index} tabIndex={i === index ? 0 : -1}
          aria-label={joined(day.dateLabel, 'High ' + temperature(day.highF), ...(day.lowF === null ? [] : ['Low ' + temperature(day.lowF)]))}
          onClick={() => choose(i)}>
          <span>{day.dateLabel.split(',')[0]}</span>
          <b>{temperature(day.highF)}</b>
          {/* A day the forecast gives no night for (its last) has no low: its line is kept and left empty, not a dash. */}
          {day.lowF === null ? <small aria-hidden="true">{'\u00a0'}</small> : <small>{temperature(day.lowF)}</small>}
        </button>
      )) : hours.map((hour, i) => (
        <button type="button" key={hour.id} aria-pressed={i === index} tabIndex={i === index ? 0 : -1}
          aria-label={joined(hour.dateLabel, hour.label, temperature(hour.tempF), ...(hour.pop === null ? [] : ['Precipitation ' + writePercent(hour.pop)]))}
          onClick={() => choose(i)}>
          <span>{i > 0 && hour.date !== hours[i - 1].date && hour.dateLabel.split(',')[0] + ' · '}{hour.label}</span>
          <b>{temperature(hour.tempF)}</b>
          <small>{hour.pop === null ? '–' : writePercent(hour.pop)}</small>
        </button>
      ))}
    </div>
    {!daily && count > 1 &&
      <div className={styles.track}>
        <button type="button" aria-label="Previous hour" disabled={index === 0} onClick={() => choose(index - 1)}>‹</button>
        <input type="range" min={0} max={count - 1} value={index} aria-label="Forecast hour"
          aria-valuetext={hourName(hours[index], zone)} onChange={event => choose(event.currentTarget.valueAsNumber)} />
        <button type="button" aria-label="Next hour" disabled={index === count - 1} onClick={() => choose(index + 1)}>›</button>
      </div>}
  </div>;
}

/** Visitor layer only. Mount keyed by place over the existing scene, not the capture interface. */
export function Forecast({ data, place, status, frame, onNow, initialMode = 'hourly', onMode, onPreview }: ForecastProps) {
  const [selection, setSelection] = useState<Selection>({ mode: initialMode });
  // A history traversal can change routes without replacing this component.
  // Do not reset the user's choice when the shell simply redraws a frame.
  const [routeMode, setRouteMode] = useState(initialMode);
  if (initialMode !== routeMode) {
    setRouteMode(initialMode);
    setSelection({ ...selection, mode: initialMode });
  }
  const current = data ? selected(data, selection) : null;
  const mode = current?.mode ?? selection.mode;
  const period = current?.period, day = current?.day;
  const changeMode = useEffectEvent(() => { onMode?.(mode); });
  useEffect(() => { changeMode(); }, [mode]);
  const preview = useEffectEvent(() => { if (period) onPreview?.(period, mode); });
  useEffect(() => { preview(); }, [mode, period?.id, period?.icon, period?.tempF, period?.summary,
    period?.isDaytime, period?.wind, period?.pop, period?.humidity, period?.dewpointF, period?.endMs, period?.detail]);
  return <section className={styles.forecast} aria-label={visitorNavigationCopy.forecast} style={clearance(frame)}
    data-part="visitor-forecast" data-forecast={mode}>
    <div className={styles.content}>
      <header className={styles.header}>
        <button type="button" className={styles.back} onClick={onNow}>{copy.backTo(copy.tab.now)}</button>
        <div className={styles.modes} role="group" aria-label="Forecast period">
          <button type="button" disabled={!!period && !data?.hours.length} aria-pressed={mode === 'hourly'}
            onClick={() => setSelection({ ...selection, mode: 'hourly' })}>Hourly</button>
          <button type="button" disabled={!!period && !data?.days.length} aria-pressed={mode === 'daily'}
            onClick={() => setSelection({ ...selection, mode: 'daily' })}>Daily</button>
        </div>
      </header>
      <div className={styles.summary}>
        {place && <h1>{place}</h1>}
        {status && <p role="status">{status}</p>}
        {data && period ? <>
          <div className={styles.time} aria-live="polite" aria-atomic="true">
            {day ? joined(day.dateLabel, period.label) : hourName(period, data.zone)}
          </div>
          {day && day.periods.length > 1 &&
            <div className={styles.periods} role="group" aria-label="Time of day">
              {day.periods.map(item => <button key={item.id} type="button" aria-pressed={item.id === period.id}
                onClick={() => setSelection({ ...selection, mode, period: item.id })}>{item.label}</button>)}
            </div>}
          <Conditions period={period} />
        </> : !status && <p role="status">Forecast unavailable for this location.</p>}
      </div>
      {data && period && current && <Timeline data={data} mode={mode} index={current.index}
        choose={i => setSelection(mode === 'daily'
          ? { ...selection, mode, date: data.days[i].date, period: undefined }
          : { ...selection, mode, hour: data.hours[i].id })} />}
    </div>
  </section>;
}
