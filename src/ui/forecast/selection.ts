import type { ForecastView, ForecastPeriod } from '../../data/forecastView';
import { joined } from '../copy';
import { writeTemp, zoneParts } from '../../data/units';

export type ForecastMode = 'hourly' | 'daily';

/** Track instants, not offsets into the feed. A refresh can remove a past hour
 * or add a missing one before the currently selected period. */
export interface Selection {
  mode: ForecastMode;
  hour?: string;
  date?: string;
  period?: string;
}

export function selected(data: ForecastView, selection: Selection) {
  const { hours, days } = data;
  const daily = selection.mode === 'daily' ? days.length > 0 || !hours.length : !hours.length && days.length > 0;
  const mode: ForecastMode = daily ? 'daily' : 'hourly';
  const hourIndex = Math.max(0, hours.findIndex(hour => hour.id === selection.hour));
  const dayIndex = Math.max(0, days.findIndex(day => day.date === selection.date));
  const day = daily ? days[dayIndex] : undefined;
  const period = day
    ? day.periods.find(item => item.id === selection.period) ?? day.periods[0]
    : hours[hourIndex];
  return { mode, day, period, index: daily ? dayIndex : hourIndex };
}

export function nextIndex(key: string, index: number, count: number): number | null {
  switch (key) {
    case 'Home': return 0;
    case 'End': return count - 1;
    case 'ArrowLeft': return Math.max(0, index - 1);
    case 'ArrowRight': return Math.min(count - 1, index + 1);
    default: return null;
  }
}

/** The zone abbreviation disambiguates both 1 AMs at fall-back. */
export function hourName(hour: ForecastPeriod, zone: string): string {
  const letters = zoneParts(hour.startMs, zone).zoneLetters;
  return joined(hour.dateLabel, hour.label.endsWith(' ' + letters) ? hour.label : hour.label + ' ' + letters);
}

export function temperature(f: number | null): string {
  return f === null ? '–' : writeTemp(f);
}
