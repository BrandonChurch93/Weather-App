import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { glassFrag } from '../src/world/glass/shaders';
import { GLASS } from '../src/world/glass/settings';
import { TORNADO, card, funnelDress, spiralDress } from '../src/world/glass/tornado';

// The two bodies of Tornado (MOTION 3.19; src/world/glass/tornado.ts), a first making (the lead's rulings of 8:08 and
// 8:31 PM MT, Dec 7, 2026). What is kept here is what the loop's close and the other programs rest on; no pixel is read.

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const rows = JSON.parse(read('parts/PARTS.json')).parts as { name: string; state: string; file: string }[];
const pipeline = read('src/world/pipeline.ts');

describe('Tornado\'s funnel and spiral', () => {
  it('both rows are built by the glass\'s own file and no table of the stand-in names them', () => {
    for (const name of ['tornado-funnel', 'tornado-spiral']) {
      expect(rows.find((row) => row.name === name)).toMatchObject({ state: 'built', file: 'src/world/glass/tornado.ts' });
      expect(pipeline).toContain(`'${name}': ${name === 'tornado-spiral' ? "['glass']," : "['mirror', 'glass-back', 'glass'],"}`);
      expect(read('src/world/standin/settings.ts')).not.toContain(name);
    }
  });

  it('the spiral is the same after half a turn, so half a turn a loop closes; its masses carry no noise and its dark body keeps at most the light it gets', () => {
    // Restated Dec 14, 2026 (LAB, D1874): the two arms of masses are no longer made (old: spiralDress(0.263, { spiral: { threads: null } }), 60 masses, the second mass of an arm below the first's line); the dress in threads is read.
    const milk = spiralDress(0.263).milk!;
    const key = (l: readonly number[]) => l.map((v) => (Math.abs(v) < 1e-9 ? 0 : v).toFixed(7)).join(',');
    const turned = milk.lobes.map(([x, y, z, r]) => key([-x, -y, z, r])).sort();
    expect(turned).toEqual(milk.lobes.map(key).sort());
    // One dress (the lead's ruling of Dec 8, 2026, 5:26 AM MT): the dark body's masses first (one at the middle, a ring about it), then the heart's, then the one mass of the threads. Old: 60 with the two arms' masses.
    const dark = TORNADO.spiral.body[0] + 1;
    expect(milk.lobes).toHaveLength(dark + TORNADO.spiral.heart[0] + 1);
    expect(milk.lobes).toHaveLength(13);
    expect(milk.unlit).toBe(dark);
    // The dark body is wider than any lit mass, and the heart's light falls to its half inside the arms' reach.
    for (const lobe of milk.lobes.slice(dark, -1)) expect(lobe[3]).toBeLessThan(milk.lobes[0]![3]);
    expect(milk.lobes[milk.lobes.length - 1]![3]).toBeLessThan(milk.lobes[0]![3] + Math.hypot(milk.lobes[1]![0], milk.lobes[1]![1])); // LAB 7 (D1936): the veil, the last mass, may stand wider than one dark mass (old: every mass after the dark ones under the first dark mass); it stays inside the dark body, a ring mass and its radius
    expect(milk.heart![3]).toBeCloseTo(TORNADO.spiral.lit[3] * 0.263, 12);
    expect(milk.heart![3]).toBeLessThan(TORNADO.spiral.radius * 0.263);
    expect(milk.noise).toBe(0);
    for (const share of milk.tint!) { expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1); }
    // The picture's winding and the kit's sense (MOTION 3.19; the lead's ruling of Dec 8, 2026, 3:20 AM MT): an arm
    // winds outward clockwise as the eye sees it (its second mass stands below the first's line), and the whole turns
    // the other way round, its lower edge from left to right, so the arms trail; half the rate where motion is reduced.
    for (const strand of TORNADO.spiral.threads.strands) expect(strand[1]).toBeGreaterThan(0); // the threads wind as the arms did
    expect(pipeline).toContain('makeRotationZ(Math.PI * envU.uVLoop.value)');
  });

  it('LAB (D1814): the spiral stands in fine threads in a dark smoke: no arms of masses, an even count of arms in every strand so half a turn closes, and the lines only in a dress that names threads', () => {
    const milk = spiralDress(0.263).milk!, dark = TORNADO.spiral.body[0] + 1, t = TORNADO.spiral.threads;
    // The dark body, the heart, and one wide soft mass for the violet smoke: 13 masses where the arms made 60.
    expect(milk.lobes).toHaveLength(dark + TORNADO.spiral.heart[0] + 1);
    expect(milk.lobes).toHaveLength(13);
    expect(milk.unlit).toBe(dark);
    expect(milk.lobes[milk.lobes.length - 1]).toEqual([0, 0, 0, TORNADO.spiral.radius * 0.263 * TORNADO.spiral.veil]);
    for (const lobe of milk.lobes.slice(dark, -1)) expect(lobe[3]).toBeLessThan(milk.lobes[0]![3]);
    expect(milk.lobes[milk.lobes.length - 1]![3]).toBeLessThan(milk.lobes[0]![3] + Math.hypot(milk.lobes[1]![0], milk.lobes[1]![1])); // LAB 7 (D1936): the veil, the last mass, may stand wider than one dark mass (old: every mass after the dark ones under the first dark mass); it stays inside the dark body, a ring mass and its radius
    const key = (l: readonly number[]) => l.map((v) => (Math.abs(v) < 1e-9 ? 0 : v).toFixed(7)).join(',');
    expect(milk.lobes.map(([x, y, z, r]) => key([-x, -y, z, r])).sort()).toEqual(milk.lobes.map(key).sort());
    expect(milk.threads).toBe(t);
    // A strand of an even count of arms is the same after half a turn (the cosine of arms times the angle); it winds outward clockwise as the eye sees it (the angle falls as the way from the middle grows), as the arms did.
    for (const [arms, wind, , share] of t.strands) { expect(arms % 2).toBe(0); expect(arms).toBeGreaterThan(0); expect(wind).toBeGreaterThan(0); expect(share).toBeGreaterThan(0); expect(share).toBeLessThanOrEqual(1); }
    expect(t.floor).toBeGreaterThan(t.glowFloor); // a flash lights the threads, not the smoke between them
    expect(t.core[0]).toBeLessThan(t.core[1]);
    // The text: two uniforms and the strands lines only where threads are named; a glowing dress with none has the text it had.
    const glowing = glassFrag(1, false, 'solid', false, { small: true, body: 3, tint: true, glow: true }), threaded = glassFrag(1, false, 'solid', false, { small: true, body: 3, tint: true, glow: true, threads: 2 });
    expect(glowing).not.toContain('uMilkThread');
    expect(glowing).not.toContain('uMilkStrand');
    expect(threaded).toContain(' uniform vec4 uMilkThread, uMilkTorn, uMilkGap; uniform float uMilkSmoke; uniform vec4 uMilkStrand[2];'); // restated Dec 15, 2026 (LAB 18, the size line): the crease is given back and uMilkSmoke is one number; old: ' uniform vec4 uMilkThread, uMilkTorn, uMilkSmoke; uniform vec4 uMilkGap; uniform vec4 uMilkStrand[2];'. Before that // restated Dec 15, 2026 (LAB 9, D1993 item 2): the roll rides in uMilkGap.z and .w; old: uniform vec2 uMilkGap. Before that // restated Dec 15, 2026 (LAB 8, D1970 A, the size line): the breaks are given up; old: ..., uMilkTorn, uMilkBreak, uMilkSmoke; uniform vec3 uMilkGap; ... Before that // restated Dec 15, 2026 (LAB 8, D1970 A term 1: the cover's cut made the pale chips and is gone; old: ..., uMilkSmoke, uMilkVol; uniform vec3 uMilkGap;)
    expect(threaded).toContain('for(int j=0;j<2;j++){vec4 ts=uMilkStrand[j];tf=max(tf,ts.w*safePow('); // restated Dec 15, 2026 (LAB 8, D1970 A, the size line): one loop, written without spaces; old: '{ vec4 ts = uMilkStrand[0]; tf = max(tf, ts.w * safePow(' and the same with [1]
    expect(threaded).not.toContain('uMilkBreak'); // restated Dec 15, 2026 (LAB 8, D1970 A, the size line): GIVEN UP, the noise that broke each strand along its way (D1823); old: toContain('smoothstep(uMilkBreak.z - uMilkBreak.w, uMilkBreak.z + uMilkBreak.w, tb.x))); }') and the same with tb.y
    expect(threaded).toContain('hs*=mix(uMilkThread.y,1.,tf);Lm*=uMilkTint.rgb*tk+uMilkHeart.rgb*hs;'); // restated Dec 15, 2026 (LAB 18, the size line): the crease's td is given back; old: 'hs*=mix(uMilkThread.y,1.,tf);Lm*=(uMilkTint.rgb*tk+uMilkHeart.rgb*hs)*td;'. Before that // restated Dec 15, 2026 (LAB 8, D1970 A, the size line): the same line without spaces. Before that // restated Dec 14, 2026 (D1874): the body's own light comes in round a dark ring (tk); old: uMilkTint.rgb + ...
    expect(threaded).toContain('tk=smoothstep(uMilkSmoke,uMilkGap.y,tr)*max(1.+uMilkGap.z*(vNoise(vec3(vec2(cos(t2),sin(t2))*uMilkTorn.y,(tl+tc)*uMilkTorn.w)).r-tw.x),0.);'); // restated Dec 15, 2026 (LAB 18, the size line): uMilkSmoke is one number; old: 'tk=smoothstep(uMilkSmoke.w,uMilkGap.y,tr)*max(...'. Before that // restated Dec 15, 2026 (LAB 9, D1993 item 2): the body's light is rolled, the same noise read a tenth of a step out or in; old: 'tk=smoothstep(uMilkSmoke.w,uMilkGap.y,tr);'. Before that // restated Dec 15, 2026 (LAB 8, D1970 A, the size line): the ring's outer end rides in uMilkGap.y; old: 'tk = smoothstep(uMilkSmoke.w, uMilkGap.z, tr);'. Before that // D1823: the dark smoke between the arms. Restated Dec 14, 2026 (LAB 6); old: uMilkGrain.w
    expect(threaded).toContain('/(1.+dot(hp,hp)*uMilkGlow.y)*mix(uMilkGap.x,1.,tf)); }'); // restated Dec 15, 2026 (LAB 18, the size line): the crease's td is given back; old: '/(1.+dot(hp,hp)*uMilkGlow.y)*mix(uMilkGap.x,1.,tf)*td); }'. Before that // restated Dec 15, 2026 (LAB 8, D1970 A, the size line): GIVEN UP, the most the glow may show (uMilkGlow.w); old: '/ (1.0 + dot(hp, hp) * uMilkGlow.y) * mix(uMilkGap.y, 1.0, tf) * td); if(uMilkGlow.w > 0.0) Lm /= 1.0 + max(Lm.r, max(Lm.g, Lm.b)) / uMilkGlow.w; }'
    const dress = read('src/world/glass/dress.ts'), pipeline = read('src/world/pipeline.ts');
    expect(dress).toContain('...(bodied && opts.milk?.tint && opts.milk.threads ? { threads: opts.milk.threads.strands.length } : {}),');
    expect(dress).toContain('own.uMilkThread = { value: new THREE.Vector4(t.sharp, t.floor, t.core[0], t.core[1]) }; own.uMilkGap = { value: new THREE.Vector4(t.glowFloor, t.ring[1], t.roll[0], t.roll[1]) };'); // restated Dec 15, 2026 (LAB 9, D1993 item 2); old: new THREE.Vector2(t.glowFloor, t.ring[1]). Before that // restated Dec 15, 2026 (LAB 8, D1970 A, the size line); old: new THREE.Vector3(t.gap, t.glowFloor, t.ring?.[1] ?? 0). Before that // restated Dec 14, 2026 (LAB 6); old: new THREE.Vector2(t.gap, t.glowFloor)
    expect(pipeline).toContain('spiral ??= dressGlass(r, card(wide, wide), spiralDress(cloudH));'); // restated Dec 14, 2026: the lab's other numbers (__labGlow) are out of the draw
    expect(pipeline).not.toContain('__labGlow');
  });

  it('the funnel\'s masses stand inside its card, turn whole turns a loop, and narrow to the foot', () => {
    const w = 0.09, h = 0.3, f = TORNADO.funnel, lobes = funnelDress(w, h).milk!.lobes;
    expect(lobes).toHaveLength(f.masses);
    expect(Number.isInteger(f.turns)).toBe(true);
    for (const [x, y, z, r] of lobes) {
      expect(Math.hypot(x, z) + 2 * r).toBeLessThan((w * f.card[0]) / 2);
      expect(y).toBeGreaterThanOrEqual(-h / 2 - 1e-12); expect(y).toBeLessThanOrEqual(h * (0.5 + f.rise) + 1e-12); // restated Dec 15, 2026 (LAB 8, D1970 A term 3: the narrow rope runs on past the box's top by `rise`, into the cloud); old: Math.abs(y) <= h / 2
    }
    expect(lobes[0][3]).toBeLessThan(lobes[lobes.length - 1][3]);
    // The picture's funnel flares wide into the cloud (Dec 12, 2026): its top is more than three waists wide, and the
    // waist is its narrowest place; before, the top was 0.29 beside a waist of 0.23, a strip of one width.
    expect(f.top).toBeGreaterThan(3 * f.waist);
    // A round body in the light (Dec 12, 2026): its masses take the sun on their own face and its far side is shaded.
    // Restated Dec 12, 2026 (the lead's term: a darker body, the picture's a thick dark grey-green rope). Old: sun 1.5,
    // bright 0.16, no grey, no tint.
    expect(funnelDress(w, h).milk).toMatchObject({ billow: 3, shade: 3, sun: 0.7, bright: 0.03, grey: 0.85, tint: [0.82, 1, 0.9] }); // restated Dec 15, 2026 (LAB 10, D1993 item 2: the edge steps toward 68 and 47; the pale lit side made the left step short); old: bright 0.15 (LAB 8, D1970 A term 3: a narrow firm rope, paler on its lit side); older: bright 0.05 (restated Dec 14, 2026, D1874; before that 0.11)
    expect(spiralDress(0.263).milk!.billow).toBeUndefined();
    expect(TORNADO.spiral).toMatchObject({ radius: 0.6 }); // restated Dec 14, 2026: the arms' masses are gone; old: soft 0.0225, softer 0.0026
    // The funnel is a rope of strands (Dec 12, 2026): its dress names streaks on its light, their tile by the box's
    // width and their turn by its height; the spiral names none.
    const streak = funnelDress(w, h).milk!.streak!;
    expect(streak[0]).toBe(1.4);
    expect(streak[1]).toBeCloseTo(w * 0.3, 12); // restated Dec 15, 2026 (LAB 8: the streaks' tile is smaller as the rope is); old: w * 0.8
    expect(streak[2]).toBe(0.04);
    expect(streak[3]).toBeCloseTo((2 * Math.PI * 0.35) / h, 9);
    expect(spiralDress(0.263).milk!.streak).toBeUndefined();
    expect(Math.min(...lobes.map((lobe) => lobe[3]))).toBeCloseTo(w * f.waist * f.soft, 3);
    expect(card(1, 2).positions).toHaveLength(12);
  });

  it('a card mirrors nothing, and only a dress that asks carries the card\'s word or the tint: every other program\'s text stands', () => {
    const plain = glassFrag(1, false, 'solid', false, { small: true, body: 3 });
    const carded = glassFrag(1, false, 'solid', false, { small: true, body: 3, card: true }), tinted = glassFrag(1, false, 'solid', false, { small: true, body: 3, tint: true });
    expect(plain).toContain('float F = 0.04 + 0.96 * safePow(1.0 - ci, 5.0);');
    expect(plain).not.toContain('uMilkTint');
    // The grey share (Dec 12, 2026): one line and one uniform, only in a dress that names it; the dress hands the number.
    const greyed = glassFrag(1, false, 'solid', false, { small: true, body: 3, grey: true });
    expect(plain).not.toContain('uMilkGrey');
    expect(greyed.split('uMilkGrey').length - 1).toBe(3);
    expect(greyed).toContain('Lm=mix(Lm,vec3(dot(Lm,vec3(.2126,.7152,.0722))),uMilkGrey);'); // restated Dec 15, 2026 (LAB 9, the size line): the same line without spaces; old: 'Lm = mix(Lm, vec3(dot(Lm, vec3(0.2126, 0.7152, 0.0722))), uMilkGrey);'
    expect(read('src/world/glass/dress.ts')).toContain('if (opts.milk.grey) own.uMilkGrey = { value: opts.milk.grey };');
    expect(carded).toBe(plain.replace('float F = 0.04 + 0.96 * safePow(1.0 - ci, 5.0);', 'float F = 0.0;'));
    expect(tinted.split('uMilkTint').length - 1).toBe(3);
    // The lit heart goes with the tint and with nothing else: a second sum of the masses past the first `unlit`, and the share by the way from the body's own middle.
    for (const word of ['uMilkHeart', 'float lit = 0.0;', 'lit += g;']) { expect(plain).not.toContain(word); expect(tinted).toContain(word); }
    expect(tinted).toContain('if(i >= 0) lit += g;');
    expect(glassFrag(1, false, 'solid', false, { small: true, body: 3, tint: true, unlit: 2 })).toBe(tinted.replace('if(i >= 0) lit += g;', 'if(i >= 2) lit += g;'));
    expect(glassFrag(1, false, 'solid', false, { small: true, body: 3, unlit: 2 })).toBe(plain);
    expect(glassFrag(1, false, 'solid', false, { small: true, body: 3, card: false, tint: false })).toBe(plain);
    for (const dress of [funnelDress(0.09, 0.3), spiralDress(0.263)]) expect(dress).toMatchObject({ body: 'solid', noDepth: true, rim: 0, blur: 0 });
  });

  it('both bodies come and go by the mover\'s own share in a change of kind, evenly over the card, with no gathered vapour', () => {
    // Before this they were drawn whole from the first frame that carried them: whole and dark one frame after nothing.
    expect(TORNADO.arrival).toEqual({ plain: true, cover: 0 });
    for (const dress of [funnelDress(0.09, 0.3), spiralDress(0.263)]) expect(dress).toMatchObject({ arrival: { plain: true, cover: 0 } });
    for (const body of ['funnel', 'spiral']) {
      const read = pipeline.indexOf(`formed(${body}, object);`), draw = pipeline.indexOf(`${body}.draw(`);
      expect(read).toBeGreaterThan(0);
      expect(draw).toBeGreaterThan(read);
      expect(draw - read).toBeLessThan(120);
    }
  });

  it('the spiral is cut by the cloud\'s own glass: its card covers the cloud, stands a cloud\'s height behind its masses, and is drawn only where a body wrote its depth before it; the funnel is not', () => {
    expect(spiralDress(0.263).inside).toBe(true);
    expect(funnelDress(0.09, 0.3).inside).toBeUndefined();
    expect(read('src/world/glass/dress.ts')).toContain('if (opts.inside) m.depthFunc = THREE.GreaterDepth;');
    expect(pipeline).toContain('const wide = 4 * cloudH;');
    expect(pipeline).toContain('makeRotationZ(Math.PI * envU.uVLoop.value)), [capLean.makeTranslation(0, 0, -cloudH)]);');
    // It stands in the cloud's own frame, its heart at a named place from the cloud's middle, turned and laid flat before it turns (the lead's ruling of Dec 8, 2026, 5:26 AM MT): it moves and scales with the cloud.
    expect(pipeline).toContain('.multiply(cloudMesh.matrix).multiply(capTmp.makeTranslation(TORNADO.spiral.at[0] * W, cloudCy + TORNADO.spiral.at[1] * cloudH, 0)).multiply(capTmp.makeRotationZ(TORNADO.spiral.tilt)).multiply(capTmp.makeScale(1, TORNADO.spiral.flat, 1)).multiply(capTmp.makeRotationZ(Math.PI * envU.uVLoop.value))');
    expect(TORNADO.spiral).not.toHaveProperty('wide');
    expect(TORNADO.spiral).not.toHaveProperty('card');
  });

  it('the spiral is drawn straight after the cloud in the glass pass, after the scene with the cloud in it is copied behind and before any other body of the pass, so only the cloud\'s depth cuts it', () => {
    const cloud = pipeline.indexOf("call('glass', rtScene, false, others.filter((d) => d.part === 'glass'));");
    const copy = pipeline.indexOf("r.setRenderTarget(rtBehind); copyMat.uniforms.uTex.value = rtScene.texture; r.render(sCopy, cam);\n      call('glass', rtScene, false, near);");
    const after = pipeline.indexOf("call('glass', rtScene, false, near.length > 0 ? others.filter((d) => d.part !== 'glass') : others);");
    expect(cloud).toBeGreaterThan(0);
    expect(copy).toBeGreaterThan(cloud);
    expect(after).toBeGreaterThan(copy);
  });

  it('a card does not bend the sight: both dresses name an index of 1 and the dress hands it to its own program alone', () => {
    // By the glass's own index the flat card bent the picture behind it more toward its sides: in the close view the
    // funnel's card stood as a box on the sea, and the spiral's pushed the cloud's wall lines out to its outline.
    expect(TORNADO.cardIor).toBe(1);
    expect(funnelDress(1, 1).ior).toBe(1);
    expect(spiralDress(1).ior).toBe(1);
    expect(read('src/world/glass/dress.ts')).toContain('if (opts.ior !== undefined) own.uIor = { value: opts.ior };');
  });

  it('LAB (D1567, D1799): the spiral\'s lit masses show a flash of light() in the flash\'s own colour, by a named share and reach while a flash gives light and none otherwise', () => {
    const plain = glassFrag(1, false, 'solid', false, { small: true, body: 3 }), tinted = glassFrag(1, false, 'solid', false, { small: true, body: 3, tint: true }), glowing = glassFrag(1, false, 'solid', false, { small: true, body: 3, tint: true, glow: true });
    // One uniform and one guarded line, only in a dress that names a glow (the spiral alone): every other tinted dress (the family's, the small icons') has the text it had.
    expect(plain).not.toContain('uMilkGlow');
    expect(tinted).not.toContain('uMilkGlow');
    expect(tinted).toContain('Lm *= uMilkTint.rgb + uMilkHeart.rgb * hs; }');
    expect(glowing.split('uMilkGlow').length - 1).toBe(5); // restated Dec 15, 2026 (LAB 8, D1970 A, the size line): the two reads of the most are given up; old: 7. // the uniform, the line's four reads and the two of the most (D1823; the comment is not in the text)
    expect(glowing).toContain('Lm *= uMilkTint.rgb + uMilkHeart.rgb * hs; if(uMilkGlow.x>0.)Lm+=(light(Pm,side).nearby+light(Pm,-side).nearby+light(Pm,vec3(0.,1.,0.)).nearby+light(Pm,vec3(0.,-1.,0.)).nearby+light(Pm,vec3(1.,0.,0.)).nearby+light(Pm,vec3(-1.,0.,0.)).nearby)*(uMilkGlow.x*(1.-exp(-uMilkTint.w*uMilkGlow.z*lit))/(1.+dot(hp,hp)*uMilkGlow.y)); }'); // restated Dec 15, 2026 (LAB 8, D1970 A, the size line): the same line without spaces, and the most the glow may show (uMilkGlow.w) GIVEN UP; old: ' if(uMilkGlow.x > 0.0) Lm += (light(Pm, side).nearby + ... / (1.0 + dot(hp, hp) * uMilkGlow.y)); if(uMilkGlow.w > 0.0) Lm /= 1.0 + max(Lm.r, max(Lm.g, Lm.b)) / uMilkGlow.w; }'
    expect(glowing.replace(' uniform vec4 uMilkGlow;', '').replace(/ if\(uMilkGlow\.x>0\.\)Lm\+=[^\n]*uMilkGlow\.y\)\);/, '')).toBe(tinted);
    const dress = read('src/world/glass/dress.ts'), pipeline = read('src/world/pipeline.ts');
    expect(dress).toContain('if (opts.milk.glow) own.uMilkGlow = { value: new THREE.Vector4(0, 1, 1, 0) }; if (opts.milk.threads) {'); // nought as dressed: a body that is never told shows none
    expect(dress).toContain('if (own.uMilkGlow) (own.uMilkGlow.value as THREE.Vector4).set(glow[0], glow[1], glow[2], 0);'); // restated Dec 15, 2026 (LAB 8, D1970 A, the size line); old: glow[3] ?? 0
    expect(dress).toContain('...(bodied && opts.milk?.tint && opts.milk.glow ? { glow: true } : {}),');
    expect(spiralDress(0.263).milk?.glow).toBe(true);
    expect(funnelDress(0.1, 0.3).milk?.glow).toBeUndefined();
    // The share is the pipeline's, a frame at a time: 0 unless a flash's light is entered, so a frame with no flash is drawn as it was; the night's share over what the hour shows of the flash, the day's share at the most.
    expect(pipeline).toContain('fit = exposureOf(LIGHTNING.fitSunDeg), now = postMat.uniforms.uExposure.value as number, shown = lightningShare(fit, now) * now / fit; spiral.milkNear?.(0, [boltsLit > 0 ? Math.min(g.share, g.night / Math.max(shown, 1e-9) ** g.fall) : 0, 1 / (g.reach * g.reach), g.take]); }'); // restated Dec 15, 2026 (LAB 8, D1970 A, the size line); old: ..., g.take, g.most / now]); }. Before that: // restated Dec 14, 2026: the lab's other numbers (lab?.glow, reach, take, most) are out of the draw
    expect(TORNADO.glow.reach).toBeGreaterThan(1);
    expect(TORNADO.glow.take).toBeGreaterThanOrEqual(1);
    expect(TORNADO.glow.night).toBeGreaterThan(0);
    expect(TORNADO.glow.night).toBeLessThan(TORNADO.glow.share);
    expect(spiralDress(0.263).milk?.near).toBeUndefined(); // the body's own share of the small lights before the tint stays none
  });
  it('LAB 6 (D1874 (d) and the lead\'s eye on lab 5): the smoke stands in volumes with no grain, its noise goes once round the heart, and only the Tornado\'s glass has the thicker wall', () => {
    const threaded = glassFrag(1, false, 'solid', false, { small: true, body: 3, tint: true, glow: true, threads: 2 });
    expect(threaded).toContain('float tu=ta+uMilkTorn.z*tl;'); // restated Dec 15, 2026 (LAB 8, the size line): the same line without spaces; old: 'float tu = ta + uMilkTorn.z * tl;'. Before that // old: 2.0 * (...), every volume twice round
    expect(threaded).not.toContain('td='); expect(threaded).toContain('(tl+tc)*uMilkTorn.w)).r-tw.x),0.);}hs*=mix(uMilkThread.y,1.,tf);'); // restated Dec 15, 2026 (LAB 18, the size line): the dark smoke of the crease is given back (from lab 17 it left all the light); old: 'td=1.-(1.-uMilkSmoke.x)*tin*smoothstep(uMilkSmoke.y,uMilkSmoke.z,1.-abs(2.*tw.x-1.));}hs*=mix(uMilkThread.y,1.,tf);'. Before that // restated Dec 15, 2026 (LAB 14, D1993 item 2): the dark smoke is read off the noise's crease; old: '...smoothstep(uMilkSmoke.y,uMilkSmoke.z,tw.x);}hs*=mix(uMilkThread.y,1.,tf);'. Before that // restated Dec 15, 2026 (LAB 8, the size line): the same line without spaces; old: 'td = 1.0 - (1.0 - uMilkSmoke.x) * tin * smoothstep(uMilkSmoke.y, uMilkSmoke.z, tw.x); } hs *= mix(uMilkThread.y, 1.0, tf);'. Before that // old: times the grain, a third read of the noise. Restated Dec 15, 2026 (LAB 8, D1970 A term 1): lab 7's cut of the cover by the same noise (am *= 1.0 - uMilkVol.x * tk * ...) made the pale chips and is gone
    expect(threaded).not.toContain('uMilkVol');
    expect(threaded).not.toContain('uMilkGrain');
    expect(TORNADO.spiral.threads).not.toHaveProperty('grain');
    expect(TORNADO.wallM).toBeGreaterThan(GLASS.wallM);
    // LAB 7 (D1936 item 2): the share of the Tornado is read once and the wall's thickness and the wall's own lines both glide by it (old pin: the two thicknesses mixed, no lines of its own).
    expect(pipeline).toContain("const w = (k?: string | null) => (k === 'tornado' ? 1 : 0), s = airBetween.kindShare, t = typeof s === 'number' ? w(airBetween.kindFrom) * (1 - s) + w(airBetween.kindTo) * s : w(frame.air.kind); glassU.uWallM.value = GLASS.wallM + (TORNADO.wallM - GLASS.wallM) * t; wallLines(t);");
    expect(pipeline).toContain('wallCarve.value.y = wallRest.carve * (1 - t);');
    expect(TORNADO.wall.band[0]).toBeGreaterThan(TORNADO.wall.first[0] + TORNADO.wall.first[1]); // clear glass between the outline's line and the inner wall's
  });
});
