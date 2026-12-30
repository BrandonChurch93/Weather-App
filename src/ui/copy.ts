/**
 * The one copy table of the interface.
 *
 * Written from `kit/spec/SCREENS.md`, section 6, and from nothing else. Each
 * entry carries its row number and where each form is used, as the table gives
 * them. The canonical form is used wherever it fits; the short form only in
 * the places named; there is no third form.
 *
 * Small labels are stored as written (in capitals) and are always drawn in
 * capitals. A phrase that holds a value is a function that takes the value
 * already written by the units module (rows 40 to 53): no function here
 * formats a number.
 */

/** Row 53. The separator: a raised dot with a space each side. */
export const SEPARATOR = ' · ';

/** Joins already written parts with the separator of row 53. */
export const joined = (...parts: readonly string[]): string => parts.join(SEPARATOR);

/** Visitor release only: keep the original film's section 6 table unchanged. */
export const visitorNavigationCopy = { name: 'Weather views', forecast: 'Forecast' } as const;

export const copy = {
  /**
   * Rows 40 to 53. The words and signs of the numbers and units. One units
   * module (in the data folder) writes every number with these; no screen
   * formats a number itself. The rules of each row stay in that module.
   */
  unit: {
    /** Row 40. "64°": the degree sign and no letter; below zero with a minus sign ("-4°"). */
    degree: '°',
    minus: '-',
    /** Row 44. A change always carries its sign: "+0.05 in". */
    plus: '+',
    /** Row 41. "9 mph". */
    speed: 'mph',
    /** Row 43. "71%". */
    percent: '%',
    /** Rows 44 and 46. "29.92 in", "1.00 in": inHg and inches are both written "in". */
    inches: 'in',
    /** Row 45. "9 mi"; a value under 1 mile before rounding reads "Under 1 mi". */
    miles: 'mi',
    underOneMile: 'Under 1 mi',
    /** Row 47. "50,000 ft". */
    feet: 'ft',
    /** Rows 48 to 50. "7:42 PM", "5:32 AM", "8 PM", "12 AM". */
    am: 'AM',
    pm: 'PM',
    /** Row 51. "In 48 minutes"; "In 48 min"; "14 h 58 min". */
    minutes: 'minutes',
    min: 'min',
    hours: 'h',
    /** Row 53. The separator, the same string as `SEPARATOR`. */
    separator: SEPARATOR,
  },

  /** Row 1. Canonical: tab pill; Back pill ("‹ Now", "‹ Map", "‹ Places"). No short form. */
  tab: { now: 'Now', forecast: visitorNavigationCopy.forecast, map: 'Map', places: 'Places' },
  /** Row 1. The Back pill: "‹ Now", "‹ Map", "‹ Places". Takes a word of `copy.tab`. */
  backTo: (tab: string): string => `‹ ${tab}`,

  /** Row 2. Canonical: search field. No short form. */
  searchField: 'Search a city',

  /** Row 3. Canonical: Search on iPhone; Now; Places. No short form. */
  action: { cancel: 'Cancel', add: 'Add', added: 'Added', edit: 'Edit', done: 'Done' },

  /** Row 4. Canonical: bottom row (page names). No short form. */
  page: { wind: 'Wind', humidity: 'Humidity', pressure: 'Pressure', sun: 'Sun', moon: 'Moon' },

  /** Row 5. Canonical: layer row. No short form. */
  layer: { rain: 'Rain', temperature: 'Temperature', wind: 'Wind', cloud: 'Cloud' },

  /**
   * Row 6. Canonical "Denver, Colorado": Now on Desktop and iPad, Tonight,
   * This week, Storm, Warning. Short "Denver": Now on iPhone, chips, cells;
   * Search sets city over state.
   */
  place: {
    canonical: (city: string, state: string): string => `${city}, ${state}`,
    short: (city: string): string => city,
  },

  /**
   * Row 7. Canonical "Thursday, June 18 · 7:42 PM": Now on Desktop and iPad.
   * Short "Thursday, June 18": Now on iPhone, Map. Takes the date (row 52)
   * and the clock time (row 48) already written.
   */
  dateLine: {
    canonical: (date: string, clockTime: string): string => `${date}${SEPARATOR}${clockTime}`,
    short: (date: string): string => date,
  },

  /** Row 8. Canonical: hour ring, Tonight, hour charts, time bar, Map stamp. No short form. */
  nowLabel: 'NOW',

  /**
   * Row 9. Canonical: end of the date line on Now in Showcase mode
   * (" · Showcase"); never in `mode=capture`. On a recorded day the word is
   * "Recorded" in its place (" · Recorded"), under the same rule.
   */
  dayMode: { showcase: 'Showcase', recorded: 'Recorded' },
  /** Row 9. The word as it ends the date line: " · Showcase", " · Recorded". */
  dayModeSuffix: (word: string): string => `${SEPARATOR}${word}`,

  /**
   * Row 10. Canonical: week rows, Map stamp. Short form: none; sentences
   * spell the day out ("Sunday"). `weekday` is in the order of
   * `Date.getDay()`, Sunday first.
   */
  todayLabel: 'TODAY',
  weekday: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],

  /** Row 11. Canonical "Feels like 62°": Now, Temperature chip note. Takes the temperature (row 40). */
  feelsLike: (temperature: string): string => `Feels like ${temperature}`,

  /**
   * Row 12. Canonical "High 84° · Low 57°": Now. Short "H 84° L 57°": cells
   * on Places. Takes the two temperatures (row 40).
   */
  highLow: {
    canonical: (high: string, low: string): string => `High ${high}${SEPARATOR}Low ${low}`,
    short: (high: string, low: string): string => `H ${high} L ${low}`,
  },

  /** Row 13. Canonical: reading labels on Now and on the reading pages. No short form. */
  readingLabel: {
    wind: 'WIND',
    humidity: 'HUMIDITY',
    pressure: 'PRESSURE',
    sunset: 'SUNSET',
    sunrise: 'SUNRISE',
    moon: 'MOON',
  },

  /**
   * Row 14. Canonical "Gusts 17 mph": Wind page fact ("GUSTS" / "17 mph").
   * Short "Gusts 17": third line on Now, Wind chip note. The canonical takes
   * the speed with its unit (row 41); the short takes the number alone.
   */
  gusts: {
    canonical: (speed: string): string => `Gusts ${speed}`,
    short: (speedNumber: string): string => `Gusts ${speedNumber}`,
  },

  /** Row 15. Canonical "Dew point 54°": Now, Humidity. Takes the temperature (row 40). */
  dewPoint: (temperature: string): string => `Dew point ${temperature}`,

  /**
   * Row 16. Canonical "In 48 minutes": Sun page. Short "In 48 min": third
   * line on Now. Row 17. "In 9 h 12 min", "14 h 58 min": Sun page, Now.
   * Takes the length of time already written (row 51): "48 minutes",
   * "48 min", "9 h 12 min".
   */
  inTime: (length: string): string => `In ${length}`,

  /** Row 18. Canonical: fact labels on the reading pages. No short form. */
  factLabel: {
    gusts: 'GUSTS',
    direction: 'DIRECTION',
    scale: 'SCALE',
    comfort: 'COMFORT',
    visibility: 'VISIBILITY',
    lowestTonight: 'LOWEST TONIGHT',
    lowestToday: 'LOWEST TODAY',
    /** Where the place has neither a sunrise nor a sunset in the day ahead (a polar night, a polar day): the lead's D1358. */
    lowestAhead: 'LOWEST AHEAD',
    next6Hours: 'NEXT 6 HOURS',
    past3Hours: 'PAST 3 HOURS',
    sunrise: 'SUNRISE',
    sunset: 'SUNSET',
    daylight: 'DAYLIGHT',
    lastLight: 'LAST LIGHT',
    firstLight: 'FIRST LIGHT',
    moonset: 'MOONSET',
    moonrise: 'MOONRISE',
    fullMoon: 'FULL MOON',
  },

  /** Row 19. Canonical: marks on the Wind and Pressure instruments. No short form. */
  windMark: { north: 'N', east: 'E', south: 'S', west: 'W' },
  pressureMark: { low: 'LOW', high: 'HIGH' },

  /**
   * Row 20. Canonical "From the west": Wind line. Short "W": Now, Wind fact,
   * Storm fact ("NE"). The short form is the direction as the units module
   * writes it (row 42). The canonical takes the compass word ("west").
   */
  windFrom: {
    canonical: (compassWord: string): string => `From the ${compassWord}`,
    short: (direction: string): string => direction,
  },

  /** Row 21. Canonical: Map legends. No short form. */
  legend: {
    rain: { low: 'LIGHT', high: 'HEAVY' },
    temperature: { low: 'COOLER', high: 'WARMER' },
    wind: { low: '0', middle: '15', high: '30', unit: 'mph' },
    cloud: { low: '0%', middle: '50%', high: '100%' },
  },

  /**
   * Row 22. Canonical: Map stamp: "FORECAST" off step 0 and for a rain file
   * over 60 minutes old; "UPDATED" for a rain file 20 to 60 minutes old
   * (section 5). No short form.
   */
  stampLabel: { forecast: 'FORECAST', updated: 'UPDATED' },
  /**
   * Rows 8, 10, 22 and section 5. The Map stamp: "NOW · 7:42 PM",
   * "UPDATED · 7:20 PM", "FORECAST · THU 8 PM". Takes the label and the time
   * already written.
   */
  mapStamp: (label: string, time: string): string => `${label}${SEPARATOR}${time}`,

  /**
   * Row 23. Canonical: Storm, Warning, iPhone Now; on Desktop and iPad Now
   * as "Severe Thunderstorm Warning". No short form.
   */
  warning: {
    severeThunderstorm: 'SEVERE THUNDERSTORM WARNING',
    tornado: 'TORNADO WARNING',
  },
  /** Row 23. The form on Desktop and iPad Now. */
  warningOnNow: {
    severeThunderstorm: 'Severe Thunderstorm Warning',
    tornado: 'Tornado Warning',
  },

  /**
   * Row 24. Canonical "Until 11:00 PM EDT": Storm, Warning, Now. Short
   * "until 11 PM EDT": chip note and Map line, inside a sentence. Takes the
   * time with its zone (row 50); the short form takes the short time.
   */
  until: {
    canonical: (timeWithZone: string): string => `Until ${timeWithZone}`,
    short: (shortTimeWithZone: string): string => `until ${shortTimeWithZone}`,
  },

  /**
   * Row 25. Canonical "Thunderstorms": Map note and line, This week
   * sentence, condition on Now. Short "Storms": cells on Places, the
   * narrowest storm chip, headlines ("Storms over Atlanta.").
   */
  thunderstorms: { canonical: 'Thunderstorms', short: 'Storms' },

  /** Row 26. Canonical: Storm, Warning. No short form. */
  stormLabel: { moving: 'MOVING', cloudTop: 'CLOUD TOP' },
  /** Row 26. "Toward Athens". Takes the next town. */
  toward: (town: string): string => `Toward ${town}`,

  /**
   * Row 27. Canonical "TOP GUST": Storm on Desktop and iPad, Warning on
   * every size. Short "GUST": Storm on iPhone.
   */
  topGust: { canonical: 'TOP GUST', short: 'GUST' },

  /**
   * Row 28. Canonical "LARGEST HAIL": the same (Storm on Desktop and iPad,
   * Warning on every size). Short "HAIL": Storm on iPhone.
   */
  largestHail: { canonical: 'LARGEST HAIL', short: 'HAIL' },

  /**
   * Row 29 "Quarter size": Storm, Warning. Row 67, `storm.hail_name`: the
   * weather service's size names, each followed by "size". The sizes each
   * name stands for are in `kit/spec/DATA.md` 8.3; the data module picks.
   */
  hailName: {
    pea: 'Pea size',
    marble: 'Marble size',
    penny: 'Penny size',
    nickel: 'Nickel size',
    quarter: 'Quarter size',
    halfDollar: 'Half dollar size',
    pingPongBall: 'Ping pong ball size',
    golfBall: 'Golf ball size',
    henEgg: 'Hen egg size',
    tennisBall: 'Tennis ball size',
    baseball: 'Baseball size',
    teaCup: 'Tea cup size',
    softball: 'Softball size',
    grapefruit: 'Grapefruit size',
  },

  /** Row 30. Canonical: Warning. No short form. */
  warningLabel: {
    hazard: 'HAZARD',
    source: 'SOURCE',
    impact: 'IMPACT',
    whatToDo: 'WHAT TO DO',
    inThePath: 'IN THE PATH',
  },

  /** Row 31. Canonical: Search. No short form. */
  search: { recent: 'RECENT', useMyLocation: 'Use my location' },

  /**
   * Row 32. The state strings and the data notes of section 5, the Updated
   * words ("Updated 6:12 PM") among them. Used as section 5 says.
   */
  state: {
    /** `first-open`, `loading`: after 4 beats, where the condition (Now) or the headline (Map, Places) goes. */
    reading: 'Reading the sky.',
    /** `location-off`: one line of plain type in Search. */
    locationOff: 'Location is off. Search a city instead.',
    /** `outside-us`: one line of plain type in Search. */
    outsideUs: 'No forecast for where you are. Search a city instead.',
    /** `offline` with nothing stored: two lines where the hero goes on Now. */
    offline: ['No connection.', 'The weather returns when you are back online.'],
    /** `stale`, when Now has no value left: two lines. */
    noWeather: ['No weather for this place right now.', 'Trying again.'],
    /** `no-storm`, with nothing to tell: the Places headline, and no line. */
    quietEverywhere: 'Quiet everywhere.',
    /** `no-storm`: said in the Places line only when the warnings source answered within the last 10 minutes. */
    quietElsewhere: 'Quiet elsewhere.',
    /** `no-places` with location on: the line under the headline. */
    noPlacesLocationOn: 'Search a city to add it here.',
    /** `no-places` with location off: two lines. */
    noPlacesLocationOff: ['No places yet.', 'Search a city to add it here.'],
    /** `no-match`: two lines of plain type in the list. */
    noMatch: ['No city by that name.', 'Try a city in the United States.'],
    /** `storm-ended`: "Ended 11:00 PM EDT" in place of "Until 11:00 PM EDT". Takes the time with its zone (row 50). */
    ended: (timeWithZone: string): string => `Ended ${timeWithZone}`,
  },

  /**
   * Row 32, R49. The data note: one short phrase, with no full stop, after a
   * raised dot. One note at a time, in this order: "No connection" (followed
   * by the Updated words), then a note of `source-down`, then the Updated
   * words.
   */
  dataNote: {
    /** `offline` with stored data: "No connection · Updated 6:12 PM". */
    noConnection: 'No connection',
    /** `source-down`, one of the four. */
    forecastUnavailable: 'Forecast unavailable',
    rainMapUnavailable: 'Rain map unavailable',
    radarUnavailable: 'Radar unavailable',
    warningsUnavailable: 'Warnings unavailable',
    /** `stale`: the Updated words, "Updated 6:12 PM". Takes the clock time (row 48; with zone letters on Storm and Warning, row 50). */
    updated: (clockTime: string): string => `Updated ${clockTime}`,
  },

  /** Row 33. Canonical: Now. No short form. */
  placesLimit: 'Twelve places is the limit. Remove one first.',

  /** Row 34. Canonical: Wind, Sun, Moon. No short form. */
  calm: 'Calm',
  noSunset: 'No sunset today.',
  noSunrise: 'No sunrise today.',
  /** Row 34. "Tonight" as a full moon date. */
  fullMoonTonight: 'Tonight',

  /** Row 35. Canonical: the foot line of Places; the title of the Sources page. No short form. */
  sources: 'Sources',

  /**
   * Row 36. Canonical: first line of the Sources page in Showcase mode. On a
   * recorded day the first line is the recorded line in its place.
   */
  sourcesFirstLine: {
    showcase: 'Showcase day. Not real weather.',
    recorded: 'Recorded day. Real replies, played back.',
  },

  /**
   * Row 37. The credit lines of `kit/spec/DATA.md` 12.4: the Sources page,
   * word for word as that file gives them, in the table's order. `terrainTiles`
   * is the required attribution text of
   * https://github.com/tilezen/joerd/blob/master/docs/attribution.md in full
   * (read Dec 5, 2026), one entry for each of its lines.
   */
  credit: {
    weatherService:
      'Forecasts, observations and warnings: National Weather Service, NOAA. The map layers and the storm shapes are NOAA model and radar data, repacked for this app.',
    spaceWeather: 'Northern lights forecast: NOAA Space Weather Prediction Center.',
    census: 'Place names and population: U.S. Census Bureau.',
    terrainTiles: [
      'ArcticDEM terrain data DEM(s) were created from DigitalGlobe, Inc., imagery and funded under National Science Foundation awards 1043681, 1559691, and 1542736;',
      'Australia terrain data © Commonwealth of Australia (Geoscience Australia) 2017;',
      'Austria terrain data © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich;',
      'Canada terrain data contains information licensed under the Open Government Licence – Canada;',
      'Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers;',
      'Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration',
      'Mexico terrain data source: INEGI, Continental relief, 2016;',
      'New Zealand terrain data Copyright 2011 Crown copyright (c) Land Information New Zealand and the New Zealand Government (All rights reserved);',
      'Norway terrain data © Kartverket;',
      'United Kingdom terrain data © Environment Agency copyright and/or database right 2015. All rights reserved;',
      'United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.',
    ],
    naturalEarth: 'Coastlines and borders: Natural Earth.',
    astronomyEngine: 'Sun and moon: Astronomy Engine, MIT licence.',
    /** Ruling D17. `kit/06-ASSETS.md`, Third-party files, The stars: the credit the Sources page carries, word for word. */
    stars: 'Stars: HYG Database v4.4 by David Nash, astronexus. Licensed CC BY-SA 4.0. Cut down to the stars of magnitude 6.5 and brighter.',
    /** Ruling D17. `kit/06-ASSETS.md`, Third-party files, The moon's surface: the credit, shown only while NASA's file is the one used. */
    moon: "NASA's Scientific Visualization Studio",
    /**
     * The lead's ruling of Dec 5, 2026: the outer lines of the 48 states and
     * the District that the Map's region words are decided with
     * (`pipeline/showcase/states.json`, the Census Bureau's cartographic
     * boundary file of 2023 at 1 : 20,000,000).
     */
    stateLines: 'State lines: U.S. Census Bureau.',
  },

  /**
   * Row 60, `now.condition`. The Showcase word for each weather kind (R38).
   * In Live mode the word comes from the weather service's code by the one
   * table in `kit/spec/DATA.md` 4.3; `conditionWord` below is that closed
   * list.
   */
  condition: {
    sunny: 'Sunny',
    partly_cloudy: 'Partly cloudy',
    cloudy: 'Cloudy',
    rain: 'Rain',
    showers: 'Showers',
    rainbow: 'Light rain',
    heavy_rain: 'Heavy rain',
    thunderstorm: 'Thunderstorms',
    snow: 'Snow',
    blizzard: 'Blizzard',
    ice: 'Freezing rain',
    fog: 'Fog',
    haze: 'Haze',
    smoke: 'Smoke',
    dust: 'Dust',
    windy: 'Windy',
    hot: 'Hot',
    cold: 'Cold',
    tornado: 'Tornado',
    hurricane: 'Hurricane',
    clear_night: 'Clear',
    stars: 'Clear',
    full_moon: 'Clear',
    northern_lights: 'Clear',
    partly_cloudy_night: 'Partly cloudy',
  },

  /**
   * Row 60, the closed list of Live mode: every condition word of the table
   * in `kit/spec/DATA.md` 4.3, the words of `condition` and the few more
   * that table holds.
   */
  conditionWord: {
    sunny: 'Sunny',
    clear: 'Clear',
    mostlySunny: 'Mostly sunny',
    mostlyClear: 'Mostly clear',
    partlyCloudy: 'Partly cloudy',
    mostlyCloudy: 'Mostly cloudy',
    cloudy: 'Cloudy',
    windy: 'Windy',
    lightRain: 'Light rain',
    rain: 'Rain',
    heavyRain: 'Heavy rain',
    showers: 'Showers',
    thunderstorms: 'Thunderstorms',
    lightSnow: 'Light snow',
    snow: 'Snow',
    heavySnow: 'Heavy snow',
    blizzard: 'Blizzard',
    rainAndSnow: 'Rain and snow',
    sleet: 'Sleet',
    freezingRain: 'Freezing rain',
    fog: 'Fog',
    haze: 'Haze',
    smoke: 'Smoke',
    dust: 'Dust',
    hot: 'Hot',
    cold: 'Cold',
    tornado: 'Tornado',
    hurricane: 'Hurricane',
    tropicalStorm: 'Tropical storm',
  },

  /**
   * Row 61, `now.note` (R39). Only these four kinds have a note. The two
   * sentences of `rainbow` stay word for word. For `rainbow` the side is
   * "eastern" or "western" (`kit/spec/DATA.md` 3.11).
   */
  note: {
    rainbow: ['Sun breaking through.', 'Rainbow in the eastern sky.'],
    rainbowIn: (side: 'eastern' | 'western'): string => `Rainbow in the ${side} sky.`,
    stars: ['The moon is down.', 'A sky full of stars.'],
    full_moon: ['Full moon tonight.'],
    northern_lights: ['Northern lights tonight.', 'Look to the northern sky.'],
  },

  /** Row 62, `city.sky` by cloud cover (R40), from the least cloud to the most. The steps are in `kit/spec/DATA.md`. */
  sky: {
    clear: 'Clear',
    mostlyClear: 'Mostly clear',
    partlyCloudy: 'Partly cloudy',
    mostlyCloudy: 'Mostly cloudy',
    overcast: 'Overcast',
  },

  /** Row 63, `wind.scale` by speed in mph (R43), from the least wind to the most. */
  windScale: [
    'Calm',
    'Light air',
    'Light breeze',
    'Gentle breeze',
    'Moderate breeze',
    'Fresh breeze',
    'Strong breeze',
    'Near gale',
    'Gale',
    'Severe gale',
    'Storm',
    'Violent storm',
    'Hurricane force',
  ],

  /** Row 64, `hum.comfort` by dew point (R41), from the driest to the dampest. */
  comfort: {
    dry: 'Dry',
    comfortable: 'Comfortable',
    humid: 'Humid',
    muggy: 'Muggy',
    oppressive: 'Oppressive',
  },

  /** Row 65, `pres.trend` (R20). */
  trend: { rising: 'Rising', steady: 'Steady', falling: 'Falling' },

  /** Row 66, `moon.phase`, by the lit share and whether it is growing, in the order of the month. */
  moonPhase: [
    'New moon',
    'Waxing crescent',
    'First quarter',
    'Waxing gibbous',
    'Full moon',
    'Waning gibbous',
    'Last quarter',
    'Waning crescent',
  ],
  // ---------------------------------------------------------------------
  // Ruling D17, Dec 5, 2026. Words the screens need that section
  // 6 does not list, each group named by where the kit gives it. No screen
  // writes a word of its own.
  // ---------------------------------------------------------------------

  /**
   * `kit/spec/SCREENS.md`, section 4, the Title rows of screens 2 and 3 and
   * R15: the title of Tonight reads "Tonight" when the first hour is from
   * 4 PM to 3 AM and "Today" when it is from 4 AM to 3 PM.
   */
  title: { tonight: 'Tonight', today: 'Today', thisWeek: 'This week' },

  /**
   * `kit/spec/SCREENS.md`, section 4, the headings "Screen 1" to "Screen 16":
   * the name of each screen, in the kit's order. The four Map screens are
   * "Map" with the layer word of row 5.
   */
  screen: {
    now: 'Now',
    tonight: 'Tonight',
    thisWeek: 'This week',
    wind: 'Wind',
    humidity: 'Humidity',
    pressure: 'Pressure',
    sun: 'Sun',
    moon: 'Moon',
    map: 'Map',
    storm: 'Storm',
    warning: 'Warning',
    search: 'Search',
    places: 'Places',
  },
  /** The heading of a Map screen: "Map, rain", "Map, temperature", "Map, wind", "Map, cloud". Takes a word of `copy.layer`. */
  mapScreen: (layer: string): string => `Map, ${layer.toLowerCase()}`,

  /**
   * `kit/spec/SCREENS.md`, R22: the Map title follows the view. A view 40
   * degrees of longitude wide or wider reads `wide`; a view from 8 to 40
   * degrees reads the region that holds its centre; under 8 degrees, the
   * name of the state.
   */
  mapTitle: {
    wide: 'United States',
    region: {
      northwest: 'Northwest',
      california: 'California',
      mountainWest: 'Mountain West',
      southwest: 'Southwest',
      northernPlains: 'Northern Plains',
      southernPlains: 'Southern Plains',
      midwest: 'Midwest',
      greatLakes: 'Great Lakes',
      south: 'South',
      southeast: 'Southeast',
      northeast: 'Northeast',
    },
  },

  /**
   * `kit/spec/SCREENS.md`, screen 14, part 7, the foot line of the Warning
   * sheet: "National Weather Service Peachtree City GA · Issued 9:38 PM EDT".
   * Takes the office as the service names it and the time with its zone.
   */
  issued: (timeWithZone: string): string => `Issued ${timeWithZone}`,
  warningFoot: (office: string, timeWithZone: string): string => `${office}${SEPARATOR}Issued ${timeWithZone}`,

  /**
   * The weekdays and months as the screens show them. Short weekdays are
   * `copy.weekday` (row 10; read on the week row of the approved picture
   * Desktop 03 This Week: TODAY, FRI, SAT, SUN, MON, TUE, WED). Long
   * weekdays: read from Desktop 01 Now ("Thursday, June 18 · 7:42 PM") and
   * from the sentences of Desktop 03 ("Warmest on Sunday.", "Thunderstorms
   * Monday afternoon."). Months: long only, read from Desktop 01 and from
   * Desktop 08 Moon (FULL MOON "June 29"); none of the three pictures read
   * shows a short month, so none is stored. Both lists are in the order of
   * `Date.getDay()` and `Date.getMonth()`.
   */
  weekdayLong: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  month: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],

  /**
   * The sixteen compass points, clockwise from north. `short` is the form of
   * row 42 ("W", "NE"); `word` is the form of row 20 and of the names read
   * aloud ("From the west", "moving northeast"). Rows 20 and 42 of section 6
   * and section 9 of `kit/spec/SCREENS.md` give the pattern; the kit quotes
   * "W", "NE", "west" and "northeast".
   */
  compass: {
    short: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'],
    word: [
      'north',
      'north-northeast',
      'northeast',
      'east-northeast',
      'east',
      'east-southeast',
      'southeast',
      'south-southeast',
      'south',
      'south-southwest',
      'southwest',
      'west-southwest',
      'west',
      'west-northwest',
      'northwest',
      'north-northwest',
    ],
  },

  /** Ruling D17: the one exact form of a length of one minute. Row 51 gives the pattern "In 48 minutes". */
  inOneMinute: 'In 1 minute',
  /** Ruling D719: the last minute before the sun rises or sets, where the whole minutes left are 0. */
  inUnderAMinute: 'In under a minute',
  /** The same in the short form (Now's Sunset reading: "In under a minute" ran 8 px past its part on Desktop; TYPE's measure, Dec 12, 2026). */
  underAMinute: 'Under a minute',

  /**
   * `kit/spec/SCREENS.md`, section 9, Names read aloud. A screen reader
   * hears whole words, never the short forms. Each function takes numbers as
   * plain digits ("64", "29.92", "50,000") and the words of this table as
   * they are stored; it sets them in lower case where the kit does.
   */
  readAloud: {
    /** The whole words of the units: "64 degrees", "9 miles per hour", "29.92 inches of mercury", "71 percent", "9 miles", "50,000 feet". */
    degrees: 'degrees',
    milesPerHour: 'miles per hour',
    inchesOfMercury: 'inches of mercury',
    percent: 'percent',
    miles: 'miles',
    feet: 'feet',
    /** "Under 1 mi" is read "under 1 mile". */
    underOneMile: 'under 1 mile',
    /** "11 PM Eastern": the kit gives the word for EDT; the other three are the same pattern for the zones of the lower 48. */
    zone: { eastern: 'Eastern', central: 'Central', mountain: 'Mountain', pacific: 'Pacific' },
    /** The end of a name that opens a screen: "Opens Wind.", "Opens Storm.", "Opens Now." */
    opens: (screen: string): string => `Opens ${screen}.`,
    /** showcase, picture: "Light rain over Denver" (`now.condition` over `place.name`). */
    showcase: (condition: string, place: string): string => `${condition} over ${place}`,
    /** hero block, text: "64 degrees. Light rain. Feels like 62. High 84, low 57." */
    hero: (temp: string, condition: string, feels: string, high: string, low: string): string =>
      `${temp} degrees. ${condition}. Feels like ${feels}. High ${high}, low ${low}.`,
    /** each reading on Now, button: "Wind, 9 miles per hour from the west, gusts 17. Opens Wind." */
    windReading: (speed: string, compassWord: string, gust: string): string =>
      `Wind, ${speed} miles per hour from the ${compassWord}, gusts ${gust}. Opens Wind.`,
    /** "and the like": any other reading on Now. Takes the page word of row 4 and the value as it is read aloud. */
    reading: (page: string, said: string): string => `${page}, ${said}. Opens ${page}.`,
    /** hours list or hour ring, list: "Next hours". */
    hours: 'Next hours',
    /** an item of it: "8 PM, rain, 40 percent, 62 degrees". */
    hour: (hour: string, condition: string, chance: string, temp: string): string =>
      `${hour}, ${condition.toLowerCase()}, ${chance} percent, ${temp} degrees`,
    /** hour ring, its value, at rest: "Now, 7:42 PM". */
    ringAtRest: (clockTime: string): string => `Now, ${clockTime}`,
    /** hour ring, its value, while the hours are turned: "Showing 11 PM". */
    ringTurned: (hour: string): string => `Showing ${hour}`,
    /** hour ring, its keys, said after what it opens. */
    ringKeys: 'Left and Right turn the hours',
    /** the word NOW, while the hours are turned, button. */
    returnToNow: 'Now. Returns to the weather now.',
    /** week row or week pillars, list: "This week". */
    week: 'This week',
    /** an item of it: "Friday, sunny, high 86, low 58". */
    day: (weekday: string, condition: string, high: string, low: string): string =>
      `${weekday}, ${condition.toLowerCase()}, high ${high}, low ${low}`,
    /** ribbon, picture: "Temperature tonight, from 64 degrees now to a low of 57 at 3 AM". */
    ribbon: (temp: string, low: string, hour: string): string => `Temperature tonight, from ${temp} degrees now to a low of ${low} at ${hour}`,
    /** instrument, Wind: "Wind compass: from the west, 9 miles per hour". */
    windInstrument: (compassWord: string, speed: string): string => `Wind compass: from the ${compassWord}, ${speed} miles per hour`,
    /** instrument, Humidity: "Humidity: 71 percent". */
    humidityInstrument: (humidity: string): string => `Humidity: ${humidity} percent`,
    /** instrument, Pressure: "Barometer: 29.92 inches of mercury, steady". Takes a word of `copy.trend`. */
    pressureInstrument: (pressure: string, trend: string): string => `Barometer: ${pressure} inches of mercury, ${trend.toLowerCase()}`,
    /** instrument, Sun: "Sun path: sunset at 8:30 PM, in 48 minutes". Takes "sunset" or "sunrise", and the length of time (row 51). */
    sunInstrument: (event: 'sunset' | 'sunrise', clockTime: string, length: string): string => `Sun path: ${event} at ${clockTime}, in ${length}`,
    /** instrument, Moon: "Moon: waxing crescent, 21 percent lit". Takes a word of `copy.moonPhase`. */
    moonInstrument: (phase: string, lit: string): string => `Moon: ${phase.toLowerCase()}, ${lit} percent lit`,
    /** map, picture: "Map of the United States, rain" (title and layer). A title of one state or of California takes no "the". */
    map: (title: string, layer: string, withThe: boolean = true): string => `Map of ${withThe ? 'the ' : ''}${title}, ${layer.toLowerCase()}`,
    /** chip, button: "Seattle, 63 degrees, fog". */
    chip: (place: string, temp: string, condition: string): string => `${place}, ${temp} degrees, ${condition.toLowerCase()}`,
    /** storm cell and storm chip, button: "Severe thunderstorm warning near Atlanta, until 11 PM Eastern. Opens Storm." */
    stormCell: (warning: string, place: string, hour: string, zone: string): string =>
      `${warning} near ${place}, until ${hour} ${zone}. Opens Storm.`,
    /** storm pointer, button (R25): "Severe thunderstorm warning near Atlanta. Moves the map there." */
    stormPointer: (warning: string, place: string): string => `${warning} near ${place}. Moves the map there.`,
    /** layer row, tabs: "Map layer"; the chosen one, "Rain, selected". */
    layerRow: 'Map layer',
    selected: (word: string): string => `${word}, selected`,
    /** time bar, slider: "Map time"; value "Now" or "Friday 2 AM". */
    timeBar: 'Map time',
    timeBarNow: 'Now',
    timeBarAt: (weekday: string, hour: string): string => `${weekday} ${hour}`,
    /** play control, button. */
    play: 'Play the next 24 hours',
    pause: 'Pause',
    /** storm sculpture, picture: "Thunderstorm, top at 50,000 feet, moving northeast at 25 miles per hour". */
    stormSculpture: (top: string, compassWord: string, speed: string): string =>
      `Thunderstorm, top at ${top} feet, moving ${compassWord} at ${speed} miles per hour`,
    /** Warning sheet, dialog: "Severe thunderstorm warning"; the same pattern for the second warning. */
    warning: { severeThunderstorm: 'Severe thunderstorm warning', tornado: 'Tornado warning', hurricane: 'Hurricane warning' },
    /** dome and its cell, button: "Denver, current place, 64 degrees, light rain, 7:42 PM. Opens Now." */
    dome: (place: string, current: boolean, temp: string, condition: string, clockTime: string): string =>
      `${place},${current ? ' current place,' : ''} ${temp} degrees, ${condition.toLowerCase()}, ${clockTime}. Opens Now.`,
    /** the round remove button of a cell in edit state (R35), button: "Remove Nampa". No row of SCREENS names it. */
    removePlace: (place: string): string => `Remove ${place}`,
    /** the word "Sources" on Places, link. */
    sourcesLink: 'Sources. Opens the sources page.',
    /** A change of the place in view, announced once, politely: "Now showing Atlanta." */
    nowShowing: (place: string): string => `Now showing ${place}.`,
    /** A new warning for the place in view, announced once: "Severe thunderstorm warning for Atlanta." */
    warningFor: (warning: string, place: string): string => `${warning} for ${place}.`,
    /**
     * Decision D27 on O12 of `kit/sheets/interface.md`. A control with a
     * visible word is named aloud by that word (the inner pills of the tab
     * pill, the Back pill, "Cancel", "Add", "Edit"). The two controls with
     * no visible word are named here: the clear button of the search field
     * and the close button of the Warning sheet. Ask `controlName` below.
     */
    clear: 'Clear',
    close: 'Close',
    /**
     * Decision D66: the page dots of Places are one control, read aloud by
     * the page in view and the count of pages: "Page 1 of 2".
     */
    pageOf: (page: number, count: number): string => `Page ${page} of ${count}`,
  },
} as const;

/**
 * Row 68, the written sentences (`tonight.summary`, `week.summary`, the five
 * outlooks, `map.headline`, `map.line`, `places.headline`, `places.line`),
 * are not stored here: each is put together from the values on its screen by
 * the patterns of `kit/spec/DATA.md` 3.11, in the data module.
 */

export type Copy = typeof copy;

/**
 * Decision D27 on O12 of `kit/sheets/interface.md`: the controls the table of
 * names read aloud gives no row. `tab.*` are the inner pills of the tab pill;
 * `back.*` is the Back pill by the tab it returns to.
 */
export type Control =
  | 'tab.now'
  | 'tab.map'
  | 'tab.places'
  | 'back.now'
  | 'back.map'
  | 'back.places'
  | 'cancel'
  | 'add'
  | 'added'
  | 'edit'
  | 'done'
  | 'clear'
  | 'close';

/**
 * The name a control is read aloud by. A control with a visible word is named
 * by that word, without the sign of the Back pill; the two with no visible
 * word are "Clear" and "Close".
 */
export const CONTROL_NAMES: Readonly<Record<Control, string>> = {
  'tab.now': copy.tab.now,
  'tab.map': copy.tab.map,
  'tab.places': copy.tab.places,
  'back.now': copy.tab.now,
  'back.map': copy.tab.map,
  'back.places': copy.tab.places,
  cancel: copy.action.cancel,
  add: copy.action.add,
  added: copy.action.added,
  edit: copy.action.edit,
  done: copy.action.done,
  clear: copy.readAloud.clear,
  close: copy.readAloud.close,
};
export const controlName = (control: Control): string => CONTROL_NAMES[control];
export type WeatherKindWord = keyof Copy['condition'];
