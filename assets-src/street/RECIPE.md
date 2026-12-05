# The street: recipe

The record of the generated pictures of the film's street (`kit/06-ASSETS.md`, Recipes; `kit/03-METHOD.md`, 17. The film machinery, the street by route B). Generated video is used for the street shots only, by Brandon's permission 2 (`AGENTS.md`): "You may use generated video for the street shots only." Nothing of the app is in any of these pictures.

Made by `street_prover` on Saturday, December 5, 2026, between 12:09 AM and 1:02 AM Mountain Time, as the proof shot of Phase 1 (`kit/08-BUILD-ORDER.md`).

## The asset

One asset: the walk, the clip of shot 1 (`street:open` 1.1 to the cut on `home:phone` 5.1, film frames 0 to 548, 9.150 s; `cut/SHOTS.md`, Shot 1). It is made in two steps, as METHOD 17 says: a starting still (the plate), then the clip started from it.

Caps: `work.takesPerAsset` (4) takes of the clip; `film.street.maxClips` (3) kept clips for the whole film. Cost: UNKNOWN. The generator reports no cost for a call.

How takes are counted (the lead's ruling D32, Dec 5, 2026): a call that returns no clip is not a take. Six calls were made for the walk. Four gave a clip and are takes 1 to 4. Two timed out, gave nothing and are listed as calls, not takes. An earlier state of this recipe, and the report of 12:36 AM, counted the two timeouts as takes 2 and 3 and called the Veo clip take 4; it is take 2 here.

## Files

| File | What | Kept |
| --- | --- | --- |
| `assets-src/street/Weather App - Street Plate The Walk - 1672x941.png` | The starting still, plate take 1. sha256 `ef4dfe7f5fc691ef927529f904c377a3766cbbf7dd09e47c22a23f0776c8add8` | Yes, committed |
| `assets-src/street/Weather App - Street Plate Empty - 1672x941.png` | The fallback's plate: the same street without the walker, take 1. sha256 `7939d27fb6790b2456a238851ef7d6211ca7ce4771b8a07f94c817ea322cdcfa` | Yes, committed |
| (none) | The clip of the walk | No take passed, so no clip is kept and none is committed |
| `out/work/street/` | Every take as the generator gave it (`walk-take-1.mp4` to `walk-take-4.mp4`), the contact images and the first frames | No, never committed |

## Step 1: the plate

- Tool: the chat's own picture generator (`generate_image`), default model (the tool does not say which), aspect 16:9. One take, kept.
- Reference passed: `references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png`, read only, as the colour and light of the app's sky at the moment (`showcase.moment`, 7:42 PM on June 18 in Denver, 48 minutes before sunset).
- Why kept (looked at whole and in four full-size crops: both hands, the shop fronts left and right, the far end of the street): the walker is seen from behind, a little left of centre; the light is low and gold from behind the camera and the shadow falls ahead; the sky ahead is deep blue with room for the bow; the ground is wet with puddles and no rain falls yet; both hands are whole; no lettering, sign, logo, brand or face is in it; the far passers-by are soft.
- What is not as asked: the head stands above the upper third, and the lamps are lit. Neither fights the film's sky.

The prompt, word for word:

```text
Image 1 is a colour and light reference only: take from it the deep blue of the upper sky and the warm low gold and rose light near the horizon of this June evening. Do not reproduce any object, glass cloud, rainbow, sea, icon, interface or text from image 1.

Make one photographic film still, 16:9, natural and realistic, shot on a 35 mm lens at shoulder height, about 2.5 metres behind a lone walker who is seen from behind and never from the front. The walker is an adult in a plain dark jacket and dark trousers with no logos, hair short and dark, arms loose at the sides, in mid stride, walking away from the camera along the wide stone pavement of a quiet city street that runs straight away ahead. The walker stands a little left of centre with the head on the upper third of the frame.

Light: early evening, the last low gold sun comes from directly behind the camera, under the edge of a rain cloud. It lights the walker's back, the building fronts and the street ahead in warm gold, and the walker's long shadow falls ahead on the ground, away from the camera. The sky ahead, above the end of the street, is deep blue rain cloud, dark and even, with a wide piece of that sky open above the far end of the street. No rainbow. No sun in the frame, no lens flare.

The ground is wet dark stone from an earlier shower, with a few shallow puddles that mirror the gold light, but no rain is falling in this frame. Low city buildings with warm shop windows on both sides, a few street lamps, two or three passers-by very far away and out of focus. Focus on the walker's shoulders, deep enough that the wet ground for a few metres ahead is sharp.

Strictly: no readable lettering anywhere, no shop signs with words, no logos, no brands, no car badges or number plates, no faces, no phone, no umbrella, no text, no watermark, no border.
```

## Step 2: the clip

- Tool: the chat's own video generator (`generate_video`). No sound was asked for or generated in any call: every call passed `audio: false`, and no clip has a sound track (MEASURED with ffprobe on each clip).
- Starting still in every call: the plate above, passed as the one picture.
- Calls A, B, C, E and F: model `seedance_2_5` (Seedance 2.5), 16:9, 720p, length 12 s. Why this model and length: the shot is 9.150 s and a clip is laid at natural speed by nearest frame (METHOD 17, Measure in Phase 0, e), so the clip must be longer than the shot. Of the models that can be asked for silence, only this one gives more than 8 s. Chosen.
- Call D: model `veo_3_1_fast` (Veo 3.1 Fast), 16:9, length 8 s.

| Call | Made (MT) | Model | Result | Request id |
| --- | --- | --- | --- | --- |
| A | 12:11 AM to 12:14 AM | `seedance_2_5`, 12 s | Take 1 | Not given by the tool |
| B | 12:15 AM to 12:21 AM | `seedance_2_5`, 12 s | No clip: timed out after about 5.5 minutes. Not a take | `01a2450f-44a3-7151-a820-afd666e242c9` |
| C | 12:21 AM to 12:27 AM | `seedance_2_5`, 12 s | No clip: timed out again, the same prompt as call B. Not a take | `01a24514-9292-72c0-8d85-33376026f52f` |
| D | 12:27 AM to 12:29 AM | `veo_3_1_fast`, 8 s | Take 2 | Not given by the tool |
| E | 12:45 AM to 12:48 AM | `seedance_2_5`, 12 s | Take 3 | Not given by the tool |
| F | 12:52 AM to 12:55 AM | `seedance_2_5`, 12 s | Take 4 | Not given by the tool |

The prompt of call A (take 1), word for word:

```text
One continuous shot in real time, no cuts, starting exactly from this still. The camera follows the walker from behind at walking pace, staying 2.5 metres behind at shoulder height, 35 mm lens, steady as on a gimbal: no shake, no zoom, no pan, no change of angle or height. The walker keeps walking straight ahead down the street at an easy, even pace with a natural stride and natural arm swing, never turns round, and the face is never seen.

0 to 2 seconds: no rain is falling; the stone is wet from an earlier shower.
From 2 seconds: the first few raindrops land. Single drops make small rings in the puddles and dark spots on the shoulders of the walker's jacket.
From 4.5 seconds: a light steady rain comes on. Fine rain falls through the gold light, rings spread in every puddle, the reflections of the lamps and windows slide on the wet stone as the camera moves, and the shoulders of the jacket darken with rain.
At 7 seconds: the walker's right hand goes into the right pocket of the jacket and stays there while the walker walks on. No phone or other object is seen.

The light stays the same for the whole shot: low gold evening sun from behind the camera, the walker's long shadow falling ahead on the ground, deep blue rain cloud above the far end of the street. No rainbow, no lightning, no sun in the frame, no lens flare. The far passers-by stay far away and out of focus and nobody comes near the camera. No readable lettering, no signs with words, no logos, no umbrella, no text, no titles. Natural speed, no slow motion, photographic and realistic.
```

The prompt of calls B and C (no clip), word for word (the first two paragraphs were new: take 1 did not hold the plate's framing):

```text
Image 1 is the first frame of the video. Begin exactly on image 1 and keep its framing for the whole shot: the walker is seen full length from head to shoes, from behind, a little left of centre with the head on the upper third of the frame, the camera 2.5 metres behind at shoulder height, and the wet stone ground for several metres ahead and to the right of the walker stays in view. The walker stays the same size in the frame from the first frame to the last: the camera never comes closer to the walker's back and never falls farther behind.

One continuous shot in real time, no cuts, 35 mm lens. The camera follows the walker at walking pace, steady as on a gimbal: no shake, no zoom, no pan, no change of angle or height. The walker keeps walking straight ahead down the street at an easy, even pace with a natural stride and natural arm swing, never turns round, and the face is never seen. The same street as image 1 slides past on both sides.

The order of what happens:
0 to 2 seconds: no rain is falling; the stone is wet from an earlier shower.
From 2 seconds: the first few raindrops land. Single drops make small rings in the puddles ahead of the walker and dark spots on the shoulders of the jacket.
From 4.5 seconds: a light steady rain comes on. Fine rain falls through the gold light, rings spread in every puddle, the reflections of the lamps and windows slide on the wet stone, and the shoulders of the jacket darken with rain.
At 7 seconds: the walker's right hand goes into the right pocket of the jacket and stays there while the walker walks on. No phone or other object is seen.

The light stays the same for the whole shot: low gold evening sun from behind the camera, the walker's long shadow falling ahead on the ground, deep blue rain cloud above the far end of the street. No rainbow, no lightning, no sun in the frame, no lens flare. The far passers-by stay far away and out of focus and nobody comes near the camera. No readable lettering, no signs with words, no logos, no umbrella, no text, no titles. Natural speed, no slow motion, photographic and realistic.
```

The prompt of call D (take 2), word for word:

```text
One continuous shot in real time, no cuts, starting exactly on this frame and keeping its framing: the walker stays full length from head to shoes in the frame, a little left of centre, the same size from the first frame to the last. The camera follows from behind at walking pace, 2.5 metres behind at shoulder height, 35 mm lens, steady as on a gimbal: no shake, no zoom, no pan, no change of angle or height, never closer to the walker and never farther. The walker keeps walking straight ahead down the street at an easy, even pace with a natural stride and natural arm swing, never turns round, and the face is never seen. The same street slides past on both sides.

The order of what happens:
0 to 2 seconds: no rain is falling; the stone is wet from an earlier shower.
At 2 seconds: the first few raindrops land. Single drops make small rings in the puddles ahead of the walker and dark spots on the shoulders of the jacket.
At 4 seconds: a light steady rain comes on. Fine rain falls through the gold light, rings spread in every puddle, the reflections of the lamps and windows slide on the wet stone, and the shoulders of the jacket darken with rain.
At 6 seconds: the walker's right hand goes into the right pocket of the jacket and stays there while the walker walks on to the end of the shot. No phone or other object is seen.

The light stays the same for the whole shot: low gold evening sun from behind the camera, the walker's long shadow falling ahead on the ground, deep blue rain cloud above the far end of the street. No rainbow, no lightning, no sun in the frame, no lens flare. The far passers-by stay far away and out of focus and nobody comes near the camera. No readable lettering, no signs with words, no logos, no umbrella, no text, no titles. Natural speed, no slow motion, photographic and realistic.
```

Why call D changed model and length: `seedance_2_5` had given no clip twice running, and take 1 showed that it treats the plate as a reference and not as the first frame. Veo starts on the picture it is given. Its longest clip is 8 s, so its prompt puts the events on seconds 2, 4 and 6: at 87.5% of natural speed 2 s of clip fill one bar of the track (2.2857 s), and the 8 s fill the four bars. Chosen, and it is a difference from METHOD 17 (Measure in Phase 0, e), which lays a clip at natural speed.

The prompt of call E (take 3), word for word. It is the model and the event words of take 1 with the camera said first and hard, as the lead ordered: a fixed, wide, locked-off view from frame 0. The seconds of the events are those of take 1's words (2, 4.5 and 7), because take 1 put them on about 2.3 s, 4.6 s and 6.9 s, which are the cues (`street:drops` 2.295 s, `street:rain` 4.581 s, `street:pocket` 6.866 s):

```text
The camera first. A fixed, wide, locked-off view on a tripod, from the first frame to the last. The camera does not follow the walker, does not push in, does not pull back, does not pan, tilt or zoom, and never comes near the walker's back. Image 1 is the first frame of the video: the video begins exactly on image 1, with the walker seen whole from head to shoes in the lower and middle part of the frame, already walking away from the camera. The street, the buildings, the lamps and the puddles stay exactly where they are in image 1 for the whole shot. Only the walker moves through the frame: the walker walks straight ahead, away from the camera, down the street, growing slowly smaller, the whole body in view at every moment.

One continuous shot in real time, no cuts, 35 mm lens. The walker keeps walking straight ahead down the street at an easy, even pace with a natural stride and natural arm swing, never turns round, and the face is never seen.

0 to 2 seconds: no rain is falling; the stone is wet from an earlier shower.
From 2 seconds: the first few raindrops land. Single drops make small rings in the puddles and dark spots on the shoulders of the walker's jacket.
From 4.5 seconds: a light steady rain comes on. Fine rain falls through the gold light, rings spread in every puddle, the reflections of the lamps and windows shiver on the wet stone, and the shoulders of the jacket darken with rain.
At 7 seconds: the walker's right hand goes into the right pocket of the jacket and stays there while the walker walks on. No phone or other object is seen.

The light stays the same for the whole shot: low gold evening sun from behind the camera, the walker's long shadow falling ahead on the ground, deep blue rain cloud above the far end of the street. No rainbow, no lightning, no sun in the frame, no lens flare. The far passers-by stay far away and out of focus and nobody comes near the camera. No readable lettering, no signs with words, no logos, no umbrella, no text, no titles. Natural speed, no slow motion, photographic and realistic.
```

The prompt of call F (take 4), word for word. One part changed from call E, the part that failed in take 3: the words of what happens to the walker (the damp marks on the jacket in the lines "From 2 seconds" and "From 4.5 seconds", and the line "At 7 seconds" of the pocket). The camera paragraph, the model, the still and the settings are the same:

```text
The camera first. A fixed, wide, locked-off view on a tripod, from the first frame to the last. The camera does not follow the walker, does not push in, does not pull back, does not pan, tilt or zoom, and never comes near the walker's back. Image 1 is the first frame of the video: the video begins exactly on image 1, with the walker seen whole from head to shoes in the lower and middle part of the frame, already walking away from the camera. The street, the buildings, the lamps and the puddles stay exactly where they are in image 1 for the whole shot. Only the walker moves through the frame: the walker walks straight ahead, away from the camera, down the street, growing slowly smaller, the whole body in view at every moment.

One continuous shot in real time, no cuts, 35 mm lens. The walker keeps walking straight ahead down the street at an easy, even pace with a natural stride and natural arm swing, never turns round, and the face is never seen.

0 to 2 seconds: no rain is falling; the stone is wet from an earlier shower.
From 2 seconds: the first few raindrops land. Single drops make small rings in the puddles, and the cloth on the shoulders of the walker's jacket shows a few small damp marks with soft edges, only a little darker than the dry cloth, like water on cotton.
From 4.5 seconds: a light steady rain comes on. Fine rain falls through the gold light, rings spread in every puddle, the reflections of the lamps and windows shiver on the wet stone, and the shoulders of the jacket slowly and evenly turn a little darker with rain.
At 7 seconds: only the right arm changes. The walker's right hand slides down into the right side pocket of the jacket and stays there while the walker walks on. The left arm keeps swinging at the walker's side as before, with the left hand open and in view. The elbows stay close to the body. No phone or other object is seen.

The light stays the same for the whole shot: low gold evening sun from behind the camera, the walker's long shadow falling ahead on the ground, deep blue rain cloud above the far end of the street. No rainbow, no lightning, no sun in the frame, no lens flare. The far passers-by stay far away and out of focus and nobody comes near the camera. No readable lettering, no signs with words, no logos, no umbrella, no text, no titles. Natural speed, no slow motion, photographic and realistic.
```

What the tool gave: every clip is H.264, 1280x720, 24 frames a second, no sound track (MEASURED with ffprobe). Takes 1, 3 and 4: 12.042 s, 289 frames. Take 2: 8.000 s, 192 frames.

## The takes of the clip

How a take is judged (METHOD 17; the lead's briefs of Dec 5, 2026): a contact image of 15 frames across the clip, full frames at the seconds of the four cues, full-size crops where a hand, a face, a sign or lettering could go wrong, and, for takes 3 and 4, the first frame alone at full size, because it is the film's frame 0. A take fails on warped anatomy, readable lettering that is nonsense, a brand, a real person's likeness, or light that fights the film's sky (`kit/spec/FILM.md`, The sky of the film). It also fails when it does not show the shot of `cut/SHOTS.md`, Shot 1. Motion was judged from frames only; nobody watched a take play.

| Take | Call | Verdict | Why |
| --- | --- | --- | --- |
| 1 | A | Dropped | Right: the light (low gold from behind, deep blue above, the shadow ahead), spots on the jacket from about 2.3 s, rain against the sky from about 4.6 s, the right hand to the jacket pocket at about 6.9 s, whole hands, no brand or face. Wrong, the camera: the clip does not start on the plate. Its first frame stands about 1 m behind the walker, the back fills the frame and hides the street until about 6 s, the head touches the top edge, and from 6 s to 9 s the camera falls back to about 3 m. Frame 0 is not the finished picture of the street. Wrong, lettering, found on a second look on Dec 5 at 12:46 AM: the dark fascia of the shop at the top right carries pale marks shaped like a row of capital letters that are no words. They are faint at 6.5 s and clear from 7.0 s to the end, so they are inside the shot's 9.150 s. The first state of this recipe said no lettering; that was wrong. sha256 `a1969f04ececf61f5480c0f65bc5803ae29b1db0134c20a7844faebd450aaa05`. |
| 2 | D | Dropped | Right: it starts on the plate and holds it, the walker full length and the same size to the end; whole hands; no face. Wrong: (1) the light. From about 2.8 s the low gold sun from behind is gone, a bright lamp flares ahead in the frame and its glare runs over the ground to the camera, the walker's long shadow ahead is gone and the deep blue sky turns grey. That fights the film's sky. (2) Lettering: from about 5 s a hanging shop sign comes into the frame with marks that look like writing and are no words. (3) The jacket turns from dull cloth to shining black leather in about half a second near 2.5 s. (4) The rain is a downpour, not the light rain of the moment. (5) The left hand goes to the left hip, not the right hand to a pocket. sha256 `215cb4f3a881afeb5b812eb318e9b2de528358c1b04bb2dbf1e8c5b18428a2e9`. |
| 3 | E | Dropped, the nearest of the four | Right: the camera is locked off and wide for all 12 s. Frame 0 is the plate: the street as kept, the walker whole from head to shoes, already walking away. The light holds to the last frame (low gold from behind, the shadow ahead, deep blue above). No lettering, sign, brand or face (full-size crops of both shop fronts at 0 s, 6 s and 11.9 s). The first spot lands on the jacket at 2.3 s, rings stand in the nearest puddle by 2.8 s, and rain shows against the sky between 4.6 s and 5.2 s, so the events sit on the cues with the clip laid from its second 0. Hands and legs are whole. None of the five faults the lead names is in it. Wrong: (1) the spots on the jacket are black blots with pale specks in them, a cluster across the upper back from 2.3 s to the end. They read as ink or holes, not as wet cloth. (2) The pocket: at about 6.4 s both hands go to the waist with the elbows out, the fists stand on the hips from about 6.7 s to 7.7 s, which is where the cue `street:pocket` (6.866 s) falls, and by 8.2 s both hands are in the jacket pockets. It is not one hand going to a pocket, and the pose on the cue is not how a person walks. (3) In frame 0 the walker is the plate's size, the head near the top edge and the body about four fifths of the frame's height, not small as the lead asked; he is down to that size at about 5 s. sha256 `92735127992bfe01348c86addbaa18fb023973af4d249c8e2a63dfc404eb4f97`. |
| 4 | F | Dropped | Wrong, the camera's start: the clip does not start on the plate. Frame 0 is the street with no walker in it, only the top of a head at the bottom edge and a shadow on the ground with no body to throw it. The walker rises into the frame from under the camera, the head and back fill the frame from about 0.9 s to 4.3 s, and the whole body is in view only from about 7.7 s. The camera itself does not move. Also wrong: from about 9 s the walker's long shadow ahead is gone and a mirror image of him stands under his feet on the wet stone. Right: the gold light from behind and the deep blue sky hold; the right hand alone goes to the right jacket pocket at about 6.9 s while the left arm swings, so the new words of the pocket worked; no lettering on the right shop front (full-size crops at 0 s, 6 s and 11.9 s; the left side was looked at in the contact image only). The spots are still dark blots with pale specks, so the new words of the spots did not work. sha256 `2680ec6fd2cc362617fd1d923903b08bea93d388c5353706d6ff1ebdaebe6d1a`. |

## Verdict

No take passed in `work.takesPerAsset` (4) takes, so no clip is kept. By `kit/03-METHOD.md`, 17, Named fallback, and `kit/spec/FILM.md`, The street: fallback and proof shot, the shot is told with the phone alone: bars 1 to 4, the phone, dark, against the build's own still street plate in the same light, and the first drops land on its glass on `street:drops`.

Take 3 is the nearest. Its two faults, the blots and the hands on the hips, are faults of the picture's story and not of anatomy, lettering, brand, likeness or light. If the lead reads the rule as those five faults only, take 3 passes, and it lies on `street:open` with `from_s` 0 at natural speed (`tools/animatic.mjs` already lays a `clip`). `street_prover` judged it failed, because a film frame at 3840x2160 would show the blots three times as large as the take does.

What the four clips teach, for whoever tries again with Brandon's word:
- The words that put the events on seconds 2, 4.5 and 7 landed them on the cues in takes 1, 3 and 4.
- A fixed wide camera, said first, held the light and the street in takes 3 and 4.
- `seedance_2_5` takes the picture as a reference. With the same picture it started on it once (take 3) and not twice (takes 1 and 4).
- When the walker's back is seen from a distance, this model draws rain spots as black blots (takes 3 and 4), in both wordings.
- The model that starts on the picture every time, `veo_3_1_fast`, gives 8 s at most and lost the light.

## The fallback's plate: the street without the walker

One asset, one take, kept. Cap: `work.takesPerAsset` (4).

- File: `assets-src/street/Weather App - Street Plate Empty - 1672x941.png`. sha256 `7939d27fb6790b2456a238851ef7d6211ca7ce4771b8a07f94c817ea322cdcfa`. 1672x941, 2,392,695 bytes.
- Tool: the chat's own picture generator (`generate_image`), default model (the tool does not say which), aspect 16:9. Made on Dec 5, 2026, at 12:56 AM Mountain Time.
- Reference passed: the kept plate of the walk, `assets-src/street/Weather App - Street Plate The Walk - 1672x941.png`.
- Why kept (looked at whole, and at full size in the left shop fronts, the far end of the street, the right shop fronts and the stone where the walker stood): it is the same street from the same place, with the walker and the shadow gone. The light is the same: low gold from behind the camera, deep blue rain cloud above the far end. The stone is wet, with the same puddles on the right, and no rain falls. No lettering, sign, logo, brand or face is in it; the far passers-by are small and soft.
- What is new in it and was not in the plate of the walk: the part of the left side that the walker hid, two more shop windows and three planted pots, is the generator's own. The stone where the walker stood is the generator's own too.
- Where it stands: in the rough cut on `street:open`, for the whole of shot 1 (`cut/ANIMATIC.json`, the field `plate`; `npm run animatic`). The fallback's lens, framing and focus: `cut/SHOTS.md`, Shot 1.
- Not done: the plate is 1672x941 and the film's frame is 3840x2160. The dark phone, the drops on its glass and the bow of bar 46 are drawn by the build (`src/film/street/`), not here.

The prompt, word for word:

```text
Image 1 is a photograph of a street at evening. Make the same photograph with one change: the walker in the foreground is gone, and so is the walker's long shadow on the ground. Where the walker and the shadow stood, show what was behind them: the same wet stone paving with its joints and its gold reflections, the same shop front and climbing plant on the left, the same far end of the street. Everything else stays exactly as in image 1: the same buildings, lamps, windows, flowers and puddles, the same camera position, lens and framing, the same low gold evening light from behind the camera, the same deep blue rain cloud above the far end of the street, the same far passers-by, small, soft and far away. The stone is wet from an earlier shower and no rain is falling. No person in the foreground, no shadow of a person on the ground, no readable lettering, no signs with words, no logos, no text. Photographic and realistic.
```

## Rights and terms

UNKNOWN: the output terms of the generators are not logged in this recipe (`kit/06-ASSETS.md`, Terms of the tools, asks for that log in Phase 0).
