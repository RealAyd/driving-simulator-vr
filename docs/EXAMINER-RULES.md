# Examiner engine: marking rules (draft for the owner)

Status: **approved by the owner on 3 Dec 2026**, with the answers below. Built in src/examiner/ (rules.ts,
progress.ts, debrief.ts). Each rule says where it comes from:

- **DVSA**: how examiners mark, from the DL25 marking sheet and DVSA's published guidance.
- **Ours**: a number or rule this simulator needs, because DVSA does not publish one. These are proposals to change.

The mock test already marks most of the headings below (src/assessment/mockTest.ts, src/test/manoeuvres.ts). The
engine will take those over, so today's mock test and the new drills mark the same way.

## 1. Grades (DVSA)

| Grade | Meaning | Effect on a test |
|---|---|---|
| Driving fault (minor) | Not dangerous on its own | More than 15 is a fail |
| Serious | Could have been dangerous | Any one is a fail |
| Dangerous | Caused actual danger to someone, or to property | Any one is a fail |

Two more DVSA rules the engine follows:

- **Repeated driving faults can become serious.** An examiner marks a fault serious when the same one shows a habit
  (for example, no mirror checks at several junctions). **Ours:** the same driving fault 3 times or more in one drive
  becomes one serious fault under that heading.
- **The examiner's grade depends on what was around.** No mirror check with nothing behind is a driving fault; with a
  car close behind and braking, serious. Each rule below grades by what other road users were doing at that moment.

## 2. Faults the engine records

Every fault is stored with its heading, grade, the place (position and the road's name), the time into the drive,
and the evidence (speed, gap, what was looked at). That record feeds the debrief, weak-spot coaching and the fault feed
for the Practical app.

| Heading (DL25) | What the simulator measures | Driving fault | Serious | Dangerous |
|---|---|---|---|---|
| Junctions: observation | Looks right, left and right again before emerging; the view into the new road | A look missing, or more than 3 s old, with no one coming | Emerging with a look missing while someone was coming | Another road user had to brake hard or swerve |
| Junctions: approach speed | Speed 20 m before the turn | Over 15 mph turning (today's draft) | Over 22 mph turning | Lost the lane on the turn |
| Junctions: turning right | Position and timing when turning across traffic | Cut the corner, or a late position | Turned in front of an oncoming vehicle that slowed | Oncoming vehicle braked hard |
| Mirrors: before signalling, changing direction, changing speed | Mirror looks in the 5 s before the action | Missed with nothing close behind | Missed with someone within 2 s behind | Someone behind braked hard or swerved |
| Signals: necessary, correct, timed | The indicator against the route and other road users | Missing or late with nobody to mislead | Wrong way, or misleading someone who acted on it | Someone pulled out on a wrong signal and had to stop |
| Response to signs and road markings | Stop lines, no-entry, give-way lines, lane arrows | Over a stop or give-way line before stopping | Ignored a no-entry, or a stop sign without stopping | Drove into a conflict because of it |
| Traffic lights | The light when crossing the stop line | Waited on green with the way clear (hesitation) | Crossed on amber when it could stop | Crossed on red |
| Positioning: normal driving, lane discipline | Distance from the kerb and centre line, the lane on multi-lane roads and roundabouts | Too far out or in, or a wrong lane, with nobody affected | Straddled lanes or took the wrong lane and someone had to slow | Someone had to brake hard or swerve |
| Clearance | Distance passing parked cars and cyclists | Under 1 m from a parked car | Under 1.5 m passing a cyclist | Contact, or someone had to swerve |
| Following distance | Time gap to the vehicle ahead | Under 2 s for more than 5 s | Under 1 s | A collision was only just avoided |
| Use of speed | Against the limit | Up to 3 mph over, for under 3 s | Over the limit otherwise | 10 mph or more over, or any excess next to pedestrians |
| Progress: appropriate speed | Speed against the conditions and the limit | More than 10 mph under on a clear road for more than 10 s | Holding up traffic for a long stretch | (not used) |
| Progress: undue hesitation | Waiting when a safe gap came (see section 4) | Each gap the learner should have taken | 3 or more in one drive (the habit rule) | (not used) |
| Pedestrian crossings | Stopping for someone on or waiting at a zebra | Late, harsh braking for the crossing | Not stopping for someone waiting to cross | Not stopping for someone on the crossing |
| Moving off: safety, control | All-round checks, blind spot, signal if needed | Blind spot missing with nobody near | Moved off into someone's path | Someone had to brake hard or swerve |
| Control: steering, footbrake, parking brake | Harsh braking without a reason; rolling back; the parking brake at a stop | Rolled back under 0.5 m | Rolled back into the car behind's space | Contact |
| Awareness and planning | Reacting late to a hazard the scene showed | Late reaction with time to recover | Late reaction that made someone else act | Contact, or a near miss |
| Collision | Contact with a vehicle, person, cyclist or object | (not used) | Kerb mounted with a wheel | Any contact with a road user or object |

## 3. Commit before the junction (ours, built on DVSA lane discipline)

Before a roundabout or a marked junction, the drive pauses and asks for the lane and the signal, for example:
"Second exit, straight ahead onto Southmead Road. Which lane, and what do you signal on the way in?"

- **Practice and Drive:** a wrong answer is taught on the spot (the right lane and signal, and why), then the drive
  carries on.
- **Test:** no pause and no question. The lane and signal the learner actually uses are marked under Positioning:
  lane discipline and Signals.
- **The right answers** come from the road markings in the map data. Where there are none, the Highway Code default
  applies: left lane for the first exit, left lane for straight ahead unless marked, right lane for exits past 12
  o'clock.

## 4. Gap judgement (ours: DVSA gives no figures)

A **gap** is the time until the nearest vehicle that matters reaches the point where the learner's path crosses or
joins its path, at its current speed. The simulator shows it live in Practice ("2.1 s gap on your right: wait.").

| Situation | Too small to take | Expected to take |
|---|---|---|
| Turning left into a road | Under 4 s | 6 s or more |
| Turning right, or crossing a road | Under 5 s | 8 s or more |
| Joining a roundabout | Under 4 s from the vehicle on the roundabout | 6 s or more |
| Turning right across oncoming traffic | Under 5 s | 8 s or more |

- **Pulling into a gap that is too small:** serious if the other vehicle slowed, dangerous if it braked hard (over
  3 m/s²) or swerved, otherwise a driving fault.
- **Not taking an expected gap:** undue hesitation, a driving fault each time; three in one drive becomes serious.
- **Between the two figures:** the learner's choice, never marked.
- **The debrief line:** "Right call. The next car was about 8.5 seconds away: that is a gap you are expected to take."

## 5. Observation (DVSA, with how the simulator sees it)

DVSA marks what the driver looks at, not what the car's cameras and sensors show. The simulator counts:

- **On a phone or computer:** the look buttons (mirrors, left, right, over each shoulder) and the "Look around"
  action. Look around turns the head through both shoulders and takes 2 s; it is required before moving off and
  during every manoeuvre.
- **In VR:** real head movement (section 9 of the brief). A mirror check is the head facing the mirror for 0.3 s or
  more. A blind-spot check is the head turned 70° or more towards that side.
- **The reversing camera and sensors are never observation.** Using them is allowed, but a manoeuvre with no looks
  round is marked as if they were not there.
- **A look is fresh for 3 s** at junctions and when moving off. An older one does not count (today's rule).

## 6. Modes and passing a drill (from the brief)

| Mode | Hints | Marked | Counts towards the drill |
|---|---|---|---|
| Practice | On | Shown, not counted | No |
| Drive | Off | Shown, not counted | No |
| Test | Off | Yes | Yes |

- **A drill is passed after 3 clean Test runs in a row**, shown as "1 of 3 clean".
- **A clean run has no faults of any grade** (no driving faults either), as the brief's example says: "only a run
  with no recorded faults counts".
- **Any faulted Test run sets the count back to 0.**

## 7. Manoeuvres

What DVSA marks, for every manoeuvre: control, accuracy, and observation all the way through. The examiner allows
corrections ("shuffles") as long as they are made safely and with fresh observation.

| Manoeuvre | Finished well (green) | Driving fault | Serious |
|---|---|---|---|
| Parallel park | Within 30 cm of the kerb (up to 45 cm allowed) and straight to within 12°, within 2 car lengths of the car ahead | 45 to 90 cm from the kerb, or over 12° off straight, or touching the kerb | Over 90 cm out, mounting the kerb, or contact with the parked car |
| Reverse bay park | Inside the bay lines, straight to within 10° | A wheel on a line | Ending in another bay, or contact |
| Forward bay park, and reversing out | As reverse bay park | As reverse bay park | As reverse bay park, or reversing out without looking round |
| Pull up on the right and reverse 2 car lengths | Within 30 cm of the right-hand kerb (up to 45 cm allowed) after reversing | 45 to 90 cm out, or touching the kerb | Crossing in front of an oncoming vehicle; mounting the kerb |
| Emergency stop | Brakes on within 1.6 s of "Stop!" (today's rule), straight, no skid | Brakes on in 1.6 to 2.6 s | Over 2.6 s, or leaving the road |

- **Looking round:** missing before reversing is a driving fault. Reversing on while someone comes near is serious.
  Carrying on into their path is dangerous.
- **Rejoining the traffic** after a manoeuvre is marked as Moving off. That is where most fails happen ("Rejoining is
  the marked bit").
- **The tolerances above are PassRank's 45 cm and 12°** for the green zone, plus our own outer limits. DVSA asks for
  "reasonably close to the kerb" without a figure. Many instructors teach about 30 cm; see question 3.

## 8. The short mock (8 to 12 minutes, one manoeuvre)

The real rule, unchanged: **any serious or dangerous fault fails, and so do more than 15 driving faults.**

A real test lasts about 40 minutes, so 15 driving faults in 10 minutes would be a very poor drive that still passes.
The results screen therefore also shows the driving-fault **rate**:

- "Pass. 4 driving faults in 10 minutes: at this rate about 16 in a full test" is shown as "Pass, but not test
  ready".
- Ready means up to 3 driving faults in a 10-minute mock: about 12 in a full test, inside the limit with room to
  spare.

## 9. The debrief

After every run, in this order:

1. **The verdict**, in one line: "Clean run: right of way read correctly, waited for the gap, took it, no
   hesitation." Or: "Not clean: 2 things to work on."
2. **Each fault:** what happened, where, and what to do next time ("No look right before pulling out at Kings Road.
   Next time: look right, left, right again just before you go").
3. **Faults by heading**, and time waited at give-way lines.
4. **One next step:** "Next: two-lane roundabout" or "Retry: you hesitated at the line".

## The owner's answers (3 Dec 2026)

1. **Grades:** the driving fault, serious and dangerous columns stand as drafted.
2. **Manoeuvre tolerances:** 30 cm from the kerb is good; up to 45 cm is allowed (not a fault).
3. **The short mock:** the real rule. More than 15 driving faults, one serious or one dangerous fault is a fail. No
   scaled limit.
4. **A clean drill run:** zero faults of any grade.

Not answered yet, so held as shown:

- **The habit rule** (question 2): built but **off** (`HABIT_SERIOUS_AT` in src/examiner/rules.ts), because turning it
  on turns some passes into fails.
- **Gap times** (question 4) and **use of speed** (question 7): in use as drafted until the owner changes them.

## Questions for the owner (as first asked)

1. **Grades.** Are the driving fault, serious and dangerous columns in section 2 right? Mark any you would grade
   differently.
2. **The habit rule.** Should the same driving fault 3 times in one drive become serious? (Recommended: yes, as
   examiners do.)
3. **Manoeuvre tolerances.** Use PassRank's 45 cm and 12° as the green zone, or a tighter 30 cm? (Recommended: 30 cm
   green and 45 cm still no fault, so learners aim for what instructors teach.)
4. **Gap times** in section 4. Do they match what you teach?
5. **A clean drill run.** Does it need zero driving faults, or only no serious or dangerous ones? (Recommended: zero,
   as the brief says.)
6. **The short mock.** Is the real rule plus the "test ready" rate line right? Or should a short mock fail on its
   own scaled limit (more than 5 driving faults)?
7. **Use of speed.** Is up to 3 mph over the limit, for under 3 seconds, a driving fault rather than serious?
