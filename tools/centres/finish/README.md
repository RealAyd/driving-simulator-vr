# Finishing a built route: ready for release

A route is ready when every step below passes, run after the last change to it. Work from the repository's root.
The `*.test.ts.txt` files are tools: copy one to `tests/unit/zz-<name>.test.ts`, run it, then delete the copy (never commit a zz- file).

## Steps

1. **Bring it in** (a route built on another branch): `git fetch origin claude/<branch>`, then
   `python3 tools/centres/finish/bring_in.py "<branch>:<centre-id>:<Centre name>" ...`. It takes the files, and adds the route to
   `index.ts`, `routeCentres.ts` (the name as in BUILD_ALL.md), its centre in `content/sets/list.json` (then `npm run sets`) and the straight-ahead list in `decision.test.ts`.
2. **Rules:** `node tools/centres/check_route.mjs <ids>`: no NOT MET. `node tools/centres/pull_up_places.mjs <ids> -v`: 0 to put right.
3. **Parked cars in the way:** `KERB=<ids> OUT=/tmp/finish/kc.jsonl npx vitest run tests/unit/kerbClear.test.ts --testTimeout=7200000`,
   then `python3 tools/centres/finish/addk.py . /tmp/finish/kc.jsonl`.
4. **Four drives:** put `<id>|to a pass`, `<id>|pattern 4`, `<id>|pattern 14`, `<id>|kip ahead` in `/tmp/finish/tq.txt` and start up to three
   workers (`drive_queue.sh`). First drives first: do not spend the other three on a route whose first one fails.
5. **Alone:** `ALONE=<ids> npx vitest run tests/unit/decisionDrive.alone.test.ts --testTimeout=3600000`.
6. **Its other vehicles keep to the road:** `WAYS=<ids> OUT=/tmp/finish/ways.jsonl npx vitest run tests/unit/vehicleWays.test.ts`. It writes a
   way moved on to the road for each that leaves it: `python3 -I tools/centres/finish/putways.py /tmp/finish/ways.jsonl` puts them in.
7. `node tools/centres/pull_up_places.mjs`, `check_route.mjs` again; `routeEvidence.json` set to the checker's share and known junctions;
   `python3 -I tools/centres/centre_roads.py <centre-id>` for each new centre; `npx tsc --noEmit -p .`; the unit suite without drives.

## Repairs that worked

- **Lights "no stop line within 15 m":** put `lights` on the car's own stop line (the lane point of the signal, not the junction's middle).
  If the car stands for ever "held by lights", its `line` pause is past where the lights stop it: move the pause about 1.5 to 2.5 m back.
- **Gap of 4 s or more marked dangerous:** move the `when` point along that car's path until it is about 3 s from the learner's way.
- **Pull-up too near a junction:** `mvapply.py <route file> <id> <metres> <pull-up id> <move-off id>` moves both challenges along the road.
  The cyclist's swerve does not move with them: make its path again (2.9 m out from 12 m before the car to 8 m after, eased over about 20 m).
- **More than .6 m from the kerb:** raise that `shifts` entry's `left`. A shift eases in and out over 14 m each side.
- **Wheels on the pavement:** `surfpath.test.ts.txt` (IDS=) lists where the planned line leaves the road. A `shifts` entry of .3 to .9 m away from
  the pavement, or a wider surface for that link road, puts it right.
- **The line cuts a corner across the grass, or slips to the wrong side of an island:** the map often splits a slip or link into short one-way pieces,
  and the line jumps between them. Join the piece to the road it carries on from in the scene (one centreline, the pieces' ids gone; keep `ends`).
  `profile.test.ts.txt` (PT="<id>,x,z,radius,step,width" O=<file>) prints the surface across the line: c carriageway, p pavement, x neither, | the car.
- **A moved pull-up:** move the move-off's `starts` point with it, or the cyclist starts beside the car.
- **An island or bollard in the way at a junction the map has no island at:** `split.py <scene.json.gz> <end of the road id> none`
  (or `none-at-start`, `none-at-end`). Only for islands our own layout rule added: check the map first.
- **Traffic in the learner's way, near misses, standing over 47 s:** a `quiet` circle on that spot in the challenge in hand there (it works
  from 150 m before `instructAt` to `quietUntil ?? endAt`), or `quietUntil` on the one before. One larger circle beats several small ones.
  It must not cover another arm's stop line or a roundabout's entry lines. `closest.test.ts.txt` says who held whom.
- **The instruction must not be true too early:** "Follow the road ahead" is said after the turn, not before it. Pause points come after
  `instructAt`; challenges start at least 300 m apart.
- **Seven challenges are allowed** when eight do not fit 300 m apart (the owner's decision): `tools/centres/challengeCount.mjs`.

## Do not

Change engine code, skip or weaken a test, or say "confirmed" or "likely" roads anywhere in the app.
