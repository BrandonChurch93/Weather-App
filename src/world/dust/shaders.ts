// The heap's two texts: a lit, grainy matter under the frame's one light (src/world/light/env.ts, by the panorama).
import { GUARD } from '../shared/glsl';
import { ENV_PANO } from '../light/env';
import { SHADE_GLSL, shadeSceneLine } from '../shared/shade';

export const HEAP_VERT = /* glsl */ `
attribute vec3 aHeap; // along the heap (0 upwind to 1), the height here as a share of the greatest, how much dust is here (0 to 1)
uniform vec4 uHeapMove; // the creep's place in its cycle, the slide's share of the height, the swells on the heap, the heap's greatest height in metres
uniform float uHeapWide; // the box's width in metres
varying vec3 vN, vP, vL;
varying vec3 vHeap;
void main(){
  float swell = uHeapMove.y * sin(6.28318530718 * (uHeapMove.x - aHeap.x * uHeapMove.z));
  vec3 at = position + normal * (uHeapMove.w * aHeap.y * swell);
  vec4 world = modelMatrix * vec4(at, 1.0);
  vP = world.xyz;
  vN = mat3(modelMatrix) * normal;
  vL = at / uHeapWide;
  vHeap = aHeap;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

export const HEAP_FRAG = /* glsl */ `${GUARD}${ENV_PANO}
uniform vec4 uHeapMove;
uniform vec4 uHeapLook; // grains across the box's width, the darkest grain's share, the fills' share, the sun's share
uniform vec4 uHeapMatter; // the dust's colour, and how far the heap is here (0 to 1)
varying vec3 vN, vP, vL;
varying vec3 vHeap;
uniform vec4 uHeapHeld; // the pattern's level over which a bare place holds a grain, a grain's soft edge, the haze under the grains, the dust from which a place is thick brown
uniform vec4 uHeapPale; // the thin dust's colour and how many times the light it returns
uniform vec3 uHeapGain; // how many times the light the thick dust returns, the level of the pattern, read a little aside, under which the thin dust's grains glint, and by how much
uniform float uHeapCreep; // the pattern's own period down the face, in grains: it creeps one period a cycle
float heapHash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
// A value noise that comes round again every period steps of y, so a creep of one period is the pattern it began with.
float heapNoise(vec3 x, float period){
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  float y0 = mod(i.y, period), y1 = mod(i.y + 1.0, period);
  vec3 a = vec3(i.x, y0, i.z), b = vec3(i.x, y1, i.z);
  return mix(mix(mix(heapHash(a), heapHash(a + vec3(1.0, 0.0, 0.0)), f.x), mix(heapHash(b), heapHash(b + vec3(1.0, 0.0, 0.0)), f.x), f.y),
             mix(mix(heapHash(a + vec3(0.0, 0.0, 1.0)), heapHash(a + vec3(1.0, 0.0, 1.0)), f.x), mix(heapHash(b + vec3(0.0, 0.0, 1.0)), heapHash(b + vec3(1.0, 0.0, 1.0)), f.x), f.y), f.z);
}
void main(){
  vec3 n = safeNormalize(vN);
  // The grains: two sizes of one pattern, creeping down the face one period of the pattern a cycle (the coarse one a quarter as fast, a whole period of its own).
  vec3 q = vL * uHeapLook.x + vec3(0.0, uHeapMove.x * uHeapCreep, 0.0);
  float fine = heapNoise(q, uHeapCreep);
  float grain = 0.65 * fine + 0.35 * heapNoise(q * 0.25 + 7.0, uHeapCreep * 0.25);
  Light L = light(vP, n);
  vec3 lit = lightFill(n) * uHeapLook.z + L.sun * (uHeapLook.w * max(dot(n, L.sunDir), 0.0)) + L.nearby;
  // The dust held here: every grain where it is full, few where it is thin, so the heap's edge and the film are grains; a haze lies under them.
  float cut = mix(uHeapHeld.x, -uHeapHeld.y, vHeap.z);
  float held = smoothstep(cut - uHeapHeld.y, cut + uHeapHeld.y, mix(fine, grain, 0.3));
  float cover = max(held, vHeap.z * uHeapHeld.z) * uHeapMatter.a;
  if (cover < 0.004) discard;
  // Thick dust is the heap's brown; thin dust is pale, and a few of its grains glint.
  float deep = smoothstep(uHeapHeld.w, 1.0, vHeap.z);
  float glint = (1.0 - smoothstep(uHeapGain.y - 0.05, uHeapGain.y + 0.05, heapNoise(q + 3.0, uHeapCreep))) * held * (1.0 - deep);
  vec3 c = mix(uHeapPale.rgb * (uHeapPale.a * mix(1.0, uHeapGain.z, glint)), uHeapMatter.rgb * uHeapGain.x, deep) * mix(uHeapLook.y, 1.0, grain) * lit;
  gl_FragColor = vec4(c * cover, cover);
}`;

// The run's two texts: lit dust in billows that travel along the glass a whole number of patterns a cycle, torn at its
// edges and where it thins, dark brown and grainy where it is thick and tan where it is thin (the approved picture Showcase Dust).
export const RUN_VERT = /* glsl */ `
attribute vec4 aRun; // the way gone from the tail in widths, across the veil (-1 to 1), how much dust is here, the veil's row
attribute vec2 aPlume; // a plume's point: how far it lies from where the plume leaves the curl (metres); nothing on a veil
uniform vec4 uRunMove; // the place in the cycle, the whole patterns a cycle, the pattern's length in widths, how far the part is here (0 to 1)
uniform float uRunGust; // how much longer the plume stands in a gust, as a share of its length
attribute float aOff; // a plume's point: how far along the plume it lies (0 to 1); nothing on a veil
uniform vec3 uRunWave; // the plume's wave: its height as a share of the way from the curl, the whole waves in a pattern's length, and (LAB) the way from the curl, in metres, past which it grows no higher
attribute float aWide; // the veil's half width here, in widths of the box
varying vec4 vRunAt;
varying vec3 vWide; // the way gone and the place across, each times the half width, and the half width: divided in the picture, a streak runs straight through a veil that widens
varying float vOff;
varying vec3 vP;
void main(){
  // A plume's point is carried further in a gust, and rides a wave that travels with the dust and grows with the way from the curl.
  float wave = uRunWave.x * min(length(aPlume), uRunWave.z) * sin(6.28318530718 * uRunWave.y * (aRun.x / uRunMove.z - uRunMove.x * uRunMove.y));
  vec4 world = modelMatrix * vec4(position + vec3(aPlume * uRunGust, 0.0) + vec3(0.0, wave, 0.0), 1.0);
  vP = world.xyz;
  vRunAt = aRun;
  vWide = vec3(aRun.xy, 1.0) * aWide;
  vOff = aOff;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

export const RUN_FRAG = /* glsl */ `${GUARD}${ENV_PANO}${SHADE_GLSL}
uniform vec4 uRunMove; // the place in the cycle, the whole patterns a cycle, the pattern's length in widths, how far the part is here (0 to 1)
uniform float uRunDrift; // the second size of billow: how many patterns it has gone (slower than the first, whole in a cycle)
uniform vec4 uRunLook; // the cells along a pattern, the cells across, the fine pattern's times, the thickest place's cover
uniform vec4 uRunMatter; // the thin dust's colour (tan), and how soft the torn edge is
uniform vec4 uRunBrown; // the thick dust's colour (brown), and the least share of the cover a thin place keeps
uniform vec4 uRunLight; // the tan's light (the fills' share), the brown's, the sun's share, the darkest grain's share
uniform vec4 uRunGrain; // the grains along a cell, the grains across a cell, the share of them that are dark specks, how much a speck hides
uniform vec4 uRunPlume; // the cells across the plume at its end, the share of it over which the billows grow round, how hard the billows tear, the clump's share of brown
uniform vec4 uRunCloud; // the cloud (the rows past the plumes'): its billows' cells across, the share of its dust its thinnest billow keeps, its share of the veil's cover, how many times the thin dust's light it returns
uniform vec3 uRunBend; // the cloud alone: how far its billows lean with the wind from its middle line to its edge (cells along), how far a second billow bends them (cells along), and how hard its billows tear it; so no cell's wall stands upright in it
uniform vec2 uRunFinger; // the cloud alone: its streaks' cells across it (long with the wind, a billow cell's length), and how far apart in dust its first streak and its last come in; so its upwind end is streaks of unlike reach and never a line across the wind
uniform vec3 uRunGold; // the cloud alone: its dust's colour (linear, before the light), warmer than the veil's tan: sunlit dust in the air
uniform vec4 uRunWisp; // the cloud alone: its threads' cells across it, how far the billows bend them (cells across), how thin a thread is (more is thinner), and the share of its dust that is gone between threads
uniform vec4 uRunBank; // the bank alone (the rows past the cloud's): the row it begins at, the share of the thinner dust between its threads that is filled in, the share of its light its under edge keeps, and how many times the cloud's cover it has
uniform vec4 uRunVeil; // the veil and the plume: threads across, how thin a thread is, the share of the dust gone between threads, the least share of its cover a grain keeps
uniform vec3 uRunGlint; // the specks: the share of them that are pale grains, and how many times the veil's light a pale grain returns; and the share of its thick brown the veil along a tail keeps
uniform float uRunPale; // the plume alone: the share of its thick brown dust it keeps past its clump
uniform vec4 uRunSmoke; // the dark plume: the dust (its share across it and the billows' lift) from which it begins to show and at which it is whole, the share of that at which its dark core begins, and how much of what is behind it its thin edge hides
uniform vec4 uRunHeld; // the dust the dark stream's curl holds: from where round the curl it is full, to where it ends (shares of the curl), and how much of it is thick brown; and the share of the thick brown's light the dark plume's core returns
uniform vec4 uRunDark; // the dark plume: its row, the share of its thick brown dust it keeps past its clump, how far its great billow carries it across itself (a share of its half width), and how hard its billows tear it
uniform vec4 uRunSmokeForm; // the dark plume: the share of the way in from its card's side and from its own swept side over which it comes to be whole, and the shares of its half width from its core's line at which the dark core begins to end and is gone
uniform float uRunSmokeOff; // the dark plume: how far under its middle line its dark core's line lies (a share of its half width)
uniform float uRunSmokeLeast; // the dark plume: the share of its dark core left where its middle billows thin it most
uniform vec4 uRunStrand; // the dark plume: how far the billows bend its dark strands (a share of its half width), how far over its middle line the second strand lies, the span of its dust over which the dark comes in, and the second strand's share of the first
uniform vec4 uRunTear; // the dark plume's torn form: the nearness to a strand's line from which its dark shows and at which it is whole, how far the finer billows move that, and the next billow's share of the bend
uniform vec4 uRunFibre; // the dark plume's fibres: their cells along a pattern cell and across its half width, how far the widest billow bends them (cells), and how far they move the dark's showing
uniform vec4 uRunPowder; // the dark plume's powder: its grains along a pattern cell and across its half width, how far a grain moves the dark's showing, and the least share of the thin dust a grain keeps
uniform vec3 uRunTearMix; // the shares of the three finer billows in that
uniform vec4 uRunSmokeRoot; // the dark plume: where along it its thick brown root is gone (a share of its length), the share of its dust at which the root is whole, how far its fibres move the dark's light up and down, and the share of the clump's rise over which the root comes in
uniform vec3 uRunSmokeUmber; // the dark plume: its dark's own hue against the thick brown's (red, green, blue shares)
uniform vec4 uRunEach; // the plumes' rows (from, before), whether every one of them is torn as the dark one is, and how far apart their billows lie
uniform float uRunLesser; // the share of its dark a lesser plume keeps, so it is pale dust with brown veins
uniform vec3 uRunThrownUnder; // LAB: the thrown grains lie under the root: across the plume (its half width; under is less than 0), from where all are thrown to where none are; and how many times wider the strands' band is at the far end
uniform vec4 uRunThrown; // the dark plume: how much more a grain moves the dark's showing at its root, where sand is thrown (gone where the root is gone), the grain's cut from and to, and how many times the root's nearness counts at its middle line
uniform vec3 uRunDrawn; // LAB: the dark plume's far end: from where and to where along it (shares of its length) its dust is drawn out, and the share of its tearing the long streaks do there
uniform vec3 uRunDrawnBy; // LAB: the long streaks: cells along a pattern cell (whole, so the loop closes) and across the half width, and how many cells the widest billow bends them
uniform float uRunRootWide; // LAB: the root's mass: the share of the plume's half width, from its dark core's line, at which its nearness is none (it stood as wide as the plume: a lump as tall as the curl, where the picture's is a stream no taller than the curl's end)
uniform vec3 uRunQuick; // LAB: a lesser plume is carried off and grows back quicker than the dark one, so the three do not go and come in step: how much quicker the upper stream's is, how much more the lower one's; and the largest chip's half width as a share of its cell's
uniform vec4 uRunSpray; // LAB: the spray under the root: the share of the plume's length it reaches; the share of what the dark hides that it gives up where type stands (no dark stain behind the words); the share of the cells at the curl that hold no chip, and the least chip's half width as a share of its cell's
uniform vec4 uRunGrit; // LAB: the spray's cells along a pattern cell and across the half width (coarser than the powder: a chip lies in each that holds one); and how near type stands before the dark gives up what it hides (the word's fall is wide: taken whole, the root went pale a long way from any word); and to what share of the plume's length the root keeps all its dark (it fell from the clump's own rise: a quarter of the way out the mass was mid brown)
uniform vec3 uRunHaze; // LAB: the pale haze round the dark: how much it hides, the share of it gone where type stands, and the share of the plume's length it comes in over
uniform vec4 uRunLull; // LAB: a lull carries the torn plumes off: how far their near end has gone from the curl (0: it stands at the curl; 1: past their far end), how far they have grown out from it again (1: whole), the span of their length the dust comes in over at either front (the widest billow tears the front as far), and the share of its dust the part carried off has lost by then
uniform float uRunPlumeHere; // LAB: how far the torn plumes are here (0 to 1): a lull does not thin them as it thins the dust on the glass, it carries them off
uniform float uRunLesserTear; // LAB: how far the billows tear a lesser plume's pale dust (the dark plume's own is uRunDark.w)
uniform float uRunSmokePale; // the dark plume: how many times the cloud's light its own thin dust returns
uniform vec4 uRunShade; // LAB: the plume's pale dust is lit as billows: how far toward the light (along, across, in billow cells) its widest billow is read again, how much the difference lifts or lowers its light, and the most it lifts it (it lowers it as far the other way; where type stands it lifts nothing)
uniform float uRunSmokeWord; // the dark plume: the share of its light it gives up where type stands
uniform float uRunBankShade; // the bank alone: how far from its middle line to its under edge its shade begins
uniform float uRunFade; // the cloud alone: the dust at which it is at its fullest; under it the cloud thins evenly to nothing, so it has no front and no edge
uniform vec2 uRunSpeck; // a dark speck's width as a share of its cell's: the least and the most
uniform vec3 uRunEnd; // at the plume's end: how soft its torn edge is, and the share of its dark specks it keeps; and how much more dust runs now (a gust: a share of the dust)
uniform vec4 uRunWall; // the wall: the row it begins at, its place in the cycle, its pattern's length (frame heights), the whole patterns it travels a cycle
uniform vec4 uRunWallLie; // the wall's line: where it crosses the box's middle height (frame heights right of the middle), its lean, how far the billows tear it, how soft it comes in (frame heights)
uniform vec4 uRunWallLook; // the wall: the billows' cells a pattern, how far past the line its shade begins (frame heights), the least and the most it hides
uniform vec4 uRunWallLight; // the wall: its fringe's light, its shade's light, the height it is gone at (the foot's reach under the horizon; frame heights, in the glass's frame), the heights over which it comes in from there
uniform vec4 uRunWallUnit; // the wall: the frame's height at the glass in widths of the box, its middle line's height over the box's middle (widths), and the step toward the light (frame heights, across and up)
uniform vec3 uRunWallPale; // the wall's fringe: its matter
uniform vec4 uRunWallAir; // the air past the wall's line: how much it hides, its light on a billow's far side and on the side facing the light, the gain of that
uniform vec3 uRunWallAirPale; // the air past the wall's line: its matter
uniform vec4 uRunWallLow; // the wall's foot: the heights over the horizon under which it is pale and over which it is not (frame heights), the share of the mass that is pale there, and how far the wide billows move that height
uniform vec4 uRunWallLowLeft; // the wall's foot: the share of its height it has under the frame's left, the places (frame heights right of the box's middle) from which and at which it comes to its whole height, and the share of it the air past the line takes
uniform vec4 uRunWallPlume; // the wall's foot: its one plume: where it stands (frame heights right of the box's middle), its half width, how far it leans a height it rises, and its share of the foot at its middle
uniform vec3 uRunWallPlumeGold; // the plume's own matter at its middle: a deeper gold than the fringe's, since the pale sky shows through the mass and greys it
uniform vec4 uRunWallPlumeUp; // the plume: the height it is gone at (frame heights over the horizon), how far the billows thin and thicken it, its light, and how many of its widths it has at the sea, where it is spray
uniform vec4 uRunWallSpray; // the plume's spray of single grains: a cell's width (frame heights), the greatest share of the cells that hold a grain, how far across the plume they reach (its widths at that height), and the height over the horizon they are gone at (frame heights)
uniform vec3 uRunWallCore; // the plume's core at the sea: the height over the horizon it is gone at (frame heights), how many times narrower than the plume it is, and how much more light it has at its most
uniform vec4 uRunWallSprayEase; // the spray's grains: the width of dust over which a cell's grain comes whole, the least and greatest share of its light a grain has (so in the plume's pale body some stand darker than it and some brighter: its stipple), and the share of its radius inside which it is whole
uniform vec4 uRunWallSprayLook; // the spray's grains: a grain's least and greatest radius (shares of a cell), its light, and how many cells a grain rises in a cycle (whole, and the pattern comes round in as many, so the loop closes)
uniform vec3 uRunWallLowLight; // the wall's foot: its light on a billow's far side and on the side facing the light, the gain of that
uniform vec3 uRunWallWord; // where type stands: the share of its light the lit fringe gives up, the share of its light the air gives up, and the least device px a CSS px
uniform highp sampler3D uVapourNoise; // the frame's own tile of billows, read and never written
uniform vec4 uRunWallTile; // the wall's billows: whole tiles a pattern, the gain on a channel about its middle, how far the wide billows bend the fine read (tiles), where in the tile's depth it reads
uniform vec4 uRunWallMid; // the tile's middle levels (its body, its grain), how many times finer the fine read is (whole), and how much deeper it reads
uniform vec4 uRunWallShare; // the three billows' shares of the line's tear (widest first; they sum to 1), and the grain's share of the forms in the shade (the rest is the second billow's)
uniform vec3 uRunWallForm; // the wall: the shade's least and most light by the finest billow, and how far the part is here (0 to 1; a lull does not thin it: the lull clears the glass, not the air)
uniform vec3 uRunClump; // the clump at the plume's root: where it is fullest and where it ends (shares of the plume's length); and how many times as many grains lie across the plume's end
varying vec4 vRunAt;
varying vec3 vWide;
varying float vOff;
varying vec3 vP;
float runHash(vec2 p){ p = fract(p * vec2(0.3183099, 0.3678794) + 0.1); p *= 17.0; return fract(p.x * p.y * (p.x + p.y)); }
// A value noise that comes round again every period cells along, so a travel of whole patterns is the pattern it began with.
float runNoise(vec2 x, float period){
  vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  float x0 = mod(i.x, period), x1 = mod(i.x + 1.0, period);
  return mix(mix(runHash(vec2(x0, i.y)), runHash(vec2(x1, i.y)), f.x), mix(runHash(vec2(x0, i.y + 1.0)), runHash(vec2(x1, i.y + 1.0)), f.x), f.y);
}
// The wall's dust at a place (frame heights from the box's middle): how far past its torn line the place is, the finest billow there, and the two wide billows there.
vec3 wallPast(vec2 at){
  // The frame's own tile of billows (the vapour's: its body, and its grain for the finest), whole tiles a pattern, so a travel of whole patterns is the pattern it began with.
  vec2 w = vec2(at.x / uRunWall.z - uRunWall.y * uRunWall.w, at.y / uRunWall.z) * uRunWallTile.x;
  vec4 wide = texture(uVapourNoise, vec3(w, uRunWallTile.w));
  float w1 = clamp(0.5 + uRunWallTile.y * (wide.r - uRunWallMid.x), 0.0, 1.0);
  vec4 fine = texture(uVapourNoise, vec3(w * uRunWallMid.z + uRunWallTile.z * (w1 - 0.5), uRunWallTile.w + uRunWallMid.w));
  float w2 = clamp(0.5 + uRunWallTile.y * (fine.r - uRunWallMid.x), 0.0, 1.0), w3 = clamp(0.5 + uRunWallTile.y * (fine.a - uRunWallMid.y), 0.0, 1.0);
  return vec3(uRunWallLie.x - at.x - uRunWallLie.y * at.y + uRunWallLie.z * (dot(uRunWallShare.xyz, vec3(w1, w2, w3)) - 0.5), mix(w2, w3, uRunWallShare.w), 0.6 * w1 + 0.4 * w2);
}
void main(){
  // The wall: a dark mass of dust in its own shadow left of a leaning line the billows tear, lit where it faces the light.
  if (vRunAt.w > uRunWall.x) {
    vec2 at = vec2(vRunAt.x, vWide.y + uRunWallUnit.y) / uRunWallUnit.x;
    vec3 here = wallPast(at), toward = wallPast(at + uRunWallUnit.zw);
    // Where type stands (the blocks' own nearness at this pixel, CSS px of the frame from its top left; no depth in it), the lit fringe gives up a share of its light, as the air past it does: dim dust, never the wall's shade (a fold turned to shade there was a dark blot behind the words).
    float word = softShadeStands(vec2(gl_FragCoord.x, uSoftShadeFrame.x - gl_FragCoord.y) / max(uSoftShadeFrame.y, uRunWallWord.z));
    float mass = smoothstep(-uRunWallLie.w, uRunWallLie.w, here.x), inShade = smoothstep(0.0, uRunWallLook.y, toward.x);
    float wCover = mass * mix(uRunWallLook.z, uRunWallLook.w, inShade) * smoothstep(uRunWallLight.z, uRunWallLight.z + uRunWallLight.w, at.y) * uRunWallForm.z;
    vec3 wFill = lightFill(safeNormalize(vec3(0.0, 0.5, 1.0)));
    vec3 wLit = mix(uRunWallPale * (wFill * (uRunWallLight.x * (1.0 - uRunWallWord.x * word))), uRunBrown.rgb * (wFill * (uRunWallLight.y * mix(uRunWallForm.x, uRunWallForm.y, here.y))), inShade);
    // Past the line, the air: pale dust in wide soft billows, lit on the sides that face the light.
    float aCover = uRunWallAir.x * (1.0 - mass) * smoothstep(uRunWallLight.z, uRunWallLight.z + uRunWallLight.w, at.y) * uRunWallForm.z;
    vec3 aLit = uRunWallAirPale * (wFill * mix(uRunWallAir.y, uRunWallAir.z, clamp(0.5 + uRunWallAir.w * (here.z - toward.z), 0.0, 1.0)));
    // Behind type the air gives up what the scene's one field asks of every layer there (../shared/shade.ts), as the sky behind it does.
    ${shadeSceneLine('aLit')}
    aLit *= 1.0 - uRunWallWord.y * word;
    // The foot: along the sea the mass's matter and light are its own lit dust, the wall's amber in a soft dim band.
    // The low foot is a soft band along the sea; ONE plume rises out of it at the left and leans with the wind, wider at its base, where it is spray. The plume is a soft density, thinned and thickened by the billows, never a cut edge, and it is the foot's brightest dust.
    float fUp = at.y - uRunWallLight.z - uRunWallLight.w, fTall = clamp(fUp / uRunWallPlumeUp.x, 0.0, 1.0);
    float fOff = (at.x - uRunWallPlume.x - uRunWallPlume.z * fUp) / (uRunWallPlume.y * mix(uRunWallPlumeUp.w, 1.0, fTall));
    float fHigh = mix(uRunWallLowLeft.x, 1.0, smoothstep(uRunWallLowLeft.y, uRunWallLowLeft.z, at.x));
    float fBand = 1.0 - smoothstep(uRunWallLow.x * fHigh, uRunWallLow.y * fHigh, fUp + uRunWallLow.w * fHigh * (here.z - 0.5));
    float fPlume = clamp(uRunWallPlume.w * exp2(-fOff * fOff) * (1.0 - fTall) * mix(1.0 - uRunWallPlumeUp.y, 1.0 + uRunWallPlumeUp.y, here.y), 0.0, 1.0);
    float foot = uRunWallLow.z * clamp(fBand + fPlume, 0.0, 1.0);
    vec3 fLit = mix(uRunWallPale, uRunWallPlumeGold, fPlume) * (wFill * mix(mix(uRunWallLowLight.x, uRunWallLowLight.y, clamp(0.5 + uRunWallLowLight.z * (here.z - toward.z), 0.0, 1.0)), uRunWallPlumeUp.z, fPlume));
    // Its core at the sea, where the dust is thrown up: narrower, low, and the brightest gold of all.
    fLit *= 1.0 + uRunWallCore.z * fPlume * exp2(-fOff * fOff * uRunWallCore.y * uRunWallCore.y) * (1.0 - smoothstep(0.0, uRunWallCore.x, fUp));
    ${shadeSceneLine('fLit')}
    fLit *= 1.0 - uRunWallWord.y * word;
    wLit = mix(wLit, fLit, foot);
    aLit = mix(aLit, fLit, uRunWallLowLeft.w * foot);
    // The spray: single grains of the plume's gold thrown up out of its base, most at the sea and at its middle, rising along its lean and thinning out as they rise. Each is a round soft dot inside its own cell; a cell holds a grain by the dust there, and its grain comes and goes softly.
    float sUp = at.y - uRunWallLight.z;
    vec2 sAt = vec2(at.x - uRunWallPlume.x - uRunWallPlume.z * fUp, sUp) / uRunWallSpray.x - vec2(0.0, uRunWall.y * uRunWallSprayLook.w);
    vec2 sCell = floor(sAt), sIn = sAt - sCell;
    sCell.y = mod(sCell.y, uRunWallSprayLook.w);
    vec4 sOne = fract(sin(vec4(dot(sCell, vec2(127.1, 311.7)), dot(sCell, vec2(269.5, 183.3)), dot(sCell, vec2(419.2, 371.9)), dot(sCell, vec2(63.7, 157.3)))) * 43758.5453);
    float sDust = uRunWallSpray.y * exp2(-fOff * fOff / (uRunWallSpray.z * uRunWallSpray.z)) * (1.0 - smoothstep(0.0, uRunWallSpray.w, sUp)) * smoothstep(0.0, uRunWallLight.w, sUp);
    float sWide = mix(uRunWallSprayLook.x, uRunWallSprayLook.y, sOne.w * sOne.w);
    float sGrain = clamp((sDust - sOne.x) / uRunWallSprayEase.x, 0.0, 1.0) * (1.0 - smoothstep(uRunWallSprayEase.w * sWide, sWide, length(sIn - 0.5 - (1.0 - 2.0 * sWide) * (sOne.yz - 0.5)))) * (1.0 - word) * uRunWallForm.z;
    vec3 sLit = uRunWallPlumeGold * (wFill * (uRunWallSprayLook.z * mix(uRunWallSprayEase.y, uRunWallSprayEase.z, sOne.y)));
    float wAll = wCover + aCover * (1.0 - wCover);
    gl_FragColor = vec4(mix(wLit * wCover + aLit * aCover * (1.0 - wCover), sLit, sGrain), wAll + sGrain * (1.0 - wAll));
    return;
  }
  // The way gone and the place across, read through the veil's width (see RunMesh.wide): no saw's edge where a veil widens.
  vec4 vRun = vec4(vWide.xy / max(vWide.z, 1e-6), vRunAt.zw);
  // Three sizes of billow: the first travels with the stream, the second drifts through it slower, the third is bent by both.
  // Each comes round in one pattern's length, so whole patterns gone is the picture it began with.
  float way = vRun.x / uRunMove.z, a = way - uRunMove.x * uRunMove.y, b = way - uRunDrift;
  float cloud = step(5.5, vRun.w);
  float v = vRun.y * 0.5 + 0.5, cx = uRunLook.x, cy = mix(mix(uRunLook.y, uRunPlume.x, smoothstep(0.0, uRunPlume.y, vOff)), uRunCloud.x, cloud);
  // In the cloud the billows lean with the wind and are bent by the second billow: a cell's wall across the stream would stand as an upright line.
  float lean = cloud * uRunBend.x * vRun.y / cx;
  // The dark plume is smoke, not a veil: four sizes of billow, each bent by the one before, carried across itself by the greatest; it shows
  // where its dust and the billows' lift together are enough, softly, so it has torn wisps at its edge and no outline; its thick places are
  // its dark brown core and its thin ones the lit gold of the dust in the air. Every size comes round in a pattern's length, so the loop closes.
  float dark = 1.0 - step(0.5, abs(vRun.w - uRunDark.x));
  float lesser = 1.0 - dark, each = (vRun.w - uRunDark.x) * uRunEach.w;
  dark = mix(dark, step(uRunEach.x, vRun.w) * (1.0 - step(uRunEach.y, vRun.w)), uRunEach.z); // a torn plume off every stream, each with its own billows
  if (dark > 0.5 && vOff > 0.0) {
    float sx = a * cx, sweep = runNoise(vec2(b * cx * 2.0, vRun.y * 1.5 + 3.0), cx * 2.0);
    // LAB: toward the far end the strands' band is wider and the plume's sweep and its strands' bends are as much less (the plume is wider there, so a bend of the same share of its width stood as a steep fold, an M of cloth).
    float wider = mix(1.0, uRunThrownUnder.z, smoothstep(uRunDrawn.x, uRunDrawn.y, vOff));
    float sy = vRun.y + uRunDark.z / wider * (sweep - 0.5) * smoothstep(0.0, uRunPlume.y, vOff);
    // Long along the plume and narrow across it (half the cells along that the first form had, more across): torn strands, not round blots.
    float f1 = runNoise(vec2(sx * 3.0, sy * 2.0 + 11.0 + each), cx * 3.0);
    float f2 = runNoise(vec2(sx * 6.0 + 1.7 * f1, sy * 4.0 + 1.2 * f1 + 5.0), cx * 6.0);
    float f3 = runNoise(vec2(sx * 12.0 + 1.3 * f2, sy * 8.0 + 1.1 * f2 + 7.0), cx * 12.0);
    float f4 = runNoise(vec2(sx * 24.0 + f3, sy * 16.0 + f3 + 2.0), cx * 24.0);
    float fib = runNoise(vec2(sx * uRunFibre.x + f2, sy * uRunFibre.y + uRunFibre.z * f1), cx * uRunFibre.x);
    // LAB: toward its far end its dust is drawn out along the flow: the billows that tear it give way to long streaks along the flow, so it ends in wisps.
    float lift = mix(0.32 * f1 + 0.27 * f2 + 0.23 * f3 + 0.18 * f4, runNoise(vec2(sx * uRunDrawnBy.x + f2, sy * uRunDrawnBy.y + uRunDrawnBy.z * f1 + 23.0), cx * uRunDrawnBy.x), uRunDrawn.z * smoothstep(uRunDrawn.x, uRunDrawn.y, vOff));
    float body = vRun.z * max(1.0 - sy * sy, 0.0) * (1.0 + uRunEnd.z);
    // LAB: a lull carries it off. Its dust is not faded where it stands (a ghost): what is past the front is worn down to its thickest knots and then to none, as its sides are torn.
    float front = vOff + uRunLull.z * (f1 - 0.5), quick = 1.0 + lesser * (uRunQuick.x + uRunQuick.y * step(0.0, each)), gone = mix(-0.5 * uRunLull.z, 1.0 + 1.5 * uRunLull.z, min(uRunLull.x * quick, 1.0)), back = mix(-0.5 * uRunLull.z, 1.0 + 1.5 * uRunLull.z, min(uRunLull.y * quick, 1.0));
    float carried = max(smoothstep(gone - uRunLull.z, gone, front) * (1.0 - uRunLull.w * uRunLull.x), 1.0 - smoothstep(back - uRunLull.z, back, front));
    // It ends before its card does, softly, to each side: of the card itself and of its own swept middle line, so no side of it is a line.
    float feather = smoothstep(0.0, uRunSmokeForm.x, 1.0 - vRun.y * vRun.y) * smoothstep(0.0, uRunSmokeForm.y, 1.0 - sy * sy);
    float smoke = smoothstep(uRunSmoke.x, uRunSmoke.y, carried * (body + mix(uRunDark.w, uRunLesserTear, lesser) * (lift - 0.5))) * feather;
    // Its thick brown root where it leaves the curl is short (its own length, not the pale plumes' clump's): past it the dark is strands.
    float clumped = uRunPlume.w * smoothstep(0.0, uRunSmokeRoot.w * uRunClump.x, vOff) * (1.0 - smoothstep(uRunGrit.w, uRunSmokeRoot.x, vOff));
    // Its dark is strands, not a slab: one bent line and a lesser second beside it, each bent by the billows (the widest and the next), so they wander, part and meet; the dark comes in over a short span of its dust.
    // The two finest billows tear a strand's sides, so it is ragged dust and not a drawn line.
    float bent = sy + uRunSmokeOff + uRunStrand.x / wider * (f1 - 0.5 + uRunTear.w * (f2 - 0.5));
    float second = sy - uRunStrand.y + uRunStrand.x / wider * (0.5 - f2 + uRunTear.w * (f1 - 0.5));
    float near = max(1.0 - smoothstep(uRunSmokeForm.z * wider, uRunSmokeForm.w * wider, abs(bent)), uRunStrand.w * (1.0 - smoothstep(uRunSmokeForm.z * wider, uRunSmokeForm.w * wider, abs(second))));
    // Its root is the strands' own dark, drawn wide: nearest the middle line where it leaves the curl, torn by the same billows, so it is a mass of grit and not a slab.
    near = max(near, clumped * uRunThrown.w * (1.0 - abs(sy + uRunSmokeOff) / uRunRootWide));
    // Torn, not drawn: the finer billows take bites out of the dark and throw lumps of it off its line, and its sides come in over a wide span, so they are soft dust.
    // Its own fibres: long along the flow and many times finer across it, bent by the widest billow, so the dark's sides are drawn out into streaks of dust.
    float powder = runNoise(vec2(sx * uRunPowder.x + 3.0 * f3, sy * uRunPowder.y + 17.0), cx * uRunPowder.x);
    float strand = smoothstep(uRunTear.x, uRunTear.y, near + uRunTear.z * (dot(vec3(f2, f3, f4), uRunTearMix) - 0.5) + uRunFibre.w * (fib - 0.5) + uRunPowder.z * (powder - 0.5) + uRunThrown.x * (1.0 - smoothstep(0.0, uRunSmokeRoot.x, vOff)) * (1.0 - smoothstep(uRunThrownUnder.x, uRunThrownUnder.y, sy)) * smoothstep(uRunThrown.y, uRunThrown.z, powder));
    float core = max(smoothstep(uRunSmoke.z, uRunSmoke.z + uRunStrand.z, smoke), clumped * smoothstep(0.0, uRunSmokeRoot.y, smoke)) * mix(uRunSmokeLeast, 1.0, f3) * mix(1.0, uRunDark.y, smoothstep(uRunClump.x, uRunClump.y, vOff)) * strand * mix(1.0, uRunLesser, lesser) * carried;
    // LAB: a spray under the root: grains thrown clear of the plume's dust are dark alone and each as dark as the next; they are many at the curl and fewer outward (a cell's cut rises by the square of the way), none past the spray's reach or over the plume's middle line. Each is a chip in its own cell: a slant four sided flake of its own size (few are large) and its own slant, not a round dot and not a stipple.
    float sprayed = 1.0 - smoothstep(0.0, uRunSpray.x, vOff);
    float cut = mix(1.0, uRunSpray.z, sprayed * sprayed * (1.0 - smoothstep(uRunThrownUnder.x, uRunThrownUnder.y, sy)));
    vec2 chipAt = vec2(sx * uRunGrit.x + 5.0 * f2, sy * uRunGrit.y + 29.0), inChip = fract(chipAt) - 0.5;
    float chip = runHash(vec2(mod(floor(chipAt.x), cx * uRunGrit.x), floor(chipAt.y))), chipSize = mix(uRunSpray.w, uRunQuick.z, fract(chip * 57.0) * fract(chip * 57.0));
    core = max(core, step(cut, chip) * (1.0 - smoothstep(chipSize * 0.6, chipSize, abs(inChip.x + (fract(chip * 91.0) - 0.5) * inChip.y) + abs(inChip.y))) * feather * dark * (1.0 - lesser) * carried);
    // A strand hides all that is behind it wherever it stands, thin dust or thick: it is the plume's dark figure, the pale dust its air.
    float stands = softShadeStands(vec2(gl_FragCoord.x, uSoftShadeFrame.x - gl_FragCoord.y) / max(uSoftShadeFrame.y, uRunWallWord.z));
    // LAB: a pale lit haze round the dark: the card's own dust, soft to its sides (the square of its fall), come in over a way from the curl, not torn; none where type stands. In a lull the plume is gone at the lull's clearest.
    float across = max(1.0 - vRun.y * vRun.y, 0.0);
    float haze = carried * uRunHaze.x * vRun.z * (1.0 + uRunEnd.z) * across * across * smoothstep(0.0, uRunHaze.z, vOff) * (1.0 - uRunHaze.y * stands);
    float hides = clamp(uRunLook.w * mix(max(smoke * smoke * uRunSmoke.w * mix(uRunPowder.w, 1.0, powder) * (1.0 - uRunHaze.y * stands), haze), 1.0, core * (1.0 - uRunSpray.y * smoothstep(uRunGrit.z, 1.0, stands))) * uRunPlumeHere, 0.0, 1.0);
    vec3 up = safeNormalize(vec3(0.0, 0.5, 1.0));
    vec3 fill = lightFill(up), key = uSunCol * uSunShare * (uRunLight.z * max(dot(up, uSunDir), 0.0));
    // The dark is told in light, where a tenth of the gold left in a strand is brighter than the strand: the gold leaves by the square of what is not core.
    float puff = clamp(1.0 + uRunShade.z * (f1 - runNoise(vec2(sx * 3.0 + uRunShade.x, sy * 2.0 + 11.0 + each + uRunShade.y), cx * 3.0)), 2.0 - uRunShade.w, mix(uRunShade.w, 1.0, stands));
    vec3 shown = mix(uRunGold * mix(uRunSmokePale, 1.0, stands) * puff * (fill * uRunLight.x * uRunCloud.w + key), uRunBrown.rgb * uRunSmokeUmber * uRunHeld.w * mix(1.0 - uRunSmokeRoot.z, 1.0 + uRunSmokeRoot.z, 0.5 * (fib + powder)) * (fill * uRunLight.y + key), 1.0 - (1.0 - core) * (1.0 - core));
    // Where type stands its lit gold is no ground for the words: it gives up a share of its light there and hides as much as it did.
    shown *= 1.0 - uRunSmokeWord * stands;
    gl_FragColor = vec4(shown * hides, hides);
    return;
  }
  float n2 = runNoise(vec2((b + lean) * cx * 2.0, v * cy * 1.7 + vRun.w * 7.0 + 3.0), cx * 2.0);
  float ac = a + lean + cloud * uRunBend.y * (n2 - 0.5) / cx;
  float n1 = runNoise(vec2(ac * cx, v * cy + vRun.w * 13.0), cx);
  float n3 = runNoise(vec2(ac * cx * uRunLook.z + 1.5 * n2, v * cy * 2.3 + 1.2 * n1 + 5.0), cx * uRunLook.z);
  float billow = clamp(0.5 + mix(uRunPlume.z, uRunBend.z, cloud) * (0.45 * n1 + 0.3 * n2 + 0.25 * n3 - 0.5), 0.0, 1.0);
  // How much dust is here before the billows tear it: all of it on the veil's middle line, none at its edges.
  // A gust brings more of it, so the torn edges fill and stay as soft as they were.
  float dust = vRun.z * (1.0 - vRun.y * vRun.y) * (1.0 + uRunEnd.z);
  float at = 1.0 - 1.1 * dust;
  float ends = smoothstep(0.0, uRunPlume.y, vOff);
  float soft = mix(uRunMatter.a, uRunEnd.x, ends);
  // The cloud is not torn: its billows thin it and thicken it, and it is as thick as its dust, so it comes from nothing with no front.
  // The cloud is threads: fine lines of dust long with the wind, bent by the billows, with thinner dust between them.
  float thread = 1.0 - abs(2.0 * runNoise(vec2(ac * cx + n2, v * mix(uRunVeil.x, uRunWisp.x, cloud) + uRunWisp.y * (n1 - 0.5) + vRun.w * 5.0), cx) - 1.0);
  float wisp = mix(1.0 - uRunWisp.w, 1.0, safePow(thread, uRunWisp.z));
  // The bank is a mass: the thin dust between its threads is filled in, and its under side is in its own shadow.
  float bank = step(uRunBank.x, vRun.w);
  wisp = mix(wisp, 1.0, bank * uRunBank.y);
  // The grain: one value a small cell, travelling with the first billow; a few of the cells are dark specks.
  vec2 gq = vec2(a * cx * uRunGrain.x, v * uRunLook.y * uRunGrain.y * mix(1.0, uRunClump.z, max(vOff, 0.0)) + vRun.w * 3.0);
  // The cloud is too far and too fine for a grain to be told in it.
  float grain = mix(runHash(vec2(mod(floor(gq.x), cx * uRunGrain.x), floor(gq.y))), 1.0, cloud);
  // The cloud is thin dust alone: no thick brown in it and no dark specks.
  float thick = smoothstep(0.5, 0.75, billow) * smoothstep(0.2, 0.7, dust) * (1.0 - cloud);
  // Past its clump the plume is pale: little of the thick brown is left in it.
  thick *= mix(1.0, uRunPale, smoothstep(uRunClump.x, uRunClump.y, vOff));
  // Along a tail (the rows before the plumes') the veil keeps a share of it.
  thick *= mix(uRunGlint.z, 1.0, step(2.5, vRun.w));
  // The dark stream's curl holds thick brown dust round its far side: a whole mass, seen through the glass.
  float onCurl = max(-vOff, 0.0);
  thick = max(thick, uRunHeld.z * smoothstep(0.0, uRunHeld.x, onCurl) * (1.0 - smoothstep(uRunHeld.y, 1.0, onCurl)));
  // The clump: thick brown dust where the plume leaves the curl, torn by the same billows.
  float clump = uRunPlume.w * smoothstep(0.0, uRunClump.x, vOff) * (1.0 - smoothstep(uRunClump.x, uRunClump.y, vOff)) * smoothstep(0.3, 0.6, billow);
  // The veil is threads too where its dust is thin; its thick brown is a mass.
  float fine = mix(mix(1.0 - uRunVeil.z, 1.0, safePow(thread, uRunVeil.y)), 1.0, max(thick, clump));
  float torn = mix(smoothstep(at - soft, at + soft, billow) * fine, mix(uRunCloud.y, 1.0, billow) * wisp, cloud);
  // A dark speck is round in its cell and of its own size, not the cell's square.
  vec2 inCell = fract(gq) - 0.5;
  float size = uRunSpeck.x + (uRunSpeck.y - uRunSpeck.x) * fract(grain * 57.0);
  float disc = 1.0 - smoothstep(size * 0.6, size, 2.0 * length(inCell));
  float speck = step(1.0 - uRunGrain.z * mix(1.0, uRunEnd.y, ends), grain) * disc * torn * (1.0 - cloud);
  // The cloud's dust comes in by streaks: where there is little of it only a few long streaks carry it, and at its fullest all do.
  float streak = runNoise(vec2(ac * cx, v * uRunFinger.x + vRun.w * 11.0), cx);
  float share = smoothstep(0.0, 1.0, clamp(dust / uRunFade, 0.0, 1.0) * (1.0 + uRunFinger.y) - uRunFinger.y * streak);
  float cover = uRunLook.w * mix(1.0, uRunCloud.z * share * mix(1.0, uRunBank.w, bank), cloud) * torn * mix(uRunBrown.a, 1.0, max(thick, clump)) * mix(uRunVeil.w, 1.0, grain);
  cover = clamp(max(cover, speck * uRunGrain.w) * uRunMove.w, 0.0, 1.0);
  // Most specks are pale grains of the dust's own gold that glint; the rest, and all of them in the thick brown, are dark grit.
  float pale = step(fract(grain * 131.0), uRunGlint.x) * (1.0 - max(thick, clump));
  float brown = max(max(thick, speck * (1.0 - pale)), clump);
  vec3 n = safeNormalize(vec3(0.0, 0.5, 1.0));
  // The fills and the sun alone: the scene's small lights are not read here (behind the glass they are not this part's to read).
  vec3 fills = lightFill(n), sun = uSunCol * uSunShare * (uRunLight.z * max(dot(n, uSunDir), 0.0));
  vec3 lit = mix(mix(uRunMatter.rgb, uRunGold, cloud) * (fills * uRunLight.x * mix(1.0, uRunCloud.w, cloud) + sun), uRunBrown.rgb * (fills * uRunLight.y + sun), brown);
  lit *= mix(1.0, uRunBank.z, bank * smoothstep(uRunBankShade, 1.0, vRun.y));
  lit *= mix(1.0, uRunGlint.y, speck * pale);
  gl_FragColor = vec4(lit * mix(uRunLight.w, 1.0, grain) * cover, cover);
}`;

// The grains' two texts: each a round speck of the dust's own matter under the fills and the sun.
export const GRAIN_VERT = /* glsl */ `
attribute vec4 aGrain; // its place in its square (-1 to 1, twice), how much of it is here, its shade
varying vec4 vGrain;
void main(){
  vGrain = aGrain;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}`;

export const GRAIN_FRAG = /* glsl */ `${GUARD}${ENV_PANO}
uniform vec4 uGrainMatter; // the dust's colour, and how far the part is here (0 to 1)
uniform vec4 uGrainLight; // the fills' share, the sun's share
varying vec4 vGrain;
void main(){
  float cover = (1.0 - smoothstep(0.55, 1.0, length(vGrain.xy))) * vGrain.z * uGrainMatter.a;
  vec3 n = safeNormalize(vec3(0.0, 0.7, 0.7));
  vec3 lit = lightFill(n) * uGrainLight.x + uSunCol * uSunShare * (uGrainLight.y * max(dot(n, uSunDir), 0.0));
  gl_FragColor = vec4(uGrainMatter.rgb * vGrain.w * lit * cover, cover);
}`;
