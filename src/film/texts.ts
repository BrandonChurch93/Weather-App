// Every word the film's own layer draws on a frame, as a pure function of the
// frame's state. The page draws these strings and no others, so a test of this
// list is a test of the words on the frame.

import type { ShotState } from './shots/common';

export const DEVICE_LABELS = { ipad: 'iPad (stand-in box)', iphone: 'iPhone (stand-in box)' } as const;

/** `laid` names the panes whose own pass is laid on this frame: they carry the app, not a label. */
export function layerTexts(state: ShotState, names: { shortName: string }, laid: readonly string[] = []): string[] {
  const texts: string[] = [];
  const { layer } = state;
  if (layer.street) texts.push(layer.street.label, layer.street.cue);
  if (layer.icon && layer.icon.swell < 1) texts.push(names.shortName);
  for (const device of layer.devices) if (!laid.includes(device.name)) texts.push(DEVICE_LABELS[device.name]);
  if (layer.line) texts.push(layer.line.text);
  return texts;
}
