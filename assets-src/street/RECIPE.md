# The street: recipe

The record of the generated pictures of the film's street (`kit/06-ASSETS.md`, Recipes; `kit/03-METHOD.md`, 17. The film machinery, the street by route B). Generated video is used for the street shots only, by Brandon's permission 2 (`AGENTS.md`): "You may use generated video for the street shots only." Nothing of the app is in any of these pictures.

Made by `street_prover` on Saturday, December 5, 2026, between 12:09 AM and 12:50 AM Mountain Time, as the proof shot of Phase 1 (`kit/08-BUILD-ORDER.md`).

## The asset

One asset: the walk, the clip of shot 1 (`street:open` 1.1 to the cut on `home:phone` 5.1, film frames 0 to 548, 9.150 s; `cut/SHOTS.md`, Shot 1). It is made in two steps, as METHOD 17 says: a starting still (the plate), then the clip started from it.

Caps: `work.takesPerAsset` (4) takes of the clip; `film.street.maxClips` (3) kept clips for the whole film. Cost: UNKNOWN. The generator reports no cost for a call.

## Files

| File | What | Kept |
| --- | --- | --- |
| `assets-src/street/Weather App - Street Plate The Walk - 1672x941.png` | The starting still, plate take 1. sha256 `ef4dfe7f5fc691ef927529f904c377a3766cbbf7dd09e47c22a23f0776c8add8` | Yes, committed |
| (none) | The clip of the walk | No take passed, so no clip is kept and none is committed |
| `out/work/street/` | Every take as the generator gave it, and the contact images | No, never committed |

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

- Tool: the chat's own video generator (`generate_video`). Takes 1 to 3: model `seedance_2_5` (Seedance 2.5), 16:9, 720p, length 12 s, `audio: false` (silent: the film's only sound is the track). Take 4: see below.
- Takes 1 to 3. Why this model and length: the shot is 9.150 s and a clip is laid at natural speed by nearest frame (METHOD 17, Measure in Phase 0, e), so the clip must be longer than the shot. Of the models that can be asked for silence, only this one gives more than 8 s. Chosen.
- No sound was generated in any take.
- Starting still: the plate above, passed as the one picture.
- What the tool gave for take 1: H.264, 1280x720, 24 frames a second, 12.042 s, 289 frames, no sound track (MEASURED with ffprobe on take 1).

The prompt of take 1, word for word:

```text
One continuous shot in real time, no cuts, starting exactly from this still. The camera follows the walker from behind at walking pace, staying 2.5 metres behind at shoulder height, 35 mm lens, steady as on a gimbal: no shake, no zoom, no pan, no change of angle or height. The walker keeps walking straight ahead down the street at an easy, even pace with a natural stride and natural arm swing, never turns round, and the face is never seen.

0 to 2 seconds: no rain is falling; the stone is wet from an earlier shower.
From 2 seconds: the first few raindrops land. Single drops make small rings in the puddles and dark spots on the shoulders of the walker's jacket.
From 4.5 seconds: a light steady rain comes on. Fine rain falls through the gold light, rings spread in every puddle, the reflections of the lamps and windows slide on the wet stone as the camera moves, and the shoulders of the jacket darken with rain.
At 7 seconds: the walker's right hand goes into the right pocket of the jacket and stays there while the walker walks on. No phone or other object is seen.

The light stays the same for the whole shot: low gold evening sun from behind the camera, the walker's long shadow falling ahead on the ground, deep blue rain cloud above the far end of the street. No rainbow, no lightning, no sun in the frame, no lens flare. The far passers-by stay far away and out of focus and nobody comes near the camera. No readable lettering, no signs with words, no logos, no umbrella, no text, no titles. Natural speed, no slow motion, photographic and realistic.
```

The prompt of takes 2 and 3, word for word (the first two paragraphs are new: take 1 did not hold the plate's framing):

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

The prompt of take 4, word for word (model `veo_3_1_fast`, Veo 3.1 Fast, 16:9, length 8 s, `audio: false`, the same plate as its first frame):

```text
One continuous shot in real time, no cuts, starting exactly on this frame and keeping its framing: the walker stays full length from head to shoes in the frame, a little left of centre, the same size from the first frame to the last. The camera follows from behind at walking pace, 2.5 metres behind at shoulder height, 35 mm lens, steady as on a gimbal: no shake, no zoom, no pan, no change of angle or height, never closer to the walker and never farther. The walker keeps walking straight ahead down the street at an easy, even pace with a natural stride and natural arm swing, never turns round, and the face is never seen. The same street slides past on both sides.

The order of what happens:
0 to 2 seconds: no rain is falling; the stone is wet from an earlier shower.
At 2 seconds: the first few raindrops land. Single drops make small rings in the puddles ahead of the walker and dark spots on the shoulders of the jacket.
At 4 seconds: a light steady rain comes on. Fine rain falls through the gold light, rings spread in every puddle, the reflections of the lamps and windows slide on the wet stone, and the shoulders of the jacket darken with rain.
At 6 seconds: the walker's right hand goes into the right pocket of the jacket and stays there while the walker walks on to the end of the shot. No phone or other object is seen.

The light stays the same for the whole shot: low gold evening sun from behind the camera, the walker's long shadow falling ahead on the ground, deep blue rain cloud above the far end of the street. No rainbow, no lightning, no sun in the frame, no lens flare. The far passers-by stay far away and out of focus and nobody comes near the camera. No readable lettering, no signs with words, no logos, no umbrella, no text, no titles. Natural speed, no slow motion, photographic and realistic.
```

Why take 4 changed model and length: `seedance_2_5` gave no clip twice running, and take 1 showed that it treats the plate as a reference and not as the first frame. Veo starts on the picture it is given. Its longest clip is 8 s, so its prompt puts the events on seconds 2, 4 and 6: at 87.5% of natural speed 2 s of clip fill one bar of the track (2.2857 s), and the 8 s fill the four bars. Chosen, and it is a difference from METHOD 17 (Measure in Phase 0, e), which lays a clip at natural speed.

What the tool gave for take 4: H.264, 1280x720, 24 frames a second, 8.000 s, 192 frames, no sound track (MEASURED with ffprobe).

## The takes of the clip

How a take is judged (METHOD 17; the lead's brief of Dec 5, 2026): a contact image of 15 frames across the clip, full frames at the seconds of the four cues, and full-size crops where a hand, a face, a sign or lettering could go wrong. A take fails on warped anatomy, readable lettering that is nonsense, a brand, a real person's likeness, or light that fights the film's sky (`kit/spec/FILM.md`, The sky of the film). It also fails when it does not show the shot of `cut/SHOTS.md`, Shot 1. Motion was judged from frames only; nobody watched a take play.

| Take | Model | Made (MT) | Verdict | Why |
| --- | --- | --- | --- | --- |
| 1 | `seedance_2_5`, 12 s | 12:11 AM to 12:14 AM | Dropped | Right: the light (low gold from behind, deep blue above, the shadow ahead), spots on the jacket from about 2.3 s, rain against the sky from about 4.6 s, the right hand to the jacket pocket at about 6.9 s, whole hands, no lettering, brand or face. Wrong, the camera: the clip does not start on the plate. Its first frame stands about 1 m behind the walker, the back fills the frame and hides the street until about 6 s, the head touches the top edge, and from 6 s to 9 s the camera falls back to about 3 m. Frame 0 is not the finished picture of the street, and the puddles where the first drops should be seen are hidden. sha256 `a1969f04ececf61f5480c0f65bc5803ae29b1db0134c20a7844faebd450aaa05`. |
| 2 | `seedance_2_5`, 12 s | 12:15 AM to 12:21 AM | No clip | The generator timed out after about 5.5 minutes and gave no file. Counted as a take. |
| 3 | `seedance_2_5`, 12 s | 12:21 AM to 12:27 AM | No clip | The same prompt as take 2; the generator timed out again and gave no file. Counted as a take. |
| 4 | `veo_3_1_fast`, 8 s | 12:27 AM to 12:29 AM | Dropped | Right: it starts on the plate and holds it, the walker full length and the same size to the end; whole hands; no face. Wrong: (1) the light. From about 2.8 s the low gold sun from behind is gone, a bright lamp flares ahead in the frame and its glare runs over the ground to the camera, the walker's long shadow ahead is gone and the deep blue sky turns grey. That fights the film's sky. (2) Lettering: from about 5 s a hanging shop sign comes into the frame with marks that look like writing and are no words. (3) The jacket turns from dull cloth to shining black leather in about half a second near 2.5 s. (4) The rain is a downpour, not the light rain of the moment. (5) The left hand goes to the left hip, not the right hand to a pocket. sha256 `215cb4f3a881afeb5b812eb318e9b2de528358c1b04bb2dbf1e8c5b18428a2e9`. |

## Verdict

No take passed in `work.takesPerAsset` (4) takes, so no clip is kept. By `kit/03-METHOD.md`, 17, Named fallback, and `kit/spec/FILM.md`, The street: fallback and proof shot, the shot is told with the phone alone: bars 1 to 4, the phone, dark, against the build's own still street plate in the same light, and the first drops land on its glass on `street:drops`.

What the two clips teach, for whoever tries again with Brandon's word: one model held the light, the rain and the pocket and lost the framing; the other held the framing and lost the light. Neither failed on anatomy. A model that both starts on the plate and can be asked for silence gives 8 s at most, and the shot is 9.150 s.

## The fallback's still plate, as far as it is staged

- The kept plate above is in the light the fallback asks for and stands in the rough cut on `street:open` (`cut/ANIMATIC.json`, the field `plate`; `npm run animatic`).
- Not done: the walker is still in the plate, and the fallback has no walker. A plate of the same street with no walker is one more picture (an edit of this plate), not made here because this piece was capped at one asset.
- Not done: the plate is 1672x941 and the film's frame is 3840x2160; the dark phone, the drops on its glass and the bow of bar 46 are drawn by the build (`src/film/street/`), not here.

## Rights and terms

UNKNOWN: the output terms of the two generators are not logged in this recipe (`kit/06-ASSETS.md`, Terms of the tools, asks for that log in Phase 0).
