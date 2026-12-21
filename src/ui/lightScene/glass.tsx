// Visitor-only optics. A single, noninteractive SVG instance shares these
// shapes between the main sculpture, the hour markers and the day platforms.
import { memo } from 'react';
import styles from './scene.module.css';

export const glass = 'url(#ls-glass)';
export const rim = 'url(#ls-rim)';
const sun = 'url(#ls-sun)';
const frost = 'url(#ls-frost)';
const cloud = 'M-32 14C-51 13-53-12-34-15Q-32-21-24-21C-21-44 9-47 16-30Q30-32 35-17C53-11 51 12 33 14Q6 19-32 14Z';

export const Optics = memo(function Optics() {
  return (
    <defs>
      <linearGradient id="ls-glass">
        {['#fed6b2', '#665765', '#162941', '#8fa8c688', '#34475c44', '#0c213d99', '#d8edff', '#3d546c', '#ffd7c5'].map((color, i) => (
          <stop key={color} offset={[0, 0.045, 0.1, 0.2, 0.4, 0.84, 0.925, 0.96, 1][i]} stopColor={color} />
        ))}
      </linearGradient>
      <linearGradient id="ls-rim" x2=".87" y2=".65">
        {['#acc4df', '#516078', '#ffebcc', '#ffb294', '#465877', '#1e334a', '#a6d4fe', '#fff7ec', '#657b9d', '#f2b7a6'].map((color, i) => (
          <stop key={color} offset={i / 9} stopColor={color} />
        ))}
      </linearGradient>
      <radialGradient id="ls-frost" cx=".33" cy=".29" r=".77">
        <stop stopColor="#fff2da" />
        <stop offset=".25" stopColor="#e1bcc0" />
        <stop offset=".56" stopColor="#829bb9" />
        <stop offset=".8" stopColor="#344769" />
        <stop offset=".92" stopColor="#142e4c" />
        <stop offset="1" stopColor="#b5d2eb" />
      </radialGradient>
      <radialGradient id="ls-sun" cx=".36" cy=".71" r=".78">
        <stop stopColor="#fffbe2" />
        <stop offset=".31" stopColor="#ffbf5a" />
        <stop offset=".62" stopColor="#e76721" />
        <stop offset=".8" stopColor="#9e3523" />
        <stop offset=".94" stopColor="#672926" />
        <stop offset="1" stopColor="#ffd9a5" />
      </radialGradient>
      <radialGradient id="ls-flare">
        <stop stopColor="white" />
        <stop offset=".1" stopColor="#ffebbc" />
        <stop offset=".35" stopColor="#ffaf72" stopOpacity=".52" />
        <stop offset="1" stopColor="#ff9a63" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="ls-mist">
        <stop stopColor="#eff6ff" stopOpacity=".84" />
        <stop offset=".64" stopColor="#93b2db" stopOpacity=".45" />
        <stop offset="1" stopColor="#accaff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="ls-smoke" cx=".63" cy=".39" r=".56">
        <stop stopColor="#07172d" />
        <stop offset=".5" stopColor="#102a48" stopOpacity=".8" />
        <stop offset="1" stopColor="#173354" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="ls-puff" cx=".37" cy=".35" r=".64">
        <stop stopColor="#ffebce" />
        <stop offset=".33" stopColor="#c1a5a5" stopOpacity=".68" />
        <stop offset=".7" stopColor="#495c7c" stopOpacity=".36" />
        <stop offset="1" stopColor="#132446" stopOpacity="0" />
      </radialGradient>
      <clipPath id="ls-cloud-mask">
        <path d={cloud} transform="scale(.94 .91)" />
      </clipPath>
      <g id="ls-star">
        <path fill={rim} stroke="#fff8df" strokeWidth=".8" d="M0-16L3-3L11 0L3 3L0 16L-3 3L-11 0L-3-3Z" />
        <circle r="4" fill="#fff" />
      </g>
      <g id="ls-sol">
        <circle r="65" fill="url(#ls-flare)" opacity=".66" />
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 22.5})`} d="M-2-28L0-47L2-28Z" fill={glass} stroke={rim} strokeWidth="1" />
        ))}
        <circle r="28" fill={sun} stroke={rim} strokeWidth="2" />
        <circle r="25" fill="none" stroke="#ffdfb0" strokeWidth=".7" />
        <path d="M-24-4A24 24 0 0 1 15-18Q-15-22-24-4" fill="#fff2d4" opacity=".68" />
        <circle cx="-17" cy="18" r="12" fill="url(#ls-flare)" />
      </g>
      <g id="ls-luna">
        <path d="M-2-38A39 39 0 1 0 37 17Q-21 27-2-38" stroke={rim} strokeWidth="2" fill={frost} />
        <path d="M-8-33Q-49-2-13 30Q-59-1-8-33" fill="white" />
        <use href="#ls-star" transform="translate(16 -15) scale(.67)" />
      </g>
      <g id="ls-vapour">
        <path d={cloud} stroke={rim} strokeWidth="1.6" fill={glass} />
        <path d={cloud} stroke="#fff7df" strokeWidth=".62" fill="none" />
        <path d={cloud} transform="translate(0 -.75) scale(.92 .88)" stroke={rim} strokeWidth=".85" fill={frost} />
        <g clipPath="url(#ls-cloud-mask)">
          <ellipse cx="6" cy="-7" rx="40" ry="33" fill="url(#ls-smoke)" />
          {Array.from({ length: 58 }, (_, i) => {
            const x = Math.sin(i * 26) * 37,
              y = -2 + Math.sin(i * 47) * 11 - Math.max(0, 21 - Math.abs(x + 6));
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={7 + 5 * Math.sin(i * 9)}
                fill={i % 4 === 0 ? 'url(#ls-smoke)' : x < 9 ? 'url(#ls-puff)' : 'url(#ls-mist)'}
                opacity={0.25 + 0.22 * (1 - x / 38)}
              />
            );
          })}
          <ellipse cx="11" cy="6" rx="41" ry="21" fill="url(#ls-smoke)" opacity=".69" />
          <ellipse cx="-30" cy="-5" rx="15" ry="23" fill="url(#ls-flare)" opacity=".44" />
        </g>
        <path d={cloud} transform="translate(0 .2) scale(.97 .93)" stroke={rim} strokeWidth=".46" fill="none" />
        <path d="M-40 9Q-56-10-33-15M-21-24Q-9-49 12-30M14-26Q29-30 32-15M40 8Q50-3 36-13" fill="none" stroke="#fff" strokeWidth=".82" />
        <circle cx="-39" cy="-12" r="12" fill="url(#ls-flare)" />
        <circle cx="39" cy="10" r="5" fill="url(#ls-flare)" />
      </g>
      <g id="ls-wind" strokeLinecap="round" fill="none">
        {[6, 3].map((w) => (
          <path
            key={w}
            d="M-41-12C-23-19 5-4 12-22C18-39-9-43-7-27M-36 1C-8-3 31 14 39-10C44-27 20-29 20-15M-40 18C-17 9 3 31 19 31C33 31 36 13 22 15"
            stroke={w === 6 ? rim : glass}
            strokeWidth={w}
          />
        ))}
      </g>
    </defs>
  );
});

export const codeNumber = (raw: unknown) => (typeof raw === 'string' && /^I(0[1-9]|[12]\d|3\d)$/.test(raw) ? Number(raw.slice(1)) : null);
export const darkIcon = (code: number | null) => !!code && ((code >= 6 && code <= 10) || code === 15 || code === 19 || code >= 36);

function Stars() {
  return (
    <>
      {[
        [0, 0, 1.28],
        [-29, 7, 0.77],
        [23, -19, 0.68],
        [28, 19, 0.57],
        [-16, -20, 0.5],
      ].map(([x, y, s], i) => (
        <use key={i} href="#ls-star" transform={`translate(${x} ${y}) scale(${s})`} />
      ))}
    </>
  );
}

export function Relief({ code, large = false }: { code: number; large?: boolean }) {
  if (code === 1 || code === 31) return <use href="#ls-sol" />;
  if (code === 6) return <use href="#ls-luna" />;
  if (code === 7) return <Stars />;
  if (code === 25) return <use href="#ls-wind" />;
  if (code === 32)
    return (
      <g stroke={rim} strokeWidth="5" fill="none">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path key={a} transform={`rotate(${a})`} d="M0 0V-42M-12-34L0-23L12-34" />
        ))}
      </g>
    );
  if (code === 33)
    return (
      <g>
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse key={i} cx={10 * Math.sin(i * 0.67)} cy={-32 + i * 10} rx={41 - i * 5} ry="9" fill={glass} stroke={rim} strokeWidth="2" />
        ))}
      </g>
    );
  if (code === 34 || code === 35)
    return (
      <g fill={frost} stroke={rim} strokeWidth="2">
        {[0, 180].map((a) => (
          <path key={a} transform={`rotate(${a})`} d="M30-35Q-40-24-4 17C-51 12-45-41 30-35Z" />
        ))}
      </g>
    );
  if (code === 36)
    return (
      <>
        {['#478ada', '#68f9c5', '#9fe5aa', '#80dce4'].map((color, i) => (
          <path key={i} d={`M-42 ${12 - i * 7}C-12 -46 -7 61 42 ${-31 + i * 7}`} fill="none" stroke={color} strokeWidth="8" opacity=".64" />
        ))}
        <Stars />
      </>
    );
  if (code >= 37) return <Moon fraction={code === 37 ? 0.5 : code === 38 ? 0.78 : 1} waxing />;
  const precip = code >= 11 && code <= 24,
    bolt = code >= 17 && code <= 19,
    snow = code >= 20;
  const split = [2, 3, 4, 8, 9, 10, 14, 15, 18, 19, 28].includes(code);
  const bow = code === 16;
  const little = code === 2 || code === 8;
  const thick = code === 4 || code === 10;
  const density = code === 11 ? 21 : code === 13 || code === 21 ? 69 : 36;
  return (
    <>
      {split && (
        <use href={darkIcon(code) ? '#ls-luna' : '#ls-sol'} transform={little ? 'translate(7 -9) scale(.85)' : 'translate(15 -15) scale(.68)'} />
      )}
      {bow && (
        <g transform={large ? 'translate(5 7) scale(1.18)' : 'translate(0 2)'} opacity=".83">
          {['#ff7665', '#ffb849', '#ffed83', '#57dba6', '#609cfb', '#ad69e7'].map((color, i) => (
            <path key={i} d={`M-5 -10 Q${36 - i * 1.5} -10 ${44 - i * 1.6} 40`} fill="none" stroke={color} strokeWidth="2.5" opacity=".65" />
          ))}
        </g>
      )}
      <use
        href="#ls-vapour"
        transform={
          little
            ? 'translate(-16 22) scale(.54)'
            : thick
              ? 'translate(-3 11) scale(.94)'
              : split
                ? 'translate(-10 14) scale(.77)'
                : precip
                  ? 'translate(0 0)'
                  : 'translate(0 11)'
        }
      />
      {precip && !bolt && (
        <g className={large ? styles.rain : undefined} strokeLinecap="round" stroke={rim} strokeWidth={large ? 0.45 : 3}>
          {Array.from({ length: large ? density : code === 13 ? 5 : code === 11 ? 2 : 3 }, (_, i) => {
            const x = large ? Math.sin(i * 9.3) * 29 : code === 13 ? i * 12 - 24 : code === 11 ? i * 27 - 13 : i * 21 - 19;
            const y = large ? 18 + ((i * 11) % 25) : 25;
            return snow ? (
              <circle key={i} cx={x} cy={y} r={large ? 0.63 : 4} fill="#fff" />
            ) : (
              <path key={i} d={`M${x} ${y}l-1 ${large ? 2 + (i % 4) : 11}`} />
            );
          })}
        </g>
      )}
      {bolt && <path d="M2 5L-13 28H-2L-7 45L17 17H5L12 5Z" fill="#fff1af" stroke={rim} />}
      {code >= 26 && code <= 30 && <path d="M-37 25H22M-19 34H33M-32 42H1" stroke={rim} strokeWidth="4" strokeLinecap="round" />}
    </>
  );
}

export function Moon({ fraction, waxing }: { fraction: number; waxing: boolean }) {
  const terminator = 38 * (1 - 2 * fraction);
  return (
    <g transform={waxing ? '' : 'scale(-1 1)'}>
      <circle r="38" fill="#12243c" stroke={rim} strokeWidth="1.5" />
      <path d={`M0-38A38 38 0 0 1 0 38A${Math.abs(terminator)} 38 0 0 ${terminator < 0 ? 1 : 0} 0-38Z`} fill={frost} />
      {Array.from({ length: 33 }, (_, i) => (
        <circle key={i} cx={Math.sin(i * 27) * 30} cy={Math.cos(i * 9) * 18} r={2 + 1.5 * Math.sin(i)} opacity=".16" fill="#132136" />
      ))}
      <circle r="40" fill="none" stroke={rim} strokeWidth=".3" />
    </g>
  );
}

export function Jewel({ raw, x, y, size, large = false }: { raw: unknown; x: number; y: number; size: number; large?: boolean }) {
  const code = codeNumber(raw);
  if (!code || size <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 100})`} data-weather-icon={raw as string}>
      <g className={large ? styles.float : undefined}>
        <Relief code={code} large={large} />
      </g>
    </g>
  );
}
