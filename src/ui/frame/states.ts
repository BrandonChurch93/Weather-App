// The eleven states of kit/spec/SCREENS.md 5 (R36), and the data note of R49.
// One pure function from the address, the values and the copy table to what
// the screen in view shows. Every word comes from src/ui/copy.ts.

import type { Address, Route } from '../../app/address';
import { copy } from '../copy';
import type { StateName, StateSlot, StateView, Values } from '../screens/contract';

export const STATE_NAMES: readonly StateName[] = [
  'first-open',
  'loading',
  'location-off',
  'outside-us',
  'offline',
  'stale',
  'source-down',
  'no-storm',
  'no-places',
  'no-match',
  'storm-ended',
];

/** The routes that carry a data note (R49): not Search, Places or Sources; the Map only for `source-down`. */
const NOTED: readonly Route[] = ['now', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'storm', 'warning'];
const STORM_ROUTES: readonly Route[] = ['storm', 'warning'];
/** The pages of one place's weather that have no slot for a state's words. */
const PLACE_ROUTES: readonly Route[] = ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon'];

const DOWN_NOTE = {
  forecast: copy.dataNote.forecastUnavailable,
  'rain-map': copy.dataNote.rainMapUnavailable,
  radar: copy.dataNote.radarUnavailable,
  warnings: copy.dataNote.warningsUnavailable,
} as const;

export function stateName(state: string | null): StateName | null {
  return state !== null && (STATE_NAMES as readonly string[]).includes(state) ? (state as StateName) : null;
}

/**
 * Under `no-storm` a Storm or Warning address draws the Map (section 5). `none`: the values have come and hold no
 * storm, whatever name the state has (`stormless`).
 */
export function routeDrawn(route: Route, state: StateName | null, none = false, nothing = false): Route {
  if (nothing && PLACE_ROUTES.includes(route)) return 'now';
  return (state === 'no-storm' || none || nothing) && STORM_ROUTES.includes(route) ? 'map' : route;
}

/**
 * No connection and nothing stored (section 5, `offline`, "with none"): the table gives two lines and one screen for
 * them, Now. SEEN on a live page with every outside call cut, Dec 12, 2026, 7:13 to 7:32 AM MT: the Map drew the land,
 * its layer row and a time bar with no word of why; Places its title alone; This week its title alone; Wind the four
 * letters of a compass round nothing. So a page of one place's weather that has no slot for a state's words draws Now,
 * whole, as a Storm address draws the Map under `no-storm`; a Storm or Warning address draws the Map; and the Map and
 * Places, which a tab leads to, say the two lines where their headline goes (`stateView`). Not known without the
 * values' `get`: then the address stands as asked.
 */
export function nothingHeld(state: StateName | null, values: Partial<Pick<Values, 'get'>>): boolean {
  return state === 'offline' && values.get !== undefined && values.get('now.temp') === undefined;
}

/**
 * No storm to show, by the values themselves and not by the state's name. A state has one name, and the value source
 * names the place's own trouble first: a reading grown old is `stale`, a source that fails is `source-down`, and then
 * `no-storm` is never said though there is no warned storm anywhere. SEEN on a Live Desktop page, Dec 12, 2026,
 * 5:08 AM MT, the address `#/storm`: the Storm screen with its title and nothing else, a Back pill, and a storm tower in
 * the world, while the warnings source had answered with no warning. So the frame asks the values: a set that has come
 * (`instantMs`) and counts no storm draws the Map for a Storm or Warning address. Not while the values are still on
 * their way (`first-open`, `loading`: the count is of nothing yet), and not under `storm-ended`, whose page stays with
 * the facts as last known.
 */
export function stormless(state: StateName | null, values: Pick<Values, 'instantMs'> & Partial<Pick<Values, 'count'>>): boolean {
  if (state === 'first-open' || state === 'loading' || state === 'storm-ended') return false;
  return values.instantMs !== null && values.instantMs !== undefined && values.count?.('storm') === 0;
}

const NONE: Pick<StateView, 'words' | 'slot' | 'note' | 'bare'> = { words: [], slot: null, note: null, bare: false };

/** The state in view by name, as `stateView` names it. */
export function stateNameOf(address: Pick<Address, 'state'>, values: Pick<Values, 'state' | 'instantMs'>): StateName | null {
  // A set that never arrived (the value source says so with `instantMs: null` and no state of its own) is
  // `stale` with nothing stored, "No weather for this place right now.", and never an empty screen.
  const absent = values.state === null && address.state === null && values.instantMs === null;
  return stateName(values.state ?? address.state) ?? (absent ? 'stale' : null);
}

/**
 * The address the interface is drawn for. An address that has nothing to show falls back whole, not half: under
 * `no-storm` a Storm or Warning address is drawn as the Map's own, so the screen, the frame's controls (the tab
 * pill, no Back pill), their panels and the screen's icons are all the Map's. The store's address is not changed:
 * the bar of the browser keeps what was asked for.
 *
 * The place that stands: a set that does not hold the address's place answers with its own (`place.id`, the value
 * source's word, raw: the id of the place whose numbers these are). The address drawn is then of that place, so what
 * a visitor reads and what a control acts on are one place: the Add pill, the chip chosen on the Map, the swipe to
 * the next place. No `place.id` (values not come yet, or a set that says none): the address as asked.
 */
export function addressDrawn<A extends Pick<Address, 'route' | 'state' | 'storm'> & Partial<Pick<Address, 'place'>>>(
  address: A,
  values: Pick<Values, 'state' | 'instantMs'> & Partial<Pick<Values, 'get' | 'count'>>,
): A {
  const name = stateNameOf(address, values);
  const route = routeDrawn(address.route, name, stormless(name, values), nothingHeld(name, values));
  const stands = values.get?.('place.id')?.raw;
  const place = typeof stands === 'string' && stands !== '' && address.place !== undefined && stands !== address.place ? stands : null;
  if (route === address.route && place === null) return address;
  return { ...address, ...(route === address.route ? {} : { route, storm: null }), ...(place === null ? {} : { place }) };
}

export function stateView(address: Pick<Address, 'route' | 'state'>, values: Values): StateView {
  const name = stateNameOf(address, values);
  const route = routeDrawn(address.route, name, stormless(name, values), nothingHeld(name, values));
  const say = (words: readonly string[], slot: StateSlot): Pick<StateView, 'words' | 'slot'> => ({ words, slot });
  const stored = values.get('now.temp') !== undefined;
  const noted = NOTED.includes(route);
  const updated = values.updated?.(STORM_ROUTES.includes(route) ? 'storm' : 'reading')?.text;
  const updatedWords = updated === undefined ? null : copy.dataNote.updated(updated);
  const view = (part: Partial<StateView>): StateView => ({ name, ...NONE, ...part });

  switch (name) {
    case null:
      return view({});
    case 'first-open':
    case 'loading': {
      const bare = name === 'first-open';
      if (route === 'now') return view({ ...say([copy.state.reading], 'condition'), bare });
      if (route === 'map' || route === 'places') return view({ ...say([copy.state.reading], 'headline'), bare });
      return view({ bare });
    }
    case 'location-off':
      return route === 'search' ? view(say([copy.state.locationOff], 'list')) : view({});
    case 'outside-us':
      return route === 'search' ? view(say([copy.state.outsideUs], 'list')) : view({});
    case 'offline':
      if (!stored) {
        if (route === 'now') return view({ ...say(copy.state.offline, 'hero'), bare: true });
        // The Map and Places: the same two lines where their headline goes, so no page a tab leads to is wordless (`nothingHeld`).
        if (route === 'map' || route === 'places') return view({ ...say(copy.state.offline, 'headline'), bare: true });
        // Search: the first of the two lines where its rows go. SEEN Dec 12, 2026 on a phone with every outside call cut:
        // the field, "Cancel", and nothing under them whatever was typed (no row is made while no weather is held). The
        // second line is not said here: MEASURED on Desktop, it runs 50 px past the list's glass (300 px wide, one line to
        // a string); it stands on the page behind, where the hero goes.
        if (route === 'search') return view({ ...say(copy.state.offline.slice(0, 1), 'list'), bare: true });
        return view({ bare: true });
      }
      // The Map, with its weather held: the note alone, the last line of its headline block as a note of `source-down` is
      // (R49); its time is in the stamp, so no Updated words. SEEN Dec 12, 2026 on a live Map: the connection went and
      // nothing on the page said so.
      if (route === 'map') return view({ note: copy.dataNote.noConnection });
      // Places, with its weather held: the first of the table's two lines where the headline goes, when no headline of
      // the values stands there (a storm's headline is held and stays, and stays the way into the storm, R34). SEEN
      // Dec 12, 2026 on a live Places page, 1408x792: the connection went, "No places yet." and its line left with the
      // state's name, and the page held a tab pill, a search field and "Sources", no word of its own and none of the
      // connection. Places shows no note (R49), so the line is the state's, in the headline's own type. The second line
      // ("The weather returns ...") is not said: the weather is held, and stands on Now.
      if (route === 'places' && values.get('places.headline') === undefined) return view(say(copy.state.offline.slice(0, 1), 'headline'));
      if (!noted) return view({});
      return view({ note: updatedWords === null ? copy.dataNote.noConnection : `${copy.dataNote.noConnection} · ${updatedWords}` });
    case 'stale':
      if (!stored) return route === 'now' ? view({ ...say(copy.state.noWeather, 'hero'), bare: true }) : view({ bare: true });
      return noted ? view({ note: updatedWords }) : view({});
    case 'source-down': {
      const down = values.down ?? null;
      const note = (noted || route === 'map') && down !== null ? DOWN_NOTE[down] : null;
      // The forecast source is the one that fails and nothing is stored: Now has no value left, and says so where the hero
      // goes (the table's words for it, under `stale`), with the data note. Its other slots stand as they are (the sun's).
      if (route === 'now' && down === 'forecast' && !stored) return view({ ...say(copy.state.noWeather, 'hero'), note });
      return note !== null ? view({ note }) : view({});
    }
    case 'no-storm':
      return route === 'places' ? view(say([copy.state.quietEverywhere], 'headline')) : view({});
    case 'no-places':
      if (route !== 'places') return view({});
      return values.locationOn ? view(say([copy.state.noPlacesLocationOn], 'line')) : view(say(copy.state.noPlacesLocationOff, 'headline'));
    case 'no-match':
      return route === 'search' ? view(say(copy.state.noMatch, 'list')) : view({});
    case 'storm-ended': {
      // The end line takes the bare time with its zone ("11:00 PM EDT"); `storm.until` is the Warning's "Until ..." line.
      const until = values.get('storm.untilTime')?.text;
      return STORM_ROUTES.includes(route) && until !== undefined ? view(say([copy.state.ended(until)], 'end-line')) : view({});
    }
  }
}
