import type { InjectedClock } from '../../core/time';
import { deviceTimer } from '../../data/browser';
import type { LivePlace } from '../../data/load';
import { devicePlace } from './lookup';

export const DENIED = 'Location access is off. Allow it in your browser’s site settings and try again, or enter a city or ZIP code.';
// The device answered, and the weather service has no forecast for where it is (its POINT call answered 404, or a
// marine point: src/data/source.ts, the state `outside-us`). MEASURED Dec 29, 2026 on the published page with a device
// in London: the visitor stood on a Now page with no word on it (the one line that says why was inside Search), and
// stood on it again at every return. The picker takes the visitor back and says so where its other device words go.
export const OUTSIDE = 'No forecast for where you are. Enter a city or ZIP code instead.';
/** Whether the page gives the device's place up for the picker: only the device's own place, only once the service has said it is outside. */
export const outsideForecast = (placeId: string | null | undefined, state: string | null | undefined): boolean => placeId === 'here' && state === 'outside-us';
const TIMEOUT = 'Finding your location took too long. Try again or enter a city or ZIP code.';
const FAILED = 'Your location is unavailable. Try again or enter a city or ZIP code.';
const LIMIT = 10_000;
/** How long the device's answer waits for its town's name, ms. */
const NAME_LIMIT = 1_500;

export async function permission(): Promise<PermissionStatus | null> {
  try { return await navigator.permissions.query({ name: 'geolocation' }); }
  catch { return null; }
}

export function watchRevocation(revoke: () => void): () => void {
  let stopped = false;
  let status: PermissionStatus | null = null;
  const changed = () => { if (!stopped && status?.state !== 'granted') revoke(); };
  void permission().then(answer => {
    if (stopped || !answer) return;
    status = answer;
    status.addEventListener?.('change', changed);
    if (status.state === 'denied') changed();
  });
  return () => { stopped = true; status?.removeEventListener?.('change', changed); };
}

// The page supplies its live clock, never the renderer's held motion clock.
export function afterFrames(clock: InjectedClock, ms: number, run: () => void): () => void {
  const deadline = clock.seconds() + ms / 1000;
  const check = () => {
    if (clock.seconds() >= deadline) run();
    else frame = requestAnimationFrame(check);
  };
  let frame = requestAnimationFrame(check);
  return () => cancelAnimationFrame(frame);
}

// Browsers cannot cancel getCurrentPosition or guarantee the native timeout
// includes permission wait. Bound the whole operation and ignore late replies.
//
// The limit is the device's. With its answer in hand, the nearby town's name still on its way is no failure: the
// name is a label read from the towns' file (./lookup.ts), and on a slow link that file was not in by the limit, so
// a visitor whose device had answered at once was told that finding the location took too long (MEASURED Dec 29,
// 2026, the published page on a link of 500 kbit/s: the device answered at 6.8 s, the file was in at 21.6 s). The
// name is waited for `NAME_LIMIT` and no longer; the point then goes on under the words a failed lookup had already,
// and the page names it by the weather service's own city for the point as it does every device's place
// (src/data/load.ts, `byPoint`).
export function locate(clock: InjectedClock, receive: (result: LivePlace | string) => void): () => void {
  let pending = true;
  /** The device's answer in time, kept while its town's name is looked up. */
  let point: LivePlace | null = null;
  let stopName = (): void => {};
  const deadline = clock.seconds() + LIMIT / 1000;
  const signal = deviceTimer(LIMIT); // Covers a hidden tab with no animation frames.
  const expire = () => finish(point ?? TIMEOUT);
  const stopFrames = afterFrames(clock, LIMIT, expire);
  const cancel = () => {
    pending = false;
    stopFrames();
    stopName();
    signal?.removeEventListener('abort', expire);
  };
  const finish = (result: LivePlace | string) => {
    if (!pending) return;
    cancel();
    receive(typeof result === 'string' && clock.seconds() >= deadline ? TIMEOUT : result);
  };
  signal?.addEventListener('abort', expire, { once: true });
  try {
    if (!navigator.geolocation) finish('This browser can’t share a location. Search for a city or ZIP code below.');
    else navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!pending) return;
        const { latitude, longitude } = coords;
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
          finish(FAILED);
          return;
        }
        if (clock.seconds() >= deadline) { finish(TIMEOUT); return; }
        point = { id: 'here', name: 'My location', state: null, latitude, longitude, isCurrent: true };
        stopName = afterFrames(clock, NAME_LIMIT, () => finish(point!));
        void devicePlace(coords).then(finish, () => finish(point!));
      },
      error => finish(error.code === 1 ? DENIED : error.code === 3 ? TIMEOUT : FAILED),
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: LIMIT },
    );
  } catch { finish(FAILED); }
  return cancel;
}
