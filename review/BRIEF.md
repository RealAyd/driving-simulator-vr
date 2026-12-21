# Reviewer brief (scenario review, read-only)

Repo: /home/user/driving-simulator-vr (branch reliability/starting-up). Read AGENTS.md first.

Hard rules: do NOT commit, push, or edit any file except your own output file(s) under review/centres/. Do not change route,
engine or car code. No deploys, no secrets, no customer data. Route lines are the owner's IP: never post them anywhere
public (no web pastes, no gists). Do not run the drive checks (the lead runs them). Do not send messages to other sessions.

## What to read for a route
- Route file: src/decision/routes/<camelCaseName>Route<N>.ts (+ ...Paths.ts for actor paths). Route id is in `id:`.
- Evidence and notes: content/packs/<centre-key>/ROUTES.md (and HOW_WE_BUILT_IT.md), src/decision/routeEvidence.json[<route-id>].
- Scene (OpenStreetMap, gzipped JSON): public/scenes/<scene>.json.gz. Use it (python3 + gzip + json) to check that pause
  positions / instructAt / endAt sit at the junction they claim, road names, speed limits (maxspeed tags if present),
  lane counts, crossings, roundabout exits. Look at the structure first; keep queries targeted.
- Engine semantics if needed: src/decision/route.ts (types), assess.ts (how rules mark), beforeAfter.ts, turnButtons.ts.
  Fault levels: feedback < minor < serious < dangerous (DL25: driving fault / serious / dangerous).

## What to check, per scenario (each challenge, and each of its stages / decision points)
1. Examiner instruction: right for that junction (direction, roundabout exit number counted correctly incl. any
   no-entry exits, road names match the scene/evidence), clearly worded in DVSA style, no em dashes (also no en dash used
   as a dash). Also check `title`, `where`, `state`, `explain`, fault messages for em dashes and wrong road names.
2. Correct answer (`accepted` sequences, `safe`) and faults (rules, levels, headings) are right under the Highway Code and
   DVSA DL25 marking: mirrors before signal/speed change, signals (needed? correct side? misleading?), priority at give
   way / roundabouts / mini-roundabouts / box junctions / meeting traffic, lane choice, speed limits, pedestrian and zebra
   / pelican / toucan crossings, cyclists, pull-ups (safe, legal, convenient: not on zig-zags, junction mouths, bus
   stops, double yellows if known, opposite a junction), moving off. Fault level sensible (e.g. a dangerous fault only
   when real danger; no fault for something that is fine). Look for missing faults (unsafe action not marked) too.
3. Placement: the scenario happens where it says (pause position, instructAt, endAt at that junction; the actors'
   paths cross/approach where the story says), traffic/pedestrians make sense (right side of road, sensible speed, no
   car coming out of a one-way the wrong way), nothing impossible or unfair (hazard visible when asked about it).
4. Route vs evidence: the `through` way and challenges follow the evidence roads in ROUTES.md; speed limits stated
   (`state:` "at 30 mph" etc.) match the scene/evidence.

## Output
Write review/centres/<centre-key>.md (one file per centre; append a section per route), format:

```
## <route-id>: <title>
Drive checks: (leave "pending", the lead fills this in)
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / line | OK | ... |
...
Route vs evidence: OK/Minor/Wrong, one line.
Counts: OK n, Minor n, Wrong n
```
Verdicts: OK; Minor (wording or small, would not teach or mark wrongly); Wrong (would teach or mark something
incorrectly, or the scenario is in the wrong place / impossible / unfair). Be concrete: name the field and the value.
Only mark Wrong when you have checked it (scene data or Highway Code rule); say what you checked. Don't fix anything.

End your final reply with one line per route: `<route-id>: OK n / Minor n / Wrong n` and then each Wrong in one line.
Write the file progressively (after each route) so work survives a restart. If review/centres/<centre-key>.md already
has a complete section for a route, skip that route.
