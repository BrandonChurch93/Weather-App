import { useEffect, useRef, useState } from 'react';
import type { InjectedClock } from '../../core/time';
import type { LivePlace } from '../../data/load';
import { copy } from '../../ui/copy';
import { afterFrames, locate } from './device';
import { findLocations } from './lookup';
import { startLocation } from './start';
import './location.css';

export { watchRevocation, OUTSIDE, outsideForecast } from './device';
export { lookupPlace, findLocations } from './lookup';
export { rememberLocation, readLocation } from './preference';

interface LocationPickerProps {
  clock: InjectedClock;
  autoStart?: boolean;
  initialId?: string | null;
  /** A word the picker opens with (the device's place had no forecast). With it nothing is asked of the device until the visitor asks. */
  said?: string;
  onSelect: (place: LivePlace, restore?: boolean) => void;
  onClose?: () => void;
}

export function LocationPicker({ clock, autoStart = false, initialId, said = '', onSelect, onClose }: LocationPickerProps) {
  const input = useRef<HTMLInputElement>(null);
  const select = useRef(onSelect);
  select.current = onSelect;
  const epoch = useRef(0);
  const cancel = useRef<() => void>(() => {});
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<LivePlace[]>([]);
  const [active, setActive] = useState(-1);
  const [locating, setLocating] = useState(false);
  const [message, say] = useState(said);
  const [retry, setRetry] = useState(false);

  function stop() {
    epoch.current++;
    cancel.current();
    setLocating(false);
  }
  function choose(place: LivePlace) {
    stop();
    select.current(place);
  }
  function request() {
    stop();
    setLocating(true);
    setRetry(false);
    say('');
    cancel.current = locate(clock, result => {
      setLocating(false);
      if (typeof result === 'string') say(result);
      else choose(result);
    });
  }
  useEffect(() => {
    const current = ++epoch.current;
    if (said) return () => { ++epoch.current; cancel.current(); };
    if (autoStart) void startLocation(initialId).then(result => {
      if (current !== epoch.current) return;
      if (result === 'locate') request();
      else if (result !== 'choose') {
        if ('error' in result) say(result.error);
      else select.current(result, true);
      }
    });
    else input.current?.focus();
    return () => { ++epoch.current; cancel.current(); };
  }, [autoStart, initialId, said]);

  function search(value: string) {
    stop();
    const current = epoch.current;
    setQuery(value);
    setActive(-1);
    setRows([]);
    setRetry(false);
    const term = value.trim();
    if (term.length < 2 || (/^\d/.test(term) && term.length < 5)) {
      say(!term ? '' : /^\d/.test(term) ? 'Enter a five-digit ZIP code.' : 'Enter at least two letters.');
      return;
    }
    say('Searching…');
    cancel.current = afterFrames(clock, 70, () => {
      void findLocations(term).then(results => {
        if (epoch.current !== current) return;
        setRows(results);
        say(results.length ? '' : 'No match. Try a U.S. city and state or a five-digit ZIP code.');
      }, () => {
        if (epoch.current !== current) return;
        setRetry(true);
        say('Couldn’t load the place list. Check your connection.');
      });
    });
  }

  function close() { stop(); onClose?.(); }
  function clear() { search(''); input.current?.focus(); }
  function move(index: number) {
    setActive(index);
    document.getElementById('location-row-' + index)?.scrollIntoView({ block: 'nearest' });
  }

  return <section className="location-picker" aria-label="Choose a location"
    onKeyDown={event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      if (query || locating) clear();
      else close();
    }}>
    {onClose && <button className="location-close" type="button" onClick={close} aria-label="Close search">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
    </button>}
    <div className="location-content">
      <header>
        <div className="location-cloud" aria-hidden="true"/>
        <h1>{onClose ? 'Find a place' : 'Weather'}</h1>
        <p>Local forecasts across the United States</p>
      </header>
      <button className="location-device" type="button" onClick={locating ? () => { stop(); say(''); } : request}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5 3 11l7.4 2.6 2.6 7.4z"/></svg>
        {locating ? 'Finding location… Cancel' : copy.search.useMyLocation}
      </button>
      <div className="location-field">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
        <input ref={input} type="text" role="combobox" aria-autocomplete="list" aria-controls="location-results"
          aria-expanded={rows.length > 0} aria-activedescendant={active < 0 ? undefined : 'location-row-' + active}
          aria-label="Search for a city or ZIP code" placeholder="Search for a city or ZIP code"
          autoComplete="off" spellCheck={false} enterKeyHint="search" maxLength={160}
          value={query} onChange={e => search(e.target.value)} onKeyDown={event => {
            if (event.nativeEvent.isComposing || !rows.length) return;
            if (event.key === 'ArrowDown') move((active + 1) % rows.length);
            else if (event.key === 'ArrowUp') move(active <= 0 ? rows.length - 1 : active - 1);
            else if (event.key === 'Enter') choose(rows[Math.max(0, active)]!);
            else return;
            event.preventDefault();
          }} />
        {query && <button type="button" onClick={clear} aria-label="Clear search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </button>}
      </div>
      <div className="location-feedback" role="status">
        {message || (rows.length > 0 && <span>{rows.length} {rows.length === 1 ? 'match' : 'matches'}</span>)}
      </div>
      {retry && <button className="location-retry" type="button" onClick={() => search(query)}>Retry search</button>}
      <div className="location-results" id="location-results" role="listbox" aria-label="Matching places" hidden={!rows.length}>
        {rows.map((place, i) => <button type="button" role="option" aria-selected={active === i}
          id={'location-row-' + i} key={place.id} onClick={() => choose(place)}>
          <span>{place.name}{place.state && ', ' + place.state}</span>
          {place.id.startsWith('zip-') && place.state && <small>{place.id.slice(4)}</small>}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
        </button>)}
      </div>
    </div>
  </section>;
}
