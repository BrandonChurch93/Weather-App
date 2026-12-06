// The type round the hour ring on iPad and iPhone: an hour's label over its
// temperature outside each hour sculpture, and the word NOW by the lit mark.
// The ring and its sculptures are the world's. The ring's band is a control
// here (SCREENS.md, R50): a drag on it turns the hours, a tap opens Tonight.
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Press } from '../../controls/Press';
import { copy } from '../../copy';
import type { ScreenPart, ScreenProps, Value } from '../contract';
import { T } from '../shared/Type';
import { onTheHour } from '../shared/words';
import { lineWide, roleSize } from '../../frame/typeBox';
import { TYPE_ROLES } from '../../type/roles';

export interface Ring {
  /** Centre and the reach of the type's centres, px of the frame. */
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** The ring's own radius, px of the frame. */
  radius: number;
  /** The ring's own centre as the world draws it, px of the frame: the band of R50 is measured from its centre line. */
  centre: readonly [number, number];
  /** How thick the world draws the ring's tube, px of the frame (SCREENS screen 1: about 12 px on iPad, 10 px on iPhone). */
  tube: number;
  /** How far the hours' type stands from where the reach puts it, px of the frame: read off the picture. */
  shift?: readonly [number, number];
  /** How much lower the hours' type stands at the sides than at the top and the foot, px of the frame: read off the picture. */
  drop?: number;
  /** How much further out the type stands at the sides than at the top and foot, px of the frame. */
  sides?: number;
  /** How far one hour's type stands from where the reach, the shift and the drop put it, by the hour of the clock face (0 to 11), px of the frame: read off the picture, whose type is set by hand clear of the ring's own things. */
  nudge?: Readonly<Record<number, readonly [number, number]>>;
  /** Where the word NOW starts from the lit mark on the ring, px of the frame. */
  mark: readonly [number, number];
  /** The room between an hour's label and its temperature, px of the frame. The pictures set 5.5 px on iPad and 4 px on iPhone. */
  gap?: number;
  /** Which hours carry type: 1 to 12 on iPad, every second one on iPhone. */
  hours: readonly number[];
}

const TURN = Math.PI / 6;
/** R50: the band is every point within this many px of the ring's centre line, at every scale. */
export const BAND_HALF = 22;
/** How far a pointer may travel on the band and still be a tap, px. A starting number. */
export const TAP_SLOP = 8;
const FACE_HOURS = 12;
const HOUR_MS = 3600000;

/** The hour the ring shows while the hours are turned (R50), or null while the time shown is the time now. */
export interface HourShown {
  /** Which `hour[k]` it is. */
  k: number;
  temp: Value;
  /** The hour's own words (DATA.md 4.8), where the hour has a look. */
  words: string | undefined;
  /** "11 PM". */
  label: string;
  /** "11:00 PM". */
  clock: string;
  /** True when the hour shown is past the next midnight. */
  nextDay: boolean;
  settled: boolean;
}

export function hourShown(props: ScreenProps): HourShown | null {
  const { hours, values } = props;
  const read = hours?.read() ?? null;
  if (!hours || !read || read.atNow) return null;
  const now = values.get('place.time');
  if (!now || typeof now.raw !== 'number') return null;
  // Held nearer the time now than the next whole hour, the ring still shows now.
  const nowHour = hours.nowHour();
  if (read.shownHour - nowHour < (Math.ceil(nowHour) - nowHour) / 2) return null;
  const at = now.raw + (read.shownHour - nowHour) * HOUR_MS;
  // The hour whose label stands where the point of light does: of the hours at that clock position, the one
  // nearest the time the hand gives. (The label's position is its written hour; the hand's clock may differ from
  // the place's by a whole hour, and what is read must be the hour the light is seen on.)
  const position = (((Math.floor(read.shownHour + 0.5) % FACE_HOURS) + FACE_HOURS) % FACE_HOURS);
  let k = 0;
  let near = Infinity;
  let onMark = false;
  for (let i = 1; i < values.count('hour'); i += 1) {
    const label = values.get(`hour[${i}].label`);
    if (!label || typeof label.raw !== 'number') continue;
    const here = onFace(label.text) === position;
    const off = Math.abs(label.raw - at);
    if ((here && !onMark) || (here === onMark && off < near)) {
      near = off;
      k = i;
      onMark = here;
    }
  }
  const label = values.get(`hour[${k}].label`);
  const temp = values.get(`hour[${k}].temp`);
  if (k === 0 || !label || !temp) return null;
  return { k, temp, words: values.get(`hour[${k}].icon`)?.short, label: label.text, clock: onTheHour(label.text), nextDay: read.shownHour >= 24, settled: !read.settling && !read.returning };
}

/** The hour on the day's line that a clock position stands for: the one of its turns nearest `near`. */
export function hourOnLine(face: number, near: number): number {
  return face + FACE_HOURS * Math.floor((near - face) / FACE_HOURS + 0.5);
}

/**
 * Where a pointer that comes down on the band puts the hours: the clock position it is at, from the time now
 * forward. On the short arc between the last hour and the time now it is the nearer of the two ends.
 */
export function hourAtDown(face: number, nowHour: number, lastHour: number): number {
  const ahead = nowHour + ((((face - nowHour) % FACE_HOURS) + FACE_HOURS) % FACE_HOURS);
  if (ahead <= lastHour) return ahead;
  return ahead - lastHour <= nowHour + FACE_HOURS - ahead ? ahead : ahead - FACE_HOURS;
}

/**
 * The keys of the ring's stop (the lead's ruling D98: a control worked by a drag gets a keyboard way): Right
 * one hour on, Left one hour back, Home back to now. The answer is the whole hour to turn to, 'now', or null
 * for a key that is not the ring's or has nowhere to go. From now, Right goes to the next whole hour; from
 * the first whole hour, Left goes back to now.
 */
export function hourForKey(key: string, shownHour: number | null, nowHour: number, lastHour: number): number | 'now' | null {
  const at = shownHour === null ? null : Math.floor(shownHour + 0.5);
  if (key === 'Home') return at === null ? null : 'now';
  if (key === 'ArrowRight') {
    const to = at === null ? Math.floor(nowHour) + 1 : at + 1;
    return to <= lastHour ? to : null;
  }
  if (key === 'ArrowLeft') {
    if (at === null) return null;
    return at - 1 > nowHour ? at - 1 : 'now';
  }
  return null;
}

/** The last hour the ring carries: twelve hours on from the whole hour now is in. */
export const lastHourOf = (nowHour: number): number => Math.floor(nowHour) + FACE_HOURS;

const UNSEEN = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' } as const;

/**
 * The ring as a control. The band takes the pointer and nothing inside or outside it does, so a swipe from the
 * ring's middle still goes to the next place. The keys reach one round button: Enter opens Tonight, Right and
 * Left turn the hours one at a time, Home returns to now; the pointer passes through it.
 */
function RingControl({ props, ring }: { props: ScreenProps; ring: Ring }) {
  const { hours, nav, values } = props;
  const held = useRef<{ id: number; x: number; y: number; hour: number; turning: boolean } | null>(null);
  const [turning, setTurning] = useState(false);
  const reach = ring.radius + BAND_HALF;
  // What is drawn is the tube, so the control's own box, and with it the focus ring, ends at the tube's outer
  // edge: the band of R50 is only where a finger may land, and its outer edge would lie across the hours' type.
  const edge = ring.radius + ring.tube / 2;
  const read = hours?.read() ?? null;
  const shown = hourShown(props);
  const time = values.get('place.time');

  const face = (event: PointerEvent<SVGCircleElement>): number => {
    const box = event.currentTarget.ownerSVGElement!.getBoundingClientRect();
    const turn = Math.atan2(event.clientX - (box.left + box.width / 2), box.top + box.height / 2 - event.clientY);
    return (((turn / TURN) % FACE_HOURS) + FACE_HOURS) % FACE_HOURS;
  };
  const down = (event: PointerEvent<SVGCircleElement>): void => {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const nowHour = hours ? hours.nowHour() : 0;
    held.current = { id: event.pointerId, x: event.clientX, y: event.clientY, hour: hours ? hourAtDown(face(event), nowHour, lastHourOf(nowHour)) : 0, turning: false };
  };
  const move = (event: PointerEvent<SVGCircleElement>): void => {
    const hold = held.current;
    if (!hold || hold.id !== event.pointerId || !hours) return;
    if (!hold.turning && Math.hypot(event.clientX - hold.x, event.clientY - hold.y) < TAP_SLOP) return;
    const nowHour = hours.nowHour();
    const last = lastHourOf(nowHour);
    const finger = hold.turning ? hourOnLine(face(event), hold.hour) : hold.hour;
    hold.hour = Math.min(last, Math.max(nowHour, finger));
    if (!hold.turning) {
      hold.turning = true;
      setTurning(true);
    }
    hours.drag(finger, last);
  };
  const up = (event: PointerEvent<SVGCircleElement>, lifted: boolean): void => {
    const hold = held.current;
    if (!hold || hold.id !== event.pointerId) return;
    held.current = null;
    if (hold.turning) {
      setTurning(false);
      hours?.letGo();
    } else if (lifted) {
      nav.go('tonight');
    }
  };

  const key = (event: KeyboardEvent<HTMLElement>): void => {
    if (!hours || event.altKey || event.ctrlKey || event.metaKey) return;
    const nowHour = hours.nowHour();
    const turned = hours.read();
    const to = hourForKey(event.key, turned && !turned.atNow ? turned.shownHour : null, nowHour, lastHourOf(nowHour));
    if (to === null) return;
    event.preventDefault();
    event.stopPropagation();
    if (to === 'now') {
      hours.toNow();
    } else {
      hours.drag(to, lastHourOf(nowHour));
      hours.letGo();
    }
  };

  const light = hours ? (read ? read.shownHour : hours.nowHour()) * TURN : null;
  const value = shown ? copy.readAloud.ringTurned(shown.label) : time ? copy.readAloud.ringAtRest(time.text) : '';
  return (
    // `touch-action` is read from the boxes round the band (a shape inside an SVG has none of its own), so a finger's drag on it stays the ring's.
    <span data-ring="" style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, touchAction: 'none' }}>
      <span onKeyDown={key}>
        <Press
          onPress={() => nav.go('tonight')}
          spoken={`${copy.readAloud.hours}. ${value !== '' ? `${value}. ` : ''}${copy.readAloud.opens(copy.screen.tonight)} ${copy.readAloud.ringKeys}.`}
          part="own:ring"
          style={{ position: 'absolute', left: -edge, top: -edge, width: 2 * edge, height: 2 * edge, borderRadius: '50%', pointerEvents: 'none' }}
        />
      </span>
      <svg width={2 * reach} height={2 * reach} style={{ position: 'absolute', left: -reach, top: -reach, pointerEvents: 'none', overflow: 'visible', touchAction: 'none' }} aria-hidden="true">
        <circle
          data-ring-band=""
          cx={reach}
          cy={reach}
          r={ring.radius}
          fill="none"
          stroke="transparent"
          strokeWidth={2 * BAND_HALF}
          style={{ pointerEvents: 'stroke', touchAction: 'none', cursor: 'pointer' }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={(event) => up(event, true)}
          onPointerCancel={(event) => up(event, false)}
        />
      </svg>
      {light !== null ? <span data-touch="ring" style={{ position: 'absolute', left: Math.sin(light) * ring.radius, top: -Math.cos(light) * ring.radius, width: 0, height: 0 }} /> : null}
      <span role="status" aria-live="polite" style={UNSEEN}>{shown && shown.settled && !turning ? `${copy.readAloud.ringTurned(shown.label)}, ${shown.temp.spoken}` : ''}</span>
    </span>
  );
}

/** The hour of the clock face a written time stands at: "8 PM" gives 8, "7:42 PM" gives 7.7. */
function onFace(text: string): number | null {
  const found = /^(\d{1,2})(?::(\d{2}))?/.exec(text);
  return found ? (Number(found[1]) % 12) + (found[2] ? Number(found[2]) / 60 : 0) : null;
}

/** The most a line of the label role takes, CSS px: small capitals, its letters spread by the role's tracking. */
function labelWide(text: string, frame: ScreenProps['frame']): number {
  const size = roleSize('label', frame.layout);
  return frame.px(lineWide(text.toUpperCase(), size) + (TYPE_ROLES.label.tracking ?? 0) * size * text.length);
}

export function ringType(props: ScreenProps, ring: Ring): ScreenPart[] {
  const { frame, values } = props;
  const out: ScreenPart[] = [];
  const [shiftX, shiftY] = ring.shift ?? [0, 0];
  for (const k of ring.hours) {
    if (k >= values.count('hour')) continue;
    const label = values.get(`hour[${k}].label`);
    const temp = values.get(`hour[${k}].temp`);
    const face = label ? onFace(label.text) : null;
    if (!label || !temp || face === null) continue;
    const pop = values.get(`hour[${k}].pop`);
    const [nudgeX, nudgeY] = ring.nudge?.[face] ?? [0, 0];
    // The box of the label's type, for the scene's shade (`block`, contract.ts): as wide as its widest line, hung as
    // the part is (centred on its point), from 2 px over its top (the label's line box) down its two or three lines.
    const wide = Math.max(labelWide(label.text, frame), frame.px(lineWide(temp.text, roleSize('value', frame.layout))), pop ? frame.px(lineWide(pop.text, roleSize('chanceOfRain', frame.layout))) : 0);
    out.push({
      name: `hour:${k}`,
      group: 'hours',
      block: { y: -frame.px(2), width: wide, height: frame.px(pop ? 60 : 41) },
      at: {
        x: ring.cx + Math.sin(face * TURN) * ring.rx + shiftX + nudgeX,
        y: ring.cy - Math.cos(face * TURN) * (ring.ry + (ring.sides ?? 0) * Math.sin(face * TURN) ** 2) - frame.px(17) + shiftY + (ring.drop ?? 0) * Math.sin(face * TURN) ** 2 + nudgeY,
        space: 'frame',
        hang: ['centre', 'top'],
      },
      content: (
        <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: ring.gap ?? frame.px(4) }}>
          <T role="label">{label.text}</T>
          <T role="value">{temp.text}</T>
          {pop ? <T role="chanceOfRain">{pop.text}</T> : null}
        </span>
      ),
    });
  }
  const time = values.get('place.time');
  const face = time ? onFace(time.text) : null;
  if (out.length > 0 && face !== null) {
    const hours = props.hours;
    const turned = hourShown(props) !== null;
    // Under the type and under the word NOW, so that inside the word's target a tap returns to now (R50).
    out.unshift({ name: 'own:ring', arrives: 'hours', block: false, at: { x: ring.centre[0], y: ring.centre[1], space: 'frame' }, content: <RingControl props={props} ring={ring} /> });
    out.push({
      name: 'own:now-mark',
      // The word's box, hung as the part is (its middle on the point): the label's line and 2 px over and under it.
      block: { width: labelWide(copy.nowLabel, frame), height: frame.px(16) },
      at: { x: ring.cx + Math.sin(face * TURN) * ring.radius + ring.mark[0], y: ring.cy - Math.cos(face * TURN) * ring.radius + ring.mark[1], space: 'frame', hang: ['left', 'middle'] },
      content: (
        <span data-touch="now">
          {turned && hours ? (
            // While the hours are turned the word is a control of its own: 44 x 44 px centred on it.
            <Press onPress={() => hours.toNow()} spoken={copy.readAloud.returnToNow} part="own:now-mark" style={{ display: 'block' }}>
              <T role="label">{copy.nowLabel}</T>
            </Press>
          ) : (
            <T role="label" lit>{copy.nowLabel}</T>
          )}
        </span>
      ),
    });
  }
  return out;
}
