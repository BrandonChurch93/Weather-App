// The live renderer's first paint and context-loss surface. No canvas context,
// request, store, ticker, copy of the controls, or renderer import.
import { underPropsOf } from '../frame/face';
import { placesSeen } from '../frame/placesSeen';
import type { Address, ScreenProps } from '../screens/contract';
import { screenIcons } from '../screens/icons';
import { hourShown } from '../screens/now/ring';
import { ringSeen } from '../screens/now/ringSeen';
import places from '../screens/places';
import { pictureBox } from '../screens/shared/picture';
import { Pillars, Plate, Platforms, reading, Ring, ringData, Tonight } from './forecast';
import { codeNumber, glass, Jewel, Optics, rim } from './glass';
import { Instrument } from './instruments';
import { Ripples, Sky } from './sky';
import styles from './scene.module.css';

type LightProps = ScreenProps & { forecast?: boolean; under?: Readonly<Address> | null };

function SmallIcons(props: ScreenProps) {
  return (
    <>
      {screenIcons(props).map(({ id, code, rect, phase }) => {
        // The search pin, back arrow and magnifier already live in the overlay.
        if (code === 'pin' || !phase) return null;
        const { x, y, width: w, height: h } = rect;
        if (codeNumber(code)) return <Jewel key={id} x={x + w / 2} y={y + h / 2} size={w} raw={code} />;
        return (
          <g key={id} transform={`translate(${x + w / 2} ${y + h / 2}) scale(${w / 100})`} stroke={rim} strokeWidth="4" fill={glass}>
            {code === 'drop' && <path d="M0-43Q-57 36 0 40Q57 36 0-43" />}
            {code === 'wind' && <use href="#ls-wind" stroke="none" />}
            {code === 'gauge' && (
              <>
                <circle r="37" />
                <path d="M-5 4L17-22L3 8Z" fill="white" />
              </>
            )}
            {code === 'clear-night' && <use href="#ls-luna" transform="scale(-1 1)" stroke="none" />}
            {(code === 'sunrise' || code === 'sunset') && (
              <>
                <use href="#ls-sol" transform="translate(0 -6) scale(.78)" stroke="none" />
                <path d="M-45 21H45M-31 32H31" strokeWidth="6" />
              </>
            )}
          </g>
        );
      })}
    </>
  );
}

function Domes(props: ScreenProps) {
  const cells = placesSeen(props, places.parts)?.cells ?? [];
  return (
    <>
      {cells.map(({ id, x, y, width }) => {
        const values = props.values.of?.(id) ?? (id === props.address.place ? props.values : null);
        const size = Math.min(width * 1.01, y * 0.5, props.frame.H * 0.28);
        const cx = x + width / 2,
          base = y - size * 0.3;
        return (
          <g key={id}>
            <Plate x={cx} y={base} width={size} />
            <g transform={`translate(${cx} ${base}) scale(${size / 100})`}>
              <path d="M-45 0V-55A45 45 0 0 1 45-55V0A45 7 0 0 1-45 0" fill={glass} stroke={rim} strokeWidth="1.1" />
              <path d="M-39-22V-57Q-38-85-11-92" stroke="#fff" fill="none" opacity=".7" />
              <Jewel raw={values?.get('now.condition')?.raw} size={76} x={0} y={-44} />
            </g>
          </g>
        );
      })}
    </>
  );
}

function Storm({ values, frame }: ScreenProps) {
  const event = values.get('storm.event')?.text;
  if (!event) return null;
  const icon = /tornado/i.test(event) ? 'I33' : /hurricane|tropical/i.test(event) ? 'I34' : /thunderstorm/i.test(event) ? 'I17' : null;
  if (!icon) return null;
  const { x, y, width, height } = pictureBox(frame, 'storm');
  const cx = x + width / 2;
  return (
    <>
      <Plate x={cx} y={y + height} width={width * 0.88} />
      <Jewel x={cx} y={y + height * 0.5} raw={icon} large size={Math.min(width, height)} />
    </>
  );
}

function Conditions({ props, raw, horizon }: { props: ScreenProps; raw: unknown; horizon: number }) {
  const { frame } = props;
  const ring = ringSeen(frame);
  const box = pictureBox(frame, 'now');
  const x = ring?.x ?? box.x + box.width / 2;
  const code = codeNumber(raw);
  const cloud = code === 5 || (code !== null && code >= 11 && code <= 24);
  // The rainbow's outer arc projects beyond the cloud's silhouette. Leave
  // room for the four-o'clock marker even at the smallest phone radius.
  const size = ring ? ring.radiusPx * (code === 16 ? 1.2 : cloud ? 1.52 : 1.31) : Math.min(box.width, box.height * (cloud ? 1.53 : 1.02));
  const y = ring ? ring.y - (cloud ? ring.radiusPx * 0.08 : 0) : box.y + box.height * (cloud ? 0.65 : 0.54);
  if (!code || frame.layout === 'glance') return null;
  return (
    <>
      <Ripples x={x} y={Math.max(y + size * 0.45, horizon + size * 0.105)} size={size * 0.97} />
      <Jewel x={x} y={y} size={size} raw={raw} large />
    </>
  );
}

const DAY_MS = 86_400_000;
/** How long after the sun's rise and before its set the sky keeps its low light, ms. */
export const LOW_SUN_MS = 45 * 60_000;
/**
 * Whether the sky is the day's: the sun well up. By the place's own rise and set where the values hold them (an hour
 * of another day is read on today's, a day apart to the minute or two); where they do not (the Map, Places), by the
 * minutes of the place's day, on hours that are day in every month in the lower 48 (9:00 AM to 3:30 PM).
 */
export function dayStands(instant: number | null, rise: number | null, set: number | null, worldMinutes: number): boolean {
  if (instant !== null && rise !== null && set !== null && set > rise) {
    const since = (((instant - rise) % DAY_MS) + DAY_MS) % DAY_MS;
    return since > LOW_SUN_MS && since < set - rise - LOW_SUN_MS;
  }
  if (!Number.isFinite(worldMinutes)) return false;
  const minutes = ((worldMinutes % 1440) + 1440) % 1440;
  return minutes >= 9 * 60 && minutes <= 15 * 60 + 30;
}

export function LightScene(props: LightProps) {
  const { frame, under, forecast, reducedMotion } = props;
  const { W, H, layout } = frame;
  const behind = props.address.route === 'search' && under && (layout === 'desktop' || layout === 'ipad');
  const current = behind ? underPropsOf(props, under) : props;
  const { values, address, state } = current;
  const { route } = address;
  // THE FORECAST HAS ITS SIMPLE PICTURE TOO (Brandon's word, relayed by the lead Dec 28, 2026, 11:55 PM MST): the
  // hours' icons on their glass line, and the days' pillars, stand under the Forecast's readings as the 3D picture's
  // do, so the page is not an empty sky until the 3D picture takes its place. `forecast` still names the page, and
  // while the picture laid is not yet the Forecast's own (the instant its page comes) no other page's stands under it.
  const visible = !state.bare && (!forecast || route === 'tonight' || route === 'week');
  const now = visible && route === 'now';
  const ring = now ? ringSeen(frame) : null;
  const data = ring ? ringData(values) : null;
  const selected = ring ? hourShown(current) : null;
  const raw = state.bare ? null : values.get(selected ? `hour[${selected.k}].icon` : 'now.condition')?.raw;
  const instant = reading(values, selected ? `hour[${selected.k}].label` : 'place.time');
  const rise = reading(values, 'sun.rise'),
    set = reading(values, 'sun.set');
  const night = instant !== null && rise !== null && set !== null && !selected && (instant < rise || instant > set);
  const day = dayStands(instant, rise, set, current.time.worldMinutes);
  const horizon = ring ? ring.y + ring.radiusPx * 0.34 : H * (route === 'now' ? 0.62 : 0.68);
  return (
    <svg
      className={styles.scene + (reducedMotion ? '' : ' ' + styles.live)}
      aria-hidden="true"
      focusable="false"
      data-light-scene=""
      data-ring={data ? layout : undefined}
      data-light-route={forecast ? 'forecast' : route}
      width={W}
      height={H}
      viewBox={`0 0 ${Math.max(W, 1)} ${Math.max(H, 1)}`}
    >
      <Optics />
      <Sky width={W} height={H} horizon={horizon} code={codeNumber(raw)} night={night} day={day} />
      {visible && (
        <g key={route} className={styles.arrive}>
          {now && <Conditions props={current} raw={raw} horizon={horizon} />}
          {now && <Platforms {...current} />}
          {ring && data && <Ring pose={ring} data={data} props={current} />}
          {route === 'week' && <Pillars {...current} />}
          {route === 'tonight' && <Tonight {...current} />}
          {route === 'places' && <Domes {...current} />}
          {(route === 'storm' || route === 'warning') && <Storm {...current} />}
          {layout !== 'glance' && ['humidity', 'wind', 'pressure', 'sun', 'moon'].includes(route) && <Instrument {...current} />}
          <SmallIcons {...current} />
        </g>
      )}
      {behind && <SmallIcons {...props} />}
    </svg>
  );
}
