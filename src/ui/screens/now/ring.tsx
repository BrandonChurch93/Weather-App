// The type round the hour ring on iPad and iPhone: an hour's label over its
// temperature outside each hour sculpture, and the word NOW by the lit mark.
// The ring and its sculptures are the world's. The ring's band is a control
// here (SCREENS.md, R50): a drag on it turns the hours, a tap opens Tonight.
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Press } from '../../controls/Press';
import { copy } from '../../copy';
import type { ScreenPart, ScreenProps, Value } from '../contract';
import { footHoursShown, nowWordsShown, partShown } from '../shared/move';
import { flowOf, sizedIn } from '../shared/reflow';
import { T } from '../shared/Type';
import { CHANCE_BESIDE_GAP, HOUR_ROW, HourStackWords, RING_NEAR, chanceBeside, chanceSeat, dotPlaces, onFace } from './hourWords';
import { hoursShown } from './hoursFrom';
import { onTheHour } from '../shared/words';
import { limitUnder } from '../../frame/ink';
import { lineWide, roleSize } from '../../frame/typeBox';
import { frameLayout } from '../../layout/layout';
import { TYPE_ROLES } from '../../type/roles';
import { TEXT_SIZE_VARIABLE } from '../../type/settings';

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
  /**
   * The word NOW as the picture sets it at its own instant (7:42 PM, `MARK_READ_AT`): where the word starts from the
   * point `cx`, `cy` and the ring's radius give for that instant, px of the frame. It is read as a step from the point
   * of light as the world draws it to the word's middle, so far inward along the radius and so far round the ring, and
   * held at every time: the seat turns with the hand (`nowSeat`; the lead's ruling of Dec 6, 2026, 7:27 AM MT).
   */
  mark: readonly [number, number];
  /** The ring's radius where `mark` was read, px of the frame: the step grows and shrinks with the radius. Left out: `radius`. */
  markRadius?: number;
  /** The room between an hour's label and its temperature, px of the frame. The pictures set 5.5 px on iPad and 4 px on iPhone. */
  gap?: number;
  /**
   * iPhone, a ring's band shorter than the picture's (`lowHourGrow`): the lowest hour's chance of rain stands beside its
   * temperature, as iPad's does, and its two lines end over `over`, px of the frame; `f` the text size in force.
   * The top hour's stands beside its temperature there too, so its first line stands clear under the hero's type.
   */
  low?: { over: number; f: number };
  /**
   * iPhone inside a warning (row 529): the warning's label has no room over the top hour, so the top hour's name gives
   * its line to it. The line keeps its room and is still read out; its letters are not drawn.
   */
  bareTop?: boolean;
  /** Which hours carry type: 1 to 12 on iPad, every second one on iPhone. */
  hours: readonly number[];
  /**
   * iPhone (the lead's ruling of Dec 6, 2026, 7:09 AM MT): the first hour is always named, so with an odd first hour the
   * six names stand at the odd clock positions, where the picture set none by hand. An hour's type is then seated by
   * rule: from where the reach puts it, straight out from the ring's centre until its box is clear of its own hour
   * sculpture's box and of the ring's drawn tube, then sideways into the frame's side margins. A seat that is already
   * clear and inside is left where it is, so the picture's own six stay to the pixel.
   */
  fit?: RingFit;
}

export interface RingFit {
  /** The side margins: no type's box left of `left` or right of `right`, px of the frame. */
  left: number;
  right: number;
  /** Half the side of an hour sculpture's box as seen, px of the frame: the box stands upright on the ring's centre line at its hour. */
  box: number;
  /** How high an hour's type stands as set, px of the frame, from its hang point: two lines, and three with a chance of rain. */
  two: number;
  three: number;
}

/**
 * The lowest hour of a phone's ring over the week row. The ring's band keeps 58 px under the ring for an hour's
 * type and the lowest hour's three lines take more: on a phone whose ring's band is shorter than the picture's its chance
 * of rain ended on the week row's icons, and at a raised text size on the day's name where the row has no icons.
 * FOUND on live stills of main 4ea4271f at 360 x 740 at the text sizes 1, 1.15 and 1.3 and at 320 x 640 at 1.3,
 * Dec 14, 2026 (the frame seat's walk). There the chance of rain stands beside the temperature, two lines, and the
 * two grow by the text size only as far as the temperature's ink ends over the line the screen names.
 *
 * MEASURED on those stills, px of the reference frame from the part's top: the temperature's ink ends 27 px down at
 * the text size 1 (`foot`) and 25 px further for each 1 of growth at the most (`grows`).
 */
export const LOW_HOUR = { foot: 27, grows: 25 } as const;
/**
 * The least ring band that keeps the lowest hour's stack of three, px of the reference frame. The picture's band is
 * 396 px (852 less the bands over and under it, layout.ts, `phoneBands`): its ring is at its most and the band holds
 * 20 px more under the ring's type than a shorter band does. MEASURED there on a live still at the text size 1.3:
 * the three lines end 7.7 px over the week row's icons. Under a 20 px status bar the same phone's band is 390 px,
 * 3 px less under the ring, and the three lines still stand; under that the room is gone, whatever the ring's size.
 */
export const RING_BAND_ROOM = 390;
/** Whether the phone's layout on this frame has a ring band without that room: the form a move from or to the phone goes between. */
export function phoneBandShort(frame: ScreenProps['frame']): boolean {
  const phone = frame.layout === 'iphone' ? frame : frameLayout(frame.W, frame.H, frame.insets, null, 'iphone');
  return phone.bands !== null && phone.bands.ringHeight < RING_BAND_ROOM * phone.s;
}
/** The growth the lowest hour's two lines have: `f` where they end over the line, less where they would not, never under 1. `room`: from the part's top to the line, px of the reference frame. */
export function lowHourGrow(f: number, room: number): number {
  return Math.max(1, Math.min(f, 1 + (room - LOW_HOUR.foot) / LOW_HOUR.grows));
}

/** How far out, at most, an hour's type is moved to stand clear, and the step it is tried in, px of the frame. */
const FIT_MOST = 48;
const FIT_STEP = 0.25;

/** True where the box `x0..x1`, `y0..y1` lies over an hour sculpture's box or over the ring's drawn tube. */
function overRing(x0: number, y0: number, x1: number, y1: number, face: number, ring: Ring, half: number): boolean {
  const [cx, cy] = ring.centre;
  const bx = cx + Math.sin(face * TURN) * ring.radius, by = cy - Math.cos(face * TURN) * ring.radius;
  if (x0 < bx + half && x1 > bx - half && y0 < by + half && y1 > by - half) return true;
  // The tube: the box's nearest and farthest points from the ring's centre against the tube's two edges.
  const nx = Math.min(Math.max(cx, x0), x1) - cx, ny = Math.min(Math.max(cy, y0), y1) - cy;
  const fx = Math.max(Math.abs(x0 - cx), Math.abs(x1 - cx)), fy = Math.max(Math.abs(y0 - cy), Math.abs(y1 - cy));
  return Math.hypot(nx, ny) < ring.radius + ring.tube / 2 && Math.hypot(fx, fy) > ring.radius - ring.tube / 2;
}

/**
 * The seat of an hour's type by the fit: `x` is its middle and `y` its hang point (its top) as the reach gives them; the box of
 * its type is `wide` across and `high` down from there. The answer is the hang point to use, and whether the box there is clear
 * of its sculpture and the tube and inside the margins (false: no seat was found within `FIT_MOST`, or the margin pushed it
 * back over the sculpture).
 */
export function ringSeat(ring: Ring, fit: RingFit, face: number, x: number, y: number, wide: number, high: number): { x: number; y: number; clear: boolean } {
  const dx = Math.sin(face * TURN), dy = -Math.cos(face * TURN);
  const at = (px: number, py: number): boolean => overRing(px - wide / 2, py, px + wide / 2, py + high, face, ring, fit.box);
  let out = 0;
  while (out < FIT_MOST && at(x + dx * out, y + dy * out)) out += FIT_STEP;
  const px = Math.min(Math.max(x + dx * out, fit.left + wide / 2), fit.right - wide / 2), py = y + dy * out;
  return { x: px, y: py, clear: !at(px, py) && px - wide / 2 >= fit.left - 1e-9 && px + wide / 2 <= fit.right + 1e-9 };
}

const TURN = Math.PI / 6;
/** The hours under the ring's lower third: those whose face stands this far under the ring's middle, in radii (the faces 4 to 8). */
export const FOOT_HOURS_FROM = -0.49;

/** Where on the clock face the approved pictures' point of light stands: iPad 01 and iPhone 01 are drawn at 7:42 PM. */
export const MARK_READ_AT = 7.7;
/** An hour sculpture's box as the stage sets it, a share of the ring's radius (`RING_HOUR_BOX` of src/scenes/now/settings.ts; a test holds the two equal). */
export const HOUR_BOX = 0.27;
/** The word NOW's line of type as set, px of the reference frame high (MEASURED in the browser on iPhone, the box of its line: 11 px). */
export const NOW_HIGH = 11;

/** True where the box `x0..x1`, `y0..y1` lies over any of the twelve hour sculptures' boxes or over the ring's drawn tube. */
function overAnyHour(x0: number, y0: number, x1: number, y1: number, ring: Ring): boolean {
  const half = (HOUR_BOX / 2) * ring.radius;
  for (let hour = 0; hour < 12; hour += 1) if (overRing(x0, y0, x1, y1, hour, ring, half)) return true;
  return false;
}

/**
 * The seat of the word NOW: the middle of its box, `wide` by `high`, px of the frame, with the hand at `face` (0 to 12
 * on the clock face). From the point of light as the world draws it, the picture's own step turned with the hand (so
 * far inward, so far round), then further inward along the radius in steps of `FIT_STEP` until the box is clear of
 * every hour sculpture's box and of the tube. Never outward, so it never meets an hour's type. `clear` is false where
 * no clear seat was found before the ring's centre.
 */
export function nowSeat(ring: Ring, face: number, wide: number, high: number): { x: number; y: number; clear: boolean } {
  const [cx, cy] = ring.centre;
  const read = MARK_READ_AT * TURN;
  // The picture's step, from the point of light at the picture's instant to the word's middle.
  const stepX = ring.cx - cx + ring.mark[0] + wide / 2, stepY = ring.cy - cy + ring.mark[1];
  const inward = stepX * -Math.sin(read) + stepY * Math.cos(read);
  const round = stepX * Math.cos(read) + stepY * Math.sin(read);
  const grown = ring.radius / (ring.markRadius ?? ring.radius);
  const turn = face * TURN;
  const inX = -Math.sin(turn), inY = Math.cos(turn);
  const at = (more: number): [number, number] => [
    cx + Math.sin(turn) * ring.radius + grown * (inward * inX + round * Math.cos(turn)) + more * inX,
    cy - Math.cos(turn) * ring.radius + grown * (inward * inY + round * Math.sin(turn)) + more * inY,
  ];
  const over = ([x, y]: [number, number]): boolean => overAnyHour(x - wide / 2, y - high / 2, x + wide / 2, y + high / 2, ring);
  let more = 0;
  while (more < ring.radius && over(at(more))) more += FIT_STEP;
  const [x, y] = at(more);
  return { x, y, clear: !over([x, y]) };
}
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
          // The browser's own shade on a touch tap is off, as on every control (controls.module.css): it stood as a dark box over the whole ring for the
          // press frame (MEASURED Dec 13, 2026: 37,493 px on iPhone, 87,838 px on iPad).
          style={{ pointerEvents: 'stroke', touchAction: 'none', cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}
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

/** The top hour's name where it gives its line to a warning's label (`bareTop`): in its place, read out, not drawn. */
const NAME_YIELDS: CSSProperties = { ...RING_NEAR, opacity: 0 };

/** The most a line of the label role takes, CSS px: small capitals, its letters spread by the role's tracking. */
function labelWide(text: string, frame: ScreenProps['frame']): number {
  const size = roleSize('label', frame.layout);
  return frame.px(lineWide(text.toUpperCase(), size) + (TYPE_ROLES.label.tracking ?? 0) * size * text.length);
}

/** An hour's words at a text size of their own inside a move: a box that is no box, as `Sized` is. `f` null: the children alone. */
function HeldSize({ f, children }: { f: number | null; children: ReactNode }) {
  return f === null ? <>{children}</> : <span data-held-f="" style={{ display: 'contents', [TEXT_SIZE_VARIABLE]: Math.floor(f * 10000 + 0.5) / 10000 } as CSSProperties}>{children}</span>;
}

export function ringType(props: ScreenProps, ring: Ring): ScreenPart[] {
  const { frame, values } = props;
  const out: ScreenPart[] = [];
  const [shiftX, shiftY] = ring.shift ?? [0, 0];
  // The hours Desktop's list has, by k, its lit row first (desktop.tsx, `listedHours`).
  const listed = hoursShown(values, HOUR_ROW.rows);
  // From the list: its rows as it had them (an hour with no label or no temperature was no row), and each row's dot.
  const rows = props.reflow?.from === 'desktop' ? listed.filter((k) => k < values.count('hour') && values.get(`hour[${k}].label`) && values.get(`hour[${k}].temp`)) : [];
  const dots = dotPlaces(rows.map((k) => { const raw = values.get(`hour[${k}].temp`)?.raw; return typeof raw === 'number' ? raw : null; }));
  // The list's line under a row's foot is seen as much as the NEXT row is (the lead's word of Dec 9, 2026, 4:31 PM MT): on the way to the ring the
  // rows fold away from the last up, and the line ends at the foot of the last row still seen. A row is in the list's form while its arrange is 0.
  const shows = (at: number): number => { const k = rows[at]; return k === undefined ? 1 : props.reflow?.arrange(`hour:${k}`) === 0 ? props.reflow.seen?.(`hour:${k}`) ?? 1 : 0; };
  const under = (at: number): number => (at < rows.length - 1 && shows(at) > 0 ? Math.min(1, shows(at + 1) / shows(at)) : 1);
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
    // The lowest hour of a ring that stands close over the week row has its chance of rain beside its temperature (hourWords.tsx, `CHANCE_BESIDE`; fault 449): two lines, and the box reaches as far left as right.
    // Inside a move between two layouts (hourWords.tsx): the stack on its way from a row of Desktop's list, or from the other ring's stack.
    const flow = flowOf(props, `hour:${k}`);
    // A phone's ring band shorter than the picture's: the lowest hour's chance of rain beside its temperature too (`lowHourGrow`), at rest and where a move ends in it.
    const low = ring.low !== undefined && face === 6 && pop !== undefined ? ring.low : null;
    // The same phone's top hour (row 529): its three lines stood up into the hero's type, the warning's label on its
    // first line. Two lines sit lower by the third's height (`ringSeat`), and the room over them is the label's.
    const top = ring.low !== undefined && face === 0 && pop !== undefined;
    const beside = pop !== undefined && (low !== null || top || chanceBeside(frame.layout, label.text));
    const tempWide = frame.px(lineWide(temp.text, roleSize('value', frame.layout)));
    const popWide = pop ? frame.px(lineWide(pop.text, roleSize('chanceOfRain', frame.layout))) : 0;
    const wide = Math.max(labelWide(label.text, frame), tempWide, beside ? tempWide + 2 * (frame.px(CHANCE_BESIDE_GAP * roleSize('value', frame.layout)) + popWide) : popWide);
    const three = pop !== undefined && !beside;
    const high = frame.px(three ? 60 : 41);
    const reachX = ring.cx + Math.sin(face * TURN) * ring.rx + shiftX + nudgeX;
    const reachY = ring.cy - Math.cos(face * TURN) * (ring.ry + (ring.sides ?? 0) * Math.sin(face * TURN) ** 2) - frame.px(17) + shiftY + (ring.drop ?? 0) * Math.sin(face * TURN) ** 2 + nudgeY;
    const seat = ring.fit ? ringSeat(ring, ring.fit, face, reachX, reachY, wide, three ? ring.fit.three : ring.fit.two) : { x: reachX, y: reachY };
    const lowGrow = low ? lowHourGrow(low.f, (low.over - seat.y) / frame.px(1)) : null;
    // The size the two lines wear: the held one at rest; inside a move that ends here, from the device's own to the held one.
    const held = lowGrow !== null && low !== null && lowGrow < low.f ? (flow ? low.f + (lowGrow - low.f) * flow.arrange : lowGrow) : null;
    // A move from a phone whose band had no room (`phoneBandShort`): the lowest hour's percent stood beside its degrees there.
    const besideWas = flow && flow.from === 'iphone' && face === 6 && pop !== undefined && phoneBandShort(frame) ? true : undefined;
    // In a move to or from This Week the hours under the ring's lower third go first and come last (shared/move.tsx, `footHoursShown`; fault 372):
    // the part's box wears the screen's own share (`inMove`), so the words wear what is left of theirs over it.
    // In a move to or from any other screen every hour's words do, sooner: the ring's own icons travel over them (`nowWordsShown`).
    const footShown = (Math.cos(face * TURN) <= FOOT_HOURS_FROM ? footHoursShown(props.move, props.address) : null) ?? nowWordsShown(props.move, props.address);
    const whole = footShown === null ? 1 : partShown(props.move, props.address, `hour:${k}`);
    const foot = footShown === null || whole <= 0 || footShown >= whole ? undefined : Math.floor((footShown / whole) * 1000 + 0.5) / 1000;
    out.push({
      name: `hour:${k}`,
      sized: sizedIn(flow),
      group: 'hours',
      block: { y: -frame.px(2), width: wide, height: high, limit: limitUnder('label', 'value', pop ? 'chanceOfRain' : null) },
      at: { x: seat.x, y: seat.y, space: 'frame', hang: ['centre', 'top'] },
      content: flow ? (
        <HeldSize f={held}><HourStackWords flow={flow} label={label} value={temp} chance={pop} besideHere={beside} besideWas={besideWas} restGap={ring.gap ?? frame.px(4)} listed={listed.includes(k)} lit={listed[0] === k} seen={props.reflow?.seen?.(`hour:${k}`) ?? 1} marks={rows.includes(k) ? { dots, row: rows.indexOf(k), under: under(rows.indexOf(k)) } : null} /></HeldSize>
      ) : (
        <span data-foot={foot} data-held-f={held !== null ? '' : undefined} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: ring.gap ?? frame.px(4), opacity: foot, ...(held !== null ? ({ [TEXT_SIZE_VARIABLE]: held } as CSSProperties) : null) }}>
          <T role="label" style={ring.bareTop && face === 0 ? NAME_YIELDS : RING_NEAR}>{label.text}</T>
          {pop && beside ? (
            <span style={{ position: 'relative', display: 'flex' }}>
              <T role="value" style={RING_NEAR}>{temp.text}</T>
              <span data-beside="1" style={chanceSeat(1, frame.px(roleSize('value', frame.layout)), frame.px(roleSize('chanceOfRain', frame.layout)), ring.gap ?? frame.px(4))}><T role="chanceOfRain" style={RING_NEAR}>{pop.text}</T></span>
            </span>
          ) : (
            <>
              <T role="value" style={RING_NEAR}>{temp.text}</T>
              {pop ? <T role="chanceOfRain" style={RING_NEAR}>{pop.text}</T> : null}
            </>
          )}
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
    const nowWide = labelWide(copy.nowLabel, frame);
    const seat = nowSeat(ring, face, nowWide, frame.px(NOW_HIGH));
    out.push({
      name: 'own:now-mark',
      // The word's box, hung as the part is (its middle on the seat's): the label's line and 2 px over and under it.
      // Lit at rest; while the hours are turned the word is a control in the label's own ink.
      block: { width: nowWide, height: frame.px(16), limit: limitUnder(turned && hours ? 'label' : 'label.lit') },
      at: { x: seat.x - nowWide / 2, y: seat.y, space: 'frame', hang: ['left', 'middle'] },
      content: (
        <span data-touch="now">
          {turned && hours ? (
            // While the hours are turned the word is a control of its own: 44 x 44 px centred on it.
            <Press onPress={() => hours.toNow()} spoken={copy.readAloud.returnToNow} part="own:now-mark" style={{ display: 'block' }}>
              <T role="label" style={RING_NEAR}>{copy.nowLabel}</T>
            </Press>
          ) : (
            <T role="label" lit style={RING_NEAR}>{copy.nowLabel}</T>
          )}
        </span>
      ),
    });
  }
  return out;
}
