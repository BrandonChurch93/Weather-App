# Weather App: film plan (draft 1)

Written December 3, 2026, 11:14 PM MT by the API Projects Manager, from Brandon's words of 10:50 PM. The state of the pictures was added December 4, 8:01 AM. This is a draft for him to change. Nothing in it is approved, no video has been made and nothing has been spent. When it is settled it becomes the film part of the Weather App master plan.

Labels used: MEASURED (checked here), STATED (a guide or source says so, not tested here), UNKNOWN (not tested, with what would test it).

## Brandon's words

"I think I have a plan for the showcase video. Be nice to go ahead and start preparing for this as well. [...] First for the video I'm thinking the prompt is something that lies kinda into a frustration. Perplexity……… please make me my own weather app. Video will be somebody walking down the street. Then they pull their phone up. The screen looks pretty much like a Modern phone screen with apps one of the apps will be are created app pretty much like a PWA if you think about it, then they click on it while holding the phone up and they could scroll through some of the pages and we switch to the desktop view, we can switch between the desktop and different viewport. It's like iPad and mobile throughout, but then we can zoom in on the various 3-D and showing off all the beautiful animations and we would sync the whole thing to music that I would pick out beforehand."

Added December 4, 2026, 12:56 PM MT, after he saw the picture of the three devices: "I really like that scene that you showed where it was like the three devices sitting on a desk. I definitely want that in the video showcase." So the desk with the desktop monitor, the iPad and the iPhone is a shot of the film, by his word. Where it sits is in part 5 below.

How I read it:

- The prompt carries a frustration (I read "lies kinda into" as "ties into"). The long row of dots is the sigh.
- The film is his usual two cuts: the prompt typed first, then the film. The film opens on the street.
- The phone is the first place the viewer meets the app, so the phone layout has to be as strong as the desktop one.
- Three sizes of the app appear all the way through: phone, tablet (iPad) and desktop.
- The peak of the film is the close-ups of the 3D weather.
- The track is his pick and comes first. Every cut is placed on the music.

## The film in one paragraph

Evening on a city street. The sun is low behind a walker and a light rain starts that nobody warned them about. That is the frustration, and the prompt is its answer. They raise their phone: an ordinary home screen, and among the apps, their own. They tap it. The screen fills with the very evening they are standing in: the rain, the low sun, and a line that says `Rainbow in the eastern sky.` They scroll and swipe through it. Then the picture leaves the hand. The phone-shaped pane of glass widens to a tablet and then to the whole frame, and the app rearranges itself without the weather missing a beat. We tour it: the hours dragged into night, Monday's thunderstorm, the week, the country in cast glass, a storm seen from the ground. The interface falls away and the camera goes in close on the glass and the weather, one kind after another, on the hits of the music. Then it pulls back out to the phone, the hand lowers it, and the rainbow is standing over the street where the app said it would be.

Why that ending: it makes the app's own feature the point of the story, and it is true to the sky. At the app's fixed moment (Denver, Thursday, June 18, 7:42 PM) the sun is 7.5 degrees up in the west-northwest, azimuth 294 (MEASURED, computed here with the ephem library). A rainbow stands opposite the sun, so its middle is at azimuth 114, east-southeast, and its top is about 34 degrees up. Downtown Denver's numbered streets run northwest to southeast, with Union Station at the foot of 17th Street (STATED: https://www.denvertourism.org/denver-attractions-map/ and https://en.wikipedia.org/wiki/Street_system_of_Denver), on a grid turned almost exactly 45 degrees (STATED: https://denverinfill.com/2008/09/north-by-northwest.html). So someone walking down 17th Street away from the station has the low sun behind the right shoulder and the bow ahead, a little left of the line of the street.

## The film, part by part

Shares are a first guess at how much of the film each part takes. They become bars and beats when the track is mapped; nothing is timed in seconds before that.

| Part | What we see | What the app is doing | Made how | Share |
|---|---|---|---|---|
| 0. The prompt (With Prompt cut only) | The Perplexity screen. `Perplexity……… please make me my own weather app` is typed, the dots landing one by one, then Send and a short build screen | Nothing yet | His prompt opener (the synthetic query typing method). 47 characters: about 2 seconds at his usual 25 characters a second (MEASURED count), plus the half-second hold and a 3 to 7 second build screen (STATED, film-finish) | Before the music |
| 1. The street | Wet pavement, low gold light from behind, the first drops. A walker seen from behind and in details: shoes, a sleeve, a look up at the sky. A hand goes to a pocket | Nothing yet | Street footage (see "The street: three ways") | 10% |
| 2. The home screen | The phone comes up. Behind it the street is out of focus. An ordinary home screen with ordinary apps, and one that is not ordinary: a glass cloud on deep blue, labelled `Weather`. A finger taps it | The installed app's icon | The phone and its screen drawn by the build; the home screen is our own drawing, with no real company's icons | 6% |
| 3. It opens | The icon swells to fill the screen. The glass cloud forms, the rain starts to fall from it, the bow comes up. `64°`, `Light rain`, `Sun breaking through. Rainbow in the eastern sky.` | The opening animation and the Now screen, phone layout | The real app, live on the phone's screen | 6% |
| 4. In the hand | A finger scrolls: the hours, the week, the instruments. Then swipes sideways through saved places, and each place is another sky and another object: sun in Nampa, cloud in Seattle, fog in San Francisco, a thunderstorm in Chicago, night in New York | Phone layout: scroll down the Now screen, swipe between places | The real app, live on the phone's screen | 14% |
| 5. Leaving the hand | The camera pushes into the screen until the screen is the frame. The phone-shaped pane widens to a tablet, then to the full frame. The parts of the interface slide to their new places while the rain keeps falling | The same app in three sizes, moving between them without a jump. Then the three devices sitting on a desk, the desktop monitor, the iPad and the iPhone, all showing the same moment (his word, December 4: "I definitely want that in the video showcase") | The real app on the film's own stage page; the desk scene as pictured in `Weather App - Film Still Three Screens`, with the real app live on the three screens | 10% |
| 6. The tour | Desktop: the hours are dragged and evening runs into night, the cloud becomes the moon. Monday's thunderstorm. The week. The country in cast glass with a storm line and the edge of night crossing it. A tap on a warning and the fall down to the storm itself. Some of these are shown on the tablet and the phone, so the three sizes keep coming back | Now, the day ahead, Week, Map, Storm, Places | The real app | 22% |
| 7. Close-ups | The interface is gone. The camera is a hand's width from the glass: rain beading and running, bubbles inside the glass, lightning lighting the storm cloud from inside, snow, the sun's rays throwing light on the water, the colours of the bow through the glass | Every kind of weather as a living object, drawn at its best | The real app with its film camera | 22% |
| 8. The return | The camera pulls back, the pane narrows to the phone, the hand lowers it. The rainbow stands over the street. Hold | Now screen, then nothing | The phone shot again, then street footage | 10% |

## What the film asks of the app

These go into the master plan as things the build must have. Without them the film above cannot be shot.

1. A real installable app (a PWA): its own icon, name and opening screen, and it opens full screen with no browser bar. The film's claim is then true: it can be added to a real home screen.
2. An app icon that reads at home-screen size: the glass cloud on the deep sky. A 2048x2048 picture comes from the picture rounds.
3. An opening animation: icon, then the object forming, then the Now screen.
4. Three layouts from one app: phone, tablet and desktop. The app lays itself out from the size of its own frame, not the size of the browser window, and slides between layouts instead of jumping. This is what lets one shot go from phone to tablet to desktop.
5. On the phone: scroll down the Now screen, and swipe sideways between saved places.
6. All the screens: Now, the day ahead (dragging the hours), Week, Map, Storm, Places.
7. Every kind of weather as a full-size living object that holds up when the camera is close: sun, clear night, partly cloudy, cloud, rain, thunderstorm, snow, fog, wind, rainbow.
8. A film mode his 4K Recorder can drive. The page exposes `window.drawn` with `ready`, `info()` and `frame(n)`; every moving thing is set from the frame number; nothing reads the clock; anything random has a seed (STATED, the recorder notes in his film-finish skill). The recorder's default is 3840x2160 at 60 frames a second (STATED, same notes).
9. A film day: one fixed set of weather answers in the same shape the real sources give, so the film shows the same weather on every render. The film shows this arranged day; the app itself runs on live data.
10. Touch playback: a written list of taps, scrolls and swipes that the film mode plays back exactly.
11. A film stage: pages that exist only for the film. The home screen. The phone held up. The pane that changes size. My proposal for the pane, his to judge when pictured: the whole frame is the app's sky, seen through frosted glass, and the app lives in a clear pane cut in it; changing the size of the clear pane is the switch between phone, tablet and desktop, and at desktop the pane is the whole frame.
12. Timing from the music map: every cue is written as a bar and a beat and read through his beat-sync loader (`beatmap.js`), never as seconds.
13. A cheap preview tier, so drafts can be watched at low resolution before any 4K frame is drawn.

## The street: three ways to make it

Facts about the video tool here (all STATED by its guide in this workspace; nothing generated or tested):

| Model | Clip lengths | Size | Starting pictures |
|---|---|---|---|
| Veo 3.1 and Veo 3.1 Fast | 4, 6 or 8 seconds | Not selectable | One starting frame |
| Seedance 2.0 | 4 to 12 seconds | 720p, or 1080p on request, 16:9 only | One starting frame |
| Seedance 2.5 | 4 to 30 seconds | 720p, or 1080p on request | Up to 30 reference pictures |
| MiniMax H3 | 6, 8 or 12 seconds | 2K | A first frame, and a last frame if wanted |

Video is billed for each second made, and the guide asks for a yes before more than one clip. I cannot predict the credit cost. The frame rate of a generated clip is UNKNOWN until one is measured.

| Route | What it is | Good | Weak |
|---|---|---|---|
| A. Generated footage all the way | Every street and phone shot is generated video, and the real app is laid onto the phone's screen afterwards | A real-looking person and a real-looking hand | No clip is larger than 2K, so it is softer than the app's own 4K frames. The finger has to tap and swipe exactly where the app needs it; a video model will not do that on command, so the app would have to follow the footage. Many takes |
| B. Mixed (my recommendation) | Generated video only where no screen is read: the walk (part 1) and the last look at the rainbow (part 8), started from still frames made in the picture rounds so the look is ours. The phone shots (parts 2 to 4) are drawn by the build: a drawn phone with the real app live on its screen, hands as still photographs in layers that move only as a rigid hand moves, and the generated street out of focus behind | The screen is the real app at full sharpness, the taps land exactly, the camera can push into the screen with no cut, and softness in the generated footage hides in the blur | UNKNOWN whether a still hand in layers passes as real in motion at 4K. It needs a short proof shot before anything else is built |
| C. Drawn all the way | The street, the walker and the hand are a 3D scene drawn by the build | Full control, full 4K, one unbroken camera move from street to screen | A believable person drawn in a browser is the hardest thing in the whole project, and it is not what the app is about |

If the proof shot for route B fails his eye, the fallback keeps route B and frames the phone so tightly that no hand is in the picture; a touch is shown as a ripple of light in the glass.

## Music and timing

- The track is Brandon's pick and comes before the build. I need the audio file itself; a link is not the file (STATED, his beat-sync skill).
- When it arrives I map it here: tempo, bars, sections and every detected hit, with the checks beat-sync runs. He gets the map picture and a click track to hear, because a model cannot hear and one check stays UNKNOWN until a person listens.
- The film's length is the track's length unless he names another. If it does not fit, whole bars are repeated or dropped and he hears the joins. The track is never stretched.
- The cue sheet is then written in bars and beats and checked against the map by the linter, and goes into the master plan.

First intentions, to be fitted to the real track (his cutting rules: the biggest musical event gets the biggest change on screen; scenes change on phrase boundaries, shots on downbeats, actions on the snare):

- The strongest event of the track: the pane widening to the full frame at the end of part 5, the first time the weather fills the whole picture.
- The first section change: the app opening on the phone (part 3).
- A calm section: the map, one slow move across the country.
- The build and the return: the close-ups (part 7), with the single one-bar run of fast cuts spent on the lightning.
- A muted beat, if the track has one: the lightning cutting to dark.
- The last bar: the rainbow over the street, held.
- Taps, scroll stops and swipes land on the snare.

## Sound

- Music only is the working plan. There is no voice, so there are no captions.
- Rain, a first drop on glass, thunder under the lightning and footsteps would add to the street and the close-ups. Any generated sound waits for his credit number for this project; not one test call is made before it (STATED, his film-sound skill).
- Music and any effects stay in separate files and are joined to the finished silent picture, so a sound change never forces a new render. How a mix sounds is UNKNOWN until he listens.

## Finishing

- Two cuts, named `Weather App - With Prompt - 3840x2160.mp4` and `Weather App - Without Prompt - 3840x2160.mp4` if he chooses 4K. The second is trimmed from the first and never rendered again. The music starts on the first frame after the prompt, so both cuts begin on the track's first bar (STATED, his film-finish skill).
- The resolution question is asked once before the full render; his usual answer is 4K.
- The order of work for the film inside the build: the map, the cue sheet, a low-resolution cut of the whole film in stills with the music for him to watch, the proof shot of the phone in the hand, then the build, previews, and the full render frame by frame.
- How long the close-ups take to draw at 4K is UNKNOWN until the recorder's check runs on the built scene. His skill notes that cloud machines have no graphics card and offers his Mac for long renders.

## What the picture rounds still owe the film

1. The phone and tablet versions of the layout he picks, shown side by side with the desktop one, so the switch between them can be judged.
2. The app icon, large and at home-screen size.
3. The home screen with the icon on it.
4. Three still frames of the street: the walk, the phone raised, the rainbow over the street. They are the storyboard, and they can be the starting frames for the footage.
5. The frosted pane, pictured once.
6. A close-up that holds (the round 4 image H2 is the first try).

## Where the pictures stand (December 4, 8:01 AM)

Added after the overnight picture rounds. Still a draft: nothing here is approved and no video has been made.

1. Phone and tablet beside the desktop: done for all three directions, nine screens of the same moment. MEASURED: they are on the sheet `Weather App - Three Directions Side by Side`.
2. The app icon: two candidates, `Cloud` and `Cloud and rainbow`, shown large and at home-screen sizes on the sheet `Weather App - Map, Places, Other Pages and App Icon`.
3. The home screen with the icon on it: made. Dark glass icons with no labels, generated over a flat guide, and the app icon set among them as the one thing in colour (`layouts/out/home-phone-n38_2.png`, 1179x2556). The app's name under the icon is his to choose; no name is shown.
4. The street: the phone raised is made, in two frames that share one photograph: the home screen, then the app after one tap. They are the storyboard `Weather App - Film Stills The Street - 3056x3688.jpg`. The photograph was generated with an empty screen and each screen was laid into it afterwards by a script (`tools/screens.py`), so the same photograph takes whichever direction he picks. Frame 2 shows direction C. The walk and the rainbow over the street are not made.
5. The three sizes: one studio picture of a desktop, a tablet and a phone showing the same moment, `Weather App - Film Still Three Screens - 2816x1584.png`, made the same way. It is a second way to show part 5, beside the pane that changes size. The frosted pane itself is tested only as glass (one frosted lobe, rounds 8 to 10); the stage, a frosted frame with a clear pane cut in it, is not pictured yet.
6. Close-ups that hold: six (rain and rainbow, rain under the cloud, storm, sun, snow, northern lights). They are on the sheet `Weather App - The Clock in Every Weather`.

What these stills do not prove: that generated video can keep a hand, a phone and a screen steady for a whole shot. That is the proof shot in the section on the street, and it is still UNKNOWN.

## Choices that are Brandon's

Held for the one bundle of choices before the master plan. Nothing is needed from him now.

1. How the street is made. My recommendation: route B, with a proof shot first.
2. The track, as a file, and the length he wants if not the track's own.
3. One 4K film, one 1080p film, or both.
4. Sound effects, yes or no, and the credit number if yes.

Working answers I am using unless he says otherwise: the label under the icon is `Weather`; the prompt is typed exactly as he wrote it.

## Risks

- UNKNOWN: whether route B's layered hand reads as real. Tested by the proof shot.
- STATED: generated clips are 2K at most, against 4K for the app. Route B uses them only for wide shots and for the blurred street behind the phone.
- UNKNOWN: the frame rate of generated clips against a 60 frames a second film. Measured on the first clip.
- UNKNOWN: render time at 4K for the close-ups. Measured by the recorder's check.
- The home screen, the phone and the tablet carry no real company's marks: every icon on the home screen is our own drawing.
- The app and its host show nothing of Perplexity (his rule). Only the With Prompt cut shows the Perplexity screen.
