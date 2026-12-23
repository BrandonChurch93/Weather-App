import type { LivePlace } from '../../data/load';

// Distinguish an explicit device choice from a missing preference. An older
// 'inview' record could just be the old default, not a deliberate selection.
const KEY = 'weather.location.v1';
const PLACE = /^(?:[a-z0-9-]+-[a-z]{2}|zip-\d{5})$/;
// A failed write takes precedence over stale storage. After a successful
// write, still retain the preference in case access is revoked mid-visit.
let lastKnown: string | null = null;
let unsaved = false;

function preference(): string | null {
  if (!unsaved) {
    try {
      // A readable null is an intentional deletion, not an access failure.
      lastKnown = (import.meta.env.MODE === 'private' ? previewStorage : window.localStorage).getItem(KEY);
    } catch { /* Keep this visit's last choice. */ }
  }
  return lastKnown;
}

export function readLocation(): LivePlace | null {
  try {
    const p = JSON.parse(preference() ?? 'null');
    if (typeof p?.id !== 'string' || !PLACE.test(p.id) || typeof p.name !== 'string' || !p.name.trim() ||
        !(p.state === null || typeof p.state === 'string' && /^[A-Z]{2}$/.test(p.state)) ||
        !Number.isFinite(p.latitude) || Math.abs(p.latitude) > 90 ||
        !Number.isFinite(p.longitude) || Math.abs(p.longitude) > 180 || p.isCurrent) return null;
    const { id, name, state, latitude, longitude } = p;
    return { id, name, state, latitude, longitude };
  } catch { return null; }
}

export function legacyPreference(): string | null {
  if (preference() !== null) return null;
  try {
    const id = (import.meta.env.MODE === 'private' ? previewStorage : window.localStorage).getItem('inview');
    return id && id !== 'denver-co' && PLACE.test(id) ? id : null;
  } catch { return null; }
}

export function rememberLocation(place: LivePlace): void {
  const { id, name, state, latitude, longitude } = place;
  // No device coordinates (or last known label) in browser preferences.
  const value = id === 'here' || place.isCurrent ? '"here"' : JSON.stringify({ id, name, state, latitude, longitude });
  lastKnown = value;
  try {
    (import.meta.env.MODE === 'private' ? previewStorage : window.localStorage).setItem(KEY, value);
    unsaved = false;
  } catch {
    unsaved = true;
    // Do not resurrect an old manual choice on reload if quota was exhausted.
    try { (import.meta.env.MODE === 'private' ? previewStorage : window.localStorage).removeItem(KEY); } catch { /* Storage denied. */ }
  }
}
import { previewStorage } from '../previewStorage';
