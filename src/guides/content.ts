/**
 * "How to do it": every word of the guides, and of the guide's own buttons, in one place. Pure data: no DOM, no scene.
 *
 * Each guide is `{id, mode, title, steps:[{id,text}], rules:[{id,text}]}` with stable ids, so a translation can be
 * keyed by them (`guideStrings()` below gives the flat key to English text map; the keys never change with the
 * wording). The steps are taken from the app's own rules, so a guide never contradicts the marking:
 * src/decision (ownerRules, turnButtons, steps) for Scenarios, src/assessment and src/test/manoeuvres for the mock
 * test, src/lessons/syllabus for Guided Practice, src/examiner/rules and docs/EXAMINER-RULES.md for the grades and
 * tolerances. tests/unit/guides.test.ts checks them against the engine. Where the app has no rule, the Highway Code
 * and DVSA's National standard for driving cars, in our own words.
 *
 * Writing rules: 5 to 9 steps a guide, one short line each, plain words, no em dashes.
 */

export type GuideMode='scenarios'|'mock'|'guided'|'free';
export const GUIDE_MODES:readonly GuideMode[]=['scenarios','mock','guided','free'];

export interface GuideLine{id:string;text:string}
export interface Guide{
  id:string;
  /** The practice mode it belongs to. */
  mode:GuideMode;
  /** Other modes that list it too (the manoeuvres are asked in the mock test and practised in Guided Practice). */
  also?:readonly GuideMode[];
  title:string;
  steps:readonly GuideLine[];
  /** What is marked, or the rule behind the steps. */
  rules:readonly GuideLine[];
}

/** The guide's own labels (buttons, headings, the camera). */
export const GUIDE_UI={
  open:'How to do it',
  close:'Close',
  back:'Back',
  next:'Next',
  replay:'Replay',
  all:'All guides',
  rules:'Rules',
  camera:'Camera',
  'view-behind':'Behind the car',
  'view-above':'From above',
  'view-seat':'Driver\'s seat',
  'mode-scenarios':'Test Route Scenarios',
  'mode-mock':'Mock test',
  'mode-guided':'Guided Practice',
  'mode-free':'Free Drive',
  'step-of':'Step {n} of {total}'
} as const;
export type GuideUiKey=keyof typeof GUIDE_UI;

const g=(id:string,mode:GuideMode,title:string,steps:readonly [string,string][],rules:readonly [string,string][],also?:readonly GuideMode[]):Guide=>
  ({id,mode,title,steps:steps.map(([id,text])=>({id,text})),rules:rules.map(([id,text])=>({id,text})),...(also?{also}:{})});

export const GUIDES:readonly Guide[]=[
  // ---- Test Route Scenarios: the decision sequence, as the decision engine marks it ----
  g('scn-how-it-works','scenarios','How a scenario works',[
    ['listen','The examiner gives an instruction. The car drives itself.'],
    ['pause','At each challenge the scene stops. Take your time: thinking is never marked.'],
    ['first','"What first?": choose the first check or action.'],
    ['next','"What next?": choose the next one. One step at a time.'],
    ['see','Tap a mirror or a look and the camera shows you that view.'],
    ['undo','Undo takes back the last choice.'],
    ['decide','"Your decision": Give way or Go. At lights: Stop or Continue.'],
    ['review','Your review comes at the end, with each fault explained.']
  ],[
    ['order','The order matters: a signal before the mirrors is a fault.'],
    ['extra','A choice the moment did not need is talked through, not marked.'],
    ['held','If you choose Go when it is not safe, the car is held and the fault is marked.']
  ]),
  g('scn-routine','scenarios','The order at every turn',[
    ['mirror-interior','Interior mirror first: who is behind you?'],
    ['mirror-side','Then the door mirror on the side you are turning to.'],
    ['signal','Signal that way, only after the mirrors.'],
    ['speed','Slow down in good time for the turn.'],
    ['look','Look both ways: at the junction, and into the new road.'],
    ['decide','Give way if anyone is coming. Go when it is clear.']
  ],[
    ['mirrors-first','Signal before the mirrors: a driving fault.'],
    ['other-mirror','Checking the other door mirror too is fine.'],
    ['wrong-signal','A signal for the wrong way is a serious fault.'],
    ['looks','The looks are what the marking is strict about.']
  ]),
  g('scn-move-off','scenarios','Moving off',[
    ['drive','Select Drive.'],
    ['mirror-interior','Check the interior mirror.'],
    ['mirror-kerb','Check the left mirror, the kerb side.'],
    ['blind-spot-kerb','Look over your left shoulder: the blind spot.'],
    ['blind-spot-road','Look over your right shoulder: the other blind spot.'],
    ['mirror-road','Check the right mirror.'],
    ['signal','Signal right.'],
    ['wait','Give way to anyone coming. Wait until they have passed.'],
    ['go','Look all round again, in the same order, then go.']
  ],[
    ['all-round','Every mirror and both blind spots, across from the kerb side. One missing is a driving fault.'],
    ['order','Checks out of order: a driving fault.'],
    ['signal','Moving off from the kerb is always signalled, after the mirrors.'],
    ['right-kerb','Parked on the right: the same checks the other way round, and signal left.'],
    ['path','Moving off into someone\'s path is a serious fault.']
  ]),
  g('scn-pull-up','scenarios','Pulling up on the left',[
    ['mirror-interior','Check the interior mirror.'],
    ['mirror-left','Check the left mirror.'],
    ['place','Choose a safe place: past a junction, not at a bus stop.'],
    ['signal','Signal left.'],
    ['stop','Slow down and stop close to the kerb.'],
    ['park','Select Park.'],
    ['cancel','Cancel the signal.']
  ],[
    ['mirrors-first','Mirrors before the signal. That is what is marked.'],
    ['place-order','Choosing the place before or after the signal is not marked.'],
    ['park','Left out of Park at the kerb: a driving fault.']
  ]),
  g('scn-emerge-left','scenarios','Emerging left',[
    ['mirror-interior','Check the interior mirror.'],
    ['mirror-left','Check the left mirror.'],
    ['signal','Signal left.'],
    ['line','Slow down to the give way line. Stop if you cannot see.'],
    ['look','Look both ways.'],
    ['wait','Give way to traffic on the main road.'],
    ['go','When the gap is safe, look both ways again and go.']
  ],[
    ['look','Going without a look: a driving fault. With someone coming: serious.'],
    ['gap','A gap under 4 seconds is too small. A gap of 6 seconds or more you should take.'],
    ['hesitation','Waiting when the road is clear is marked as hesitation.']
  ]),
  g('scn-emerge-right','scenarios','Emerging right',[
    ['mirror-interior','Check the interior mirror.'],
    ['mirror-right','Check the right mirror.'],
    ['signal','Signal right.'],
    ['line','Slow down to the give way line. Stop if you cannot see.'],
    ['look','Look both ways.'],
    ['wait','Give way: you cross traffic from the right and join traffic from the left.'],
    ['go','When both ways are clear, look both ways again and go.']
  ],[
    ['both','You need a gap both ways before you go.'],
    ['gap','A gap under 5 seconds is too small. A gap of 8 seconds or more you should take.'],
    ['creep','If parked cars block your view, creep forward and keep looking.']
  ]),
  g('scn-turn-left','scenarios','Turning left into a side road',[
    ['mirror-interior','Check the interior mirror.'],
    ['mirror-left','Check the left mirror: is a cyclist beside you?'],
    ['signal','Signal left.'],
    ['speed','Slow down. Keep to the left.'],
    ['look','Look left into the new road.'],
    ['wait','Give way to anyone crossing the road you are turning into.'],
    ['go','Look left and check the left mirror again. Turn when it is clear.']
  ],[
    ['crossing','People crossing the side road go first.'],
    ['cyclist','Never turn across a cyclist on your left.'],
    ['speed','Over 15 mph on the turn is a driving fault in the mock test.']
  ]),
  g('scn-turn-right','scenarios','Turning right into a side road',[
    ['mirror-interior','Check the interior mirror.'],
    ['mirror-right','Check the right mirror.'],
    ['signal','Signal right.'],
    ['speed','Slow down. Stop level with the middle of the side road if a car is coming.'],
    ['wait','Give way to oncoming traffic.'],
    ['look','Look right into the new road for anyone crossing.'],
    ['go','Turn when the gap is safe. Do not cut the corner.']
  ],[
    ['oncoming','Oncoming traffic going ahead or turning left goes first.'],
    ['gap','A gap under 5 seconds is too small. A gap of 8 seconds or more you should take.'],
    ['cut','Turning in front of an oncoming car that has to slow is a serious fault.']
  ]),
  g('scn-roundabout','scenarios','Roundabouts',[
    ['mirror-interior','Check the interior mirror.'],
    ['mirror-side','Turning left or right: check the door mirror on that side.'],
    ['signal','First exit: signal left. Going ahead: no signal. Past 12 o\'clock: signal right.'],
    ['lane','Left lane for the first exit and for ahead. Right lane for exits past 12 o\'clock.'],
    ['look','Look right as you reach the line.'],
    ['wait','Give way to traffic coming from your right.'],
    ['go','Go when the gap is safe. Do not stop if it is clear.'],
    ['leave','Signal left after the exit before yours.']
  ],[
    ['markings','Road markings and signs come first when they show a different lane.'],
    ['gap','A gap under 4 seconds is too small. A gap of 6 seconds or more you should take.'],
    ['wrong-lane','A wrong lane that makes someone slow down is a serious fault.']
  ]),
  g('scn-mini-roundabout','scenarios','Mini-roundabouts',[
    ['mirror-interior','Check the interior mirror.'],
    ['mirror-side','Turning left or right: check the door mirror on that side.'],
    ['signal','Signal for your exit. Going ahead: no signal on the way in.'],
    ['speed','Slow right down. There is little room.'],
    ['look','Look both ways.'],
    ['wait','Give way to traffic from your right.'],
    ['go','Go round the painted circle when it is clear.']
  ],[
    ['right','Traffic from the right goes first, as at any roundabout.'],
    ['circle','Drive round the white circle, not over it.'],
    ['u-turn','Watch for cars making a U-turn.']
  ]),
  g('scn-crossings','scenarios','Pedestrian crossings',[
    ['spot','Look well ahead for the crossing: zig-zag lines, beacons or lights.'],
    ['mirror-interior','Check the interior mirror.'],
    ['speed','Slow down and be ready to stop.'],
    ['wait','Give way to anyone on the crossing or waiting to cross.'],
    ['look','When they are across, look both ways.'],
    ['go','Go when the crossing is clear.']
  ],[
    ['waiting','Not stopping for someone waiting at a zebra: a serious fault.'],
    ['on','Not stopping for someone on the crossing: a dangerous fault.'],
    ['zigzag','Never overtake or park on the zig-zag lines.'],
    ['wave','Do not wave people across.']
  ]),
  g('scn-lights','scenarios','Traffic lights',[
    ['spot','Look ahead to the lights. Could you stop if they change?'],
    ['mirror-interior','Check the interior mirror.'],
    ['stop','Red, or red and amber: Stop behind the line.'],
    ['amber','Amber: stop, unless you are too close to stop safely.'],
    ['mirror-again','On green, check the interior mirror again.'],
    ['continue','Continue only if the way is clear.'],
    ['turning','Turning at the lights: mirrors and signal first, as at any turn.']
  ],[
    ['red','Crossing on red is a dangerous fault.'],
    ['amber','Crossing on amber when you could stop is a serious fault.'],
    ['green','Waiting on green with the way clear is marked as hesitation.']
  ]),
  g('scn-meeting','scenarios','Meeting traffic',[
    ['spot','Parked cars on your side and a car coming: the gap is narrow.'],
    ['mirror-interior','Check the interior mirror.'],
    ['speed','Slow down and hold back, where you can see past.'],
    ['wait','Give way: the parked cars are on your side.'],
    ['mirror-right','When the way is clear, check the right mirror.'],
    ['go','Go past, leaving about a door\'s width.']
  ],[
    ['side','The side with the obstruction gives way.'],
    ['clearance','Less than 1 metre from a parked car is a driving fault.'],
    ['no-signal','No signal is asked for here: your position shows what you are doing.']
  ]),
  g('scn-wait-or-go','scenarios','When to wait and when to go',[
    ['look','Look first. Decide from what you see now.'],
    ['who','Find who is coming, and how fast.'],
    ['small','If they would have to slow down or swerve: wait.'],
    ['clear','If the gap is safe: go. Do not wait for an empty road.'],
    ['between','In between, it is your choice. It is never marked.'],
    ['again','After waiting, look again before you go.']
  ],[
    ['left','Turning left, or joining a roundabout: under 4 seconds wait, 6 seconds or more go.'],
    ['right','Turning right or crossing: under 5 seconds wait, 8 seconds or more go.'],
    ['small','Taking a gap that is too small: serious if they slowed, dangerous if they braked hard.'],
    ['hesitation','Not taking a safe gap: a driving fault each time.']
  ]),
  g('scn-faults','scenarios','How faults are marked',[
    ['driving','Driving fault: a mistake that was not dangerous.'],
    ['serious','Serious fault: it could have been dangerous.'],
    ['dangerous','Dangerous fault: it put someone in real danger.'],
    ['around','The same mistake is graded by who was around at that moment.'],
    ['pass','Pass: no serious or dangerous fault, and no more than 15 driving faults.'],
    ['review','The review shows each fault, where it was and what to do next time.']
  ],[
    ['not-dvsa','This is the app\'s assessment, not a DVSA result.'],
    ['feedback','Some choices get advice only, with no fault.'],
    ['thinking','Time spent thinking while the scene is stopped never counts.']
  ]),

  // ---- Mock test: what the app's examiner asks, and how src/assessment marks it ----
  g('mock-what-happens','mock','What the examiner asks',[
    ['tell-me','Before you drive: one "tell me" question about the car.'],
    ['move-off','Move off when you are ready, after looking all round.'],
    ['directions','Follow the road ahead unless a sign or the examiner says to turn.'],
    ['show-me','While driving: one "show me" question, using a car control.'],
    ['manoeuvre','One manoeuvre: parallel park, or pull up on the right and reverse.'],
    ['stop','You may be asked for an emergency stop.'],
    ['pull-up','At the end: pull up on the left in a safe place.'],
    ['report','Your report follows, laid out like the examiner\'s marking sheet.']
  ],[
    ['length','About 5, 10 or 15 minutes, by the level you chose.'],
    ['no-hints','No reminders on a mock test. Everything is marked.'],
    ['goes-on','Nothing ends the test early: the report covers the whole drive.']
  ]),
  g('mock-pass-rule','mock','The pass rule',[
    ['driving','Up to 15 driving faults still pass.'],
    ['sixteen','16 or more driving faults fail.'],
    ['serious','One serious fault fails.'],
    ['dangerous','One dangerous fault fails.'],
    ['report','The report lists every fault under the examiner\'s headings.'],
    ['again','Work on the serious ones first, then drive it again.']
  ],[
    ['same','The same rule as the real driving test.'],
    ['not-dvsa','The app\'s assessment, not a DVSA result.']
  ]),
  g('mock-show-tell','mock','Show me, tell me',[
    ['tell-when','"Tell me" comes first, before you start the car.'],
    ['tell-how','Choose the answer that says how you would check it.'],
    ['show-when','"Show me" comes while you are driving.'],
    ['safe','Wait until it is safe. Keep your eyes on the road.'],
    ['control','Open Controls and use the one asked for: wipers, lights, demister, horn or window.'],
    ['carry-on','Then carry on driving as normal.']
  ],[
    ['fault','A wrong answer is one driving fault at most.'],
    ['control','Losing control of the car while doing it is marked as on any other part of the drive.'],
    ['source','The questions are DVSA\'s published list.']
  ]),
  g('mock-emergency-stop','mock','Emergency stop',[
    ['told','The examiner tells you first that it is coming.'],
    ['brake','On "Stop!": brake firmly, at once. No mirror check first.'],
    ['straight','Keep both hands on the wheel and the car straight.'],
    ['stopped','Stopped: check the interior mirror.'],
    ['all-round','Look all round, both blind spots too.'],
    ['go','Move off when it is safe.']
  ],[
    ['prompt','Brakes on within 1.6 seconds of "Stop!" is good.'],
    ['late','1.6 to 2.6 seconds: a driving fault. Later than that: serious.'],
    ['moving-off','Moving off again is marked like any other move off.']
  ],['guided']),
  g('mock-pull-up-right','mock','Pull up on the right and reverse',[
    ['mirrors','Check the interior mirror, then the right mirror.'],
    ['signal','Signal right.'],
    ['wait','Wait for oncoming traffic to pass.'],
    ['cross','Cross and stop close to the right-hand kerb.'],
    ['look','Before reversing: look all round, over both shoulders.'],
    ['reverse','Reverse slowly for about two car lengths. Keep looking behind.'],
    ['finish','Stop close to the kerb and straight.'],
    ['rejoin','To rejoin: look all round, signal left, and go when it is clear.']
  ],[
    ['kerb','Within 30 cm of the kerb is good. Up to 45 cm is allowed.'],
    ['far','45 to 90 cm out, or touching the kerb: a driving fault. Mounting it: serious.'],
    ['oncoming','Crossing in front of an oncoming car is a serious fault.'],
    ['looking','No look round before reversing: a driving fault. Stop if anyone comes near.']
  ],['guided']),
  g('mock-parallel-park','mock','Parallel park',[
    ['alongside','Pull up level with the parked car, about a metre away.'],
    ['look','Look all round, over both shoulders.'],
    ['back','Reverse slowly until your back wheels are level with its back end.'],
    ['in','Steer left, towards the kerb. Keep looking round.'],
    ['out','As the kerb comes near, steer right to swing the front in.'],
    ['straight','Straighten the wheel as the car comes level with the kerb.'],
    ['finish','Stop close to the kerb, within two car lengths of the car.']
  ],[
    ['kerb','Within 30 cm of the kerb is good. Up to 45 cm is allowed.'],
    ['angle','Straight to within 12 degrees.'],
    ['far','45 to 90 cm out, over 12 degrees, or touching the kerb: a driving fault.'],
    ['serious','Over 90 cm out, mounting the kerb, or touching the parked car: serious.'],
    ['camera','The reversing camera is never an observation: look round.']
  ],['guided']),

  // ---- Guided Practice: one guide for each lesson, drill and manoeuvre in the syllabus ----
  g('lesson-moving-off-stopping','guided','Moving off and stopping',[
    ['prepare','Get the car ready: Drive selected, foot on the brake.'],
    ['all-round','Look all round: every mirror and both blind spots.'],
    ['right-again','Look right again just before you go.'],
    ['go','Move off only when nobody has to slow down or steer round you.'],
    ['pull-up','To pull up: interior mirror, then left mirror.'],
    ['signal','Signal left if it helps someone.'],
    ['place','Choose a safe, legal place, and stop close to the kerb.']
  ],[
    ['fresh','A look all round made a while ago does not count: look right again.'],
    ['place','Not within 10 metres of a junction, on zig-zags, or at a bus stop.'],
    ['kerb','About a drain\'s width from the kerb, and parallel to it.']
  ]),
  g('drill-moving-off','guided','Moving off safely (drill)',[
    ['mirror-interior','Check the interior mirror.'],
    ['mirror-left','Check the left mirror.'],
    ['blind-left','Look over your left shoulder.'],
    ['blind-right','Look over your right shoulder: is a cyclist coming?'],
    ['mirror-right','Check the right mirror.'],
    ['signal','Signal right if it helps someone.'],
    ['go','Go when it is clear. If someone is coming, wait and look again.']
  ],[
    ['hidden','The blind spot hides what the mirrors cannot show.'],
    ['fresh','Your last look to the right must be just before you move.'],
    ['clean','A drill is passed after 3 clean runs in a row.']
  ]),
  g('lesson-left-turns','guided','Turning left into side roads',[
    ['mirror-interior','Check the interior mirror.'],
    ['mirror-left','Check the left mirror.'],
    ['signal','Signal left in good time.'],
    ['position','Keep to the left. Do not swing out.'],
    ['speed','Slow to about 10 mph.'],
    ['look','Look into the new road. Give way to anyone crossing it.'],
    ['turn','Turn, keeping close to the kerb. Do not cut the corner.']
  ],[
    ['order','Mirrors, signal, position, speed, look: in that order.'],
    ['mirrors-first','Never the signal before the mirrors.'],
    ['early','Do not signal so early that others think you mean an earlier road.']
  ]),
  g('lesson-right-turns','guided','Turning right into side roads',[
    ['mirror-interior','Check the interior mirror.'],
    ['mirror-right','Check the right mirror.'],
    ['signal','Signal right.'],
    ['position','Move to just left of the middle of the road.'],
    ['speed','Slow down. Look for oncoming traffic.'],
    ['wait','Wait level with the middle of the side road until there is a safe gap.'],
    ['look','Look into the new road for anyone crossing.'],
    ['turn','Turn without cutting the corner.']
  ],[
    ['oncoming','Oncoming traffic going ahead or turning left goes first.'],
    ['position','Sitting just left of the middle lets traffic pass on your left.']
  ]),
  g('lesson-emerging','guided','Emerging at T-junctions',[
    ['routine','On the way to the junction: mirrors, signal, slow down.'],
    ['line','At a Stop sign you must stop. At give way lines, stop if you need to.'],
    ['look','Look right, left, and right again.'],
    ['creep','If parked cars block your view, creep forward and keep looking.'],
    ['gap','Go only when nobody on the main road has to slow down or swerve.'],
    ['right','Turning right, you need a gap both ways.']
  ],[
    ['stop','Not stopping at a Stop sign is a serious fault.'],
    ['looks','A look more than 3 seconds old does not count.']
  ]),
  g('lesson-crossroads','guided','Crossroads and priority',[
    ['look','Look all ways: traffic may come from three directions.'],
    ['routine','Mirrors, signal, position and speed, as at any turn.'],
    ['oncoming','Turning right: give way to oncoming traffic going ahead or left.'],
    ['both-right','Both turning right: pass behind each other, right side to right side.'],
    ['unmarked','No signs or lines: nobody goes first. Go slowly and be ready to stop.'],
    ['behind','Look for traffic hidden behind the oncoming car.']
  ],[
    ['near','Pass left side to left side only if the layout or the other driver makes that safer.']
  ]),
  g('lesson-signals','guided','Signals: when and when not to',[
    ['mirrors','Mirrors first. Then you know who the signal is for.'],
    ['time','Signal in good time before you turn or pull in.'],
    ['ahead','Going straight ahead: no signal.'],
    ['early','Another road before yours? Signal after you pass it.'],
    ['cancel','Check the signal has cancelled after the turn.'],
    ['priority','A signal never gives you the right to go.']
  ],[
    ['missing','Missing or late with nobody to mislead: a driving fault.'],
    ['misleading','A signal that misleads someone is a serious fault.']
  ]),
  g('lesson-mini-roundabouts','guided','Mini-roundabouts',[
    ['routine','Mirrors and slow right down.'],
    ['left','Turning left: signal left on the way in.'],
    ['ahead','Going ahead: no signal on the way in.'],
    ['right','Turning right: signal right on the way in.'],
    ['give-way','Give way to traffic from your right.'],
    ['round','Go round the painted circle.'],
    ['leave','Signal left after you pass the exit before yours.']
  ],[
    ['room','There is less room and less time than at a big roundabout.'],
    ['long','Long vehicles may have to drive over the circle.']
  ]),
  g('lesson-traffic-lights','guided','Traffic lights',[
    ['speed','Come up at a speed where you could stop if they change.'],
    ['red','Red: stop behind the white line.'],
    ['red-amber','Red and amber together: still stop.'],
    ['green','Green: go if the way is clear.'],
    ['amber','Amber: stop, unless you are too close to stop safely.'],
    ['look','On green, look before you go: someone may still be crossing.'],
    ['clear','Do not enter the junction if you cannot clear it.']
  ],[
    ['red','Crossing on red is a dangerous fault.'],
    ['amber','Crossing on amber when you could stop is a serious fault.']
  ]),
  g('lesson-crossings','guided','Pedestrian crossings',[
    ['spot','Look well ahead: zig-zag lines, beacons or lights.'],
    ['mirror','Check the interior mirror.'],
    ['speed','Slow down and be ready to stop.'],
    ['zebra','At a zebra: give way to anyone crossing or waiting to cross.'],
    ['lights','At a crossing with lights: do what the lights say.'],
    ['go','Move on only when the crossing is clear.']
  ],[
    ['zigzag','Never overtake, park or wait on the zig-zag lines.'],
    ['wave','Do not wave people across: there may be traffic they cannot see.']
  ]),
  g('drill-zebra','guided','Zebra crossing (drill)',[
    ['spot','See the crossing early. A parked van can hide someone.'],
    ['mirror','Check the interior mirror.'],
    ['speed','Ease off and slow down before the zig-zags.'],
    ['stop','Stop at the line if anyone is crossing or waiting.'],
    ['wait','Wait until they are across.'],
    ['go','Look both ways, then go.']
  ],[
    ['late','Late, harsh braking for the crossing: a driving fault.'],
    ['clean','A drill is passed after 3 clean runs in a row.']
  ]),
  g('lesson-mixed','guided','Putting it together',[
    ['listen','Listen to each direction. It comes in good time.'],
    ['routine','Every turn: mirrors, signal, position, speed, look.'],
    ['ahead','Look well ahead for signs, lights and crossings.'],
    ['speed','Keep to the limit, and go slower where it is busy.'],
    ['gaps','At junctions: wait for a safe gap, then take it.'],
    ['space','Keep a 2 second gap behind the car ahead.']
  ],[
    ['reminders','Fewer reminders from the instructor on this drive.'],
    ['report','Not a test: the report says what went well and what to work on.']
  ]),
  g('lesson-manoeuvres','guided','Manoeuvres and the emergency stop',[
    ['told','The instructor tells you each one as you go.'],
    ['slow','Go slowly. Slow is easier to control.'],
    ['look-first','Before reversing: look all round, over both shoulders.'],
    ['keep-looking','Keep looking while you move, mostly out of the back.'],
    ['stop','If anyone comes near: stop and let them pass.'],
    ['finish','Finish close to the kerb and straight.'],
    ['rejoin','Moving off again: look all round first.']
  ],[
    ['marked','What is marked: control, accuracy and looking round all the way through.'],
    ['corrections','You may correct your position, with fresh looks each time.']
  ]),
  g('guided-forward-bay','guided','Forward bay park',[
    ['slow','Drive slowly along the aisle towards the green bay.'],
    ['mirror','Check the mirror on the side of the bay.'],
    ['turn','Steer in on full lock as your door mirror meets the line before the bay.'],
    ['straighten','Straighten the wheel as the lines come level on both sides.'],
    ['stop','Stop before the line at the back of the bay.'],
    ['look','To come out: look all round, over both shoulders.'],
    ['out','Reverse out slowly into the aisle. Stop if anyone comes near.']
  ],[
    ['inside','Inside both lines and straight to within 12 degrees is good.'],
    ['line','A wheel on a line: a driving fault. Ending in the next bay: serious.'],
    ['out','Reversing out without looking round is a serious fault.']
  ]),
  g('guided-reverse-bay','guided','Reverse bay park',[
    ['past','Drive past the green bay.'],
    ['point','Stop as your door mirror meets the second line past the bay.'],
    ['look','Look all round, over both shoulders.'],
    ['reverse','Reverse slowly on full lock towards the bay. Keep looking round.'],
    ['straighten','When the lines look level in both door mirrors, straighten the wheel.'],
    ['back','Reverse straight back.'],
    ['stop','Stop when the front of the car is just inside the bay.']
  ],[
    ['inside','Inside both lines and straight to within 12 degrees is good.'],
    ['line','A wheel on a line: a driving fault. Ending in the next bay: serious.'],
    ['corrections','Up to 2 corrections are allowed, with fresh looks.'],
    ['points','Every car differs a little: find your own points with your instructor.']
  ]),

  // ---- Free Drive: the controls ----
  g('free-controls','free','The controls',[
    ['go','Hold Go to speed up. Let go and the car slows gently.'],
    ['brake','Hold Brake to slow down. Hold longer to stop.'],
    ['steer','Assisted steering follows the lane for you. You can steer yourself in Settings.'],
    ['keys','On a computer: W or up arrow to go, S or down arrow to brake, A and D to steer.'],
    ['camera','The camera button switches between the driver\'s seat and behind the car.'],
    ['pause','Pause stops everything. Restart or exit from there.']
  ],[
    ['nothing-marked','Nothing is marked in Free Drive.'],
    ['behind','Behind the car is not a driver\'s view: nothing seen from there counts as a check.']
  ]),
  g('free-gears','free','Gears',[
    ['automatic','The car is an automatic: no clutch.'],
    ['drive','D drives forward.'],
    ['reverse','R reverses: Go then moves the car backwards.'],
    ['stop-first','Stop before you change between D and R.'],
    ['look','Before reversing, look all round.'],
    ['key','On a computer: X changes gear.']
  ],[
    ['shown','The gear is shown next to your speed.']
  ]),
  g('free-mirrors','free','Mirrors and looks',[
    ['interior','Interior mirror: what is behind you.'],
    ['door','Left and right mirror: what is behind and beside you.'],
    ['shoulder','Left and right shoulder: the blind spots the mirrors miss.'],
    ['hold','Hold a view button to look. Let go to face forward again.'],
    ['around','Look around makes all the checks for the moment in one press.'],
    ['when','Look before you signal, change speed or change direction.'],
    ['keys','On a computer: Q, 1, 2, 3 and E.']
  ],[
    ['counts','Each view counts as that check.'],
    ['fresh','At junctions and moving off, a look is fresh for 3 seconds.']
  ]),
  g('free-signals','free','Signals',[
    ['mirrors','Check your mirrors first.'],
    ['on','Tap Signal left or Signal right.'],
    ['time','Signal in good time before you turn or pull in.'],
    ['off','Tap it again to cancel.'],
    ['ahead','Going straight ahead: no signal.'],
    ['keys','On a computer: [ and ].']
  ],[
    ['shown','The signal button flashes while the signal is on.']
  ]),
  g('free-speed','free','Speed limits',[
    ['sign','The red ring by your speed is the limit of the road you are on.'],
    ['pulse','It pulses when you are over the limit.'],
    ['limit','The limit is the most you may do, not a speed to reach.'],
    ['slower','Go slower near people, parked cars and junctions.'],
    ['progress','On a clear road, do not drive far below the limit.'],
    ['gap','Keep a 2 second gap behind the car ahead.']
  ],[
    ['over','In the mock test: up to 3 mph over for under 3 seconds is a driving fault. More is serious.'],
    ['slow','More than 10 mph under on a clear road for over 10 seconds is a driving fault.']
  ])
];

/** The guides a mode lists: its own, in order, then those of another mode that are practised here too. */
export function guidesFor(mode:GuideMode):Guide[]{
  return [...GUIDES.filter(x=>x.mode===mode),...GUIDES.filter(x=>x.mode!==mode&&x.also?.includes(mode))];
}
export const guideById=(id:string):Guide|undefined=>GUIDES.find(x=>x.id===id);

/** The guide for a Guided Practice lesson, drill or manoeuvre (src/lessons/chapters.ts), so its start screen opens on it. */
export const GUIDE_FOR_ITEM:Readonly<Record<string,string>>={
  'lesson:moving-off-stopping':'lesson-moving-off-stopping','lesson:left-turns':'lesson-left-turns','lesson:right-turns':'lesson-right-turns',
  'lesson:emerging':'lesson-emerging','lesson:crossroads':'lesson-crossroads','lesson:signals':'lesson-signals',
  'lesson:mini-roundabouts':'lesson-mini-roundabouts','lesson:traffic-lights':'lesson-traffic-lights','lesson:crossings':'lesson-crossings',
  'lesson:mixed':'lesson-mixed','lesson:manoeuvres':'lesson-manoeuvres',
  'drill:moving-off':'drill-moving-off','drill:zebra':'drill-zebra','drill:kings-road':'drill-zebra','drill:brentwood':'lesson-mini-roundabouts',
  'drill:manoeuvre-emergency-stop':'mock-emergency-stop','drill:manoeuvre-pull-up-right':'mock-pull-up-right','drill:manoeuvre-parallel-park':'mock-parallel-park',
  'drill:manoeuvre-forward-bay':'guided-forward-bay','drill:manoeuvre-reverse-bay':'guided-reverse-bay'
};

/**
 * Every string of the guides by a stable key, in English: `guide.ui.<key>`, `guide.<guide>.title`,
 * `guide.<guide>.step.<step>`, `guide.<guide>.rule.<rule>`. What a translation is keyed by.
 */
export function guideStrings():Record<string,string>{
  const out:Record<string,string>={};
  for(const [k,v] of Object.entries(GUIDE_UI))out[guideKey.ui(k as GuideUiKey)]=v;
  for(const x of GUIDES){
    out[guideKey.title(x.id)]=x.title;
    for(const s of x.steps)out[guideKey.step(x.id,s.id)]=s.text;
    for(const r of x.rules)out[guideKey.rule(x.id,r.id)]=r.text;
  }
  return out;
}
export const guideKey={
  ui:(k:GuideUiKey)=>`guide.ui.${k}`,
  title:(guide:string)=>`guide.${guide}.title`,
  step:(guide:string,step:string)=>`guide.${guide}.step.${step}`,
  rule:(guide:string,rule:string)=>`guide.${guide}.rule.${rule}`
};
