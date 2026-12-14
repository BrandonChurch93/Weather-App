// The authored values of the showcase day and the 25 kinds (DATA.md 10.3 to 10.10).
// Shown values are written here as the app shows them (°F, mph, miles) and stored by
// build.mjs in the source's unit at the middle of the rounding step; where section 10
// gives the stored value itself (17.78, 14.48, 101320), that value is written here as given.
import { storedC } from './lib.mjs';

const DENVER_HOURS = [
  // 10.5, the table of Denver's hours, from the hour in progress (7 PM) to 11 AM.
  { code: 'rain_showers_hi', tempF: 64, pop: 40, windMph: 9, humidity: 71, sky: 70, feelsF: 62, gustMph: 17, wx: 'rain_showers', intensity: 'light', coverage: 'chance' },
  { code: 'rain', tempF: 62, pop: 40, windMph: 9, humidity: 71, sky: 60, wx: 'rain_showers', intensity: 'moderate', coverage: 'chance' },
  { code: 'sct', tempF: 61, pop: 15, windMph: 8, humidity: 70, sky: 45, wx: null },
  { code: 'skc', tempF: 60, pop: 5, windMph: 7, humidity: 66, sky: 10, wx: null },
  { code: 'skc', tempF: 59, pop: 0, windMph: 6, humidity: 64, sky: 5 },
  { code: 'skc', tempF: 59, pop: 0, windMph: 5, humidity: 65, sky: 5 },
  { code: 'skc', tempF: 58, pop: 0, windMph: 5, humidity: 67, sky: 5 },
  { code: 'skc', tempF: 58, pop: 0, windMph: 4, humidity: 69, sky: 5 },
  { code: 'skc', tempF: 57, pop: 0, windMph: 4, humidity: 71, sky: 5 },
  { code: 'skc', tempF: 57, pop: 0, windMph: 4, humidity: 73, sky: 5 },
  { code: 'skc', tempF: 57, pop: 0, windMph: 4, humidity: 74, sky: 5 },
  { code: 'skc', tempF: 58, pop: 0, windMph: 4, humidity: 72, sky: 5 },
  { code: 'skc', tempF: 61, pop: 0, windMph: 5, humidity: 66, sky: 5 },
  { code: 'skc', tempF: 64, pop: 0, windMph: 6, humidity: 58, sky: 5 },
  { code: 'skc', tempF: 68, pop: 0, windMph: 6, humidity: 50, sky: 5 },
  { code: 'skc', tempF: 71, pop: 0, windMph: 6, humidity: 44, sky: 5 },
  { code: 'skc', tempF: 74, pop: 0, windMph: 6, humidity: 38, sky: 5 },
];

// 10.5, the week: the day's high, the low of the night that follows, the chance, the code.
const DENVER_WEEK = [
  { high: 84, low: 57, code: 'sct', pop: 10, nightCode: 'rain', nightPop: 40 },
  { high: 86, low: 58, code: 'skc', pop: 5 },
  { high: 88, low: 60, code: 'sct', pop: 10 },
  { high: 91, low: 62, code: 'skc', pop: 5 },
  { high: 85, low: 59, code: 'tsra', pop: 60, window: [12, 18], otherCode: 'sct', nightCode: 'tsra', nightPop: 30 },
  { high: 74, low: 54, code: 'rain', pop: 40, nightCode: 'rain', nightPop: 20 },
  { high: 79, low: 55, code: 'sct', pop: 10 },
  { high: 83, low: 57, code: 'skc', pop: 5 },
];

const ATLANTA_WARNING = {
  // 10.7
  ring: [[-84.5, 33.66], [-84.44, 33.9], [-83.92, 34.06], [-83.86, 33.84], [-84.5, 33.66]],
  event: 'Severe Thunderstorm Warning', severity: 'Severe',
  sent: '2026-06-18T21:38:00-04:00', ends: '2026-06-18T23:00:00-04:00',
  senderName: 'NWS Peachtree City GA', areaDesc: 'DeKalb, GA; Fulton, GA; Gwinnett, GA',
  same: ['013089', '013121', '013135'], ugc: ['GAC089', 'GAC121', 'GAC135'],
  awips: 'SVRFFC', wmo: 'WUUS52 KFFC 190138', eventSame: 'SVR', eventNws: 'SVW',
  vtec: '/O.NEW.KFFC.SV.W.0142.260619T0138Z-260619T0300Z/',
  motion: '2026-06-19T01:38:00-00:00...storm...240DEG...22KT...33.77,-84.30',
  parameters: { windThreat: ['RADAR INDICATED'], maxWindGust: ['70 MPH'], hailThreat: ['RADAR INDICATED'], maxHailSize: ['1.00'], thunderstormDamageThreat: ['CONSIDERABLE'] },
  headline: 'Severe Thunderstorm Warning issued June 18 at 9:38PM EDT until June 18 at 11:00PM EDT by NWS Peachtree City GA',
  description: [
    'SVRFFC', '',
    'THE NATIONAL WEATHER SERVICE IN PEACHTREE CITY HAS ISSUED A', '',
    '* SEVERE THUNDERSTORM WARNING FOR...', 'NORTHERN DEKALB COUNTY IN NORTH CENTRAL GEORGIA...', 'EAST CENTRAL FULTON COUNTY IN NORTH CENTRAL GEORGIA...', 'GWINNETT COUNTY IN NORTH CENTRAL GEORGIA...', '',
    '* UNTIL 1100 PM EDT.', '',
    '* AT 9:38 PM EDT, A SEVERE THUNDERSTORM WAS LOCATED OVER DECATUR,', 'MOVING NORTHEAST AT 25 MPH.', '',
    'HAZARD...70 MPH WIND GUSTS AND QUARTER SIZE HAIL.', '',
    'SOURCE...RADAR INDICATED.', '',
    'IMPACT...HAIL DAMAGE TO VEHICLES IS EXPECTED. EXPECT CONSIDERABLE', 'TREE DAMAGE. WIND DAMAGE IS ALSO LIKELY TO MOBILE HOMES, ROOFS AND', 'OUTBUILDINGS.', '',
    '* LOCATIONS IMPACTED INCLUDE DECATUR, TUCKER, STONE MOUNTAIN,', 'LILBURN, SNELLVILLE AND LAWRENCEVILLE.',
  ].join('\n'),
  instruction: 'For your protection move to an interior room on the lowest floor of a\nbuilding.',
};

const DENVER_DAY_PLACE = {
  id: 'denver-co',
  obsIsDay: true,
  // 10.4, stored values as given.
  obs: { tempC: 17.78, dewC: 12.44, humidity: 71.0, windKmh: 14.48, windDeg: 270, gustKmh: 27.36, visibilityM: 14484, pressurePa: 101320, seaLevelPa: 101320, code: 'rain_showers_hi', codePercent: 40, words: 'Light Rain', rainLastHourMm: 1.5 },
  // 10.3: four records an hour apart, newest first, with the pressures given.
  obslist: [
    {},
    { pressurePa: 101310, seaLevelPa: 101310, tempC: storedC(67), dewC: storedC(55), humidity: 65, code: 'rain_showers_hi', words: 'Light Rain' },
    { pressurePa: 101295, seaLevelPa: 101295, tempC: storedC(73), dewC: storedC(54), humidity: 51, code: 'bkn', codePercent: null, words: 'Mostly Cloudy', rainLastHourMm: null, gustKmh: null },
    { pressurePa: 101283, seaLevelPa: 101283, tempC: storedC(78), dewC: storedC(52), humidity: 40, code: 'sct', codePercent: null, words: 'Partly Cloudy', rainLastHourMm: null, gustKmh: null },
  ],
  forecast: { plan: DENVER_WEEK, table: DENVER_HOURS, lowBefore: 56, codeBefore: 'sct', popBefore: 15, highC: 28.89, lowC: 13.89, feelsNowC: 16.67, windNowKmh: 14.48, gustNowKmh: 27.36, rainMmPerHour: 1.5 },
};

const week = (rows) => rows.map(([high, low, code, pop, nightCode, nightPop]) => ({ high, low, code, pop, nightCode, nightPop }));

export function DAY(config) {
  return {
    name: 'day',
    instant: config.showcase.moment,
    alerts: [ATLANTA_WARNING],
    places: [
      DENVER_DAY_PLACE,
      {
        id: 'nampa-id', obsIsDay: true,
        obs: { tempC: 28.33, humidity: 24, windMph: 8, windDeg: 310, visibilityMi: 10, pressurePa: 101150, code: 'skc', words: 'Clear' },
        forecast: { nowF: 83, highC: 32.78, lowC: 15.56, skyNow: 30, sky: 10, windDeg: 310, humidity: [48, 18], humidityJoin: 6, plan: week([[91, 60, 'skc', 0], [93, 62, 'skc', 0], [95, 63, 'skc', 0], [92, 61, 'sct', 10], [88, 58, 'skc', 5], [86, 57, 'sct', 10], [89, 59, 'skc', 0], [90, 60, 'skc', 0]]) },
      },
      {
        id: 'seattle-wa', obsIsDay: true,
        obs: { tempC: 17.22, humidity: 96, windMph: 6, windDeg: 200, visibilityM: 800, pressurePa: 101690, code: 'fog', words: 'Fog/Mist' },
        forecast: { nowF: 63, highC: 20.0, lowC: 12.22, skyNow: 100, windDeg: 200, humidity: [97, 70], humidityJoin: 10, plan: week([[68, 54, 'fog', 10, 'fog', 10], [67, 54, 'ovc', 15, 'ovc', 15], [66, 53, 'rain', 50, 'rain', 40], [65, 52, 'rain', 60, 'rain', 30], [69, 54, 'bkn', 15, 'bkn', 10], [72, 55, 'sct', 5], [74, 56, 'sct', 5], [73, 56, 'bkn', 10]]) },
      },
      {
        id: 'atlanta-ga', obsIsDay: false,
        obs: { tempC: 26.11, humidity: 79, windKmh: 28.97, windDeg: 240, visibilityMi: 4, pressurePa: 101050, code: 'tsra', words: 'Thunderstorm', rainLastHourMm: 9.4 },
        forecast: { nowF: 79, highC: 31.11, lowC: 21.67, skyNow: 96, windDeg: 240, windNowKmh: 28.97, humidity: [92, 58], rainMmPerHour: 12, plan: week([[88, 71, 'tsra', 60, 'tsra', 70], [87, 71, 'tsra', 50, 'tsra', 30], [89, 72, 'sct', 15, 'sct', 10], [91, 73, 'sct', 15, 'sct', 10], [90, 73, 'tsra', 40, 'tsra', 30], [88, 72, 'tsra', 50, 'tsra', 30], [87, 71, 'sct', 15], [88, 71, 'sct', 15]]) },
      },
      {
        id: 'new-york-ny', obsIsDay: false,
        obs: { tempC: 23.89, humidity: 58, windKmh: 14.48, windDeg: 200, visibilityMi: 10, pressurePa: 101590, code: 'skc', words: 'Clear' },
        forecast: { nowF: 75, highC: 27.78, lowC: 19.44, skyNow: 30, sky: 10, windDeg: 200, windNowKmh: 14.48, humidity: [78, 45], humidityJoin: 6, plan: week([[82, 67, 'skc', 0], [84, 68, 'skc', 5], [86, 70, 'sct', 10], [85, 70, 'tsra', 40, 'tsra', 30], [80, 66, 'sct', 15], [79, 65, 'skc', 5], [81, 66, 'skc', 5], [83, 67, 'sct', 10]]) },
      },
      // 10.6, the search rows: OBS alone.
      { id: 'seatac-wa', obsIsDay: true, obs: { tempC: 16.67, humidity: 96, windMph: 5, windDeg: 200, visibilityM: 1200, pressurePa: 101690, code: 'fog', words: 'Fog/Mist' } },
      { id: 'seaside-ca', obsIsDay: true, obs: { tempC: 15.0, humidity: 93, windMph: 7, windDeg: 290, visibilityM: 1400, pressurePa: 101560, code: 'fog', words: 'Fog/Mist' } },
      { id: 'seal-beach-ca', obsIsDay: true, obs: { tempC: 21.11, humidity: 66, windMph: 8, windDeg: 260, visibilityMi: 10, pressurePa: 101390, code: 'skc', words: 'Clear' } },
      { id: 'searcy-ar', obsIsDay: false, obs: { tempC: 26.11, humidity: 70, windMph: 5, windDeg: 170, visibilityMi: 10, pressurePa: 101420, code: 'skc', words: 'Clear' } },
      { id: 'seagoville-tx', obsIsDay: false, obs: { tempC: 32.78, humidity: 41, windMph: 12, windDeg: 160, visibilityMi: 10, pressurePa: 101180, code: 'skc', words: 'Clear' } },
    ],
  };
}

// 10.10. Each row: what the set carries. `tempC` is the stored value the table gives; where the
// table gives none, `tempF` is authored. `high` and `low` are the day the hours are drawn in.
// `fallPa` is how far the pressure fell in the three hours before the instant (10.10 gives no past pressures for a kind:
// a storm's set held four records of one pressure, so its Pressure page drew a flat line and read Steady under a
// hurricane; DATA's word of Dec 12, 2026, 12:01 AM MT). Authored: a hurricane's falls 3 hPa in 3 hours, a blizzard's 2.4,
// a tornado's storm 1.5, a thunderstorm's 1. A kind with none keeps one pressure. `STANDARD_PA` is the pressure a row
// with none of its own is written with (build.mjs, `obsRecord`).
const STANDARD_PA = 101320;
const KIND_ROWS = {
  sunny: { code: 'skc', tempC: 27.78, high: 84, low: 57 },
  partly_cloudy: { code: 'sct', tempC: 26.67, high: 82, low: 57 },
  cloudy: { code: 'ovc', tempC: 20.0, high: 70, low: 55 },
  rain: { code: 'rain', words: 'Rain', tempC: 16.11, high: 63, low: 52, sky: 95, pop: 80 },
  heavy_rain: { code: 'rain', words: 'Heavy Rain', tempC: 14.44, high: 60, low: 52, sky: 100, pop: 100, intensity: 'heavy' },
  showers: { code: 'rain_showers', words: 'Rain Showers', tempC: 18.33, high: 67, low: 53, pop: 50 },
  thunderstorm: { code: 'tsra', words: 'Thunderstorm', tempC: 22.22, high: 88, low: 62, pop: 70, fallPa: 100 },
  fog: { code: 'fog', words: 'Fog', tempF: 56, high: 60, low: 50, visibilityM: 400, humidity: [100, 96] },
  haze: { code: 'haze', words: 'Haze', tempF: 86, high: 88, low: 60, visibilityM: 6000 },
  smoke: { code: 'smoke', words: 'Smoke', tempF: 84, high: 86, low: 59, visibilityM: 3000 },
  dust: { code: 'dust', words: 'Blowing Dust', tempF: 88, high: 90, low: 62, windKmh: 48.28, visibilityMi: 3, humidity: [30, 9] },
  windy: { code: 'wind_few', words: 'A Few Clouds and Windy', tempF: 75, high: 77, low: 54, windKmh: 45.06, gustKmh: 66.0 },
  hot: { code: 'skc', tempC: 38.33, high: 104, low: 74, humidity: [30, 8] },
  cold: { code: 'skc', tempC: -13.33, high: 9, low: -6, humidity: [80, 55] },
  snow: { code: 'snow', words: 'Snow', tempC: -2.78, high: 30, low: 24, lowBefore: 24, sky: 100, pop: 80, humidity: [95, 88], visibilityMi: 2 },
  blizzard: { code: 'blizzard', words: 'Blizzard', tempC: -9.44, high: 16, low: 3, windKmh: 61.16, sky: 100, pop: 100, humidity: [95, 88], visibilityM: 300, fallPa: 240 },
  ice: { code: 'fzra', words: 'Freezing Rain', tempC: -1.11, high: 34, low: 28, lowBefore: 28, sky: 100, pop: 70, humidity: [97, 90], visibilityMi: 4 },
  tornado: { code: 'tsra', words: 'Thunderstorm', tempF: 74, high: 82, low: 60, pop: 80, fallPa: 150 },
  hurricane: { place: 'miami-fl', code: 'hurricane', words: 'Hurricane Conditions', tempF: 81, high: 83, low: 78, windKmh: 130, sky: 100, pop: 100, intensity: 'heavy', humidity: [98, 92], visibilityMi: 1, pressurePa: 96512, fallPa: 300 },
  clear_night: { code: 'skc', tempF: 60, high: 84, low: 56 },
  partly_cloudy_night: { code: 'sct', tempF: 61, high: 84, low: 57 },
  stars: { code: 'skc', tempF: 58, high: 86, low: 58, lowBefore: 56 },
  full_moon: { code: 'skc', tempF: 63, high: 87, low: 58 },
  northern_lights: { code: 'skc', tempF: 21, high: 38, low: 14, humidity: [78, 50] },
};

// 10.10, tornado: one Tornado Warning whose polygon holds Denver (39.7392, -104.9903).
const DENVER_TORNADO = {
  ring: [[-105.12, 39.62], [-105.1, 39.84], [-104.82, 39.88], [-104.8, 39.66], [-105.12, 39.62]],
  event: 'Tornado Warning', severity: 'Extreme',
  sent: '2026-06-18T16:52:00-06:00', ends: '2026-06-18T17:45:00-06:00',
  senderName: 'NWS Denver CO', areaDesc: 'Denver, CO; Arapahoe, CO; Jefferson, CO',
  same: ['008031', '008005', '008059'], ugc: ['COC031', 'COC005', 'COC059'],
  awips: 'TORBOU', wmo: 'WFUS55 KBOU 182252', eventSame: 'TOR', eventNws: 'TOW',
  vtec: '/O.NEW.KBOU.TO.W.0031.260618T2252Z-260618T2345Z/',
  motion: '2026-06-18T22:52:00-00:00...storm...250DEG...17KT...39.72,-105.05',
  parameters: { maxHailSize: ['0.00'], tornadoDetection: ['RADAR INDICATED'] },
  headline: 'Tornado Warning issued June 18 at 4:52PM MDT until June 18 at 5:45PM MDT by NWS Denver CO',
  description: [
    'TORBOU', '',
    'THE NATIONAL WEATHER SERVICE IN DENVER HAS ISSUED A', '',
    '* TORNADO WARNING FOR...', 'DENVER COUNTY IN NORTHEASTERN COLORADO...', 'WESTERN ARAPAHOE COUNTY IN NORTHEASTERN COLORADO...', 'EASTERN JEFFERSON COUNTY IN NORTHEASTERN COLORADO...', '',
    '* UNTIL 545 PM MDT.', '',
    '* AT 4:52 PM MDT, A SEVERE THUNDERSTORM CAPABLE OF PRODUCING A TORNADO', 'WAS LOCATED OVER LAKEWOOD, MOVING EAST AT 20 MPH.', '',
    'HAZARD...TORNADO.', '',
    'SOURCE...RADAR INDICATED ROTATION.', '',
    'IMPACT...FLYING DEBRIS WILL BE DANGEROUS TO THOSE CAUGHT WITHOUT', 'SHELTER. MOBILE HOMES WILL BE DAMAGED OR DESTROYED. DAMAGE TO ROOFS,', 'WINDOWS, AND VEHICLES WILL OCCUR. TREE DAMAGE IS LIKELY.', '',
    '* LOCATIONS IMPACTED INCLUDE DENVER, LAKEWOOD, AURORA, ENGLEWOOD AND', 'GLENDALE.',
  ].join('\n'),
  instruction: 'TAKE COVER NOW! Move to a basement or an interior room on the lowest\nfloor of a sturdy building. Avoid windows.',
};

// The hurricane kind (the land's ask of Dec 11, 2026, order 278): one Hurricane Warning whose polygon holds Miami
// (25.7617, -80.1918), so the kind tells a storm with its place. Authored: DATA.md 10.10 gives this kind no warning,
// and a real Hurricane Warning is sent for zones, with no polygon and no end time. First form.
const MIAMI_HURRICANE = {
  ring: [[-80.62, 25.42], [-80.6, 25.97], [-80.11, 25.97], [-80.13, 25.42], [-80.62, 25.42]],
  event: 'Hurricane Warning', severity: 'Extreme',
  sent: '2026-09-10T12:45:00-04:00', ends: '2026-09-10T23:00:00-04:00',
  senderName: 'NWS Miami FL', areaDesc: 'Miami-Dade, FL',
  same: ['012086'], ugc: ['FLC086'],
  awips: 'TCVMFL', wmo: 'WTUS82 KMFL 101645', eventSame: 'HUW', eventNws: 'HUW',
  vtec: '/O.NEW.KMFL.HU.W.1009.260910T1645Z-260911T0300Z/',
  motion: '2026-09-10T16:45:00-00:00...storm...180DEG...13KT...25.86,-80.28',
  parameters: { maxWindGust: ['100 MPH'] },
  headline: 'Hurricane Warning issued September 10 at 12:45PM EDT until September 10 at 11:00PM EDT by NWS Miami FL',
  description: [
    'TCVMFL', '',
    'THE NATIONAL WEATHER SERVICE IN MIAMI HAS ISSUED A', '',
    '* HURRICANE WARNING FOR...', 'MIAMI-DADE COUNTY IN SOUTHEASTERN FLORIDA...', '',
    '* UNTIL 1100 PM EDT.', '',
    '* AT 12:45 PM EDT, THE EYE OF THE HURRICANE WAS LOCATED NEAR HIALEAH,', 'MOVING NORTH AT 15 MPH.', '',
    'HAZARD...HURRICANE FORCE WIND, FLOODING RAIN AND STORM SURGE.', '',
    'SOURCE...NATIONAL HURRICANE CENTER.', '',
    'IMPACT...ROOFS AND WALLS WILL BE DAMAGED. TREES AND POWER LINES WILL', 'COME DOWN. ROADS NEAR THE SHORE WILL FLOOD.', '',
    '* LOCATIONS IMPACTED INCLUDE MIAMI, HIALEAH, MIAMI BEACH, CORAL GABLES', 'AND HOMESTEAD.',
  ].join('\n'),
  instruction: 'Stay inside a sturdy building, away from windows. Do not go out in\nthe calm of the eye.',
};

// 10.10, northern_lights: 60 at latitude 41 to 44 north, fading to the south of it.
const AURORA_NORTH_OF = 41;
const AURORA_VALUE = 60;
const AURORA_FADE = { 40: 25, 39: 8 };
const aurora = (lat) => (lat >= AURORA_NORTH_OF ? AURORA_VALUE : AURORA_FADE[lat] ?? 0);

// 10.10: a kind's set is a base week with the kind laid over its own day: the hours from the day before to 6 AM of
// the day after are the kind's, and the seven days after it are the base's (fault 28: a week of one day seven times
// does not read as a week). The summer base is the showcase day's own week for Denver. The winter base is for the
// kinds of January, and Miami's for the hurricane. The first row of a base is the day the kind takes the place of.
const WINTER_WEEK = [
  { high: 36, low: 16, code: 'sct', pop: 10 },
  { high: 31, low: 14, code: 'sct', pop: 10 },
  { high: 38, low: 17, code: 'skc', pop: 5 },
  { high: 44, low: 21, code: 'skc', pop: 5 },
  { high: 47, low: 24, code: 'sct', pop: 10 },
  { high: 40, low: 22, code: 'snow', pop: 50, nightCode: 'snow', nightPop: 30 },
  { high: 33, low: 15, code: 'sct', pop: 15 },
  { high: 37, low: 17, code: 'skc', pop: 5 },
];
const MIAMI_WEEK = [
  { high: 89, low: 79, code: 'tsra', pop: 50, nightCode: 'sct', nightPop: 20 },
  { high: 86, low: 78, code: 'tsra', pop: 70, nightCode: 'tsra', nightPop: 50 },
  { high: 88, low: 79, code: 'tsra', pop: 60, nightCode: 'sct', nightPop: 20 },
  { high: 90, low: 80, code: 'sct', pop: 20 },
  { high: 91, low: 80, code: 'tsra', pop: 40, window: [12, 18], otherCode: 'sct', nightCode: 'sct', nightPop: 15 },
  { high: 90, low: 81, code: 'sct', pop: 20 },
  { high: 89, low: 80, code: 'tsra', pop: 50, nightCode: 'sct', nightPop: 20 },
  { high: 90, low: 80, code: 'sct', pop: 15 },
];
const WINTER_KINDS = ['snow', 'blizzard', 'ice', 'cold', 'northern_lights'];
const baseWeekOf = (key, row) => (row.place === 'miami-fl' ? MIAMI_WEEK : WINTER_KINDS.includes(key) ? WINTER_WEEK : DENVER_WEEK);

// The kinds whose instant is night by D10 (10.10); the word in the icon address follows it.
const NIGHT_KINDS = ['thunderstorm', 'snow', 'ice', 'clear_night', 'partly_cloudy_night', 'stars', 'full_moon', 'northern_lights'];

export function KINDS(config) {
  const out = {};
  for (const [key, row] of Object.entries(KIND_ROWS)) {
    const c = config.kinds[key];
    const wind = row.windKmh !== undefined ? { windKmh: row.windKmh } : { windMph: c.windMph };
    const gust = row.gustKmh !== undefined ? { gustKmh: row.gustKmh } : { gustMph: c.gustMph };
    const temp = row.tempC !== undefined ? { tempC: row.tempC } : { tempF: row.tempF };
    const nowF = Math.floor((row.tempC !== undefined ? (row.tempC * 9) / 5 + 32 : row.tempF) + 0.5);
    const night = { code: row.code, pop: row.pop ?? 0 };
    const obs = { ...temp, ...wind, ...gust, windDeg: c.windFromDeg, humidity: undefined, visibilityM: row.visibilityM, visibilityMi: row.visibilityMi, pressurePa: row.pressurePa, code: row.code, words: row.words };
    out[key] = {
      name: key,
      instant: c.testTime,
      alerts: key === 'tornado' ? [DENVER_TORNADO] : key === 'hurricane' ? [MIAMI_HURRICANE] : [],
      aurora: key === 'northern_lights' ? aurora : undefined,
      places: [{
        id: row.place ?? 'denver-co',
        obsIsDay: !NIGHT_KINDS.includes(key),
        feels: true,
        obs,
        obslist: [0, 1, 2, 3].map((hoursAgo) => (row.fallPa ? { pressurePa: (row.pressurePa ?? STANDARD_PA) + (row.fallPa * hoursAgo) / 3, seaLevelPa: (row.pressurePa ?? STANDARD_PA) + (row.fallPa * hoursAgo) / 3 } : {})),
        forecast: {
          nowF, plan: [{ high: row.high, low: row.low, ...night }, ...baseWeekOf(key, row).slice(1)], lowBefore: row.lowBefore,
          sky: row.sky, windMph: c.windMph, gustMph: c.gustMph ?? undefined, windDeg: c.windFromDeg, humidity: row.humidity, intensity: row.intensity,
          rainMmPerHour: c.rateMmH ?? undefined, windNowKmh: row.windKmh, gustNowKmh: row.gustKmh,
        },
      }],
    };
  }
  // 10.10: the kind rainbow is the showcase day itself, for Denver alone.
  const day = DAY(config);
  out.rainbow = { ...day, name: 'rainbow', instant: config.kinds.rainbow.testTime, places: [day.places[0]] };
  return Object.fromEntries(Object.keys(config.kinds).map((k) => [k, out[k]]));
}
