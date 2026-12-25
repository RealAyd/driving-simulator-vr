# Films of the Simulator

Records the app as smooth 30-frames-a-second films, on a machine without a graphics card, where a frame can take a second to draw.

```sh
npm run build && npx vite preview --config sim/vite.config.ts --port 4173 --strictPort   # in another terminal
export NODE_PATH=$(npm root -g)
node tools/video/record.cjs <out folder> --only=01-main-roundabout-right --scan   # what six runs of the place are like
node tools/video/record.cjs <out folder> --only=01-main-roundabout-right --look   # one of them, a picture a second
node tools/video/record.cjs <out folder> --only=01-main-roundabout-right --keep   # film it
node tools/video/record.cjs <out folder> --only=01-main-roundabout-right --cut    # cut the kept frames again
```

Needs Playwright with its Chromium (or `PW_CHROMIUM=/path/to/chromium`) and `ffmpeg` (or `FFMPEG=/path`). One browser at a time: about 2 GB of memory at 1920x1080, and about 0.9 s a frame on four busy cores.

## How it works

- `pageClock.js` replaces the page's time (`performance.now`, `Date.now`, animation frames, timers, CSS animations) by a clock moved on by hand, 1/30 s a frame. The place loads in real time; from the start of the drive time is held. Each frame is drawn and photographed, and only then is time moved on. The run-up to a film is driven without drawing it.
- `autopilot.js` gives each question of a Scenarios route the app's own model answer at the instant it is asked, before a frame is drawn. The car drives itself as it always does there, and is never seen to stop for a question.
- `filmSound.js` gives the app an offline audio context, moved on with the picture: the engine, the other cars, the indicator's tick and the examiner's recorded voice are the app's own, in step.
- Nothing is left to chance: the same clip taken again is the same drive, frame for frame.

## A clip (`clips.json`)

| Setting | What it is |
| --- | --- |
| `name` | The file's name: `<name>-<seconds>s.mp4` |
| `route`, `challenge` | The Scenarios route, and the scenario practised |
| `take`, `takeSeconds` | Which run of the scenario is filmed (1 is the first). The traffic is different in each, so `--scan` (six runs, or `--scan=10`) lists them in `scans/<name>.json`: where the car is, and every vehicle within 60 m. The runs before the one filmed are driven first, each for `takeSeconds` (60), so leave that as it was when scanned |
| `from`, `seconds` | The film starts this many seconds into the drive, and lasts this long |
| `cuts` | The files made: `{"10": 4}` is 10 seconds, from 4 seconds into the film |
| `warm` | Seconds the traffic is moved on before the car sets off, brought in ahead of it and up to the junction (5 fills the street; none by default). With `"query": {"traffic": "30,130,0.45"}` (cars, metres, and how large the junction's quiet circles are) the streets are busier than a drive's |
| `acts` | The learner's own controls: `{"at": 9, "act": "indicator-right"}` (seconds into the drive); `{"at": 0, "yaw": 20}` turns the camera round the car |
| `camera` | Where the film is seen from, in place of the app's own camera behind the car: `{"yaw": 0, "pitch": 27, "back": 11.5, "ahead": 13, "across": 62}` (degrees round the car, negative showing the right; degrees raised; metres back; metres past the car looked at; degrees across the picture). A list of these, each with its `at` (seconds into the drive), eases from one to the next. An upright film needs it: the app's own view, 95 degrees across, leaves the car small |
| `conditions` | `day`, `dusk`, `night`, `rain`, `night-rain` |
| `show` | Parts of the app's screen kept in the picture (`"#hud-task"`: the examiner's words); the rest is hidden |
| `size`, `scale` | The film's size in pixels, and screen pixels to each CSS pixel |
| `query`, `stored` | Address options (`{"shadows": "1"}`) and settings kept on the device |
| `look`, `lookFrom` | For `--look`: how many seconds, and from when |

`every` holds the settings all clips share. The app's own credit line is long and mostly hidden with the rest of its screen, so a film carries "© OpenStreetMap contributors" in the corner; that line also names the terrain data and the makers of the car and bicycle models (CC BY), who should be credited wherever a film is shown.
