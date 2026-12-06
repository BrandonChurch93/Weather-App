// What the page hands the runtime for a state staged, as pure functions of the options (src/capture/drawn.ts,
// `RuntimeOptions`): the address the interface draws for an address asked, and the interface's own places on the frame
// that go to the stage in the format (src/core/frame.ts, `WorldFormat.ring`, `week`, `places`).
import type { Address } from '../app/address';
import type { WorldPlaces, WorldRing, WorldWeek } from '../core/frame';
import type { FaceInstant, FaceSize, RuntimeOptions } from './drawn';

/** The address the runtime stages for one asked: the page's `staged` word for it, or the address as it stands. */
export function addressStaged(asked: Address, staged: RuntimeOptions['staged']): Address {
  return staged ? staged(asked) : asked;
}

/** The format's seams from the page: each is on the format only where the page hands its option. */
export interface FormatSeams { ring?: WorldRing | null; week?: WorldWeek | null; places?: WorldPlaces | null }

/**
 * The seams of one state staged. `instant` is asked only where `places` is handed (it reads the move and the opening).
 * `ring` and `week` are asked with the size first, `places` with the address first and the instant last, as `face` is:
 * the orders the page hands them in (src/app/main.tsx).
 */
export function formatSeams(options: Pick<RuntimeOptions, 'ring' | 'week' | 'places'>, address: Address, size: FaceSize, instant: () => FaceInstant): FormatSeams {
  return {
    ...(options.ring ? { ring: options.ring(size, address) } : {}),
    ...(options.week ? { week: options.week(size, address) } : {}),
    ...(options.places ? { places: options.places(address, size, instant()) } : {}),
  };
}
