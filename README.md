# PitchMate

Open `index.html` in a browser with Web Audio support.

The tuner uses YIN with a noise gate and median filtering. Choose Chromatic or
a guitar tuning to target the nearest open string; its buttons play reference
tones. Gain and needle smoothness are separate controls. A note turns green
after it remains within three cents for 400 ms. The A4 setting applies to
pitch detection and reference tones.

The interactive piano, chord circle and guitar use local recordings from
[Meta Open Sound](https://github.com/facebookincubator/Meta-open-sound)
([CC0 1.0](https://github.com/facebookincubator/Meta-open-sound/blob/main/LICENSE)).
The progression player follows its selected piano or guitar view. Samples are
embedded for offline use and transposed to follow the selected A4 reference.

In Theory, the chromatic circle builds chords from a selected root and type;
select a note or use the listen button to hear it. The guitar fretboard offers
note exploration, scales and chord voicings in four tunings. In the progression
generator, select a chord and switch to Guitar to browse its voicings; `O`
means an open string and `X` a muted string. The fretboard scrolls horizontally
on small screens. Audio follows the tuner's A4 reference.

Ear Training offers interval, chord quality, scale/mode, pitch-matching and
melodic-dictation exercises in ten-question sessions. Choose difficulty,
instrument, root range, speed and direction. Review the diagnostic card before
advancing; use Space to replay, 1–9 to answer, and Enter for the next question.
Interval answers are labeled by their distance in semitones.
Each correct answer scores one point, plus one bonus point when the streak is
at least two. The summary offers practice on the most frequently missed area.
Pitch matching starts from a hidden detuning. The slider shows the adjustment
from that starting pitch, not the deviation from the target; compare the two
playback buttons by ear. The check accepts deviations within three cents and
reveals the deviation afterward. Dictation begins with a major tonic chord and checks pitch classes rather
than octaves. Melodic minor uses the ascending form in both directions so it
remains distinguishable from natural minor. Scores and streaks are tracked per
exercise and difficulty, and saved with settings in browser localStorage.
Playback uses the selected instrument and the tuner's A4 reference.

The page loads Google Tag Manager container `GTM-WHZ8ZHZS`. Configure the
container's tags and triggers to send analytics data.

Tone Finder suggests approximate AI-generated guitar and amp settings, not
verified original gear. It uses Standard E tuning. Recommendations and playing
tips are in English. A
successful result is cached in localStorage by song, pickups and tuning; delete
the corresponding `pitchmate_tone_` entry to request a new suggestion.

To enable Tone Finder, deploy this project to Vercel and set the server-side
environment variable `GEMINI_API_KEY` (never put the key in frontend code).
The Vercel function is `api/tone.js`; use a Node.js runtime with `fetch` support.
When the frontend is served by Vercel, the default `/api/tone` URL works. For
GitHub Pages or a separate localhost frontend, set `TONE_API_URL` at the top of
`tone-finder.js` to the full deployed URL, for example
`https://your-project.vercel.app/api/tone`, and publish the frontend again.
The API permits browser requests from `https://buhaabea-crypto.github.io` and
HTTP localhost origins. CORS is not authentication: for a public deployment,
add appropriate rate limiting or authentication to protect Gemini quota.

Run the checks with `node --test tests\music-theory.test.js tests\pitch-detector.test.js tests\instrument-player.test.js tests\ear-training.test.js tests\tone-finder.test.js tests\tone-finder-ui.test.js`.
