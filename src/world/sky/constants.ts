// Named settings of the sky and the air. Each carries its source. A starting number may be tuned beside the pictures.

/** The air (kit/03-METHOD.md part 4). Channels are red 680 nm, green 550 nm, blue 440 nm, as in Hillaire 2020. */
export const AIR = {
  // Rayleigh optical depth of the whole air overhead at sea level. STATED: Bucholtz 1995, table 5 (0.0403, 0.0965, 0.2437).
  rayleighDepthSeaLevel: [0.0403, 0.0965, 0.2437],
  // The air's scale height, m. STATED: https://en.wikipedia.org/wiki/Scale_height (about 8.5 km for Earth's lower air).
  scaleHeightM: 8500,
  // Earth's mean radius, m. STATED: https://en.wikipedia.org/wiki/Earth_radius .
  earthRadiusM: 6371000,
  // The three channels' wavelengths, nm (Hillaire 2020's).
  wavelengthsNm: [680, 550, 440],
  // Haze from the visibility. STATED: Koschmieder, extinction at 550 nm = 3.912 / visibility,
  // https://en.wikipedia.org/wiki/Visibility . The air's own (Rayleigh) part of it is taken off; the rest is haze.
  koschmieder: 3.912,
  // How haze falls with wavelength (Angstrom exponent). STATED: about 1.3 for continental haze,
  // https://en.wikipedia.org/wiki/Angstrom_exponent . A starting number.
  hazeAngstrom: 1.3,
  // Q38: fog is not fine haze. Its drops are many times the wavelength across, so they put out every colour alike
  // (Angstrom exponent 0) and throw the light more nearly straight on. STATED: fog is a visibility under 1 km,
  // https://en.wikipedia.org/wiki/Fog ; the large-drop end of Mie scattering has no colour,
  // https://en.wikipedia.org/wiki/Mie_scattering ; water drops throw forward with g about 0.85 (Bohren 1987, as in
  // air.ts hazeOwnLight). The haze is all drops at fogKm[0] and under, all fine haze at fogKm[1] and over; the
  // second end is a starting number (mist stands between fog and haze).
  fogKm: [1, 2] as readonly [number, number], dropForward: 0.85,
  // Fog's late light (air.ts fogLateLight), a first form FITTED on the page; no measurement is claimed. The law of
  // hazeOwnLight is the sun's beam on the layer's top alone, and the frame's exposure is one curve for every kind,
  // fitted on clear skies that stay bright to sunset: under it Fog's sky fell from 172,169,165 at 1 PM to 93,83,73
  // at 6:40 PM, 39,27,24 at 7:40 PM with the sun 8 degrees up, and 0,2,17 at 8:40 PM (MEASURED on main 40d14587,
  // Desktop Now, sky rows 8 to 45 %): a near-black box all evening, with no fog in it. A fog bank is lit by the whole
  // dome over it, which falls far slower than the beam, and the eye and a camera open to it. So under holdDeg the
  // drops keep the light they had at holdDeg, as the frame shows it, and it goes out evenly down to outDeg, where the
  // night's own fog (NIGHT.fogLit) has come in; with the sun at holdDeg and higher nothing is added, so the picture's
  // hour (73.7 degrees) stands to the bit. tint: the dome after sunset is the twilight's blue, so the grey cools by
  // these gains, none of it at tintDeg[1] and higher, all of it at tintDeg[0] and lower.
  // night: the share of the held light the fall ends on, kept all night. Fog at 10:00 PM stood 1, 2, 7 from top to
  // horizon with the cloud body 5, 8, 15 on it (MEASURED by the world's seat on main 85379150, Desktop Now): a black
  // page with a black body, where Cloudy's night stood 8, 14, 30. A fog by night is lit by the ground's lamps and
  // the night sky from all round and stands brighter than a clear night (STATED: clouds over lit land up to ten
  // times, Kyba et al., https://doi.org/10.1371/journal.pone.0017307). A first form FITTED on the page.
  fogLate: { holdDeg: 45, outDeg: -14, night: 0.08, tint: [0.84, 0.92, 1.1] as readonly [number, number, number], tintDeg: [-6, 8] as readonly [number, number] },
  // The fine haze's late light (air.ts fineLateLight), a first form FITTED on the page; no measurement is claimed.
  // Under a sheet the sky's fill is the air straight overhead (air.ts fills), and at Haze's hour (the sun 73.7
  // degrees up) that line looks into the haze's bright ring round the sun; as the sun leaves the zenith the ring
  // leaves the line and the fill falls far faster than a hazy afternoon does: Haze's sky stood 110, 112, 111 at
  // 1:00 PM, 32, 36, 43 at 5:00 PM with the sun 38 degrees up, 13, 20, 43 at 7:40 PM and a navy 8, 27, 76 at
  // 8:10 PM (MEASURED on e7fa7ced, Desktop Now with the page off, sky rows 8 to 45 %): a slate box all afternoon.
  // A haze layer is lit by the whole dome and stays a pale grey until the sun is low, then warms, then cools into
  // the dusk (STATED: https://en.wikipedia.org/wiki/Haze ; https://en.wikipedia.org/wiki/Sunset#Colors). So under
  // holdDeg the fine haze takes a grey light of gain times the luminance of its own many-times light at holdDeg
  // (so a thin haze takes little), coming in over riseDeg degrees, whole down to fullDeg and going out evenly from
  // there down to outDeg, held as the frame shows it as fog's is. low: its gains by channel with the sun at lowDeg[0] and lower, none of them at
  // lowDeg[1] and higher (the low sun's light has lost its blue on the long way). dusk: after sunset the dome is the
  // twilight's blue: these gains instead, none at duskDeg[1] and higher, all at duskDeg[0] and lower. Only where the
  // own light is entered whole (FAR_AIR.ownLightKinds): dust and smoke have their own fall (FAR_AIR.swallow).
  // holdDeg stands under the pictures' sun, so their hour stands to the bit.
  // fall: the going out is that even step to this power (under 1: the dusk lingers in a haze).
  // LACKS: the clear air's own blue stands over it round sunset (62, 59, 96 at 8:25 PM, MEASURED), where a hazy
  // sunset is a warm grey; and the light is one even grey with no depth and no brighter side toward the sun.
  fineLate: { holdDeg: 72, fullDeg: 35, outDeg: -16, fall: 0.7, gain: 12, riseDeg: 14, low: [1.38, 0.97, 0.62] as readonly [number, number, number], lowDeg: [2, 28] as readonly [number, number], dusk: [0.82, 0.92, 1.14] as readonly [number, number, number], duskDeg: [-7, 1] as readonly [number, number] },
  // The visibility where the set hands none, km. FITTED to Desktop 01 (clean cells within 15 of the approved picture:
  // 30 of 77 at 14.5 km, 29 at 40, 37 at 55, 43 at 70, 41 at 100). It is not the Showcase hour's own reading
  // (kit/spec/DATA.md 10.4: 14,484 m): that one is taken in light rain at the eye and says little of the open air the
  // low sun's slant way crosses. config/showcase.json carries no visibility by kind; when it does, this reads it.
  visibilityKm: 70,
  // The set shows 10 miles for 10 or more, so a reading at the cap is only a floor: there the air is taken as this clear, km.
  // A starting number.
  visibilityAtCapKm: 40, visibilityCapMiles: 10,
  // How strongly haze throws light forward (Cornette and Shanks phase). STATED: Bruneton 2008 uses 0.76, Hillaire 2020 0.8.
  // FITTED to Desktop 01 at 0.65: 0.76 lays a pale wash at the frame's sunward edge and leaves the middle columns short.
  hazeForward: 0.65,
  // The haze over the scene lies low: its scale height, km. FITTED (D158): a shallow layer keeps the long way at the
  // horizon bright and leaves the air above it clean and dark blue, as the three approved pictures have it; at 1.5 the
  // haze glowed toward the sun at every height and the sky went grey. A marine boundary layer stands 0.5 to 1 km deep.
  hazeLayerKm: 0.5,
  // AUTHORED and named as such (D158): the far low air on the sun's own way. Before it reaches the scene the sun's ray
  // has crossed a long way of low air far off, and that air carries haze this many km deeper than the air over the
  // scene. It lies on the sun's way only, never on a line of sight, and it is the same at every hour: the direct sun
  // of light() stands on a haze of hazeLayerKm + sunFarHazeKm, which is the 1.5 km it stood on before the layer over
  // the scene was made shallow, so the sun the bodies were fitted to does not move at any sun height.
  // The sky's own scattering over the scene is lit by that same held sun, at every height.
  sunFarHazeKm: 1.0,
  // Ozone's absorption overhead: Hillaire 2020's coefficients (0.650, 1.881, 0.085) per Mm over a 15 km mean layer.
  ozoneDepth: [0.0098, 0.0282, 0.0013],
  // How much of the ozone a line of sight crosses, as a share of its own air mass. The ozone lies high, about 15 to 35 km
  // up (STATED: https://en.wikipedia.org/wiki/Ozone_layer ), over nearly all the air that scatters. With the sun low or
  // down the lit air is the high air, seen through the layer on a long way: the share ozoneSeen.low, the number the
  // dusk's horizon was fitted with (its rose, METHOD part 4). With the sun high the light on a line of sight comes from
  // the low air under the layer and crosses none of it on the way to the eye (ozoneSeen.high): the day's horizon is
  // pale, not rose. Between the two sun heights of ozoneSeen.sunDeg the share falls smoothly. sunDeg: a starting span
  // that leaves every sun height up to 20 degrees as it was.
  ozoneSeen: { low: 0.5, high: 0, sunDeg: [20, 45] as readonly [number, number] },
  // Light scattered more than once: the share of the sun's ray that the air has thrown out along a part of its path
  // (manyTimesPath) is thrown again, evenly. Two Rayleigh scatterings make it a much deeper blue than the once-scattered
  // sky; it is the only light under thick cloud, and with ozone on the long way it gives the dusk its blue and the
  // horizon its rose (METHOD part 4). Starting numbers, standing for Hillaire 2020's second table until the tables are built.
  manyTimesShare: 1.3, manyTimesPath: 0.35,
  // The sun above the air, in the scene's own unit. Set so the direct light at the showcase moment is the size the
  // glass and the rain were tuned against (the stand-in's red channel, 3.4).
  sunAboveAir: 6.0,
  // How fast the sky falls once the sun is under the horizon, per unit of the sine of its depth. From 400 lux at
  // sunset to 3.4 lux at 6 degrees under. STATED: https://en.wikipedia.org/wiki/Twilight . A starting number.
  twilightFall: 46,
  // The twilight's linger. The fall above is the light's own, and a frame held at one exposure goes near black a
  // quarter hour after sunset; the frame's exposure rises 2.5 times by 6 degrees under (EXPOSURE_CURVE, one curve
  // for every seat), where an eye or a camera at dusk opens far more, so the blue hour (the sun 4 to 8 degrees under,
  // https://en.wikipedia.org/wiki/Blue_hour) was a dark navy page (MEASURED Dec 12, 2026, Desktop Now Clear, the sky's
  // top: 18, 54, 137 at sunset, 0, 6, 47 twenty minutes after, 0, 4, 26 thirty minutes after). gain: what the air's
  // light is shown by at its most, coming in from inDeg[0] to inDeg[1] and going out from outDeg[0] to outDeg[1], by
  // the sine of the sun's depth. inDeg[0] is the dusk's own first height (DUSK.riseDeg[0], under Snow's and Ice's
  // hour, the sun 1.78 degrees under) and outDeg[1] stands over the night kinds' hours (the sun 13.46 under and
  // lower), so every picture's hour stands to the bit. The light never rises as the sun goes down
  // (tests/sky-twilight-linger.test.ts). AUTHORED for the picture, a first form; no measurement of a real sky.
  twilightLinger: { gain: 5, inDeg: [-1.8, -7], outDeg: [-7, -12] },
  // The mean of a fall along a way (air.ts slabMean) is worked through exp(-q), and q falls far under zero where a
  // thick haze lies on a low sun's long way (fog at night: -188). A 32-bit float's exp is infinite past 88.7 (the
  // natural log of its largest number, 3.4e38), and the sun's own fall beside it is then 0: 0 times infinity is a
  // not-a-number. q is held at slabLow there; what is left of the light is under 1e-34 either way.
  slabLow: -80,
  // FITTED and differing from the physics (D90, the picture wins over the physics here): the extra low air the
  // sun's direct light is taken to cross, as a multiple of its true slant way through the molecules and the haze,
  // while the sun stands under lowSunDeg[0]; it falls to nothing by lowSunDeg[1], so the day's sun stays white. It
  // sits in the one direct light of light(), so the sky's cloud, the glass, the rain, the vapour and the water all
  // take it. Fitted on two readings of Desktop 01 together: the lit undersides of the bank at the left and the halo
  // of the two flares on the glass.
  lowSunAir: 0.6, lowSunDeg: [9, 12],
  // The same sunlight once scattered takes the same setting where it scatters low (D99): in full in the low air and
  // in the veil under the shower's cloud, none above this height, because the extra air lies low and light
  // scattered high up never crossed it. FITTED to the three rose points at the left of Desktop 01 with the top of
  // the frame held still.
  lowSunTopKm: 0.5,
  // The sun's half width, 0.2666 degrees, as cosines of the disc's edge and of its soft rim. STATED: MOTION 2.3 (0.5 degrees wide).
  discCos: [0.999985, 0.99999],
  // The disc's brightness over the direct light: kept from the stand-in the glass's glints were tuned against.
  discGain: 60,
  // The glow round the disc breathes 3 percent, one cycle a loop. STATED: MOTION 2.3.
  glowBreath: 0.03,
};

/**
 * The night's own ground: the light the sky keeps when the sun's light is gone (the air's own glow and the light
 * of the stars thrown about in it, https://en.wikipedia.org/wiki/Airglow and https://en.wikipedia.org/wiki/Skyglow).
 * The day's formula falls with the twilight to nothing, so without this the night sky is 0, 0, 0.
 * from, full: the sines of the sun's heights between which it comes in, 6 and 18 degrees under the horizon, the
 * ends of civil and of astronomical twilight (https://en.wikipedia.org/wiki/Twilight). Over `from` it is exactly 0:
 * no value of the day moves.
 * zenith, horizon: the light overhead and in the band on the horizon, linear, before the exposure. bandUp: the sine
 * of the height over which the band falls to 1/e.
 * glow: the band's stronger side, the light of a town thrown up into the low air (the Skyglow page above), added on
 * the band. It is a fixture of the stage as the near lights are, not a compass bearing: glowBearingDeg is counted
 * from the view's own axis to the right, since the view's heading is each kind's own and the pictures' stronger side
 * is always their right. glowTight: how fast it falls with the bearing away from it, as exp(-glowTight * (1 - cos)).
 * glowUp: the sine of the height over which it falls to 1/e, lower than the band's. glowLine, glowLineUp: the share
 * of the glow that lies as a thin line on the horizon itself (the low air seen edge on, where the whole way to the
 * town lies in one line of sight) and the sine of the height over which that line falls to 1/e, about a degree.
 * zenith, horizon, bandUp, glow, glowUp, glowLine, glowLineUp, glowBearingDeg, glowTight: FITTED by eye and by measure
 * to the approved night pictures (references/approved/showcases, Clear Night and Clear Night Moon Down read row by
 * row, Full Moon and Partly Cloudy Night by their sides), in display values: the top about 2, 4, 16; on the horizon
 * about 7, 19, 32 at the far left and 22, 76, 118 where it is strongest, a little right of the middle; on the strong
 * side about 13, 55, 89 one degree up, 11, 34, 60 four degrees up and 7, 21, 38 eight degrees up.
 * No measurement of a real sky is behind them. It carries no stars and no moon's light.
 */
export const NIGHT = {
  from: -0.1045, full: -0.309,
  zenith: [0.0006, 0.00068, 0.0015] as readonly [number, number, number],
  horizon: [0.0014, 0.0015, 0.0025] as readonly [number, number, number],
  bandUp: 0.3,
  glow: [0.0011, 0.0083, 0.0211] as readonly [number, number, number],
  glowUp: 0.125, glowLine: 0.65, glowLineUp: 0.018, glowBearingDeg: 18, glowTight: 9,
  // What stands before the ground by night hides it and sends the ground's own light in its place: the mean of the
  // ground over the whole dome. cloudLit: how many times that mean the sky's cloud sends. A cloud layer over lit
  // land is lit from below and stands brighter than the clear night sky, up to ten times at a town (Kyba et al.,
  // PLoS ONE 6(3): e17307, 2011, https://doi.org/10.1371/journal.pone.0017307); the stage's town is off its right
  // and far, so a few times. fogLit: the fog's, whose eye stands inside it: the mean itself. FITTED by eye inside
  // that range; no measurement is claimed.
  cloudLit: 3, fogLit: 1,
  // seaLit: how many times the day's share of the night's light the sea sends up (FILL.seaAlbedo of the sky overhead
  // and of the horizon's ring). By the day's share alone the sea at full night stood at 0.034 of its light at sunset,
  // and the approved Clear Night's sea reads lighter than that gives: its window reads 10, 26, 44 where that share
  // gave 3, 7, 18. FITTED to that picture's sea on the three sizes: at 2.5 the window's red stands just under the
  // picture's and its lowest rows meet it; at 3 the left of the sea stands well over the picture's. A share of the
  // night's light and no measurement of a sea.
  seaLit: 2.5,
  // The kinds whose night shows no cloud (their approved pictures have none on the band), and the kinds that show a
  // share of it (partCloud, AUTHORED); every other kind shows the whole of the sky's cloud by night.
  clearKinds: ['sunny', 'hot', 'cold', 'windy', 'clear_night', 'stars', 'full_moon', 'northern_lights'] as readonly string[],
  partKinds: ['partly_cloudy', 'partly_cloudy_night'] as readonly string[], partCloud: 0.5,
} as const;

/**
 * The dusk's own ground (fault 116). Between the ends of civil and of astronomical twilight the day's formula has
 * fallen to nothing at the exposure the curve gives, and the night's share has barely come in: with the sun 9
 * degrees under the sky drew near black, where a real sky is the deep blue of nautical twilight
 * (https://en.wikipedia.org/wiki/Twilight) and the approved Storm and Warning screens show it so. So in that span
 * the ground is seen at the greater of the night's share and this one. riseDeg: the sun's heights between which it
 * comes in, from the night's own start; fallDeg: the heights between which it goes out again; it is exactly 0 from
 * fallDeg[1] down, so a night fitted deeper than that (clear night and the storm stand at 13.46 under) does not
 * move, and exactly 0 over riseDeg[0], so no value of the day moves. most: its share of the night's ground at its
 * height.
 * tint: the blue hour. With the sun 4 to 8 degrees under, the light left in the sky has crossed the ozone on a long
 * way and has lost its red and yellow, so the whole sky is a deep blue (https://en.wikipedia.org/wiki/Blue_hour):
 * the share by channel that the ground and what hides it keep at the dusk's height, mixed in by the dusk's share.
 * low, lowUp, lowTight: the dusk sky is brighter toward the horizon on the side where the sun went down (the
 * twilight arch, https://en.wikipedia.org/wiki/Twilight); how many times more on the horizon itself on the sun's own
 * bearing, the sine of the height over which that falls to 1/e, and how fast it falls with the bearing away from
 * the sun, as exp(-lowTight * (1 - cos)).
 * rose: the last of the sun's own colour low over the place where the sun went down, a small lilac patch and no band
 * (https://en.wikipedia.org/wiki/Belt_of_Venus names the band opposite; this is the bright side's): added last,
 * toward the sun's own bearing, so it stands where the sun truly is, and before the deck, since that light comes
 * in under the cloud from beyond its far edge. roseUp: the sine of the height over which it falls to 1/e;
 * roseTight: how fast it falls with the bearing away from the sun, as exp(-roseTight * (1 - cos)).
 * most, tint, low, lowUp, lowTight, rose, roseUp, roseTight: FITTED by measure to the approved Desktop 13 Storm (its
 * sky at the top 8, 18, 39 at the left and 4, 11, 26 at the right; half way up 19, 29, 56; low at the left 29, 38, 65
 * and over the horizon 55, 54, 79 and 38, 49, 78; low at the right 8, 28, 53): a blue dusk whose blue stands over its
 * red everywhere, with no wide red band (the lead's ruling of 9:06 AM MT, Dec 6, 2026). The sun's bearing is truth's:
 * in our frame it stands left of the middle, in the picture beyond the left edge. No measurement of a real sky is
 * behind the numbers.
 */
export const DUSK = {
  // riseDeg was [-6, -8], the night's own start: between the sun about 2 and 6 degrees under, the day's air had
  // fallen and no ground had come in, and the whole frame went near black, darker than with the sun 8 under
  // (MEASURED by the map's seat on Now, built f94383b7: 4:42 AM, sun 7.95 under, sky low left 22, 29, 46, sea
  // 8, 12, 25; 5:00 AM, sun 5.23 under, 19, 19, 20 and 2, 3, 10; and by the small icons' seat in the film, frame
  // 1717, a black pane for a quarter second as the hour runs back through it). Civil twilight is the brightest of
  // the three (STATED: https://en.wikipedia.org/wiki/Twilight#Civil_twilight). So the ground comes in from just
  // under the Snow's and the Ice's own hour (1.78 under, which stands to the bit) and is whole by riseDeg[1]; over
  // holdDeg it is shown as the frame shows it at holdDeg (the share over the exposure's rise from there), so the
  // frame does not fall through a hole on the way to the dusk. From holdDeg down it is as it was. A first form
  // FITTED on the page; no measurement of a real twilight is behind the two heights.
  riseDeg: [-1.8, -5] as readonly [number, number], holdDeg: -8,
  fallDeg: [-10, -13.4] as readonly [number, number],
  most: 1,
  tint: [0.8, 0.95, 1.05] as readonly [number, number, number],
  low: 2, lowUp: 0.15, lowTight: 5,
  rose: [0.01, 0.0045, 0.01] as readonly [number, number, number],
  roseUp: 0.04, roseTight: 14,
} as const;

/**
 * LAB (the lead's D1661, Dec 14, 2026; D1530 B1): the night as it is SHOWN (a light's share times the exposure).
 * The exposure climbs until the sun is 18 under (EXPOSURE_CURVE), so on main the night's ground stands on 3.6 with
 * the sun 10 under, dips to 2.14 at 12 under, is 3.18 at 13.458 under and 6.0 from 18 under down, and the fills'
 * floor is shown by 2.4 at 6 under and by 6.0 at 18 under: the frame falls under its own settled night after dusk
 * and comes up again (MEASURED on main 304ddf4d, Snow on Desktop: the whole frame's mean 27.4 an hour after sunset,
 * 39.2 at +90 minutes, 42.3 at 10 PM).
 * meetDeg: between these two sun heights the night's ground, its light on the cloud and the fills' floor come in
 * to the level they are SHOWN at in the settled night (the exposure's first row), and keep it from the second down;
 * from the exposure's first row down nothing is changed, so the settled night stands to the bit. Where the dusk's
 * blue (DUSK.tint) colours the ground, the ground is entered over the share that tint leaves, so the level met is the
 * level seen. FITTED on the page (Snow on Desktop, every 5 minutes after sunset, the whole frame's mean: with -5 and
 * -8.3 it reads 58.7 at 5:25 PM, 51.8, 47.6, 46.2, 46.0, 44.2, 43.3, 42.9, 42.6, 42.5 at 6:10 PM and 42.3 at 6:30 PM,
 * where main reads 58.7, 51.2, 42.4, 34.5, 29.5, 28.6, 29.1, 27.4, 22.1, 26.0 and 39.2; with -5.4 and -8.5 it rose
 * again by 1.1 at 5:45 PM). No measurement of a real twilight is behind the two heights.
 * THE FALL (the lead's D1699 and D1700, Dec 14, 2026, LAB): the level met is not the settled night's at once (that
 * drew the settled grey night 35 minutes after sunset, where main still shows a deep blue dusk) but a course down to
 * it, and every kind follows it, the kinds whose picture stands at 10 PM too (D1700: no kind darker between sunset
 * and 10 PM than its settled night; with them left out Clear Night read 22.1 at 10 PM against 32.0 at 1 AM).
 * fallDeg: the sun's heights the fall runs between: Snow's sun 30 and 75 minutes after its sunset (Jan 15, 5:30 PM
 * and 6:15 PM by the kit's sun), so on the showcase day of June the same heights stand later after sunset.
 * course: the level the night's part is shown at against the settled night's, at nine even steps down the fall, and
 * 1 at its end. FITTED on the page so that the whole frame falls evenly (Snow on Desktop, the frame's mean every 5
 * minutes from +30 to +75: 52.3, 51.1, 50.0, 49.0, 47.8, 46.7, 45.6, 44.4, 43.4, 42.2). Its first number stands where
 * the settled night has come in by a fifth only; from the second on none is under 1.
 * sea: the same for the water's far lift and the floor of the light the sea throws up, FITTED so that the sea's
 * part of the frame falls evenly too (rows 62 to 98 in 100 of the same frames: 41.3, 41.1, 40.5, 40.2, 39.8, 39.3,
 * 38.9, 38.4, 38.0, 37.6). Under 1 because the dusk's own light is still on the water and the sea mirrors a sky
 * that stands over its settled level; with the sky's course on the sea it rose by 1.9 over the first ten minutes.
 * hue, hueKeep: the dusk's blue on the night's part, by channel (taken to a mean of 1, so the level is the
 * course's), whole at the fall's start and 1, 1, 1 at its end: its share is 1 less the fall's share to the power
 * hueKeep, so half way down three quarters of it stand. AUTHORED by eye against main's dusk 30 minutes after
 * sunset (blue over red of the whole frame 2.93 there).
 * courseByLayout (the lead's D1737, item 3): the course's own row on a layout whose frame holds less of the sky,
 * FITTED on that layout's frames of Snow (Jan 15, every 5 minutes after sunset) so that its whole frame falls
 * evenly down the same fall too; with the one row those frames stood level over the fall's first five minutes.
 * A layout with no row here follows `course`. First and last numbers are the one row's, so the fall begins and
 * ends on every layout as it did. The sea's row is one for all.
 * byKind (the lead's D1744 and D1790, LAB): a kind's own heights and rows where it has them. Snow's night comes in
 * straight (even: no curve) between its two heights, from just under where the air's hold begins, and follows its
 * own rows down the fall, each at even steps and ending on 1, 1 and nothing: course, the ground's level against the
 * settled night's; sea, the same for the water; hue, the share of the dusk's blue on the night's part (in place of
 * hueKeep's curve; none for Snow, whose ground comes in grey). FITTED on the Snow unit (Jan 15, Desktop, interface
 * text off, +30, +45, +65 and +80 minutes after sunset) so that four boxes (the sky's top, its middle at the sides,
 * the band over the horizon, the sea's middle at the sides) each fall evenly in hue, saturation and brightness from
 * what they show at +15 to what the settled night shows at +110, while the air's light is held to the even level
 * (AIR_HELD). With the night met late the blue stood and then went grey at the end (MEASURED, saturation of the
 * sky's top at +30, +45, +65, +80, +110: 0.85, 0.88, 0.87, 0.80, 0.66; of the band 0.69, 0.74, 0.74, 0.65, 0.32).
 * Snow's heights again, Dec 14, 2026 (the pane's refit, DECK_SHEET.duskByKind, LAB): the night comes in from 1.8
 * under (5:09 PM; the sun of Snow's own hour is 1.776 under and stays outside) and the rows end 14.65 under
 * (6:20 PM), where the frame stands at the settled night's level and stays on it down to the exposure's first row.
 * DECIDED so that the 5-minute step stays in the band of D1737 on the three sizes: with the pane the fall starts
 * at 57.05, 51.71, 51.32 (frame mean, text on, Desktop, iPad, iPhone) over the settled night's 42.29, 42.58, 43.14; ended 20.28 under the
 * step would be 0.73, 0.45, 0.41, ended 14.65 under it is 1.04, 0.64, 0.58. course and sea are the rows before, moved by the
 * sun's height to the new fall. The figures above this paragraph are of the heights before it.
 * Snow's hue row, Dec 14, 2026 (the lead's D1927, item 1 and term (d): "A snow dusk must still read blue there;
 * the level may differ from main, the hue may not go grey"; LAB). With no share (the row was nine zeros) the whole
 * sky's mean at +45 and +65 minutes was 27 51 79 (saturation 0.66) and 28 45 66 (0.58), against 22 53 85 (0.74)
 * on main a9d053c3 at +30 and the settled night's 27 38 54 (0.51). With the row 0, 0, 0.05, 0.15, 0.3, 0.35, 0.35,
 * 0.3, 0.15 it is 25 51 81 (0.69) and 26 45 68 (0.62); the frame's mean and the hero cloud's level do not move
 * with it (MEASURED, Desktop, interface off, the lab's draws). Drawn and dropped: 0, 0.15, 0.3, 0.4, 0.45, 0.45,
 * 0.4, 0.3, 0.15 (the sky's top stood at saturation 0.91 from +22 to +37, a plateau). LACKS: the sky's top stands
 * over an even fall of saturation, by up to 0.08 (0.82 for 0.74 at +60); DECIDED for the blue over the even line.
 * holdDeg (B1), with no kind: between these two heights the ground's share is held so that it is shown falling
 * evenly from what it shows at the first to what the night's own shows at the second.
 * The exposure curve and the stars are not touched: the stars come out by the night's own share, not the ground's.
 */
export const NIGHT_HELD = {
  meetDeg: [-5, -7.25] as readonly [number, number],
  fallDeg: [-5.45, -13.68] as readonly [number, number],
  course: [0.98, 1.073, 1.077, 1.17, 1.181, 1.159, 1.122, 1.075, 1.037] as readonly number[],
  courseByLayout: { ipad: [0.98, 1.01, 1.029, 1.125, 1.144, 1.132, 1.105, 1.067, 1.037], iphone: [0.98, 1.028, 1.038, 1.129, 1.143, 1.134, 1.105, 1.066, 1.037] } as Readonly<Record<string, readonly number[]>>,
  sea: [0.7, 0.573, 0.605, 0.663, 0.729, 0.78, 0.816, 0.899, 0.933] as readonly number[],
  byKind: {
    snow: { meetDeg: [-1.8, -5.45] as readonly [number, number], fallDeg: [-1.8, -14.65] as readonly [number, number], even: true, course: [0.19, 0.19, 0.2012, 0.4061, 0.8061, 0.9729, 1, 1, 1] as readonly number[], sea: [0.448, 0.448, 0.4489, 0.4648, 0.4959, 0.5461, 0.6054, 0.6713, 0.7469] as readonly number[], hue: [0, 0, 0.05, 0.15, 0.3, 0.35, 0.35, 0.3, 0.15] as readonly number[] },
  } as Readonly<Record<string, { readonly meetDeg: readonly [number, number]; readonly fallDeg: readonly [number, number]; readonly course: readonly number[]; readonly sea: readonly number[]; readonly even?: boolean; readonly hue?: readonly number[] }>>,
  hue: [0.74, 0.97, 1.2] as readonly [number, number, number],
  hueKeep: 2,
  holdDeg: [-10, -13.45] as readonly [number, number],
} as const;

/**
 * AIR_HELD (the lead's D1744, LAB): the air's own blue twilight kept through the fall after sunset, by kind, so the
 * frame goes down evenly in the dusk's own blue instead of main's cliff and trough (Snow on Desktop, whole-frame
 * mean every 5 minutes from +25 to +80 on main 304ddf4d: 58.7, 51.2, 42.4, 34.5, 29.5, 28.6, 29.1, 27.4, 22.1,
 * 26.0, 29.5, 33.2 against the settled night's 42.2).
 * A kind's row. deg: from the first height to the last the frame keeps a share of the air's light it shows at the
 * first: the fall begins where main's own 5-minute steps come under 1.2 (sun 2.9 under, +15 minutes in the Snow
 * unit) and ends 20.28 under (+110 minutes), DECIDED so that the Desktop step is 1.06, inside the band 0.5 to 1.2
 * of D1737 with room (ending at the exposure's first row, 18 under, it is 1.18). at, keep: the share by the sun's
 * height, straight between the named heights, 1 at the first of deg and 0 at the last. keepByLayout: a layout's
 * own row (its frame holds less sky). FITTED on the Snow unit (Jan 15, Denver; the heights are the sun's every
 * minute from 5:16 PM to 5:55 PM, while the night's ground comes in and the sea's share turns, and every 5 minutes
 * from 6:00 PM to 6:45 PM: with a height only every 5 minutes the frame stood up to 0.55 of a level off the even
 * course between them and took 0.76 of a level in the one minute to 5:45 PM, MEASURED on e28684f5, and with none
 * from 5:51 PM to 5:54 PM it stood 0.13 off there, MEASURED on 14d7922a; with these, and with the rows low and lit
 * below in, it stands within 0.05 on the three sizes), to an even fall of the whole-frame mean from
 * main's level at +15 to the settled night's at +110 (sheet "night meet lab (D1744) - the air held"). The night's ground comes
 * in straight for the kind and at its own level (NIGHT_HELD.byKind, the lead's D1790): the rows here are FITTED
 * again with it, on the three sizes. A kind with no row here keeps the twilight as it was, at every hour.
 * low, greyUp (the lead's D1839, LAB): the share of the held air's light, and of its low veil's, that is shown as
 * its own grey (the mean of its three, so the light's sum stands) on the horizon, by the sun's height: the row's
 * numbers at even steps down the kind's night's fall (NIGHT_HELD.byKind.fallDeg), the last from there on; the
 * share falls off with the sine of the height over the line, to 1/e at greyUp (about 1.7 degrees). With the air
 * held the band over the horizon stayed the bluest part and lost its blue last (MEASURED on the Snow unit,
 * Desktop, text off, saturation of the band at +30, +45, +65, +80 minutes after sunset: 0.69, 0.67, 0.61, 0.56
 * against an even fall's 0.64, 0.58, 0.50, 0.44 from +15's 0.71 to the settled night's 0.32). FITTED on those
 * frames with every share at 1 (0.30, 0.34, 0.33, 0.30) and at 0, by straight lines between; with the row the
 * band shows 0.64, 0.58, 0.51, 0.45 on Desktop, 0.64, 0.59, 0.51, 0.44 on iPad and 0.60, 0.57, 0.49, 0.43 on
 * iPhone (even 0.61, 0.56, 0.49, 0.43), and the sky's top, its middle and the sea's middle show what they did.
 * greyUp DECIDED of 0.03, 0.05 and 0.10: at 0.05 the sea's middle lost 0.05 to 0.08 of its saturation at +30
 * and at 0.10 the sky's middle lost 0.10; at 0.03 neither moved by more than 0.01.
 * lit (the lead's D1839, LAB): what the held air's light on the things of the scene (the fills from overhead and
 * from the horizon's ring; the sea's keeps its own) is shown by, at the same even steps down the fall and 1 at its
 * end. The fills are the greater of the day's and the night's, so with the air held for the frame alone the hero
 * cloud fell to the night's own lilac grey between +45 and +65 minutes after sunset (MEASURED, Desktop, text off,
 * its body at +30, +45, +65, +80: 95 136 183, 81 114 161, 80 97 139, 80 93 125, hue 211, 214, 223, 221, against
 * an even fall's 105 142 185, 100 132 173, 93 120 158, 88 110 146, hue 213, 215, 217, 219, from +15's 110 151 197
 * to the settled night's 78 91 122). AUTHORED on those frames from one draw at 1.4 throughout; with the row the
 * body shows 101 142 188, 85 127 175, 83 116 162, 81 105 150, hue 211, 211, 215, 218. Its red stays the night's:
 * the air's light has next to none.
 * litGrey (the lead's word of 4:22 PM MT, Dec 14, 2026, "not passed while the cloud's saturation hump stands",
 * LAB): the share by which that same light on the things is drawn toward its own grey (its luminance, so the
 * light's level stands), at the same even steps down the fall and 0 at its end. With lit alone the hero cloud
 * stood a brighter blue in the dusk than at sunset (MEASURED, Desktop, text off, saturation of its box at +15,
 * +30, +45, +65, +80, +110: 0.44, 0.47, 0.51, 0.48, 0.44, 0.36, against an even fall's 0.44, 0.43, 0.42, 0.40, 0.39,
 * 0.36). FITTED on four draws of the row; with it the box shows 0.44, 0.43, 0.40, 0.39, 0.39, 0.36 and its body
 * 105 140 182, 95 123 159, 86 110 142, 80 100 132 at +30 to +80. Where the greyed light falls under the night's
 * own, the night's own is what shows, so the cloud meets the settled night's colour without a step. The frame's
 * mean fell by up to 0.69 of a level with it, and the heights above are FITTED again with it in.
 * The rows again, Dec 14, 2026 (the pane's refit, DECK_SHEET.duskByKind, and the lead's D1839: "minutes 5:51 to
 * 5:54 PM need heights"; LAB). deg: 1.8 under (5:09 PM, just under the sun of Snow's own hour, which stays
 * outside) to 14.65 under (6:20 PM; why, at NIGHT_HELD.byKind). at: the sun's heights every minute from 5:10 PM to
 * 5:55 PM and at 6:00, 6:05, 6:10 and 6:15 PM. keep, keepByLayout: FITTED on the three sizes, text on, to the even
 * course from the frame's mean at 5:09 PM to the settled night's at 6:20 PM, with one bend: from 5:31 PM to
 * 5:34 PM the night's part is still under the day's fills (a change of NIGHT_HELD's course there moves no pixel,
 * MEASURED: frame mean the same to 0.001 at 5:28, 5:32, 5:33, 5:34 PM), those fall faster than the even line, and
 * the share here may not climb to make it up (the air's light never climbs after sunset). So the frame goes under
 * the line there, by 0.24 on Desktop (with a lead-in from 5:25 PM that keeps its 5-minute steps under 1.2), 0.29 on
 * iPad and 0.33 on iPhone, and comes back with no rise by 5:38 PM, 5:49 PM and 6:15 PM. On the lab's draws the
 * frame stands within 0.08 of that course on the three sizes. low, lit, litGrey: FITTED on Desktop, text off,
 * before the last rounds of keep; with these keeps the band's saturation stands within 0.02 of an even fall and
 * the hero cloud's within 0.03. low's last number is under the one before it, as fitted. LACKS: the hero cloud's
 * brightness stands under an even fall by up to 7.2 levels (at +45 minutes); its hue stands at 216 from +30 to
 * +55 minutes and reaches the night's 223 only at +80 (even: 219 at +55); lit rises to 4.75, a large number for a
 * stand-in.
 * The keeps again, Dec 14, 2026 (after the wide glow's light was cut for the type, LOW_GLOW.ownByKind.snow.wide;
 * LAB). The glow's mean in the ring fell with it, and the frame with the keeps as they were fell by up to 0.71 of
 * a level on Desktop, 0.57 on iPad and 0.52 on iPhone (5:22 to 5:25 PM; under 0.02 from 5:43 PM), and the level
 * at the start by 0.56, 0.43 and 0.39 (MEASURED, text on, the lab's draws). keep, keepByLayout: each number moved
 * by the difference of the two even courses less that fall, over the fit's own slope. The keeps got room under
 * the bend, so the bend is smaller: the frame goes under the even line by 0.08 on Desktop (5:32 to 5:34 PM), 0.19
 * on iPad (back by 5:49 PM) and 0.23 on iPhone (back by 6:20 PM, so its 5-minute steps stay over 0.5). On the
 * lab's draws at fourteen minutes from 5:26 to 5:50 PM the frame stands within 0.04 of that course on the three
 * sizes and no minute rises. With these keeps, Desktop, text off: the band's saturation within 0.02 of an even
 * fall, the hero cloud's within 0.03; LACKS as before: the hero cloud's brightness under an even fall by up to
 * 7.8 levels (at +45 minutes), its hue at 216 from +30 to +55 minutes (even: 219 at +55).
 * Every figure above this paragraph is of the rows before it.
 * The rows once more, Dec 14, 2026 (the lead's D1927: "the hero cloud reads lilac grey against its sky mid way",
 * terms (a) to (d); LAB). lowHue, litHue: the grey that the band (low) and the lit fills (litGrey) go toward, by
 * channel, sum 3 so the level is the plain grey's: a little less green, so what is greyed keeps the hue of the
 * even fall. lit was 1, 1.02, 1.1, 1.1, 1.45, 2, 2.7, 3.3, 4.75 and litGrey 0, 0.05, 0.16, 0.28, 0.38, 0.42, 0.5,
 * 0.54, 0.58. lit has 18 numbers now, one every 4 minutes: with nine the hero cloud's box stood at one level
 * from 5:28 to 5:35 PM, fell 12.4 levels in the next 7 minutes and stood again from 5:42 to 5:45 PM (MEASURED a
 * minute apart, with 1, 1.14, 1.27, 1.35, 1.6, 2.58, 3.17, 4, 5.5: under the even fall of its brightness by 2.8
 * at 5:26, over by 2.4 at 5:35, under by 5.0 at 5:42 PM), and no nine numbers on straight lines mend that without
 * a rise (drawn: the fifth number on raised, the box rose 3.2 levels from 5:42 to 5:46 PM). The row dips at its
 * sixth number, as FITTED: it is a stand-in that holds the box on the line, not a law of the light. Its seventh
 * number (5:33 PM) is a trade: at 1.3 the box stood on its line (drawn) and the frame would go 0.18 under the
 * even course from 5:32 to 5:34 PM (the fit's count: the share may not climb to make it up); 1.38 is DECIDED.
 * LACKS: from +72 to +78 the box is under the even fall (lit moves little there); lit rises to 6.5.
 * at: two heights more, 5:57 and 5:58 PM (the frame stood 0.10 over the course there). keep, keepByLayout: FITTED
 * again with these rows in, text on, three sizes, to the even course with no bend; the course starts 0.11, 0.11
 * and 0.10 of a level lower (Desktop, iPad, iPhone: the streak's light, cut at LOW_GLOW, shows at 5:09 PM).
 * Written to three decimals (bytes), and where the course asks the share to stand or climb (5:31 to 5:34 PM,
 * see above) it goes down by the least step, in a fourth decimal: there the frame runs under the course
 * (MEASURED on the build of aef4d712 at 5:34 PM: Desktop 0.02, iPad 0.09, iPhone 0.14 of a level), and on iPad and iPhone the
 * share comes back to the course over 5:35 and 5:36 PM, not in one minute, so that no minute rises.
 * One step more from that build's frames, every minute of the three sizes: 6:10 and 6:15 PM on iPad and iPhone
 * (the frame stood 0.09 under and 0.06, 0.20 over the course there) and single minutes 0.04 or more off it.
 * The exposure curve, the stars and the Moon are not touched.
 */
export const AIR_HELD = {
  byKind: {
    snow: {
      deg: [-1.8, -14.65] as readonly [number, number],
      at: [-1.91, -2.09, -2.26, -2.44, -2.61, -2.79, -2.96, -3.14, -3.32, -3.49, -3.67, -3.85, -4.03, -4.2, -4.38, -4.56, -4.74, -4.92, -5.09, -5.27, -5.45, -5.63, -5.81, -5.99, -6.17, -6.35, -6.53, -6.71, -6.89, -7.07, -7.25, -7.43, -7.61, -7.79, -7.98, -8.16, -8.34, -8.52, -8.7, -8.89, -9.07, -9.25, -9.43, -9.62, -9.8, -9.98, -10.35, -10.53, -10.9, -11.83, -12.75, -13.68] as readonly number[],
      keep: [0.993, 0.973, 0.948, 0.921, 0.895, 0.869, 0.844, 0.819, 0.785, 0.753, 0.718, 0.685, 0.653, 0.627, 0.604, 0.584, 0.57, 0.564, 0.563, 0.561, 0.56, 0.559, 0.5589, 0.5588, 0.5583, 0.55, 0.523, 0.495, 0.463, 0.427, 0.394, 0.361, 0.336, 0.316, 0.296, 0.276, 0.257, 0.237, 0.218, 0.198, 0.187, 0.179, 0.173, 0.165, 0.157, 0.149, 0.133, 0.127, 0.116, 0.093, 0.07, 0.046] as readonly number[],
      keepByLayout: {
        ipad: [0.994, 0.973, 0.95, 0.924, 0.897, 0.869, 0.845, 0.818, 0.781, 0.747, 0.71, 0.675, 0.643, 0.614, 0.591, 0.57, 0.556, 0.55, 0.5499, 0.549, 0.5489, 0.5488, 0.5487, 0.5486, 0.5485, 0.5415, 0.5125, 0.483, 0.448, 0.412, 0.379, 0.344, 0.32, 0.301, 0.28, 0.261, 0.243, 0.224, 0.205, 0.186, 0.176, 0.169, 0.163, 0.156, 0.149, 0.142, 0.127, 0.122, 0.112, 0.092, 0.071, 0.045],
        iphone: [0.994, 0.974, 0.951, 0.927, 0.9, 0.872, 0.848, 0.82, 0.787, 0.753, 0.717, 0.683, 0.65, 0.623, 0.598, 0.579, 0.565, 0.559, 0.5589, 0.5588, 0.5587, 0.5586, 0.5585, 0.5584, 0.5583, 0.5528, 0.5247, 0.4967, 0.464, 0.428, 0.392, 0.358, 0.332, 0.314, 0.293, 0.273, 0.255, 0.235, 0.216, 0.197, 0.186, 0.179, 0.173, 0.165, 0.157, 0.15, 0.136, 0.13, 0.12, 0.098, 0.076, 0.049],
      } as Readonly<Record<string, readonly number[]>>,
      low: [0, 0.03, 0.15, 0.28, 0.43, 0.6, 0.7, 0.74, 0.66] as readonly number[],
      lit: [1, 1.07, 1.13, 1.27, 1.39, 1.36, 1.38, 1.43, 1.93, 2.36, 3.01, 3.36, 3.93, 4.39, 4.87, 5.58, 6.5, 6.5] as readonly number[],
      litGrey: [0, 0.05, 0.16, 0.28, 0.37, 0.4, 0.47, 0.52, 0.58] as readonly number[],
    },
  } as Readonly<Record<string, { readonly deg: readonly [number, number]; readonly at: readonly number[]; readonly keep: readonly number[]; readonly keepByLayout: Readonly<Record<string, readonly number[]>>; readonly low?: readonly number[]; readonly lit?: readonly number[]; readonly litGrey?: readonly number[] }>>,
  greyUp: 0.03,
  lowHue: [1.06, 0.88, 1.06] as readonly [number, number, number],
  litHue: [1.04, 0.92, 1.04] as readonly [number, number, number],
} as const;

/**
 * The low sun's colour in the open sky, a FIRST FORM (the lead's fault of 4:41 PM MT, Dec 11, 2026: "no dusk colour 22
 * minutes before sunset on live Denver"). AUTHORED, not physics, as the low glow of D148 is: with the sun 3.5 degrees
 * up the model's one scatter draws a level violet blue from the top of the frame to a thin rose line (MEASURED on
 * main 330aee1a in capture, Sunny, Partly cloudy and Cloudy at 8:08 PM of the showcase day, sunset 8:30 PM), where a
 * real sky has a warm band all round the horizon and gold toward the sun
 * (https://en.wikipedia.org/wiki/Sunset#Colors : "sunset colors are typically more brilliant than sunrise colors",
 * the low sun's light having lost its blue on the long way through the air). It only adds.
 * byKind: how much of it a kind has: the kinds of open sky whole, the broken ones less, a shut deck a little; a kind
 * with a fitted low hour of its own (rainbow, hot, snow, ice) and the kinds whose weather is the air have none, so
 * every approved frame stands to the bit (their test times stand outside sunDeg or their kind is not named).
 * sunDeg: the sun's heights between which it comes in and between which it goes again: whole from 1 degree to 3
 * over the line, gone 6 under (where DUSK's blue hour begins) and 12 over. It is already less with the sun on the
 * line and under it: whole there, 3 words of Desktop's readings stood under 3 to 1 at 5:20 AM (MEASURED by the
 * type's judge, lowest 2.88; the frame's ground is brighter in the dawn than the light's own level allows for). ring, ringUpDeg: the light all round the horizon by
 * channel in the sky's own measure and the height over which it falls to 1/e. bell, bellDeg: the light on the line at
 * the sun's own bearing, and its measures along the horizon and up by channel, degrees: the red stands highest, so
 * the glow is gold on the line and rose over it. hid: the share of it the sky's cloud on the line of sight hides.
 * levelDeg: the sun's height at which the lights above are what the frame shows; under it the frame's exposure rises
 * (EXPOSURE_CURVE) and the light is lessened by as much, so the band is no brighter after sunset than before it
 * (MEASURED on the first try: twice as bright at 8:45 PM as at 8:08 PM, the words on it at risk).
 * All FITTED by eye on Desktop Now; no measurement of a real sky is behind the numbers. The red's measure up is
 * kept near the green's: at 11 and at 8 the sky over the band was a dark red at 8:45 PM and 9:00 PM, where main's
 * is a plain navy (SEEN, Dec 11, 2026), the red alone standing on a dark ground.
 * The green is held low, so the band is a deep orange and not a pale peach: MEASURED by the type's judge on Desktop
 * with the green at 0.42 of the bell, 6 words of the readings stood under 3 to 1 at 5:50 AM (the sun's bearing is
 * behind them in the morning; lowest 2.68, main's 4.93) and "in" at 3.00 at 8:25 PM.
 * takes: the low sun's light has lost its blue on the long way through the low air, so where it lies the air's own
 * light is the less and not only overlaid: the air's light under it falls by this share of the warm light's own
 * brightness (luma: Rec. 709's weights, https://www.itu.int/rec/R-REC-BT.709), never under nothing. The band is
 * then a colour and hardly a brightening. FITTED by eye and by the type's judge: with nothing taken, 6 words of
 * Desktop's readings stood under 3 to 1 at 5:35 AM (MEASURED, lowest 2.62; main's 4.2), the sun's bearing being
 * behind them in the morning; with 0.8 taken the lowest was 3.06, with the whole 3.19 (bell then 0.66, 0.21, 0.046;
 * it stands a fourteenth lower since, for the margin). SEEN at 8:08 PM: with nothing taken the band was a dusty
 * rose, with the whole it is orange on the line and rose over it.
 */
export const LOW_SUN = {
  byKind: { sunny: 1, windy: 1, cold: 1, partly_cloudy: 1, showers: 0.8, cloudy: 0.4, clear_night: 1, stars: 1, full_moon: 1, partly_cloudy_night: 1, northern_lights: 1 } as Readonly<Record<string, number>>,
  sunDeg: [-6, 1, 3, 12] as readonly [number, number, number, number],
  ring: [0.156, 0.057, 0.028] as readonly [number, number, number], ringUpDeg: 4,
  bell: [0.61, 0.195, 0.043] as readonly [number, number, number], bellDeg: [45, 7, 5.5, 4.5] as readonly [number, number, number, number],
  hid: 0.6, levelDeg: 3.5,
  takes: 1, luma: [0.2126, 0.7152, 0.0722] as readonly [number, number, number],
} as const;

/**
 * The warm light in the middle of a kind's sky (a FIRST FORM, Dec 12, 2026). Found on main 98f95558 beside the
 * approved Showcase Hot: the picture's middle is a blown gold, a third of the frame wide, that falls to amber at the
 * sides and to a dark brown at the top corners; ours was one even amber from side to side (the lack named in
 * DECK_WALL's notes: "Hot's middle a dark amber for the picture's blown gold"). The picture paints the kind's sun
 * where its sculpture stands, and round it the aureole: the air's larger grains throw the sun's light forward in a
 * narrow lobe, so the sky is brightest next to the sun and falls away with the angle from it
 * (https://en.wikipedia.org/wiki/Mie_scattering). AUTHORED, a painted light of the approved picture as LOW_GLOW is,
 * not reckoned from a grain size and not at the model's own sun (which at Hot's hour stands outside the frame): two
 * bells round its place, a core and a wide one, that only add. Each is taller than wide, as the picture's light is
 * (a column from the sea's line to over the sculpture), and the page asks for it too: its soft shade begins beside
 * the showcase, and a round light as tall as this one lay under the shade's rim, where the shade held the sky level
 * and the light's flank ended on an arc the eye could follow (trials of Dec 12, 2026, read on the Desktop page).
 * byKind: light, the wide bell's light by channel in the sky's own measure; atDeg and upDeg, its place in degrees
 * right of the frame's rest heading and over the line (it stays in the world when the camera turns); sunDeg, the
 * sun's four heights it stands between: none at or under the first, whole from the second to the third, none at or
 * over the fourth. Hot's upper two are its amber's own (DECK_WALL's row), so the two come together as the sun falls;
 * its lower two stand over the line: with the amber's own (-6, 0) the gold stood whole in the violet dusk of 8:30 PM
 * and of the dawn of 5:30 AM, a cream lamp in a cold sky (MEASURED on 2e11e72b, Desktop Now with the page off).
 * behind: the sun's bearing from the camera's rest heading, as the cosine's negative (1 straight behind, -1 straight
 * before), between which it comes: none at or under the first, whole at or over the second. The picture's hour is the
 * evening, when the model's sun stands behind the camera; in the morning the sun itself stands before the camera and
 * lights the frame (DECK_WALL: "a red morning where the sun stands before the camera"), and a painted light beside
 * it was a second sun (the same reading, 7:00 AM). A kind not named has 0, 0, 0 and its sky is as it was to the bit.
 * core: the core's light as a multiple of the wide bell's, by channel. coreDeg, wideDeg: each bell's two measures in
 * degrees, along the line and up from it, at which it has fallen to 1/e (exp(-((az / across)^2 + (el / up)^2)), az
 * and el the degrees from its place along the line and in height).
 * levelDeg: the sun's height at which the light is what the frame shows; under it the frame's exposure rises
 * (EXPOSURE_CURVE) and the light is lessened by as much, as LOW_SUN's is. hid: the share of it the sky's cloud on
 * the line of sight hides. byLayout: a layout's own share of the whole, where the type's judge asks for it. iPhone
 * has none of it: the hour ring's labels stand round the showcase there, and at 8:00 PM with a share of 0.3 the
 * judge read two of them under 3 to 1 ("9 PM" 2.44, "11 PM" 2.65) where main read one ("9 PM" 2.75; "11 PM" 3.12;
 * MEASURED on fd759a1c and on main 144dc33d, tests/standin-type-at.mjs), so its sky is as it was to the bit.
 * It is in the seen sky alone: the panorama is not handed the uniforms, so no mirror and no light takes it (the
 * sea's road of light is the water's own). The tight glare round the ball stays the world's.
 * near: THE LIGHT IN A CLOSE VIEW (the film's fault of Dec 13, 2026, Preview 16 on main 35741145, film frame 5004,
 * shot 11, Hot's close-up on Desktop: "a pale shaft of light stands from the sun sculpture straight down to the
 * sea"). The light is a direction of the sky and the close view is the camera come nearer along its sight
 * (src/scenes/now/closeup.ts): the sculpture grew about 2.2 times in the frame and rose in it, and the light stayed
 * the size and at the height it has at rest, a narrow tall bell from the sculpture's foot to the sea. So with the
 * camera nearer than a rest it is the sculpture's light and not the far sky's: its place is the point of the stage
 * it stands over at rest (over the showcase, as high as the light's direction is over the line from Desktop Now's
 * rest camera, `camera.now.desktop` of config/showcase.json), seen from where the camera now is, and its measures
 * grow as the showcase does, by rest distance over the camera's distance. `near` is the two values of that ratio
 * between which the close form comes in (smooth, none at or under the first, whole at or over the second). The
 * first stands over every rest camera of config/showcase.json measured by Desktop Now's distance (the nearest is
 * Storm on Desktop, 1.41 / 1.06 = 1.33; Tonight on Desktop 1.08; every iPad and iPhone rest under 1), so at every
 * rest of every screen and layout the light is as authored to the bit; Hot's close view stands at about 2.2.
 */
export const SUN_GLOW = {
  byKind: { hot: { light: [1.2, 0.55, 0.12], atDeg: 0, upDeg: 6, sunDeg: [1, 6, 12, 20] } } as Readonly<Record<string, { light: readonly [number, number, number]; atDeg: number; upDeg: number; sunDeg: readonly [number, number, number, number] }>>,
  core: [1.2, 1.25, 1.2] as readonly [number, number, number],
  coreDeg: [6, 7.5] as readonly [number, number], wideDeg: [10.5, 13] as readonly [number, number],
  levelDeg: 11.9, hid: 0.5,
  behind: [-0.2, 0.2] as readonly [number, number],
  byLayout: { ipad: 0.3, iphone: 0 } as Readonly<Record<string, number>>,
  near: [1.4, 1.9] as readonly [number, number],
} as const;

/**
 * The deck that is shut all round. Only `rainbow`'s deck was fitted: its shower's field ends toward the sun
 * (DECK.fieldEdgeKm), the west being open at its hour, and its bank keeps gaps. A storm's deck has no open side:
 * in the kinds named here the field has no edge, the sheet is thick everywhere and stands to the horizon (fault 110:
 * with the rainbow's open edge the clear twilight air showed under the deck on the sun's side of `thunderstorm`, a
 * saturated blue band over the line that the approved Showcase Thunderstorm does not have).
 * `snow` and `ice` are named too (the lead's order of 4:53 PM MT, Dec 6, 2026): the sheet a steady snow or freezing
 * rain falls from stands all round, and with the open edge the clear twilight air stood on the sun's side of their
 * frames, darker than the sheet. By day and by night they take the shut deck as the storm has it; neither is
 * fitted to a picture of theirs, since their pictures are of the twilight.
 * By night a shut deck is seen by the ground's light on its under side, and that under side is not level: it hangs
 * in heaped masses, and a low sight line meets their sides, not a flat sheet. So the under side's light is read on a
 * chart of bearing by the logarithm of the height over the line (chart.floor is added to the height's sine before the
 * logarithm): a mass keeps its width in bearing at every height, grows taller with the height and flattens toward
 * the line into long layers, and no hair line stands on the horizon. Three reads of the one field are summed into
 * the heap: the masses (mass.turns tiles round the horizon, mass.tall times as dense in height as in bearing), the
 * round puffs that heap on them (puff, the field's cell noise) and the fine break of their edges (fine); share is
 * each one's part. edge: the heap's values between which a mass comes out of the dark hollows. under: the under
 * side is lit, since the light comes from the ground and the line: the heap is read once more under.step higher on
 * the chart and a mass is brighter by under.gain times the rise, up to under.most times its own light. Overhead
 * (overhead[0] to overhead[1] of the height's sine) the base is seen flat on and the field is read on the base
 * itself with tile reliefKm. core: the storm's own core stands overhead, thickest and darkest: from core.from to
 * core.to of the height's sine the masses' light falls to core.share.
 * side (the lead's ruling of Dec 6, 2026, 7:09 AM MT: the picture's left and right is the storm's own shape, not the
 * sun's place): the deck thins toward the frame's left and its core, the thick raining side, stands toward the
 * right. coreDeg: the core's bearing in the frame, degrees to the right of the camera's heading. across: the cosine
 * of the bearing from the core between which the deck goes from its thin side to its thick one. thinLow, thinHigh,
 * coreLow, coreHigh: what the under side's light is multiplied by on each side, at the line and high up, colour by
 * colour; lowUp: the height's sine over which the line's value falls to the high one. heap: what is added to the
 * heap on the thin side and on the core's, so the lit masses stand larger where the deck is thin and the hollows
 * wider where it is thick. The thin side's low light is
 * the night's own, paler and greyer where less cloud stands before it: no warm colour and no glow, and no sun is
 * claimed. veil: toward the line the sight line runs long under the deck through its rain and haze, which closes the
 * hollows: at the line veil.most of the way to the masses' light, none from veil.top of the height's sine up.
 * swing: MOTION 2.3, the cloud billows by a stream that returns each loop and does not drift: the field's third
 * coordinate swings by swing.mass (the masses and puffs) and swing.fine (the fine break, a quarter of a loop apart)
 * of a tile either way, once a loop, so edges and inner shading change and every mass stays where it is.
 * dark, light: the under side's light in the hollows and on the masses that hang lowest, as shares of the even
 * deck's (NIGHT.cloudLit times the ground's mean), colour by colour.
 * FITTED by eye and by measure to the approved Showcase Thunderstorm (kit/sheets/thunderstorm.md 4.6, the keeper's
 * measure of the picture by side); no measurement of a storm's deck is claimed, and the green of its light is the
 * picture's. A STAND-IN for the marched layer's own form (STAND_IN_NOTES, the sky's cloud).
 */
/**
 * The sun through the deck's sheet, by kind (the lead's order of 2:20 PM MT, Dec 6, 2026: every deck kind stood far
 * darker than its picture at noon). The deck was fitted for `rainbow` at a low sun, where its under side has the
 * sky's light alone; with the sun high that left the under side at a share of the clear zenith's blue (0.043 in the
 * scene's measure with the sun 73.5 degrees up, MEASURED by air.ts) while the sun on a level face stood at 1.63, so
 * cloudy, rain, showers, partly cloudy and heavy rain were one navy night at midday.
 * The term: of the sun where it meets the layer (uSunBand) a sheet of optical depth d passes
 * 1 / (1 + (1 - g) d / (2 mu0)) in all, mu0 the sine of the sun's height and g DECK.dropAsymmetry (the two-stream law
 * of a layer that scatters and does not absorb, STATED: Bohren, Am. J. Phys. 55, 524 (1987),
 * https://doi.org/10.1119/1.15109 ; the slant form as in air.ts hazeOwnLight); it falls on a level face as mu0 and
 * the under side throws it evenly (1 / pi). It dies with the low sun (mu0 times a pass that falls with the slant).
 * depthByKind: the sheet's optical depth. The classes are STATED (the ISCCP classes as given in
 * https://onlinelibrary.wiley.com/doi/full/10.1029/2006GL026004 : cumulus under 3.6, stratocumulus and altostratus
 * 3.6 to 23, stratus, nimbostratus and deep convection over 23, the scale ending at 379); inside its class each
 * number is FITTED to the upper sky of the kind's approved picture at the kind's own hour (seen light, the median of
 * the picture's outer eighths over the horizon: see the report of the head).
 * A kind not named has no term and is as it was to the bit: `rainbow` keeps its fit (its look is taken only for a
 * named fault); thunderstorm, tornado and hurricane stand at or over their pictures' upper sky already; snow and ice
 * have the sun under the horizon at their own hour, where the term is nothing, and their day is the row's (dayByKind);
 * the kinds whose weather is the air (fog, haze, smoke, dust) have their own many-times light.
 * shareByKind: how much of the deck a kind has, 0 to 1 (1 where not named): a kind of broken cloud shows the clear
 * air between, and its approved picture is a clear blue day with fair-weather cloud (the cumulus class, so the
 * class's top depth). The share is the layer's seen straight up; on a line of sight at the sine s over the horizon
 * the gaps are crossed 1 / s times, so the share seen is 1 - (1 - share) to the power 1 / s (independent gaps on
 * the way, the law of a random broken layer), which is why the cloud of a fair day stands as a bank at the horizon
 * under an open blue. slantLeast: the sine under which the way is taken no longer; 0.03, so the wash is a soft
 * pale haze over the lowest two degrees and no white line on the sea's edge (the lead's ruling of 7:00 PM MT,
 * Dec 6, 2026: the pictures have a soft pale haze low, no line; at 0.004 the wash closed to a hard band there).
 * Both numbers are AUTHORED for the plain form, not the true ones: the form is an even wash of the one deck over the
 * clear sky, and a wash cannot be a white bank at the line and a clean blue over it with the true numbers (a base at
 * DECK.baseKm over a round earth of 6371 km gives a least sine near 0.022 and with it a share near 0.02, which greyed
 * the top of the frame by 60 levels of red of 255 against approved Partly Cloudy, MEASURED on a trial). They are
 * fitted so the wash is under one hundredth at the top of the frame and over a half at the line (at twice the share
 * the sea under the line stood at 2.2 times the picture's and the blue was greyer, MEASURED on a trial). Until the cloud
 * stands as separate bodies (the cover is worked into the program as a number today).
 * duskByKind: the sheet at twilight (the lead's order of 4:53 PM MT, Dec 6, 2026: snow and ice stood a deep royal
 * blue at their own hour, the sun 1.8 degrees under the horizon, where their pictures are steel blue). With the sun
 * on or under the horizon the sheet is lit by the sky over it; the program had that as DECK.throughShare of the
 * clear zenith's light. A kind named here has, by channel, this many times the clear zenith's light more on every
 * under side of the layer alike (the sheet's and the masses' under it, so no mass stands dark against the sheet)
 * and in the air under it. A STAND-IN, named as one: the shares are over 1, which no sheet passes. This model's twilight
 * air (one scattering and the ozone) is that much darker and bluer than the pictures' twilight, whose light has
 * been scattered many times; until the twilight air has that light of its own, the sheet carries it. FITTED: the
 * scene light the frame's own tone curve and grade need at the hour's exposure to show the median of the picture's
 * outer eighths over the horizon (snow 0.0106, 0.0305, 0.0848; ice 0.0148, 0.0349, 0.0816), over the clear zenith's
 * 0.00143, 0.00253, 0.02356 there (air.ts skyAir), brought down by what the air under the sheet adds toward the
 * line (the fourth trial's whole sky stood over the pictures' by a tenth to a fifth by channel, MEASURED). It
 * follows the zenith's light down into the night.
 * Snow's row again, Dec 14, 2026 (the lead's D1790 (5), "fit the 7:10 AM pane toward the picture", LAB). FITTED
 * on Desktop, interface text off, at 7:10 AM against the approved Snow picture in 24 boxes, together with the wide
 * glow's light and measures (LOW_GLOW.ownByKind.snow.wide, LOW_GLOW.wideDeg). The row was 5.6, 8.2, 1.7. The
 * weighted rms of the 24 boxes fell from 15.77 to 6.61 levels of 255 (the sky's top right 17 60 101 before, 4 42 81
 * now, the picture's 6 37 77), and the frame no longer stands brighter after its own hour than at 9:00 AM (frame
 * mean at 7:19, 7:40, 8:10, 9:00 AM: 112.0, 108.4, 99.5, 102.9 before; 98.2, 98.1, 99.4, 102.9 now). MEASURED.
 * The row acts at dusk as at dawn, so the evening starts lower with it (frame mean at 5:15 PM, text on, Desktop
 * 50.76 with the air's hold as it was, against 62.29 before): the hold begins higher and its rows are fitted again
 * (AIR_HELD, NIGHT_HELD.byKind). FITTED on Desktop's picture alone: there is no approved Snow for iPad or iPhone.
 * dayByKind, dayByDeg (fault 349, the lead's rulings of 12:46 PM and 1:11 PM MT, Dec 9, 2026: Snow drew its noon
 * darker than its dawn, a near black sky, since the row went out by 6 degrees of sun and no depth was named for the
 * day; "the sheet keeps its dawn colour into the day"). The row stays the sheet's light at every hour. The clear
 * zenith over it loses its blue as the sun climbs (this model's exposed zenith, thousandths: 5.8, 10.2, 94.9 with the
 * sun on the horizon; 5.6, 10.9, 29.0 at 14.9 degrees; 7.4, 14.3, 32.8 at 29.2), so the dawn's shares would turn the
 * sheet green and then grey (MEASURED on a trial: 71, 87, 79 at 9:00). The shares therefore turn, by a smooth step
 * of the sun's height from 0 to dayByDeg, from the dawn's set to the kind's day set; with the sun on or under the
 * horizon nothing moves, to the bit. AUTHORED and FITTED, a STAND-IN as the row is: snow's set so that the open sky
 * reads blue over green over red with blue at least 1.3 times green from 8:00 to 14:00 on Jan 15 (MEASURED 1.72,
 * 1.51, 1.38, 1.42) and no hour's frame is darker than the dawn's; ice's set lower, at the level where the judge of
 * the type (tests/standin-type.mjs) counts no word under 3 to 1 on the noon sky on the three sizes (at 4.3, 4.7,
 * 4.6 it counted three at 2.95 to 2.98). No depth is named for these two: the white sun through the sheet greyed
 * the noon (MEASURED on a trial at depth 60: blue 1.25 times green).
 * underByKind, underDeg (Dec 12, 2026; a FIRST FORM, film shot 15): a kind's set with the sun UNDER the horizon,
 * where its picture's hour stands. At ice's dawn set its sheet stood a dark navy at its own hour, the sun 1.8
 * degrees under, where the approved Showcase Freezing Rain and Sleet is steel blue (MEASURED, Desktop Now with the
 * page off, the outer fifths: rows 18 to 42 % ours 14, 46, 78, the picture 30, 68, 104; rows 3 to 15 % ours 8, 40,
 * 70, the picture 52, 91, 128; the relief's hollows of Dec 11 had taken the sheet down). The shares turn from the
 * dawn's set to this one by a smooth step of the sun's height from underDeg[0] to underDeg[1], so the set on the
 * horizon and the whole day are as they were, to the bit. underDeg[0] stands 0.9 degrees under and not on the
 * horizon: the clear zenith's light climbs fast in those minutes, and with the step begun on the horizon the sheet
 * at 7:15 AM stood paler than main's and took four words of the page under 3 to 1 (MEASURED by the type's judge,
 * Desktop "mph" 2.69 against main's 3.33, iPad "8 AM" 2.88 against 3.28). Why not the dawn's set itself: raised whole it made the
 * sunrise a pale swell (MEASURED on a trial: 93, 134, 159 at 7:30 AM, sky rows 8 to 45 %, and 39, 71, 121 at 8:15)
 * and the day fell under 0.45 of the horizon's light (tests/sky-day-light.test.ts, fault 349). FITTED on the
 * picture's rows: at 16.8, 18.8, 3.35 they read 36, 70, 102 and 30, 63, 94. No higher: the type's judge has its
 * lowest words at 3.22 (Desktop "mph") and 3.20 (iPad "8 AM") to 1 there, none under 3 on the three sizes
 * (MEASURED). LACKS: the picture is palest at its top, ours darkest there. A STAND-IN as the row is.
 * seenByKind: what a kind's sheet is multiplied by, by channel, where it is SEEN (the sharp sky, the panorama and so
 * the sea's mirror), 1, 1, 1 where not named; the light that falls on the bodies and the sea is the sheet's own and
 * does not take it. AUTHORED and named as such, not physics, as the clear day's blue is (CLEAR_DAY): the approved
 * pictures' overcast is a BLUE grey where a thick sheet's own light is a neutral grey (the lead's order of 4:53 PM
 * MT, Dec 6, 2026: approved Cloudy 151, 167, 186 against 92, 93, 96; approved Rain 102, 127, 149 against 90, 91,
 * 95), and approved Heavy Rain is the darkest sky of the set (21, 40, 59 at its top where ours stood at 65, 73, 85).
 * FITTED to each picture's sky at six spots clear of its showcase (see the report of the head).
 * haze (a first form, Dec 12, 2026): approved Showcase Haze is a warm tan air where this haze's own many-times light
 * is a cold flat grey (a water haze scatters every colour alike; a summer haze over land carries dust and smoke that
 * swallow the blue, STATED: https://en.wikipedia.org/wiki/Haze ). FITTED to the picture's hue, not its level: the
 * picture's sky at the outer fifths, rows 18 to 42 % of its height, reads 154, 152, 130, so red 1.01 and blue 0.86
 * of its green; ours stood 108, 111, 110 there and 110, 112, 111 over rows 8 to 45 % (0.98 and 0.99, MEASURED on
 * d4e6a24d, Desktop Now with the page off); with the row 116, 111, 95 at a red of 1.12 (1.05 and 0.86), the red then
 * set to 1.09. The level is left: the picture is 40 levels lighter, and the type stands on this sky. The sea's own
 * light does not take the row, so the sea stays a colder grey than the picture's.
 * blizzard (the lead's ruling of 7:57 AM MT, Dec 10, 2026): approved Showcase Blizzard is a deep blue storm by day
 * where the sheet's own light at its depth is a flat slate. FITTED to the picture's two upper corners (boxes of 176
 * by 40 px at rows 55 to 95 of 792, Desktop, interface off): the picture 11, 38, 62 and 13, 42, 68; before the row
 * 39, 43, 52 and 42, 45, 55; with it 11, 43, 68 and 16, 45, 71. By night the sheet has no light and the row moves
 * nothing. LACKS: the picture's paler middle (DECK_WALL's row is a part of it), its white low haze and its slanting
 * streaks of light; from the late afternoon to the end of twilight the storm was already a blue with no red in it
 * before this row, and the row deepens that blue.
 * tornado (a FIRST FORM, Dec 12, 2026, film shot 18): approved Showcase Tornado is a green black deck where the
 * sheet's own light is navy. AUTHORED to the picture; that a very deep storm's under side reads green late in the
 * day is STATED ( https://www.accuweather.com/en/severe-weather/does-a-green-sky-mean-a-tornado-is-coming/1777661 ).
 * The picture's sky at its outer fifths reads 8, 20, 20 and 9, 21, 21 of 255 at 8 to 12 % of its height and 8, 19, 20
 * and 14, 29, 30 at 28 to 32 %; ours stood 1, 7, 20 and 1, 6, 19, then 9, 18, 32 and 2, 10, 25 (MEASURED on
 * b85928e4, Desktop Now with the page off, the kind's own hour); with the row 12, 20, 23 and 11, 19, 22 at 2.6, 2.2,
 * 1.15 (a trial), the red and the blue then set lower. The band over the line (DECK_RELIEF's row) is divided by the
 * row, so its level stands, and is less red: the picture's gap is a green cream (201, 198, 173 at its right), ours
 * stood a tan (194, 170, 136 at its left). By night the sheet has no light and the row moves a level of 1 of 255 in
 * a few points at most (MEASURED at 11:00 PM). LACKS: the picture's deck is paler toward the gap at the right and
 * rolled in shelves; ours is one green black with small puffs, and at 8:30 PM the row greys the navy it had.
 */
export const DECK_SHEET = {
  depthByKind: { cloudy: 42, rain: 47, heavy_rain: 379, blizzard: 135, partly_cloudy: 3.6, showers: 3.6 } as Readonly<Record<string, number>>,
  shareByKind: { partly_cloudy: 0.004, showers: 0.004 } as Readonly<Record<string, number>>,
  // highByKind (Dec 12, 2026; the named fault of D701 and D766: with the lilac bar gone the rain-with-rainbow day at
  // 1:00 and 3:00 PM is one flat dark navy under a sun 73.7 degrees up, the night at midday that every other deck
  // kind had before it was given a depth). A kind FITTED at a low sun keeps that fit: at its own hour its sheet has
  // no sun through it, to the bit, and it takes the sheet of the kind named in `as` (that kind's depth, its seen
  // colour and its relief with the band: depthByKind, seenByKind, DECK_RELIEF.byKind; not its lit masses, see below) as the sun
  // climbs between the two heights of sunDeg: none of it under the first, the whole of it over the second.
  // rainbow: the heights are LOW_GLOW.sunDeg's own, so the day's light comes through the sheet as the low sun's glow
  // leaves; its sheet by day is `rain`'s, the one raining sheet with a picture of its day (approved Rain), since no
  // picture of this kind under a high sun exists. Why the relief too: with the depth and the colour alone the sheet
  // stood flat and pale (Desktop Now at 1:00 PM 115, 140, 167 at x300 y330 of 1408 by 792 where Rain has 69, 92,
  // 119) and the type's judge named 11 words of Desktop Now under 3 to 1, lowest "in" at 2.28 (MEASURED on a
  // trial), where the Rain kind at the same hour has none under 3.
  // No lit masses: they keep off the type only in a frame with a soft shade (config look.shade.kinds), and a kind
  // named here has none: with Rain's lit 2.4 a mass stood behind the Desktop readings ("Gusts 17" 2.12 and "mph"
  // 2.46 to 1, MEASURED on a third trial; 3.24 and 3.56 without). LACKS: the day sheet's bright masses.
  // The bank's far feet: by the same share the bank no longer runs on past the field's open edge (shaders.ts,
  // uDeckWhole): no number of its own.
  // seen: a row's own seen colour in place of the named kind's. rainbow: under a high sun its sky stands
  // paler than Rain's with the same sheet (its deck is the one with the break, BREAK; which of that deck's parts
  // lifts it is NOT FOUND): with Rain's own row 0.58, 0.91, 1.47 and the relief the
  // same spot read 97, 121, 148 and the judge named 12 words of Desktop Now, lowest "Gusts 17" at 1.71 (MEASURED on
  // a second trial). First FITTED to the Rain kind's own sky at 1:00 PM on Desktop Now (0.33, 0.5, 0.88: 69, 92,
  // 119 at x300 y330 and 64, 87, 114 at x1000 y300). Dec 13, 2026 (D929, D941): the made day has no soft shade
  // behind its type (config look.shade.kinds), and with that row the kit's judge (tests/type-ground.mjs, 4.5 to 1)
  // named 8 runs of Desktop Now at 1:00 PM, lowest "Gusts 17" at 3.41 to 1 on a ground of 0.172 where its ink
  // allows 0.109, and runs at 3:00 PM on the three layouts, where main's navy midday had none. The row is that
  // row times 0.56, the palest tried that the judge passes with room ("Gusts 17" 4.69 to 1 on 0.101; at 0.6 it
  // stood at 4.51 on 0.108). LACKS: the day is a dark slate, darker than the Rain kind's. AUTHORED, as seenByKind is.
  // band, lean: the high sheet's own band over the line and what is left of it at the frame's right (in place of
  // the `as` kind's DECK_RELIEF row's). Dec 13, 2026 (D929, fault row 536): with Rain's row 1.2, 1.05, 0.95 the open
  // air between the field's far edge and the line read as a grey-tan band under the navy sheet at 5:00 PM on
  // Desktop Now (89, 95, 104 at x20-300 y470; the sheet over it 60, 78, 97), where the approved Rain's strip on the
  // line is paler than its deck and cool (136, 156, 170 under 119, 143, 165). The row lifts the green and the blue
  // and not the red; the right keeps less, since the readings stand on it with no shade behind them. bandUp: the
  // height (a sine) over which the band falls to 1/e, in place of the `as` row's up: with Rain's 0.07 the lifted
  // band reached the hero's two lines at 7:00 PM on Desktop Now and the kit's judge named "Rainbow in the eastern
  // sky." (4.43 to 1 on 0.187 where white allows 0.183; MEASURED). AUTHORED.
  highByKind: { rainbow: { as: 'rain', sunDeg: [9, 18], seen: [0.185, 0.28, 0.493], band: [1.3, 1.55, 1.9], bandUp: 0.04, lean: 0.12 } } as Readonly<Record<string, { as: string; sunDeg: readonly [number, number]; seen?: readonly [number, number, number]; band?: readonly [number, number, number]; bandUp?: number; lean?: number }>>,
  slantLeast: 0.03,
  duskByKind: { snow: [3.26, 4.4503, 0.8476], ice: [8.2, 9.6, 1.7] } as Readonly<Record<string, readonly [number, number, number]>>,
  underByKind: { ice: [16.8, 18.8, 3.35] } as Readonly<Record<string, readonly [number, number, number]>>,
  underDeg: [-0.9, -1.75] as readonly [number, number],
  dayByKind: { snow: [4.8, 6.4, 6.3], ice: [3.8, 4.15, 4.05] } as Readonly<Record<string, readonly [number, number, number]>>,
  dayByDeg: 8,
  seenByKind: { cloudy: [0.87, 1.21, 2.0], rain: [0.58, 0.91, 1.47], heavy_rain: [0.32, 0.48, 0.6], blizzard: [0.4, 0.95, 1.45], haze: [1.09, 1.0, 0.72], tornado: [2.2, 2.3, 1.05] } as Readonly<Record<string, readonly [number, number, number]>>,
  // The sheet's late light (air.ts deckLateLight, uDeckLate), a first form FITTED on the page; no measurement is
  // claimed. The sheet's light is the sun through it and the air over it, which fall with the sun's height-sine and
  // lose all but their blue toward sunset, and the frame's exposure is one curve for every kind, fitted on clear
  // skies that stay bright to sunset. Under it an overcast went dark hours early, an electric navy at sunset and
  // black after it: Cloudy stood 122, 140, 165 at 1:00 PM, 36, 51, 79 at 6:40 PM with the sun 19 degrees up,
  // 13, 27, 67 at 7:40 PM, 7, 13, 70 at 8:40 PM and 1, 2, 6 at 9:10 PM; Rain 108, 130, 154, then 27, 44, 69,
  // 9, 23, 61, 1, 13, 72 and 1, 2, 7 (MEASURED on 1c35179a, Desktop Now with the page off, sky rows 8 to 45 %).
  // An overcast evening is a grey that the eye and a camera open to (STATED:
  // https://en.wikipedia.org/wiki/Overcast ). So under holdDeg the sheet's light from overhead never stands, in any
  // channel, under gain times what it was at holdDeg as the frame shows it (so over the exposure's rise), whole down
  // to fullDeg and going out evenly from there to outDeg (to the power fall), where the night's own cloud has come
  // in. Each channel takes only what it lacks of that, so the dusk's blue is not raised and the sheet keeps the hue
  // it had by day. byKind: the kinds that take it and how much; every other kind's is 0, 0, 0 and its sky is as it
  // was. A first form (order 278): Thunderstorm's and Heavy rain's own step at sunset is not mended by it.
  // own: a kind's own hold, end and fall where they are not the row's (a first form, Dec 12, 2026). A storm's sheet is
  // dark by day and its night is lit from the ground, brighter than its dusk was: Thunderstorm stood 22, 36, 54 at
  // 6:40 PM, 4, 8, 16 at 9:10 PM and 14, 24, 37 at its own hour, 10:00 PM (MEASURED on 4d7de691, Desktop Now with
  // the page off, sky rows 8 to 45 %), a dip between the dusk and the night. So a storm's late light goes out more
  // slowly (fall) and ends before the kind's own hour (Thunderstorm's sun stands 13.6 degrees under, so its picture
  // is as it was to the bit); Tornado's hold stands under its own hour's sun (38 degrees up) for the same reason.
  // blizzard (fault 447, a first form, Dec 12, 2026): the storm's late afternoon was an electric blue with no red in
  // it and its dusk fell under its night: 23, 48, 105 at 4:20 PM, 19, 59, 143 at 4:50 PM, 8, 24, 92 at 5:10 PM,
  // 14, 22, 42 at 6:00 PM and 31, 39, 61 at 8:00 PM (MEASURED on a37abdb5, Desktop Now with the page off, sky rows
  // 8 to 45 %, Jan 15). Its hold stands under its own hour's sun (28 degrees up), so its picture is as it was to the
  // bit; it ends at the row's end, since its night has no picture to keep. With it and the grey's share below:
  // 47, 66, 86, then 39, 64, 101, 28, 49, 72, 22, 38, 58 and 31, 39, 61 (MEASURED on the page). FITTED by eye.
  late: { byKind: { cloudy: 1, rain: 1, heavy_rain: 1, thunderstorm: 1, tornado: 1, blizzard: 1 } as Readonly<Record<string, number>>, holdDeg: 60, fullDeg: 60, outDeg: -16, fall: 0.5, gain: 1,
    own: { thunderstorm: { outDeg: -12, fall: 0.25 }, heavy_rain: { fall: 0.25 }, tornado: { holdDeg: 30, outDeg: -12, fall: 0.25 }, blizzard: { holdDeg: 25, fall: 0.25 } } as Readonly<Record<string, { readonly holdDeg?: number; readonly outDeg?: number; readonly fall?: number }>> },
  // The sheet at sunset loses its blue (air.ts deckGrey, uDeckGrey), a first form FITTED on the page; no measurement
  // is claimed. The closed air's light from overhead and from the horizon's ring turns to blue alone as the sun
  // comes to the horizon (the fill from overhead stood 0.0043, 0.0076, 0.0704 with the sun on the horizon under
  // every deck kind, MEASURED by air.ts), and the exposure rises there; under a thick sheet that was an electric
  // blue box: Thunderstorm 9, 32, 87 at 8:10 PM, Tornado 2, 6, 43 at 8:40 PM, Heavy rain 5, 13, 38 at 8:40 PM
  // (MEASURED on 4d7de691, Desktop Now with the page off, sky rows 8 to 45 %). A thick sheet throws the light about
  // many times and what comes out under it at dusk is a dim grey (STATED: https://en.wikipedia.org/wiki/Overcast ).
  // So between the sun heights of inDeg (none at the first, whole at the second) and outDeg (whole at the second,
  // none at the first) the sheet's colour and the light from overhead are drawn toward their own luminance
  // (Rec. 709, https://www.itu.int/rec/R-REC-BT.709 ) by the kind's share. A kind not named has none; outDeg ends
  // over Thunderstorm's own hour and inDeg begins under Tornado's, so every picture's hour is as it was to the bit.
  grey: { byKind: { thunderstorm: 0.65, heavy_rain: 0.8, tornado: 0.8, rain: 0.5, cloudy: 0.4, blizzard: 0.8 } as Readonly<Record<string, number>>, inDeg: [16, 7] as readonly [number, number], outDeg: [-12, -7] as readonly [number, number] },
} as const;

/**
 * A day sheet's relief and its pale band over the line (the lead's ruling of 7:00 PM MT, Dec 6, 2026: "The mend is
 * relief": the pictures' darkness on the type's sides IS cloud, dark heaped masses upper left and upper right, a
 * pale gap between and a pale band low). The storm's heap (DECK_SHUT: the same masses, puffs and fine break on the
 * same chart) is called for the sheet as it is seen, with a form of its own. AUTHORED, fitted by eye and by spots
 * beside each picture, no measurement of a cloud behind them.
 * form: across, the sines of the bearing from the heading between which the sheet goes from its open middle to its
 * thick sides; heap, what the heap gains in the middle and loses on the sides, so the lit masses stand larger in
 * the middle and the hollows wider at the sides; finer, how many times finer the chart is read than the storm's (a
 * whole number, so the bearing closes on itself): the day sheets' masses are smaller and more. The storm's lift of
 * its lowest masses toward the lit level (DECK_SHUT.veil) is not taken: the band is the day sheets' own.
 * lean, leanAcross: the four pictures have their pale band at the frame's left; the band keeps the share lean at
 * the right, falling between the two values of the sight line's x.
 * byKind: dark, the share of the sheet's seen light a hollow keeps; light, the gain on a lit mass (1 on cloudy and
 * rain: at 1.8 and 2.4, which stood the middle at the pictures' level, the judge of the type counted more words
 * under 3 to 1 on iPad and iPhone, where the type stands on the open middle, MEASURED Dec 6, 2026; so the masses
 * keep the sheet's own level and the hollows alone are darker); both 0: no
 * relief of this kind (smoke, whose far wall stands in
 * its place, DECK_WALL). band, the gain by channel the
 * sheet takes at the line; up, the sine of the height over which the band falls by e. A kind not named has no
 * relief and no band and is as it was to the bit.
 * In a kind with a twilight row (DECK_SHEET.duskByKind: ice, whose band is the warm line of its picture's hour)
 * the band goes out as the day turns (air.ts dayTurn), whole with the sun on or under the horizon: by day it stood
 * as a pink band behind the type (fault 349, MEASURED Dec 9, 2026).
 * lit (the lead's ruling of 8:55 PM MT, Dec 6, 2026): the gain on a lit mass in the sharp sky where no type stands,
 * the pictures' level (1.8 on cloudy, 2.4 on rain; 1: none). Where the shade's blocks stand it falls to 1 and the
 * hollows stay, so each size has its pale gaps where its type is not and a frame with no type has the whole pale
 * middle. It is read from the shade's own blocks in the sky's program (the chunk's field at the pixel over the frame's
 * depth), no number from the frame. Over the band's height (up) the sharp sky's field ends toward the line where
 * no type stands, so the band shows. The panorama, the sea's mirror and the need's pass keep the unlit sheet: the
 * field is fitted on the sheet the type stands on.
 * A STAND-IN, named as one: the switch's words (Now, Map, Places) are no shade block, so the program cannot know they
 * stand there, and with a lit mass behind it "Now" read 2.68 to 1 on cloudy and 2.88 on rain on Desktop (MEASURED by
 * tests/standin-type.mjs; under 3). No gain mends it (1.5 on cloudy still read 2.81). Until the switch states a
 * block, the column from the showcase's box up to the frame's top counts as standing type in a frame with a shade.
 * The light that falls on the bodies and the sea is the sheet's own and does not take it; the panorama does, so
 * the sea's mirror and the glass show the masses.
 * hurricane (a FIRST FORM, Dec 11, 2026; the sky was one even slate with no mass and no gap): the storm's sheet
 * with dark hollows and a pale grey gap over the line, toward the approved Showcase Hurricane, whose sky reads 150
 * to 185 of 255 in its lowest 60 px and 19 to 79 above 160 px (half size, MEASURED). With this row Desktop reads
 * 145, 152, 155 at the line's left and 85, 95, 103 at its right, 30, 42, 56 at the top. LACKS: the gap is weaker at
 * the right (lean, shared by every row), the masses are small puffs where the picture has one heavy rolled deck.
 * hurricane's HEAVY DECK (a second first form, Dec 11, 2026, film shot 19, where the sky stood a pale grey with faint
 * small puffs): heavy, a row's own. Over its under edge (edge, the sine of its height over the line) the sheet keeps
 * the deck's own share by channel (tint), so the band is a slot under a dark navy deck; the edge is where the height
 * and the frame's noise read by bearing and height (heavyRag; hang, its share) sum to one between heavyEdge, so it is
 * ragged in lumps (read by the bearing alone it drew a row of teeth, seen); finer, the chart's count for this row
 * (1: masses twice the day sheets' size). slot: the share of the slot's light kept at the frame's right in the sharp
 * sky, where the band's lean keeps 0.2 in the one sky of the sea, the glass and the panorama. FITTED on the type,
 * not on the picture, whose slot is brightest at the right: the kind has no shade behind its type (config
 * look.shade.kinds), so the sky is told of no block there. With the slot's whole light in the one sky (band 18,
 * 13.4, 9.2, lean 1.15, light 2.1) the judge of the type read eight words under 3 to 1 on Desktop and the iPhone's
 * switch "Map" 1.79; with slot 1.4 in the sharp sky alone "in" read 2.39; with 0.6 none is under 3 (lowest: Desktop
 * "Until 11:00 PM EDT" 3.27, iPad "8 PM" 5.22, iPhone "Map" 3.7; main read 4.68 and 3.57 on Desktop and iPhone),
 * MEASURED Dec 11, 2026 (tests/standin-type.mjs). heavyHold: in a frame with a shade the slot is shut where type
 * stands, whole from that share of a block. The masses' light is the sharp sky's (lit 1.9), as cloudy's and rain's.
 * MEASURED on Desktop with the interface off, left and right at 10 px over the line, then left at 160 px and at the
 * top: 133, 140, 144 and 112, 119, 125; 37, 60, 80; 6, 23, 41; the picture 147, 160, 168 and 163, 170, 173 (217,
 * 211, 202 at its brightest); 36, 57, 76; 24, 46, 68. LACKS: the slot is one grey, dimmer at the right, with no cream
 * in it and half the picture's height; its edge is soft lumps that do not move; the sea does not give back the
 * slot's right half; the deck's top is darker than the picture's; its masses are large soft puffs, not rolled shelves.
 * heavyTop (Dec 12, 2026; a FIRST FORM, film shot 19): over a heavy deck's under edge the share kept grows with the
 * height (gain, by channel; from none at the sine up[0] to whole at up[1]). The deck fell to near black overhead
 * where the approved Showcase Hurricane is one slate blue to the top (MEASURED, Desktop Now with the page off, the
 * left and right fifths, rows 2 to 10 %: ours 6, 23, 41 and 7, 26, 45, the picture 27, 54, 76 and 39, 69, 94; rows
 * 20 to 30 %: 14, 34, 53 and 12, 32, 52 against 27, 51, 73 and 32, 59, 82; at rows 40 to 50 % ours stood over the
 * picture already, so none of it there). FITTED on those boxes: with 3.0, 3.4, 3.3 they read 28, 57, 82 and 31, 61,
 * 86; 25, 50, 72 and 22, 47, 69 (a first trial at 3.5, 2.2, 1.8 read a dull purple grey, 34, 42, 58). LACKS: the
 * lift is one even slate with no mass in it; the picture's deck is rolled shelves, paler at the right.
 * tornado (a FIRST FORM, Dec 11, 2026; the sky was one plain navy fall with no mass and no gap, film shot 18): the
 * storm's sheet with dark hollows and a pale warm gap over the line, toward the approved Showcase Tornado, whose sky
 * reads 190, 185, 155 of 255 in its lowest 100 px and 8, 20, 20 at its top (half size, MEASURED). The band's gains
 * are large because the sheet's own light at the line is almost without red (12, 31, 54 of 255 on Desktop, MEASURED).
 * FITTED on the type, not on the picture: at band 150, 56, 13.5 and up 0.08 the judge of the type read "Until 5:45
 * PM MDT" 2.13 to 1 on Desktop and "8 PM" 2.6 on iPad; at 75, 36, 9 and up 0.045 it read 3.45 and 3.08 with none
 * under 3 (MEASURED, tests/standin-type.mjs); the row is 0.7 of that. LACKS: the picture's gap is twice as tall and
 * paler, brightest in the middle and at the right (ours is at the left: lean); its masses are heavy rolled shelves,
 * ours small puffs. Since Dec 12, 2026 the deck is green and grey by DECK_SHEET.seenByKind's row, and the band's
 * gains are that row's share less (52, 25, 6.3 before it; 19.6, 10.9, 6.9 with it, the red less and the blue more).
 * ice (a FIRST FORM, Dec 11, 2026, film shot 15; it had no relief of this kind and its sheet was one even blue at
 * its test hour, ten minutes before sunrise, when the storm's own relief by night is all but gone): the day sheets'
 * hollows and masses, toward the approved Showcase Freezing Rain and Sleet, whose sheet is broken dark masses on a
 * paler blue. Its band is taller and paler than it was (14, 5, 2 over 0.02): the picture's pale band at the left
 * reads 173, 172, 170 of 255 at 15 px over its line and 103, 117, 136 at 75 px (half size, MEASURED); ours read
 * 158, 144, 143 at 6 px and 109, 106, 117 at 50 px with 20, 6, 2 over 0.04 (MEASURED on Desktop), pinker than the
 * picture, so the red is less. With 20, 6, 2 the type's judge read none under 3 to 1 (lowest: Desktop "mph" 4.44,
 * iPad "8 AM" 3.33, iPhone "70%" 6.76). LACKS: the picture's masses are long level shelves with soft undersides,
 * ours round puffs of one size; its upper sky is paler (64, 102, 138 at its top left, ours near 30, 62, 98).
 * blizzard (a FIRST FORM, Dec 11, 2026, film shot 13, where the sky was one navy from the top to the sea): no relief
 * and a band alone, the storm's white low haze of blown snow, toward the approved Showcase Blizzard, whose sky reads
 * 163, 169, 184 at its left, 194, 195, 206 in its middle and 131, 151, 175 at its right at 10 px over its line and
 * is still 172, 191, 209 at its right at 120 px (half size, MEASURED), where ours stood at 32, 66, 93 right across.
 * thunderstorm (a FIRST FORM, Dec 12, 2026; by day its sky was one plain navy fall with no mass: 24, 41, 62 at
 * 5:00 PM and 22, 36, 54 at 6:40 PM from the top to the sea, MEASURED on 4d7de691, Desktop Now with the page off):
 * the storm's sheet with dark hollows and masses by day, Tornado's shares, and no band (the storm is shut all
 * round, DECK_SHUT). day: the sun heights between which a row's hollows and masses come in (none at the first and
 * under, whole from the second up); the storm's own relief by night (DECK_SHUT) is fitted to its picture at
 * 10:00 PM, the sun 13.6 degrees under, where this row is nothing and the sky is as it was to the bit. LACKS: the
 * masses are Tornado's small puffs, not a storm's shelf, and nothing in them is lit by the lightning.
 * lean, a row's own share kept at the right where it names one (the rows' shared lean where it does not): the
 * picture's haze stands right across the frame.
 * bandSun, a row's own sun heights for its band (a FIRST FORM, Dec 12, 2026): none of the band at the first and
 * under, the whole of it from the second up, level at both ends. Tornado's names them because the band is a gain on
 * the sheet, and at sunset the sheet is the twilight's blue and violet: at 8:30 PM, the sun 0.5 degrees under, the
 * gap stood as a bright lavender bar across the frame with the ring's words on it (iPad 6 words under 3 to 1, the
 * lowest 1.75; iPhone 2, the lowest 2.12; MEASURED on main 144dc33d, tests/standin-type-at.mjs). A gap under a
 * storm's base is lit by the sun's own light from the clear air beyond the storm, so it goes with the sun (STATED;
 * the heights are AUTHORED, not measured from a picture: there is no approved picture of this kind at dusk).
 * bandSunBy, the power the share between the heights is raised to, by channel (1, 1, 1 where a row names none): the
 * blue goes first and the red last, as the low sun's light does through its long way in the air
 * ( https://en.wikipedia.org/wiki/Sunset#Colors ), so the gap turns from pale to amber as it goes. AUTHORED.
 * bandLate, the band's gains at the first height and under (0, 0, 0 where a row names none), coming in as the day's
 * band goes: with no band at all the gap showed the clear twilight behind the storm, a hard edged bar of pure blue
 * (43, 57, 125 of 255 beside a deck of 60, 64, 63 at 8:30 PM, MEASURED on a trial of this head, Desktop Now with the
 * page off). The blue's gain is under 0, a share taken off: the gap is then near the deck's own grey (STATED: far
 * rain and cloud shut a storm's gap once the sun's own light is off it). FITTED toward that grey on three trials:
 * with these gains the bar's middle reads 61, 57, 79 (MEASURED, the same frame); taking more of the blue off does
 * no more, so what blue is left is not the sheet's. LACKS: the bar's upper edge is still hard. AUTHORED.
 * bandByLayout, a row's share of its band on a layout (a FIRST FORM, Dec 12, 2026): on iPad and iPhone the hour
 * ring's side labels stand on the gap itself, and kit/spec/SCREENS.md 8 gives up the picture's brightness under the
 * type before the type. FITTED on the type with the stage's soft shade on for this kind (look.shade.kinds); the
 * numbers are in the head's mail. Desktop keeps the whole band, to the bit at its own hour.
 */
export const DECK_RELIEF = {
  form: { across: [0.08, 0.35] as readonly [number, number], heap: [0.06, -0.16] as readonly [number, number], finer: 2 },
  lean: 0.2,
  leanAcross: [-0.45, 0.35] as readonly [number, number],
  heavyEdge: [0.8, 1.12] as readonly [number, number],
  heavyHold: 0.25,
  heavyRag: { turns: [6, 18] as readonly [number, number], tall: 2.5, fine: 0.5, hang: 2.6 },
  heavyTop: { gain: [3.0, 3.4, 3.3] as readonly [number, number, number], up: [0.14, 0.45] as readonly [number, number] },
  byKind: {
    cloudy: { dark: 0.6, light: 1, lit: 1.8, band: [1.0, 0.9, 0.8], up: 0.06 },
    rain: { dark: 0.6, light: 1, lit: 2.4, band: [1.2, 1.05, 0.95], up: 0.07 },
    heavy_rain: { dark: 0.6, light: 1.5, lit: 1, band: [8, 5, 3.5], up: 0.05 },
    hurricane: { dark: 0.5, light: 1.1, lit: 1.9, band: [9.4, 7.8, 5.5], up: 0.09, heavy: { edge: 0.085, finer: 1, slot: 0.6, tint: [0.5, 0.68, 0.85] } },
    tornado: { dark: 0.5, light: 1.6, lit: 1, band: [19.6, 10.9, 6.9], up: 0.045, bandSun: [0, 12], bandSunBy: [1, 1.6, 3], bandLate: [0.9, 0.7, -0.95], bandByLayout: { ipad: 0.85, iphone: 0.7 } },
    thunderstorm: { dark: 0.5, light: 1.6, lit: 1, band: [0, 0, 0], up: 0, day: [-9, -3] },
    ice: { dark: 0.5, light: 1.5, lit: 1, band: [17, 6.5, 2.6], up: 0.04 },
    smoke: { dark: 0, light: 0, lit: 1, band: [1.6, 1.5, 1.4], up: 0.05 },
    blizzard: { dark: 0, light: 0, lit: 1, band: [22, 9.5, 6.3], up: 0.065, lean: 0.8 },
  } as Readonly<Record<string, { dark: number; light: number; lit: number; band: readonly [number, number, number]; up: number; lean?: number; day?: readonly [number, number]; bandSun?: readonly [number, number]; bandSunBy?: readonly [number, number, number]; bandLate?: readonly [number, number, number]; bandByLayout?: Readonly<Record<string, number>>; heavy?: { edge: number; finer: number; slot: number; tint: readonly [number, number, number] } }>>,
} as const;

/**
 * The far wall of dust and of smoke (MOTION 3.14, 3.15; the near layers are the vapour's): air full of dust or of
 * smoke far off, not cloud. One field of the frame's noise read at two scales, stretched along the wind (long across,
 * short up), the finer read bent by the wider; its share is soft from end to end, with no edge anywhere. The share
 * picks three gains by channel on the sky of the sight line: dark, mid, light. AUTHORED and named as such, not physics.
 * lean: what the share gains across the frame (the sight line's x), with the height (its y), and everywhere.
 * grain: the wider read's turns across and up, and how far the field moves the share.
 * fine: the finer read's turns as a multiple, its share of the field, and how far the wider read bends it.
 * byKind: the kinds that have it; every other kind's light gain is 0, 0, 0 and nothing of it is worked there.
 * sun: the sun's four heights in degrees a row stands between: none of it at or under the first, whole from the
 * second to the third, none at or over the fourth (its gains go to 1, 1, 1 between, in script, and outside them the
 * program does not work it); a row with none stands at every hour, as dust and smoke do.
 * byLayout: a row's own three gains on a layout, where the type's judge asks for a darker ground.
 * FITTED by four spots of 40 px beside the approved Showcase Dust and Showcase Smoke on Desktop with no type
 * (upper left, upper right, mid left, mid right). Dust's light gain is 0.35 of that fit (7.6, 5.3, 3.4): the largest
 * found at which the type's judge reads no more lines under their ground's limit than before the wall, on each of
 * the three layouts (the lead's ruling of 2:22 AM MT, Dec 9, 2026). Dust's lean falls with the height (the lead's
 * ruling of 5:19 AM MT, Dec 9, 2026): its dark gain is 6 to 8 times under its mid, so a share held at 0 is one flat
 * dark value, and the lean that rose with the height held it there in a level bar on the horizon. With this lean
 * the share is nowhere at 0 low over the line and the upper left stands within 15 of 255 of the picture's own level
 * (a box of 200 px at x 150, y 60). The paler air low over the line costs the type its ground on iPad and iPhone, so
 * each has its own mid and light there (0.6 and 0.8 of the row's), on the row's dark. Smoke keeps its whole fit,
 * with the soft shade behind its type (`look.shade.kinds` names it). Its pale band low over the line is a row of
 * DECK_RELIEF.
 * Dust's grain (Dec 12, 2026; a FIRST FORM, film shot 16): 1.1 across and 1.7 up, where it stood 0.5 and 2.2. At
 * 4.4 to 1 the field was level strata from edge to edge behind the glass, like wood grain (KINDS' find of 8:26 AM MT,
 * Dec 12, in the film's close-up), where the approved Showcase Dust has billowed masses and no level line. Still
 * longer across than up (blown dust is drawn out along the wind), and the field moves the share by 1.15, not 1.5:
 * at 1.5 the rounder field stood as hard dark veins (SEEN on a trial at 1.3, 1.9, 1.5). AUTHORED by the eye beside
 * the picture, no measure of it. LACKS: thin veins still cross the pale air at right; the picture's billows are
 * larger and softer and its left is one dark mass.
 * hot: the low sun's amber in the air of a hot evening (MOTION 3.17; the lead's ruling of 4:51 AM MT, Dec 9, 2026),
 * on the clear air: the same three gains, with next to no grain. FITTED by the three boxes of the tools (whole, sky,
 * sea) beside the approved Showcase Hot on Desktop at the kind's test hour, the sun 11.7 degrees up; `sun` keeps a
 * hot noon the pale clear sky it is and the night its own (https://en.wikipedia.org/wiki/Sunset#Colors: the long way
 * through the low air takes the blue out only when the sun is low; -6 degrees is the end of civil twilight,
 * https://en.wikipedia.org/wiki/Twilight). Its upper height is 20 degrees, not 30: with 30 the passage was a grey
 * brown mud for an hour and three quarters of the afternoon; with 20 the afternoon is the clear sky until about
 * 40 minutes before the test hour (the lead's ruling of 5:40 AM MT, Dec 9, 2026). iPad's own gains are the largest found at which the type's judge
 * reads every line over its ground's limit. The glare round the ball is the world's and is not here.
 * LACKS, by the eye beside the pictures: level streaks where the pictures have billowing masses; no dark column and
 * no near black mass behind Smoke's sun; no specks and no slant in Dust, whose air low over the line is one even
 * tan where the picture has dark masses at left and a lit edge of blown sand;
 * Hot's middle a dark amber for the picture's blown gold, a cool lilac streak level across its amber, its lean to
 * the left half there, a dusty mauve in the passage between its heights (the gains go straight to 1, 1, 1 on a
 * blue sky), and a red morning where the sun stands before the camera.
 * blizzard: not matter in the air but the storm's paler middle (the lead's ruling of 7:57 AM MT, Dec 10, 2026), as a
 * TENT: its dark and light gains are 1, 1, 1 and its mid alone lifts, so the sky is lifted where the share is near a
 * half and is the sheet's own to the bit where the share is held at 0 or at 1. The share leans across the frame
 * alone (with the height it was a level pale band over the line, shut by the lead at 7:57 AM), so the lift stands
 * behind the body and is gone at both sides, where Desktop's type stands. The approved Showcase Blizzard is paler
 * only in its upper middle: at rows 55 to 95 of 792, in eight boxes across, 11, 38, 62; 23, 55, 83; 39, 74, 108;
 * 68, 103, 137; 69, 106, 142; 45, 81, 115; 20, 52, 81; 13, 42, 68. With this row the same boxes read 11, 43, 68;
 * 10, 42, 67; 24, 57, 87; 37, 71, 104; 38, 72, 105; 23, 55, 84; 11, 43, 68; 16, 45, 71 (all MEASURED on Desktop,
 * interface off). The mid gain is the second of three trials and the highest tried; at it "Now" in the bar falls
 * from 6.26 to 5.47 to 1 by the type's count (tests/standin-type.mjs), a fall of 0.79 where a word that ends under
 * 7 may fall 1.0, so the picture's own middle is not reached. iPad and iPhone have their type inside the tent and their own mid.
 * sun: none of it with the sun on or under the horizon (https://en.wikipedia.org/wiki/Sunset), whole from 6 degrees
 * up (AUTHORED), and no height by day takes it away: in the twilight it was a pale blue beam in a dark blue sky.
 * LACKS: the picture's middle is 30 levels paler still and has slanting streaks; the lift is an upright soft band
 * from the top of the frame to the line whose sides the eye can find above the body; nothing in it moves.
 */
export const DECK_WALL = {
  fine: [3.1, 0.4, 1.2],
  byKind: { dust: { dark: [0.16, 0.07, 0.03], mid: [0.9, 0.5, 0.24], light: [2.66, 1.855, 1.19], lean: [0.45, -0.45, 0.72], grain: [1.1, 1.7, 1.15], byLayout: { ipad: { dark: [0.16, 0.07, 0.03], mid: [0.54, 0.3, 0.144], light: [1.6, 1.11, 0.71] }, iphone: { dark: [0.16, 0.07, 0.03], mid: [0.72, 0.4, 0.19], light: [2.13, 1.48, 0.95] } } }, smoke: { dark: [0.22, 0.2, 0.2], mid: [1.5, 0.8, 0.58], light: [6.2, 4.5, 3.7], lean: [0.45, -2.0, 0.74], grain: [0.4, 0.9, 2.0] }, hot: { dark: [3, 1.05, 0.3], mid: [6.5, 1.5, 0.27], light: [10, 2.25, 0.36], lean: [-0.57, -2.14, 0.84], grain: [0.5, 2.2, 0.15], sun: [-6, 0, 12, 20], byLayout: { ipad: { dark: [2.4, 0.85, 0.2], mid: [4, 0.95, 0.22], light: [5, 1.12, 0.25] } } }, blizzard: { dark: [1, 1, 1], mid: [2.9, 2.6, 2.77], light: [1, 1, 1], lean: [1.81, 0, 0.45], grain: [1.2, 1.5, 0.5], sun: [0, 6, 90, 91], byLayout: { ipad: { dark: [1, 1, 1], mid: [1.7, 1.62, 1.68], light: [1, 1, 1] }, iphone: { dark: [1, 1, 1], mid: [1.6, 1.53, 1.58], light: [1, 1, 1] } } } } as Readonly<Record<string, { dark: readonly number[]; mid: readonly number[]; light: readonly number[]; lean: readonly number[]; grain: readonly number[]; sun?: readonly number[]; byLayout?: Readonly<Record<string, { dark: readonly number[]; mid: readonly number[]; light: readonly number[] }>> }>>,
} as const;

export const DECK_SHUT = {
  kinds: ['thunderstorm', 'snow', 'ice'] as readonly string[],
  chart: { floor: 0.18 },
  mass: { turns: 3, tall: 0.55, share: 1 },
  puff: { turns: 6, tall: 0.55, share: 0.5 },
  fine: { turns: 24, tall: 0.7, share: 0.3 },
  edge: [0.4, 0.7] as readonly [number, number],
  under: { step: 0.06, gain: 2.2, most: 1.5 },
  overhead: [0.5, 0.85] as readonly [number, number],
  reliefKm: 4.5,
  core: { from: 0.2, to: 0.45, share: 0.5 },
  side: {
    coreDeg: 90,
    across: [-0.45, 0.45] as readonly [number, number],
    thinLow: [2.2, 1.9, 1.7] as readonly [number, number, number],
    thinHigh: [1, 1, 1] as readonly [number, number, number],
    coreLow: [0.8, 0.8, 0.8] as readonly [number, number, number],
    coreHigh: [0.75, 0.75, 0.75] as readonly [number, number, number],
    lowUp: 0.05,
    heap: [0.045, -0.07] as readonly [number, number],
  },
  veil: { top: 0.1, most: 0.7 },
  swing: { mass: 0.012, fine: 0.03 },
  dark: [0.68, 0.84, 0.73] as readonly [number, number, number],
  light: [2.6, 3.6, 2.8] as readonly [number, number, number],
} as const;

/**
 * The sky's own cloud (METHOD part 4: a layer between 1.5 and 4 km whose cover is the data's cloud cover).
 * Here it is one flat layer met by the ray, not yet the marched layer: see STAND_IN_NOTES.
 */
export const DECK = {
  baseKm: 1.5, topKm: 4, // METHOD part 4
  // Cloud cover of the showcase hour, 0 to 1 (light rain with sun: mostly cloudy with the west open). A starting
  // number until the frame hands the data's cover to the sky.
  cover: 0.72,
  // The shower's own cloud is thick overhead and thins toward its rim; past the rim only bands stand. km. Starting numbers.
  thickWithinKm: 5, rimKm: 16,
  // The shower's cloud field ends: past fieldEdgeKm from the eye the sky is open (the west is open at the hour), the
  // edge closing over fieldEdgeSoftKm. Past it the low air is in the sun again, which is the thin lit band on the
  // horizon. Starting numbers.
  // D205: the edge is no circle round the eye (a circle drew a level line across the sky two degrees up). Its distance
  // changes by fieldEdgeRag either way with the bearing, by a steady field read fieldEdgeRagTurns tiles round the
  // compass; and it lies fieldEdgeAwayTimes as far on the side away from the sun, where the field is not open (the
  // cosine of the bearing from the sun between fieldEdgeSunCos). FITTED to iPad 01's right, where the sky 1 to 4
  // degrees up stood 1.3 to 2.4 times the picture's red; the level line is MEASURED gone (out/looks/sky).
  fieldEdgeKm: 35, fieldEdgeSoftKm: 15, fieldEdgeRag: 0.5, fieldEdgeRagTurns: 2, fieldEdgeAwayTimes: 1.45, fieldEdgeSunCos: [0.45, 0.8] as readonly [number, number],
  // Bands lie along the wind aloft. The wind is from 270 and the sun stands at 294 at the moment, so the bands' long
  // axis is 24 degrees from the sun's bearing, turned back toward the west (the sign is that turn: with +24 the bands
  // ran nearly along the camera's heading and showed as an upright shaft at the top of the frame). Starting number
  // until the frame hands the heading to the sky.
  bandFromSunDeg: -24,
  // Size of the band pattern across and along its long axis, km a tile of the noise. Starting numbers.
  tileAcrossKm: 4.5, tileAlongKm: 60, fineTileKm: 5.5,
  // How much the fine noise breaks the bands, and how much of it billows inside a loop (MOTION 2.3: billow, no drift).
  fineShare: 0.3, billowShare: 0.5,
  edgeSoft: 0.1,
  // The noise's values crowd round a half: a cover of c puts the cloud's edge at 0.5 - (c - 0.5) x fieldSpread. A starting number.
  fieldSpread: 0.6,
  // Cover inside the shower's own cloud and in the bands past its rim, as shares of the cover number. Starting numbers.
  coverThick: 1.35, coverBands: 0.8, bandDensity: 0.6,
  // In the bands past the rim the sun is shut out this share as fast as in the thick cloud, so a band has a dark heart and lit edges.
  bandShut: 0.6,
  // Extinction through the layer, per unit of density overhead; the slant path is capped. Starting numbers.
  depth: 2.6, slantCap: 7,
  // The underside of thick cloud: the light scattered many times (underGain), the share of the clear sky's light that
  // comes down through the cloud (throughShare), and the share of the horizon's light that reaches it (underShare). Starting numbers.
  // D205, the sheet toward its rim: the shower's own thick cloud between underEdgeKm from the eye stands in the light
  // of the open horizon under the field's edge (underEdgeShare of it) and of the open sky past it (underEdgeSky of
  // the zenith's), on the sun's side (underEdgeSunCos, the cosine of the bearing from the sun). FITTED: the sky two
  // thirds down the three pictures' centre columns stood 20 to 33 under them and the top of the frame within 5; this
  // is what governs those columns (the sheet's sun share and its underside's gains do not, MEASURED).
  throughShare: 0.31, underGain: 0.2, horizonFade: 0.005, underShare: 0.02, underEdgeShare: 0.07, underEdgeSky: 0.9, underEdgeSunCos: [0.2, 0.7] as readonly [number, number], underEdgeKm: [3, 12] as readonly [number, number],
  // A thin band clear of the shower's cloud has no thick layer over it: it takes only this share of the light
  // under a thick layer, and stands in the sun's own light and the sky's. FITTED.
  bandUnder: 0.3,
  // The bands past the shower's front stand under open sky, not under the deck: this share of the open sky's light
  // from overhead fills their undersides and sides (the blue that turns a sun-reddened cloud rose). A starting number.
  bandSkyShare: 0.9,
  // How far the rim is a front on the sun's side (1) and not a ring (0), and the share of the air under the cloud that is in its shade.
  frontShare: 0.7,
  // The front faces this many degrees round from the sun's bearing (the shower stands to the east and north of the eye,
  // open to the west). Fitted to Desktop 01.
  frontFromSunDeg: -16,
  // The shade and the rain under the shower's cloud: km from the eye to the front along the front's own bearing, and
  // the rain's grey veil per km. Fitted to Desktop 01. Past the front the air under the cloud's base is in the bands'
  // shade by what the layer lets through on the sun's slant way (cover x coverBands x bandDensity x depth), not by a
  // round shade.
  shadeFrontKm: 2, rainPerKm: 0.02,
  // The mean cosine of the angle by which a cloud drop turns visible light, for the layer's two-stream let-through.
  // STATED: Bohren, Am. J. Phys. 55, 524 (1987), https://doi.org/10.1119/1.15109 (T = 2 / (2 + (1 - g) x depth), g = 0.85).
  dropAsymmetry: 0.85,
  // The layer as masses (METHOD part 4), laid once with two more reads toward the sun for depth (no march: level
  // steps showed as level bars). Of the cover from the data, the share that stands as thick bodies (massShare), gathered
  // into the bank (BANK below) and held under massCoverCap there; the rest lies as thin bands. The bodies' size
  // across and along the wind, km a tile of the noise; how much the fine noise tears their edges (massRagged); how
  // soft the edge is; a body's depth for the eye (massDepth) and for light per km of the sun's way inside
  // (massDepthPerKm); the share of that which stops the sun's light (massShut); the even share of the sun's light a
  // lit face sends on (massLit); and, against a thin band, the share of the many times scattered light (massUnder)
  // and of the open sky's light (massSky) on a body's shaded side. The two reads toward the sun, km (probeKm).
  // All FITTED by eye and by the form and colour measures of out/looks/sky/rows.py against the three approved pictures.
  massShare: 0.7, massCoverCap: 0.5, massAcrossKm: 10, massAlongKm: 18, massRagged: 0.45, massEdgeSoft: 0.06,
  // D220, AUTHORED to the three pictures (a flat dark body stood at iPhone's low left and on Desktop's left where the
  // pictures have layered cloud): toward the sun's bearing (massSunCos, the cosine of the bearing from the sun) the
  // bodies thin by massSunOpen.
  // D220: the low sun under the layer. sunUnder: the share of the sun's light on a level under side that comes back
  // down to the eye (FITTED to the three pictures' bank on the sun's side); sunUnderCos: the cosine of the bearing
  // from the sun between which the way in under the layer opens.
  sunUnder: 0.6, sunUnderSky: 6, sunUnderCos: [0.6, 0.85, 0.93, 0.975] as readonly [number, number, number, number], sunUnderUp: [0.03, 0.16] as readonly [number, number],
  // The light that skims in level under the layer, in the kind with the break (the pictures' rose ground low on the
  // sun's side). skimLit: its share on the under sides, skimSky: the open sky's share beside it (the pink is a
  // lilac, not a brick red); skimCos: the cosine of the bearing from the sun over which it opens (none farther
  // round); skimUp: the sine of the height over which it opens from the horizon (first pair) and dies away in under
  // the layer (second pair) to the share skimHigh. All FITTED by eye to the three pictures; no measurement is
  // behind them.
  skimLit: 0.3, skimSky: 4, skimCos: [0.89, 0.93] as readonly [number, number], skimUp: [0.02, 0.06, 0.075, 0.12] as readonly [number, number, number, number], skimHigh: 0.3,
  massSunOpen: 0.8, massSunCos: [0.75, 0.88, 0.93, 0.975] as readonly [number, number, number, number],
  massDepth: 4, massDepthPerKm: 6, massShut: 1.5, massLit: 0.1, massUnder: 0.1, massSky: 0.3, probeKm: [1, 3.5],
  // D261, the bodies with height (METHOD part 4). The bank's bodies stand bodyTallKm over the layer's base at their
  // tallest, domed (bodyDome: the span of the masses' field over which a body rises from its edge to its full
  // height), a few large ones of mixed sizes: the field's tile is bodyAcrossKm x bodyAlongKm, its largest features a
  // quarter of that and its finer octaves smaller (cumulus and their clusters stand 1 to several km across, STATED:
  // https://en.wikipedia.org/wiki/Cumulus_cloud ); bodyCover caps their share of the sky; bodyRagged is the share of
  // the fine field that tears them. The sight line is read at bodySteps heights; a body's edge fades over bodySoftKm
  // of height, so no step shows as a level bar. bodyPerKm: a body's depth for the eye per km of the way inside.
  // The sun stands low and lights a body from the side: a face is in the sun where no body stands over its height
  // bodyProbeKm toward the sun, and sends on bodyLit of the sun's light. Of that lit half the eye sees the share
  // (1 - cos) / 2 of the bearing between the sun and the sight line (the phase of a lit ball), and where the body is
  // thin (bodyRimKm of height) the light comes through. The other sides get bodyEven of it, falling with the depth
  // under the body's own top (bodyShutPerKm), and the light under the layer (bodyUnder) and the open horizon's
  // (bodyGlow), and the open sky's light from over them (bodySky x the zenith's: it keeps the shaded sides plum, not
  // brown). bodyRing: the bodies' cover from bodyRingKm out; none stand nearer than bodyNearKm (the shower's
  // own sheet is overhead there) and they thin out over bodyFarKm into the far bands; both are measured from the eye
  // to where the step stands on the ground. bodySunCos: the cosine of the
  // bearing from the sun between which the bodies' cover falls to none (the pictures' right side is deep blue with
  // thin streaks alone). The bodies stand only in a kind whose break in the cloud is authored (BREAK); every other
  // kind keeps the flat masses, so its sky does not move.
  // bodyGap: where the bodies stand the layer's cloud is gathered into them, so the bands between are thinner by this
  // share and the sky shows in the gaps. bodyShadeAir: toward the low sun the air between the eye and a body stands
  // in that body's shade (the sun's ray and the sight line run nearly the same way), so it sends this share less of
  // its light where a body is behind it. What stands toward the sun (bodyProbeKm) and the fine tearing are read once,
  // at the middle of the bodies' height, not at every step: one read of the noise a step.
  // The bodySteps steps are laid along the part of the sight line that is in the bodies' layer and between
  // bodyNearKm[0] and bodyFarKm[1] of the eye (both now measured where the step stands, not where the line meets the
  // base): read at six even heights, a low sight line met the bodies 3.8 km apart on the ground at 5 degrees up, and
  // each body stood as stacked level bars. Ten steps over at most 16 km: 1.6 km a step.
  // bodyMassShade: where the flat mass stood the layer is deep, so what lies under and behind it (the bands and the
  // sky through them) reaches the eye less by this share; FITTED to the pictures' dark far left in six trials (0.6,
  // 0.85 and 0.7 tried; 0.85 darkened the upper sky past the pictures). On the sun's side, where the bodies stand,
  // the flat mass is read as its mean cover and not as its pattern: a level sheet read where a low sight line crosses
  // it drew level edges 49 and 114 px long across the sky (MEASURED on Desktop, frame 600, by builds with one layer
  // off each; 2 and 13 px with the mean, the picture's own 3 and 13). 0.9 tried with the mean: one more point of the
  // grid, one proof point less, so it stays.
  // All FITTED by eye to the three approved pictures in nineteen trials; starting numbers, not a finished fit.
  bodyTallKm: 2.0, bodySteps: 10, bodyDome: 0.14, bodySoftKm: 1.0, bodyAcrossKm: 30, bodyAlongKm: 30, bodyCover: 0.35, bodyRagged: 0.35, bodyPerKm: 8,
  bodyLit: 0.2, bodyShutPerKm: 1.0, bodyUnder: 0.3, bodySky: 2.6, bodyGlow: 0.01, bodyEven: 0.1, bodyProbeKm: 1.5, bodyRimKm: 0.1,
  bodyRing: 0.6, bodyRingKm: [15, 25] as readonly [number, number], bodyNearKm: [12, 20] as readonly [number, number], bodyFarKm: [16, 28] as readonly [number, number],
  // The streaks among the bodies (the pictures' dark mauve streaks with pink light between, low on the sun's side):
  // denser cloud under the lit sheet, in cells streakAcrossKm by streakAlongKm of the noise's tile, their long way
  // turned streakTurnDeg from the sun's bearing so they run off across the sight line and stand slanted. streakEdge:
  // the field's range from none to full, from its mean up, wide, so no streak has a hard edge. streakDensity: the
  // cloud a streak adds; streakShade: the share of the band's light it stands out of; streakWarm: the share of the
  // level red light it keeps on its under side (a streak is mauve, not slate). streakFarShut: how far the long run
  // of a low sight line takes them away (low in the sky a level sheet's streaks lie level; they fade there);
  // streakUp: the sine of the height over which they end.
  // All FITTED by eye to the three pictures; no measurement is behind them.
  // The streaks with their own height (METHOD part 4, the bodies' method): each streak is a low body streakTallKm
  // over the layer's base, read at streakSteps heights along the sight line (one read of the noise a step), its edge
  // soft over streakSoftKm of height; streakBodyEdge: the field's range from no streak to a full one (over the mean,
  // so the streaks are thin with light between). streakPerKm: its depth for the eye per km of the way inside.
  // They stand from streakNearKm of the eye (where the step stands); over streakFarKm they close into one even
  // shade of streakFarShare of their depth (too thin there for the eye to part), which runs on to the sea's edge. streakUnder, streakSky: the
  // shares of the light under the layer and of the zenith's that a streak in its own shade sends, streakGlow the
  // open horizon's, streakBodyWarm the level red light's on its under side; streakRagged: the fine field's share
  // in its edge; streakBodyAcrossKm by streakBodyAlongKm: the cells of its own field. All FITTED by eye
  // to the approved Now pictures' dark mauve streaks 4 to 7 degrees up at the left; no measurement is claimed.
  streakTallKm: 0.15, streakSteps: 4, streakSoftKm: 0.1, streakBodyEdge: [0.47, 0.57] as readonly [number, number], streakPerKm: 10,
  streakBodyAcrossKm: 8, streakBodyAlongKm: 32, streakBodyWarm: 0.16, streakRagged: 0.25,
  streakNearKm: [7, 11] as readonly [number, number], streakFarKm: [30, 44] as readonly [number, number], streakUnder: 0.15, streakSky: 4.4, streakGlow: 0.03, streakFarShare: 0.7,
  streakTurnDeg: 47, streakAcrossKm: 20, streakAlongKm: 56, streakEdge: [0.485, 0.565] as readonly [number, number], streakDensity: 0.6, streakShade: 0.7, streakWarm: 0.15, streakFarShut: 0.8, streakUp: [0.14, 0.22] as readonly [number, number],
  // The bank's far feet on the sea's edge, in the kind with the break: the lowest sky darkens into the sea.
  // seaEdgeUp: the sine of 0.22 degrees, MEASURED on the three approved Now pictures (the fall of luma begins 8 px
  // over the horizon's row at 2816 wide, where 2092 px is the focal length: atan(8 / 2092)). seaEdgeShade: FITTED
  // (the pictures stand at about 0.8 of the sky's level on the row itself, in display values). The sea's join
  // reads this share (water/, read only), so the two fall together.
  seaEdgeUp: 0.0038, seaEdgeShade: 0.35,
  // horizonHold: the share of the cloud that stands to the horizon in the kind with the break (the far streaks'
  // even shade), where every other kind fades it out over horizonFade. FITTED to the join on the horizon's row,
  // MEASURED on the three sizes at frame 600, columns 2 to 12 %, the sky's last row to the sea's first, joined with
  // the water's row: without it 186,137,117 to 160,118,96 on Desktop, 189,129,121 to 181,123,108 on iPad and
  // 150,83,96 to 129,62,78 on iPhone (a step); with it 151,112,87 to 153,114,90, 173,110,100 to 179,120,104 and
  // 123,50,68 to 124,56,73.
  horizonHold: 1,
  bodySunCos: [0.65, 0.95] as readonly [number, number], bodyGap: 0.85, bodyShadeAir: 0.9, bodyMassShade: 0.75,
  // Of the light the bands throw on, the share that still comes from near the sun's direction and so lights the low
  // air with the haze's forward ring; the rest lights it evenly. FITTED to Desktop 01's horizon band (0 leaves the
  // band 20 to 30 short at every column, 1 lays a pale wash at the frame's sunward edge). A starting number.
  thrownKeeps: 0.6,
  // The air below this height, km over the ground, stands in the bands' shade; between the layer's base (1.5) and its
  // top (4), since the air between the clouds is lit in part. A starting number.
  shadeTopKm: 2.2,
  // The rain's own light: the underside's colour times rainUnder and this share of the horizon's light. Fitted to Desktop 01.
  rainUnder: 2.3, rainShare: 0.06,
  // The sun's light a band lets through and throws on: forward share and the even share; how fast thick cloud shuts it out.
  // sunPeak, the strength of the forward share, was 0.8; at 0.35 (FITTED to the three pictures) the cloud nearest the
  // sun's bearing no longer stands pale against the sky.
  // D99: 0.18 (FITTED: iPhone's left edge and low left and iPad's right calmer, the left of Desktop's glass unmoved).
  // D108: the cloud between the eye and the low sun throws the sun's direct light on through itself. throwForward is
  // the width of that forward peak (the asymmetry of a Henyey-Greenstein lobe), throwGain its strength. Both FITTED to
  // the three rose points at the left of Desktop 01 with the far left column's luma, the top of the frame and the
  // right columns held within 3 display values. D169: throwGain was 0.8; FITTED down to 0.2 on the shallow air, where
  // the throw stood as pale tan streaks 6 to 10 degrees up at the left of iPad 01 and Desktop 01 (the pictures are
  // dark there and lit only low); the low light it gave is now the authored glow's. D190: 0.1, FITTED with the far bands (at 0.2 the far bands' broader
  // lit streaks stood 24 red over the picture two thirds down the left edge of iPad 01).
  throwForward: 0.5, throwGain: 0.1,
  // The run of a sight line through the bank's layer over which its gaps close to the bank's mean. FITTED to the far
  // left rose point of Desktop 01 (the gap there was too open, D108) with the left edges' spread.
  runCloseKm: 30,
  // D190, the far bands. A sight line at slope y runs (topKm - baseKm) / y through the layer; where that run is long
  // against farBandRunKm the bands' field is read farBandTimes as large across the bands and farBandLongTimes along
  // them. Starting numbers: farBandRunKm is runCloseKm's; farBandTimes sets a far streak about a degree apart at 3 to
  // 5 degrees up, where the approved pictures show 5 to 6 streaks across the lowest third of the sky.
  farBandRunKm: 30, farBandTimes: 10, farBandLongTimes: 2,
  // D205: sunEven was 0.08 everywhere; a far band is seen edge on through the bands before it, so the eye gets its
  // even light less by farLitShut of the far reading's share (farRun). FITTED to iPad 01's right 3 to 4 degrees up
  // (red 2.35 times the picture's; 1.17 with no even light at all). farBandTimes was 6.
  sunForward: 0.62, sunEven: 0.1, farLitShut: 1, sunPeak: 0.18, shutOut: 2.5, thickShut: 0.94,
  // Earth's curve, as the share that keeps the layer from running to infinity at the horizon (base height over the
  // distance to the horizon at that height, sqrt(2 R h) = 138 km).
  curve: 0.0109,
};

/** The fill lights' sources. */
export const FILL = {
  // The sea throws back this share of what falls on it. STATED: https://en.wikipedia.org/wiki/Albedo (open ocean 0.06).
  seaAlbedo: 0.06,
};

// A change of size (the frame's seam WorldFormat.reflow, whose share is the move's eased place, the part of the way
// the frame's width has gone): `at`, the share at which the layout of the instant changes its name, by the two
// layouts. From the layout's own rule (src/ui/layout/layout.ts LAYOUT_RULES: Desktop from 1300 px, iPad from 931 px,
// 24 px of give past the boundary) and the three frames' widths (config sizes: 393, 1194, 1408): up at 955 and 1324
// px, down at 1276 and 907 px. MEASURED to agree on tree 36's capture: iPhone to iPad flips between 949.9 and 959.2
// px, iPad to Desktop between 1322.3 and 1324.9, Desktop to iPad between 1279.7 and 1274.5, iPad to iPhone between
// 912.0 and 892.7. `half`: the cross's reach each side of it, in the same share; AUTHORED, about 8 frames of the
// move's 120 there, and short enough that the sky is each layout's own at the move's half, where the type is judged.
// A pair with no row mixes by the share alone. `lean`: the cross's centre stands `lean` halves from the flip, so -1
// ends it at the flip and 1 begins it there. The two iPhone moves lean wholly to the iPhone's side: MEASURED by the
// type's judge, the iPad's hours need the iPad's sky whole (runs over the limit rose by 2 to 3 under a part iPhone
// sky), and the iPhone's type does not mind a part iPad sky (6 became 5 and 4 at an even mix).
export const REFLOW_TURN = {
  at: { 'iphone>ipad': 0.7016, 'ipad>desktop': 0.6075, 'desktop>ipad': 0.6168, 'ipad>iphone': 0.3583 } as Readonly<Record<string, number>>,
  lean: { 'iphone>ipad': -1, 'ipad>iphone': 1 } as Readonly<Record<string, number>>,
  half: 0.1,
  // whole: the sets that go by the move's share alone, from its first frame to its last, not by the short cross. The
  // clear day's far banks (uHeaps: the layout's share of their height and the right bank's turn along the line, 17
  // degrees between iPad and Desktop, a quarter of Desktop's width): by the short cross the right bank crossed that
  // quarter in about 16 frames, 0.093 of it in the steepest one, and read as a jump (the lead's fault of 4:41 PM MT,
  // Dec 11, 2026: "the right cloud jumps about 13% of the width in one frame at the iPad to Desktop flip"). By the
  // share alone it travels the whole move long, 1.5 / 120 of the way in its fastest frame. The bank is a body with a
  // place, not a level of light under the type.
  whole: ['uHeaps'] as readonly string[],
  // wholeSpan: the part of the move's share in which such a set travels, by pair; a pair with no row has the whole
  // of it. Desktop's readings stand on the line right of the bank's place there, and the bank's place on iPad is
  // right of them, so by the whole share the white bank passed behind PRESSURE and SUNSET for about half a second
  // each way (SEEN by the lead on the sheet of 5:05 PM MT, Dec 11, 2026, and by me on crops of frames 300 to 316
  // into Desktop and 48 to 60 out of it). Into Desktop it has arrived by the move's half, before the readings come
  // down to the line; out of Desktop it leaves at the half, when they have risen from it. It eases out of the one
  // and into the other (a square), so it starts and stops with no corner: 3.11 / 120 of the way in its fastest frame (reckoned from the two curves; tests/sky-reflow.test.ts holds it under 3.2).
  wholeSpan: { 'ipad>desktop': [0, 0.5], 'desktop>ipad': [0.5, 1] } as Readonly<Record<string, readonly [number, number]>>,
};
// The cross's price, held by tests/sky-reflow.test.ts and read by nothing that draws: the most any set of the sky may
// move between two frames one apart in a change of size, as a part of the way between its two layouts. Today 0.0933
// at the most (iPad to iPhone; the cross's soft step at its middle, 1.5 over 2 x `half`, times the move's own swell,
// 1.5 at its middle, over the shortest move's 120 frames: 0.0938 where the two middles meet). MEASURED on what it
// costs the picture, sunny at noon, iPhone to iPad, the low sky's band: 8.40 levels of 255 at its steepest pair two
// frames apart, against the tree's 4.52 there, for a step of 22.89 at the flip become 3.68 beside 3.79 and 3.52.
// AUTHORED a little over today's: a shorter cross, or a shorter move, is seen here before it is seen in the picture.
export const REFLOW_STEEPEST = 0.1;

// The clear day's blue. AUTHORED and named as such, not physics (the low glow of D148 is the precedent): the approved
// pictures' day is a deeper and purer blue than the air's own light, as a photograph taken through a polarising filter
// is. MEASURED on the approved Showcase Sunny against the air alone at the same exposure, left sky, top of the frame:
// 4, 49, 90 against 24, 53, 82; at the horizon 63, 126, 168 against 86, 95, 102. deepen: what the clear air's light is
// multiplied by, by channel, where it is SEEN (the sharp sky, the panorama and so the mirrors); the light that falls
// on the bodies and the sea is the air's own and does not take it. Only a clear kind (NIGHT.clearKinds) takes it, and
// only by day: none of it up to sunDeg[0], all of it from sunDeg[1], so a dusk keeps its own colours.
// sunDeg stood at 20 and 45, read off Sunny's noon alone (fault D608, the lead's of 3:08 PM MT, Dec 12, 2026: the
// live card on Denver at 2:57 PM, 98 minutes before sunset, read as dusk, slate navy with a rose band on the line).
// MEASURED on main d881decf: Denver's sun on Dec 12 stands 27.2 degrees up at noon and 14.1 at 2:57 PM, so a winter
// day had a fifth of the blue at noon and none after about 2:05 PM; in June the same slate stood at 6:00 PM, the sun
// 26 degrees up and two and a half hours from setting (sky top 40, 68, 101 and at the line 114, 113, 133, against
// noon's 41, 87, 132 and 168, 183, 194). A real sky is a day's blue until the sun is a few degrees over the line:
// the warm hour is taken as the sun under about 6 degrees (STATED: https://en.wikipedia.org/wiki/Golden_hour_(photography)).
// So the blue enters from 6 degrees and is whole at 16, and the low sun's warm band (LOW_SUN, whole under 3 degrees
// and gone by 12) takes the line over as it leaves. AUTHORED; the two heights are FITTED by eye on the lab pair.
// deepenLow: the same at the horizon, where the picture's sky is brighter and bluer still than the air's own pale
// band; between the two the share of deepenLow falls as exp(-sine of the height / lowUp).
// FITTED to that picture's clear sky at seven heights over its line (the lead's order of 12:46 AM MT, Dec 7, 2026:
// the picture has a pale band on the line and ours had none; the first fit took the picture's lowest rows a fifth of
// the frame over the line, so the band was never in it). Heights are shares of the frame's height over the line, on
// the close view. MEASURED on the line and at 0.02, 0.05, 0.08, 0.12, 0.2 and 0.3: ours stands at 155, 175, 192;
// 154, 177, 193; 140, 170, 190; 123, 159, 185; 103, 145, 177; 74, 123, 163; 50, 103, 148 against the picture's
// 150, 171, 188; 160, 178, 193; 152, 174, 192 (read at 0.045); 122, 158, 185; 111, 154, 186 and 93, 142, 179 (two
// readings round 0.12); 70, 125, 164; 47, 102, 148. Higher up ours is the lighter: 30, 86, 134 at 0.45 against the
// picture's 25, 75, 124 at 0.5.
// lowByLayout: the band's share by layout, of the way from deepen to deepenLow at the line; a layout not named has
// the whole band. iPad (the lead's ruling of 3:00 AM MT, Dec 7, 2026): the ring's hour words stand on the line
// there, next to the open middle of the shade's field, where no fall of the field reaches them without a rim one
// can point at (two trials of the form, both judged and both left); so the band itself is lower on iPad, at a
// share at which the type's judge reads no word under 3 to 1 in sunny, cold, windy and hot (the lead's YES of
// 3:16 AM MT). It is no higher because Hot's "8 PM" reads 3.20 to 1 at this share. AUTHORED.
export const CLEAR_DAY = {
  deepen: [0.9, 1.76, 2.42] as readonly [number, number, number],
  deepenLow: [4.3, 5.4, 6.85] as readonly [number, number, number],
  lowUp: 0.08,
  lowByLayout: { ipad: 0.2 } as Readonly<Record<string, number>>,
  // lowSunDegByLayout: the sun heights between which a layout's band comes in (none of it up to the first, the
  // layout's whole share from the second); a layout not named has its share at every height. iPad (D639, the lead's
  // of 6:07 PM MT, Dec 12, 2026): since D608 the day's blue stands from 16 degrees of sun and not only near noon, so
  // the band lies behind the ring's words for hours more of a day, and the rain's share in blue ink at the ring's two
  // ends on the line fell from 6.17 to 1 on main (whose sky was a dusk by then) to 4.21 at Showers' 7:10 PM, the sun
  // 13.5 degrees up (MEASURED by TYPE's judge and by my lab copy of it alike; the term is 4.5). The shade's field is
  // at its whole depth there, so the band itself gives way: on iPad it enters from 16 degrees and has its share at
  // 28, just under Cold's winter noon (28.15 degrees), the lowest own hour of a kind that has the band, so every
  // kind's own hour stands to the bit. MEASURED on the lab's frames with the type off, the light behind that word
  // at 7:10 PM: 0.210 at the share 0.2, 0.197 at 0.1 (the word then 4.41), 0.182 with none (4.58). The same word
  // reads 3.36 at Showers' own 1:00 PM on main and here alike, and 4.02 at 6:00 PM here (5.38 on main): the day's
  // sky is brighter than the dusk it replaces, and no share of this band brings 6:00 PM to 4.5. AUTHORED.
  lowSunDegByLayout: { ipad: [16, 28] } as Readonly<Record<string, readonly [number, number]>>,
  sunDeg: [6, 16] as readonly [number, number],
  // topSunDeg: the same two heights for the high sky's share alone (deepen); sunDeg above is then the line's
  // (deepenLow), the far banks' and the high cloud's. With one pair of heights the last hour of a day was a dusk with
  // the sun up (MEASURED on the lab pair of 4:19 PM MT, Dec 12, 2026: Denver's 4:00 PM of Dec 12, the sun 5 degrees
  // up and 35 minutes from setting, navy 21, 51, 103 over an orange line). In the warm hour the sky overhead is still
  // blue and only the low sky turns warm (STATED: https://en.wikipedia.org/wiki/Golden_hour_(photography)), so the
  // high sky's blue enters from just under the line and the line's own only once the warm band thins. FITTED by eye
  // (0 and 10 left 4:15 PM, the sun 2.6 degrees up, a royal blue: hue 216 at the top against the day's 208).
  topSunDeg: [-1, 8] as readonly [number, number],
  // deepenLate, lateSunDeg: the high sky's gain while the sun is low, in place of deepen: whole up to lateSunDeg[0],
  // deepen's own from lateSunDeg[1]. The air's own blue turns to violet as the sun sinks (its light has crossed the
  // ozone on a long way, which takes the green out), and deepen, fitted at noon, only made that violet brighter: the
  // last hour was a royal blue (the lead's of 4:54 PM MT, Dec 12, 2026; MEASURED at Denver's 4:00 PM of Dec 12, the
  // sun 5 degrees up: hue 215 at the top and 228 a third of the way down, against 204 to 210 on the approved Sunny
  // and Partly Cloudy). So with the sun low the gain gives more green and less blue. FITTED by eye to that hue.
  deepenLate: [0.4, 2.2, 2.1] as readonly [number, number, number],
  lateSunDeg: [5, 9] as readonly [number, number],
  // A kind's own row: its own gains and the sun heights between which they come in, in place of the row above.
  // cold: the approved Showcase Cold's air is a pale icy blue well up the frame (the air of a hard frost is full of
  // fine ice crystals, diamond dust, which scatter every colour alike and so whiten the blue:
  // https://en.wikipedia.org/wiki/Diamond_dust), and ours was the common deep blue at a quarter share, its sun
  // (28.15 degrees) standing low in the common row's heights. FITTED on the close view at the outer eighths, by
  // height over the line. MEASURED before, at 0, 0.16, 0.32, 0.48 and 0.64 of the frame from the top (the line at
  // 0.72): ours 14, 51, 89; 22, 59, 98; 33, 71, 110; 52, 88, 125; 87, 116, 145 against the picture's 20, 63, 108;
  // 41, 86, 132; 70, 114, 157; 99, 138, 173; 139, 163, 182. Its sun heights are low so the winter noon has the
  // whole of it and the twilight none. A first form: the picture's pale reaches higher than one fall can follow.
  // Its heights are the common row's since D608 (they stood at 8 and 24: the pale was half gone at 3:00 PM of its
  // January day and gone by 4:00 PM, an hour before sunset); its own hour, 28.15 degrees, has the whole as before.
  // hot: the common gains between its own heights. Its approved hour stands 11.91 degrees up with no day blue in
  // it, so the blue enters only over that (none at 16, whole at 24: with 12 and 20 its 6:40 PM, the sun 18 degrees up,
  // drew a candy pink band on the line where main has a mauve dusk) and the picture's frame stands to the bit.
  byKind: {
    cold: { deepen: [1.6, 2.4, 2.75], deepenLow: [4.2, 4.3, 4.0], sunDeg: [6, 16] },
    hot: { deepen: [0.9, 1.76, 2.42], deepenLow: [4.3, 5.4, 6.85], sunDeg: [16, 24] },
  } as Readonly<Record<string, { deepen: readonly [number, number, number]; deepenLow: readonly [number, number, number]; sunDeg: readonly [number, number] }>>,
};

/**
 * The far banks of a clear day (PARTS row sunny-horizon-cloud; the lead's ruling of 1:34 AM MT, Dec 7, 2026: the row
 * is the sky's). AUTHORED from the approved Showcase Sunny, which has two banks of small heaped cloud low over the
 * line, left and right of the sun's road, with lit heads and grey feet that sink into the pale air. They are far
 * heaps met at their sides: a field of many small heads on a chart of bearing by height, cut the harder the higher,
 * so the feet join into one rope and only the heads stand apart. They are in the seen sky alone: the panorama is not handed the
 * uniform, so no mirror and no light takes them (the picture's sea shows none).
 * byKind: the kinds that have them; every other kind's uniform is 0, 0, 0 and its sky is as it was. They come and
 * go with the clear day's blue (CLEAR_DAY.sunDeg), so there is none at dusk and none at night.
 * at: the two banks, each by its bearings from the heading (from, to), its feet's height over the line and its
 * highest tops over the feet, degrees; the right bank is the farther, so the lower and the smaller. endDeg: over how
 * many degrees a bank thins out at each end; thin: how much of the field is taken away there, so its last heads
 * stand alone. It is no less than the field's most over the feet's level (1 less cut's first number), so a bank
 * ends by its own field, in a soft tip, and not by a cut (the upright edge at the right bank's tip that the lead's
 * eye and the builder's found on the head of 3:53 AM MT, Dec 7, 2026; the bearings are 2 to 3 degrees the wider at the
 * ends that are seen, and the left bank's feet the higher by the sink over those 3 degrees, so the banks stand
 * where they stood). sink: the left bank is one rope that sinks toward the sun's road, degrees of height a degree of
 * bearing (MEASURED in the picture: feet at 0.078 of the height at the frame's left and 0.049 at x 0.22, tops at
 * 0.112 and 0.067).
 * tileDeg: the field's tile on the chart; fine: the share of the small round heads in it. cut: the
 * field's level a head must pass at the feet and at the tops; over the tops it rises by steep a height, so no head
 * stands higher. edge: the soft rim over that level; foot: how much the level rises again down to the feet's own
 * height, over footSoft of the bank's height, so a bank's underside follows its heads and is no ruled line. white: the lit heads as a share of the sun's seen light (MEASURED: the picture's whitest head,
 * 224, 220, 217, is 4.48, 3.95, 3.55 of light at Sunny's exposure, 0.8 of the sun's 5.44, 5.0, 4.43, and the air's
 * light in the cloud is the rest of it); grey: the
 * cloud's unlit side as a share of the air's light round it; dim: the share of the white on the feet; litUp: the
 * share of the height by which a head is fully lit; litIn: how far over the level its middle is fully lit, so a rim
 * is the greyer. byLayout: the share of a bank's heights over the line, feet and tops alike (iPad shows fewer
 * degrees to its height, so the same degrees would stand the bank high over the line), and the right bank's turn
 * along the line in degrees, so no body stands behind a word (Desktop's readings stand where the picture has the
 * right bank).
 */
export const DAY_HEAPS = {
  byKind: { sunny: 1 } as Readonly<Record<string, number>>,
  at: [[-39, -10, 3.3, 1.5], [18, 40, 1.9, 1.4]] as readonly (readonly [number, number, number, number])[],
  endDeg: 5, thin: 1.2, tileDeg: 10, fine: 0.35,
  cut: [-0.2, 0.62] as readonly [number, number], steep: 1.2, edge: 0.4, foot: 0.6, footSoft: 0.4,
  white: 0.74, grey: 0.3, sink: 0.07, dim: 0.55, litUp: 0.7, litIn: 0.55,
  byLayout: { desktop: [1, -17], ipad: [0.7, 0], iphone: [1, 0] } as Readonly<Record<string, readonly [number, number]>>,
};

/**
 * The windy day's high cloud (the row windy-high-cloud; MOTION 3.16: streaks of high cloud in a blue sky, which
 * billow along their length). One thin layer of ice cloud highKm up, met once where the sight line crosses it
 * (STATED: cirrus is made of ice crystals and stands at 9.5 km on average in the temperate zone,
 * https://en.wikipedia.org/wiki/Cirrus_cloud). byKind: how much of it a kind has; it comes and goes with the clear
 * day's blue, so there is none at dusk and none at night. lieDeg: the bearing of the streaks' long way, degrees
 * right of the frame's rest heading. AUTHORED from the approved Showcase Windy, whose streaks fan up and to the left
 * out of the line right of the middle; the wind that lays them is the high air's, which the data does not carry,
 * and not the wind at the sea. The streaks stand where the deck's own streak field (skyStreakTop) says, read
 * acrossTimes and alongTimes as large as there, so each is narrow and many times as long; soft: how far that field
 * is drawn toward its mean, so a streak's side is a soft one; thin: the share of the fibres' field that tears it.
 * fibre: the tile, km across and along, of the field of fibres that combs a streak along its length and billows
 * over the loop; fibreLeast: the share of a streak left between its fibres. bend: the tile in km of the slow field
 * that bows the streaks, and the km it moves them across their lie, so none is a ruled line. side: the sine of the
 * bearing from the lie between which the streaks thin out to none, so the sky over the picture's right stays clear.
 * lowUp: the sines of the height between which the streaks come out of the low air. white: the light a streak
 * adds, as a share of the sun's seen light; thin ice throws the sun's light on and hides little of the air behind.
 * Where type stands in the frame there is no streak (the shade's own blocks, shaders.ts), so the sky behind a word
 * is the clear day's blue. All but highKm FITTED by eye to the approved picture.
 */
export const CIRRUS = {
  byKind: { windy: 1 } as Readonly<Record<string, number>>,
  highKm: 9.5, lieDeg: 42, acrossTimes: 0.33, alongTimes: 0.14, soft: 0.6, thin: 0.7,
  fibre: [5, 250] as readonly [number, number], fibreLeast: 0.3, bend: [60, 4] as readonly [number, number],
  side: [-0.85, -0.3] as readonly [number, number], lowUp: [0.05, 0.3] as readonly [number, number], white: 0.7,
};

/**
 * The night's broken cloud (PARTS row partly-cloudy-night-sky-cloud): small cloud low and far off in the night sky of
 * `partly_cloudy_night`, seen from the side over the sea's line, as the approved Showcase Partly Cloudy Night shows it.
 * byKind: how much of it a kind has; the night's own share brings it in and there is none by day. farKm: how far off
 * the cloud stands; a place in it is a turn round the horizon and a height in km over the eye at that distance, the
 * round earth counted. round: whole tiles round the horizon of the slow field that says where the cloud gathers and
 * of the finer field of the pieces, whole so the round has no seam; tallKm: their tiles' heights in km; at: where in
 * its tile the slow field is read, which puts the large gathering at the left of the view and loose pieces at
 * the right. gather, gatherFrom: how strongly the slow field over its level adds to a piece and under it takes
 * from it, so a gathering closes into one mass and the sky between gatherings stays clear and the stars show. fine:
 * the levels of the sum from a piece's thin side to its body. baseKm, topKm: the heights between which the cloud
 * comes in and goes out, inside METHOD part 4's 1.5 to 4 km; at farKm it stands from 3.8 to 10.2 degrees up, the
 * height of the picture's pieces, clear of the sea's line and under the tabs of Desktop Now (19 degrees up: MEASURED
 * by a marker round on the built page). It runs behind the two lowest rows of Desktop Now's hours (from 6 degrees up). lit: the light a piece sends, by channel: a
 * pale blue grey, the moon's light on it from behind the eye;
 * rim: how many times that a piece's upper side sends more, the silver top, and dim: the share its under side
 * keeps. The upper side is where the piece thins toward the height: stepKm is the step up over which that is read and
 * gain how fast the light follows it. It is the upper side because the moon stands over the cloud behind the eye: at
 * the row's instant 18.9 degrees up at azimuth 272 with the view's heading 92 (MEASURED by astronomy-engine,
 * https://github.com/cosinekitty/astronomy ), and MOTION 2.3 has the heading put the real moon behind the camera in
 * the clear kinds. thick, core: a gathering's deep middle keeps less of the light, by thick at the sum's level
 * core, so the large mass reads dim and its edge bright.
 * swell: how far the pieces' field moves through its depth and back in a loop, half a small cell of the noise (12
 * cells to the tile, src/world/shared/noise.ts), so a piece keeps its place and its edges and inner shading change
 * and come home with the loop (MOTION 2.3's table, sky cloud in motion time: billows, no drift).
 * A piece hides the stars and the night's ground behind it by its own share. A STAND-IN, named as one: how much of
 * it there is is the kind's, not the data's cloud cover (METHOD part 4, law M7: the frame's air does not hand the
 * cover to the sky yet); its light is authored, since the night's ground carries no moon's light (NIGHT); the lit
 * side is the upper side always, not the side toward where the moon stands at another instant, since the stage does
 * not hand the sky the moon's place; and the dim middle is authored, not a shade reckoned through the cloud. All
 * but the heights' limits FITTED by eye to the approved picture and to the lead's order of 10:43 PM MT, Dec 7, 2026
 * (dim and large low at the left, clear of the tabs on Desktop Now) and of 1:00 AM MT, Dec 8 (the right pieces up at
 * the picture's 4 to 10 degrees, clear of the line; the left mass dim all through; the edges firmer).
 * edge, edgeWhole and the wider falls of baseKm and topKm, Dec 11, 2026 (a visitor's sweep of 3:41 PM MT read the cloud
 * at every size as "one wavy band cut flat above and below"; a FIRST FORM): the band came in over half a kilometre
 * and went out under the last 0.6 km, the pieces' own share cut by it, so both limits stood as level lines. Now the
 * falls are 1.1 and 1.2 km and what they take is taken from the pieces' field (edge at the limit itself), so toward a
 * limit a piece is smaller and stands apart; edgeWhole: the band's share times this is what is left of a piece's
 * cover, whole from a quarter of the fall, so nothing stands at the limit itself. The limits are where they were.
 */
export const NIGHT_BROKEN = {
  byKind: { partly_cloudy_night: 1 } as Readonly<Record<string, number>>,
  farKm: 22, round: [2, 12] as readonly [number, number], tallKm: [12, 3] as readonly [number, number], at: [0.22, 0.083] as readonly [number, number], gather: 3.5, gatherFrom: 0.6,
  fine: [0.62, 0.7] as readonly [number, number], baseKm: [1.5, 2.6] as readonly [number, number], topKm: [2.8, 4] as readonly [number, number], edge: 1.2, edgeWhole: 4,
  lit: [0.012, 0.02, 0.031] as readonly [number, number, number], rim: 0.6, dim: 0.5, stepKm: 0.8, gain: 2.5, thick: 0.85, core: 1.05, swell: 1 / 24,
};

/**
 * Exposure as a fixed curve of the sun's height (METHOD part 4, LOOK 5): [degrees, exposure], joined by straight lines.
 * The row nearest the showcase moment (7.5 degrees) is set beside the pictures. The last row is FITTED to the approved
 * Showcase Sunny (sun 73.7 degrees up, exposure 0.48 by this curve): the clear day's left sky a quarter of the way down
 * the frame and at the horizon then stand at the picture's luminance (0.054 against 0.056, 0.161 against 0.188); at the
 * 0.3 it began with the same two stood at 0.027 and 0.069, a day half as bright as the picture's. The others are
 * starting numbers.
 */
export const EXPOSURE_CURVE: ReadonlyArray<readonly [number, number]> = [
  [-18, 6.0], [-6, 2.4], [0, 0.95], [7.5, 0.5], [20, 0.42], [90, 0.5],
];

// The low glow on the horizon (D148). AUTHORED, not physics: a painted light of the approved pictures. One scatter
// of the stage's sun gives about a quarter of it that far from the sun (iPad 01's peak stands 23.6 degrees from the
// sun and is brighter than the sky nearer the sun), so the picture wins and the glow is laid in as a band that only
// adds. Its colour is the model's own: the sun where it meets the low cloud, after farKm of the low air. Its four
// numbers are FITTED per layout to that layout's approved picture, since one band in the world's azimuth cannot meet
// all three (README, Two approved pictures disagree): atDeg, degrees from the heading along the horizon (left is
// negative); reachDeg and heightDeg, the two measures of its one smooth fall along the horizon and up from it (the
// glow is exp(-r^fall / 2) of the distance r from its foot in those measures: no flat top and no end, D158); gain,
// the share of that sun it adds; tint, AUTHORED by layout (D158): the pictures' glow is rosier than the model's sun,
// so each channel of the gain is turned by it; behindCloud, the share of the glow that the sky's cloud on the line of
// sight hides: on Desktop 01 the light lies on the bank itself; on iPad 01 it shows through the bank in part (hidden
// wholly, the left edge had none of it, D169). With no layout
// given the glow is off. The glow stands farKm off, so only the cloud nearer than that hides it: the layer's base
// is nearer than farKm on a sight line from about 2 degrees up, and the hiding comes in from hideFromKm to farKm of
// that distance (FITTED: with the hiding on the whole height the strip at the horizon lost its light, Desktop 01 at
// 1.5 degrees up 181 to 153 against the picture's 177). On Desktop 01 the cloud over the glow now hides 0.45 of it
// (0, 0.9, 0.5, 0.4 and 0.45 tried against the picture's far left at 5 degrees up); iPad 01's and iPhone 01's gains
// came down with it, since their strip at the horizon is no longer hidden, and iPad 01's reach to the left to 2.5.
// Desktop 01 since: the cloud nearer than the glow hides the whole of it (behindCloud 1, it was 0.55), so the far
// streaks stand dark before the light as in the picture (their darkest fifth, 2.7 to 5.2 degrees up at the left,
// read 116, 89, 94, now 109, 82, 92, the picture 83, 53, 73), and the tint's green is 1 (it was 1.3): the light read
// tan where the picture's is rose (9 px over the horizon's row at the left 174, 135, 111, now 175, 127, 111, the
// picture 175, 124, 120). The strip under 2 degrees keeps its light as before (hideFromKm).
export const LOW_GLOW = {
  farKm: 30, fall: 3, hideFromKm: 15,
  // sunDeg: the sun's heights between which the authored glow leaves as the sun climbs, whole under the first and
  // gone over the second (Dec 12, 2026; the lead's ask of 6:36 PM MT). The glow is a light of the LOW sun under the
  // break, FITTED to the approved Rainbow at its own hour (the sun 7.5 degrees up), and it is drawn in the sun's own
  // band light, which grows several times over as the sun climbs: on the made day's 1:00 PM (the sun 73.7 degrees up)
  // the same gain stood as a bright lilac bar on the line under a dark navy sky, the Sun page's Desktop pixel x100
  // y520 177, 170, 220 against 46, 66, 88 with the glow off (MEASURED by knock-out on main 80977ca5). The fall
  // follows the sun's height, not the clock (D608's rule). AUTHORED: the first height stands over the Rainbow's own,
  // so its own hour is as it was, to the bit; a warm light on the line is of the first and last hour of the day
  // (https://en.wikipedia.org/wiki/Golden_hour_(photography)).
  sunDeg: [9, 18] as readonly [number, number],
  // endFrom: on the short right side of a light that runs long to the left (iPad 01), the shares of its reach
  // between which the distance along the horizon goes over to its root, so the light thins out over a long way (D190).
  endFrom: [0.5, 1.5] as readonly [number, number],
  // leftReach: the fall along the horizon to the left of the foot, in reachDeg (iPad 01's light runs on to the left
  // edge and ends short on the right).
  // The bars and wisps that once crossed the glow (D169, D190) are out: every layout had set their share to 0 since
  // D261 (both First look critics read them as dead-straight lines in the haze), and the bank's bodies with height
  // cross the glow. Their text multiplied the glow by exactly 1 and read the noise three times a pixel for it.
  // ownByKind: a glow with a light of its own, by kind (the lead's order of 7:00 PM MT, Dec 6, 2026: snow's glow). A
  // STAND-IN, named as one. Showcase Snow has a warm strip on the horizon at the far left, ten minutes before sunrise:
  // the dawn under the far edge of the deck. The model's deck is shut all round and its sun is under the horizon, so no
  // light of the model's own reaches that strip, and the picture wins on look. Its place is not authored: it stands at
  // the sun's own bearing (38 degrees left of the heading at the kind's test time, past the frame's left edge on
  // Desktop, so the frame holds its right side). AUTHORED and FITTED to the picture: reachDeg and heightDeg, the two
  // measures of the same fall as above (the picture's strip is 200, 165, 150 from the left edge to 0.13 of the width
  // and gone by 0.3; half as bright 25 px of 1584 over the line); light, its light by channel in the sky's own
  // measure. sunDeg: the sun's heights between which it comes in and between which it goes again, so the strip is a
  // thing of the dawn and the dusk and no other hour has it.
  ownByKind: { snow: { reachDeg: 14, heightDeg: 0.45, light: [1.05, 0.4, 0.055], wide: [0.0551, 0.0867, 0.1881], sunDeg: [-8, -4, 0, 3] } } as Readonly<Record<string, { reachDeg: number; heightDeg: number; light: readonly [number, number, number]; wide: readonly [number, number, number]; sunDeg: readonly [number, number, number, number] }>>,
  // The own glow's form (the lead's ruling of 12:57 AM MT, Dec 7, 2026): a LEVEL STREAK, the same height along its
  // length, not the fall above (whose foot lies past the frame's edge, so it stood as a wedge that widened to the
  // edge). ownLiftDeg: how far its middle stands over the line, so the dark far air shows under it (the picture's
  // 0.03 of the frame's height on Desktop); its height falls from the middle by the same power as the fall above, in
  // the kind's heightDeg. ownEnd: the shares of the kind's reachDeg along the horizon between which it ends softly.
  // wide, wideDeg: the wide part of the same glow (the lead's ruling, the same hour: one term, its mean in the
  // ring's light so the bodies see it): a smooth bell round the same foot, the light wide at its middle, of the
  // measures wideDeg[0] along the horizon and wideDeg[1 to 3] up by channel, degrees. AUTHORED and FITTED to Showcase
  // Snow's left third (see the report of the head).
  // wide and wideDeg again, Dec 14, 2026 (the lead's D1790 (5), LAB): FITTED with Snow's twilight row at 7:10 AM
  // against the approved picture (DECK_SHEET.duskByKind, where the figures stand). They were 0.125, 0.12, 0.135 and
  // 15, 9, 13, 22. wideDeg is read by the wide glow alone, and only Snow has one.
  // wide once more, Dec 14, 2026 (the lead's order of 8:12 PM MT, the type the limit, LAB): the kit's judge read the
  // hero's second line on Desktop at 7:10 AM ("Feels like 20° · High 30° · Low 24°", ink 0.88, limit 0.141) on 0.173
  // with the fitted row (0.0888, 0.1313, 0.209) and on 0.168 on main (a9d053c3); with no wide glow it reads 0.031,
  // so the glow is nearly all of that ground. The light is cut by channel to 0.62, 0.66 and 0.9 of itself, so the
  // box keeps its blue: 0.136 by the kit's judge in the lab build. Drawn and dropped: the bell made wider along the
  // horizon with the ring's mean kept (31 degrees: the evening's right third rose 3 to 9 levels from 5:10 to 5:37
  // PM), and lower bells with the ring's mean kept (the box grew lighter). Cost to the picture: the plain rms of
  // the sky's 24 boxes 8.4 became 10.5 (main 15.9). The ring's mean falls with the light, so at 0.71 of the light
  // on every channel the frames from 5:10 to 5:37 PM fell 0.3 to 0.8 levels (MEASURED, Desktop, text off).
  // ownEnd, ownThin and ownFall, Dec 11, 2026 (a visitor's sweep of 3:41 PM MT read the streak on Desktop as "a pale
  // flat bar at the left edge on the horizon, cut square at its right end"; a bar is a missing part by order 278): the
  // end was 0.6 to 1.05 of the reach at one height to its last pixel, and its height fell by the low glow's own power
  // (fall, 3: a flat top with hard sides). Now it goes out over 0.3 to 1.1 of the reach and thins to ownThin of its
  // height as it goes, and its height falls by ownFall (2, a bell: soft above and below, as the picture's strip is).
  // Drawn and dropped: 0.35 to 1.45 with ownThin 0.3 and the power 3, a long hard needle. Level still, as the ruling
  // asks: its middle keeps one height over the line. The ring's mean (./air.ts) counts the end's two shares and the
  // bell, not the thinning. A FIRST FORM.
  // ownEnd and ownThin again, Dec 12, 2026 (KINDS' find of 7:01 AM MT on the film's close-up of Snow: "a flat orange
  // streak with a pointed right end ... it reads as a cut bar, not a sun or a glow"). At 0.3 to 1.1 with ownThin 0.45
  // the streak kept its whole light for a third of its reach and then ran to a point: a spearhead. The picture's strip
  // ends blunt and soft and has no point. Now it dims from 0.1 of its reach to 1.3 and thins only to 0.85 of its
  // height: a soft band that goes out. The two shares still sum to 1.4, so the ring's mean and every fill are as
  // they were, to the bit. LACKS: the picture's strip is broken into two or three bright patches and lies on a dark
  // far band; ours is one even band over open water.
  // The streak again and ownHalo, Dec 14, 2026 (the lead's D1927, item 3 and term (e): "the warm light on the line
  // is a flat peach bar with a hard top edge where the picture has a soft glow low at the left that fades to the
  // right"; LAB). MEASURED on the approved Snow, low left: the strip's brightest box 204 173 155 where ours stood
  // 224 190 170, and the air over it warmer than ours by 25 to 39 levels of red at the far left and 12 to 16 a
  // fifth of the way in. So the streak's light is 0.55 of what it was (1.9, 0.72, 0.1), its reach 14 degrees (15),
  // its middle 1.05 degrees over the line (1.15), and over it stands a soft part of the same light. ownHalo: that
  // part's share of the streak's light, how many times as tall and how many times as long as the streak it is. It
  // comes in over the streak's middle only, so the dark far air under the streak stays. FITTED at 7:10 AM, Desktop:
  // the far left box (the first tenth across, 0.80 to 0.90 of the sky's height) 121 126 156 for the picture's
  // 122 133 152 (it was 87 116 158); the plain rms of the sky's 24 boxes 9.0 (10.5). The type is the limit: the
  // hero's second line stands 6.5 to 7.2 degrees over the line at the far left, and the kit's judge reads it on
  // 0.139 of 0.141 with 0.25, 4, 1.2 in the lab build; 0.2, 4.9, 1.2 read 0.142 (over) and 0.24, 4.2, 1.2 0.140.
  // Drawn and dropped: 1.5 times as long (the bar grew longer); the middle 0.95 to 1.0 over the line (the glow sat
  // on the line). LACKS: the picture's glow is patchy and lies on a dark far band; ours is one even glow.
  ownLiftDeg: 1.05, ownEnd: [0.1, 1.3] as readonly [number, number], ownThin: 0.85, ownFall: 2,
  ownHalo: [0.25, 4, 1.2] as readonly [number, number, number],
  wideDeg: [20.764, 9.183, 12.486, 16.237] as readonly [number, number, number, number],
  // The rows since the lead's ruling of 4:48 AM MT, Dec 7, 2026 (the lilac left of the middle, the type the limit),
  // FITTED to strips 2% of the frame high over the horizon's row on each layout's approved Now picture, medians,
  // MEASURED on the stills of the head's report. Desktop: wider, lower and bluer (it was reach 12, height 3.5, tint
  // 1, 1, 3.2): left of the middle at the line 154, 111, 95 became 171, 126, 124 against the picture's 169, 125, 136,
  // and the lower height keeps the light under the summary's second line, which stood at 3.31 to 1 and stands at 4.07
  // (with the old height and the wider reach it fell to 2.92). iPad: wider and lower (it was reach 2.0, height 2.2):
  // left of the ring at the line 152, 103, 106 became 172, 118, 117 against 198, 142, 145; the reach stops at 3.1
  // because the hour ring's 8 PM stands on the line there (3.76 to 1; at reach 3.6 it was 3.22: both read by the judge at 12:00, not at the kind's own hour), and the same line
  // of the summary rose from 2.99 to 7.07. iPhone: more of it and less red alone (it was gain 0.16, tint 1, 0.15,
  // 2.8): the far left at the line 145, 86, 108 became 156, 100, 116 against 163, 97, 123.
  // underDown (the lead's ruling of 7:16 AM MT, Dec 7, 2026, look B): how far the warm light on the under side of
  // the day bands and masses (the low sun under the layer and the skim, DECK.sunUnder and DECK.skimLit) is brought
  // down on this layout where the break stands, 0 none and 1 all; underDownSky of it comes off the hanging bodies'
  // share of the sky's light (DECK.streakSky). AUTHORED by layout as the glow is, FITTED to iPad 01's low left, the
  // left strip's medians: 0.13 of the frame's height over the line 121, 102, 114 became 101, 83, 97 against the
  // picture's 73, 62, 92; at 0.2, 89, 85, 111 became 65, 69, 97 against 41, 52, 84; at 0.3, 40, 59, 100 became
  // 30, 45, 83 against 21, 37, 67 (MEASURED in the lab of the look, frame 240). 0 on Desktop and iPhone: their
  // stills are the same to the bit.
  // Row 618 and the sky under the cloud on rainbow (the lead's D1311, Dec 13, 2026): the light reaches under the hero
  // and turns from orange to lilac on iPad, and reaches further right on iPhone. FITTED by eye beside approved 01 and
  // MEASURED at frame 600 with the type off. iPad (it was reach 3.1, height 1.5, tint 1, 0.66, 2.8): the three cells
  // under the cloud (rows 417 to 521 of 834, columns 4 to 6 of 12) 92, 90, 84 became 122, 116, 105 against the
  // picture's 115, 121, 114. iPhone (it was reach 9, height 2.4, gain 0.22): the strip right of the ring on the line
  // (200 by 30 at 460, 1462 of the picture) 101, 76, 94 became 124, 85, 102 against 121, 93, 102.
  // The type is the limit, read by the kit's judge at the kind's own hour: on iPad the ring's 8 PM stands on 0.117 of
  // its 0.141 and the summary's second line on 0.139 of its 0.183; at height 2.175 that line stood on 0.204 and failed.
  // Not mended by it: the upper sky stays navy where the picture is slate lilac, and the picture's streaks are missing.
  // levelDeg (0: none): the sun's height whose light the glow keeps while the sun stands higher (air.ts, glowHeld). The
  // glow is drawn in the sun's band light, and that light as shown grows 1.2, 1.5 and 2 times by channel from the
  // kind's own hour (the sun 7.54 degrees up) to 7:30 PM (9.63) and 1.6, 2.4 and 5 times to 7:20 PM (11.4), before
  // LOW_GLOW.sunDeg has taken much of it away; with iPad's lilac tint the kit's judge read the summary's second line on
  // 0.196 over its 0.183 at 7:30 PM (main 0.130) and, with the gain at 0.8, on 0.198 at 7:20 PM (MEASURED, Dec 13,
  // 2026). AUTHORED: 7.6 stands just over the kind's own hour, so that hour is as fitted, to the bit. With it, and
  // iPad's height at 1.725 (it was tried at 1.83), that line stands on 0.159 at 7:20 PM and 0.160 at 7:30 PM and the
  // ring's 8 PM on 0.111 and 0.119 (MEASURED in the lab of the look by the kit's judge).
  underDownSky: 0.4,
  byLayout: {
    desktop: { atDeg: -34, reachDeg: 18, heightDeg: 2.3, gain: 0.31, tint: [1, 0.85, 6.3], behindCloud: 1, leftReach: 1, underDown: 0, levelDeg: 0 },
    ipad: { atDeg: -15, reachDeg: 7.75, heightDeg: 1.725, gain: 0.74, tint: [0.68, 0.792, 6.16], behindCloud: 0.4, leftReach: 2.5, underDown: 1, levelDeg: 7.6 },
    iphone: { atDeg: -13, reachDeg: 13.5, heightDeg: 2.88, gain: 0.253, tint: [1, 0.4, 3.3], behindCloud: 0.5, leftReach: 1, underDown: 0, levelDeg: 0 },
  } as Record<string, { atDeg: number; reachDeg: number; heightDeg: number; gain: number; tint: readonly [number, number, number]; behindCloud: number; leftReach: number; underDown: number; levelDeg: number }>,
};

/** What here is not yet the kit's method. Listed in the report; the world's list of stand-ins is the world builder's. */
/**
 * The bank (D90): the data's cover is the mean over the sky, not the same share at every bearing. A slow field of
 * three long waves (waveKm, a hundred km and over; turnDeg from the sun's bearing), steady in time, gathers the
 * masses where it stands over edge[1] and leaves the sky clear under edge[0]. Each wave's phase is the kind's seed
 * times its seedStep, the fraction kept. The seed is FITTED: for `rainbow`, 21940 lays the bank low toward the
 * sun's side and leaves the top and the side away from the sun clear, as the three approved pictures show.
 * Only `rainbow` has a deck yet; another kind wants its own seed and the seed handed to the shader.
 */
export const BANK = {
  seed: { rainbow: 21940 },
  seedSteps: [0.6180339887, 0.7548776662, 0.569840291],
  waveKm: [180, 110, 140], turnDeg: [0, 60, 120], edge: [0.105, 0.143],
} as const;
/**
 * D140. The low veil: thin cloud and haze low toward the sun, past the shower's front, the sun's own glow at the
 * left of the horizon ("Sun breaking through"). It is a place in the world, not a patch of the frame: a bearing from
 * the sun, a range, a base and a top over the sea. A sight line meets it rangeKm out, at the height its slope and
 * the Earth's curve give. It is thin: it does not hide the sky, it ADDS the sun's light thrown once forward
 * (the sun x the lobe at the angle x (1 - exp(-depth))), and the sky behind is seen through it by exp(-depth).
 * The low air between the veil and the eye takes its share of both. Only a kind that has a break has it.
 * depth: the veil's optical depth along the sight line. forward: the g of its Henyey-Greenstein lobe (cloud drops
 * and wet haze, 0.85: 0.35 per sr at 23 degrees from the sun against the even 0.08). Both D140's numbers.
 * FITTED to iPad 01 (brightest at x 0.20, its top 1.4 to 1.8 degrees up, gone at x 0.32, weaker at x 0.08, and
 * nothing of it at iPhone's left edge): fromSunDeg, coreDeg, rightSoftDeg, leftFallDeg, topKm, rangeKm.
 * Starting numbers: the rest.
 */
export const LOW_VEIL = {
  rangeKm: 30, baseKm: 0.14, baseSoftKm: 0.08, topKm: 0.9, topSoftKm: 0.3, topRagKm: 0.3, ragTileKm: 2.5,
  fromSunDeg: 23, coreDeg: 0.75, rightSoftDeg: 2.25, leftFallDeg: 12,
  depth: 0.43, forward: 0.85,
} as const;
/**
 * The panorama. 1024x512 and 8 strips are METHOD part 4's. It holds the sky's half of the sphere (the sea below the
 * horizon is the water's own short function), so its rows are twice as fine as a whole sphere's would be.
 * softWidth and softHeight are the first blurred copy (a quarter of the size, its smaller copies below it);
 * softLods is how many halvings a roughness of 1 reads. Starting numbers.
 */
/**
 * The soft shade's amount by block (kit/03-METHOD.md part 15: "Where the brightest part of the scene inside a
 * rectangle is over that section's limit, the scene darkens that zone in its own colour ... and only as far as the
 * limit asks"; the lead's ruling of 8:02 AM MT, Dec 6, 2026). The amount is worked once a frame from the sky's own
 * light at the block, through the last pass's own curve, into one texel a block (./panorama.ts): no pixel of the
 * frame is read. A block whose brightest part stands under its limit needs nothing; a block over it needs the one
 * share of its light that brings its brightest part to the limit. The needs give the field no form: they fit the
 * depth and the pool of the scene's one field (SHADE_FORM). A place under the horizon is worked from the sky
 * mirrored there, the sea's share taken as 1.
 * across, down: the places in a block where the sky is worked, a grid from edge to edge (the sky is smooth beside a
 * block of type, and its brightest part in a block lies on an edge more often than inside it). steps: the halvings
 * that find the share (14: to one part in 16,000). under: the share of the limit the brightest part is brought to,
 * a little under it for the frame's grain and dither (config look.grain, two display levels at most) and for the
 * sky between two places of the grid. ovalUnder: the same share in the oval (a frame wider than tall), where the
 * side's level is a ceiling a whole sky can stand at: 0.9, so that a place of another hue than the brightest (it
 * lands a little over the level, the curve not being one for every hue) and the grain still stand under the limit
 * (the lead's word of 1:27 PM MT, Dec 6, 2026). AUTHORED; the proof is the measured block beside the head.
 */
export const SHADE_NEED = { across: 7, down: 4, steps: 14, under: 0.96, ovalUnder: 0.9 } as const;

/**
 * The soft shade's form (the lead's ruling of 11:40 AM MT, Dec 6, 2026: one smooth field over the whole frame, by the
 * distance from the showcase's centre and by height; the blocks only fit its numbers). The fall's width is the
 * frame's own (config shade.fallShare of the frame's short side, a quarter: wider than the fifth the ruling asks).
 * poolLeast, poolMost: the pool of light is an ellipse on the showcase's seen box, its half sides the box's times the
 * pool's size; the size is fitted a frame between these two. 0.6: the pool keeps the middle of the showcase in full
 * light and lets the fall begin inside the box's ends, where on Desktop in fog the box is 498 px wide and the title
 * stands 85 px from its end, nearer than any fall the ruling allows; 3: a frame whose type stands far off keeps the
 * light over most of the sky. The depths at the top and at the horizon are fitted, not set (./shade.ts). countFrom: a block counts wholly for
 * the depth where it stands in this share of the field or more, and by the share of that under it, so a block in the
 * pool (the NOW label on the ring) asks for nothing it cannot get. needSoft: a block shrinks the pool by its need
 * over this much of a need, so the pool does not jump as a block's need begins. THE SIDE FORM (the lead's words of
 * 12:08 PM and 12:46 PM MT, Dec 6, 2026: a frame wider than tall has two side fields and an open middle; "the field
 * reaches its side's need at the block's middle column and HOLDS that level to the frame's edge, no further fall";
 * the pool's form stays where the frame is taller than wide and the type covers most of it). sideOpenShare: the open
 * middle as a share of the frame's width, the quarter the ruling accepts; no field stands in it. sideFallShare: the
 * longest fall a side may have, as a share of the frame's width; a side's own fall runs from the open middle's edge
 * to its block's middle column and is shorter than this on every frame of the kit. sideCountAt: the column of a
 * block that the fall ends on, as a share of its width from its inner edge (0.5: the middle column, the ruling's).
 * sideFrom, sideWhole: a block asks its side field for nothing where that column stands nearer the open middle than
 * sideFrom of the longest fall (the ring's labels beside the showcase: the third means), and wholly from sideWhole
 * on; between the two by its share, so no depth jumps as a layout moves. A side is never deeper than the greatest
 * need of the blocks that ask of it. ovalUp: the open oval's half height as a share of the way from the showcase's
 * middle to the frame's top (the lead's word of 1:09 PM MT, Dec 6, 2026: the open part is round and "the top middle
 * is dimmed a little"): at 0.8 the top middle stands a quarter of the oval's own size outside its rim. All AUTHORED; the proof is the sheets with type hidden and the blocks' measured
 * luminance.
 */
export const SHADE_FORM = { poolLeast: 0.6, poolMost: 3, countFrom: 0.5, needSoft: 0.05, sideFallShare: 1 / 3, sideOpenShare: 1 / 4, sideCountAt: 0.5, sideFrom: 0.4, sideWhole: 0.55, ovalUp: 0.8 } as const;

/**
 * The scene's field is on in the app (the lead's word of 1:27 PM MT, Dec 6, 2026: the switch is its own change, laid
 * on the head that held the field off; the water's one line stands beside the sky's so that the sky is never dimmed
 * over a sea that is not). Off, the holders are filled as for no shade and the scene is drawn as it was, to the bit.
 * A test or a look asks for either by `setSkyShade`'s `on`.
 */
export const SHADE_FIELD_ON: boolean = true;

/**
 * Where a sculpture under vapour stands at one end of a page move only (src/scenes/shade.ts, `shadeKeepShare`, `lone`; kit/FAULTS.md
 * row 610), the share of its going at which the field begins to cross to its form with no box, in place of the shared
 * SHADE_CROSS_FROM (../shared/shade.ts) of 94 / 120. Source: the type judge's reading run inside the move, Now to Places and back
 * on iPhone under rain, Dec 13, 2026 (a lab copy of the judge with the page-move switch, against b24ac9ba). Begun at 94 the ground
 * under "Denver" stood at 0.190 at frame 100 (limit 0.183; b24ac9ba's 0.174) with the word still 1.38 to 1 on it, and "Rain" on
 * 0.184 (1.37 to 1), and on the way back "Denver" on 0.190 at frame 140 (1.35 to 1). Begun at 98 no line is new at frames 100
 * and 140. LACKS: "Denver" is still new at frames 104 to 112 (the word 1.27, 1.17, 1.10 to 1) and 128 to 132 (1.10, 1.17 to 1):
 * on b24ac9ba its ground already stands 0.003 to 0.009 under the limit while the word itself fades. A later start is not drawn:
 * the cross would have under 22 frames.
 */
export const SHADE_LONE_FROM = 98 / 120;

/**
 * The field's share by kind (the lead's ruling of 2:55 PM MT, Dec 6, 2026, by eye on the sheets of every asking kind
 * with the field off beside on): 0 to 1, what a kind's blocks get of what they ask. 1: the field as the blocks ask
 * (on sunny, hot, haze, dust and snow it can hardly be seen). 0 for fog: its whole frame is pale and even in the
 * picture, so a darker side is seen at once (a vignette on Desktop, a pillar on iPad, curtains on iPhone); its type
 * waits for fog's own sky to stand at the picture's level. A kind not named has other: as its blocks ask. In a move
 * between two kinds the share goes from the one's to the other's with the move's own share, so nothing starts at one
 * frame. AUTHORED.
 * cloudy and rain (the lead's grant of 4:53 PM MT, Dec 6, 2026: the lowest share at which the type's judge finds no
 * word under 3 to 1 by day on the three sizes). No share up to 1 reaches that with the sheet at the pictures' blue
 * grey, so they stand at 1, the nearest the field comes. MEASURED by the stage's type proof, words under 3 to 1 not
 * on a stand-in, Desktop, iPad, iPhone: at 0.5 cloudy 28, 23, 4 and rain 13, 13, 2; at 1 cloudy 1, 15, 0 and rain
 * 0, 10, 0 (the lowest 2.15). What is left is past the field's own depth (look.shade.depthMost).
 */
export const SHADE_KIND_SHARE = { byKind: { sunny: 1, hot: 1, haze: 1, dust: 1, snow: 1, fog: 0, cloudy: 1, rain: 1 } as Readonly<Record<string, number>>, other: 1 } as const;


export const PANORAMA = { width: 1024, height: 512, strips: 8, softWidth: 256, softHeight: 128, softLods: 5 } as const;

/**
 * The dome's small stars. A STAND-IN, not the true sky: METHOD part 4 plans the HYG catalogue's stars, turned by the
 * hour and the latitude, and that file is not in the build yet. Until it is, a seeded even field stands in for them,
 * so that their count, size and light can be settled beside the approved Clear Night. They are the sky's own, drawn
 * in the sharp sky only: no mirror and no blurred copy reads them, and they are 0 while the night's share is 0.
 * perSqDeg: the stars a square degree in all. MEASURED on the approved Showcase Clear Night, left of the Milky Way:
 * 0.84 to 1.02 peaks a square degree stand more than 6 display levels over the sky round them, 0.39 to 0.48 over
 * 12 and 0.20 to 0.27 over 25 (two 10 by 10 degree windows, peaks over a 15 px median); many fainter ones lie
 * between. Of the field's stars, 1.2 a square degree are over the light 0.0005, which stood 6 levels over the sky
 * in the look (ours there: 0.76, 0.46, 0.26). slope: the count over a light falls as the light to the power
 * -slope (FITTED on those three counts: 1.7 times fewer for twice the light). The catalogue's own fall is 2.8
 * times fewer a magnitude, a power of
 * 1.1 (STATED: https://en.wikipedia.org/wiki/Apparent_magnitude). least, most: the light of the faintest and of
 * the brightest star, in the sky's linear units; sideDeg: the side of the faintest and of the brightest star's
 * square (METHOD: small squares, never points); edge: the share of the half side over which the light inside the
 * square falls from its centre, round, so that a star reads as a soft dot as in the picture and not as a flat tile;
 * halo: the soft cool light round a star (the picture's bright stars stand in a blue halo): times, its reach in
 * half sides; share, its light at the centre as a share of the star's. cool, warm: the two ends of their colours;
 * a faint star is cool and a bright one whitens. FITTED by eye beside that picture; no measurement of a star is
 * claimed.
 * twinkle (kit/spec/MOTION.md 2.3, its starting numbers; a first form): each star's light swings by swing[0] of
 * itself overhead, rising to swing[1] within lowDeg of the horizon, a whole number of swings a loop between
 * perLoop[0] and perLoop[1], each star by its own seed and at its own place in the swing. The swings are counted on
 * the sky's slow loop (uSkySlow): the loop's own share at full motion, and under reduced motion (law M10; MOTION
 * line 137 and 3.22, "twinkle at half rate") half as fast, closing over two loops.
 */
export const STARS = {
  perSqDeg: 3, slope: 0.8, least: 0.00016, most: 1,
  sideDeg: [0.08, 0.17] as readonly [number, number], edge: 0.85,
  halo: { times: 2.8, share: 0.14 },
  cool: [0.4, 0.62, 1] as readonly [number, number, number], warm: [1, 0.85, 0.75] as readonly [number, number, number],
  twinkle: { swing: [0.1, 0.35] as readonly [number, number], lowDeg: 15, perLoop: [8, 16] as readonly [number, number] },
} as const;

/**
 * The Milky Way of `clear_night` and `stars` (MOTION 3.19, 3.20; the part `milky-way`). A FIRST FORM, AUTHORED and
 * named as such: a soft band of light in the stars' own chart (it turns with them), where the stand-in's far box
 * stood (bearing 14 degrees right of the rest camera, 6 to 24 degrees up, src/scenes/stars/settings.ts MILKY_WAY).
 * It is the sharp sky's alone, as the stars are, behind everything, hidden by cloud and by the haze as they are.
 * bearingDeg, heightDeg: the band's middle; leanDeg: how far its long way leans from upright (its top to the left,
 * as in the approved Showcase Clear Night and Clear Night Moon Down); halfDeg: the half width at which its light
 * has fallen by e; light: its light at the middle, in the sky's linear units; floor: the share of that light where
 * the clumps are thinnest; turns: the noise's tiles a radian for the clumps; warp: how far the clumps move the
 * band's middle, in half widths; lane: the dark dust down the middle (dark, the share it takes; half, its half
 * width in the band's; at, where it lies across the band in half widths; turns, the tiles of the field that bends
 * it; warp, how far, in half widths); dust: the band's own finer stars (finer, how many times finer the stars'
 * chart is read, so they are as many times smaller and that squared more; gain, on their light); cool, warm: the
 * band's colour at its edges and beside the lane; warmShare: how far the colour goes to warm beside the lane.
 * FITTED by eye beside the two pictures on Desktop; no measurement of the true sky is claimed.
 */
export const MILKY = {
  kinds: ['clear_night', 'stars'] as readonly string[],
  bearingDeg: 14, heightDeg: 15, leanDeg: 26, halfDeg: 6,
  light: 0.006, floor: 0.2, turns: 4.5, warp: 0.7,
  lane: { dark: 0.85, half: 0.3, at: 0.15, turns: 3, warp: 1.1 },
  dust: { finer: 2, gain: 5 },
  cool: [0.6, 0.72, 1] as readonly [number, number, number], warm: [1, 0.78, 0.7] as readonly [number, number, number], warmShare: 0.45,
} as const;

export const STAND_IN_NOTES = [
  'air: the closed form of one even layer of air (Rayleigh, haze, ozone) with a fixed share for light scattered many times, not the tables of Hillaire 2020',
  'sky cloud: one flat layer met by the ray, not the 24-step march into a 1024x512 panorama',
  'panorama: drawn once a frame for the glass, the rain and the water; the far sky and the sea still work the sky out per ray',
  'shut deck: the storm\'s under side by night is a field of heaped masses on a chart of bearing by height that billows in place and returns each loop, with its thin side and its core set by a named bearing, fitted to the approved Showcase Thunderstorm, not the marched layer\'s own form lit from below',
  'stars: a seeded even field with the approved Clear Night\'s count, not the HYG catalogue turned by the hour and the latitude',
];

// The break in the sky's cloud, by kind. For `rainbow` the screen says "Sun breaking through" and a bow needs direct
// sun on the rain, so the cloud opens at the sun: the break's centre in degrees from the sun (to the right along the
// horizon, and up), the angle from the centre inside which the cloud is fully open, and the further angle over which
// its edge closes. The break stands on the sun itself and is small: at the Showcase the sun is out of the Desktop
// frame to the left, and a wide break showed only as a pale lamp at the frame's edge; the warm core on the horizon is
// made by the field's open edge (DECK.fieldEdgeKm), not by the break. The sharp sky's own draw shows no break at
// all (fault 280; the shader's skyBreakSeen): it lights the scene and is not looked at. Starting numbers. A kind that
// is not listed has no break. Until the frame hands the kind to the sky, the Showcase's kind is used.
export const BREAK: Record<string, { rightDeg: number; upDeg: number; openDeg: number; softDeg: number }> = {
  rainbow: { rightDeg: 0, upDeg: 0, openDeg: 1, softDeg: 1.5 },
};
export const BREAK_KIND_DEFAULT = 'rainbow';

// D78. The far air (the sun's slant way, the bands, the horizon) takes a clear-air visibility named by kind, not the
// set's reading: in a kind whose weather falls through the air, the reading is the near veil of that weather at the
// eye, which the weather's own pass draws. The far air still follows a change of the reading (MOTION 2.3), monotone,
// round the kind's own number: far = clear x (reading / own) ^ follow, held between the thick end and the thin end.
// In the kinds whose weather is the air itself the reading is the far air.
export const FAR_AIR = {
  // The kind's clear-air visibility, km. rainbow: FITTED (14.5 km, the reading itself, browns the low sun out).
  // D131: 85, for the pictures' chroma and far contrast. Cells within 15 of the three pictures: 44 at 70 km, 46 at
  // 85, 48 at 100, 45 at 120; 85 is the clearest that leaves the right column's rows at the horizon within 4
  // display values of where they stood (clearer air lights them further: at 100 two of them go 6 and 7 farther).
  clearKm: { rainbow: 85 } as Record<string, number>,
  // For a kind not listed. A starting number.
  clearDefaultKm: 70,
  // The reading at which the kind's far air stands at its own number, miles. rainbow: the Showcase's reading.
  ownMiles: { rainbow: 9 } as Record<string, number>,
  // For a kind not listed: the set's cap. A starting number.
  ownDefaultMiles: 10,
  // How fast the far air follows the reading (1 would be the reading itself, 0 not at all). A starting number.
  follow: 0.5,
  // The two ends, as shares of the kind's number: the thickest and the thinnest the far air goes. Starting numbers.
  thickEnd: 0.5, thinEnd: 1.25,
  // The kinds whose weather is the air itself.
  airKinds: ['haze', 'smoke', 'dust', 'fog'] as readonly string[],
  // Where the set carries no reading (Places gives the sky none; a station may send none), a kind whose weather is the
  // air stands at its own Showcase set's reading, metres, and not at clear air: at clear air Places under Dust drew a
  // grey-black sky where Now at the same hour is tan, and Fog drew no fog (KINDS' find, 10:44 PM Dec 11).
  // Source: data/showcase/kinds/<kind>/obs/KBJC.json, properties.visibility.value; tests/sky-far-air.test.ts reads
  // the four sets and holds these to them.
  noReadingM: { dust: 4828, smoke: 3000, fog: 400, haze: 6000 } as Record<string, number>,
  // Metres in a mile (exact, the international mile).
  mPerMile: 1609.344,
  // Q38: the kinds whose haze carries its own many-times light (air.ts hazeOwnLight): fog and haze, where the
  // visibility is the set's own reading and the haze is water and scatters without swallowing. Smoke and dust swallow
  // light, the blue most, and the law entered here is for a layer that does not: with it their sky went grey where the
  // pictures have it brown (MEASURED, Showcase Smoke at 100,50: 91,80,65 to 96,92,89 against the picture's 45,40,34),
  // so they wait for the law with the swallowing in it. The other kinds' clear-air numbers were FITTED to the pictures
  // without this light, so it is not entered there until they are fitted again with it.
  ownLightKinds: ['fog', 'haze'] as readonly string[],
  // Fog's own light by channel (air.ts ownLightTinted), a first form FITTED to the picture; no measurement is claimed.
  // hazeOwnLight enters the sun's beam alone on the layer's top, less what the air above took out of it, the blue
  // most: so the fog stood a warm brown grey at its own hour (MEASURED Dec 12, 2026, Desktop Now, page off, the outer
  // fifths' rows 18 to 42 %: 166, 163, 159) where the picture is a cool white (216, 217, 220). STATED: what the air
  // takes out of the beam is not lost, it comes down as the sky's light on the same layer
  // (https://en.wikipedia.org/wiki/Diffuse_sky_radiation), and drops put out every colour alike, so a fog under a
  // day sky is white to blue grey (https://en.wikipedia.org/wiki/Fog). The row's numbers give that share back by
  // channel: red and blue against green, green held at 1 so the level stays where the type's judge passed it (the
  // level under the picture's is a wrong of its own, bound by the type). Entered only where the haze is all drops
  // (AIR.fogKm[0] and under): a mist between has the fine haze's late light, which is entered by a whole number.
  ownLightTint: { fog: [0.92, 1.0, 1.16] } as Readonly<Record<string, readonly [number, number, number]>>,
  // A first form of that law for dust and smoke, entered only as the sun falls (air.ts swallowOf), so that their
  // pictures' hour (the sun 73.7 degrees up) and every hour with the sun at sunDeg[1] or higher stand to the bit.
  // share: of the many-times light of a layer that swallows nothing (hazeOwnLight), what this air passes on, by
  // channel (the blue least: STATED, mineral dust and smoke swallow the blue most, https://en.wikipedia.org/wiki/Mineral_dust
  // and https://en.wikipedia.org/wiki/Brown_carbon); all of it with the sun at sunDeg[0] and lower, none at sunDeg[1].
  // wall: the far wall is that air seen from the side and hides the sky's air, so it takes the same light itself
  // (uWallOwn, before its gains), times this number. FITTED. hold, dusk: under hold degrees the law's light reddens and
  // goes out faster than a dusty evening does (MEASURED with the law alone: 132, 79, 35 at 7:40 PM, 101, 32, 15 at
  // 8:10 PM, 3, 2, 6 at 8:40 PM, the sun 2 degrees under), so the wall keeps that height's colour and dims by dusk
  // (air.ts wallOwnLight). AUTHORED.
  // keep: what the air leaves of the far wall's gains and of the fills with the sun at keepDeg[0] and lower, by channel, 1, 1, 1 at
  // keepDeg[1] and higher: the twilight's blue from above the layer does not come down through it. FITTED on the
  // Desktop Now page at 4:00, 5:40, 6:40, 7:40 and 8:10 PM for a tan sky that dims evenly to sunset (before: 61, 39, 21
  // at 4:00 PM, 11, 4, 6 at 6:40 PM and a navy 2, 17, 48 at 8:10 PM with the sun still up, MEASURED Dec 11, 2026).
  // night: the share of the hold's light, as the frame shows it, that the wall keeps from the dusk's end all night, the
  // dusk's fall ending on it and not on nothing: blown dust is still there after dark and is seen by the town's light
  // thrown up into it (https://en.wikipedia.org/wiki/Skyglow), where the sky was a black page with no dust in it
  // (MEASURED Dec 12, 2026, Desktop Now Dust at 10 PM: sky 17, 14, 19, the top 4, 5, 14). AUTHORED, a first form. 0 for
  // smoke, whose night page already stands brown (MEASURED at the same read, Smoke at 10 PM: sky 53, 35, 25).
  swallow: {
    dust: { share: [0.9, 0.75, 0.55], sunDeg: [45, 70], wall: 4, hold: 19, dusk: [-8, 30, 1], night: 0.04, keep: [1, 0.55, 0.2], keepDeg: [2, 14] },
    smoke: { share: [0.5, 0.4, 0.3], sunDeg: [8, 30], wall: 1, hold: 19, dusk: [-8, 30, 1], night: 0, keep: [1, 0.5, 0.16], keepDeg: [2, 20] },
  } as Readonly<Record<string, { share: readonly [number, number, number]; sunDeg: readonly [number, number]; wall: number; hold: number; dusk: readonly [number, number, number]; night: number; keep: readonly [number, number, number]; keepDeg: readonly [number, number] }>>,
} as const;

// The far water (the far mirror's read in the sea's pass). The wave trains that are drawn carry only the long waves;
// the fine wind ripple on them is never drawn one by one, yet it tilts the water, so far water returns the sky from
// above the horizon. rippleMeanSquare is that ripple's mean square slope, FITTED to Desktop 01's sea just under the
// horizon (still less picture, red: +46 with none, -1 at 0.0008, -112 at 0.003). For scale, STATED: an open sea's is
// 0.003 + 0.00512 x the wind in m/s (Cox and Munk, J. Opt. Soc. Am. 44, 838, 1954), 0.0236 at the Showcase's 9 mph;
// this sea is a small sheltered one (kit/spec/MOTION.md 2.2). rippleLengthM is the ripple's length, which sets how
// near the eye it stops being seen one by one; a starting number. Neither follows the wind yet: the sea's pass is not
// handed the wind.
export const FAR_WATER = { rippleMeanSquare: 0.0008, rippleLengthM: 0.02 };

/**
 * A trial for the lead's ruling (D205, the lead's mail of 10:59), OFF: which sun the near bodies take. OFF, every body
 * that reads the sun through light() takes sunDirect, the sun after the air and after the fitted extra low air
 * (AIR.lowSunAir) that belongs to the far bank's light. ON, they take sunAfterAir, what the air above the eye leaves;
 * the sky's own cloud and the low glow keep sunDirect at the cloud's base (uSunBand) either way. In this trial the
 * sun's disc and the sea's glitter go with the near bodies, since both read the same uniform.
 */
export const NEAR_SUN = { afterAir: false };

/**
 * The northern lights (kit/spec/MOTION.md 3.25; picture Showcase Northern Lights): curtains of light in the high
 * air, each an upright sheet on a line that runs east and west, north of the eye, seen through the whole air.
 * STATED (https://en.wikipedia.org/wiki/Aurora): "a maximum in the height distribution around 100 km"; "The rapid
 * decrease in concentration of atomic oxygen below about 100 km is responsible for the abrupt-looking end of the lower
 * edges of the curtains"; at the lower heights "the 557.7 nm emission (green) dominates"; "At its highest altitudes,
 * excited atomic oxygen emits at 630 nm (red)". So: baseKm and edgeKm (the lower edge and how sharply it ends),
 * greenKm (the height in which the green falls to 1 / e, longer where a ray is strong), topKm (over the lower edge:
 * where the purple top begins, where it is whole, the height in which it falls; AUTHORED by eye beside the picture,
 * whose purple stands low over the green, lower than the red line's own height).
 * AUTHORED, fitted by eye beside the picture, no measurement behind them: farKm (how far north each sheet stands
 * due north of the eye; over a round earth of earthKm that puts their lower edges there about 21, 11, 5 and 0.3
 * degrees up. The fourth, 1100 km off, is a FIRST FORM of Dec 11, 2026 (the lead's line of 3:03 PM MT: the black
 * skyline block): with three sheets nothing stood between the third's lower edge and the line, and the rag of
 * that edge over the plain dark read as a skyline over a black block 5 degrees high. A sheet that far has its
 * lower edge at the earth's curve, so its green rises from the line itself, as the picture's does), topShare (how
 * much of its purple top each sheet has: the far sheet's top stands 3 to 7 degrees up, where the picture is green;
 * at its whole top the low sky was magenta columns, drawn Dec 11, 2026), leanBy (how far north a sheet's line runs for each km east: a sheet that leans comes nearer and
 * higher on one side, as the picture's do), edgeGain and edgeGlowKm (the lower edge is the brightest: how many
 * times, and the height in which that falls), topPatch (the noise levels between which a length has a purple top
 * at all), bendKm and bendOverKm
 * (the still drape of a sheet and its length), foldKm and rayTileKm (the folds that travel and the rays that go with
 * them: both move one rayTileKm a loop, the slowest that still returns at the loop's end), patchTileKm (the bright
 * and dim lengths of a sheet), liftKm (how far the lower edge rises and falls along it), fineTileKm and fineShare (the finer rays among
 * the wide ones and their share; they move one fineTileKm a loop), ragKm (how far the fine rays set the lower
 * edge up and down, ray by ray, so it reads as the ends of rays and not as a ridge), rayLeast (the dark stripes'
 * share), patch (the noise levels between which a length is dark and bright), slantMost (the most a sheet seen
 * along its length gains), green, top (the two colours, in the picture's own: its green is minty and its tops
 * purple and magenta, not the pure 557.7 nm and 630 nm lines, which no screen holds), level (their strength, scene
 * light before the night's exposure), gainAt (MOTION 3.25 Data: the strength by the aurora number A, 0.5 at 30 to 2
 * at 100, straight between), a (the Showcase set's A).
 * level, Dec 11, 2026: 0.22 to 0.18. At 0.22 the type judge found words under 3 to 1 on the curtains' bright rays
 * (MEASURED on main: "1 AM" 2.96 and "17°" 2.95 on iPad, "mph" 2.79 on iPhone). The soft shade cannot reach them: the
 * ring's labels beside the showcase ask the side field for nothing (SHADE_FORM.sideFrom) and iPhone's readings stand
 * past the field's depth; a greater need was drawn (the light at a block taken 1.3 times over) and moved Desktop
 * alone. At 0.19 the same words read 3.12, 3.12 and 3.01; 0.18 leaves a little room for the frames the judge does not draw.
 */
export const AURORA = {
  kind: 'northern_lights',
  earthKm: 6371, baseKm: 100, edgeKm: 8, greenKm: 45, topKm: [60, 140, 90] as const,
  farKm: [260, 420, 640, 1100] as const, leanBy: [-0.5, 0.45, -0.2, 0.15] as const, topShare: [1, 1, 1, 0.2] as const,
  bendKm: 45, bendOverKm: 110, foldKm: 3, rayTileKm: 72, fineTileKm: 18, fineShare: 0.45, patchTileKm: 520, liftKm: 24, ragKm: 10,
  rayLeast: 0.25, patch: [0.3, 0.75] as const, topPatch: [0.35, 0.65] as const, slantMost: 2.5,
  edgeGain: 3, edgeGlowKm: 20,
  green: [0.1, 1.0, 0.5] as const, top: [0.5, 0.1, 0.7] as const, level: 0.18,
  gainAt: [[30, 0.5], [100, 2]] as const, a: 60,
} as const;

/**
 * The northern lights' map (the lead's fault 143 of 5:26 PM MT, Dec 6, 2026: the curtains worked for every pixel of
 * the frame doubled a Desktop frame's time). The curtains are drawn once a frame into a map of their own and the
 * sky reads it, one read a pixel. width, height: its texels. spanDeg: the bearings it holds, this far to each side
 * of north; across is the bearing and up is the sine of the height, as in the panorama. No sheet of AURORA can
 * stand outside it: the furthest a leaning sheet is drawn from north is 114 degrees (leanBy -0.5; a test holds
 * every sheet to it). A texel is 0.22 degrees across and 0.15 degrees high at the horizon. AUTHORED: the smallest at
 * which the lower edge beside the per pixel draw still reads as an edge at the Desktop frame.
 */
export const AURORA_MAP = { width: 1024, height: 384, spanDeg: 115 } as const;

/**
 * The dark shoreline of the northern lights' screen (MOTION 3.25, "a dark shoreline"): far land on the line, a
 * ridge whose top stands highDeg up at its highest and leastShare of that at its lowest, by a slow noise round the
 * bearing (turns: how many of the noise's tiles lie across a unit of the level direction); edgeShare: the share of
 * the ridge's own height over which its top comes up (soft, and no softer where the ridge is low, so the low land is
 * not lost); keep: the share of the sky's light behind it that still shows (dark land under a night sky, not black).
 * AUTHORED by eye beside the picture; the stand-in's box stood 0 to 0.6 degrees up. Dec 11, 2026: the shore stood
 * as a hard black bar above the sea line (edge 0.05 degrees, keep 0.12: MEASURED on Desktop, 606 of 1408 columns
 * under luma 3 against 52 just above, the hardest step between two rows 37 at the median); the approved picture's
 * shore reads luma 9 to 15 against 37 above and comes up softly over about 16 rows of 1584 (the water's builder's
 * reading), so the edge is wide and more of the light behind shows.
 */
export const SHORE = { kind: 'northern_lights', highDeg: 0.6, leastShare: 0.3, turns: 1.5, edgeShare: 0.6, keep: 0.45 } as const;
