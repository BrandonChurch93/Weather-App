# The track: its record

Written by the planner, Dec 4, 2026. This file holds no audio. The build reads it and does not write or change it (`kit/06-ASSETS.md`, Music and sounds).

## The file

- Name: `Weather App - Track - 1m50s.wav`. In the config: `music.file`.
- Where it is: the private repo `BrandonChurch93/Weather-App-Sound` (`repo.soundRepo`), commit 99997b08ab200d1d9a1174d19267e5c226c89004, at the top of the repo. In a working copy of this repo it sits in `audio/private/`, which git ignores.
- Size: 21,135,438 bytes. 48,000 Hz, 16-bit, 2 channels, 5,283,840 frames, 110.08 s. MEASURED.
- sha256: `a3720e1ed92cf27b709d1676287670cd960a4c57e69121d786028416c5e58306`. MEASURED on the file that was committed; equal to `music.sha256` and to `source.sha256` in `cut/MAP.json`.
- Instrumental: no voice and no words were asked for. Whether any can be heard is for the ear, see How it sounds.

## How it was made

- In the planning chat, on his word. Brandon, Dec 4, 2026, 8:00 PM MT: "Sure go ahead and do that. Make the track and share it here in the chat and will review it together."
- The tool: ElevenLabs, Eleven Music, by its API. The call: `POST /v1/music`, `output_format` `pcm_48000`, `model_id` `music_v2_5`, `seed` 20261204, `store_for_inpainting` true.
- One call, Dec 4, 2026, 8:04:32 to 8:04:46 PM MT. One take. No second take was made. The reply's song id is kept in the private repo's `README.md`, not here.
- The file is the reply's samples in a WAV wrapper. Nothing was cut, joined, faded, made louder or quieter, or processed in any other way.
- The request was a plan of 11 sections, written for 105 beats a minute in 4/4 (one bar is 2,285.714 ms). The table gives it as it was sent. It is what was asked for, not what the track does: see the next section.

| Section | Tag | Bars asked | Starts (s) | Length (ms) | Asked for |
| --- | --- | --- | --- | --- | --- |
| 1 | Intro | 1 to 4 | 0.000 | 9143 | instrumental cinematic electronic; 105 BPM; 4/4 time, steady tempo; sparse opening with no drums; warm analog synth pads; glassy bell notes; soft felt piano notes; spacious reverb; premium, futuristic, spacious, hopeful; D major; wide clean mix; great production quality |
| 2 | Intro | 5 to 8 | 9.143 | 9143 | same warm pads and glassy bell motif; soft piano notes; gentle anticipation; a quiet low pulse joins; no drum groove yet; one single clean clap on the very last beat, then a breath of silence; 105 BPM |
| 3 | Groove | 9 to 12 | 18.286 | 9143 | a clean punchy kick and a crisp clap enter on the first beat; steady beat at 105 BPM; warm round sub bass; the glassy bell melody carries on; warm pads; confident and light; great production quality |
| 4 | Build-up | 13 to 16 | 27.429 | 9142 | the kick and clap groove continues; shimmering hi-hats and a bright plucked arpeggio join; energy rising; snare roll and a rising sweep in the last bar, building into the drop; 105 BPM |
| 5 | Drop | 17 to 24 | 36.571 | 18286 | one big bright drop; crash cymbal on the first beat; full wide synth chords; soaring glassy lead melody; punchy kick and clap; deep warm bass; euphoric, uplifting, maximum energy; second phrase lifts again with a crash; 105 BPM |
| 6 | Breakdown | 25 to 28 | 54.857 | 9143 | calmer breakdown; all drums drop out on the first beat; one soft low sub note on the first beat; sustained warm pads; sparse glassy bell notes and felt piano; intimate, quiet, wide; 105 BPM |
| 7 | Breakdown | 29 to 30 | 64.000 | 4571 | one huge isolated cinematic impact hit on the first beat; long reverb tail; near silence after the hit; a reversed cymbal swell rising through the last bar into the next section |
| 8 | Final Build | 31 to 36 | 68.571 | 13715 | final build; strong single drum hits, one on the first beat of every bar, with space between them; big cinematic kick and clap hits; bass and pads swelling under the hits; the bell motif returns; tension and brightness rising; 105 BPM |
| 9 | Final Build | 37 to 38 | 82.286 | 4571 | a fast run of accented hits on every half beat; snare roll accelerating; rising sweep peaking; full stop of silence on the very last half beat |
| 10 | Reprise | 39 to 42 | 86.857 | 9143 | the bright theme of the drop returns once more for a last lift; crash cymbal on the first beat; full wide synth chords and the soaring glassy lead; punchy kick and clap; deep warm bass; triumphant and hopeful; 105 BPM |
| 11 | Outro | 43 on, to the end | 96.000 | 14000 | one last big kick on the first beat with a warm resolved major chord; all drums stop after that hit; the chord rings out; one single glassy bell note two bars later; slow natural decay to silence; warm, resolved, hopeful ending |

- Asked to stay out, on every section or on some: vocals; lyrics; choir; voices; vocal chops; spoken word; tempo changes; distortion; lo-fi; dark; aggressive; drums; kick; percussion; bass drop; drum groove; dubstep growl; harsh lead; clap; hi-hats; build-up; abrupt ending.
- Every section was sent with `context_adherence` high.

## What the take did with the request

MEASURED by the planner on the samples, Dec 4, 2026. The times the film stands on are in `cut/MAP.json`; where a time here and the map differ, the map holds.

- It kept the tempo, the length (110.08 s for the 110 asked) and every change of state that fell on a section line: no drums in bars 1 to 8, the beat in at bar 9, a roll with no kick in bar 16, the drop at bar 17, the drums out at bar 25, one hit at bar 29.
- It did not place single events inside a section. There is no clap on the last beat of bar 8 (a soft note stands there), the one hit of bar 29 has no low boom, and no reversed swell runs through bar 30.
- From bar 31 on it went its own way. Bars 31 and 32 are near silence and then a riser. The full beat returns at bar 33 and runs through bar 45; bar 40 is set apart, with its kick off the beat. The single hits asked for in section 8 are not there, nor the fast run and the full stop asked for in section 9.
- The ending is late against the request. The last kick is on the first beat of bar 46, the last note a little after it, and the ring-out runs to the end of the file. There is no separate bell note.
- So the film is cut to the track as it is, by the map and the cue sheet (`cut/cues.json`, `kit/spec/FILM.md`), and never to this table.

## Measured

- Length 110.08 s.
- Loudness -12.1 LUFS, integrated. True peak -0.6 dBTP. No sample at full scale. The mix asks `audio.loudnessLufs` -14 and `audio.truePeakDb` -1.0, so the mix's one gain turns the track down by about 2 dB (`kit/03-METHOD.md`, Sound and music).
- Tempo 105 beats a minute, constant. A straight grid fitted on 68 snare hits gives 104.9986, with 0.81 ms RMS and 2.95 ms at worst.
- Bar 1 beat 1 is 0.009 s after the start of the file. 46 bars, then the ring-out.
- The map's own `source.sample_rate` of 44,100 and its `samples` are the rate the beat-sync tool reads every file at. They are not the file's rate, which is 48,000.
- Of the map's four proofs, three pass. The fourth, the agreement of two beat trackers, fails and is left failing: they read 106.0 and 107.2. The grid does not come from them (`cut/MAP.json`, notes).

## Credits

- 1,512 ElevenLabs credits. MEASURED on the account's usage report for the hour of the call (Music, credits): 1,512.0, and 0 in the two hours before. The account is shared, so this is the most the call can have cost. The reply carried no cost figure.
- The cap for the track was 10,000 credits. The number was the planner's; his go is the line under How it was made. Total used: 1,512. No further call is planned.
- The build chat's own budget is `elevenlabs.cap` 0. It makes no music and no generated sound.

## How it sounds

- His judgment, and the only one there is. Brandon, Dec 4, 2026, 9:41 PM MT: "This song is perfect! My only worry is it is a bit long, a minute and 50 seconds is pretty long for a showcase, though I’m not opposed to it. I just don’t want the demo showcase to be repetitive or boring. Period. What do you think?"
- With that the take is the film's track, whole and unchanged. The length he speaks of is settled in `kit/spec/FILM.md`, What Brandon said.
- Listening by a model: UNKNOWN. No model has heard this track. Everything above the line of his judgment was read from the samples.

## Terms

- STATED, read Dec 4, 2026: ElevenLabs' music terms, https://elevenlabs.io/music-terms. What they say and how the track is logged is in `kit/06-ASSETS.md`, Music and sounds. The builder raises no licence question about the track.
