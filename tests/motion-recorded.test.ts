// The clock of a recorded day (kit/spec/DATA.md 1.3, line 48; src/capture/recorded.ts).
import { describe, expect, it } from 'vitest';
import { instantInId, recordedClock } from '../src/capture/recorded';

/** A recorded day's id, and the instant its digits write. */
const ID = '20261205T0639Z';
const IN_ID = '2026-12-05T06:39:00Z';
/** The manifest's own instant for that day, to the second (it need not be the id's). */
const IN_MANIFEST = '2026-12-05T06:39:41.000Z';

describe('the clock of a recorded day (DATA 1.3)', () => {
  it('is the instant in the manifest when the source holds it', () => {
    expect(recordedClock({ id: ID, held: IN_MANIFEST, refused: false })).toBe(IN_MANIFEST);
  });
  it('is the instant in the id until the source has answered, and where no source is handed', () => {
    expect(instantInId(ID)).toBe(IN_ID);
    expect(recordedClock({ id: ID, held: null, refused: false })).toBe(IN_ID);
  });
  it('is not taken from a day the source refused: the app runs as if the id were not given', () => {
    expect(recordedClock({ id: '20261205T0700Z', held: null, refused: true })).toBeNull();
    expect(recordedClock({ id: 'no-such-day', held: null, refused: true })).toBeNull();
  });
  it('an id that is no instant gives no clock', () => {
    expect(instantInId('no-such-day')).toBeNull();
    expect(recordedClock({ id: 'no-such-day', held: null, refused: false })).toBeNull();
  });
});
