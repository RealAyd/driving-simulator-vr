# A Round: Every Question of Every Route, Shared Out

```sh
npm ci
node tools/looks/round.cjs --part 3/8 --out <folder> > <folder>.log 2>&1 &
```

One command for a helper's share (part 3 of 8 of all the routes, the held ones too). It copies the last commit into `<folder>/app`, builds it there once, takes every question on the phone on its side and upright, three routes side by side, and writes the sheets. Stopped, or a route failed: the same command again carries on; what is taken stays. It keeps to that first commit, whatever is merged here meanwhile. Measured on 12 routes, 4 processors and 15 GB: 47 to 50 seconds a route with three side by side, so 41 to 45 minutes for a share of 52, and about 160 sheets to look at; the first are there after two or three minutes. `--routes id,id` instead of `--part` for some routes, `--side=2` on a smaller machine (about 3 GB of memory each), `--conditions=night`, `--seed=2` for other traffic. Done with: `git worktree remove --force <folder>/app`.

| In the folder | |
| --- | --- |
| `doubtful.md` | Every question the numbers doubt, worst first, and why. Written again after each route |
| `doubtful-sheet-1.jpg` ... | The first 60 of them, large, three a sheet. Written at the end |
| `<route>-sheet-1.jpg` ... | Every question in order, six a sheet: on its side (dark: under the question's panel) and upright, what is asked, where the car is, the right answer (green), what the numbers doubt (red). The one asked about is ringed |
| `<route>/<route>-04.jpg`, `-04-up.jpg` | The whole pictures of question 4 |
| `<route>.jsonl`, `marks.txt` | As below |

A phone held upright only asks to be turned: learners on a phone see the picture on its side. The upright one is a tall window without touch. A fault in the first matters more.

**Not taken**: scenarios that are lights alone, red and then green, with nobody about (277 of them). They wait for the owner, are listed at the end of `doubtful.md`, and are a line without a picture on the sheets. Spend no time on them; `--plain` takes them.

Look at the doubtful sheets first, then at **every** sheet of every route: most faults have no red line, and a red line is often as it should be. Open the whole picture before writing a fault down.

## Check in Each Picture

1. **The one asked about** is there and plain to see: not behind anything, not a speck, not one of several alike.
2. **The words and the answer** fit what is seen: the colour, the kind, which side it comes from, what it is doing; "clear" and nobody comes.
3. **The learner's car** is on the road and in its lane, up to its line and not over it, and signals when it should (the signal is written over the picture; at an `approach` it is off until the answer gives it).
4. **Nobody and nothing** stands where nobody would: in the road, facing a wall, in a hedge, two in one another, a car across a mouth.
5. **Lines, signs and lights** are those of a British road: a give way line has its triangle, signs face those they are for, arrows and hatching make sense, nothing is painted over anything else.
6. **The street looks lived in**: some cars, some people, no row of the same.
7. **Nothing is torn, floating, cut open, doubled or blank**: holes in the ground, a wall without windows, half a post at the edge.

Write down the route, the question's number, scenario/stage, the number above that fails and what is wrong, by cause; for a cause that is there again, only the list of places.

# Looking at Every Question

A picture of every question of a Scenarios route at the moment it is asked, on sheets, with what the app knew at that moment. To be looked at, by someone who has never seen the app and knows what a British street looks like, and as an examiner.

```sh
npm ci && npm run build
export NODE_PATH=$(npm root -g) PW_CHROMIUM=/opt/pw-browsers/chromium
node tools/looks/questions.cjs goodmayes-london-1 oban-1 lanark-1 --out <folder> > <folder>.log 2>&1 &
```

Run it in the background: it says a line for each route as it is done. About 2 minutes a route, three side by side, so 40 seconds a route; about 3 GB of memory each. `--side=2` on a smaller machine: more than three run out of memory, and the page crashes. Run a route that failed again, on its own. The ids are in `src/decision/routes/index.ts`; one that does not exist is answered with those like it. It serves `dist-sim` itself (or uses what answers at `--base`): build again after merging, and not while it runs.

| In the folder | |
| --- | --- |
| `<route>-sheet-1.jpg` ... | The questions in order, six a sheet: scenario and stage, what the examiner says, the picture down to where the question's panel begins, the right answer (green), what was marked by numbers (red). The road user the question is about is ringed |
| `<route>/<route>-04.jpg` | The whole picture of question 4 |
| `<route>.jsonl` | A line a question: the car (place, heading, metres over the middle line, kerb and hatching, `toLine`: metres its nose is short of the painted line), every road user within 40 m, the marks |
| `marks.txt` | Every mark of every route in the folder |

Other settings: `--conditions=night` (or `dusk`, `rain`), `--phone=side` (the phone on its side; the panel's part is darkened), `--only=scenario,scenario` (some scenarios of a route), `--seed=2` (other traffic), `--passed=1` (the traffic waited for has always gone by), `--panel` (the whole screen as the learner has it, question, buttons and all), `--quality=phone` (drawn as a phone does: less far, and coarser).

## How it works

`tools/video`'s clock is moved on by hand and nothing is drawn between questions; its autopilot gives the model answer. Each scenario is practised on its own from a little before it, as from the results, so the long ways between are not driven. A route taken again is the same drive, picture for picture. A scenario whose questions do not come in 150 s is tried once more with other traffic (`stood-still`, then `never-asked`). `marks.mjs` builds the same place outside the browser, and measures.

The wide lens leans people and houses outwards at the edges, and makes a car's nose hide the ground just ahead of it: a give way line level with the car's roof in the picture is just ahead of it, one level with its back wheels is under it. `toLine` tells.

## How to look

1. Open every sheet at full size. Read what the examiner says, look at the picture, decide what you would do, and only then read the green line.
2. Look at the car: is it where a driver would wait, in its own lane, up to the line?
3. Look at whoever is ringed: can they be seen, and told from the others? Then look at everyone else.
4. Read the red lines last. They are hints: some are as they should be, and most faults have none.
5. Open the whole picture before writing anything down. Write the route, the question's number, scenario/stage, the point from the `.jsonl` line and what is wrong, by cause. A cause already in `FINDINGS.md`: only the list of places.

## What to look for

**The question and the picture**

- The one it is about is hidden (a house, a street name plate, the car's own roof), a few pixels high, or one of a crowd.
- The green line does not fit the picture: "the pedestrian was across" and they are in the road; "stepping off the kerb" and they are in the middle; "the white car" is a van, or silver; two cars of that colour.
- The picture shows a reason to stop that the question does not mention: a red light at the car's nose, someone at a zebra.
- The road to be turned into, looked along or checked is not in the picture.
- Lights are too small to read, or a green one stands beside a give way line.
- "Position just left of the middle" and the car is at the left kerb.

**The learner's car**

- Over or on the middle line, on the wrong half at a give way line, astride two lanes, in the right-hand lane going ahead.
- Past its line, or well short of it. A right turn waited for two car lengths before the opening.
- No line, or the line in the other lane or behind the car, where the words say "at the give way line".
- Put down against a parked car, in a junction's mouth, on zig-zags.

**The others**

- People facing the road, or about to step into it, where nobody crosses; two walking as one; someone in black who reads as a hole.
- Cyclists and cars on the wrong side of the road with nothing there to pass.
- Two vehicles touching; one across a mouth or on a crossing.

**The picture itself**

- A lamp post, sign or van across the car. Someone's back filling a corner. More than half of it sky.
- Letters mirrored, markings drawn over one another, floating things, grass where people walk.

## The marks

| Mark | Look, because |
| --- | --- |
| `learner-middle`, `learner-kerb`, `learner-hatching`, `learner-off-road` | Said "(passing a parked car)" where one is near: right if it is beside the car, wrong at a give way line with it far behind. A road with no middle line painted counts too |
| `learner-past-line`, `learner-short` | Over 0.3 m past the painted line, or over 1.5 m short |
| `still-crossing` | The answer is to go, and the one waited for is still on the road |
| `subject-hidden`, `subject-out`, `subject-under-panel`, `subject-small`, `subject-missing`, `learner-under-panel` | Hidden is told from houses, trees and vehicles, not from signs and posts: those only the eye finds |
| `traffic-between` | An everyday car, bus or cyclist on the car's way before the crossing, line or meeting place asked about. Always wrong on the move: the learner cannot judge what is behind it (Cambridge 1) |
| `light-colour` | The lights are not the colour the words, or else the answer, say. Always wrong |
| `light-unseen` | They say a colour, and no lamp for the car's way can be read in the picture: out of it, too small, or something before it |
| `faces-road` | Someone in the crowd facing a road less than 6 m ahead with no crossing. The commonest, one cause: list the places, no more |
| `on-road`, `crosses-anywhere` | On foot on a road over 6 m from a crossing: in the crowd (always wrong), or the route's own (a pedestrian question, or someone crossing a side road's end, may mean it) |
| `vehicle-middle`, `vehicle-kerb`, `vehicle-off-road`, `overlap`, `in-building` | Traffic passing parked cars is over the middle as it should be |
| `stood-still`, `never-asked` | The car never got to the question: what held it is said |

## Every question without a picture

```sh
node tools/looks/frames.mjs all --part 1/3 --json <file>   # and 2/3, 3/3: about 10 minutes side by side, 2 GB each
node tools/looks/frames.mjs morden-london-1 --screen side  # one route, the phone on its side only
node tools/looks/frames.mjs all --drive --part 1/3 --keep <kept>   # as whole drives come to each question: who is where then, not as written (an hour)
node tools/centres/on_foot.mjs --check                     # the words of an answer still agree with where the person is
node tools/centres/ground_look.mjs [scene ids]            # parked cars in one another, fields the colour of brick
CLEAR=<route ids> OUT=clear.jsonl npx vitest run tests/unit/decisionClear.test.ts   # who is still coming at a "go", and (TRAFFIC=30) everyday cars of the colour asked about
```

`frames.mjs` works out the camera as the app does for a phone upright and on its side, and names what is hidden and by what (a building, a sign, a person, a vehicle), what is small, out of the picture, or before the car. `--later` finds the first point further on where a hidden road user is seen. What came of the last change to it: `framing.md`. `picture.mjs` measures each picture: how much of the car and of the one asked about something stands before (`car`, `user`; `carBy`, `userBy` for signs, posts, people and vehicles alone), what of the free part is a wall, roof or fence within 15 m (`built`) or a house within 25 m (`house`), bare grass, a vehicle or sign (`thing`), a post, a tree or road.

**The camera on the move**: `chase.mjs` goes along every route's way a metre at a time and counts where the camera behind the car is inside something or has it before the car (`--turned 90`: the view dragged to the side); `chase.cjs` drives the app for two minutes at each of ten places and counts the seconds.

**Changing the camera** (`src/decision/framing.ts`): keep every question's scene once (15 minutes), then work all the cameras out again in under a minute, as often as wanted:

```sh
for k in 1 2 3; do node tools/looks/frames.mjs all --part $k/3 --keep <kept> > <log>$k & done; wait
node tools/looks/again.mjs <kept> --json before.jsonl       # --framing <file.ts>: with another framing.ts
node tools/looks/again.mjs <kept> --json after.jsonl        # after the change
node tools/looks/again.mjs --table before.jsonl after.jsonl --worse worse.txt   # what came of it, and every question it made worse
```

Draw those in `worse.txt` with `questions.cjs` before keeping a change. Keep the scenes again after a change to what stands in the street (`src/world`) or to `runner.ts` `subject`. `on_foot.mjs` (without `--check`) writes `src/decision/onFoot.ts`: run it after moving a pedestrian, a stop or a road.

# Pictures to judge the light and weather by

The same eight places (`places.json`) in the five conditions, from behind the car and from the driver's seat, with the same traffic each time: pictures taken before a change and after it can be laid side by side.

```sh
npm run build && npx vite preview --config sim/vite.config.ts --port 4173 --strictPort   # in another terminal
export NODE_PATH=$(npm root -g)
node tools/looks/take.cjs <folder>                                # all of them: about 4 minutes in three processes (--only)
node tools/looks/take.cjs <folder> --only=shops --conditions=rain # some of them
node tools/looks/take.cjs <folder> --quality=phone                # as a phone draws them
node tools/looks/take.cjs <folder> --scan=bala-1                  # small pictures along a route, to choose a place from
python3 tools/looks/measure.py <before> <after>                   # the colours of known surfaces (points.json), in numbers
```

The learner's car: `--only=industrial --conditions=day --views=behind --yaw=-80` shows its sunlit side, which must stay the owner's blue (about `#388bcc` at the door in these pictures).

Shadows are on (`?shadows=1`): they are off by themselves without a graphics card. Needs Playwright with its Chromium, or `PW_CHROMIUM=/path/to/chromium`.
