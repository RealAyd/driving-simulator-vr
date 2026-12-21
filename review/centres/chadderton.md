# Chadderton (chadderton)
Routes: chadderton-1, chadderton-2
COUNTS: OK=13 Minor=1 Wrong=2

Method: route files read in full; scenes `public/scenes/chadderton-route-{1,2}.json.gz` decoded; the car's planned line
recomputed with the app's own `decisionPath` (as `tools/centres/route_geo.mjs` does) and checked for U-turns; every pause
point measured against the scene's roads, rings, stop lines and crossings. No em dashes in any learner-facing text.

## chadderton-1
Route-level: follows the evidence roads (Broadgate, Grimshaw Lane, Greengate, Mainway East and its roundabout, the
Greengate Roundabout, Hollinwood Avenue; Semple Way unnamed by sources, as ROUTES.md says). Speed limits in the text
match the scene (Greengate 40 north of the M60 and 30 at the roundabout, Mainway East 20). The planned line has no
U-turns (one sharp, legal left from Hollinwood Avenue on to Semple Way at Hollinwood).

| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Way out meets Broadgate on its west side; left is north; white car comes north in the near lane from the right, then past. |
| 2 | broadgate-pull-up | OK | Broadgate at (1,-425.7) has no junction within 300 m either way in the scene; kerb-side, mirrors, signal, handbrake/neutral/cancel right. |
| 3 | broadgate-move-off | OK | Cyclist 17 m behind at the check, past at the clear; blind spot required, left signal a distractor. |
| 4 | mainway-right | OK | Only side road between the instruction and Mainway East is on the left (unclassified, (-387.7,-857.8)), so "next road on the right" is Mainway East; car waits just left of the centre line; silver car oncoming northbound. |
| 5 | mainway-roundabout | OK | Ring traced clockwise from the Mainway East entry: Andover Avenue 1st, Kingsway 2nd, Mainway East 3rd; right signal, green car from Kingsway on the right; stop about 4 m from the circulating edge. |
| 6 | mainway-emerge | OK | Right on to Greengate south; blue car northbound in the near lane from the right; look left required for the far lane. |
| 7 | greengate-crossing | OK | Clockwise from the Greengate entry: Greengate East 1st, Hollinwood Avenue 2nd; crossing (signal-8621384565) and stop line at (-466,668.7) are where the pause is; pedestrian from the car's left; clear stage turns green once the pedestrian is across (runner.ts redNow), matching the feedback. |
| 8 | broadgate-roundabout | OK | From the junction 21 entry, the M60 slip joins (entry only) before Broadgate north: first exit, signal left; black car comes round from Gateway Crescent on the right. |

## chadderton-2
Route-level: roads match ROUTES.md (Broadgate, Broadway, Whitegate Lane, Eaves Lane, Foxdenton Lane, Grimshaw Lane), but
the planned line does not cross Broadway into Foxdenton Lane: it takes Eaves Lane's left-turn arm on to Broadway
southbound and U-turns round the end of the central reservation at about (490,1) (heading 210° to 360° in about 15 m),
then turns left into Foxdenton Lane (see WRONG). Speed limits in text match (Whitegate/Eaves 30, Foxdenton 20).

| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Right out on to Broadgate (south); white car northbound in the near lane from the right; look left required for the far lane. |
| 2 | broadgate-roundabout | Wrong | Exit count and signals right (Gateway Crescent 1st, Broadgate to junction 21 2nd; M60 slip entry only), but the "At the give way line" stop is about 22 m short of the line (see WRONG). |
| 3 | eaves-mini | OK | Mini-roundabout (mini-1864954274), Eaves Lane is left; yellow car from Thompson Lane (arm from the south-east, ahead-right) turns right round the disc across the car's entry. |
| 4 | eaves-crossing | Wrong | "Follow the road ahead" but the car stops in the left-turn arm and then turns left and U-turns on Broadway (see WRONG). |
| 5 | foxdenton-pull-up | OK | 20 mph straight; nearest side road is a Foxdenton Lane spur on the right 23 m ahead (more than 10 m). |
| 6 | foxdenton-move-off | OK | Cyclist 18 m behind at the check, past at the clear. |
| 7 | bend-emerge | OK | Scene marks the arm's start as give-way (grimshaw-lane-30802418 ends.start); Grimshaw Lane west is on the right, Broadgate left (a 91° left); blue car comes from the right round the bend into the lane the car joins. |
| 8 | centre-right | Minor | Correct decision, but the car waits about 26 m short of the way in, with its front at the way out's mouth (documented engine limit). |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- chadderton-2 / broadgate-roundabout: the line and clear stop (-267.3,577.4) is on two-way Broadgate, 7 m before it splits into its one-way entry (broadgate-63223369 from (-261.3,581.6) to the ring at (-241.4,583.3)). On the car's line it is about 27 m from where the entry meets the ring, so the front of the car is about 22 m short of the give way line (56 m from the ring's middle; ring radius 31 m). Yet the state says "At the give way line" and Go is marked dangerous, although the black car (at (-253,601.5)) would reach the entry about 2.6 s later, before the car could get there. For comparison, route 1's stops are about 10 m from the ring join. chaddertonRoute2.ts:37, :165-166.
- chadderton-2 / eaves-crossing: the instruction is "Follow the road ahead, please." (:288), but the stop (515.3,-14.3) and held lights (511.2,-14.1) are on eaves-lane-1186540240, Eaves Lane's left-turn arm on to Broadway southbound (:293, :299-301; endAt (493.9,-3.1) on Broadway southbound, :294). The planned line then turns left and U-turns round the nose of Broadway's central reservation at about (490,1), drives north, and turns left into Foxdenton Lane. This breaks ROUTE_TEMPLATE_RULES 6.2 ("no U-turns") and ROUTES.md's "across into Foxdenton Lane". The straight-over link is in the scene (unnamed b6189-1186540266, (501.12,-25.23) to (493.44,-39.47), about 16 m), but the planner refuses unnamed roads under 40 m (src/test/route.ts:69, :317). Through points chaddertonRoute2.ts:62.
## MINOR (one line each)
- chadderton-2 / centre-right: waits at (-508.7,346.7), about 26 m before the way in, across the mouth of the way out (chaddertonRoute2.ts:48, :543). ROUTES.md explains it (a stop on a stretch the route drives twice), but the picture is not at the point of turning.
- chadderton-2 route-level (docs only): ROUTES.md says the Foxdenton Lane pull-up stretch has "no side roads", but a Foxdenton Lane spur (way 1370373066) joins on the right 23 m ahead. ROUTES.md also says "2 of 8 known junctions ... Not met", although the 12 December bar (ROUTE_TEMPLATE_RULES 3.3, OWNER_REVIEW_STANDARD 7) is at least 2 of 8, so it is met.
