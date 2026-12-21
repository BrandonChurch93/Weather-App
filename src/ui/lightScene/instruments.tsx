import { NEEDLE_DEG_PER_INHG, NEEDLE_STOP_DEG, NEEDLE_UP_INHG } from '../../scenes/instruments.settings';
import type { ScreenProps } from '../screens/contract';
import { pictureBox } from '../screens/shared/picture';
import { reading } from './forecast';
import { glass, Moon, rim } from './glass';
import { Ripples } from './sky';

const drop = 'M-2-47Q0-51 2-47C9-25 28 0 26 22C24 57-24 57-26 22C-28 0-9-25-2-47Z';
const dialTicks = Array.from({ length: 60 }, (_, i) => {
  const a = (i * Math.PI) / 30,
    end = i % 5 ? 39 : 37;
  return `M${41 * Math.sin(a)} ${-41 * Math.cos(a)}L${end * Math.sin(a)} ${-end * Math.cos(a)}`;
}).join('');
const clamp = (fraction: number) => Math.max(0, Math.min(1, fraction));

export function needleAngle(pressure: number) {
  return Math.max(-NEEDLE_STOP_DEG, Math.min(NEEDLE_STOP_DEG, (pressure - NEEDLE_UP_INHG) * NEEDLE_DEG_PER_INHG));
}

function Compass({ angle, wind }: { angle: number | null; wind: boolean }) {
  return (
    <>
      {[5, 3, 1.5].map((w, i) => (
        <circle key={w} r="45" fill="none" stroke={[rim, '#1d3046', rim][i]} strokeWidth={w} />
      ))}
      <circle r="43" stroke="#bfdafc" fill="none" strokeWidth=".35" />
      <path d={dialTicks} stroke={rim} strokeWidth=".35" />
      {[0, 90, 180, 270].map((a) => (
        <path key={a} transform={`rotate(${a})`} d="M0-51L2-46L0-41L-2-46Z" fill={glass} stroke={rim} strokeWidth=".4" />
      ))}
      {wind ? (
        <use href="#ls-wind" transform="translate(-13 -1) scale(.85 .59)" opacity=".84" />
      ) : (
        <g fill={glass} stroke={rim} strokeWidth=".6">
          {[15, 14, 12, 10, 8, 6, 4].map((r) => (
            <circle key={r} r={r} />
          ))}
        </g>
      )}
      {angle !== null && (
        <g transform={`rotate(${angle})`} fill={glass} stroke={rim} strokeWidth=".52">
          <path d={wind ? 'M0-33L5-23L1-25V31H-1V-25L-5-23Z' : 'M0-36L1.8 0L0 3L-1.8 0Z'} />
          <circle r="2.7" fill="url(#ls-frost)" />
        </g>
      )}
      <circle cx="-43" cy="1" r="8" fill="url(#ls-flare)" />
    </>
  );
}

function Moisture({ value }: { value: number }) {
  const y = 48 - 96 * clamp(value / 100);
  return (
    <>
      <defs>
        <clipPath id="ls-drop">
          <path d={drop} />
        </clipPath>
      </defs>
      <path d={drop} fill={glass} stroke={rim} strokeWidth="1.1" />
      <g clipPath="url(#ls-drop)">
        <rect x="-30" y={y} width="60" height="100" fill="#0a4278" opacity=".62" />
        <ellipse cx="22" cy="26" rx="37" ry="50" fill="url(#ls-mist)" />
        <ellipse cx="22" cy="19" rx="10" ry="31" fill="url(#ls-flare)" />
        <ellipse cy={y} rx="28" ry=".75" fill={rim} />
        {Array.from({ length: 28 }, (_, i) => (
          <path d={`M-26 ${i * 2 - 21}h${i % 5 ? 9 : 13}`} key={i} stroke={rim} strokeWidth=".27" />
        ))}
      </g>
      <path d={drop} transform="scale(.94 .98)" fill="none" stroke={rim} strokeWidth=".38" />
      <circle cx="-24" cy="10" r="5" fill="url(#ls-flare)" />
    </>
  );
}

function SolarPath({ values }: ScreenProps) {
  const rise = reading(values, 'sun.rise'),
    set = reading(values, 'sun.set'),
    now = reading(values, 'place.time');
  if (rise === null || set === null || now === null || set <= rise) return null;
  const a = clamp((now - rise) / (set - rise)) * Math.PI;
  return (
    <>
      {[6, 4, 2].map((w, i) => (
        <path key={w} d="M-46 0A46 46 0 0 1 46 0" stroke={[rim, '#142d4e', rim][i]} strokeWidth={w} fill="none" />
      ))}
      {Array.from({ length: 31 }, (_, i) => (
        <path key={i} d={i % 5 ? 'M0-41v2' : 'M0-41v4'} transform={`rotate(${6 * i - 90})`} stroke={rim} strokeWidth=".35" />
      ))}
      {now >= rise && now <= set && <use href="#ls-sol" transform={`translate(${-34 * Math.cos(a)} ${-34 * Math.sin(a)}) scale(.24)`} />}
    </>
  );
}

export function Instrument(props: ScreenProps) {
  const {
    frame,
    address: { route },
    values,
  } = props;
  const box = pictureBox(frame, route, true);
  const { x, y, width, height } = box;
  const cx = x + width / 2,
    cy = y + height / 2;
  const sun = route === 'sun';
  const span = sun ? Math.min(width, height * 2) : route === 'humidity' ? Math.min(width / 0.54, height) : Math.min(width, height);
  let body;
  if (route === 'sun') body = <SolarPath {...props} />;
  if (route === 'wind') {
    const speed = reading(values, 'wind.speed'),
      bearing = reading(values, 'wind.deg');
    if (speed === null && bearing === null) return null;
    body = <Compass wind angle={bearing === null || speed === 0 ? null : bearing + 180} />;
  }
  if (route === 'pressure') {
    const pressure = reading(values, 'pres.value');
    if (pressure === null) return null;
    body = <Compass wind={false} angle={needleAngle(pressure)} />;
  }
  if (route === 'moon') {
    const lit = reading(values, 'moon.lit');
    if (lit === null) return null;
    body = (
      <g transform="scale(1.23)">
        <Moon fraction={clamp(lit / 100)} waxing={values.get('moon.phase')?.raw !== false} />
      </g>
    );
  }
  if (route === 'humidity') {
    const humidity = reading(values, 'hum.value');
    if (humidity === null) return null;
    body = <Moisture value={humidity} />;
  }
  return body ? (
    <>
      <Ripples x={cx} y={y + height} size={width * 1.15} />
      <g transform={`translate(${cx} ${sun ? y + height : cy}) scale(${span / 100})`}>{body}</g>
    </>
  ) : null;
}
