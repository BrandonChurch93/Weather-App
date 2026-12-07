// The one light: every material asks `env(direction)` and reads the same sky, sun and sea.
// `env` is the sky panorama on the whole sphere: the sky above the horizon, the sea's short answer below it
// (kit/03-METHOD.md part 1). `envRough` is its blurred copy for a rough face. `light` is the one light of part 4.
import { SKY, SKY_DECLARE } from '../sky/shaders';
import { AIR, PANORAMA } from '../sky/constants';
import { SEA_SHORT } from '../water/seaShort';
import { NEAR, ROUGH, SPAN } from './settings';

// The small lights that stand in the scene itself (the week's sun bodies): each a ball that glows, given by its centre
// and radius in world metres and its linear colour at its own surface. What falls on a face at p turned to n is the
// colour times (radius / distance) squared, the inverse square counted from the ball's surface, times the cosine. No
// shadow. Unwritten, every ball has radius 0 and gives nothing.
const NEAR_LIGHT = /* glsl */ `uniform vec4 uGlowAt[${NEAR.count}];
uniform vec3 uGlowCol[${NEAR.count}];
vec3 lightNear(vec3 p, vec3 n){
  vec3 sum = vec3(0.0);
  for(int i = 0; i < ${NEAR.count}; i++){
    vec3 to = uGlowAt[i].xyz - p;
    float r = uGlowAt[i].w;
    float d = max(length(to), r);
    sum += uGlowCol[i] * (r * r / max(d * d, 1e-8)) * max(dot(n, safeNormalize(to)), 0.0);
  }
  return sum;
}
// The same small lights read all round, for what has no one facing (a drop of rain is a ball of water and shows a
// light that stands on any side of it). The mean of the cosine over every facing is one quarter, whatever the
// direction the light stands in: so this is the same lights and the same fall with distance as lightNear above,
// line for line, with no cosine, times 0.25. One loop. Unwritten, every ball has radius 0 and it gives nothing.
vec3 lightNearRound(vec3 p){
  vec3 sum = vec3(0.0);
  for(int i = 0; i < ${NEAR.count}; i++){
    vec3 to = uGlowAt[i].xyz - p;
    float r = uGlowAt[i].w;
    float d = max(length(to), r);
    sum += uGlowCol[i] * (r * r / max(d * d, 1e-8)) * 0.25;
  }
  return sum;
}
// seam (light), the vapour's builder by the lead's grant of Dec 6, 2026, 4:52 PM MT: the same small lights read once
// for a body that has no face and shades itself (vapour in a cloud). What it returns is the lights whole: the same
// lights and the same fall with distance as lightNear above, line for line, with no cosine (four times
// lightNearRound). With them, each light counted by its own strength at p: way, the direction they come from, and
// far, how far off they stand, to the ball's own centre: the mean of one over the distance, turned back (so the
// nearest light tells most, and at any ball's heart it is nothing: what the eight reads gave). One loop, in place of
// the eight reads of light() the vapour took to find the same three. Unwritten, every ball has radius 0: nothing, and far 0.
vec3 lightNearWay(vec3 p, out vec3 way, out float far){
  vec3 sum = vec3(0.0), dir = vec3(0.0);
  float inv = 0.0, all = 0.0;
  for(int i = 0; i < ${NEAR.count}; i++){
    vec3 to = uGlowAt[i].xyz - p;
    float r = uGlowAt[i].w;
    float d = max(length(to), r);
    vec3 one = uGlowCol[i] * (r * r / max(d * d, 1e-8));
    float k = one.r + one.g + one.b;
    sum += one;
    dir += safeNormalize(to) * k;
    inv += k / max(length(to), 1e-6);
    all += k;
  }
  way = safeNormalize(dir);
  far = all / max(inv, 1e-9);
  return sum;
}
`;

export const ENV = /* glsl */ `${SKY}${SEA_SHORT}
uniform sampler2D uPanoSoft;
vec3 env(vec3 d){ return d.y >= 0.0 ? skyColor(d) : seaShort(d); }
// The sky as rough far water returns it (the sea's far read). Faces of many tilts turn the mirrored ray to many
// heights, so what comes back is the mean of the sky over a span of height about the mean ray, not one row of it.
// d: the mean ray, a unit vector. span: half the span, in the sine of the height. Read from the panorama's blurred
// copy (../sky/panorama.ts), SPAN.taps reads up and down under a bell; the bearing keeps the copy's own softness.
vec3 skySpan(vec3 d, float span){
  float across = safeAtan(d.x, d.z) * 0.15915494309 + 0.5;
  vec3 sum = vec3(0.0); float all = 0.0;
  for(int i = 0; i < ${SPAN.taps}; i++){
    float o = (float(i) + 0.5) / float(${SPAN.taps}) * 2.0 - 1.0;
    float w = 1.0 - o * o;
    sum += w * textureLod(uPanoSoft, vec2(across, max(d.y + o * span, 0.0)), 0.0).rgb;
    all += w;
  }
  return sum / max(all, 1e-4);
}
// The same blurred copy at the ray, one read: for a reader that needs the sky softly and cheaply (near water at the
// frame's foot). Up and down one texel is 1 / PANORAMA.softHeight of the sine of the height; no sun's disc is in it.
vec3 skySoft(vec3 d){ return textureLod(uPanoSoft, vec2(safeAtan(d.x, d.z) * 0.15915494309 + 0.5, max(d.y, 0.0)), 0.0).rgb; }
vec3 envSoft(vec3 d){ return d.y >= 0.0 ? skyBlend(d, 1.0) : seaShort(d); }
// The panorama blurred by roughness: the centre and four fixed taps on a cone that opens with roughness.
vec3 envRough(vec3 d, float rough){
  if(rough <= 0.0) return env(d);
  vec3 t = safeNormalize(cross(d, abs(d.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 b = cross(d, t);
  float w = rough * ${ROUGH.coneTan.toFixed(4)};
  vec3 sum = envSoft(d) * ${ROUGH.centreWeight.toFixed(4)};
  sum += envSoft(safeNormalize(d + t * w)) + envSoft(safeNormalize(d - t * w)) + envSoft(safeNormalize(d + b * w)) + envSoft(safeNormalize(d - b * w));
  return mix(env(d), sum / ${(ROUGH.centreWeight + 4).toFixed(4)}, clamp(rough * ${ROUGH.fullBy.toFixed(4)}, 0.0, 1.0));
}
// The fill on a facing: the sky overhead, the ring of the horizon, and what the sea throws up.
vec3 lightFill(vec3 n){
  float up = 0.5 + 0.5 * n.y;
  return uZenithLight * up * up + uHorizonLight * (1.0 - n.y * n.y) * 0.5 + uSeaUp * (1.0 - up);
}
// The one light (METHOD part 4): the direct light after the air, where it comes from, and the three fills.
// The short-lived lights of part 6 join here when lightning is built.
// sun is the direct light that reaches the stage: the sun after the air times sunShare, the share the sky's cloud
// lets through (0 under full cover, so the bow, the bright lines and the glints go out together).
// The sun gives two readings and stays one light (D218). sun is the key: what the air leaves of the sun where the
// light falls on a body. sunSeen is the sun's own face as it is seen along the low air (the fitted low sun colour,
// AIR.lowSunAir), for what mirrors or shows the sun itself: a flare, its glint and its halo, the glitter on the sea.
${NEAR_LIGHT}struct Light { vec3 sun; vec3 sunDir; vec3 zenith; vec3 horizon; vec3 seaUp; vec3 sunShare; vec3 nearby; vec3 sunSeen; };
Light light(vec3 p, vec3 n){ return Light(uSunCol * uSunShare, uSunDir, uZenithLight, uHorizonLight, uSeaUp, uSunShare, lightNear(p, n), uSunSeen * uSunShare); }
`;

const n = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));

// The same light and the same names, read from the sky's panorama (../sky/panorama.ts): one texture read where ENV
// works the air and the cloud out per ray. For what reads the sky many times a pixel: the glass, the rain, the crowns.
// The sun's disc is added by formula at its true size, hidden by as much cloud as the panorama's alpha says.
export const ENV_PANO = /* glsl */ `${SKY_DECLARE}
uniform sampler2D uPano, uPanoSoft;
vec2 panoUv(vec3 d){ return vec2(safeAtan(d.x, d.z) * 0.15915494309 + 0.5, max(d.y, 0.0)); }
vec3 skyColor(vec3 d){
  vec4 p = textureLod(uPano, panoUv(d), 0.0);
  float mu = max(dot(d, uSunDir), 0.0);
  return p.rgb + uSunSeen * ${n(AIR.discGain)} * smoothstep(${n(AIR.discCos[0])}, ${n(AIR.discCos[1])}, mu) * (1.0 - p.a);
}
${SEA_SHORT}
vec3 env(vec3 d){ return d.y >= 0.0 ? skyColor(d) : seaShort(d); }
vec3 envLod(vec3 d, float lod){
  vec3 r = vec3(d.x, abs(d.y), d.z);
  vec3 sky = textureLod(uPanoSoft, panoUv(r), lod).rgb;
  if(d.y >= 0.0) return sky;
  float F = 0.02 + 0.98 * safePow(1.0 - max(-d.y, 0.0), 5.0);
  return mix(uDeep, sky, F);
}
vec3 envSoft(vec3 d){ return envLod(d, 0.0); }
// The panorama blurred by roughness: its smaller copies, read at the centre and at four fixed places on a cone that
// opens with roughness, so a rough face near the horizon takes in the sea as well.
vec3 envRough(vec3 d, float rough){
  if(rough <= 0.0) return env(d);
  vec3 t = safeNormalize(cross(d, abs(d.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 b = cross(d, t);
  float w = rough * ${ROUGH.coneTan.toFixed(4)};
  float lod = rough * ${n(PANORAMA.softLods)};
  vec3 sum = envLod(d, lod) * ${ROUGH.centreWeight.toFixed(4)};
  sum += envLod(safeNormalize(d + t * w), lod) + envLod(safeNormalize(d - t * w), lod) + envLod(safeNormalize(d + b * w), lod) + envLod(safeNormalize(d - b * w), lod);
  return mix(env(d), sum / ${(ROUGH.centreWeight + 4).toFixed(4)}, clamp(rough * ${ROUGH.fullBy.toFixed(4)}, 0.0, 1.0));
}
vec3 lightFill(vec3 n){
  float up = 0.5 + 0.5 * n.y;
  return uZenithLight * up * up + uHorizonLight * (1.0 - n.y * n.y) * 0.5 + uSeaUp * (1.0 - up);
}
// sun is the direct light that reaches the stage: the sun after the air times sunShare, the share the sky's cloud
// lets through (0 under full cover, so the bow, the bright lines and the glints go out together).
// The sun gives two readings and stays one light (D218). sun is the key: what the air leaves of the sun where the
// light falls on a body. sunSeen is the sun's own face as it is seen along the low air (the fitted low sun colour,
// AIR.lowSunAir), for what mirrors or shows the sun itself: a flare, its glint and its halo, the glitter on the sea.
${NEAR_LIGHT}struct Light { vec3 sun; vec3 sunDir; vec3 zenith; vec3 horizon; vec3 seaUp; vec3 sunShare; vec3 nearby; vec3 sunSeen; };
Light light(vec3 p, vec3 n){ return Light(uSunCol * uSunShare, uSunDir, uZenithLight, uHorizonLight, uSeaUp, uSunShare, lightNear(p, n), uSunSeen * uSunShare); }
`;
