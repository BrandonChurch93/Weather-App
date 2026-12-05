// The type round the hour ring on iPad and iPhone: an hour's label over its
// temperature outside each hour sculpture, and the word NOW by the lit mark.
// The ring and its sculptures are the world's.
import { copy } from '../../copy';
import type { ScreenPart, ScreenProps } from '../contract';
import { T } from '../shared/Type';

export interface Ring {
  /** Centre and the reach of the type's centres, px of the frame. */
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** The ring's own radius, px of the frame. */
  radius: number;
  /** How much further out the type stands at the sides than at the top and foot, px of the frame. */
  sides?: number;
  /** Where the word NOW starts from the lit mark on the ring, px of the frame. */
  mark: readonly [number, number];
  /** The room between an hour's label and its temperature, px of the frame. The pictures set 5.5 px on iPad and 4 px on iPhone. */
  gap?: number;
  /** Which hours carry type: 1 to 12 on iPad, every second one on iPhone. */
  hours: readonly number[];
}

const TURN = Math.PI / 6;
/** The hour of the clock face a written time stands at: "8 PM" gives 8, "7:42 PM" gives 7.7. */
function onFace(text: string): number | null {
  const found = /^(\d{1,2})(?::(\d{2}))?/.exec(text);
  return found ? (Number(found[1]) % 12) + (found[2] ? Number(found[2]) / 60 : 0) : null;
}

export function ringType(props: ScreenProps, ring: Ring): ScreenPart[] {
  const { frame, values } = props;
  const out: ScreenPart[] = [];
  let first = true;
  for (const k of ring.hours) {
    if (k >= values.count('hour')) continue;
    const label = values.get(`hour[${k}].label`);
    const temp = values.get(`hour[${k}].temp`);
    const face = label ? onFace(label.text) : null;
    if (!label || !temp || face === null) continue;
    const pop = values.get(`hour[${k}].pop`);
    const lit = first;
    first = false;
    out.push({
      name: `hour:${k}`,
      group: 'hours',
      at: { x: ring.cx + Math.sin(face * TURN) * ring.rx, y: ring.cy - Math.cos(face * TURN) * (ring.ry + (ring.sides ?? 0) * Math.sin(face * TURN) ** 2) - frame.px(17), space: 'frame', hang: ['centre', 'top'] },
      content: (
        <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: ring.gap ?? frame.px(4) }}>
          <T role="label" lit={lit}>{label.text}</T>
          <T role="value" style={lit ? undefined : { opacity: 0.85 }}>{temp.text}</T>
          {pop ? <T role="chanceOfRain">{pop.text}</T> : null}
        </span>
      ),
    });
  }
  const time = values.get('place.time');
  const face = time ? onFace(time.text) : null;
  if (out.length > 0 && face !== null) {
    out.push({
      name: 'own:now-mark',
      at: { x: ring.cx + Math.sin(face * TURN) * ring.radius + ring.mark[0], y: ring.cy - Math.cos(face * TURN) * ring.radius + ring.mark[1], space: 'frame', hang: ['left', 'middle'] },
      content: <span data-touch="now"><T role="label" lit>{copy.nowLabel}</T></span>,
    });
  }
  return out;
}
