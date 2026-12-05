// The water's own short function: what a ray that goes below the horizon gets (kit/03-METHOD.md, parts 1 and 3).

export const SEA_SHORT = /* glsl */ `
vec3 seaShort(vec3 d){
  vec3 r = safeNormalize(vec3(d.x, max(-d.y, 0.002), d.z));
  float F = 0.02 + 0.98 * safePow(1.0 - max(-d.y, 0.0), 5.0);
  return mix(uDeep, skyColor(r), F);
}
`;
