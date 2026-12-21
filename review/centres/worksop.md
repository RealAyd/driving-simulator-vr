# Worksop (worksop)
Routes: worksop-1, worksop-2
COUNTS: OK=12 Minor=3 Wrong=1

## worksop-1
Route-level: Follows its evidence roads (Shireoaks Common, Claylands Avenue, Gateford Road, Sandy Lane, Shireoaks Road/Row) via the `through` points. Speed limits match the scene (Gateford Road 30, Sandy Lane west 40, Babbage Way 30; Coach Road, Claylands Avenue, Shireoaks Common unmapped). No em dashes in learner-facing text. A57 roundabout arms checked against the scene ring `trunk-4448000`: arm axes Shireoaks Common 284 deg, A57 north 357, Claylands Avenue 94, A57 south 167, so from Shireoaks Common the A57 north is exit 1 and Claylands Avenue (opposite) exit 2, ahead, as coded.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Car heads WNW down the way out to Coach Road (NE-SW); a right turn to the NE; white car comes SW down Coach Road from the right; look right, give way, then right and left is correct. |
| 2 | claylands-roundabout | OK | Second exit, ahead (A57 north is exit 1); no signal on approach (HC 186); black car from A57 south entry passes the Shireoaks Common entry from the right; pause 11 m from the ring centreline. |
| 3 | claylands-pull-up | OK | (-16.4,-505.3) on Claylands Avenue; no other road within 60 m; MSM, handbrake, neutral, cancel signal right. |
| 4 | claylands-move-off | OK | Cyclist comes from behind on the car's right (x -20 vs car -16.4, car facing south) and passes; mirror plus blind spot, wait, then go is correct. |
| 5 | babbage-crossing | Minor | Geometry correct: stop line (scene along 16.69 m on gateford-road-28761264) at (1327.9,555.2), crossing at (1329.7,558.2), pedestrian starts on the car's left. But the `clear` stage is shown `lights:'red'` (worksopRoute1.ts:348) with the state "Still at the crossing." while the go answer and hesitation say "the lights were green" (:391,:396); other routes word this "At the stop line. The lights have turned green." |
| 6 | gateford-mini | OK | Scene mini `mini-313061226` has three arms (Gateford Road N and S, Sandy Lane W); from N, Sandy Lane is the right turn; red car from Sandy Lane (the right) going to Gateford Road south crosses the car's entry; signal right, give way to the right is correct. |
| 7 | sandy-lane-emerge | OK | Car heading NNW on the Sandy Lane arm; Babbage Way to the right (NE), Sandy Lane west (40 mph) to the left; blue car down Babbage Way from the right into the near lane; pause 7.3 m from the junction node. |
| 8 | coach-road-right | Minor | Directions correct (heading SE on Shireoaks Common, Coach Road to the SW, silver car oncoming from the roundabout; no road on the right between instructAt and Coach Road). But the waiting point (-633,-881.5) (worksopRoute1.ts:49,:547) is 13.2 m short of the Coach Road junction node (-624.5,-871.4), so the car's front sits about 8 m short of the mouth, not at the turning point. Check the paused picture. |

## worksop-2
Route-level: Follows its roads (A57, Gateford Road, Lady Walk, Fulmar Way, Kingfisher Walk, Claylands Avenue); Gateford Road limits 40/unmapped match the scene. No em dashes. ROUTES.md (not learner-facing) has two wrong statements: route 2 does not drive through the Ashes Park Avenue lights (scene signals-3 at (679,-1028) is west of the Kingfisher Walk exit and the car turns east; ROUTES.md:109), and coming back NW on Shireoaks Common from the roundabout, Coach Road is a LEFT turn, not "right into Coach Road" (ROUTES.md:110). The code's own header comment is correct.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | a57-roundabout | Minor | Correct: A57 north is exit 1 from Shireoaks Common, so turn left with signal left. But it is the same pause point, same black car on the same ring path and same give-way decision as worksop-1 #2 (worksopRoute2.ts:34 vs worksopRoute1.ts:38). Only the signal differs, so it is close to a repeated scenario (ROUTE_TEMPLATE_RULES "no scenario is repeated" / "a shared place tests something new"). |
| 2 | lady-walk-turn | OK | Heading east on Gateford Road (40 mph); Lady Walk is the first road on the right (south) after instructAt; silver car oncoming westbound; MSM plus position, wait, look into Lady Walk, go is correct. |
| 3 | lady-walk-pull-up | OK | (318.6,-815.7) is about 75 m past Mosgrove Close (joins at (295,-886)) and 42 m before The Mallards (324.4,-773.5); clear of both by well over 10 m. |
| 4 | lady-walk-move-off | OK | Cyclist comes down Lady Walk from behind on the right and passes; mirror plus blind spot, wait, then go is correct. |
| 5 | fulmar-emerge | OK | Heading east, end of Fulmar Way at Kingfisher Walk; left turn is north; blue car comes north from the right (south) into the lane the car joins. |
| 6 | kingfisher-emerge | OK | Heading NE to Gateford Road (40 mph); right turn to the ESE; red car from the right (east); the "look left ... out of the Ashes Park Avenue lights" text is right (lights are NW, to the left). |
| 7 | claylands-turn | OK | Heading south on Gateford Road; Claylands Avenue on the right (Hamilton Street opposite, a crossroads); orange car oncoming northbound; no earlier road on the right. |
| 8 | claylands-roundabout | Wrong | Claylands Avenue (arm axis 94 deg) and Shireoaks Common (284 deg) are opposite arms of the four-arm A57 roundabout. From Claylands Avenue the exits are A57 south (1), Shireoaks Common (2, ahead), A57 north (3, right), the mirror of worksop-1 #2, which correctly calls the same pair "second exit, ahead". Yet the instruction is "turn right" (worksopRoute2.ts:517), a right signal is required with a minor fault for not giving it (:536-537), and the explain says signal right. HC 186: going ahead, no signal on approach, then signal left after passing the exit before. A right signal here would mislead drivers waiting at the A57 south entry. Also the pause (-436.9,-668.9) is 15 m from the ring join, further back than the give way line. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- worksop-2 / claylands-roundabout: Shireoaks Common is the 2nd exit, straight ahead, from Claylands Avenue (opposite arms; worksop-1 treats the reverse as "second exit, ahead"). It is instructed as "turn right" and marks the right signal as required (no-signal minor). HC 186 needs no signal on the approach for ahead. src/decision/routes/worksopRoute2.ts:517, :536-537, explain line after :541.
## MINOR (one line each)
- worksop-1 / babbage-crossing: clear stage is shown red (worksopRoute1.ts:348) with the state "Still at the crossing." while the feedback says the lights were green (:391, :396). State should say the lights have turned green.
- worksop-1 / coach-road-right: the waiting point is 13.2 m short of the Coach Road junction node (worksopRoute1.ts:49, :547), so the car's front is about 8 m short of the turning point.
- worksop-2 / a57-roundabout: same pause, same black car and same give-way decision as worksop-1 claylands-roundabout; only the exit and signal differ (worksopRoute2.ts:34, :85).
- worksop-2 route-level (docs only): ROUTES.md:109 says route 2 drives through the Ashes Park Avenue lights (it does not). ROUTES.md:110 says "right into Coach Road" (from Shireoaks Common northbound it is a left).
