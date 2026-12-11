// The week row the family's tests draw: a frame staged with no values hands its icons no code, and the family then draws nothing over the plates (src/world/family/settings.ts, NO_CODE; until
// Dec 11, 2026 the family filled the showcase moment's seven codes in itself, a flagged stand-in). The tests that stage such a frame to read the row's icons give them those seven codes here,
// as the stage does from `day[d].icon` on the page: TODAY to WED of kit/sheets/rainbow.md 4.8.
import type { WorldFrame } from '../src/core/frame';

export const ROW_CODES: readonly string[] = ['I12', 'I01', 'I03', 'I01', 'I17', 'I12', 'I03'];

/** The frame with each icon of the row that has no code given the showcase moment's, by its index in the row. */
export function withRowCodes<T extends Pick<WorldFrame, 'objects'>>(frame: T): T {
  return { ...frame, objects: frame.objects.map((object) => (object.part !== 'small-icons' || typeof object.values.code === 'string' ? object
    : { ...object, values: { ...object.values, code: ROW_CODES[(typeof object.values.index === 'number' ? object.values.index : 0) % ROW_CODES.length] } })) };
}
