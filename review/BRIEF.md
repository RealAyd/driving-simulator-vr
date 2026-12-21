# Per-centre scenario review brief (read-only review; do not change any code, do not commit or push)

Repo: /home/user/driving-simulator-vr (read AGENTS.md first). You review ONE centre. Write your findings ONLY to
review/centres/<centre>.md (create it). Do not edit any other file. No network posting; route lines are IP.

Inputs:
- Route files: src/decision/routes/<camelCentre>Route<N>.ts (+ ...Paths.ts for actor/vehicle paths).
- Evidence and notes: content/packs/<centre>/ROUTES.md (and HOW_WE_BUILT_IT.md if present); src/decision/routeEvidence.json (key <centre>-<N>).
- Rules: docs/EXAMINER-RULES.md, content/packs/ROUTE_FORMAT.md, content/packs/ROUTE_TEMPLATE_RULES.md, content/packs/OWNER_REVIEW_STANDARD.md.
- Scene / map data (roads, names, speed limits, junction geometry): public/scenes/ (find the route's `scene` id), and content/sources/pass2/<centre>/ if present.
- Assessment engine for what buttons/faults mean: src/decision/assess.ts, route.ts, turnButtons.ts, beforeAfter.ts (skim only as needed).
- Only review routes listed for this centre (given below).

For EACH challenge (scenario / decision point) of each route check:
1. Examiner instruction right for that junction (direction, exit number counted on the real layout incl. slip roads, road names), clearly worded, no em dashes (—) anywhere in learner-facing text.
2. Correct answer (accepted sequences) and faults right under the Highway Code and DVSA DL25 marking (mirrors before signal/speed change, signals, priority/give way, lane choice, speed limits, pedestrian crossings, pull-ups / moving off).
3. The pause position / place coordinates match the junction it names (compare to scene road geometry), actors (cars, pedestrians, cyclists) behave sensibly, nothing impossible or unfair (e.g. hidden actor the learner is marked for, signal shown wrongly).
4. Route follows its evidence roads; speed limits stated/assumed match the scene/evidence.
Also scan briefing/state/feedback text for em dashes and wrong road names.

Verdicts per challenge: OK / Minor (wording, small) / Wrong (would teach or mark something incorrectly). Be precise
and conservative: only call Wrong with concrete evidence (file:line, the rule broken). One line of why each.

Output format for review/centres/<centre>.md:
```
# <Centre name> (<centre>)
Routes: <ids>
COUNTS: OK=<n> Minor=<n> Wrong=<n>

## <route-id>
Route-level: <one or two lines: evidence roads followed? speed limits? anything else>
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | ... | OK | ... |
...

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- ...
## MINOR (one line each)
- ...
```
Finish by replying with just the COUNTS line and the WRONG list.
Scratch scripts: put them ONLY in /tmp/claude-0/s/873873586756/scratchpad/<centre>/ (other reviewers share the scratchpad). A fault that would mark a correct learner, accept an unsafe action, or text stating a wrong speed limit is Wrong, not Minor.
Known engine issue (already reported): src/decision/beforeAfter.ts:25 drops the second merged stage's rule when the first has one with the same id (e.g. 'horn'). Mention briefly per challenge where it applies; don't re-derive.
