# Live routes: road users still to put right

Checked with this branch's route checker on `claude/release-corrections-1` at 93b6cf94 (read only). The exact text of every fix is in `live-road-users.patch`, made on that commit: `git apply review/live-road-users.patch`. After it, the checker finds none of these.

## The car or person waited for (A and C)

| Route, challenge | File | Fix |
|---|---|---|
| gillingham-3 bowaters-back | gillinghamRoute3.ts | The pedestrian's path ended in the learner's lane: it goes on to the island, and "clear" is once they are there. |
| chichester-2 st-james-mini | chichesterRoute2.ts | The orange car, going past the learner, turns right into St James' Road across the learner's way; the four sentences about it say so. |
| kings-lynn-1 elvington-mini | kingsLynnRoute1.ts | The blue car from Elvington turned left, away from the learner: it turns right, across the way ahead; three sentences changed. |
| leeds-old-fire-station-1 oakwood-mini | leedsOldFireStationRoute1.ts | The green car went into the learner's own road: it goes on into Oakwood Lane, the lane joined. |
| pembroke-dock-2 tremeyrick-mini | pembrokeDockRoute2.ts | The green car turned into the learner's own road: it turns right in front of the learner; its words changed. |
| wolverhampton-1 leave-test-centre | wolverhamptonRoute1.ts | The white car turned in to the test centre: it goes straight on along Spring Road, across the learner's way. |
| wolverhampton-2 leave-test-centre | wolverhamptonRoute2.ts | The same car: straight on, in the lane the learner joins. |
| derby-alvaston-3 shardlow-move-off | derbyAlvastonRoute3.ts | "Clear" once the silver car is 22 m ahead, not beside. |
| bredbury-manchester-2 essex-mini | bredburyRoute2.ts | Not offered. The red car is waited for before it crosses, not after. |
| clacton-on-sea-1 st-pauls-emerge | clactonRoute1.ts | Not offered. The blue car was on another road: it comes along Marine Parade East past the end of St Pauls Road. |

Left as they are: knaresborough-1 grimbald-bridge-lights (an oncoming car at a narrow bridge), pontefract-2 leave-test-centre (a car signalling that has not turned yet: the point of that scenario), grantham-somerby-2 station-road-mini (already going round the mini-roundabout, 2.1 m away). Not solved: west-wickham-london-4 leave-test-centre (not offered; the orange car is on the parallel carriageway of Glebe Way and needs a new path).

## A gap the rules leave to the learner (D)

The point the car is waited for at, moved on so the gap is 3.6 s (4.6 s turning right).

| Route, challenge | File | Was | From | To |
|---|---|---|---|---|
| atherton-manchester-2 gloucester-mini | athertonRoute2.ts | 4.3 s | p(590.6,26.7) | p(585.8,27.2) |
| belvedere-london-1 leave-test-centre | belvedereRoute1.ts | 4.4 s | p(458.7,261.6) | p(451.2,262.9) |
| belvedere-london-2 leave-test-centre | belvedereRoute2.ts | 6.2 s | p(-56.2,-162.6) | p(-71.4,-160) |
| belvedere-london-2 picardy-mini | belvedereRoute2.ts | 4.1 s | p(359,-220.9) | p(357.7,-217.3) |
| birmingham-south-yardley-2 leave-test-centre | southYardleyRoute2.ts | 5 s | p(-621.6,-1024.2) | p(-622,-1020.6) |
| bristol-avonmouth-2 leave-test-centre | bristolAvonmouthRoute2.ts | 5.6 s | p(506.3,-929.1) | p(519,-941.3) |
| chelmsford-1 britvic-roundabout | chelmsfordRoute1.ts | 5.1 s | p(-912.8,936.3) | p(-910.8,921.6) |
| derby-alvaston-3 leave-test-centre | derbyAlvastonRoute3.ts | 5.7 s | p(-852,-989.6) | p(-855.6,-994.9) |
| durham-2 cock-roundabout | durhamRoute2.ts | 4.1 s | p(726.8,-116) | p(723.3,-113.2) |
| durham-3 stone-bridge-roundabout | durhamRoute3.ts | 4 s | p(-415.5,-1304.6) | p(-417.8,-1302.4) |
| enfield-innova-3 hoe-lane-move-off | enfieldRoute3.ts | 3.8 s | p(-609.9,169.3) | p(-608.4,168.9) |
| enfield-innova-4 carterhatch-mini | enfieldRoute4.ts | 4.8 s | p(-524.9,241.6) | p(-527.1,250.5) |
| hendon-london-2 gpw-roundabout | hendonRoute2.ts | 4.7 s | p(80.9,181.2) | p(89.7,184.6) |
| leicester-wigston-1 tigers-mini | leicesterWigstonRoute1.ts | 4.1 s | p(784.7,52.2) | p(786.1,56.2) |
| leicester-wigston-2 dorset-emerge | leicesterWigstonRoute2.ts | 4.3 s | p(356.2,-86.3) | p(351.9,-89.3) |
| preston-1 navigation-roundabout | prestonRoute1.ts | 4.3 s | p(35.6,357.9) | p(30.6,359.1) |
| salisbury-1 kelsey-right | salisburyRoute1.ts | 5.1 s | p(-283.7,740.1) | p(-280.6,739.8) |
| sidcup-london-1 ruxley-roundabout | sidcupRoute1.ts | 4.1 s | p(270.6,555.3) | p(272.1,551.4) |
| stafford-1 browning-mini | staffordRoute1.ts | 4.3 s | p(-49.5,1036) | p(-45.1,1034) |
| swindon-1 tewkesbury-roundabout | swindonRoute1.ts | 4.3 s | p(-646.1,256.1) | p(-641,256.9) |
| swindon-2 buffer-emerge | swindonRoute2.ts | 4.4 s | p(-279.3,-418) | p(-273.8,-415.2) |
| warrington-2 leave-test-centre | warringtonRoute2.ts | 5.3 s | p(507.3,49.7) | p(502.8,52.4) |
| west-wickham-london-3 station-mini | westWickhamRoute3.ts | 4.1 s | p(774.8,-264.1) | p(778.6,-265.8) |
| worksop-1 claylands-roundabout | worksopRoute1.ts | 4.3 s | p(-511.9,-667.2) | p(-514,-671.9) |
| worksop-1 sandy-lane-emerge | worksopRoute1.ts | 4.1 s | p(1170.6,711.2) | p(1167.2,714.3) |
| worksop-2 a57-roundabout | worksopRoute2.ts | 4.4 s | p(-511.9,-667.2) | p(-514.2,-672.9) |

## Wording (E)

Only sheffield-middlewood-road-2 southey-green-right is left (not offered): "next road on the right" is said before Avisford Road.
