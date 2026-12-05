# The map of the track: its proof

Written by `npm run audiomap` (Dec 4, 2026, 11:42 PM MT). This file holds no audio. Every number here was printed by the command: MEASURED.

Result: PROVEN: cut/MAP.json is the map of this file and is left as it is.

## The file

- `music.file`: `audio/private/Weather App - Track - 1m50s.wav` (in the private sound repo; git ignores it here).
- sha256 `a3720e1ed92cf27b709d1676287670cd960a4c57e69121d786028416c5e58306`, 21,135,438 bytes.
- 110.08 s, 48,000 Hz, 2 channels, 16 bit, 5,283,840 frames.

## Tempo and bars, measured beside the map

| | Measured here | The map |
| --- | --- | --- |
| Tempo found without the map | 104.999 BPM | 105 BPM |
| Tempo of the fitted line | 104.9986 BPM on 68 onsets, 0.81 ms RMS, 2.95 ms at worst | 104.9986 BPM (the map's own fit) |
| Bars | 46 | 46 |
| Eighth notes read the same | 368 of 368 | all 368 are the map's |
| Length | 110.08 s | 110.08 s |

## The checks

| Check | Result | Numbers |
| --- | --- | --- |
| `file-sha256` | pass | the file a3720e1ed92cf27b709d1676287670cd960a4c57e69121d786028416c5e58306; music.sha256 a3720e1ed92cf27b709d1676287670cd960a4c57e69121d786028416c5e58306; the map's source.sha256 a3720e1ed92cf27b709d1676287670cd960a4c57e69121d786028416c5e58306 |
| `file-bytes` | pass | 21135438 bytes; the map has 21135438 |
| `file-format` | note | 110.08 s, 48000 Hz, 2 channels, 16 bit, 5283840 frames |
| `file-length` | pass | 110.0800 s; the map has 110.08 s |
| `map-schema` | pass | schema beat-sync/map 1, 46 bars, 4 beats and 8 cells a bar |
| `map-bars-numbered` | pass | bars run 1 to 46 with none missing or twice |
| `map-bars-rising` | pass | bar times rise; bar 1 at 0.009300 s against grid.bar1_s 0.009300 s |
| `map-constant-grid` | pass | constant tempo: every bar time is bar 1 plus whole bars of 2.285716 s, worst difference 0.0000 ms |
| `map-tempo-meter` | pass | 105 BPM gives a beat of 0.571429 s; the map has 0.571429 s and a bar of 2.285716 s |
| `map-cells` | pass | every bar has 8 cells of K k S X h or a dot |
| `map-beats` | pass | 46 of 46 bars carry 4 beat times; worst difference from an even share of the bar 0.0000 ms |
| `map-energy` | pass | 368 energy values for 46 bars of 8 cells (368) |
| `map-closes` | pass | pickup 0.0093 s plus 46 bars plus tail 4.928 s is 110.080 s; the file is 110.08 s; the bars end at 105.152 s |
| `map-sections` | pass | the sections cover bars 1 to 46 once each and the tail runs 105.152 to 110.08 s |
| `map-events` | pass | 9 events, each on a bar and beat the map has |
| `map-names-track` | pass | source.sha256 a3720e1ed92c against music.sha256 a3720e1ed92c |
| `map-holds-film` | pass | the film's body is 110 s: the bars end at 105.152 s and the file runs to 110.08 s |
| `decode` | note | 4854528 mono samples at 44100 Hz, 110.0800 s (ffmpeg, as the skill decodes); the map has 4854528 samples |
| `tempo-own` | pass | found without the map 104.999 BPM; the map has 105 BPM; difference -0.001% (limit 0.5%) |
| `grid-fit` | pass | a line through 68 sharp onsets (0 dropped) gives 104.9986 BPM, 0.81 ms RMS, 2.95 ms at worst, drift +0.47 ms (limits 5 ms RMS, 3 ms drift); the map's own fit: 104.9986 BPM, 0.81 ms RMS, 2.95 ms at worst on 68 onsets |
| `tempo-fit` | pass | fitted 104.9986 BPM against the map's 105: -1.49 ms over the file's 110.08 s (limit 5 ms) |
| `grid-map` | pass | the 68 onsets against the map's beats: median -0.09 ms, 0.90 ms RMS round it, 3.51 ms at worst, drift +1.23 ms (limits 5 ms median, 5 ms RMS, 10 ms worst, 3 ms drift) |
| `grid-origin` | note | the fitted line puts an eighth note at 0.0086 s; the map's bar 1 is at 0.0093 s; -0.75 ms apart |
| `hits-reference` | pass | the loudest 8 ms of each band, in dB: sub -6.774 (map -6.774), mid -9.991 (map -9.991), hi -20.875 (map -20.875); worst difference 0.000 dB (limit 0.5) |
| `hits-redetected` | pass | 368 of 368 eighth notes read the same as the map, 46 of 46 bars whole; 0 differ on a thin margin (under 1 dB), 0 differ otherwise (limit 0) |
| `bar-count` | pass | the last bar in which a hit starts is bar 46; the map has 46 bars |
| `bar-count-closes` | pass | bar 1 at 0.0093 s plus 46 bars ends at 105.152 s; the tail is 4.928 s; the file is 110.0800 s and the map says 110.08 s |
| `first-loud-sample` | note | the first mono sample over 0.1 of full scale is 552; the map has 552 |
| `landmarks` | pass | 11 of 11 landmarks have their attack within 5 ms of the grid and within 5 ms of the map's own reading: 8.4 -0.2 ms (map +0.0; 2 to 8 kHz), level step +0.2 dB (map +0.6); 9.1 +1.9 ms (map +4.7; 2 to 8 kHz), level step +9.3 dB (map +9.5); 16.1 +0.5 ms (map +0.4; 2 to 8 kHz), level step -0.1 dB (map +0.4); 17.1 +0.5 ms (map +1.8; 2 to 8 kHz), level step +5.3 dB (map +6.2); 25.1 +0.8 ms (map +1.8; 2 to 8 kHz), level step +3.3 dB (map +3.9); 29.1 +1.5 ms (map +3.3; 300 Hz to 3 kHz), level step +10.0 dB (map +10.6); 33.1 +0.1 ms (map +0.3; 2 to 8 kHz), level step +22.0 dB (map +22.1); 40.1 +0.8 ms (map +3.2; 2 to 8 kHz), level step +1.9 dB (map +2.0); 41.1 -0.3 ms (map +0.3; 2 to 8 kHz), level step +4.6 dB (map +5.1); 46.1 -0.3 ms (map +0.3; 2 to 8 kHz), level step +2.1 dB (map +2.6); 46.2+ +2.8 ms (map +2.3; 300 Hz to 3 kHz), level step -1.8 dB (map -1.4) |
| `bar-lines` | pass | at 4 of 5 changes of section the largest step in level within two beats is on the map's bar line (one may differ): 9.1 9.3 dB on the line, next largest 6.1 dB; 17.1 5.3 dB on the line, next largest 3.3 dB; 25.1 3.3 dB on the line, next largest 4.1 dB (+1 beat); 29.1 10.0 dB on the line, next largest 3.4 dB; 33.1 22.0 dB on the line, next largest 5.7 dB |
| `tail` | pass | the ring-out in half seconds from 104.0 s: worst difference from the map 0.0 dB above -70 dB (limit 1.5); at 106.0 s -41.7 dB |
| `left-off` | pass | what the film leaves off, 110 s to 110.08 s, is at -93.7 dB (limit -60 dB) |
| `map-gate-trackers` | note | the map's own gate tracker_agreement is False ({'librosa': 106.045, 'essentia': 107.198}); it is left as the map has it: the grid comes from the fit, and tempo-own above stands where the two trackers stood |
| `by-ear` | note | click_track_by_ear is UNKNOWN: nobody in the build can hear. What would test it: a person listening to a click laid on the map's beats at the start, the middle and the end |

## How to read it

- Way 1, the grid (`tempo-own`, `grid-fit`, `tempo-fit`, `grid-map`): a tempo found from the file alone, a straight line fitted through the sharpest onsets, and the same onsets against the map's own beat times.
- Way 2, the hits (`hits-reference`, `hits-redetected`, `bar-count`, `bar-count-closes`, `landmarks`, `bar-lines`, `tail`, `left-off`): what starts on every eighth note, read with the map's own thresholds, against the map's cells; the bar count; the places the film stands on.
- The `map-` checks need no file: they are the map against itself and against the config.
- A `note` is a number given for the record and is neither a pass nor a fail.
- The limits are in `tools/audiomap.py`, `LIMITS`, each with where it comes from.
