# Brief: review one centre's decision routes (read only)

You are reviewing the "Decisions only" practice routes of ONE test centre in /home/user/driving-simulator-vr.
Rules: change NOTHING in the repo except writing your own output file. No commits, no pushes, no deploys, no network
posts. Route lines are the owner's IP: never paste them anywhere outside this working tree.

## Material
- `review/tools/out/<route-id>.txt`: each route as the app runs it (after the before/after merge): actors with start/end
  points, then each challenge: instruction and where it is given, the pause points ("place.<stage>") with the state line,
  lights and the road user the moment waits for, and every stage: buttons, accepted answers, rules (faults with level,
  title, message) and the explanation. Each point carries the 3 nearest mapped roads `[name speed distance]` from the
  scene (OpenStreetMap). Unnamed ids like `a509-940690988` are the road's ref/class plus OSM way id. `(1way)` = one-way
  carriageway (roundabout ring, dual carriageway half). Junction / signals / crossings features of the scene are at the end.
- `src/decision/routes/<camelCase>RouteN.ts` (+ `...Paths.ts`): the authored source (comments say what was intended).
- `content/packs/<centre>/ROUTES.md`: the route notes and the table of challenges with right answers; `HOW_WE_BUILT_IT.md`.
- `src/decision/routeEvidence.json`: the challenges counted as on known (evidence) junctions.
- `public/integrations/centre-roads/<centre>.json`: OSM roads (lat/lon) with names/refs, if you need more of the map.
  `public/scenes/<scene>.json.gz` holds the local-metre scene (roads with `name`, `speedLimitMph`, `centreline` x/z).
  You can compute anything you need with python3 (gzip+json), e.g. which roads meet at a point, road bearings to check
  left/right, exit counts at a roundabout (count the entries/exits on the ring between entry and exit, in the
  direction of travel: clockwise in the UK).
- Marking: `docs/EXAMINER-RULES.md`, `docs/ROUTE_TEMPLATE_RULES.md`, `docs/OWNER_REVIEW_STANDARD.md` if present. The
  Highway Code and the DVSA DL25 marking as you know them.
- Coordinates (verified): x = metres EAST, z = metres SOUTH (north is -z) of the scene origin. A heading is degrees
  clockwise from north. So travelling north = -z; turning right from northbound = towards +x.

## For every scenario (each challenge, and each stage in it) check
1. The examiner's instruction is right for that junction (direction, exit number, road names) and clearly worded; no em
   dashes (—) anywhere in text the user sees (instruction, where, title, state, messages, explain, briefing).
2. The correct answer (accepted sequences) and the faults are right under the Highway Code and DVSA DL25 marking:
   mirrors before signal/change of speed or direction, signals (necessary/correct/timed; wrong-way signals), priority
   and give way, lane choice at roundabouts/multi-lane approaches, speed limits stated in states/messages match the map,
   crossings (zebra/signal: who has priority, red/green/amber), pull-up (safe legal place, not near junctions, mirrors,
   signal left, cancel) and move-off (mirrors, blind spot, signal if it helps someone). Fault levels sensible (dangerous
   only where the examiner would have to act; serious for a potentially dangerous act; minor for a lapse with no one
   affected). No fault that would teach something wrong; no right answer marked as a fault.
3. The scenario happens where it says: the pause points and the waited-for road user are at that junction on that road
   (nearest roads in the dump), the road users' paths make sense (right side of the road, right direction, plausible
   speed), nothing impossible or unfair (e.g. a hazard the learner can't see; a car appearing through a building; a
   pedestrian waiting where there's no crossing for a zebra scenario).
4. The route follows its evidence roads (ROUTES.md, routeEvidence.json) and speed limits quoted match the mapped ones.

Mark each scenario (challenge) **OK**, **Minor** (wording, small) or **Wrong** (would teach or mark something
incorrectly), with ONE line why. Be precise and concrete; do not pad. Only call something Wrong when you are confident
and say the evidence (e.g. "ring runs clockwise; exits passed: X, Y, so Z is the 3rd exit, not the 2nd").
Do not re-report the same generic point on every scenario: put route-wide points once under the route.

## Output
Write `review/centres/<centre>.md`:

```
# <centre>
Routes: <ids>. Counts: OK n, Minor n, Wrong n.
## <route-id>: <title>
Route-wide: <only if any>
1. <challenge-id> (<title>): OK|Minor|Wrong: <one line>
...
## Wrong items
- <route-id>/<challenge-id>: <one line>
```
Write the file as soon as you finish each route (append), so work survives a restart. Your final reply: the counts and
the Wrong lines only.
