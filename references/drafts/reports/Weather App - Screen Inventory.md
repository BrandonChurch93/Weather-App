# Weather App - Screen Inventory

Started: Fri Dec 4 16:21:38 MST 2026 (TZ=America/Boise date)
Finished: Fri Dec  4 16:53:56 MST 2026 (TZ=America/Boise date)
Pictures opened at native-size crops: 40 of 48 in full, 4 more in part, 4 not at all (list just below). All 48 were opened whole at reduced size.

Not done:

- Native-size check not done for 4 pictures: inst3-wind-tab, inst3-pres-tab, inst3-sun-tab, inst3-moon-tab. Their words come from the page each picture was shot from and from the whole picture viewed at reduced size.
- Native-size check done in part for 4 pictures: inst3-wind-phone, inst3-hum-phone, inst3-pres-phone, inst3-moon-phone. Only their three-fact rows were seen at native size; heading, sentence, hour line and picture marks come from the page text and the reduced view.
- Checked in full at native-size crops (40): now3 x3, ahead3 x3, week3 x3, all 12 map pictures, storm x3, warn3 x3, search3 x3, places2 x3, the five desktop reading pictures, inst3-hum-tab, inst3-sun-phone. No misspelling and no number that differs from the page text was found in any of them.
- A machine reading of the pictures (OCR) as a second check was started and dropped; it hung and gave nothing.
- The glass icons were not named one by one at native size (see the last section).

## How to read this file

- Scope: 16 screens, 3 sizes each, 48 pictures in layouts/out/. All 48 were opened whole. Every word and number below was copied from the page each picture was shot from (the .html with the same name beside each .png in layouts/out/) and then checked against the picture.
- MEASURED = I saw it in the picture or in its page or in the source. STATED = a file says so and I did not see it. UNKNOWN = could not settle.
- Everything in the tables is MEASURED unless a cell says otherwise.
- Letter case is written as the picture shows it. Small labels are drawn in capitals (the page holds them as "Wind", the picture shows "WIND").
- " / " inside a cell means a new line on the screen. "not shown" means that size leaves the element out.
- Field names in the "Data behind it" column are my own short names. They are not names from the source. Sample values are fixed in the source (STATED in layouts/src/v3_inst.py: "fixed sample values").
- Destinations come from overnight/sheets_journey.py (STATED). Where that file says nothing, the destination is marked as my inference.
- Picture file names: now3, ahead3, week3, inst3-wind, inst3-hum, inst3-pres, inst3-sun, inst3-moon, map2-(size)-rain, -temp, -wind, -cloud, storm2-desk, storm3-tab, storm2-phone, warn3, search3, places2. Sizes: desk 2816x1584, tab 2388x1668, phone 1179x2556.

## Frame shared by every screen

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Status bar | not shown | not shown | 7:42 / signal, wifi, battery signs | system bar | clock |
| Main row of three | Now, Map, Places (pill, top centre) | Now, Map, Places (pill, top centre) | Now, Map, Places (pill, bottom centre, above the home bar) | control, one is selected | none |
| Search | field at top right with a magnifier: Search a city | same | round magnifier button at top right, no words | control | none |
| Back pill (sub-pages only) | ‹ Now or ‹ Map, top left | same | same | control | none |
| Home bar | not shown | not shown | thin bar at the foot | system | none |

## 1. Now

What it is for: where the app opens; the current weather in one city, the next hours, four readings and the week.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Main row | Now (selected), Map, Places | same | same, at the bottom | control | none |
| Search | Search a city | Search a city | magnifier button | control | none |
| City | Denver, Colorado | Denver, Colorado | Denver | value | place name, state |
| Date line | Thursday, June 18 · 7:42 PM | Thursday, June 18 · 7:42 PM | Thursday, June 18 | value | local date, local time |
| Temperature | 64° | 64° | 64° | value, largest type | temperature now |
| Condition | Light rain | Light rain | Light rain | value | condition now |
| Feels, high, low | Feels like 62° · High 84° · Low 57° | same | same | label and value in one line | feels like, today high, today low |
| Sentence | colour bar, then: Sun breaking through. / Rainbow in the eastern sky. | same | not shown | value, written sentence | special sky note (rainbow) |
| Hours | list at right, with icon and a dotted line: 8 PM (rain icon) 40% 62° / 9 PM (cloud and moon) 61° / 10 PM (moon) 60° / 11 PM (moon) 59° / 12 AM (stars) 59° / 1 AM (stars) 58° | ring of twelve around the cloud: 8 PM 62° 40% / 9 PM 61° / 10 PM 60° / 11 PM 59° / 12 AM 59° / 1 AM 58° / 2 AM 58° / 3 AM 57° / 4 AM 57° / 5 AM 57° / 6 AM 58° / 7 AM 61° | ring of six: 8 PM 62° 40% / 10 PM 60° / 12 AM 59° / 2 AM 58° / 4 AM 57° / 6 AM 58° | values; the whole group is a control | hour, hour icon, hour temperature, chance of rain (only shown at 8 PM, in blue) |
| Now mark | not shown (the dotted line starts above 8 PM) | NOW beside a lit dot on the ring | NOW beside a lit dot on the ring | label | none |
| Wind | icon, WIND / W 9 mph / Gusts 17 | WIND / W 9 mph | WIND   W 9 mph | label, value, control | wind direction, wind speed, gust |
| Humidity | icon, HUMIDITY / 71 % / Dew point 54° | HUMIDITY / 71 % | HUMIDITY   71 % | label, value, control | humidity, dew point |
| Pressure | icon, PRESSURE / 29.92 in / Steady | PRESSURE / 29.92 in | PRESSURE   29.92 in | label, value, control | pressure, pressure trend |
| Sunset | icon, SUNSET / 8:30 PM / In 48 min | SUNSET / 8:30 PM | SUNSET   8:30 PM | label, value, control | sunset time, time until sunset |
| Week | TODAY 84° 57° / FRI 86° 58° / SAT 88° 60° / SUN 91° 62° / MON 85° 59° / TUE 74° 54° / WED 79° 55° | same | same (high over low) | values; the whole group is a control | day name, day high, day low; day icon is in the picture |

Picture: a glass rain cloud raining into a dusk sea with a rainbow. Seven small glass weather signs stand on round glass plates along the foot, one per day (rain, sun, sun and cloud, sun, thunderstorm, rain, sun and cloud). On iPad and iPhone the cloud sits inside a glass hour ring carrying small moons, stars and suns for the hours.

Controls: Now is selected. The hours open Tonight (STATED: "Tap the hours"). The week opens This week (STATED: "Tap the week"). Wind, Humidity, Pressure and Sunset each open their own page (STATED: "Tap the wind reading", "Tap the humidity reading", "Tap the pressure reading", "Tap the sunset reading"). Map opens Map, rain (STATED: "Tap Map"). Places opens Places (STATED: "Tap Places"). The search field opens Search (STATED: "Tap the search field and type"). On iPhone the magnifier button stands for the field (my inference). There is no Moon reading on Now; Moon is reached only from the bottom row of a reading page (STATED: "Tap Moon in the bottom row").

Size differences: the four readings sit two by two on desktop (with glass icons) and on iPad (top right, no icons), and in a column of four rows right of 64° on iPhone. Desktop has a list of six hours and a third line under each reading; iPad has a ring of twelve hours and no third lines; iPhone has a ring of six hours (every second hour), no third lines, no sentence, no state and no time in the heading.

## 2. Tonight

What it is for: the next hours in Denver as one line, from now to late morning.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Back pill | ‹ Now | ‹ Now | ‹ Now | control | none |
| Main row | Now (selected), Map, Places | same | same, at the bottom | control | none |
| Search | Search a city | Search a city | magnifier button | control | none |
| Title | Tonight | Tonight | Tonight | fixed heading | none (the word may change by time of day, UNKNOWN) |
| Place | Denver, Colorado | Denver, Colorado | Denver, Colorado | value | place name, state |
| Sentence | Rain ends by 10 PM. Clear overnight. / A sunny morning. | same | same | value, written sentence | forecast summary for the hours |
| Hour points | NOW 64° / 9 PM 61° / 11 PM 59° / 1 AM 58° / 3 AM 57° / 5 AM 57° / 7 AM 61° / 9 AM 68° / 11 AM 74° | same nine | NOW 64° / 12 AM 59° / 3 AM 57° / 6 AM 58° / 9 AM 68° | values (hour label in capitals, temperature under it) | hour, hour temperature; hour icon is in the picture |

Picture: a glass tube runs across the sea like a temperature line, low in the night and rising to the right. Small glass signs ride on it (rain cloud, cloud with moon, moon, stars, then suns). A sunrise glow stands at the right end.

Controls: back pill returns to Now (my inference from the word on it). Main row and search as on Now. Nothing else is drawn as tappable. No chance of rain is shown on this page.

Size differences: desktop and iPad show nine points two hours apart; iPhone shows five points three hours apart.

## 3. This week

What it is for: seven days in Denver, with highs, lows and chance of rain.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Back pill | ‹ Now | ‹ Now | ‹ Now | control | none |
| Main row | Now (selected), Map, Places | same | same, at the bottom | control | none |
| Search | Search a city | Search a city | magnifier button | control | none |
| Title | This week | This week | This week | fixed heading | none |
| Place | Denver, Colorado | Denver, Colorado | Denver, Colorado | value | place name, state |
| Sentence | Warmest on Sunday. / Thunderstorms Monday afternoon. | same | same | value, written sentence | week summary |
| Day 1 | TODAY / 84° 57° / 40% | same | same | values | day name, high, low, chance of rain |
| Day 2 | FRI / 86° 58° | same | same | values | same, no chance shown |
| Day 3 | SAT / 88° 60° | same | same | values | same, no chance shown |
| Day 4 | SUN / 91° 62° | same | same | values | same, no chance shown |
| Day 5 | MON / 85° 59° / 60% | same | same | values | day name, high, low, chance of rain |
| Day 6 | TUE / 74° 54° / 40% | same | same | values | day name, high, low, chance of rain |
| Day 7 | WED / 79° 55° | same | same | values | same, no chance shown |

Picture: seven glass columns stand in the sea, one per day, taller for a warmer high. A glass weather sign floats above each (rain, sun, sun and cloud, sun, thunderstorm, rain, sun and cloud).

Controls: back pill returns to Now (my inference). Main row and search as on Now. The days are not drawn as tappable (UNKNOWN whether a day opens anything).

Size differences: same words and numbers on all three; only the spacing changes. The high is bold white, the low grey under it, the chance of rain light blue under that (MEASURED at native size).

## 4. Wind

What it is for: the wind reading in full, with gusts, direction, a named strength and the next hours.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Back pill | ‹ Now | ‹ Now | ‹ Now | control | none |
| Main row | Now (selected), Map, Places | same | same, at the bottom | control | none |
| Search | Search a city | Search a city | magnifier button | control | none |
| Label | wind icon, WIND | same | same | label | none |
| Reading | 9 mph | 9 mph | 9 mph | value, largest type | wind speed |
| Line | From the west | From the west | From the west | value in words | wind direction |
| Sentence | Easing to 4 mph overnight. | same | same | value, written sentence | wind outlook |
| Fact 1 | GUSTS / 17 mph | same | same | label, value | gust |
| Fact 2 | DIRECTION / W 270° | same | same | label, value | wind direction letter, degrees |
| Fact 3 | SCALE / Gentle breeze | same | same | label, value | wind strength name |
| Hour line, values | 9, 8, 7, 6, 5, 5, 4, 4 (first one lit) | same | same | values on a small chart | hour wind speed |
| Hour line, labels | 8 PM, 9 PM, 10 PM, 11 PM, 12 AM, 1 AM, 2 AM, 3 AM (first one lit) | same | 8 PM, 10 PM, 12 AM, 2 AM (first one lit) | labels | hour |
| Marks on the picture | N, E, S, W around the ring (W lit) | same | same | labels; the lit one is the wind's side | wind direction |
| Bottom row | Wind (selected), Humidity, Pressure, Sun, Moon | same | same | control | none |

Picture: a glass compass ring over the sea with glass wind swirls inside and an arrow pointing east (the wind comes from the west).

Controls: bottom row switches between the five reading pages (STATED: "The row at the bottom switches between the five."); Wind is selected. Back pill returns to Now (my inference). Main row and search as on Now.

Size differences: iPhone names every second hour only; all eight values stay.

## 5. Humidity

What it is for: the humidity reading in full, with dew point, comfort, visibility and the next hours.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Back pill, main row, search | ‹ Now; Now (selected), Map, Places; Search a city | same | ‹ Now; row at the bottom; magnifier button | controls | none |
| Label | drop icon, HUMIDITY | same | same | label | none |
| Reading | 71 % | 71 % | 71 % | value, largest type | humidity |
| Line | Dew point 54° | Dew point 54° | Dew point 54° | label and value | dew point |
| Sentence | A little drier once the rain ends. | same | same | value, written sentence | humidity outlook |
| Fact 1 | COMFORT / Comfortable | same | same | label, value | comfort word |
| Fact 2 | VISIBILITY / 9 mi | same | same | label, value | visibility |
| Fact 3 | LOWEST TONIGHT / 64 % | same | same | label, value | lowest humidity tonight |
| Hour line, values | 71, 70, 66, 64, 65, 67, 69, 71 (first one lit) | same | same | values on a small chart | hour humidity |
| Hour line, labels | 8 PM, 9 PM, 10 PM, 11 PM, 12 AM, 1 AM, 2 AM, 3 AM | same | 8 PM, 10 PM, 12 AM, 2 AM | labels | hour |
| Bottom row | Wind, Humidity (selected), Pressure, Sun, Moon | same | same | control | none |

Picture: a glass water drop with gauge marks on its side, filled to roughly seven tenths.

Controls: bottom row, Humidity selected. Back pill returns to Now (my inference).

Size differences: iPhone names every second hour only.

## 6. Pressure

What it is for: the pressure reading in full, with its trend and the next hours.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Back pill, main row, search | ‹ Now; Now (selected), Map, Places; Search a city | same | ‹ Now; row at the bottom; magnifier button | controls | none |
| Label | gauge icon, PRESSURE | same | same | label | none |
| Reading | 29.92 in | 29.92 in | 29.92 in | value, largest type | pressure |
| Line | Steady | Steady | Steady | value in words | pressure trend |
| Sentence | Rising slowly overnight. | same | same | value, written sentence | pressure outlook |
| Fact 1 | NEXT 6 HOURS / +0.05 in | same | same | label, value | pressure change, next 6 hours |
| Fact 2 | PAST 3 HOURS / +0.01 in | same | same | label, value | pressure change, past 3 hours |
| Fact 3 | SEA LEVEL / 1013 hPa | same | same | label, value | sea level pressure |
| Hour line, values | 29.92, 29.92, 29.93, 29.94, 29.95, 29.96, 29.97, 29.98 (first one lit) | same | same | values on a small chart | hour pressure |
| Hour line, labels | 8 PM, 9 PM, 10 PM, 11 PM, 12 AM, 1 AM, 2 AM, 3 AM | same | 8 PM, 10 PM, 12 AM, 2 AM | labels | hour |
| Marks on the picture | LOW at the left of the dial, HIGH at the right | same | same | fixed labels | none |
| Bottom row | Wind, Humidity, Pressure (selected), Sun, Moon | same | same | control | none |

Picture: a glass barometer ring with tick marks; its needle points straight up, between LOW and HIGH.

Controls: bottom row, Pressure selected. Back pill returns to Now (my inference).

Size differences: iPhone names every second hour only.

## 7. Sun

What it is for: sunset and sunrise times, length of day and last light.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Back pill, main row, search | ‹ Now; Now (selected), Map, Places; Search a city | same | ‹ Now; row at the bottom; magnifier button | controls | none |
| Label | sunset icon, SUNSET | same | same | label | none (may read SUNRISE at other hours, UNKNOWN) |
| Reading | 8:30 PM | 8:30 PM | 8:30 PM | value, largest type | sunset time |
| Line | In 48 minutes | In 48 minutes | In 48 minutes | value in words | time until sunset |
| Sentence | Golden light until the sun goes down. | same | same | value, written sentence | light outlook |
| Fact 1 | SUNRISE / 5:32 AM | same | same | label, value | sunrise time |
| Fact 2 | DAYLIGHT / 14 h 58 min | same | same | label, value | length of day |
| Fact 3 | LAST LIGHT / 9:02 PM | same | same | label, value | end of dusk |
| Marks on the picture | 5:32 AM at the left foot of the arch, 8:30 PM at the right foot | same | same | values | sunrise time, sunset time |
| Bottom row | Wind, Humidity, Pressure, Sun (selected), Moon | same | same | control | none |

Picture: a glass arch with tick marks spans the sea from sunrise to sunset; an amber glass sun sits low on the right side, close to setting.

Controls: bottom row, Sun selected. Back pill returns to Now (my inference). There is no hour line on this page.

Size differences: none in the words.

## 8. Moon

What it is for: how much of the moon is lit, its phase, and when it sets, rises and is next full.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Back pill, main row, search | ‹ Now; Now (selected), Map, Places; Search a city | same | ‹ Now; row at the bottom; magnifier button | controls | none |
| Label | moon icon, MOON | same | same | label | none |
| Reading | 16 % | 16 % | 16 % | value, largest type | lit share of the moon |
| Line | Waxing crescent | Waxing crescent | Waxing crescent | value in words | moon phase name |
| Sentence | Sets before midnight. Stars after. | same | same | value, written sentence | night sky outlook |
| Fact 1 | MOONSET / 11:46 PM | same | same | label, value | moonset time |
| Fact 2 | MOONRISE / 8:54 AM | same | same | label, value | moonrise time |
| Fact 3 | FULL MOON / June 29 | same | same | label, value | next full moon date |
| Bottom row | Wind, Humidity, Pressure, Sun, Moon (selected) | same | same | control | none |

Picture: a glass ball with a thin lit crescent on one side, glass stars beside it (three on desktop and iPad, four on iPhone).

Controls: bottom row, Moon selected. This page is reached only from the bottom row (STATED: "Tap Moon in the bottom row"). Back pill returns to Now (my inference). There is no hour line on this page.

Size differences: none in the words.

## 9. Map, rain

What it is for: where it rains now and over the next 24 hours.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Main row | Now, Map (selected), Places | same | same, at the bottom | control | none |
| Search | Search a city | Search a city | magnifier button | control | none |
| Title | United States | United States | Mountain West | value | name of the map area |
| Date | Thursday, June 18 | Thursday, June 18 | Thursday, June 18 | value | local date |
| Layer row | Rain (selected), Temperature, Wind, Cloud; under the title | same | same; near the foot, above the time bar | control | none |
| Legend | colour bar, LIGHT at one end, HEAVY at the other | same | same | fixed labels | none |
| Time stamp | NOW · 7:42 PM | NOW · 7:42 PM | NOW · 7:42 PM | label and value | time shown on the map |
| Headline | Storms over Atlanta. | Storms over Atlanta. | Rain over the / Front Range. | value, written sentence | map summary |
| Line under it | Thunderstorms until 11 PM EDT. | Thunderstorms until 11 PM EDT. | Moving east at 18 mph. Rain ends in Denver by 10 PM. | value, written sentence | map summary detail |
| City, selected | Denver 64° Light rain (one chip, one line; large lit dot) | same | same | value, control | place name, temperature, condition |
| City with storm | Atlanta 79° Thunderstorms until 11 PM EDT (one line) | Atlanta 79° Thunderstorms (one line) | not shown | value, control | place name, temperature, warning text |
| Other cities | Phoenix 103°, Chicago 77°, New York 75°, Seattle 63°, Miami 83°, Dallas 93°, Los Angeles 70°, San Francisco 59°, Minneapolis 74° | same but Los Angeles is not shown | Albuquerque 85°, El Paso 96° | values, controls | place name, temperature |
| Time bar | play button; knob at NOW; NOW, 11 PM, 2 AM, 5 AM, 8 AM, 11 AM, 2 PM, 5 PM, 8 PM | same | play button; knob at NOW; NOW, 2 AM, 8 AM, 2 PM, 8 PM | control | hours of the forecast, 24 hours |

Picture: a glass slab cut in the shape of the land lies in a dark sea. A glass cloud with blue rain light stands over Colorado. On desktop and iPad a dark storm cloud with lightning and a violet glow stands over Georgia; the iPhone picture is cut to the mountain states and does not reach it.

Controls: layer row, Rain selected; Temperature, Wind, Cloud open the other three map screens (STATED: "Tap Temperature", "Tap Wind", "Tap Cloud"). A storm on the map opens Storm (STATED: "Tap a storm on the map"). The time bar plays the next 24 hours (STATED: "The bar at the bottom plays the next 24 hours."). A city opens its Now (my inference from "Places or Search › a city › its Now"; the journey does not say it for map cities).

Size differences: iPad drops Los Angeles and shortens the Atlanta note. iPhone is a different view: another area name, another headline, three cities, no Atlanta, half the time labels, headline at the top and layer row at the foot.

## 10. Map, temperature

What it is for: how warm it is across the map.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Main row, search | Now, Map (selected), Places; Search a city | same | row at the bottom; magnifier button | controls | none |
| Title, date | United States / Thursday, June 18 | same | Mountain West / Thursday, June 18 | values | map area name, local date |
| Layer row | Rain, Temperature (selected), Wind, Cloud | same | same, near the foot | control | none |
| Legend | colour bar, COOLER and WARMER | same | same | fixed labels | none |
| Time stamp | NOW · 7:42 PM | same | same | label and value | time shown on the map |
| Headline | Heat in the Southwest. | Heat in the Southwest. | Heat in the / Southwest. | value, written sentence | map summary |
| Line under it | 103° in Phoenix. Cooler behind the rain in Denver. | same | 96° in El Paso. Cooler behind the rain in Denver. | value, written sentence | map summary detail |
| City, selected | Denver 64° Feels like 62° (one line) | same | Denver 64° (no second line) | value, control | place name, temperature, feels like |
| Other cities | Atlanta 79°, Phoenix 103°, Chicago 77°, New York 75°, Seattle 63°, Miami 83°, Dallas 93°, Los Angeles 70°, San Francisco 59°, Minneapolis 74° | same but Los Angeles is not shown | Albuquerque 85°, Boise 82°, El Paso 96° | values, controls | place name, temperature |
| Time bar | play button; NOW, 11 PM, 2 AM, 5 AM, 8 AM, 11 AM, 2 PM, 5 PM, 8 PM | same | play button; NOW, 2 AM, 8 AM, 2 PM, 8 PM | control | hours of the forecast |

Picture: the same glass land slab, lit from inside in colours from cool blue to warm amber and red; warmest in the Southwest.

Controls: as Map, rain; Temperature selected.

Size differences: iPad drops Los Angeles. iPhone has its own area, its own second line and four cities.

## 11. Map, wind

What it is for: how strong the wind is across the map.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Main row, search | Now, Map (selected), Places; Search a city | same | row at the bottom; magnifier button | controls | none |
| Title, date | United States / Thursday, June 18 | same | Mountain West / Thursday, June 18 | values | map area name, local date |
| Layer row | Rain, Temperature, Wind (selected), Cloud | same | same, near the foot | control | none |
| Legend | colour bar with 0, 15, 30 and mph | same | same | fixed scale | none |
| Time stamp | NOW · 7:42 PM | same | same | label and value | time shown on the map |
| Headline | Wind across the Plains. | Wind across the Plains. | Wind across / the Plains. | value, written sentence | map summary |
| Line under it | South at 21 mph in Omaha. Gusts to 70 mph near Atlanta. | same | Strongest east of Denver. 12 mph in Albuquerque. | value, written sentence | map summary detail |
| City, selected | Denver 9 mph | Denver 9 mph | Denver 9 mph Gusts 17 (one line) | value, control | place name, wind speed, gust |
| City with storm | Atlanta 18 mph Gusts 70 (one line) | same | not shown | value, control | place name, wind speed, gust |
| Other cities | Omaha 21 mph, Phoenix 7 mph, Chicago 15 mph, New York 9 mph, Seattle 6 mph, Miami 10 mph, Dallas 16 mph, Los Angeles 8 mph, San Francisco 14 mph, Minneapolis 12 mph | same but Chicago and Los Angeles are not shown | Albuquerque 12 mph, Boise 8 mph, El Paso 11 mph | values, controls | place name, wind speed |
| Time bar | play button; NOW, 11 PM, 2 AM, 5 AM, 8 AM, 11 AM, 2 PM, 5 PM, 8 PM | same | play button; NOW, 2 AM, 8 AM, 2 PM, 8 PM | control | hours of the forecast |

Picture: the glass land slab with glass wind streaks flowing over it, thickest over the Plains.

Controls: as Map, rain; Wind selected.

Size differences: iPad drops Chicago and Los Angeles. iPhone has its own second line and four cities, and is the only size that shows Denver's gusts on the map.

## 12. Map, cloud

What it is for: how much of the sky is covered across the map.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Main row, search | Now, Map (selected), Places; Search a city | same | row at the bottom; magnifier button | controls | none |
| Title, date | United States / Thursday, June 18 | same | Mountain West / Thursday, June 18 | values | map area name, local date |
| Layer row | Rain, Temperature, Wind, Cloud (selected) | same | same, near the foot | control | none |
| Legend | bar with 0%, 50%, 100% | same | same | fixed scale | none |
| Time stamp | NOW · 7:42 PM | same | same | label and value | time shown on the map |
| Headline | Cloud over the Great Lakes. | Cloud over the Great Lakes. | Cloud over the / Northwest. | value, written sentence | map summary |
| Line under it | Overcast in Chicago and Seattle. Storm cloud over Atlanta. | same | Overcast north of Boise. Clear south of Albuquerque. | value, written sentence | map summary detail |
| City, selected | Denver 70% Mostly cloudy (one line) | same | Denver 70% (no second line) | value, control | place name, cloud cover, sky word |
| Other cities | Atlanta 96%, Phoenix 0%, Chicago 100%, New York 30%, Seattle 100%, Miami 10%, Dallas 10%, Los Angeles 5%, San Francisco 35%, Minneapolis 40% | same but Los Angeles is not shown | Albuquerque 10%, Boise 30%, El Paso 0% | values, controls | place name, cloud cover |
| Time bar | play button; NOW, 11 PM, 2 AM, 5 AM, 8 AM, 11 AM, 2 PM, 5 PM, 8 PM | same | play button; NOW, 2 AM, 8 AM, 2 PM, 8 PM | control | hours of the forecast |

Picture: the glass land slab with glass cloud banks lying over it, thick over the Great Lakes and the Northwest, clear over the Southwest.

Controls: as Map, rain; Cloud selected.

Size differences: iPad drops Los Angeles. iPhone has its own headline, its own second line and four cities.

## 13. Storm

What it is for: one storm's own page: where it is, how long the warning lasts, how it moves and how strong it is.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Back pill | ‹ Map | ‹ Map | ‹ Map | control | none |
| Main row | Now, Map (selected), Places | same | same, at the bottom | control | none |
| Search | Search a city | Search a city | magnifier button | control | none |
| Warning line | violet dot, SEVERE THUNDERSTORM WARNING | same | same | value, control | warning type |
| Place | Atlanta, Georgia | Atlanta, Georgia | Atlanta, Georgia | value | place name, state |
| End time | Until 11:00 PM EDT | Until 11:00 PM EDT | Until 11:00 PM EDT | label and value | warning end time, time zone |
| Fact 1 | MOVING / NE 25 mph / Toward Athens | same | same | label, value, note | storm direction, storm speed, next town |
| Fact 2 | TOP GUST / 70 mph | TOP GUST / 70 mph | GUST / 70 mph | label, value | highest gust |
| Fact 3 | LARGEST HAIL / 1.00 in / Quarter size | LARGEST HAIL / 1.00 in / Quarter size | HAIL / 1.00 in / Quarter size | label, value, note | hail size, hail size name |
| Fact 4 | CLOUD TOP / 50,000 ft | same | same | label, value | height of the cloud top |
| Height marks | beside the glass rod: 50,000 ft / 40,000 / 30,000 / 20,000 / 10,000 | same | same | scale | fixed steps; the top one is the cloud top |

Picture: a tall glass thundercloud with a flat top and lightning inside stands on a glass map slab at dusk. A glass measuring rod beside it gives its height.

Controls: the warning line opens Warning (STATED: "Tap the warning line. Sample text."). Which words count as "the warning line" is my inference (the line with the violet dot). Back pill returns to Map (my inference).

Size differences: desktop sets the four facts in one row; iPad sets them two by two under the heading; iPhone puts the heading at the top and the four facts in one row at the foot, and shortens two labels to GUST and HAIL.

## 14. Warning

What it is for: the full text of the warning, on a dark glass sheet over the Storm page.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Back pill | ‹ Map | ‹ Map | ‹ Map | control | none |
| Main row | Now, Map (selected), Places | same | not shown (the sheet covers the foot) | control | none |
| Search | Search a city | Search a city | magnifier button | control | none |
| Sheet | panel on the left | panel on the left | sheet rising from the foot, with a short grab bar | container | none |
| Close | round X button, top right of the panel | same | same | control | none |
| Warning line | violet dot, SEVERE THUNDERSTORM WARNING | same | same | value | warning type |
| Place | Atlanta, Georgia | same | same | value | place name, state |
| End time | Until 11:00 PM EDT | same | same | label and value | warning end time, time zone |
| Fact 1 | MOVING / NE 25 mph / Toward Athens | same | same | label, value, note | storm direction, storm speed, next town |
| Fact 2 | TOP GUST / 70 mph | same | same | label, value | highest gust |
| Fact 3 | LARGEST HAIL / 1.00 in / Quarter size | same | same | label, value, note | hail size, hail size name |
| Fact 4 | CLOUD TOP / 50,000 ft | same | same | label, value | height of the cloud top |
| Text | At 9:38 PM EDT, a severe thunderstorm was located over Decatur, moving northeast at 25 mph. | same | same | value, the service's own words | warning text: time, place, movement |
| Hazard | HAZARD / 70 mph wind gusts and quarter size hail. (brighter than the rest) | same | same | label, value | warning text: hazard |
| Source | SOURCE / Radar indicated. | same | same | label, value | warning text: source |
| Impact | IMPACT / Hail damage to vehicles is expected. Expect considerable tree damage. Wind damage is also likely to mobile homes, roofs and outbuildings. | same | not shown | label, value | warning text: impact |
| What to do | WHAT TO DO / For your protection move to an interior room on the lowest floor of a building. | same | not shown | label, value | warning text: advice |
| Height marks behind | not shown (the panel does not reach the rod; rod marks as on Storm at the right) | as desktop | 50,000 ft / 40,000 / 30,000 visible above the sheet | scale | fixed steps |

Picture: the Storm page's glass thundercloud stays in view beside the panel (desktop, iPad) or above the sheet (iPhone).

Controls: X closes the sheet and returns to Storm (my inference; the journey does not name it). The sheet scrolls for the rest of the text (my inference: the source holds two more parts that no size shows, STATED in layouts/src/v3_warn.py: "In the path" / "Decatur, Tucker, Stone Mountain, Lilburn, Snellville and Lawrenceville. DeKalb, Gwinnett and northeastern Fulton counties." and a foot line "National Weather Service Peachtree City GA · Issued 9:38 PM EDT"). The journey marks this text as sample text.

Size differences: the four facts sit two by two on all three sizes. Desktop and iPad show the text down to WHAT TO DO; iPhone stops after SOURCE and has no main row.

## 15. Search

What it is for: type a city name and pick from matching places, each with its weather now.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Status bar | not shown | not shown | 7:42 | system | clock |
| Main row | Now (selected), Map, Places; dimmed behind | same | not shown | control | none |
| Field | magnifier, Sea, text cursor, round x button; top right | same | same; across the top | control, in use | typed text |
| Cancel | not shown | not shown | Cancel | control | none |
| Result 1 | Seattle / Washington, fog icon, 63° (row lit) | same | same (row not lit) | value, control | place name, state, condition icon, temperature |
| Result 2 | SeaTac / Washington, fog icon, 62° | same | same | value, control | same |
| Result 3 | Seaside / Oregon, cloud icon, 57° | same | same | value, control | same |
| Result 4 | Seaside / California, fog icon, 59° | same | same | value, control | same |
| Result 5 | Seal Beach / California, sun icon, 70° | same | same | value, control | same |
| Result 6 | Searcy / Arkansas, moon icon, 79° | same | same | value, control | same |
| Typed letters | the letters Sea are bold white in each name, the rest is greyer | same | same | state | typed text |
| Keyboard | not shown | not shown | q w e r t y u i o p / a s d f g h j k l / shift, z x c v b n m, delete / 123, space, search | system control | none |
| Behind | the Now screen for Denver, dimmed | same | not shown; plain dark screen | background | none |

Picture: desktop and iPad keep the Now picture, dimmed, under a drop list. iPhone has no picture; the small glass weather signs in the rows are the only glass.

Controls: a result opens that city's Now (STATED: "Places or Search › a city › its Now"). The round x empties the field (my inference). Cancel leaves search (my inference). The keyboard's search key (my inference: picks the first result or closes the keyboard, UNKNOWN which).

Size differences: desktop and iPad show a drop list under the field with the first row lit; iPhone takes the whole screen, adds Cancel and the keyboard, and lights no row.

## 16. Places

What it is for: the saved cities side by side, each with its local time and weather now.

| Element | Desktop | iPad | iPhone | What it is | Data behind it |
|---|---|---|---|---|---|
| Main row | Now, Map, Places (selected) | same | same, at the bottom | control | none |
| Search | Search a city | Search a city | magnifier button | control | none |
| Headline | Storms over Atlanta. | Storms over Atlanta. | Storms over Atlanta. | value, written sentence | summary across saved places |
| Line under it | Rain ends in Denver by 10 PM. Quiet elsewhere. | same | Rain ends in Denver by 10 PM. / Quiet elsewhere. | value, written sentence | summary detail |
| Place 1 | 7:42 PM and a small arrow / Denver 64° / Light rain  H 84° L 57° | same | same | value, control; the arrow marks where you are | local time, place name, temperature, condition, high, low, current-location flag |
| Place 2 | 7:42 PM / Nampa 83° / Sunny  H 91° L 60° | same | same | value, control | same |
| Place 3 | 6:42 PM / Seattle 63° / Fog  H 68° L 54° | same | not shown | value, control | same |
| Place 4 | 9:42 PM / Atlanta 79° / Storms  H 88° L 71° | same | same | value, control | same |
| Place 5 | 9:42 PM / New York 75° / Clear  H 82° L 67° | same | same | value, control | same |
| Page dots | not shown | not shown | two dots, the first lit | control, state | number of pages, current page |

Picture: glass bell jars on glass plates stand in a row in the sea, one per place, each holding its weather (rain cloud, sun, fog cloud, cloud with violet lightning, moon with stars). iPhone shows four jars, two by two.

Controls: a place opens that city's Now (STATED: "Places or Search › a city › its Now"). On iPhone the dots lead to a second page with the fifth place (STATED in layouts/src/v3_places.py: "a fifth place (Seattle) is on the next page: the page dots say so"; the second page is not drawn). No control for adding, removing or reordering a place is drawn (UNKNOWN how a place is saved).

Size differences: desktop and iPad show five places in one row; iPhone shows four in two rows, leaves Seattle to a second page, and breaks the second line in two. On all sizes the H value is bold white and the L value grey.

## Numbers that must agree

All MEASURED on the pictures named.

| Value | Screens | Agree |
|---|---|---|
| Denver temperature now 64° | Now; Tonight (NOW 64°); Map rain and temperature (all sizes); Places | yes |
| Denver condition Light rain | Now; Map rain; Places | yes |
| Feels like 62° | Now; Map temperature (desktop, iPad) | yes |
| High 84°, Low 57° | Now line; Now week (TODAY); This week (TODAY); Places (H 84° L 57°) | yes |
| Week highs and lows, Fri to Wed | Now week; This week | yes, all six days |
| Hour temperatures | Now desktop list, iPad ring, iPhone ring; Tonight desktop, iPad, iPhone | yes for every hour shown on more than one (9 PM 61°, 11 PM 59°, 12 AM 59°, 1 AM 58°, 3 AM 57°, 5 AM 57°, 6 AM 58°, 7 AM 61°) |
| Chance of rain 40% | Now (at 8 PM); This week (TODAY) | yes, but Now's week row shows no chance at all and Tonight shows none |
| Rain ends by 10 PM | Tonight sentence; Map rain iPhone; Places line | yes in words. The Now hour icons show rain at 8 PM, cloud with moon at 9 PM, clear moon at 10 PM, which fits |
| Wind 9 mph from the west | Now (W 9 mph); Wind (9 mph, From the west, W 270°); Map wind (Denver 9 mph) | yes |
| Gusts 17 | Now desktop (Gusts 17); Wind (GUSTS 17 mph); Map wind iPhone (Gusts 17) | yes; unit written only on Wind |
| Humidity 71 % | Now; Humidity; Humidity hour line (71 at 8 PM) | yes |
| Dew point 54° | Now desktop; Humidity | yes |
| Pressure 29.92 in | Now; Pressure; Pressure hour line | yes |
| Pressure trend | Now desktop (Steady); Pressure (Steady, Rising slowly overnight., +0.05 in next 6 hours; hour line rises 0.06 in over seven hours) | yes, though Steady and Rising slowly stand side by side |
| Sunset 8:30 PM | Now; Sun reading; Sun arch mark | yes on the pictures. One source table (layouts/src/v2_pages.py, SUN, used only to check sun or moon signs) holds 8:31 PM for Denver: STATED, not shown anywhere |
| Time to sunset | Now desktop: In 48 min; Sun: In 48 minutes | same number, different wording |
| Sunrise 5:32 AM, daylight 14 h 58 min | Sun facts; Sun arch mark | yes; 5:32 AM to 8:30 PM is 14 h 58 min |
| Time now 7:42 PM | iPhone status bar (7:42); Now date line; Map time stamp; Places (Denver, Nampa 7:42 PM; Seattle 6:42 PM; Atlanta, New York 9:42 PM) | yes, time zones are right |
| Date Thursday, June 18 | Now; Map (all four) | yes |
| First hour of every hour line | Now and the three reading pages start at 8 PM; Tonight starts at NOW | DISAGREE in kind. The reading pages put the current value (9, 71, 29.92) under 8 PM and light it; Now puts 62° under 8 PM while the current temperature is 64°; Tonight calls its first point NOW 64° |
| Wind easing to 4 mph | Wind sentence; Wind hour line ends 4, 4 | yes |
| Lowest humidity tonight 64 % | Humidity fact; hour line lowest 64 at 11 PM | yes |
| Seattle 63° | Map rain, Map temperature; Search; Places | yes |
| Seattle condition | Search (fog icon); Places (Fog); Map cloud (100%) | yes |
| Atlanta 79° | Map rain, Map temperature; Places | yes |
| Atlanta storm words | Map rain: Thunderstorms until 11 PM EDT; iPad chip: Thunderstorms; Places: Storms; Storm and Warning: SEVERE THUNDERSTORM WARNING, Until 11:00 PM EDT | DISAGREE in form: 11 PM EDT against 11:00 PM EDT; Thunderstorms against Storms |
| Atlanta top gust 70 mph | Map wind (Gusts 70; Gusts to 70 mph near Atlanta.); Storm; Warning (fact and HAZARD) | yes |
| Storm speed 25 mph, NE | Storm (NE 25 mph); Warning fact; Warning text (moving northeast at 25 mph) | yes |
| Hail 1.00 in, Quarter size | Storm; Warning fact; Warning HAZARD (quarter size hail) | yes |
| Cloud top 50,000 ft | Storm fact; rod top mark; Warning fact | yes |
| Storm fact labels | Storm desktop, iPad, Warning all sizes: TOP GUST, LARGEST HAIL; Storm iPhone: GUST, HAIL | DISAGREE: two labels for each value |
| Warning time 9:38 PM EDT | Warning text | fits 7:42 PM in Denver (9:42 PM EDT) |
| New York 75° | Map rain, Map temperature; Places | yes |
| Phoenix 103° | Map chip; Map temperature line (103° in Phoenix.) | yes |
| El Paso 96° | Map iPhone chip; Map temperature iPhone line | yes |
| Omaha 21 mph | Map wind chip; Map wind line | yes |
| Albuquerque 12 mph | Map wind iPhone chip; line | yes |
| Denver cloud 70% | Map cloud all sizes | one value only. One source table (layouts/src/night.py, MAP_CLOUD) holds 40 for Denver: STATED, the pictures show 70% |
| Map area and headline | desktop, iPad: United States, Storms over Atlanta. and so on; iPhone: Mountain West with its own headline and second line on all four layers | DISAGREE between sizes: different area, different words, different cities; no Atlanta and no storm on the iPhone map |
| Map cities per size | desktop 11 (12 on wind, with Omaha); iPad drops Los Angeles on all four and Chicago on wind; iPhone 3 on rain, 4 on the others | DISAGREE between sizes (STATED reason in source: "Los Angeles has no room at this place of the map") |
| Name of the sun reading | Now: SUNSET; Sun page label: SUNSET; bottom row: Sun | two names for one page |
| Moon | Moon page only | no moon value on Now, so nothing to compare; the page is reachable only through the bottom row |

## Units and formats

- Temperature: whole degrees with a degree sign and no letter: 64°. No F or C anywhere. Fahrenheit by the values (my inference).
- Wind and storm speed: mph. Small grey unit after the number: 9 mph. On Now the direction letter comes first: W 9 mph. Gust on Now and on the iPhone map has no unit: Gusts 17, Gusts 70.
- Direction: one or two letters (W, NE), in words (From the west, moving northeast), and degrees (W 270°).
- Humidity, moon, cloud, chance of rain: percent. On Now and the reading pages the sign is a smaller grey unit set a hair's width after the number (the page text holds it as "71 %", "64 %", "16 %"; in the picture the gap is far narrower than the gap before mph). On the hour list, week and map the sign is full size and touches the number (40%, 60%, 70%, 100%). Written "71 %" in this file to mark the first kind. MEASURED at native size.
- Pressure: inches with two decimals: 29.92 in. Change with a sign: +0.05 in. Sea level in whole hPa: 1013 hPa.
- Distance: 9 mi.
- Hail: inches with two decimals plus a size name: 1.00 in / Quarter size.
- Height: feet with a comma: 50,000 ft. Lower rod marks carry no unit: 40,000.
- Clock time: 12-hour with AM or PM and a space: 7:42 PM, 5:32 AM. The iPhone status bar has no AM or PM: 7:42.
- Hours: no minutes: 8 PM, 12 AM. On the map line: 11 PM EDT. On Storm and Warning: 11:00 PM EDT.
- Time zone letters appear only for the storm: EDT. Denver times carry none.
- Lengths of time: In 48 min (Now), In 48 minutes (Sun), 14 h 58 min.
- Dates: Thursday, June 18 (weekday, month, day; no year). June 29 (month and day only).
- Day names: TODAY, FRI, SAT, SUN, MON, TUE, WED in capitals in the week; Sunday and Monday spelled out in sentences.
- High and low: bright high then grey low (84° 57°); on Places with letters: H 84° L 57°; on Now's line with words: High 84° · Low 57°.
- Separator: a raised dot with spaces: Thursday, June 18 · 7:42 PM; NOW · 7:42 PM.
- Places: city and state with a comma (Denver, Colorado; Atlanta, Georgia); city alone on the iPhone Now, on map chips and on Places; city over state in Search.
- Sentences end with a full stop. Chip notes and facts do not (Thunderstorms until 11 PM EDT on the chip; the same words with a full stop in the headline block).
- Map scales: LIGHT to HEAVY; COOLER to WARMER; 0, 15, 30 mph; 0%, 50%, 100%.

## All fixed words

Each once, as drawn. Words that are part of a value (conditions, sentences, city names) are not in this list.

Now, Map, Places, Search a city, Cancel, NOW, TODAY, FRI, SAT, SUN, MON, TUE, WED, Feels like, High, Low, H, L, WIND, Gusts, HUMIDITY, Dew point, PRESSURE, SUNSET, Tonight, This week, GUSTS, DIRECTION, SCALE, N, E, S, W, COMFORT, VISIBILITY, LOWEST TONIGHT, NEXT 6 HOURS, PAST 3 HOURS, SEA LEVEL, LOW, HIGH, SUNRISE, DAYLIGHT, LAST LIGHT, MOON, MOONSET, MOONRISE, FULL MOON, Wind, Humidity, Pressure, Sun, Moon, Rain, Temperature, Cloud, LIGHT, HEAVY, COOLER, WARMER, Until, MOVING, Toward, TOP GUST, GUST, LARGEST HAIL, HAIL, CLOUD TOP, HAZARD, SOURCE, IMPACT, WHAT TO DO, In (as in In 48 min), keyboard keys: 123, space, search.

Unit words: mph, %, in, hPa, mi, ft, h, min, AM, PM, EDT.

Words I am not sure are fixed (they may be values): Steady, From the west, Gentle breeze, Comfortable, Waxing crescent, Quarter size, Mostly cloudy, SEVERE THUNDERSTORM WARNING, United States, Mountain West, and every sentence. See the last section.

## Data fields

Names are mine. Screens in brackets.

Place and time
- place name; state (Now, Tonight, This week, Storm, Warning, Search, Places, Map chips)
- local date; local time (Now, Map, Places)
- current-location flag (Places)
- map area name (Map)

Now
- temperature now (Now, Tonight, Map, Places, Search)
- condition now, as words and as an icon (Now, Map rain, Places, Search)
- feels like (Now, Map temperature)
- today high; today low (Now, This week, Places)
- special sky note, two short sentences (Now desktop and iPad)

Hours
- hour; hour icon; hour temperature (Now, Tonight)
- hour chance of rain (Now, first hour only)
- hours summary sentence (Tonight)
- hour wind speed; hour humidity; hour pressure, eight hours each (Wind, Humidity, Pressure)

Days
- day name; day icon; day high; day low (Now, This week)
- day chance of rain (This week)
- week summary sentence (This week)

Wind
- wind speed; wind direction as letter, words and degrees; gust; wind strength name; wind outlook sentence (Now, Wind, Map wind)

Humidity
- humidity; dew point; comfort word; visibility; lowest humidity tonight; humidity outlook sentence (Now, Humidity)

Pressure
- pressure; trend word; change next 6 hours; change past 3 hours; sea level pressure; pressure outlook sentence (Now, Pressure)

Sun
- sunset time; time until sunset; sunrise time; length of day; end of dusk (last light); light outlook sentence (Now, Sun)

Moon
- lit share; phase name; moonset time; moonrise time; next full moon date; night sky outlook sentence (Moon)

Map
- per layer: headline; second line (Map)
- per city: temperature; wind speed and gust; cloud cover; note for the selected city or a city under a warning (Map)
- forecast frames for 24 hours in each of four layers (Map time bar; only the NOW frame is drawn)

Storm and warning
- warning type; end time with time zone; storm direction; storm speed; next town; highest gust; hail size and size name; cloud top height (Storm, Warning, Map)
- warning text parts: opening sentence, hazard, source, impact, what to do (Warning); in the path and issuing office with issue time (STATED in source, not drawn)

Search and Places
- typed text; list of matching places, each with state, condition icon and temperature (Search)
- list of saved places, each with local time, temperature, condition, high, low; summary headline and line across them; number of pages (Places)

## Things I could not read or settle

- UNKNOWN: whether the title Tonight and the label SUNSET change with the time of day. Only one time of day is drawn.
- UNKNOWN: which of the short words are fixed and which are values (Steady, Gentle breeze, Comfortable, Waxing crescent, Mostly cloudy, Quarter size, Storms).
- UNKNOWN: what the play button and the knob on the map time bar show after NOW. Only the NOW frame is drawn. Also whether the time bar's hours are Denver time; the headline beside it uses EDT for Atlanta, so 11 PM on the bar and 11 PM EDT in the headline are two different moments if the bar is in Denver time.
- UNKNOWN: how a storm is opened on the iPhone map. The journey says "Tap a storm on the map" and the iPhone map shows no storm and no Atlanta.
- UNKNOWN: where a map city leads when tapped, and what the selected state on Denver means beyond a larger dot and a second line.
- UNKNOWN: whether a day in the week, an hour point on Tonight or an hour on a reading page can be tapped.
- UNKNOWN: how a place is added to, removed from or reordered in Places, and what the second iPhone Places page looks like.
- UNKNOWN: what the iPhone keyboard's search key, the round x and Cancel do; none is in the journey.
- UNKNOWN: how the Warning sheet shows the parts no size draws (In the path, issuing office). Scrolling is my inference.
- UNKNOWN: the temperature unit. No F or C is drawn.
- UNKNOWN: what the colour bar beside the Now sentence stands for (it has rainbow colours beside a rainbow sentence; whether it appears with other sentences is not drawn).
- UNKNOWN: why Now's first hour is 8 PM at 62° while the reading pages put the current values under 8 PM. Either the reading pages' first point is really "now", or the values are the 8 PM forecast and happen to equal the current ones.
- STATED, not checked by me: layouts/plates/canon.json and layouts/plates/registry.json hold positions and sizes of picture parts (horizon, cloud, ring, plates), no words or weather values.
- Glass signs on the hour ring and on the Tonight tube are small; I named them from the picture at reduced size and from the source's icon names (rain, cloudy-night, clear-night, stars, sun), not one by one.
