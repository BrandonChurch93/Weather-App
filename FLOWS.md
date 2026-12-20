# Weather App visitor checks

Exercise the production web build in a fresh browser context. Use the normal
visitor interface, not the film controls. Check the console, uncaught errors,
failed local requests and horizontal overflow throughout. Keep evidence outside
the deployment directory. A rendered frame is not proof that a control works.

## Core paths

1. Open the home address with empty storage. Read the place, temperature,
   condition and time on Now. If the network is unavailable, check the explicit
   fallback rather than accepting made-up readings. Reload and retry online.
2. Select an hour on the list or ring, then return to Now. Check that the time,
   forecast and active marker agree. Open Tonight and This Week, inspect a day,
   then go back. Open Wind, Humidity, Pressure, Sun and Moon from the readings
   or detail navigation. Return to the same place without a stranded overlay.
3. Open Map. Switch Rain, Temperature, Wind and Cloud. Step the time bar, play
   and pause, pan and zoom. Check the selected hour, layer, legend, town labels
   and map agree. Open a storm and its warning when available; scroll to the
   last line, close the warning and return to the map.
4. Open Search. Verify the empty field, location action and a denied-location
   recovery. Enter a name, edit it, clear it and dismiss. Reopen, select a
   result by touch, and check the requested place on Now. Repeat with keyboard
   arrows, Enter and Escape. Never silently substitute a different state.
5. Save a place, open Places, switch to the saved place and reload. Verify the
   saved list persists, does not duplicate an entry and supports removal.
   Open Sources and return. Check browser Back and Forward after navigation.

## Phone search regression

At 393 × 852, test partial place and state names, punctuation, omitted words,
Saint abbreviations, split names and one-edit spellings. Compare the visible
rows to expected place/state pairs, not merely a nonempty list. Keep explicit
negative cases for a misspelling combined with an incomplete state. A new
query must not leave stale, hidden or duplicate results. Check the six-row
limit, usable touch targets, keyboard selection and the loaded destination.

### What counts as a successful selection

- Keyboard: select Nampa in the recorded example. Wait for Now to show Nampa, 83° and Sunny. A changed address or a dismissed list is not enough.
- Touch: select Boise in the same example. Boise has no recorded reading in this fixture. Its own name, the unavailable state and a retry action must replace Nampa's reading. Do not substitute a different city's weather. This does not describe live availability in Boise.
- Keep the full page-error stack when available. The original failure was an undefined place name reaching text measurement. Resolve numeric search results, including index zero, to place records before building display labels.
- When an explicit showcase kind is requested, keep its example city. In particular, the hurricane example is Miami. A place choice without a forced kind must keep the selected identity even when the forecast is missing.

The source regression and the phone check are separate. The original C404 pictures predate the correction; they are not a passing phone run. The revised phone assertions still need an end-to-end run against a corrected visitor build.

## Layout and resilience

Repeat critical paths on desktop, tablet, portrait phone and short landscape.
Include safe-area insets, raised text and reduced motion. Resize both ways
while viewing Now: the forecast must make room before the hour ring draws
around the clock. Check a network failure and recovery, a fresh deep link,
and reload of the same hash route on the actual host. Confirm no film-only
controls, private audio, reference images or QA tools ship in the visitor app.
