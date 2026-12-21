import type { LivePlace } from '../../data/load';
import { DENIED, permission } from './device';
import { lookupPlace } from './lookup';
import { legacyPreference, readLocation } from './preference';

export type StartLocation = LivePlace | 'locate' | 'choose' | { error: string };

// This selection runs before address parsing can install the historical
// showcase city. A link naming "here" must never reuse another device's fix.
export async function startLocation(initialId?: string | null): Promise<StartLocation> {
  const stored = readLocation();
  if (stored && (!initialId || stored.id === initialId)) return stored;
  const id = initialId || legacyPreference();
  if (id && id !== 'here') {
    try {
      const place = await lookupPlace(id);
      if (place) return place;
      if (initialId) return { error: 'Place not found. Search for a city or ZIP code below.' };
    } catch {
      return { error: 'Couldn’t load this place. Check your connection and try again.' };
    }
  }
  const answer = await permission();
  if (answer?.state === 'granted') return 'locate';
  if (answer?.state === 'denied') return { error: DENIED };
  return 'choose';
}
