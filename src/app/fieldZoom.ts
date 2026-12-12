// A phone's field and the page's size. Safari on an iPhone draws the whole page larger when a field whose letters
// are under 16 px takes the keyboard (16 px divided by the letters' size), and leaves the page so when the field is
// left: the frame is then wider than the glass it is seen through. The Search field's letters are the body role's
// (14 px on the iPhone layout, 15 px on the others), so a tap on Search would do it. The page's own viewport line
// can say the page is never drawn larger than its own size by the browser's own hand: on iOS that stops this one
// step and leaves a visitor's own two-finger zoom as it was (since iOS 10 the browser keeps that whatever the line
// says). Other phones' browsers do not make the step, and there the same words would take a visitor's own zoom
// away, so the words are added on iOS alone. Never in capture, where a frame is its address alone.

/** What is added to the viewport line. */
export const FIELD_ZOOM_STOP = 'maximum-scale=1';

/** What of a device is read: the browser's own name line, its platform word and how many fingers its glass reads. */
export interface DeviceRead {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
}

/** True on an iPhone, an iPod or an iPad, the iPad too where its browser names itself a Mac (a Mac reads no fingers). */
export function onIos(device: DeviceRead): boolean {
  if (/\b(iPhone|iPod|iPad)\b/.test(device.userAgent)) return true;
  return device.platform === 'MacIntel' && (device.maxTouchPoints ?? 0) > 1;
}

/** The viewport line for a device: the page's own line, with the stop added once on iOS. */
export function viewportLine(line: string, device: DeviceRead): string {
  if (!onIos(device)) return line;
  if (/(^|[,;\s])maximum-scale\s*=/.test(line)) return line;
  return line.trim() === '' ? FIELD_ZOOM_STOP : `${line}, ${FIELD_ZOOM_STOP}`;
}

/** Writes the line on the page's viewport tag. `capture` true writes nothing. True when the line was changed. */
export function holdFieldZoom(page: Pick<Document, 'querySelector'>, device: DeviceRead, capture: boolean): boolean {
  if (capture) return false;
  const tag = page.querySelector('meta[name="viewport"]');
  if (!tag) return false;
  const line = tag.getAttribute('content') ?? '';
  const next = viewportLine(line, device);
  if (next === line) return false;
  tag.setAttribute('content', next);
  return true;
}
