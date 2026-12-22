import type { InjectedClock } from '../../core/time';
import { deviceTimer } from '../../data/browser';
import type { LivePlace } from '../../data/load';
import { devicePlace } from './lookup';

export const DENIED = 'Location access is off. Allow it in your browser’s site settings and try again, or enter a city or ZIP code.';
const TIMEOUT = 'Finding your location took too long. Try again or enter a city or ZIP code.';
const FAILED = 'Your location is unavailable. Try again or enter a city or ZIP code.';
const LIMIT = 10_000;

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
export function locate(clock: InjectedClock, receive: (result: LivePlace | string) => void): () => void {
  let pending = true;
  const deadline = clock.seconds() + LIMIT / 1000;
  const signal = deviceTimer(LIMIT); // Covers a hidden tab with no animation frames.
  const expire = () => finish(TIMEOUT);
  const stopFrames = afterFrames(clock, LIMIT, expire);
  const cancel = () => {
    pending = false;
    stopFrames();
    signal?.removeEventListener('abort', expire);
  };
  const finish = (result: LivePlace | string) => {
    if (!pending) return;
    cancel();
    receive(clock.seconds() >= deadline ? TIMEOUT : result);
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
        void devicePlace(coords).then(finish, () => finish({ id: 'here', name: 'My location', state: null, latitude, longitude, isCurrent: true }));
      },
      error => finish(error.code === 1 ? DENIED : error.code === 3 ? TIMEOUT : FAILED),
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: LIMIT },
    );
  } catch { finish(FAILED); }
  return cancel;
}
