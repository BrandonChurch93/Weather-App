# The outlines' edge pass: a boxed trial, NOT KEPT (lead's ruling D195, item 2)

Piece 15, 10:39 to 10:47 AM MT, on `agent/world` after the seventeenth join (`6a50511`), Desktop frame 600 at
2816 x 1584. One pass over the finished scene before the glow: the usual luma edge blend (FXAA's kind, after
T. Lottes' 2009 paper). Nothing of it is in `src/`.

## What was measured

| measure | before | pass, plain | pass, thin marks kept | picture |
| --- | --- | --- | --- | --- |
| partial crossings, TUE plate's small cloud (box 1960 1085 2160 1205) | 5.8 % | 37.0 % | 39.4 % | 44.7 % |
| partial crossings, the list's 10 PM moon (box 2236 452 2296 508) | 15.3 % | 56.5 % | 55.9 % | 79.8 % (the picture's own icon there) |
| partial crossings, TUE plate's rim (box 1920 1250 2200 1345) | 18.8 % | 51.3 % | 54.4 % | 30.0 % |
| partial crossings, the large cloud (its own cover of 1 px on) | 21.1 % | not read | 74.3 % | 43.5 % |
| the rain's long marks, brightest tenth over the ground (box 1000 780 1500 1050) | 97.60 | 85.32 (-12.6 %) | 93.57 (-4.1 %) | |
| a Desktop capture frame (`RINGS=plain node lab/glass/pass-times.mjs desktop 3`, mean of all but the first) | 8,795 ms | not read | 8,904 ms (+109 ms) | |
| the stars' brightest tenth | UNKNOWN: the Now frame at 7:42 PM draws no star, and no night frame was taken inside the box | | | |

Tools: `lab/glass/outline-partial.py`, `lab/glass/marks-bright.py`, `lab/glass/pass-times.mjs`.

## Why it is not kept

By the number it earns it; by eye at full size it does not. A solid's outline (the list's moon) loses its stair
steps. But the small cloud's and the plate's outlines are a bright line under one pixel wide, which is drawn as
dashes; the pass cannot join dashes, it turns each into a soft bead, so the rim sparkles where it was a thin broken
line, and a glint of two pixels becomes a small cross. The plate's rim keeps its dashes. The large cloud's outline,
which has its own cover, goes softer than the picture's (74 % against 44 %). The fault on the small bodies is the
line's width, which only the body's own text can mend (a first line no thinner than a pixel, or its own cover).

## How it was wired (src/world/pipeline.ts)

A target `rtEdge = mkRT(rtW, rtH, false)`; a material of `FULLSCREEN_VERT` and the text below with `uTex` the
scene's texture, `uStep` one over the target's size, `uExposure` the post pass's, `uEdge` (span 8 px, 1/8, 1/128,
least 0.03), `uEdgeStep` (0.5, 0.9); drawn first thing in `drawGlow`; the glow's cut and the post pass read
`rtEdge.texture` in the scene's place; the target resized and disposed with the scene's.

## The text

```ts
export const EDGE_FRAG = /* glsl */ `
precision highp float;
${GUARD}
uniform sampler2D uTex; uniform vec2 uStep; uniform float uExposure; uniform vec4 uEdge; uniform vec2 uEdgeStep;
varying vec2 vUv;
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
vec3 folded(vec2 uv){ vec3 c = max(texture2D(uTex, uv).rgb, 0.0) * uExposure; return c / (1.0 + dot(c, LUMA)); }
void main(){
  vec4 here = texture2D(uTex, vUv);
  vec3 m = folded(vUv);
  float lNW = dot(folded(vUv + vec2(-1.0, 1.0) * uStep), LUMA), lNE = dot(folded(vUv + vec2(1.0, 1.0) * uStep), LUMA);
  float lSW = dot(folded(vUv + vec2(-1.0, -1.0) * uStep), LUMA), lSE = dot(folded(vUv + vec2(1.0, -1.0) * uStep), LUMA);
  float lM = dot(m, LUMA);
  float lo = min(lM, min(min(lNW, lNE), min(lSW, lSE))), hi = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
  if(hi - lo < uEdge.w){ gl_FragColor = here; return; }
  vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
  float damp = max((lNW + lNE + lSW + lSE) * 0.25 * uEdge.y, uEdge.z);
  dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + damp), -uEdge.x, uEdge.x) * uStep;
  vec3 a = 0.5 * (folded(vUv + dir * (1.0 / 3.0 - 0.5)) + folded(vUv + dir * (2.0 / 3.0 - 0.5)));
  vec3 b = a * 0.5 + 0.25 * (folded(vUv - dir * 0.5) + folded(vUv + dir * 0.5));
  float lB = dot(b, LUMA);
  vec3 kept = lB < lo || lB > hi ? a : b;
  float outline = smoothstep(uEdgeStep.x, uEdgeStep.y, max(abs(lNW - lSE), abs(lNE - lSW)) / (hi - lo));
  gl_FragColor = vec4(mix(here.rgb, kept / (max(1.0 - dot(kept, LUMA), 1e-4) * uExposure), outline), here.a);
}`;

```

The scene is light before the tone curve, so the blend is made on values folded under 1 (each colour over 1 plus
its luma at the frame's exposure) and unfolded after. `uEdgeStep` keeps a thin mark (a star, a streak of rain):
its neighbours across it are alike, where an outline's differ by the whole step.
