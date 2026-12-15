// Rain: every drop is a slot of one list, a formula of the share of the loop (kit/spec/MOTION.md 2.1, 2.2).
import { GUARD } from '../shared/glsl';
import { ENV_PANO } from '../light/env';
import { MOTION } from '../shared/motion';
import { BUBBLES, RAIN } from './settings';

const f = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));

// Slots: one buffer, every drop a formula of its age (METHOD part 5).
// The lean (MOTION 2.3): uLeanK is [the across-screen share of the wind, the wind at the sculpture in m/s], written
// each frame from the frame's air (./setup.ts, ./lean.ts). slotLean() is the same lines as leanTan() in ./lean.ts.
// The span (RAIN.box.spans, uKept): an open rain kept across its box draws only the drops born inside the box's
// width and depth about its own place (one over each half, times the share said). At 0 every drop is kept.
export const SLOT = /* glsl */ `
attribute vec4 aSlot; attribute vec4 aSlot2;
uniform float uLoopSec, uS, uHang, uG, uCount;
uniform vec2 uLeanK;
const float LEAN_MOST = ${f(Math.tan((RAIN.leanMostDeg * Math.PI) / 180))};
const vec3 TERMINAL = vec3(${RAIN.terminal.map(f).join(', ')});
uniform float uLoop;
uniform vec3 uHover; // amplitude m, phase, 0
float slotAge(){ return fract(uLoop - aSlot.x) * uLoopSec; }
float slotLeanBy(float fallM, float w){
  float vt = TERMINAL.x - TERMINAL.y * exp(-TERMINAL.z * aSlot.w); float q = vt * vt / uG;
  float fall = max(fallM, 1e-4); float T = sqrt(2.0 * fall / uG);
  float way = w * T - q * log(1.0 + w * T / q);
  return clamp(uLeanK.x * way / fall, -LEAN_MOST, LEAN_MOST);
}
float slotLeanAt(float fallM){ return slotLeanBy(fallM, uLeanK.y); }
float slotLean(){ return slotLeanAt(aSlot2.x); }
float slotY0(){ float rel = fract(aSlot.x + uHang / uLoopSec); return aSlot2.x + uHover.x * sin(6.2831853 * (rel + uHover.y)); }
// The births (./births.ts; MOTION 9.1, 9.2, M11): a drop is kept by its own age on this frame. It was born before
// the births stopped (its age is no less than the seconds since), after they began, and its place in the rate's
// order is kept. With uBirths all 0 every slot in use is live.
uniform vec4 uBirths;
uniform vec2 uKept;
float slotRank(){ return fract(aSlot.y * ${f(RAIN.rate.rank[0])} + aSlot.z * ${f(RAIN.rate.rank[1])} + aSlot.w * ${f(RAIN.rate.rank[2])}); }
// The pool (./slots.ts; the lead's ruling of Dec 6, fault 114): a slot of a further list carries its list's number
// whole in its birth. The list itself is 0. A frame's rate of K lists keeps the list by its rank as it always did,
// each further list whole while K passes it, and the last one in part by the same rank.
float slotTier(){ return floor(aSlot.x); }
// The showers' rate (RAIN.swing, RAIN.burst; MOTION 3.5; ./births.ts, rainMore): what is added to the count the rate
// keeps, drop by drop: by the share of the loop the drop is born on (the swing, from its low to its high) and by the
// beat of a burst it is born on (two may run at once: the fuller counts). uBurst: the beats since each burst began,
// the count's change at a burst's full, the beats of its fall. The same lines as slotMore() in ./births.ts. With
// both all 0 nothing is added.
uniform vec2 uSwing; uniform vec4 uBurst;
float burstOn(float b){ return clamp(min(b / ${f(RAIN.burst.riseBeats)}, (${f(RAIN.burst.riseBeats + RAIN.burst.holdBeats)} + uBurst.w - b) / max(uBurst.w, 1e-4)), 0.0, 1.0); }
float slotMore(float age){
  float swing = mix(uSwing.x, uSwing.y, 0.5 + 0.5 * sin(6.2831853 * fract(aSlot.x)));
  float beats = age / uLoopSec * ${f(MOTION.loopBars * MOTION.beatsPerBar)};
  return swing + max(uBurst.z - swing, 0.0) * max(burstOn(uBurst.x - beats), burstOn(uBurst.y - beats));
}
// A drop drawn at another age than its slot's own (a boxed miniature's one run takes the birth many times over) is kept by the age it is drawn at.
float slotLiveAt(float age){
  float tier = slotTier();
  return max(step(aSlot2.y * 0.0 + float(gl_InstanceID), uCount - 0.5), step(0.5, tier)) * step(uBirths.x, age) * step(age, uLoopSec - uBirths.y) * step(uBirths.z - slotMore(age) + tier, slotRank()) * step(abs(aSlot.y) * uKept.x, 1.0) * step(abs(aSlot.z) * uKept.y, 1.0);
}
float slotLive(){ return slotLiveAt(slotAge()); }
`;

// The rain's vertex reads light() (the card of a thread with no body, below), so it holds the light's own lines
// before the slots'; the loop's share is declared by the light's lines there, and the slots' own line of it is left out.
const SLOT_AFTER_LIGHT = SLOT.replace('uniform float uLoop;\n', '');
// The coats of a mark (RAIN.oneCoat, ./setup.ts rainCoats): where one draw stands for two, the mark's light and its
// cover are those of two coats laid one on the other. Two coats of a premultiplied mark of cover a leave
// (1 - a) * (1 - a) of the ground and add the light times (2 - a): this line, with uCoat the coats past the first.
// At uCoat 0 it multiplies by one and changes nothing. In the strokes' shader it stands before the land's share, the
// last word there: the share takes the light and the hiding of the mark's coats down together.
const COAT = (coat: string) => /* glsl */ `gl_FragColor *= 1.0 + ${coat} * (1.0 - gl_FragColor.a);`;
export const RAIN_VERT = /* glsl */ `
${GUARD}${ENV_PANO}${SLOT_AFTER_LIGHT}
uniform float uShutter, uMinPx, uFocal, uEdge, uBehindAll, uSeen, uBeadOwn, uSpeckShut; uniform vec4 uSpeck; uniform vec3 uSpeckSkew; uniform vec2 uHead, uOpen; uniform vec3 uTail, uFine, uBeadDraw; uniform vec4 uHair, uHairLen, uBead, uShade, uStreak, uLead; uniform vec2 uAreaMid; uniform vec3 uLenBy;
varying vec2 vUv; varying vec4 vInfo; varying vec4 vHead; varying vec3 vKind; varying vec3 vDir; varying vec3 vLead; varying vec3 vNear;
uniform vec2 uPlace;
uniform vec2 uDropPx; varying float vBody; uniform float uCoat, uOwn; varying float vCoat;
uniform vec4 uDrop, uFoot; uniform vec2 uDropSeen; uniform vec2 uCardBare; uniform vec4 uNight, uNightB, uNightC;
uniform vec4 uBox; uniform vec4 uBoxFoot; uniform vec3 uBoxOwn; uniform vec4 uBoxForm; uniform vec4 uBoxLay; uniform vec3 uJarLook;
// The sheets (RAIN.sheet; MOTION 3.7; ./births.ts, sheetNow): the event's beat, the beats a drop may be born on, the
// curtain's half width in metres, the draw. A drop born while the event runs is born nearer the curtain's line, by
// the line's place on the beat of its own birth (back to front across the area's depth), and keeps that place for
// its whole fall. Two sheets may run at once: the earlier one a drop was born under draws it, and no other. The
// same lines as sheetBornZ() in ./births.ts. With a draw of 0 nothing moves.
uniform vec4 uSheet, uSheetB;
uniform float uLeanTop; // in a gust, how much more than the holder's the wind at the belly is, as a share of it (./setup.ts); 0: one wind at every height
float sheetIn(vec4 s, float beats){ float on = s.x - beats; return s.w > 0.0 && on >= 0.0 && on <= s.y ? 1.0 : 0.0; }
float gathered(float u, float w){ return u * exp(-0.5 * u * u / (w * w)); } // how far a drop u metres from a line of half width w is drawn to it, over the draw
float sheetDraw(vec4 s, float z, float beats){
  float u = z - (uAreaMid.y + ((s.x - beats) / max(s.y, 1e-4) - 0.5) * ${f(RAIN.areaM[1])});
  return sheetIn(s, beats) * s.w * gathered(u, s.z);
}
// The sweep (RAIN.sweep; MOTION 3.20; ./births.ts, sweepNow): the draw, the shaft's half width in metres, the crossings
// a loop. A line stands across the area's width and goes along it; a drop is born nearer the line by the line's place
// at the share of the loop the drop is born on, which is the slot's own, so its place is one for every loop. No drop
// is drawn past the line, so none is born outside the area. The same lines as sweepBornX() in ./births.ts. With a
// draw of 0 nothing moves.
uniform vec3 uSweep;
float sweepDraw(float x, float born){
  float wide = ${f(RAIN.areaM[0])};
  return uSweep.x * gathered(x - uAreaMid.x - (fract(born * uSweep.z) - 0.5) * wide, uSweep.y);
}
// A miniature's drops stand apart (LAB, row 625; RAIN.box.spread). The list stands in the order of birth, so a drop's
// number in its run is its turn, and drops near in turn are near in height. A miniature whole takes its rate's share
// of the run by turn, evenly, and not by the slots' rank (uBirths.z says that share below 0, ./setup.ts; none said, the whole run): jarTurn is
// a drop's number among those that fall, and jarFalls whether it is one of them. Across the oval's width a drop takes
// that number times the golden share, so two that fall one after the other hang far apart and no few in a row hang
// together; its depth, by a second share, stays inside the oval. The open rain, a boxed rain that is no miniature
// and a miniature through a move never read this.
// The run's births are taken once round the loop: as many times as the list in use is cut into runs (./flight.ts,
// runsOf), which is the count setup states at most (uBoxOwn.z, 1 but in a miniature whole).
float jarRuns(){ return clamp(floor(uCount / ${f(Math.max(RAIN.flight.runTriangles / RAIN.flight.markTriangles, RAIN.flight.runMarks))}), 1.0, ${f(RAIN.flight.parts)}); }
float jarShare(){ return uBirths.z < 0.0 ? -uBirths.z : 1.0; }
float jarTurn(){ return floor((float(gl_InstanceID) + 0.5) * jarShare()); }
float jarFalls(){ return step(1.0 - jarShare(), fract((float(gl_InstanceID) + 0.5) * jarShare())); }
vec2 jarPlace(float turn){
  float stray = (fract(sin(turn * ${f(RAIN.box.spread.stray[0])}) * ${f(RAIN.box.spread.stray[1])}) - 0.5) * ${f(RAIN.box.spread.loose)}; // even places fall in even rows: each strays a little, by its turn
  float across = fract(turn * ${f(RAIN.box.spread.by[0])} + ${f(RAIN.box.spread.from[0])} + stray) * 2.0 - 1.0;
  float deep = (fract(turn * ${f(RAIN.box.spread.by[1])} + ${f(RAIN.box.spread.from[1])}) * 2.0 - 1.0) * sqrt(max(1.0 - across * across, 0.0));
  return vec2(across * ${f(RAIN.areaM[0] / 2)} * uJarLook.z, deep * ${f(RAIN.areaM[1] / 2)}) * ${f(RAIN.box.spread.wide)};
}
void main(){
  float age = fract(uLoop - aSlot.x * min(uBoxOwn.z, jarRuns())) * uLoopSec; float fallAge = age - uHang; // the slot's age, its birth taken once (a boxed miniature's one run: as many times as its list has runs)
  float tr = max(fallAge, 0.0) * uS; float drop = 0.5 * uG * tr * tr;
  float y0 = slotY0(); float lean = slotLean();
  // The boxed rain (the lead's ruling of Dec 6, 6:37 AM MT): a rain that states its box is born at the box's top,
  // across the width and depth of what it hangs from, and lands on the box's floor. The fall is the box's height,
  // the lean is the same law over that fall, and the floor stands where the water stood. With no box nothing here
  // is read: the drop is born and falls as it always did.
  // The eased share (uBox.z, from 0 to 1): through a move every drop stands at the mix of its two places, the open
  // rain's and the boxed rain's, so each value below is its open one times what is left of the share and its boxed
  // one times the share: at 1 the boxed value to the bit, and at 0 nothing here is read.
  bool boxed = uBox.z > 0.0; float boxedBy = uBox.z, openBy = 1.0 - uBox.z; vec2 born = aSlot.yz; vec2 shadeMid = uAreaMid; vec2 shadeBy = uShade.xy;
  if (boxed) { y0 = y0 * openBy + uBox.x * boxedBy; lean = lean * openBy + slotLeanAt(uBox.x) * boxedBy; born = born * openBy + (uBoxOwn.z > 1.0 ? jarPlace(jarTurn()) : aSlot.yz - uAreaMid) * uBoxFoot.xy * boxedBy; shadeMid = uAreaMid * openBy; shadeBy = uShade.xy * openBy + uShade.xy * uBoxFoot.xy * boxedBy; }
  if (boxed && uBoxOwn.y > 0.0) { float endV = ${f(RAIN.box.letGo)} * sqrt(2.0 * uG * uBox.x); drop += endV * tr * boxedBy; tr += endV / uG * step(0.0, fallAge) * boxedBy; } // a boxed miniature's drop leaves the foot already falling (RAIN.box.letGo: a share of the speed a fall from rest ends its box at) and gains as any drop does, so drops stand at every height down to the floor, fewer the lower (LAB, D1795)
  // The frame's sheets (above): none in a box.
  float sheetBeats = age / uLoopSec * ${f(MOTION.loopBars * MOTION.beatsPerBar)};
  born.y -= openBy * (sheetIn(uSheet, sheetBeats) > 0.5 ? sheetDraw(uSheet, born.y, sheetBeats) : sheetDraw(uSheetB, born.y, sheetBeats));
  born.x -= openBy * sweepDraw(born.x, aSlot.x); // the kind's sweep (above): none in a box
  float hang = 1.0 - step(0.0, fallAge);
  // Two kinds of mark: a drop big enough to raise a crown is a bead, a fat teardrop; the rest are specks at the floor.
  // A bead is its own mark (the lead's ruling D155): a share of the heavier drops fall as round beads with no
  // streak, and the rest draw the long streak and carry no ball at the foot. Which: by the drop's own seeds.
  float apart = step(fract(aSlot2.y * 13.7 + aSlot2.z * 5.3), uBeadOwn);
  float mm = aSlot.w; if (boxed && uBoxOwn.y > 0.0) mm = aSlot.w * openBy + uBoxOwn.y * boxedBy; // a boxed miniature's drops are of one size (RAIN.box.drops)
  float bead = step(uBead.x, mm) * apart;
  if (boxed && uBoxOwn.y > 0.0) { float sizeOwn = mix(${f(RAIN.box.sizeVary[0])}, ${f(RAIN.box.sizeVary[1])}, fract(aSlot2.z * ${f(RAIN.box.sizeBy[0])} + ${f(RAIN.box.sizeBy[1])})); mm *= 1.0 + (sizeOwn - 1.0) * boxedBy * bead; } // a miniature's drops are not all one drop: each is this share of the one size, by its own seed, and its dashes are left as they are (RAIN.box.sizeVary, sizeBy; LAB, row 625)
  // The leading mark: a heavier drop draws a long bright streak of water behind it, and the heavier the longer.
  float lead = smoothstep(uLead.x, uLead.y, mm) * (1.0 - apart);
  // A lone drop is drawn larger than its size, and the heavier the more: most are fine sparks and a few are large
  // drops (the lead's order of Dec 6, 5:14 AM MT), from the small draw at the first size to the full draw at the last.
  // A gust by height (RAIN.gust.lagBeats; uLeanTop): the wind reaches the belly first and the water last, so a drop
  // leans by the wind of its own height, between the belly's and the holder's (the foot's, which the rings and the
  // crowns read: at the water the drop stands where it always landed). Its mark lies along the way that gives, the
  // slope where it stands. At 0 nothing here is read. None in a box.
  float slope = lean;
  if (uLeanTop != 0.0 && !boxed) {
    float down = clamp(drop / max(y0, 1e-4), 0.0, 1.0); float topLean = slotLeanBy(aSlot2.x, uLeanK.y * (1.0 + uLeanTop));
    float here = slotLeanBy(aSlot2.x, uLeanK.y * (1.0 + uLeanTop * (1.0 - down)));
    slope = here + down * (lean - topLean); lean = here;
  }
  float pathK = length(vec2(slope, 1.0));
  vec2 axis = safeNormalize2(vec2(slope, -1.0)); vec2 side = vec2(-axis.y, axis.x);
  // The bead hangs under the belly (MOTION 2.4: the rain is born there), its top at the glass, and falls from there.
  vec3 c = vec3(born.x + lean * drop, y0 - drop, born.y);
  // Where the rain stands (uPlace, metres from the sculpture's axis): the fall is worked out about the axis with the
  // eye moved back by the same way, and set down at its place as it is drawn. At 0 it stands on the axis.
  vec3 place = vec3(uPlace.x, 0.0, uPlace.y);
  if (boxed) place = place * openBy + vec3(uBoxFoot.z, uBox.y, uBoxFoot.w) * boxedBy; // a boxed rain stands on its own floor
  vec3 eye = cameraPosition - place;
  // The scene's small lights (the lead's rulings of Dec 6, 6:37 and 11:40 AM MT: a flash enters through light() and
  // only there, in its falling places, and a stroke takes it by its own distance from them), read at the drop's own
  // place in the world. A drop is a ball of water with no one facing and shows a light that stands on any side of
  // it, so it takes the light's own all-round reading (lightNearRound, ../light/env.ts: the same lights and the
  // same fall as lightNear, the mean over every facing; the lead's ruling of 1:46 PM MT). No lamp and no uniform of
  // the rain's: with no small light by the drop it is 0 and the mark is as it was.
  vec3 dropAt = c + place;
  float minW = uMinPx * length(c - eye) / uFocal;
  if (boxed && uBoxOwn.x > 0.0) minW *= openBy + ${f(RAIN.box.far.fine)} * boxedBy; // a high box is seen from far: its marks are finer (RAIN.box.far)
  // A drop's body shows by its size on the screen (the lead's order of Dec 6, 5:59 AM MT): the width of the drop's
  // own water there, in px of the layout's frame. Under uDropPx.x the drop is its thread's end only, with no body,
  // no swelling and no larger draw; over uDropPx.y the body is whole. One rule for every size and every scene: it
  // reads the drop, the eye and the lens, and nothing of the layout or the kind.
  vBody = smoothstep(uDropPx.x, uDropPx.y, mm * 0.001 * uFocal / max(length(c - eye), 1e-4));
  float D = mm * 0.001 * mix(1.0, mix(uBeadDraw.x, uBead.y, smoothstep(uBeadDraw.y, uBeadDraw.z, mm)), bead * vBody) * mix(1.0, 0.3 + 0.7 * smoothstep(0.0, uHang, age), hang);
  // No mark of a miniature goes out in the air (RAIN.box.goneLong; LAB, row 625): over the last of its own fall it grows smaller to nothing, its rim and glint kept.
  float goneAt = 0.0, jarEnd = 1.0; if (boxed && uBoxOwn.y > 0.0) { goneAt = mix(uBoxForm.z, uBoxForm.w * mix(1.0, ${f(RAIN.box.goneBead)}, bead), safePow(fract(aSlot2.z * ${f(RAIN.box.goneBy[0])} + ${f(RAIN.box.goneBy[1])}), ${f(RAIN.box.goneSkew)})); jarEnd = 1.0 - smoothstep(goneAt - ${f(RAIN.box.goneLong)}, goneAt, drop / max(y0, 1e-4)) * boxedBy; D *= jarEnd; }
  // The floor (MOTION, Planner's ruling Dec 4): the seen width, where the soft edge is half gone, is never under
  // the floor; the card is wider than the seen width by the soft edge's share.
  float seen = max(D, minW * mix(uFine.z, 1.0, bead));
  // The specks are of uneven size (the lead's order, D193: few, small, bright points of uneven size): a mark with no
  // streak is drawn at a seeded share of the floor, most of them small and a few large, by the drop's own seed.
  // A mark of middle length has the same small head: its water is in its line, not in a wedge at its foot.
  float speckOnly = (1.0 - lead) * (1.0 - bead);
  seen *= mix(1.0, mix(uSpeck.x, uSpeck.y, safePow(fract(aSlot2.z * 11.3 + 0.27), uSpeckSkew.x)), speckOnly);
  // The floor's law for a streak (MOTION, Planner's ruling Dec 4; the lead's D107): the water of a streak is as wide
  // as its drop. Drawn wider than that, at the floor, it is dimmed by the same ratio, so its light is unchanged.
  float lineW = mix(uHair.x, uLead.z, lead) * minW; float keep = min(mm * 0.001 / lineW, 1.0); float cardLine = lineW;
  if (boxed && uBoxOwn.y > 0.0) lineW *= 1.0 + (uBoxLay.z - 1.0) * boxedBy; // a boxed miniature's line is this many times as wide, by layout (RAIN.box.layoutLine; LAB, row 625)
  // The card holds the long streak's line with its soft edge: it is never narrower than this many of its widths.
  float wideLine = lineW; if (boxed && uBoxOwn.y > 0.0) lineW = mix(lineW, cardLine, uBoxLay.w); // where a miniature's dashes vary, its card keeps the width of the line before it was widened, so a wide line does not ask a long card (RAIN.box.layoutVary; LAB, row 625)
  float wdt = max(seen / uEdge, lead * uLead.w * lineW); lineW = wideLine;
  c.y -= 0.5 * seen; // the mark's top is at the glass while it hangs: the bead hangs under the belly, not across it
  // The head: the drop, drawn out along its path by the way it goes while the shutter is open (METHOD part 5).
  // A speck is a small drop: it shows this share of the way the open shutter draws a heavy one (small drops fall
  // slower; the picture's small marks are round dots, the lead's order, piece 8).
  float shut = uG * tr * uS * uShutter * mix(uSpeckShut, 1.0, max(lead, bead));
  // A drop draws a streak of water behind it, as long at the rim as at the sea, and a heavier drop a longer one:
  // the picture's long bright streaks end in its beads. It is never shorter than the open shutter draws it.
  // The streaks are of many lengths (the first look, fault 70): each drop's streak is this share of its size's
  // length by its own seed, most of them short and a few long.
  float lenBy = mix(uLenBy.x, uLenBy.y, safePow(fract(aSlot2.z * 29.7 + 0.43), uLenBy.z));
  // Where the light shows no body (the same rule the drop is drawn by, read from light() here as there) a streak is
  // this share of its length (the lead's order of Dec 6, 11:05 AM MT: the picture's strokes by night are shorter),
  // by the drop's own seed, the same seed and the same skew its light goes by (the order of 11:40 AM MT: a few long
  // bright strokes among many short faint ones).
  vec3 bodyBright = light(vec3(0.0), vec3(0.0, 1.0, 0.0)).horizon * uDrop.x;
  float noBody = 1.0 - step(1e-6, smoothstep(uDropSeen.x, uDropSeen.y, max(max(bodyBright.r, bodyBright.g), bodyBright.b)));
  float streak = max(lead * uStreak.w * lenBy * min(exp(uStreak.x * (mm - uStreak.y)), uStreak.z) * mix(1.0, mix(uNightC.w, uNightB.w, safePow(fract(aSlot2.z * 17.3 + 0.29), uNightB.y)), noBody), shut * uHead.y);
  if (boxed) streak = max(streak, uBoxOwn.x * boxedBy); // the longer runs of a high box (RAIN.box.run)
  float jarVary = mix(1.0, lenBy, uBoxLay.w * (1.0 - bead)); float jarLen = 1.0; if (boxed && uBoxOwn.y > 0.0) jarLen = 1.0 - (1.0 - uBoxForm.y * jarVary) * boxedBy; // a boxed miniature's streak is this share of its length, by layout, and a dash varies by the seed the open streaks vary by (RAIN.box.layoutStreak, layoutVary; LAB, row 625)
  if (boxed && uBoxOwn.y > 0.0) { float topBy = mix(${f(RAIN.box.longTop)}, 1.0, smoothstep(${f(RAIN.box.longAt[0])}, ${f(RAIN.box.longAt[1])}, drop / max(y0, 1e-4))); jarLen *= 1.0 + (topBy - 1.0) * uBoxLay.w * (1.0 - bead) * boxedBy; } // a miniature's dash is long close under its cloud and shortens as it falls, on the layouts whose dashes vary (RAIN.box.longTop, longAt, layoutVary; LAB, row 625)
  streak *= jarLen * jarEnd;
  float taper = max(shut * uHead.y, uHead.x * seen) * (1.0 - hang);
  taper *= mix(jarLen * jarEnd, 1.0, bead); // a miniature's dash is cut at its shutter's floor too; a drop keeps its own point
  float headLen = seen * (1.0 + 0.5 * hang) + taper;
  // The hair: the thread of water the drop draws out of its place on the belly. It hangs from the belly to the drop
  // until the drop has fallen the hair's own length; then it lets go of the belly and falls behind the drop, thinning
  // away from its upper end.
  float own = y0 * mix(uHairLen.x, uHairLen.y, smoothstep(0.5, uHairLen.z, mm)) * mix(uHairLen.w, 1.0, aSlot2.y)
    * step(aSlot2.z, uTail.z); // only a few drops draw a hair out of the belly; the rest let go clean
  float tLet = sqrt(2.0 * own / uG) / uS; // the shown seconds from let-go to the hair's break
  float back = smoothstep(0.0, uHair.y, fallAge - tLet);
  if (boxed && uBoxOwn.y > 0.0) back += (1.0 - back) * ${f(RAIN.box.linePlain)} * boxedBy; // a boxed miniature's line has let go of the belly from its first frame: it leaves the foot already falling, so no thread hangs behind it and none is drawn thick at its top (RAIN.box.linePlain; LAB, row 625)
  // Once the hair has thinned away, what is left behind the drop is the way it goes while the shutter is open: a
  // short tail that fades (METHOD part 5).
  float hairLen = min(drop, max(own * (1.0 - back), streak)) * pathK * (1.0 - hang);
  float hairOn = step(1e-5, hairLen);
  float len = max(max(headLen, wdt), 0.5 * seen + hairLen);
  // The wide card is the room of the drop at the thread's foot. Where the light shows no body at all (the same rule
  // the drop is drawn by, read from light() here as there) a full streak that has let go of the belly is a thread
  // and its end, and its card is cut at its sides to what its line with its soft edge asks (the lead's ruling of
  // Dec 6, 9:10 AM MT: draw what is there). Only the card is cut: every measure the mark is drawn by stays in widths
  // of the whole card, so what stands on the cut card is drawn as it was. The cut card is so many of the line's own
  // widths, whatever share of a full streak the mark is, never under so many widths of the floor (a line narrower
  // than a pixel is drawn a share of a pixel wide, and its soft edge is then a pixel's, not the line's), and never
  // wider than the whole card: a mark on its way to a full streak has a narrower card already and keeps it. Not cut: a mark that can still show a head (not yet a
  // streak with its full light), and a thread that still hangs from the belly, where it is thick.
  float bare = noBody * step(uFoot.w, lead) * step(0.35, back);
  float cut = mix(1.0, min(max(seen / uEdge, max(uCardBare.x * lineW, uCardBare.y * minW)) / wdt, 1.0), bare);
  vec2 off = side * (position.x * wdt * cut) + axis * ((position.y - 0.5) * len + 0.5 * seen);
  // The cloud's shadow on the drop, from the one sun: the sun's ray to the drop passes under the cloud's edge only
  // once the drop has fallen far enough. t is the way, level, from the drop to the footprint's edge on the sun's side.
  vec2 sd = safeNormalize2(uSunDir.xz); vec2 q = (c.xz - shadeMid) / shadeBy; vec2 e = sd / shadeBy;
  float qa = dot(e, e), qb = dot(q, e), qc = dot(q, q) - 1.0;
  float t = (-qb + sqrt(max(qb * qb - qa * qc, 0.0))) / max(qa, 1e-6);
  float shadeDeep = max(t, 0.0) * max(uSunDir.y, 0.0) / max(length(uSunDir.xz), 1e-3);
  float lit = smoothstep(shadeDeep - uShade.z, shadeDeep + uShade.z, drop) * step(0.0, uSunDir.y);
  vUv = vec2(position.x * cut, position.y) + 0.5; vInfo = vec4(len / wdt, D / seen, aSlot2.z, lit);
  // In widths of the card: how long the head tapers, the hair's half width, the hair's light (it goes as it thins
  // away), and how far the hair has let go (0 hanging from the belly, 1 gone).
  vHead = vec4(taper / wdt, 0.5 * lineW / wdt, hairOn * mix(uTail.x, uTail.y, 1.0 - back) * keep, back);
  if (boxed && uBoxOwn.y > 0.0) vHead.x = vHead.x * (1.0 - bead * boxedBy) + min(vHead.x, ${f(RAIN.box.point)}) * bead * boxedBy; // a boxed miniature's drop is plump: its point is drawn out at most this many of its widths (RAIN.box.point; LAB, row 625)
  // Under the belly the cloud hides the sky above a drop; the sky opens to it as it falls clear.
  vKind = vec3(bead, hang, mix(uOpen.x, 1.0, smoothstep(0.0, uOpen.y, drop)));
  vDir = safeNormalize(c - eye);
  // A bead on the belly is seen only once it has swollen (the last share of its hang): few hang there at once.
  vLead = vec3(lead, mix(1.0, smoothstep(uSeen, 1.0, age / uHang), hang), wdt / minW);
  float live = slotLiveAt(age) * step(drop, y0);
  if (boxed && uBoxOwn.z > 1.0) live *= jarFalls(); // a miniature whole: the rate's share of the run, by turn
  if (boxed) live *= step(abs(c.x) * boxedBy, uBox.w); // kept in its box: a drop the wind carries past the box's side is not drawn (the side stands further out the less the rain is boxed)
  // Where the light shows no body the water falls in fewer, wider threads (the lead's order of Dec 6, 10:35 AM MT:
  // the count down by what the width adds): of the marks that draw a streak this share is drawn, by the drop's own
  // seed, from its birth to its landing. The specks and every mark by day are drawn as they were.
  live *= 1.0 - noBody * step(1e-4, lead) * (1.0 - bead) * step(uNight.w, fract(aSlot2.z * 13.7 + 0.61));
  // One reading at each corner of the card, carried to its pixels (the reading's cost, the lead's rulings of Dec 6,
  // 12:25 and 1:46 PM MT: one loop over the small lights where six faced readings were six).
  vNear = lightNearRound(dropAt);
  // Right under the belly the marks hang and start slowly, many to a pixel: lit whole by a channel that leaves the belly
  // beside them they stood as one white fringe, which the picture does not have (the lead's eye, Dec 6, 3:29 PM MT).
  // A mark takes the small lights by how far it has fallen: none where it hangs, whole from the second length on.
  vNear *= smoothstep(${f(RAIN.near.under[0])}, ${f(RAIN.near.under[1])}, drop);
  // By night, where no body shows, the marks that have only begun to fall crowd the belly as one pale band. There a
  // mark comes to sight over its first centimetres of fall, so the rain begins loosely under the cloud as the picture's does.
  vLead.y *= mix(1.0, smoothstep(${f(RAIN.near.seen[0])}, ${f(RAIN.near.seen[1])}, drop), noBody);
  // None low in a jar (RAIN.box.layoutGone; LAB, row 625): a miniature's drop thins to nothing between two shares of its fall, the layout's.
  if (boxed && uBoxOwn.y > 0.0) vLead.y *= 1.0 - smoothstep(goneAt, goneAt + ${f(RAIN.box.goneSoft)}, drop / max(y0, 1e-4)) * boxedBy; // each mark of a miniature ends at its own height by its seed, by then grown small, so the fall thins toward the plate (RAIN.box.layoutGone, goneBy, goneSoft; LAB, row 625)
  // A boxed rain is a body of the scene (fault 184, the lead's rulings of Dec 7, 2026, 8:32 AM MT): its marks keep
  // their own depth, so a land under them does not cut them and a cloud before them hides them. Through a move the
  // marks turn one by one, each by its own seed against the share (uBox.z), so no frame turns them all. A mark of
  // its own depth is drawn once, after the glass: it takes no coat in the picture behind and two in front (uOwn,
  // ./setup.ts rainCoats), and vCoat carries its coats past the first to the pixels.
  float turned = boxed ? step(fract(aSlot2.z * ${f(RAIN.box.own[0])} + ${f(RAIN.box.own[1])}), uBox.z) : 0.0;
  vCoat = uCoat + uOwn * turned;
  live *= step(-0.5, vCoat);
  gl_Position = live > 0.5 ? projectionMatrix * viewMatrix * vec4(c + vec3(off, 0.0) + place, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
  // Never over the front of the glass: every mark of a rain in the open is drawn at the far end of the depth range,
  // so it shows only where nothing that writes depth stands. What falls behind the glass is in the picture the glass
  // reads and is seen through it; what falls in front of it starts below its rim. A mark that has turned keeps its depth.
  if (live > 0.5 && turned < 0.5) gl_Position.z = gl_Position.w * (1.0 - uBehindAll);
}`;

export const RAIN_FRAG = /* glsl */ `
${GUARD}${ENV_PANO}
uniform vec4 uJarRim; uniform float uJarLine; uniform vec3 uJarLook; uniform vec3 uTake; uniform vec4 uNight, uNightB, uNightC; uniform vec4 uDrop, uDropRim, uDropB, uDropDir; uniform vec4 uDropWedge, uDropWedgeB; uniform vec4 uDropEdge; uniform vec2 uDropSeen; uniform float uSunFill; uniform vec2 uRim; uniform vec3 uGain, uFine; uniform float uEdge; uniform vec4 uHair, uBead, uShade, uLeadLight; uniform vec4 uBreak, uPart, uLeadSky; uniform vec2 uAdd, uPartBend; uniform vec4 uFoot, uFootLens, uLensB, uBeadMark, uLeadEdge, uSwell, uBeadGlint; uniform vec2 uBeadGlass; uniform vec2 uSpeckRound; uniform vec4 uSpeck; uniform vec3 uSpeckSkew, uCore, uPartShape; uniform vec4 uFleck, uBeadB; uniform vec3 uFleckB;
varying vec2 vUv; varying vec4 vInfo; varying vec4 vHead; varying vec3 vKind; varying vec3 vDir; varying vec3 vLead; varying float vBody; varying vec3 vNear; uniform float uLand; varying float vCoat;
void main(){
  float asp = vInfo.x; float px = vUv.x - 0.5;
  Light sunLight = light(vec3(0.0), vec3(0.0, 1.0, 0.0)); // the one sun and the sky's fills, through light()
  // A drop's body is seen by the light it carries (the lead's order of Dec 6, 5:59 AM MT, the spread: by night the
  // picture shows no dark body, only fine pale threads). Where the bright body's light is under uDropSeen.x the
  // body and its dark marks are not drawn and the drop is its thread's end only; over uDropSeen.y they are whole.
  // One rule for every scene: it reads light() and nothing of the kind or the layout. With it stands the rule by
  // the drop's size on the screen (vBody): a drop too small there is its thread's end only as well.
  vec3 dropBright = sunLight.horizon * uDrop.x; // the horizon's light alone: the sun's share is no part of the rule
  float dropLight = smoothstep(uDropSeen.x, uDropSeen.y, max(max(dropBright.r, dropBright.g), dropBright.b));
  float dropSeen = dropLight * vBody;
  // The short path (the lead's ruling of Dec 6, 9:10 AM MT): a mark with no body to show is a thread and its end,
  // and most marks of a heavy rain are that. What only a body draws (the swelling, the foot's lens, the fat drop's
  // sky and its dark marks, the one drop) is worked out only where a body shows: by seen for a drop with its body's
  // light and size, by fat for a drop that falls alone. Left out, each of those terms stands at the value it has with
  // no body, so the mark is drawn to the same numbers.
  bool seen = dropSeen > 0.0; bool fat = vKind.x > 0.0;
  // A lone drop with no body to show is a point at its thread's end (the lead's ruling of Dec 6, 6:37 AM MT, item
  // 4: a point on the streak, not a body of its own): its ball is drawn at the floor's width about its own middle.
  float pointK = mix(1.0, mix(clamp(1.0 / max(vLead.z * uEdge, 1.0), 0.0, 1.0), 1.0, dropLight), vKind.x);
  float pxB = px / pointK;
  // A streak of middle length is a streak, not a speck: it has its full light from this share of the way to a
  // full long streak (its length and width still grow all the way).
  float leadL = smoothstep(0.0, uFoot.w, vLead.x);
  // A teardrop: a round head at the low end, tapering upward to a point. h is the way up from the low end, in widths.
  float h = asp * (1.0 - vUv.y);
  float rs = 0.5 * uEdge; float sb = 0.5 - rs;
  float up = max(h - 0.5, 0.0) / pointK;
  // A bead is a round ball of water (D117, D155): its taper above the ball is at most this many of its widths.
  // A speck is a round dot too (the lead's order, piece 8: the picture's specks are round dots, not commas): a mark
  // with no streak closes as a ball does, with at most this many of its widths above the ball.
  float speck = 1.0 - step(1e-4, vLead.x); float ball = max(vKind.x, speck);
  float tap = mix(vHead.x, min(vHead.x, mix(uLeadSky.w, uSpeckRound.x, speck * (1.0 - vKind.x))), ball);
  float k0 = 1.0 - clamp(up / max(tap, 1e-3), 0.0, 1.0);
  // The head narrows fast above its round end. A bead closes as a ball does, round above as below.
  float upK = clamp(up / max(tap, 1e-3), 0.0, 1.0);
  // A fat drop is a teardrop (D217): round below, and above the ball its outline is drawn out thin to a point where
  // its thread begins. A speck closes as an egg does.
  float r = rs * mix(k0 * k0, safePow(max(1.0 - upK * upK, 0.0), mix(0.5, uBeadB.y, vKind.x)), ball);
  float bodyAt = length(vec2(pxB / mix(1.0, uDropEdge.z, vKind.x), max(0.5 - h, 0.0) / pointK)); // how far out of the body's middle, to be held against r
  float body = smoothstep(r + sb, r - sb, bodyAt) * mix(k0, 1.0, ball) * step(up, tap);
  // No streak carries a ball at its foot (D155): a long streak's card is wider than its line, and a head drawn at
  // the card's width read as a bead on every one. The streak ends as a line does.
  body *= 1.0 - leadL * (1.0 - vKind.x);
  // The hair: a thread narrower than a pixel from the drop up to the card's top. While it hangs from the belly it
  // is brightest at the belly and fades downward; once it has let go it is brightest at the drop and its tail fades.
  float hb = 0.5 * uEdge;
  float down = clamp((asp - h) / max(asp - hb, 1e-3), 0.0, 1.0);
  float letGo = smoothstep(0.0, 0.35, vHead.w); float fromBright = mix(down, 1.0 - down, letGo);
  // A long streak of water breaks into a string of drops as it falls (D117: two to four parts, each of its own
  // length and width, as the picture's are). Along it, from the foot up, it stands in cells; in each cell a part
  // stands from the cell's low end for a seeded share of it, and the rest is the gap, where a share of the light
  // stays so the string reads as one line at the app's size. No clock: the string rides with its drop.
  float lenFloors = max(asp - hb, 1e-3) * vLead.z;
  float nParts = clamp(floor(lenFloors / uBreak.x + 0.5), 1.0, uBreak.y);
  // The cells are of uneven length (D155: uneven dashes): the way up the string is bent by the streak's own seed,
  // so its parts are longer at one end and shorter at the other.
  float cellAt = safePow(1.0 - down, mix(uPartBend.x, uPartBend.y, fract(vInfo.z * 3.71 + 0.19))) * nParts; float cellId = min(floor(cellAt), nParts - 1.0); float fr = cellAt - cellId;
  float n0 = fract((cellId + 1.0) * 0.1031 + vInfo.z * 7.31); n0 = fract(n0 * (n0 + 33.33) * 17.0);
  float n1 = fract(n0 * 61.7 + 0.37); float n2 = fract(n0 * 113.3 + 0.71);
  float soft = uBreak.w * nParts / lenFloors; float share = mix(uPart.x, uPart.y, n1);
  float whole = smoothstep(share + soft, share - soft, fr) * mix(1.0, smoothstep(0.0, 2.0 * soft, fr), step(0.5, cellId));
  // The thread by night (the lead's order of Dec 6, 10:35 AM MT; the picture at three times its size): where the
  // light shows no body at all a full streak is one unbroken stroke, wide and bright over its lower part with a
  // blunt end, thinning and fading to nothing upward, and the threads differ much in light. night: such a thread;
  // nightGo: once it has let go of the belly; rise, riseL: its width and its light along it, 0 at its top.
  float night = step(0.999, leadL) * (1.0 - vKind.x) * (1.0 - step(1e-6, dropLight)); float nightGo = night * letGo;
  float rise = smoothstep(0.0, uNight.y, down), riseL = smoothstep(0.0, uNight.z, down);
  float partWide = mix(1.0, mix(uPart.z, uPart.w, n2), vLead.x * (1.0 - night));
  // A part is a drop of the thread, not a dash with square ends (the lead's eye, D198): round at its low end,
  // thinning upward to this share of its width at its top, where the thread runs on thin to the next part, and each
  // part of its own light by its seed.
  float partUp = clamp(fr / max(share, 1e-3), 0.0, 1.0);
  partWide *= mix(1.0, mix(uPartShape.y, 1.0, smoothstep(0.0, uPartShape.x, partUp) * (1.0 - smoothstep(0.45, 1.0, partUp))), vLead.x * (1.0 - night));
  float partLight = mix(uPartShape.z, 1.0, fract(n0 * 29.3 + 0.13));
  // A leading streak is widest at its bead and thins upward to a point of this share of its width.
  // The foot (D217): where a streak ends in a drop, the thread widens into it over its last share, so the drop is
  // the thread's own swelling and not a dot set on a line's end.
  float footOn = 0.0, footK = 1.0, swell = 0.0, swellB = 0.0;
  if (seen) {
    footOn = step(fract(vInfo.z * 5.9 + 0.43), uFoot.x) * step(0.999, vLead.x) * (1.0 - vKind.x) * dropSeen; // with no body to show, the thread ends as a thread
    footK = mix(uFoot.y, uFoot.z, fract(vInfo.z * 9.7 + 0.11));
    swell = safePow(smoothstep(1.0 - uFleckB.z, 1.0, down), uSwell.x) * footOn;
  }
  // A drop that draws its thread out of the belly is the thread's own bead (the lead's order of Dec 6, 2:25 AM MT:
  // a thread of syrup with its bead): its thread grows wider toward it too, up to this share of the drop's radius.
  if (fat) swellB = safePow(smoothstep(1.0 - uSwell.y, 1.0, down), uSwell.x) * vKind.x;
  partWide = mix(partWide, 1.0, swell); // one body of water where it swells: no steps of width from part to part
  float den = max(vHead.y * partWide * mix(mix(1.0, mix(uLeadLight.y, 1.0, mix(1.0 - down, down, letGo)), vLead.x), uNight.x * mix(uNightC.x, 1.0, rise), nightGo) * mix(1.0, footK, swell) * mix(1.0, uLeadEdge.w, (1.0 - letGo) * (1.0 - down)), 1e-3); // a thread that still hangs is thick where it leaves the belly
  den = mix(den, max(den, uSwell.z * rs * pointK), swellB);
  // A line narrower than a pixel is drawn a share of a pixel wide and dimmed by the same ratio (the floor's law,
  // per pixel). Drawn thinner, a leaning thread met the pixels' middles only here and there and read as dashes.
  float pxW = max(fwidth(px), 1e-5) * uLensB.z; float denF = max(den, pxW); float across = px / denF;
  float denC = max(den * inversesqrt(uCore.y), pxW); float acrossC = px / denC;
  // The thread's low end by night is its own wide end, blunt (no bead apart): its light falls over the line's own
  // half width as drawn there, not over the card's soft edge. Where a body shows, the drop at the foot stands there.
  float endR = uNightC.y * uNight.x * max(vHead.y, pxW);
  // The line's soft edge dies before the card's own edge, so a wide part is never cut square.
  // A streak is a hair-thin line with a brighter core (the lead's order, D193): a narrow bright core of water inside
  // a soft pale line, not one blunt bar of even light. The core is this share of the line's light at its axis.
  float line = exp(-across * across) * den / denF; line = mix(line, uCore.x * line + (1.0 - uCore.x) * exp(-acrossC * acrossC) * den * inversesqrt(uCore.y) / denC, leadL * (1.0 - uNightC.z * night)); // by night the stroke is soft: so much less of the narrow core
  float hair = line * smoothstep(0.5, 0.36, abs(px)) * mix(step(hb, h), smoothstep(0.0, mix(hb, endR, night), h), vLead.x) * vHead.z * mix(mix(1.0, mix(uHair.z, uLeadLight.z, vLead.x), safePow(fromBright, uHair.w)), riseL, nightGo)
    * mix(1.0, uNightB.z * mix(uNightB.x, 1.0, safePow(fract(vInfo.z * 17.3 + 0.29), uNightB.y)), night);
  // Where a thread swells into its drop it is one body of water: it does not break into parts there. It is glass,
  // not a lamp (the lead's order of Dec 6, 3:37 AM MT): seen through, it keeps this share of its light inside and
  // its light whole only along its edge on the sun's side, one bright rim and no glow.
  hair *= mix(1.0, mix(uBreak.z, partLight, whole), smoothstep(0.0, 0.3, vLead.x) * (1.0 - swell) * (1.0 - night)); // by night one unbroken stroke
  float swellIn = 0.0;
  if (seen || fat) {
    swellIn = smoothstep(1.15, 0.95, abs(across)); // the swelling has a drop's clean outline, not a line's soft fall
    float swellRim = smoothstep(uLeadEdge.y, uLeadEdge.z, across * (sunLight.sunDir.x < 0.0 ? -1.0 : 1.0));
    hair *= mix(1.0, swellIn * mix(uBeadGlass.y, 1.0, swellRim) / max(exp(-across * across), 0.05), max(swell, swellB) * uDropB.x);
  }
  // A speck that has let go of the belly keeps this share of its tail's light: with none it is a round dot.
  hair *= mix(1.0, mix(1.0, uSpeckRound.y, smoothstep(0.0, 0.35, vHead.w)), speck);
  float sunSide = clamp(px / max(rs, 1e-3), -1.0, 1.0) * (sunLight.sunDir.x < 0.0 ? -1.0 : 1.0);
  float footR = 0.0, footRim = 0.0, footIn = 0.0, footCore = 0.0, footSun = 0.0, footLow = 0.0; vec2 fo = vec2(0.0);
  if (seen) {
    // The foot (the lead's order, piece 8): a share of the long streaks end in a round bead of the streak's own light,
    // by the streak's seed, of uneven size, a little wider than the line; the rest end as a line does.
    footR = vHead.y * footK;
    float foot = smoothstep(1.4 * footR, 0.9 * footR, length(vec2(px, h - 1.25 * footR))) * footOn * vHead.z;
    hair = max(hair, foot * (1.0 - uDropB.y)); // the one drop below takes the ball's place
    // The bead at the foot has a dark rim (D193): a ball of water bends the light of what stands behind it away at its
    // edge, so a thin ring about it, strongest under it, hides this share of the ground and adds no light.
    float footD = length(vec2(px, h - 1.25 * footR));
    footRim = smoothstep(0.85 * footR, 1.1 * footR, footD) * smoothstep(1.45 * footR, 1.15 * footR, footD) * smoothstep(0.5, 0.4, abs(px)) * footOn * vLead.y * uCore.z * (1.0 - uDropB.y); // no outline all round the one drop
    // The drop at a thread's foot is a small lens (the lead's ruling of Dec 5, 11:31 PM MT): it shows what stands
    // behind it upside down, so its upper half is dark (the sea), its lower half bright and warm (the sky and the sun)
    // and one glint stands high on the sun's side. fo is the place in the drop, in its
    // own radii: x toward the sun's side, y upward. The core loses a share of its light and hides the same share of
    // the ground; the glint and the rim take their light from the one sun of light(), below.
    fo = vec2(px * (sunLight.sunDir.x < 0.0 ? -1.0 : 1.0), h - 1.25 * footR) / max(footR, 1e-4);
    footIn = smoothstep(1.4, 0.9, length(fo)) * footOn;
    footCore = smoothstep(-uFootLens.y, uFootLens.y, fo.y) * footIn;
    float footGlint = smoothstep(0.36, 0.1, length(fo - vec2(0.5, 0.35))) * footIn;
    footSun = max(smoothstep(0.6, -0.9, fo.y) * (1.0 - footCore), footGlint) * footIn;
    // The ball at the foot is glass as its swelling is: it keeps the same share of its light inside and its light
    // whole only low on the sun's side, one rim.
    float footLit = smoothstep(uLeadEdge.y, uLeadEdge.z, (fo.x - fo.y) * 0.707);
    hair = max(hair * (1.0 - uFootLens.x * footCore) * mix(1.0, mix(uBeadGlass.y, 1.0, footLit), footIn), footGlint * uFootLens.z * vHead.z);
    // The foot of the one drop is a teardrop (the lead's order of Dec 6, 5:14 AM MT): below its middle it is the ball
    // alone, with no flat end, and the thread's soft fall is cut at the body's outline, so no halo stands beside it.
    footLow = smoothstep(0.3, -0.3, fo.y) * footOn * uDropB.y;
    hair *= mix(1.0, mix(swellIn, smoothstep(1.1, 0.9, length(fo)), footLow), smoothstep(uDropB.z, uDropB.w, swell) * uDropB.y);
  }
  float lit = mix(uShade.w, 1.0, vInfo.w);
  // A bead is a ball of water: it shows the sky and the sea upside down, bright on the sun's side, dark on the other.
  float ny = clamp((0.5 - h) * 2.0, -1.0, 1.0);
  float sunEdge = 0.0, beadLit = 0.0, beadGlint = 0.0; vec3 beadCol = vec3(0.0); vec2 gq = vec2(0.0);
  if (fat) {
    vec3 dir = safeNormalize(vec3(-px * 1.8, 0.6 * ny + 0.12, -0.55));
    sunEdge = smoothstep(0.1, 0.9, sunSide);
    beadCol = (1.5 * env(dir) + 0.25 * (sunLight.zenith + sunLight.horizon)) * mix(uBead.z, 1.0, smoothstep(-0.6, 0.6, sunSide));
  }
  // A streak or a hair is a lens narrower than a pixel: it gathers the sky that stands behind it, brighter than that
  // sky is seen bare, and the zenith's cool fill from above. So it stands over its ground by the same share all
  // across the fall, pale and cool.
  vec3 fineCol = (env(vDir) * uGain.y + sunLight.zenith * uFine.y + sunLight.horizon * uAdd.y) * vKind.z;
  fineCol *= mix(1.0, uLeadSky.x, leadL); // a long streak is a wider lens: it gathers more of the sky
  fineCol *= 1.0 + uJarLine * uJarLook.y * leadL; // a miniature's line takes more of the sky by layout (RAIN.box.layoutLight; LAB, D1833)
  // A thread is a rod of water: its middle shows the sky behind it, its edges bend the low sun toward the eye. So
  // toward its edges it keeps this share of the sky's fill and the sun's light stays whole: warm at the edges.
  float edgeK = max(leadL, vKind.x) * smoothstep(uLeadEdge.y, uLeadEdge.z, abs(across));
  // The swollen foot is glass, not a lamp (the lead's order of Dec 6, 3:37 AM MT): it takes no more of the sun
  // than its thread does, and its colour is the sky's seen through it.
  edgeK *= 1.0 - max(swell, swellB);
  fineCol *= mix(1.0, uLeadEdge.x, edgeK);
  // Where the sun reaches the rain (the first look, fault 70: the rain white beside an orange glow on the glass), a
  // mark's light is mostly the sun's own glint in it: it keeps this share of the sky's fills, by the share of the
  // sun light() says reaches the stage. Under a closed sky it keeps them whole.
  fineCol *= mix(1.0, uSunFill, sunLight.sunShare.x);
  // The foot's bright half is the low sun gathered: it keeps this share of the sky's fill, so it is amber, not white.
  fineCol *= mix(1.0, uLensB.y, footIn);
  // The bead at a streak's foot is the streak's own water gathered: it is white as its streak for this share, and
  // shows the world upside down for the rest.
  if (fat) beadCol = mix(beadCol, fineCol * mix(uBead.z, 1.0, smoothstep(-0.6, 0.6, sunSide)), uLeadSky.z);
  // A fat drop is bright over most of its body, brightest low on the sun's side (D217): its light is the lens's,
  // gathered by a ball many times a thread's width.
  if (fat) beadLit = smoothstep(-0.7, 0.7, (1.0 - uBeadB.z) * sunSide + uBeadB.z * ny);
  // A drop alone is warm glass with one bright point (the lead's order of Dec 6, 2:25 AM MT: no white balls): the
  // point is the one sun of light() seen in the drop, small, on the sun's side. gq is the place in the drop in its
  // radii, x toward the sun's side, y upward.
  if (fat) {
    gq = vec2(px * (sunLight.sunDir.x < 0.0 ? -1.0 : 1.0), h - 0.5) / max(rs, 1e-3);
    beadGlint = smoothstep(uBeadGlint.z, 0.3 * uBeadGlint.z, length(gq - uBeadGlint.xy)) * vKind.x;
    beadCol *= uBeadB.x * mix(uBead.z, 1.0, beadLit);
  }
  vec3 col = mix(fineCol, beadCol, vKind.x * step(hair, body));
  // The specks are uneven by seed (D193): the larger a speck the brighter, most of them faint and a few bright, and
  // a share of them show a dark side, away from the sun, as a ball of water does.
  float speckOnly = (1.0 - leadL) * (1.0 - vKind.x); float speckBy = safePow(fract(vInfo.z * 11.3 + 0.27), uSpeckSkew.x);
  col *= mix(1.0, mix(uSpeckSkew.z, 1.0, smoothstep(-0.5, 0.5, sunSide)), speckOnly * step(fract(vInfo.z * 17.9 + 0.61), uSpeckSkew.y));
  // Every drop is lit from the sun's side (MOTION 3.6) by the one sun: a bead on its sun side, a hair by the mean.
  // A fat drop's body takes its own share of the same sun where it is brightest, low on the sun's side (D217).
  // A long streak is a rod of water lit from the side by the low sun: it takes more of the sun than a speck does.
  col += sunLight.sun * lit * (mix(mix(uRim.y, uLeadLight.x, vLead.x) * mix(1.0, uSwell.w, edgeK), uRim.x * sunEdge + uBeadB.w * beadLit + uBeadGlint.w * beadGlint, vKind.x * step(hair, body)) + uFootLens.w * footSun + uJarLine * uJarLook.x * vLead.x * (1.0 - vKind.x)); // (the last term: a miniature's lines take more of the one sun, RAIN.box.lineSun; LAB, row 625)
  // The mark takes the small lights that stand by it, in their own colour (no tint), by the named share.
  col += vNear * ${f(RAIN.near.thread)};
  // A speck drawn at the floor is dimmed by the same ratio the floor widened it: its light is unchanged.
  // A bead narrower than the floor is drawn at the floor and dimmed by the same ratio, as a speck is.
  float aHead = body * mix(min(vInfo.y * uFine.x, 1.0), uBead.w * min(vInfo.y, 1.0), vKind.x);
  // Glass, not a white ball: where the drop is not lit it is seen through. It keeps this share of its cover there,
  // so it hides little and adds little; the bright point keeps its cover whole.
  aHead *= mix(1.0, max(mix(uBeadGlass.x, 1.0, beadLit), beadGlint), vKind.x);
  float aHair = hair * uGain.z * mix(1.0, uLeadSky.y, leadL);
  // The specks are the quieter voice: they keep this share of their light beside the long streaks.
  float a = max(aHead, aHair) * (0.6 + 0.4 * vInfo.z) * uGain.x * mix(uLeadLight.w, 1.0, max(leadL, vKind.x)) * vLead.y
    * mix(1.0, mix(uSpeck.z, uSpeck.w, speckBy), speckOnly);
  // A mark of rain is a lens: it adds the light it gathers to what stands behind it and hides little of it (the
  // picture's marks show the same colour of their own on the pink sky and on the blue).
  // The dark mark of a fat drop (D177's last item, D217): a ball of glass bends the dark sea into a thin mark along
  // its edge away from the sun. It is thin and follows the edge, its width wanders by the drop's seed, and it is
  // never in the ball's middle and never a ring. There it hides a share of the ground and adds no light.
  float fleck = 0.0, beadCore = 0.0;
  if (fat) {
    vec2 fq = vec2(px * (sunLight.sunDir.x < 0.0 ? -1.0 : 1.0), h - 0.5) / max(rs, 1e-3);
    // The angle is defined everywhere: at the ball's very middle both parts are 0, where a bare call has no value.
    float fAng = safeAtan(fq.y, -fq.x) - uFleck.z - 0.5 * (fract(vInfo.z * 23.1 + 0.57) - 0.5); // 0 on the side away from the sun
    float rag = 1.0 + uFleckB.y * (2.0 * abs(fract(fAng * 1.7 + vInfo.z * 13.0) - 0.5) - 0.5);
    fleck = smoothstep(1.0, 0.5, abs(length(fq) - uFleck.y) / (uFleck.w * rag)) * smoothstep(uFleckB.x, 0.5 * uFleckB.x, abs(fAng))
      * vKind.x * body * step(hair, body) * min(vInfo.y, 1.0) * vLead.y * uFleck.x;
    // A drop alone is a lens too (the lead's rulings of Dec 6, 12:09 and 1:31 AM MT): a cream teardrop with one
    // dark mark inside it, the sea turned over, small and off its middle, never a cap over half the ball. The mark
    // is not black: it keeps a share of the one sun of light(), so it is brown.
    beadCore = smoothstep(1.0, 0.5, length((fq - uBeadMark.xy) / uBeadMark.zw)) * smoothstep(1.0, 0.7, length(fq)) * vKind.x * body * step(hair, body) * min(vInfo.y, 1.0) * uLensB.w;
  }
  float coreHid = uFootLens.x * max(footCore, beadCore) * vLead.y * dropSeen;
  float hid = max(max(footRim, fleck) * dropSeen, coreHid);
  // A mark takes light as well as gives it, as glass bends the sky away at its sides: its own light's shape moved uTake.y of its widths off the axis, uTake.x times, never over uTake.z, and none where the light shows no body.
  float take = min(uTake.x * dropLight * aHair * leadL * vLead.y * exp(min(uTake.y * (2.0 * abs(across) - uTake.y), 30.0)), uTake.z);
  gl_FragColor = vec4(col * a * (1.0 - hid) + sunLight.sun * lit * uLensB.x * coreHid, max(max(a * uAdd.x, take), hid));
  // One drop (the lead's order of Dec 6, 4:20 AM MT): the drop at a thread's foot and the drop alone are of one
  // make, a small body of glass, lit only through light(). Its rim is lit by the one sun on the sun's side
  // only and falls to nothing round the far side, with one small glint. It hides this share of the ground. The
  // swelling of the thread over the drop is the same body from where it is wide. dq is the place in the drop in its
  // radii, x toward the sun's side, y upward.
  if (seen) {
    float sgn = sunLight.sunDir.x < 0.0 ? -1.0 : 1.0;
    float inBall = max(smoothstep(1.1, 0.9, length(fo)) * footOn, body * vKind.x);
    float inSwell = smoothstep(uDropB.z, uDropB.w, max(swell, swellB)) * swellIn * (1.0 - footLow);
    vec2 dq = mix(fo, gq, vKind.x);
    float dLen = max(length(dq), 1e-3);
    float rimAt = mix(abs(across), dLen, inBall);
    float rimSide = mix(across * sgn, dot(dq, uDropDir.xy) / dLen, inBall);
    float dropRim = smoothstep(uDropRim.x, uDropRim.y, rimAt) * smoothstep(uDropRim.z, uDropRim.w, rimSide);
    float glintBy = 1.0 + uJarRim.z * (mix(${f(RAIN.box.rim.glintVary[0])}, ${f(RAIN.box.rim.glintVary[1])}, fract(vInfo.z * ${f(RAIN.box.rim.glintBy[0])} + ${f(RAIN.box.rim.glintBy[1])})) - 1.0); // a miniature's glint is not the same in every drop: its size by the drop's own seed (RAIN.box.rim.glintVary, glintBy; LAB, row 625)
    float dropGlint = smoothstep(uBeadGlint.z * glintBy, 0.3 * uBeadGlint.z * glintBy, length(dq - uBeadGlint.xy)) * inBall;
    // The body is bright (the lead's order of Dec 6, 4:54 AM MT): the horizon's light and a share of the one sun's.
    // Its dark is a narrow soft wedge in its upper middle, wide at its foot and drawn thin upward, soft at its edge:
    // the sea's light, with the brown share of the sun.
    float wy = (dq.y - uDropWedge.y) / max(uDropWedge.w, 1e-3);
    float wHalf = max(uDropWedge.z * (1.0 - uDropWedgeB.y * clamp(wy, 0.0, 1.0)), 1e-3);
    float wedge = smoothstep(1.0, 1.0 - uDropWedgeB.x, abs(dq.x - uDropWedge.x) / wHalf) * smoothstep(0.0, uDropEdge.w, wy) * smoothstep(1.0, 1.0 - uDropEdge.w, wy) * uDropWedgeB.z;
    wedge = mix(wedge, smoothstep(uJarRim.x, uJarRim.y, bodyAt / max(r, 1e-3)) * (1.0 - max(dropRim, dropGlint)) * inBall * vKind.x, uJarRim.z); // a miniature's bead has its dark along its whole outline, the drawn-out point too, and not in its middle, but on the sun's side (RAIN.box.rim; LAB, row 625)
    wedge *= mix(1.0, mix(${f(RAIN.box.rim.farLow)}, 1.0, smoothstep(${f(RAIN.box.rim.far[0])}, ${f(RAIN.box.rim.far[1])}, length(dq - uBeadGlint.xy))), uJarRim.z); // a miniature's dark sits on the side far from its glint, and near the glint only this share of it stands (RAIN.box.rim.far, farLow; LAB, row 625)
    float wedgeHid = wedge; wedge = mix(wedge, min(wedge * ${f(RAIN.box.rim.whole)}, 1.0), uJarRim.z); // a miniature's dark is whole in colour from where it begins and only hides less toward its middle (RAIN.box.rim.whole; LAB, row 625)
    float dropLit = mix(uDropWedgeB.w, 1.0, max(dropRim, dropGlint * uJarRim.z)) + dropGlint * uJarRim.z * ${f(RAIN.box.rim.glintSky)}; // the body's light falls from the sun's side to the far side; a miniature's one glint holds this much more of the sky's light too (RAIN.box.rim.glintSky; LAB, row 625)
    vec3 dropCol = mix(sunLight.horizon * uDrop.x * dropLit, sunLight.seaUp * uDrop.y, wedge) + sunLight.sun * lit * (mix(uDropDir.w * dropLit, uDropDir.z, wedge) + uDrop.w * dropRim + uBeadGlint.w * dropGlint);
    dropCol += vNear * ${f(RAIN.near.body)}; // the body by the same small lights, by its own named share
    // Its outline is soft, and broken: the far side hides only a share of the ground, so the outline is lost there.
    float dropIn = max(inBall, inSwell);
    float dropA = clamp(dropIn * uDropEdge.y, 0.0, 1.0) * vLead.y * mix(1.0, min(vInfo.y, 1.0), vKind.x) * uDropB.y * dropSeen;
    float dropK = mix(uDropEdge.x * uJarRim.w, 1.0, max(max(dropRim, wedgeHid), dropGlint * uJarRim.z)) * safePow(dropIn, uDropEdge.y); // its light and its hiding fall together (a miniature's middle is clear by RAIN.box.rim.clear, but for its one glint)
    gl_FragColor = mix(gl_FragColor, vec4(dropCol * dropK, uDrop.z * dropK), dropA);
  }
  // A boxed rain over a land that comes late (fault 132): the mark's light and its hiding go by the land's share together.
  ${COAT('vCoat')}
  gl_FragColor *= uLand;
}`;

// The veil (D78, D107): the rain's oval column, from the sea to the belly, drawn after the streaks. The pipeline
// gives it the unit ring of faces; it is drawn at the far end of the depth range as the marks are, never over glass.
export const VEIL_VERT = /* glsl */ `
${GUARD}
uniform vec4 uVeil; uniform vec2 uAreaMid; uniform vec3 uVeilOval; uniform float uBehindAll;
varying vec3 vWp;
uniform vec2 uPlace;
uniform vec2 uVeilLean; // the tangent the column leans by, and the height in metres it is counted down from (./setup.ts)
void main(){
  vec3 wp = vec3(uAreaMid.x + position.x * uVeilOval.x, (position.y + 0.5) * uVeil.y, uAreaMid.y + position.z * uVeilOval.y);
  wp.x += uVeilLean.x * (uVeilLean.y - wp.y); // the column leans as its drops lean: at each height it stands where they stand
  // vWp stays about the sculpture's axis; the column is set down at its place (uPlace) as it is drawn.
  vWp = wp; gl_Position = projectionMatrix * viewMatrix * vec4(wp + vec3(uPlace.x, 0.0, uPlace.y), 1.0);
  gl_Position.z = gl_Position.w * (1.0 - uBehindAll);
  if (uVeil.x <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // a column of no haze (a boxed rain whole) stands off the frame: no pixel of it is shaded
}`;

export const VEIL_FRAG = /* glsl */ `
${GUARD}${ENV_PANO}
uniform vec4 uVeil; uniform vec2 uAreaMid; uniform vec3 uVeilOval; uniform vec4 uVeilSoft; uniform float uCoat;
uniform vec4 uVeilStreak;
varying vec3 vWp;
uniform vec2 uPlace;
uniform vec2 uVeilLean;
void main(){
  // The eye, about the sculpture's axis: the column stands uPlace from it, so the eye is moved back by the same way.
  vec3 place = vec3(uPlace.x, 0.0, uPlace.y); vec3 eye = cameraPosition - place;
  // The way of the eye's ray through the column: across the oval (a circle in the oval's own units), and between the
  // sea and the belly.
  vec3 d = safeNormalize(vWp - eye);
  // The column leans (uVeilLean): the ray is read in the column's own upright frame, where each height is moved back
  // by its lean. The move is straight in the ray's length, so the lengths along the ray stay true.
  vec2 o = (eye.xz - vec2(uVeilLean.x * (uVeilLean.y - eye.y), 0.0) - uAreaMid) / uVeilOval.xy; vec2 e = (d.xz + vec2(uVeilLean.x * d.y, 0.0)) / uVeilOval.xy;
  float qa = max(dot(e, e), 1e-9), qb = dot(o, e), qc = dot(o, o) - 1.0; float disc = qb * qb - qa * qc;
  float root = sqrt(max(disc, 0.0)); float t0 = (-qb - root) / qa, t1 = (-qb + root) / qa;
  float dy = abs(d.y) > 1e-6 ? d.y : 1e-6;
  float ya = (0.0 - eye.y) / dy, yb = (uVeil.y - eye.y) / dy;
  t0 = max(max(t0, min(ya, yb)), 0.0); t1 = min(t1, max(ya, yb));
  float path = max(t1 - t0, 0.0) * step(0.0, disc);
  // The column has no edge (the lead's order, D193): the rain is densest under the cloud's middle and thins to
  // nothing at the oval's rim, toward the sea and toward the belly. across is 1 on the ray through the column's
  // axis and 0 on the ray that grazes its rim (1 less the square of the ray's nearest way to the axis, in the oval's
  // own units); high is the middle height of the ray's way through the column, as a share of the column's height.
  float across = clamp(disc / qa, 0.0, 1.0);
  float high = clamp((eye.y + d.y * 0.5 * (t0 + t1)) / uVeil.y, 0.0, 1.0);
  float thin = safePow(across, uVeilSoft.x) * smoothstep(0.0, uVeilSoft.y, high) * (1.0 - smoothstep(uVeilSoft.z, 1.0, high));
  // The blown fall's streaks (uVeilStreak: share, across and along a metre, falls a loop): the haze is thick and thin in
  // long threads that lie along the column's lean and fall down it, read at the middle of the ray's way in the column's
  // own upright frame. A share of 0 leaves the haze as it was.
  vec3 mid = eye + d * 0.5 * (t0 + t1);
  float thread = texture(uNoise, vec3((mid.x - uVeilLean.x * (uVeilLean.y - mid.y) - uAreaMid.x + ${f(RAIN.blown.streak.skew)} * mid.z) * uVeilStreak.y, mid.y * uVeilStreak.z + uLoop * uVeilStreak.w, ${f(RAIN.blown.streak.layer)})).r;
  thin *= mix(1.0, smoothstep(${f(RAIN.blown.streak.from)}, ${f(RAIN.blown.streak.to)}, thread) * ${f(RAIN.blown.streak.gain)}, uVeilStreak.x);
  // The veil's most (uVeil.w) is the most of its depth, taken before the thinning: a column thicker than its most is
  // at its most on its axis alone and thins from there to its rim as a thinner one does. Taken after, a thick column
  // stood at its most over nearly its whole width, one flat pale band with two straight edges (Hurricane, seen at the
  // low level where half the strokes that crossed it are left out). A column under its most is drawn as it was.
  float cover = 1.0 - exp(-min(uVeil.x * path, -log(1.0 - uVeil.w)) * thin);
  Light veilLight = light(vWp + place, vec3(0.0, 1.0, 0.0)); // the sky's fills, through light(): no lamp of its own
  // The veil is small drops under the open sky: it shows more of the zenith's fill than of the horizon's.
  vec3 col = mix(veilLight.horizon, veilLight.zenith, uVeilOval.z) * uVeil.z;
  // The veil is drops that throw the sky's light toward the eye: it adds its light to what stands behind it and
  // hides this share of it. Hiding none, it adds the same light before the sky and before the sea, so it lays no
  // step of its own along the horizon or at its foot.
  gl_FragColor = vec4(col * cover, cover * uVeilSoft.w);
  ${COAT('uCoat')}
}`;

// The bubbles' text: a small round a speck (one triangle about it), turned to the eye. Its width is the speck's own in
// metres, carried to the frame's pixels by the camera and the frame's height (uRT, the glass's), so it is one speck on
// every size; under one pixel it is drawn one pixel wide with its share of the light, and it falls off round and soft
// to nothing at its own width times the soft fall's. Its light is light()'s sun where the speck stands to the sun's
// side of its pillar; on the other side light()'s zenith with a lesser share of that sun. It adds light and hides nothing.
export const BUBBLE_VERT = /* glsl */ `${GUARD}${ENV_PANO}
attribute vec3 aAt; // the speck's place
attribute vec4 aBub; // from the pillar's axis across and in depth, width in metres, light
uniform vec4 uBub; // the lift toward the eye in metres, the zenith's share, the sun's share, the soft fall's width in speck's widths
uniform vec2 uRT;
varying vec3 vBub; varying vec2 vAt;
void main(){
  vec4 at = viewMatrix * vec4(aAt, 1.0);
  float px = aBub.z * uRT.y * projectionMatrix[1][1] * 0.5 / max(-at.z, 1e-4);
  at.xyz *= 1.0 - uBub.x / max(length(at.xyz), 1e-4);
  gl_Position = projectionMatrix * at;
  gl_Position.xy += position.xy * (max(px, 1.0) * uBub.w + 1.0) / uRT * gl_Position.w;
  Light L = light(aAt, vec3(aBub.x, 0.0, aBub.y));
  float lit = step(0.0, dot(aBub.xy, L.sunDir.xz));
  vBub = mix(L.zenith * uBub.y + L.sun * ${f(BUBBLES.key * BUBBLES.far)}, L.sun * uBub.z, lit) * aBub.w * min(px * px, 1.0);
  vAt = position.xy;
}`;
export const BUBBLE_FRAG = /* glsl */ `
varying vec3 vBub; varying vec2 vAt;
void main(){
  float fall = max(1.0 - dot(vAt, vAt), 0.0);
  gl_FragColor = vec4(vBub * fall * fall, 0.0);
}`;
