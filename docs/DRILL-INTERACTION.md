# How a drill works (from the owner's PassRank recording, 2 Dec 2026)

The owner recorded 2.5 minutes of PassRank on an iPhone, covering the roundabout drills and the reverse bay park. What
matters is how each drill is driven, not only what it includes. This file sets down their interaction model and how
ours will work and do better. It is the plan for sections 5 and 6 of the brief.

## What their drills do, step by step

1. **Pick.** A list of drill types, each with its own progress ("0 of 3 clean in a row", "Not tried yet"). One card
   at the top, "Next up", has a single big Start.
2. **Learn first.** Each drill has its own page: a top-down diagram of the junction, numbered steps (the current one
   highlighted as "Remember"), "Where people pick up faults" chips, and three tabs, Learn, Practice and Test, each
   showing its state ("Done", "Next", "0 of 3 clean"). One button at the bottom: "Practise it in the simulator".
3. **Choose the mode over the scene.** Practice, Drive or Test, then Start, on a sheet over the live 3D view.
4. **The car steers itself.** The learner never steers on a roundabout drill. They make the decisions: lane, signal,
   go or wait, and the car carries them out. On a phone this keeps the learner's attention on judgement.
5. **Commit before the junction.** The drive opens paused with the instruction ("Second exit, straight ahead onto
   Southmead Road. Which lane, and what do you signal on the way in?") and two rows of choices: "Your lane: Left lane,
   Right lane" and "Your signal: Signal left, No signal, Signal right". The button reads "Pick a lane and a signal"
   until both are chosen, then "Start driving". The lane row disappears where there is only one lane.
6. **A live status line** under the instruction: "13 mph · Approaching give way · Junction 1 / 1", then "At give-way
   line", "Pedestrian on the crossing", "On the roundabout", "Following your exit".
7. **Go or wait.** At the line the car stops. "Watch the traffic coming from your right. Go or wait?" A large live
   timer counts the gap ("5.2 s, gap on your right: go"), then Go and Wait buttons.
8. **Instant feedback** after each decision, kept on screen: "Right call. The next car is about 8.5 seconds away: that
   is a gap you are expected to take." And after the commit: "Right on both. Straight ahead: left lane, nothing on the
   way in, left signal once you pass the exit before yours."
9. **Test** has the same flow without hints. A single "GO" button, and the signal shown as a chip ("Signal left") with
   a back arrow to change it.
10. **The result card.** "Clean run" with one line ("Right of way read correctly, no hanging about"), chips (28 s,
    0.0 s waiting, 8.5 s gap taken, 0 serious) and "+10 XP". In Practice: "Practice run, not counted. Only Test runs
    count towards learning this one", with "Take the Test". Then "Try again" and "Back to practice", or "Next:
    Reverse bay park".
11. **Parking: Watch.** A raised view behind the car, the green target bay, a green pin on the reference point, three
    insets (left mirror, rear camera with guide lines, right mirror) and a "Behind" view. The Learn page has a
    top-down animation with the forward path and the reverse path in different colours, and "Step 2 of 8" reference
    points.
12. **Looking (owner's note):** their look control is a gate. The car will not move until it is pressed, and the view
    does not go to what you are meant to be looking at.

Everything is one decision at a time, with one obvious button and the scene always visible behind it.

### More from the owner's second set of recordings (3 Dec)

13. **Parking drills, Guided mode:** a blue path painted on the road, a live chip "Kerb 35 cm 0°" that turns amber when
    off (80 cm, 21°), mirror insets (left, right), a rear camera with guide lines, steering arrows, D/R, Brake and Gas.
    "Look around" turns amber when a look is due, then green once done. A "Finished" button ends the manoeuvre.
14. **A camera sheet:** Driver, Cabin, Behind, Above, Auto, Close.
15. **The result card for a faulted run:** "Completed. Keep practising. Only a run with no recorded faults counts
    towards mastery", with chips (35 s, 0 corrections, 1 minor, "68 cm from the kerb").
16. **Lessons:** chapters (Know your car, Car control, Roundabouts, Parking, On the road, Your test area, Test prep),
    each lesson with Learn, Watch, Guided and Test tabs, "The examiner marks" chips, "More about it" sections, and
    "Know this already? Quick check, 1 min".
17. **Their test area:** a centre's roundabouts (59 in Basildon, "Key" ones starred), its routes with miles, minutes,
    roundabouts and turns, and per route: "Route Preview" (a real-world map, an exit and lane quiz, turn-by-turn
    filters for roundabouts and right turns), "Drive in 3D", and "Drive it for real" (voice directions in a real car).
18. **Test mode, single-lane roundabout:** "Pick a signal" only (no lane row), then one GO button. "+10 XP".

## Surpassing, not matching

The owner's standard: every part must be better than theirs, not the same. For each part, what makes ours better:

| Part | Theirs | Ours |
|---|---|---|
| The lane and signal | Asked at a made-up roundabout | Asked at the real junction on the learner's own route; the lane row comes from the map's lanes on that approach |
| Teaching a wrong answer | A line of text | The line, and the junction from above with the lane chosen and the car it would cut across |
| Test mode | Still asks the lane and signal | Asks nothing: marked from what the learner actually does, as on the real test |
| Looking | A gate that blocks driving | The head turns to what matters and holds on it; no gate |
| The gap | A timer in a corner | The timer on the vehicle being judged, outlined in Practice |
| Parking tolerances | 45 cm | 30 cm green, 45 cm allowed, as instructors teach (the owner's rule) |
| Where faults go | The run's result | Kept with the place, feeding weak-spot coaching ("the wrong lane at the Kings Road roundabout, twice") |
| Routes | A map preview and a quiz | The same junctions drivable in 3D with the traffic that catches learners there |

## How ours will work

We take the same rhythm (learn, commit, decide, instant feedback, result, next) and add what they cannot do: our
drills run on the learner's own test-centre roads, with real traffic and pedestrians, and the camera shows the
learner what to look at.

### Driving modes

- **Decision drive (the default on a phone):** the car steers and keeps its speed; the learner makes every decision
  (lane, signal, look, go or wait, when to slow). As in their drills.
- **Full drive (the default on a computer or with a controller, and in VR):** the learner drives. The same decisions
  are marked from what they actually do.

### The commit (lane and signal)

- **The same panel** in drills, the mock test (Practice and Drive) and **Scenarios**. In Scenarios it is the first
  choice at each junction and roundabout, before the "select your next actions in order" step.
- **Better than theirs:** the junction is shown from above in a small inset while the learner chooses, with the
  chosen lane lit. A wrong choice in Practice is shown on that inset ("Left lane goes to the first and second exits").

- **Turns nobody asks about:** in Scenarios the car signals for them itself, about 4 s before (50 m in town), past any side
  road on the same side and never over a question still to be answered (`src/decision/ownTurns.ts`). A turn whose right
  answer has no signal counts as the car's own; the question and its marks stay as they are.

### Looking is real, and it goes to what matters

- **Every look turns the head to that place:** mirrors, blind spots, right, left. The scene is really there: the car
  behind in the mirror, the cyclist in the blind spot.
- **"Look around" sweeps the head** through the checks that belong to the moment (before moving off: interior mirror,
  right mirror, right blind spot) and **pauses on anything that matters**. If a cyclist is in the blind spot, the
  sweep holds on them.
- **At a give-way line, "Look right" turns the head to the traffic being judged.** The gap timer is tied to that
  vehicle; in Practice it is outlined, and the timer sits next to it, not in a corner.
- **No gate.** The car never refuses to move. In Practice, moving without looking pauses the drive like an
  instructor's hand, replays the sweep showing what was there ("A cyclist was in your blind spot"), then carries on. In
  Drive and Test it is marked, as on the real test.

### Go or wait

- **The same Go and Wait buttons** in a decision drive; in a full drive, the learner simply goes or waits.
- **The gap is marked by the approved rules** (src/examiner/rules.ts): too small, expected, or the learner's choice.
- **Feedback names the vehicle:** "Right call. The blue car was 8.5 s away: a gap you are expected to take."

### The result card

As theirs, without XP (the brief: light reward): one verdict line, chips (time, waiting, gaps taken, faults), what to
do next time, "1 of 3 clean", and one next step. "Practice run, not counted" with "Take the Test" in Practice.

### Parking

- **Watch, Guided, Test** as theirs, with the approved tolerances shown live: the kerb distance and angle turn green
  inside 30 cm and 12°.
- **Better than theirs:** the reference points are on our own car model's mirrors and wheels, and Guided coaching
  speaks at each reference point.

## Build order

1. The commit panel: Scenarios first (built: src/decision/commit.ts, asked before each junction's first decision,
   the lane row only where the map has two lanes on the approach), then drills and the mock test.
2. Look around (built: src/cockpit/lookAround.ts, the sweep holds on whoever is there and says where), then the
   look-to-the-traffic view at give-way lines and the Practice pause.
3. Go or wait with the live gap tied to a vehicle; decision drive on phones.
4. The result card and drill progress (Practice, Drive, Test; 3 clean in a row).
5. The drill list and the Learn pages: the roundabout types first, then the manoeuvres.
