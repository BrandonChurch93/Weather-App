// The close-up of a kind's Now (the lead's D126): the showcase framing, a view a still can take. Nothing staged moves in
// metres; the camera alone comes nearer, and what stands under the interface's words (the hour ring, the platforms and
// their icons) is left out, as the interface is.
import type { AppConfig } from '../../core/config';
import type { WorldFormat } from '../../core/frame';
import { cameraConfig, type RestValue } from '../camera';
import { CLOSEUP_LAYOUT, CLOSEUP_SEEN, CLOSEUP_SEEN_BY_KIND, CLOSEUP_VIEW } from './settings';

/** True when the frame asked for is the close-up: capture only, Desktop only. */
export function closeupAsked(format: WorldFormat): boolean {
  return format.capture && format.layout === CLOSEUP_LAYOUT && format.diagnostic === CLOSEUP_VIEW;
}

/**
 * The close-up's rest value, solved from where the picture shows the glass: the distance from the sculpture's width in
 * metres over its width seen, the camera's height from the middle row of the glass against the horizon's (a kind's
 * glass is not the picture's shape to the px, so the miss is shared between its top and its lowest point), and the
 * axis on the middle column of the glass. The picture is the kind's own where `CLOSEUP_SEEN_BY_KIND` has its row,
 * the Rainbow's (`CLOSEUP_SEEN`) where it has none or no kind is named.
 */
export function closeupRest(config: AppConfig, sculpture: { widthM: number; lowM: number; heightM: number }, kind?: string): RestValue {
  const focalPx = cameraConfig(config).focalPx[CLOSEUP_LAYOUT];
  const { box, horizonY } = kind !== undefined && Object.hasOwn(CLOSEUP_SEEN_BY_KIND, kind) ? CLOSEUP_SEEN_BY_KIND[kind]! : CLOSEUP_SEEN;
  const distanceM = (sculpture.widthM * focalPx) / (box.x1 - box.x0);
  const heightM = sculpture.lowM + sculpture.heightM / 2 - ((horizonY - (box.y0 + box.y1) / 2) * distanceM) / focalPx;
  return { box, horizonY, axisX: (box.x0 + box.x1) / 2, heightM, distanceM };
}
