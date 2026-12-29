# A Round: Every Question of Every Route, Shared Out

Eight helpers, a part each: all the parts are given out by number alone, and together they are every route, the held ones too.

```sh
git fetch origin claude/looks-framing <branch of the commit> && git checkout --detach origin/claude/looks-framing && npm ci
node tools/looks/round.cjs --commit <commit> --part 3/8 --out <folder> > <folder>.log 2>&1 &
```

| Part | Routes | First, last |
| ---: | ---: | --- |
| 1 | 52 | brentwood-1, ullapool-1 |
| 2 | 52 | brentwood-2, aberfeldy-1 |
| 3 | 52 | brentwood-3, isles-of-scilly-1 |
| 4 | 52 | brentwood-4, barra-1 |
| 5 | 52 | chelmsford-1, barry-1 |
| 6 | 51 | chelmsford-2, golspie-1 |
| 7 | 51 | chelmsford-3, inveraray-1 |
| 8 | 51 | chelmsford-4, mallaig-1 |

(Every eighth route of `src/decision/sets/index.json`, 413 of them at `ff872499`, 26 December 2026, some 6,050 questions: about 755 a part. Routes added since shift the names, not the parts: the command's log says how many yours has.)

It copies that commit into `<folder>/app`, builds it there once, takes every question on the phone on its side and upright, three routes side by side, and writes the sheets. The routes with something new come first: roadworks, a bus to go round, lights that change as they are asked about. Stopped, or a route failed: the same command again carries on; what is taken stays. Measured with 4 processors and 15 GB: 38 to 48 seconds a route with three side by side, so 35 to 45 minutes a part, and about 170 sheets to look at; the first are there after two or three minutes. `--last id,id`: those at the end (a mend is still to come for them). `--routes id,id` instead of `--part` for some routes (mended since: with the new `--commit`, in another folder), `--side=2` on a smaller machine (about 3 GB of memory each), `--conditions=night`, `--seed=2` for other traffic. Without `--commit`, the last commit here. Done with: `git worktree remove --force <folder>/app`.

| In the folder | |
| --- | --- |
| `doubtful.md` | Every question the numbers doubt, worst first, and why. Written again after each route |
| `doubtful-sheet-1.jpg` ... | The first 60 of them, large, three a sheet. Written at the end |
| `<route>-sheet-1.jpg` ... | Every question in order, six a sheet: on its side (dark: under the question's panel) and upright, what is asked, the car's speed and signal, how many people, vehicles in traffic and cars parked at the kerb are in the picture, the right answer (green), what the numbers doubt (red). The one asked about is ringed |
| `<route>/<route>-04.jpg`, `-04-up.jpg` | The whole pictures of question 4 |
| `<route>.jsonl`, `marks.txt` | As below |

A phone held upright only asks to be turned: learners on a phone see the picture on its side. The upright one is a tall window without touch. A fault in the first matters more.

Look at sheets as they come, at **every** one: most faults have no red line, and a red line is often as it should be. The doubtful sheets at the end. Open the whole picture before writing a fault down.

## Judge Each Picture, in This Order

The owner's three remarks:

1. **Nobody heads for a crossing that is not there**: on foot, walking at the road, or in it, with no zebra, lights or island. (One the question is about may cross: "stepping off the kerb ahead".)
2. **No odd walkers**: facing a wall or a road, in a hedge or a wall, two in one another, off the pavement, all alike.
3. **The learner's car is not on the divider line**, nor on a line between two lanes. (Right only round something: a parked car, a bus, roadworks.)

Then:

4. **Indicators that are on are lit**: the learner's (its signal is written over the picture), and whoever turns or pulls out. Pictures are taken in the lit half of the flash: one that is dark is a fault. At an `approach` the learner's is off until the answer gives it.
5. **The street is busy**: some people, some traffic. A town street with nobody is a fault; a country lane is not.
6. **Nothing covers what the question is about**: a post, sign, tree, vehicle, person, the car itself or the panel; nor is it a speck, or one of several alike.
7. **The words and the answer** fit what is seen: the colour, the kind, which side, what it is doing; "clear" and nobody comes; the lights the colour said.
8. **The car** is up to its line and not over it. **Lines, signs and lights** are those of a British road.
9. **Nothing is torn, floating, cut open, doubled or blank.**

New in this version, as an examiner would see it:

- **Roadworks**: cones, barriers and signs on the side that is closed, the sign the right way round; whoever comes through or moves out can be seen, not only the cones; at temporary lights the red or green can be read; the car goes back to its own side after.
- **Lights at amber**: amber in the picture, near enough to see; with room to stop where the answer is to stop, almost at the line where it is to go on.
- **Green with someone still crossing**: the green and the person both in the picture, the person on the crossing before the car.
- **A stopped bus**: at a stop, the one coming seen beside it.

## Where the Findings Go

One file, `tools/looks/round/part-3.md`, on your own branch, pushed as you go, a line a finding; its commit and the number of sheets looked at to whoever gave you the part. Mend nothing: another helper may have the same cause.

```md
Part 3 of 8, <commit>: 52 routes, 148 sheets, all looked at.

| Cause | How bad | Route, question | Scenario / stage | What is wrong |
| --- | ---: | --- | --- | --- |
| walks at the road | 2 | hull-2 7 | reservoir-left / approach | Two walk off the pavement on the left, no crossing |
```

How bad: 3, a learner is taught something wrong or cannot answer; 2, plainly looks wrong; 1, small. For the cause use these words where one fits, so that the eight join: `walks at the road`, `odd walker`, `car on the line`, `indicator dark`, `wrong signal`, `empty street`, `subject covered`, `subject too small`, `words do not fit`, `light not to be read`, `car at its line`, `roadworks`, `bus`, `overlap`, `signs and lines`, `torn or floating`, `never asked`. One place more of the same cause is one line more, with few words.

```sh
node tools/looks/round.cjs --join part-1.md ... part-8.md > all.md   # one list, by cause, the worst first
```

# Looking at Every Question

A picture of every question of a Scenarios route at the moment it is asked, on sheets, with what the app knew at that moment. To be looked at, by someone who has never seen the app and knows what a British street looks like, and as an examiner.

```sh
npm ci && npm run build
export NODE_PATH=$(npm root -g) PW_CHROMIUM=/opt/pw-browsers/chromium
node tools/looks/questions.cjs goodmayes-london-1 oban-1 lanark-1 --out <folder> > <folder>.log 2>&1 &
```

Run it in the background: it says a line for each route as it is done. About 2 minutes a route, three side by side, so 40 seconds a route; about 3 GB of memory each. `--side=2` on a smaller machine: more than three run out of memory, and the page crashes. Run a route that failed again, on its own. The ids are in `src/decision/routes/index.ts`; one that does not exist is answered with those like it. It serves `dist-sim` itself (or uses what answers at `--base`): build again after merging, and not while it runs.

Is an everyday car in the way where the answer is to go? Over all the sets in the folder, with how many in a hundred:

```sh
node tools/looks/atgo.mjs <folder>
```

With `--own`: the question's own road users in place of everyday traffic.

Does a road user turn or vanish oddly on its way? The seconds round a place, ten pictures a second, on a whole drive (dist-sim built first): `node tools/looks/turns.cjs <list.json> --out <folder> --whole=1`.

| In the folder | |
| --- | --- |
| `<route>-sheet-1.jpg` ... | The questions in order, six a sheet: scenario and stage, what the examiner says, the picture down to where the question's panel begins, the right answer (green), what was marked by numbers (red). The road user the question is about is ringed |
| `<route>/<route>-04.jpg` | The whole picture of question 4 |
| `<route>.jsonl` | A line a question: the car (place, heading, metres over the middle line, kerb and hatching, `toLine`: metres its nose is short of the painted line), every road user within 40 m, the marks |
| `marks.txt` | Every mark of every route in the folder |

Other settings: `--conditions=night` (or `dusk`, `rain`), `--phone=side` (the phone on its side; the panel's part is darkened), `--only=scenario,scenario` (some scenarios of a route), `--looks=rb-man-2,rb-woman-7` (these people first among those the visit loads), `--seed=2` (other traffic), `--passed=1` (the traffic waited for has always gone by), `--panel` (the whole screen as the learner has it, question, buttons and all), `--quality=phone` (drawn as a phone does: less far, and coarser).

`--people` takes only the questions about someone on foot or on a bicycle, and measures how well they can be seen (`clear.js`; with `--phone=side`, as a learner most often has it). In the `.jsonl`, `clear` has for each of them: `look`, whose figure it is; `px`, how many pixels high; `free`, the share of them with nothing in front (about .9 is all of them: the outline is counted by halves); `by`, what is in front; and for `body` and `legs`, `off`: how far their colour is from what is right behind it (under about 14 for both, they are not to be made out). Which clothes a person has changes from visit to visit; `--seed` stays the same, so take other clothes with `--looks`.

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
| `walks-to-road`, `faces-road` | Someone in the crowd walking at, or standing facing, a road less than 6 m ahead with no crossing |
| `learner-astride` | Over the line between two lanes going the same way |
| `learner-signal` | The signal given at the question before is not on, or one is on that does not fit the way it goes |
| `empty-street` | Nobody on foot and nothing in traffic in the picture but who is asked about |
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
