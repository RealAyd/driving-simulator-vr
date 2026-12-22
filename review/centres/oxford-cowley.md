# oxford-cowley

## oxford-cowley-1: Oxford (Cowley): Hollow Way, The Slade and Dene Road
Branch `claude/build-rows-92-99`, file `src/decision/routes/oxfordCowleyRoute1.ts`.
Drive checks: run by the builder, not repeated here.
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | hollow-way-right / approach | OK | Direction and road names match the scene; white car from the right on Hollow Way, about 3.4 s away: wait. |
| 2 | hollow-way-right / clear | OK | Looks right and left again, then goes. |
| 3 | slade-mini / approach | Wrong | The blue car is not a conflict: it comes from Horspath Driftway and leaves by Hollow Way behind the learner, so it never crosses in front (nearest about 3 m). Going is marked dangerous. It should go round past the learner. (src/decision/routes/oxfordCowleyRoute1.ts:124) |
| 4 | slade-mini / clear | OK | Looks right again, then goes. |
| 5 | slade-crossing / approach | OK | Signal crossing on The Slade as mapped, red, pedestrian crossing; mirror, stop. |
| 6 | slade-crossing / clear | OK | Green and the pedestrian across: go. |
| 7 | slade-pull-up / approach | OK | Mirrors, signal left; The Slade is clear of side roads and bus stops for 10 m either way, 0.3 m from the kerb. |
| 8 | slade-pull-up / stopped | OK | Park, then cancel the signal. |
| 9 | slade-move-off / check | OK | All-round look; the cyclist comes past from behind on the right, so waiting is right. |
| 10 | slade-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark a driving fault (minor). Same in every route (one shared rule). |
| 11 | dene-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Dene Road; mirror, slow and stop. |
| 12 | dene-pedestrian / held | OK | Goes once the pedestrian is across. |
| 13 | dene-second-pedestrian / approach | OK | Pedestrian steps off the kerb about 45 m ahead on Dene Road; mirror, slow and stop. |
| 14 | dene-second-pedestrian / held | OK | Goes once the pedestrian is across. |
| 15 | dene-right / approach | OK | Direction and road names match the scene; black car from the right on Hollow Way, about 3.4 s away: wait. |
| 16 | dene-right / clear | OK | Looks right and left again, then goes. |
Route vs evidence: OK. 54% on traced roads by the checker; ROUTES.md and routeEvidence.json say the same. It carries "evidence weak" at the top.
Counts: OK 14, Minor 1, Wrong 1
