# Roadworks

Half a two-way road closed: cones, barriers, signs, a hole, two people at work. Both ways share the other half, by turns or by temporary lights.

| File | What |
|---|---|
| `works.ts` | The data, and where each thing stands. |
| `place.ts` | Whether a place is good; placing one on a stretch (sets); picking one (free drives and mock tests). |
| `lights.ts` | The temporary lights, a set of their own in `TrafficSignals`. |
| `turns.ts` | Everyday traffic: who waits where, and the way round the cones. |
| `draw.ts`, `signFaces.ts` | How they look. Built in code, no files. |

## In a scenario set

One field on the set. The road and the side come from the place and the heading: the side driven at that heading is closed, from there on.

```jsonc
"works": [[-1218.9, -1149.6, 154.2, 38]]            // x, z, heading, length: by turns
"works": [[-1218.9, -1149.6, 154.2, 60, "lights"]]  // with temporary lights at both ends
```

`npm run sets` builds it in. The app then puts everything up, takes away cars parked there, takes the learner's car round and back in, and has traffic and the lights work.

### 1. Find a place

```ts
import {placeOnStretch,standingOn} from 'src/world/roadworks/place';
const {works,written,problems}=placeOnStretch(place,{x,z,headingDeg,length:38},{...standingOn(layout),parked:[]},40);
```

`place` and `layout` are the scene as laid out (`loadScene` in `tests/unit/decisionDrive.ts`). It tries the place itself, then every metre up to 40 m either side. `written` goes in the set. If `works` is null, `problems` says why the place itself will not do.

A good place: a plain two-way road, 5.8 to 8.6 m wide, 40 mph or less, straight, with 36 m clear each way of any junction, crossing, lights, roundabout or island, no bus stop within 30 m, and no drive coming out into the works. Length 30 to 90 m: 38 by turns and 60 with lights look right. Leave `parked` out as above: parked cars are taken away.

### 2. Write the scenario

Distances are metres from the first cone, the way the learner drives (`worksPoint(works, s, lat)` gives the place; `lat` is metres left of the middle). These are the ones `tests/unit/roadworksSet.test.ts` drives.

| | `coming` (on the move) | `clear` |
|---|---|---|
| Learner's car | 42 before, `lat` 1.6 | stopped 22 before (nobody in the way: on the move, 42 before) |
| A car coming (`speed` 8, `lat` -1.6, from 150 on to 100 before) | 48 on | 34 before |
| A motorbike ahead (`kind: "motorbike"`, `waits`, from 17 before) | 8 before | 48 on |

- Marking: `goingRoundWorks({coming: 'white car'})`, `goingRoundWorks({ahead: 'motorbike'})` or `goingRoundWorks()` with nobody in the way (`src/decision/passingWorks.ts`). Put them in as `stages`. Give the challenge no `turn`.
- Start the road user when the learner is about 85 m before (the car) or 52 m before (the motorbike).
- `quiet`: circles of 18 m along the works, so that nobody else is in the picture.
- `endAt`: 30 m past the works.
- Give a road user's path a point every 6 m or so: a long straight piece cuts across a bend.
- With lights, the challenge's `lights` is the stop line, 14 m before the first cone; they are then held for it like any others.

### 3. Check it

As any set: `tools/routes/README.md`.

## On free drives and mock tests

`pickWorks`: about one drive in three, on the way ahead, 150 m or more from the start, clear of the junctions a mock test examines. Nothing new is marked. `?works=1` always has one where there is a good place, `?works=lights` one with lights, `?works=0` none. `__drivingPractice.works()` says what is there.
