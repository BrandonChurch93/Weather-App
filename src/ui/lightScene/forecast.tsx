import type { CSSProperties } from 'react';
import { VISITOR_MS } from '../../motion/visitor';
import { tubeLine, tubeTempNames } from '../../scenes/tonight/line';
import { HOUR_POINTS, HOURS_AHEAD } from '../../scenes/tonight/settings';
import { weekColumns } from '../frame/week';
import type { ScreenProps, ValueName, Values } from '../screens/contract';
import { onFace } from '../screens/now/hourWords';
import { hoursShown } from '../screens/now/hoursFrom';
import { hourShown } from '../screens/now/ring';
import type { RingSeen } from '../screens/now/ringSeen';
import { stagedOn } from '../screens/shared/staged';
import week from '../screens/week';
import { glass, Jewel, rim } from './glass';
import { Ripples } from './sky';
import styles from './scene.module.css';

export function reading(values: Values, name: ValueName) {
  const n = values.get(name)?.raw;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
}

export function Plate({ x, y, width }: { x: number; y: number; width: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${width / 100})`}>
      <ellipse rx="53" ry="12" cy="12" fill="#010918" opacity=".56" />
      <path d="M-50 0V10A50 8 0 0 0 50 10V0Z" fill={glass} stroke={rim} strokeWidth="1.4" />
      <ellipse rx="50" ry="8" fill="#182d44" stroke={rim} strokeWidth="1.8" />
      <ellipse rx="47" ry="6" fill="url(#ls-mist)" opacity=".68" stroke="#d7ddf1" />
      <ellipse rx="35" ry="8" fill="url(#ls-flare)" opacity=".54" />
    </g>
  );
}

export function Platforms({ values, frame }: ScreenProps) {
  const row = weekColumns(frame);
  if (!row || frame.bands?.weekIcons === false) return null;
  const w = Math.min((row.xs[1] - row.xs[0]) * 0.79, frame.s * (frame.layout === 'iphone' ? 44 : 132));
  const y = row.top - 0.32 * w;
  return (
    <>
      {row.xs.map((x, i) => {
        const icon = values.get(`day[${i}].icon`)?.raw;
        return icon && i < values.count('day') ? (
          <g key={i}>
            <Plate x={x} y={y} width={w} />
            <Jewel x={x} y={y - w * 0.41} size={w * 0.76} raw={icon} />
          </g>
        ) : null;
      })}
    </>
  );
}

export function ringData(values: Values) {
  const time = values.get('place.time')?.text;
  const start = time ? onFace(time) : null;
  const seats = hoursShown(values, 12).flatMap((k, i) => {
    if (k >= values.count('hour')) return [];
    const label = values.get(`hour[${k}].label`)?.text;
    const face = label ? onFace(label) : null;
    if (face === null || reading(values, `hour[${k}].temp`) === null) return [];
    return [{ k, i, face, raw: values.get(`hour[${k}].icon`)?.raw }];
  });
  return start === null || !seats.length ? null : { start, seats };
}

const turn = Math.PI / 6;
const glassMs = VISITOR_MS.ring / 2;
const closedMs = VISITOR_MS.room + glassMs;
const apart = glassMs / 14;
const ticks = Array.from({ length: 60 }, (_, i) => {
  const a = (i * turn) / 5;
  const b = i % 5 ? 91 : 88;
  return `M${96 * Math.sin(a)},${-96 * Math.cos(a)}L${b * Math.sin(a)},${-b * Math.cos(a)}`;
}).join('');

export function Ring({ pose, data, props }: { pose: RingSeen; data: NonNullable<ReturnType<typeof ringData>>; props: ScreenProps }) {
  const { x, y, radiusPx: r } = pose;
  const { start, seats } = data;
  const hand = hourShown(props);
  const face = hand ? (onFace(hand.label) ?? start) : start;
  const timing = { '--draw': glassMs + 'ms', '--room': VISITOR_MS.room + 'ms' } as CSSProperties;
  // Only generated integer indices reach the selector. The label belongs to
  // Frame, so it retains its press target, focus, and accessibility semantics.
  const labelCSS = seats
    .map(
      ({ k, i }) =>
        `[data-light-scene][data-ring] ~ [data-interface][data-route="now"] [data-part="hour:${k}"]{--ls-seat:${closedMs + (i + 0.9) * apart}ms}`,
    )
    .join('');
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 100})`} style={timing}>
      <style>{labelCSS}</style>
      <g transform={`rotate(${start * 30 - 90})`} fill="none" strokeDasharray="1" strokeLinecap="round">
        {[6, 4.6, 2.3, 0.68].map((w, i) => (
          <circle key={w} className={styles.trace} r="100" pathLength={1} stroke={[rim, '#132b48', rim, '#fff4dc'][i]} strokeWidth={w} />
        ))}
      </g>
      <path className={styles.seat} style={{ animationDelay: closedMs + 'ms' }} d={ticks} stroke={rim} strokeWidth=".65" fill="none" />
      {seats.map(({ k, i, face, raw }) => (
        <g key={k} className={styles.seat} style={{ animationDelay: closedMs + i * apart + 'ms' }}>
          <Jewel x={100 * Math.sin(face * turn)} y={-100 * Math.cos(face * turn)} size={26} raw={raw} />
        </g>
      ))}
      <g transform={`translate(${100 * Math.sin(face * turn)} ${-100 * Math.cos(face * turn)})`}>
        <circle r="16" fill="url(#ls-flare)" />
        <circle r="3.8" fill="white" stroke={rim} />
      </g>
    </g>
  );
}

// Reuse the screen's exact columns including the Short layout and phone
// narrow-frame squeeze. No DOM measurement or second table of breakpoints.
export function pillarRows(props: ScreenProps) {
  const { frame, values } = props;
  const rows = week.parts(props).flatMap(({ name, at }) => {
    if (!name.startsWith('day:')) return [];
    const i = Number(name.slice(4));
    const inFrame = at.space === 'frame';
    const w = (at.width ?? 0) * (inFrame ? 1 : frame.s);
    const x = (inFrame ? at.x : frame.x(at.x, at.from?.[0])) + w / 2;
    const y = inFrame ? at.y : frame.y(at.y, at.from?.[1]);
    return [{ x, y, w, high: reading(values, `day[${i}].high`), raw: values.get(`day[${i}].icon`)?.raw }];
  });
  const highs = rows.flatMap((row) => (row.high === null ? [] : [row.high]));
  const lo = Math.min(...highs),
    hi = Math.max(...highs);
  return rows.map((row) => ({ ...row, ratio: row.high === null ? null : lo === hi ? 0.5 : (row.high - lo) / (hi - lo) }));
}

export function Pillars(props: ScreenProps) {
  const { frame } = props;
  const rows = pillarRows(props);
  return (
    <>
      {rows.map(({ x, y, w, ratio, raw }, i) => {
        const width = Math.min(w * 0.64, frame.H * 0.095);
        const base = y - width * 0.5;
        const height = ratio === null ? 0 : Math.min(base * 0.44, frame.H * 0.36) * (0.38 + 0.62 * ratio);
        const size = Math.min(w * 1.08, frame.H * 0.15);
        return (
          <g key={i} transform={`translate(${x} ${base})`}>
            <Ripples x={0} y={0} size={width * 2} />
            {height > 0 && (
              <g stroke={rim} strokeWidth={width * 0.024}>
                <rect x={-width / 2} y={-height} width={width} height={height} rx={width / 2} fill={glass} />
                <ellipse cy={-height * 0.43} rx={width * 0.41} ry={height * 0.43} fill="url(#ls-mist)" opacity=".62" stroke="none" />
                <ellipse cy={-width * 0.06} rx={width / 2} ry={width * 0.13} fill={glass} />
                <ellipse cx={-width * 0.38} cy={-height * 0.65} rx={width * 0.1} ry={height * 0.4} fill="url(#ls-flare)" stroke="none" />
              </g>
            )}
            <Jewel raw={raw} x={0} y={-height - size * 0.56} size={size} />
          </g>
        );
      })}
    </>
  );
}

export function Tonight({ frame, values }: ScreenProps) {
  const stage = stagedOn(frame, 'tonight');
  const { as, scale } = stage;
  const temps = tubeTempNames(as).map((name) => reading(values, name));
  const line = tubeLine(as, temps);
  const points = HOUR_POINTS[as].flatMap(([x], i) => {
    const k = i ? HOURS_AHEAD[as][i] + 1 : 0;
    if (temps[i] === null || !values.get(`hour[${k}].label`)) return [];
    const raw = values.get(k === 0 ? 'now.condition' : `hour[${k}].icon`)?.raw;
    return [{ x: stage.x(x), y: stage.y(line.under[i]), i, raw }];
  });
  if (!points.length) return null;
  const size = scale * (as === 'iphone' ? 52 : 100);
  let d = '';
  points.forEach(({ x, y, i }, j) => {
    const prev = points[j - 1];
    if (!prev || prev.i + 1 !== i) d += `M${x} ${y}`;
    else {
      const mid = (x + prev.x) / 2;
      d += `C${mid} ${prev.y} ${mid} ${y} ${x} ${y}`;
    }
  });
  return (
    <>
      {/* The shared stage has a reference line for missing readings. Keep the
        icon seats but never present that reference line as a live trend. */}
      {temps.every((t) => t !== null) &&
        [0.22, 0.16, 0.08, 0.014].map((w, i) => (
          <path key={w} d={d} fill="none" stroke={[rim, '#172b3f', rim, 'white'][i]} strokeWidth={size * w} strokeLinecap="round" />
        ))}
      {points.map(({ x, y, raw, i }) => (
        <Jewel key={i} raw={raw} x={x} y={y - size * 0.71} size={size} />
      ))}
    </>
  );
}
