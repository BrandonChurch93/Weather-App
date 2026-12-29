import type { Period, Periods } from './parse';
import { instantOfLocal, roundPercent, roundTemp, toFahrenheit, toPercent, writeClock, writeHour, zoneParts, zoneReads, type Quantity } from './units';

export const FORECAST_HORIZON_MS = 48 * 3600000;

export interface ForecastPeriod {
  id: string;
  startMs: number;
  endMs: number;
  date: string;
  dateLabel: string;
  label: string;
  isDaytime: boolean | null;
  tempF: number | null;
  pop: number | null;
  humidity: number | null;
  dewpointF: number | null;
  wind: string | null;
  summary: string | null;
  detail: string | null;
  icon: string | null;
}

export interface ForecastDay {
  date: string;
  dateLabel: string;
  highF: number | null;
  lowF: number | null;
  periods: ForecastPeriod[];
}

export interface ForecastView {
  zone: string;
  hourlyUpdatedMs: number | null;
  dailyUpdatedMs: number | null;
  hours: ForecastPeriod[];
  days: ForecastDay[];
}

function degrees(q: Quantity | null): number | null {
  const f = q && toFahrenheit(q);
  return f !== null && f >= -80 && f <= 135 ? roundTemp(f) : null;
}

function percent(q: Quantity | null): number | null {
  const p = q && toPercent(q);
  return p !== null && Number.isFinite(p) ? roundPercent(p) : null;
}

function ordered(feed: Periods | null, from: number, until: number): Period[] {
  return (feed?.periods ?? [])
    .filter(p => p.end > from && p.start < until && p.end > p.start)
    .sort((a, b) => a.start - b.start)
    .filter((p, i, all) => i === 0 || p.start !== all[i - 1].start);
}

/**
 * AN HOUR OF THE NIGHT DOES NOT READ "SUNNY" (the lead's review of Dec 28, 2026: the Forecast said 44° "Sunny" at
 * 5 PM in Denver, after the 4:43 PM sunset). The weather service names an hour by its own clock, day from 6 AM to
 * 6 PM, whatever the sun does; the page's sky is the sun's. Where the sun is down at the middle of the hour, the
 * service's day words are written as its own night words for the same sky: Sunny is Clear, Mostly Sunny is Mostly
 * Clear, Partly Sunny is Partly Cloudy. Every other word stands as the service wrote it.
 */
export function nightWords(summary: string): string {
  return summary.replace(/\bMostly Sunny\b/g, 'Mostly Clear').replace(/\bPartly Sunny\b/g, 'Partly Cloudy').replace(/\bSunny\b/g, 'Clear');
}

function period(p: Period, at: number, zone: string, hourly: boolean, isDay?: ((ms: number) => boolean) | null): ForecastPeriod {
  const local = zoneParts(at, zone);
  const date = [local.year, local.month, local.day].map(n => String(n).padStart(2, '0')).join('-');
  const clock = local.minute ? writeClock : writeHour;
  const overnight = !hourly && at !== p.start;
  let dark = false;
  if (hourly && isDay) { try { dark = !isDay((p.start + p.end) / 2); } catch { dark = false; } }
  const label = hourly ? clock(at, zone) : overnight ? 'Overnight' :
    p.name?.trim() || (p.isDaytime === null ? clock(at, zone) : p.isDaytime ? 'Day' : 'Night');
  return {
    id: (hourly ? 'hour:' : 'period:') + p.start,
    startMs: p.start, endMs: p.end, date, label,
    dateLabel: local.weekday.slice(0, 3) + ', ' + local.monthName.slice(0, 3) + ' ' + local.day,
    isDaytime: p.isDaytime, tempF: degrees(p.temperature), pop: percent(p.pop),
    humidity: percent(p.relativeHumidity), dewpointF: degrees(p.dewpoint),
    wind: [p.windDirectionText?.trim(), p.windSpeedText?.trim()].filter(Boolean).join(' ') || null,
    summary: (dark ? nightWords(p.shortForecast?.trim() ?? '') : p.shortForecast?.trim()) || null, detail: p.detailedForecast?.trim() || null, icon: p.icon,
  };
}

/** Inputs are the selected place's age-checked NWS products, never station readings or Now slots. */
export function forecastView(hourly: Periods | null, forecast: Periods | null, zone: string, instantMs: number, todayGridHighF?: number | null, isDay?: ((ms: number) => boolean) | null): ForecastView {
  const view: ForecastView = {
    zone, hourlyUpdatedMs: hourly?.updateTime ?? null, dailyUpdatedMs: forecast?.updateTime ?? null,
    hours: [], days: [],
  };
  if (!zoneReads(zone) || !Number.isFinite(instantMs)) return view;

  // Elapsed hours, not wall-clock increments. Keep provider gaps and both sides of a repeated hour.
  const labels = new Map<string, ForecastPeriod>();
  for (const p of ordered(hourly, instantMs, instantMs + FORECAST_HORIZON_MS)) {
    if (p.start < instantMs) continue;
    const hour = period(p, p.start, zone, true, isDay);
    const key = hour.date + hour.label;
    const prior = labels.get(key);
    if (prior) {
      prior.label += ' ' + zoneParts(prior.startMs, zone).zoneLetters;
      hour.label += ' ' + zoneParts(hour.startMs, zone).zoneLetters;
    }
    labels.set(key, hour);
    view.hours.push(hour);
    if (view.hours.length === 48) break;
  }

  // The week ends at local midnight even if it contains a 23- or 25-hour day.
  const { year, month, day } = zoneParts(instantMs, zone);
  const today = instantOfLocal(year, month, day, 0, 0, zone);
  const until = instantOfLocal(year, month, day + 7, 0, 0, zone);
  for (const p of ordered(forecast, instantMs, until)) {
    // Keep a still-valid night from yesterday with today's details. It is not tonight's low.
    const row = period(p, Math.max(today, p.start), zone, false);
    let group = view.days.at(-1);
    if (group?.date !== row.date) {
      group = { date: row.date, dateLabel: row.dateLabel, highF: null, lowF: null, periods: [] };
      view.days.push(group);
    }
    group.periods.push(row);
    if (p.isDaytime === true) group.highF ??= row.tempF;
    if (p.isDaytime === false && p.start >= today && zoneParts(p.start, zone).hour >= 12) group.lowF ??= row.tempF;
  }
  if (todayGridHighF != null) {
    const todayKey = [year, month, day].map(n => String(n).padStart(2, '0')).join('-');
    const current = view.days.find(d => d.date === todayKey);
    if (current) current.highF ??= todayGridHighF;
  }
  return view;
}
