import { memo } from 'react';
import { darkIcon } from './glass';
import styles from './scene.module.css';

// Fixed geometry: one path per depth, not an array of DOM nodes per
// wavelet. No bitmap allocation, clock, filter pass or full-screen loop.
function glints(seed: number) {
  let n = seed;
  const rand = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const paths = Array.from({ length: 5 }, () => '');
  for (let i = 0; i < 980; i++) {
    const t = rand(),
      x = Math.round(rand() * 1080) - 40,
      y = Math.round(t * t * 480);
    const w = Math.ceil((1 + t * 2) * rand() * 33),
      h = (t * rand() * 11 + 1.1).toFixed(1);
    paths[i % 5] += `M${x} ${y}q${w / 2} -${h} ${w} 0q-${w / 2} -${(+h * 0.23).toFixed(1)} -${w} 0`;
  }
  return paths;
}
const waves = glints(73);
const skyStars = Array.from({ length: 117 }, (_, i) => `M${(i * 173) % 1000} ${(i * i * 41) % 421}h${(i % 3) + 1}`).join('');

interface SkyProps {
  width: number;
  height: number;
  horizon: number;
  code: number | null;
  night: boolean;
  /** The sun well up (./index.tsx, `dayStands`): the sky is the day's blue, as the drawn world's at the same hour, not the low sun's rose. */
  day?: boolean;
}
export const Sky = memo(function Sky({ width, height, horizon, code, night, day = false }: SkyProps) {
  const dark = darkIcon(code) || night;
  const storm = !!code && [13, 17, 18, 19, 21, 33, 34, 35].includes(code);
  const cold = !!code && [20, 21, 22, 23, 24, 32].includes(code);
  // The day's sky, read off the drawn world's at 2 PM on a mostly sunny day (Dec 28, 2026): blue from the top, pale at the horizon, a blue sea.
  const fair = day && !dark && !storm && !cold;
  const edge = dark ? '#344b79' : storm ? '#575578' : cold ? '#7295b5' : fair ? '#8ea9bf' : '#ca827e';
  const mid = dark ? '#091731' : storm ? '#152138' : cold ? '#284565' : fair ? '#3a6a98' : '#12375f';
  return (
    <>
      <defs>
        <linearGradient id="ls-sky" x2="0" y2="1">
          <stop stopColor={fair ? '#073c6c' : '#020b1c'} />
          <stop offset=".41" stopColor={dark ? '#06132b' : fair ? '#1a4f82' : '#0b2040'} />
          <stop offset=".77" stopColor={mid} />
          <stop offset=".95" stopColor={dark ? '#1d3352' : fair ? '#638aab' : '#485379'} />
          <stop offset="1" stopColor={edge} />
        </linearGradient>
        <linearGradient id="ls-lake" x2="0" y2="1">
          <stop stopColor={edge} />
          <stop offset=".04" stopColor={fair ? '#4d7495' : '#334569'} />
          <stop offset=".24" stopColor={fair ? '#2c587f' : '#112947'} />
          <stop offset=".76" stopColor={fair ? '#0d3052' : '#030f21'} />
          <stop offset="1" stopColor={fair ? '#082742' : '#010818'} />
        </linearGradient>
        <radialGradient id="ls-edge" cx=".5" cy=".4" r=".6">
          <stop offset=".52" stopColor="#030d22" stopOpacity="0" />
          <stop offset="1" stopColor={fair ? '#052a4d' : '#020b1c'} stopOpacity={fair ? '.45' : '.6'} />
        </radialGradient>
      </defs>
      <g transform={`scale(${width / 1000} ${horizon / 500})`}>
        <rect width="1000" height="500" fill="url(#ls-sky)" />
        {dark && <path d={skyStars} stroke="#d3e8ff" opacity=".56" strokeLinecap="round" />}
        <ellipse cx="174" cy="507" rx="495" ry="237" fill="url(#ls-flare)" opacity={dark ? 0.08 : storm ? 0.21 : fair ? 0.16 : 0.43} />
        <ellipse cx="702" cy="465" rx="480" ry="235" fill="url(#ls-mist)" opacity=".13" />
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse
            key={i}
            cx={i * 47 - 109}
            cy={403 + i * 10}
            rx={195 + i * 15}
            ry={18 + i * 2}
            transform={`rotate(${7 - i * 0.7} ${i * 47} 400)`}
            fill="url(#ls-mist)"
            opacity=".09"
          />
        ))}
      </g>
      <g transform={`translate(0 ${horizon}) scale(${width / 1000} ${(height - horizon) / 480})`}>
        <rect width="1000" height="480" fill="url(#ls-lake)" />
        <ellipse cx="205" cy="33" rx="386" ry="224" fill="url(#ls-flare)" opacity={dark ? 0.06 : fair ? 0.14 : 0.31} />
        {waves.map((d, i) => (
          <path key={i} d={d} fill={i < 2 ? (fair ? '#062440' : '#010a1c') : i === 2 ? (fair ? '#e6f1fb' : '#ffd9c9') : '#95c1e4'} opacity={i < 2 ? (fair ? 0.45 : 0.63) : i === 2 ? 0.24 : 0.22} />
        ))}
      </g>
      <rect width={width} height={height} fill="url(#ls-edge)" />
    </>
  );
});

export function Ripples({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 100})`}>
      <ellipse rx="57" ry="9" fill="url(#ls-mist)" opacity=".26" />
      <g fill="none" stroke="url(#ls-rim)" strokeWidth=".32">
        <ellipse rx="21" ry="2" opacity=".53" />
        <ellipse rx="35" ry="3.5" opacity=".45" />
        <ellipse rx="48" ry="5" className={styles.ripple} opacity=".28" />
      </g>
    </g>
  );
}
