## Scope

- 22 centres not live at 376488c (32 routes) plus 20 new routes at live centres = 52 routes (centre-routes.json and sim/index.html buttons).
- tolworth-london-3 and -4: scenarios reviewed by reviewer 1 (the lead's instruction); only drive checks here. Unasked notes from a scene check are in centres/tolworth-london.md (t-3 king-charles-pull-up 4.8 m from Britannia Road and on the zebra zig-zags; t-4 ravenswood-pull-up opposite Selbourne Avenue; t-4 PRINCES_CAR drives one-way Princes Avenue the wrong way).
- farnborough-3 has a route file but is not in centre-routes.json or the buttons: not reviewed.
- Other route files not listed on the branch (bromley, cambridge, cheetham hill, dudley, featherstone, ipswich, mitcham, norwich, nottingham, paisley, peterborough, portsmouth, reading, worcester): not in scope.

## Patterns (one fix each would cover many routes)

1. **Pull-ups near junctions and bus stops.** Six Wrongs are pull-ups within 10 m of a side road (often on the right, or just past one) or at a bus stop (HC 243): warwick, goodmayes, greenock, belvedere-3, huddersfield-1/2. The pull-up junction check looks only at side roads on the left and ignores bus stops and zig-zags.
2. **"Next road on the left/right" / "end of the road" given before an earlier junction.** pinner (joel-zebra), uxbridge-2, east-kilbride, huddersfield-2, bodmin-4, kingstanding-2. Worth an automatic check: the first junction on the instructed side after instructAt must be the turn.
3. **Traffic that is not a conflict marked as one.** The waited-for road user's path ends or turns off before the junction, or never enters the car's way, yet going is marked dangerous: bletchley-4, clacton-1, chingford, west-wickham-4, burgess-hill (vanishes in view), pembroke-dock-4 (blue car on the left at a mini-roundabout), west-wickham-3 (car from the left described as from the right). Worth an automatic check: at the line pause the actor must reach the car's way.
4. **Stated speeds not matching the scene's limit** (shown `state`): east-kilbride (30 vs 40), pontefract-2 (40 vs 30), glasgow-anniesland (30 vs 20); smaller ones in Minors.
5. **Move-off clear stage** (Minor, nearly every route): `fresh-blind-spot` is serious with the road clear (DL25: usually a driving fault); `no-signal` is a minor when nobody benefits (HC 159 says signal if necessary). The `pulled-into-cyclist` message says "beside you, in your blind spot" when the cyclist is 19-20 m behind.
6. **Generated text** (Minor): "close, close." and doubled verbs in `pulled-out`/`explain` of emerging scenarios; "Mini-mini-roundabout" titles (pinner, chingford).
7. **Waiting points for right turns 15-20 m short of the side road's mouth** (Minor, several routes).
8. **BEFORE merges** ask for mirrors/signal at a stopped line pause (the HC puts them on the approach); this is the owner's beforeAfter rule, so not counted.

