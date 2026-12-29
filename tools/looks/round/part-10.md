# "The road was clear", with a car coming: where it stands (paused 29 December 2026, 12:10Z)

Right turns out of a side road. As "go" is asked, everyday traffic held just outside the `quiet` circles stands or comes 29 to 60 m off on the road joined, while the answer says the road was clear. The learner is safe; the words are untrue.

**How common** (at 71e5dfe45; each of 277 such questions in 237 sets practised twice): 43 questions in 41 sets had a car within 90 m at least once, 59 of 581 starts. Two tries can miss it.

**Data mends, on this branch, for seven sets** (bradford-thornbury-5 and -6, livingston-6, wakefield-5, yeading-london-2, oswestry-2, cumnock-5): 7 to 10 of 12 starts before, 0 after, but 1 at livingston-6. Own, p4, p14 and Skip pass on 71e5dfe45 for all but yeading-london-2 (p14, a stand of 52 s, on Douglas Crescent). Not needed if the rule below is taken.

**Yeading 1 and 2, three parked cars on Douglas Crescent away** (`kerbClear.json`): the stand goes from 52 to 34 s (pattern 14) and 49 to 10 s (pattern 2). UNTESTED otherwise: yeading-london-1 not driven, `kerbClear.test.ts` and the centre test not run. Wanted with the rule or without it.

**The rule, a trial, NOT applied, UNTESTED by the project's tests**: `was-clear-rule.patch` (made on b4df957da; `git apply`). Where the answer says "was clear", the road joined is kept clear both ways as far as traffic at its limit comes in 5.5 s.

- The seven sets without the data mends, 12 starts each: 0 with a car, but 2 at livingston-6 (46 m); with a learner 3 s late the same (47 and 49 m).
- Whole drives with and without it, patterns 4 and 14, 29 drives of 15 sets (20 were planned), means: joined stand 42 > 33 s, longest stand 27 > 24 s, longest stand in the 90 s before such a question 12 > 10 s, drive 887 > 865 s, cars within 100 m over the whole drive 8.8 > 8.3, at "go" 5.1 > 4.3. All passed the drive; stands over 47 s: 0 > 1 (not looked into).
- At "go" the road joined itself is nearly empty in most of the seven. Wakefield 5 is the emptiest: cars within 100 m 3.8 > 0.9.

**Next**: the last 5 sets of the 20; the one stand over 47 s; whether Wakefield 5 looks staged; then the rule or the data mends, not both.
