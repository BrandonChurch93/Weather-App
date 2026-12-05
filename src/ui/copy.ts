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
  tab: { now: 'Now', map: 'Map', places: 'Places' },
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
} as const;

/**
 * Row 68, the written sentences (`tonight.summary`, `week.summary`, the five
 * outlooks, `map.headline`, `map.line`, `places.headline`, `places.line`),
 * are not stored here: each is put together from the values on its screen by
 * the patterns of `kit/spec/DATA.md` 3.11, in the data module.
 */

export type Copy = typeof copy;
export type WeatherKindWord = keyof Copy['condition'];
