import type {ManoeuvreKind} from '../test/manoeuvres';
import type {Location,Road} from '../contracts';
import type {Behind,JunctionChoice,RoadNetwork,RoadPos,Route,RouteLeg} from '../test/route';
import {canTurn} from '../test/canTurn';
import {endsWithRoom} from '../test/examiner';
import type {MotorwayLesson} from '../motorway/coach';
import {laneWay} from '../world/lanes/way';
import {pointAtAlong} from '../world/roadGeometry';

/**
 * Driving lessons: one topic each, in the order a learner usually meets them, taught to the UK standard (The
 * Highway Code, and DVSA's National standard for driving cars and light vans). Each lesson has the instructor's
 * briefing (spoken and shown before the drive), a route on the place's real streets chosen for that topic's
 * junctions, and the points the instructor coaches and gives feedback on as you drive. Not a test: there is no
 * pass or fail; the report says what went well and what to work on. Draft content, not reviewed by an ADI.
 */

export type Coaching=
  /** Mirrors, signal, position, speed, look at every turn (the routine for all lessons). */
  |'routine'
  /** Emerging from a road end: stop or give way at the line, look right, left, right. */
  |'emerge'
  /** Turning right: position just left of the middle, give way to oncoming traffic. */
  |'right-turn'
  /** Mini-roundabouts: give way to the right; signals for the exit. */
  |'roundabout'
  /** Traffic lights: stop at red and amber, go on green only if the way is clear. */
  |'lights'
  /** Pedestrian crossings: look for people, be ready to stop, never stop on the zig-zags. */
  |'crossings'
  /** When to signal and when not to (straight ahead: no signal). */
  |'signals'
  /** Pulling up on the left and moving off again, several times. */
  |'stops'
  /** Country lanes (laneCoach.ts): slow enough for each bend; meeting those coming the other way; who else is on the lane, and mud. */
  |'bends'|'meeting'|'road-users';

export interface Lesson{
  id:string;
  number:number;
  title:string;
  /** One line for the lesson list. */
  summary:string;
  /** What the learner will be able to do. */
  objective:string;
  /** What the instructor says as the drive starts (recorded: phrases.ts). Short: the learner is waiting to go. */
  say:string;
  /** What to do, in order, a few words each: shown before the drive. */
  steps:readonly string[];
  /** The full explanation, paragraphs (More). */
  briefing:string[];
  /** The Highway Code rules it rests on (for the report and further reading). */
  rules:string;
  coaching:Coaching[];
  /** Route length (metres) and how much each step counts towards the lesson's topic. */
  length:number;
  score:(j:JunctionChoice)=>number;
  /** A junction the route must reach (the area's mini-roundabout or traffic lights), by the shortest way there. */
  goal?:(j:JunctionChoice)=>boolean;
  /** How many of those the way is planned through, one after another (six), before it goes on as usual. */
  goals?:number;
  /** Extra score for a route (crossings passed, for example). */
  routeScore?:(route:Route,location:Location)=>number;
  /** A built scene (public/scenes/) with plenty of the lesson's junctions; without one, the lesson is at Goodmayes. */
  scene?:string;
  /** It is about a country lane (Location.lane): offered only where there is one. */
  lane?:true;
  /** What the lesson needs from the area, said when the area has none. */
  needs?:string;
  /** Driven on its scene's motorway, with the motorway's own instructor (src/motorway/coach.ts), and nowhere else. */
  motorway?:MotorwayLesson;
  /** Manoeuvres asked for along the drive (manoeuvres.ts). */
  manoeuvres?:readonly ManoeuvreKind[];
}

/** Crossings the route drives over (zebra and signal crossings on the roads and stretches it uses). */
export function crossingsOn(route:Route,location:Location,kind?:'zebra'|'signal'):number{
  let n=0;
  for(const c of location.crossings)
    if((!kind||c.kind===kind)&&route.legs.some(l=>l.road.id===c.roadId&&c.along>=Math.min(l.from,l.to)-1&&c.along<=Math.max(l.from,l.to)+1))n++;
  return n;
}

export const LESSONS:readonly Lesson[]=[
  {id:'moving-off-stopping',number:1,title:'Moving off and stopping',summary:'Prepare, observe, move off; pull up on the left safely.',
    objective:'Move off safely from the side of the road and pull up again close to the kerb in a safe, legal place.',
    say:'Let\'s practise moving off and stopping. Look all round before you go, and stop close to the kerb.',
    steps:['Check every mirror and both blind spots','Look right again, then move off','Signal if it helps someone','Stop close to the kerb, clear of junctions'],
    briefing:[
      'In this lesson we\'ll practise moving off and stopping. Before you move off: look all round (mirrors and both blind spots), then look right again just before you go, as things keep changing. Signal only if it would help someone. When I ask you to pull up, check your mirrors, signal left if it helps others, and stop close to the kerb.',
      'Moving off: prepare the car, then observe all round (every mirror and both blind spots), and move off only when it is safe, without making anyone change speed or direction.',
      'Pulling up: choose a safe, legal place. Not within 10 metres of a junction, not on the zig-zags of a crossing, not at a bus stop, and not tight behind a parked car. Stop parallel to and close to the kerb, about a drain\'s width away.'
    ],
    rules:'Highway Code rules 159–161 (moving off, once moving, mirrors), 239–243 (waiting and parking).',
    coaching:['routine','stops'],length:1400,score:()=>1},
  {id:'left-turns',number:2,title:'Turning left into side roads',summary:'Mirrors, signal, position, speed, look (MSPSL) for left turns.',
    objective:'Turn left into side roads using the full routine, at a safe speed, keeping to the left.',
    say:'Let\'s practise turning left. Mirrors first, then signal, then slow down.',
    steps:['Interior mirror, then left mirror','Signal left','Keep left and slow to about 10 mph','Give way to people crossing or waiting to cross','Turn without swinging out'],
    briefing:[
      'This lesson is about turning left into side roads. For every turn use the routine: Mirrors, Signal, Position, Speed, Look. Check the interior mirror first, then the left mirror, then signal left in good time (never the signal before the mirrors), keep to the left, slow to about 10 miles an hour, and look into the new road before you turn.',
      'Watch for cyclists and pedestrians on your left: give way to anyone crossing, or waiting to cross, the road you are turning into. Do not swing out to the right before turning left, and do not cut the corner.',
      'Signal after checking your mirrors, early enough that others know what you will do, but not so early that they think you are turning into an earlier road.'
    ],
    rules:'Highway Code rules 159–161, 170, 182–183 (turning left).',
    coaching:['routine'],length:1600,score:s=>s.kind==='side'&&s.turn==='left'?4:0},
  {id:'right-turns',number:3,title:'Turning right into side roads',summary:'Position just left of the middle; give way to oncoming traffic.',
    objective:'Turn right into side roads from just left of the middle of the road, waiting for a safe gap in oncoming traffic.',
    say:'Let\'s practise turning right. Mirrors, signal, then move to just left of the middle.',
    steps:['Interior mirror, then right mirror','Signal right','Move to just left of the middle','Give way to oncoming traffic','Turn without cutting the corner'],
    briefing:[
      'Today we\'re turning right into side roads. Mirrors (the interior one first, then the right), then signal right, then position just left of the middle of the road so traffic can pass on your left. Slow down, and look for oncoming traffic.',
      'Oncoming traffic going straight ahead or turning left has priority: wait at the turning point, opposite the centre of the new road, until there is a safe gap. Do not cut the corner.',
      'Before you turn, look into the new road for pedestrians crossing and for anything waiting to come out.'
    ],
    rules:'Highway Code rules 179–180 (turning right).',
    coaching:['routine','right-turn'],length:1600,score:s=>s.kind==='side'&&s.turn==='right'?4:0},
  {id:'emerging',number:4,title:'Emerging at T-junctions',summary:'Give way and stop lines; look right, left, right; judge a safe gap.',
    objective:'Emerge from side roads into a main road safely, turning left and right, after effective observation.',
    say:'Let\'s practise coming out of side roads. Slow down early and wait for a safe gap.',
    steps:['Mirrors, signal, slow down','Stop at a Stop line, every time','Look right, left, and right again','Go when nobody has to slow down for you'],
    briefing:[
      'This lesson is about emerging: coming out of a side road at a T-junction. Approach slowly, with the routine. At a Stop sign you must stop at the line; at give way lines, stop if you need to, and give way to traffic on the main road.',
      'Look right, left, and right again, and keep looking as you creep forward if your view is blocked by parked cars. Only go when there is a gap big enough that nobody on the main road has to slow down or swerve.',
      'Turning right out of a junction, you have to cross traffic from the right and join traffic from the left, so you need a gap both ways.'
    ],
    rules:'Highway Code rules 170–172 (junctions, stop and give way lines).',
    coaching:['routine','emerge'],length:1600,score:s=>s.kind==='end'?4:0},
  {id:'crossroads',number:5,scene:'bangor-route-1',title:'Crossroads and priority',summary:'Who goes first: turning right against oncoming traffic, offside to offside.',
    objective:'Deal with crossroads safely: priority when turning right, and turning right with an oncoming car also turning right.',
    say:'Let\'s practise crossroads. Traffic can come from three directions, so slow down and look each way.',
    steps:['Mirrors, signal, slow down','Look right, left and ahead','Turning right: let oncoming traffic go first','No lines or signs: nobody has priority'],
    briefing:[
      'Crossroads are where roads join from both sides. Take extra care: traffic may come from any of the other three directions.',
      'When you are turning right and an oncoming vehicle is going straight ahead or turning left, it has priority. Wait at your turning point until it has passed.',
      'When you and an oncoming vehicle are both turning right, pass offside to offside (keep the other vehicle on your right and turn behind it) unless the layout or the other driver makes nearside to nearside safer. Look out for traffic behind it.',
      'At an unmarked crossroads nobody has priority: go slowly, look carefully, and be ready to stop.'
    ],
    rules:'Highway Code rules 179–181 (turning right; both turning right).',
    coaching:['routine','right-turn','emerge'],length:1800,score:s=>s.crossroads?(s.turn==='right'?5:3):0,goal:j=>j.crossroads,
    needs:'crossroads'},
  {id:'mini-roundabouts',number:6,scene:'pembroke-dock-route-1',title:'Mini-roundabouts',summary:'Give way to the right; signal for your exit; no signal straight ahead.',
    objective:'Use mini-roundabouts safely: give way to traffic from the right, with the right signals and position for each exit.',
    say:'Let\'s practise mini-roundabouts. Slow right down and give way to the right.',
    steps:['Mirrors, then slow right down','Going left: signal left','Going ahead: no signal at first','Going right: signal right','Give way to the right','Go round the painted circle'],
    briefing:[
      'Mini-roundabouts work like roundabouts: give way to traffic from your right, and go round the painted circle clockwise. There is less room, so slow right down and be ready to stop. Watch for vehicles doing U-turns and for long vehicles that have to drive over the centre.',
      'Signals. Turning left (the first exit): signal left on the approach and keep it on. Going straight ahead: no signal on the approach; signal left after you pass the exit before the one you want. Turning right: signal right on the approach, then change to a left signal after you pass the exit before yours.',
      'Do not signal straight ahead on the approach: it would tell others you are turning.'
    ],
    rules:'Highway Code rules 184–190 (roundabouts and mini-roundabouts).',
    coaching:['routine','roundabout','signals'],length:1800,score:s=>s.kind==='roundabout'?6:0,goal:j=>j.kind==='roundabout',needs:'mini-roundabouts'},
  {id:'traffic-lights',number:7,scene:'heckmondwike-route-1',title:'Traffic lights',summary:'Red, red and amber, green, amber; stop lines; green only if the way is clear.',
    objective:'Approach and go through traffic lights correctly, at the right speed, stopping at the line when you should.',
    say:'Let\'s practise traffic lights. Arrive at a speed you can stop from.',
    steps:['Mirrors, then ease off early','Red, or red and amber: stop at the line','Amber: stop if you safely can','Green: go only if the way is clear'],
    briefing:[
      'Traffic lights run red, red and amber, green, amber, red. Red and red-and-amber both mean stop. Green means you may go on if the way is clear. Amber means stop at the stop line, unless you are so close that stopping might cause a crash.',
      'Approach at a speed where you could stop if the lights change. Stop behind the white stop line. When you are waiting, keep watching the lights: a secondary light across the junction helps.',
      'On green, look before you go: someone may still be crossing, and do not go if you cannot clear the junction.'
    ],
    rules:'Highway Code rules 175–176 (traffic lights).',
    coaching:['routine','lights'],length:1800,score:s=>s.kind==='lights'?6:0,goal:j=>j.kind==='lights',routeScore:(r,l)=>crossingsOn(r,l),needs:'traffic lights'},
  {id:'crossings',number:8,scene:'bradford-thornbury-route-1',title:'Pedestrian crossings',summary:'Zebra and signal crossings: look for people, be ready to stop.',
    objective:'Approach pedestrian crossings at a safe speed, give way to people crossing, and never stop or overtake on the zig-zags.',
    say:'Let\'s practise pedestrian crossings. Look well ahead and be ready to stop.',
    steps:['Look early for zig-zags, beacons and lights','Mirrors, then slow down','Zebra: give way to people crossing or waiting to cross','Never stop on the zig-zags','Do not wave people across'],
    briefing:[
      'Look well ahead for crossings: the zig-zag lines, the flashing beacons of a zebra, or the lights of a signal crossing. Slow down and be ready to stop.',
      'At a zebra, give way to anyone crossing or waiting to cross. At a signal crossing, obey the lights. Never overtake, park or wait on the zig-zag lines.',
      'Do not wave people across: there may be traffic they cannot see.'
    ],
    rules:'Highway Code rules 191–199 (pedestrian crossings).',
    coaching:['routine','crossings'],length:1800,score:()=>0,routeScore:(r,l)=>(crossingsOn(r,l)+crossingsOn(r,l,'zebra'))*4,needs:'pedestrian crossings'},
  {id:'signals',number:9,scene:'luton-route-1',title:'Signals: when and when not to',summary:'Signal to help others; no signal straight ahead; cancel after the turn.',
    objective:'Signal clearly and in good time when it helps others, not when it does not, and cancel after use.',
    say:'Let\'s practise signals. Mirrors come first, and going straight ahead needs no signal.',
    steps:['Mirrors before every signal','Signal in good time, not too early','Straight ahead: no signal','Check it cancels after the turn'],
    briefing:[
      'Signals warn and inform other road users, including pedestrians, of what you intend to do. Check your mirrors first, then signal in good time.',
      'Do not signal when you are going straight ahead, even at junctions: it would suggest you are turning. Be careful not to signal too early when there is another road before the one you want.',
      'Cancel the signal after the turn. A signal does not give you priority.'
    ],
    rules:'Highway Code rules 103–104 (signals).',
    coaching:['routine','signals'],length:1800,score:s=>s.turn==='ahead'?4:2,goal:j=>j.turn==='ahead',goals:2},
  {id:'mixed',number:10,title:'Putting it together',summary:'All the junctions on one drive, with less help from the instructor.',
    objective:'Drive a route with every kind of junction the area has, using the routine without reminders.',
    say:'This drive puts everything together. I\'ll help less this time.',
    steps:['Mirrors, signal, position, speed, look','Give way where the road tells you to','Keep to the speed limit'],
    briefing:[
      'This drive puts everything together: side roads, emerging, crossroads, traffic lights and roundabouts where the area has them. I\'ll give directions as an examiner would, and remind you less. At the end I\'ll go through what went well.'
    ],
    rules:'The Highway Code, rules 159–199.',
    coaching:['routine','right-turn','emerge','roundabout','lights','crossings','signals'],length:2400,score:s=>s.kind==='roundabout'||s.kind==='lights'?3:s.crossroads?2:1},
  {id:'manoeuvres',number:11,title:'Manoeuvres and the emergency stop',summary:'Emergency stop; pulling up on the right and reversing; parallel parking.',
    objective:'Stop quickly and under control when told to, and carry out the test\'s road manoeuvres with good control and all-round observation.',
    say:'Let\'s practise the manoeuvres from the test. I\'ll tell you each one as we go.',
    steps:['Emergency stop: brake firmly at once, both hands on the wheel','Look all round before you reverse or move off','Reverse slowly, looking behind','Stop if anyone comes near'],
    briefing:[
      'Today we\'ll practise the manoeuvres from the test: an emergency stop, pulling up on the right and reversing about two car lengths, and parking behind a car at the kerb. I\'ll tell you each one as we go.',
      'Emergency stop: when I say stop, brake firmly at once, keep both hands on the wheel and the car straight. You don\'t need to check the mirrors before you brake. Once you\'ve stopped, check the interior mirror (traffic behind may have closed up), then look all round, both blind spots too, before moving off.',
      'Reversing: look all round before you start, keep looking while you move (mostly out of the back), go slowly, and stop if anyone comes near. Keep reasonably close to the kerb and finish parallel to it.',
      'Pulling up on the right: mirrors and a right signal first, and wait for oncoming traffic to pass before you cross.'
    ],
    rules:'Highway Code rules 117–126 (stopping), 200–203 (reversing) and 239–243 (parking).',
    coaching:['routine','signals'],length:2400,score:()=>1,manoeuvres:['emergency-stop','pull-up-right','parallel-park']},
  {id:'country-bends',number:12,lane:true,scene:'country-lane-bends',title:'Bends and speed',summary:'Narrow, winding and closed in: slow enough to stop in what you can see.',
    objective:'Drive a narrow, winding country lane at a speed from which you can always stop well within the distance you can see to be clear.',
    say:'Let\'s drive a narrow country lane. The speed limit is not a target: slow down before every bend.',
    steps:['60 is the limit here, not a target','Slow down before the bend, not in it','Be able to stop in half of what you can see','Expect someone round every bend'],
    briefing:[
      'This lane is wide enough for one car, and its high banks hide what is round each bend. The national speed limit is 60, but the limit is the most you may do, not what is safe. Most of this lane is safe at 15 to 30 miles an hour.',
      'Slow down before a bend, while the car is straight: country bends can be sharper than they appear. Drive at a speed that lets you stop well within the distance you can see to be clear. On a lane with room for one, make it half that distance: someone coming the other way needs the other half.',
      'On a right-hand bend keep well to the left: you see further round it. As the lane opens out again, you can speed up.'
    ],
    rules:'Highway Code rules 125 and 126 (speed limits, stopping distances), 146 (adapt your driving), 154 (country roads) and 160 (right-hand bends).',
    coaching:['bends'],length:1300,score:()=>0,routeScore:(_,l)=>l.lane?1:0,needs:'narrow country lanes'},
  {id:'country-meeting',number:13,lane:true,scene:'country-lane-meeting',title:'Meeting other traffic',summary:'Passing places: pull in on your left, or wait opposite one on your right.',
    objective:'Meet oncoming vehicles on a single-track road safely, using passing places, and reverse to one when you need to.',
    say:'Let\'s practise meeting traffic on a lane with room for one. Look for the passing places as you go.',
    steps:['Remember where the last passing place was','On your left: pull into it','On your right: stop opposite it','No place between you: one of you reverses','Never park in a passing place'],
    briefing:[
      'A single-track road is only wide enough for one vehicle. If you see a vehicle coming towards you, pull into a passing place on your left, or wait opposite a passing place on your right, so the other driver can go round by it. Use a passing place too if the driver behind wants to overtake.',
      'Notice each passing place as you go by it. If you meet someone where there is none between you, one of you has to reverse to the last one. It is easier for the one who is nearer to it, and hard for a tractor. Look all round first, and reverse slowly, looking behind.',
      'Give way to road users coming uphill whenever you can. Passing places are for passing: never park in one.'
    ],
    rules:'Highway Code rules 155 and 156 (single-track roads, passing places), 202 (reversing).',
    coaching:['meeting','bends'],length:1400,score:()=>0,routeScore:(_,l)=>l.lane?1:0,needs:'narrow country lanes'},
  {id:'country-users',number:14,lane:true,scene:'country-lane-users',title:'Round the next bend',summary:'People walking, cyclists, farm vehicles and mud.',
    objective:'Expect and deal safely with people walking, cyclists, farm vehicles and mud on a narrow country lane.',
    say:'Let\'s see who else uses a lane like this. Be ready for someone round every bend.',
    steps:['People walking: 10 mph or less, and plenty of room','Cyclists and tractors: hold back until they pull in','Mud on the road: slow down early, brake gently','A gateway: someone may pull out'],
    briefing:[
      'On country roads be prepared for people walking, horse riders, cyclists, slow-moving farm vehicles and mud on the road. With no pavement, people walk on the right, facing the traffic: that is your side. Slow down, be ready to stop, and give them plenty of room as you drive past.',
      'A cyclist may ride in the middle of a narrow lane, for their own safety. Hold back, be patient, and pass only where there is room, slowly.',
      'Turnings and gateways may be partly hidden, and a tractor may pull out of one. Mud on the road means farm vehicles use the gateway by it. Slow down before the mud and brake gently: it is slippery.',
      'If you meet a horse, slow down to 10 miles an hour at most, leave at least 2 metres, and do not sound your horn or rev your engine.'
    ],
    rules:'Highway Code rules 154 (country roads), 2 and 206 (people walking), 163 and 213 (cyclists) and 215 (horses).',
    coaching:['road-users','bends'],length:1000,score:()=>0,routeScore:(_,l)=>l.lane?1:0,needs:'narrow country lanes'},
  {id:'motorway-joining',number:15,scene:'m5-j27-j28',motorway:'join',title:'Joining a motorway',summary:'Down the slip road, up to speed, and into a safe gap.',
    objective:'Join a motorway from a slip road at the speed of the traffic, in a safe gap, without making anyone brake or swerve.',
    say:'Let\'s practise joining a motorway. Use the slip road to build up speed, then join in a safe gap.',
    steps:['Build up speed on the slip road','Interior mirror, then right mirror','Signal right','Quick look over your right shoulder','Join in a gap, then stay in the left lane'],
    briefing:[
      'This lesson is about joining a motorway from a slip road. The traffic already on the motorway goes first. Use the slip road to match its speed, so that you fit into a gap in the left lane without anyone having to brake or swerve.',
      'Check your interior mirror and your right mirror early, signal right, and look for your gap. Just before you move over, take a quick look over your right shoulder: a vehicle there is in neither mirror. If someone is alongside, adjust your speed and go in behind them.',
      'Do not cross the solid white lines at the end of the slip road, and do not drive along the hard shoulder. Once you have joined, cancel your signal and stay in the left lane until you are used to the speed.',
      'With assisted steering the car keeps to its lane. When it is safe, press Steer once towards the lane you want, and the car goes over one lane.',
      'You can only drive on a motorway as a learner with an approved driving instructor, in a car with dual controls and L plates.'
    ],
    rules:'Highway Code rules 253, 254 and 259 (motorways; joining), 133 (changing lane).',
    coaching:[],length:1800,score:()=>0},
  {id:'motorway-driving',number:16,scene:'m5-j27-j28',motorway:'drive',title:'Driving on a motorway',summary:'Keep left, keep your distance, overtake on the right, obey the signs.',
    objective:'Drive along a motorway in the left lane with a safe gap, overtake on the right and move back in, and obey the signs.',
    say:'Let\'s practise driving on a motorway. Keep to the left lane, and leave at least two seconds to the vehicle in front.',
    steps:['Keep to the left lane unless overtaking','Stay two seconds or more behind','Mirrors, signal, look, then overtake on the right','Move back to the left once you are past','Obey the signs over the lanes'],
    briefing:[
      'This lesson is about driving along a motorway. Keep to the left lane unless you are overtaking, and leave at least two seconds to the vehicle in front: twice that in the wet, and much more on ice. The limit for a car is 70 miles an hour.',
      'Overtaking: only on the right. Check your mirrors in good time, signal, take a quick look into the blind spot, and move out while you are still well back. Move back to the left when you can see the whole front of the vehicle you passed in your interior mirror, so that you do not cut in.',
      'Signs over the lanes: a number in a red circle is a limit you must keep to. A red X means that lane is closed: you must not drive in it. Move out of it in good time, and stay out until a sign shows that the restriction has ended.',
      'The hard shoulder is for emergencies only. Never stop on a motorway, reverse or turn round. If you feel tired, leave at the next exit or stop at a service area.'
    ],
    rules:'Highway Code rules 126 (stopping distances), 257 to 264 and 267 to 271 (motorways).',
    coaching:[],length:5000,score:()=>0},
  {id:'motorway-leaving',number:17,scene:'m5-j27-j28',motorway:'leave',title:'Leaving a motorway',summary:'Read the signs early, signal at 300 yards, slow down on the slip road.',
    objective:'Leave a motorway at the right exit: in the left lane in good time, signalling early, and slowing down on the slip road.',
    say:'Let\'s practise leaving a motorway. Read the signs early, and keep your speed up until you are on the slip road.',
    steps:['Read the signs a mile and half a mile before','Be in the left lane in good time','Interior mirror, then left mirror','Signal left at the 300 yard marker','Slow down on the slip road, not before it'],
    briefing:[
      'This lesson is about leaving a motorway. Signs tell you about your exit a mile before it, and again at half a mile. Be in the left lane well before you reach it.',
      'The markers with three, two and one white bars stand at 300, 200 and 100 yards before the slip road begins. Check your mirrors, signal left at the 300 yard marker, and move into the leaving lane as soon as it is there.',
      'Do not slow down on the motorway itself: others behind are still at full speed. Slow down once you are on the slip road, and look at your speedometer. After a while on a motorway, 50 miles an hour can feel like 30.',
      'Slip roads can bend sharply, and end at a junction. Be ready to give way. If you miss your exit, carry on to the next one: never reverse or turn round.'
    ],
    rules:'Highway Code rules 263, 266, 273 and 274 (motorways; leaving).',
    coaching:[],length:2500,score:()=>0}
];

/** A route with nowhere to pull up at its end counts this much less: as one of the lesson's junctions or so. */
const NO_ROOM=5;
/** So far before the lay-by a country lane ends in, pulling into it is asked for (metres). */
const LAY_BY_AHEAD=95;
/** Along a country lane to there, with no directions: null where there is no lane, or the car is past that. */
function laneRoute(location:Location,start:RoadPos):Route|null{
  const way=laneWay(location),end=location.lane?.places.find(p=>p.kind==='end');
  if(!way||!end)return null;
  const p=pointAtAlong(start.road,start.along),from=way.find(p.x,p.z)?.s;
  if(from===undefined)return null;
  const legs:RouteLeg[]=[];
  let s=0;
  for(const w of location.lane!.way){
    const road=location.roads.find(r=>r.id===w.roadId)!,length=road.centreline.reduce((n,q,i,l)=>i?n+Math.hypot(q.x-l[i-1]!.x,q.z-l[i-1]!.z):0,0);
    if(s+length>from)legs.push(w.dir>0?{road,dir:1,from:Math.max(0,from-s),to:length}:{road,dir:-1,from:length-Math.max(0,from-s),to:0});
    s+=length;
  }
  return {steps:[],legs,length:Math.max(1,end.at-LAY_BY_AHEAD-from)};
}
/**
 * The route for a lesson: by the shortest way to a junction of the lesson's kind, then on to the next one (up to
 * six, each a different junction), then on as usual, favouring its topic. A lesson with no particular junction
 * (moving off, signals) has the usual route, favouring its topic.
 */
export function planLesson(net:RoadNetwork,lesson:Lesson,location:Location,start:RoadPos,target:number,seed:number):Route{
  const lane=lesson.lane&&laneRoute(location,start);
  if(lane)return lane;
  const goal=lesson.goal??(lesson.score({kind:'side',turn:'left',crossroads:false,at:{x:0,z:0}})>=4||lesson.score({kind:'side',turn:'right',crossroads:false,at:{x:0,z:0}})>=4||lesson.score({kind:'end',turn:'left',crossroads:false,at:{x:0,z:0}})>=4
    ?(j:JunctionChoice)=>lesson.score(j)>=4:null);
  const gets=(legs:readonly RouteLeg[])=>canTurn(net,legs);
  // The way to each junction of the lesson's kind, one after another.
  const ways:Array<Array<{road:Road;dir:1|-1}>>=[];
  if(goal){
    const visited:Array<{x:number;z:number}>=[];
    let pos=start,behind:Behind={swing:0};
    for(let i=0;i<(lesson.goals??6);i++){
      const next=net.wayTo(pos,j=>goal(j)&&!visited.some(v=>Math.hypot(v.x-j.at.x,v.z-j.at.z)<25),seed+i,900,gets,behind);
      if(!next)break;
      ways.push(next.way);visited.push(next.at);pos=next.end;behind=next.behind;
    }
  }
  const score=(r:Route)=>r.steps.reduce((n,st)=>n+lesson.score(st),0)+(lesson.routeScore?.(r,location)??0)-(endsWithRoom(net,r)?0:NO_ROOM);
  // All of them if the drive can go on from there; where it soon runs out of streets not just driven, fewer, and on from
  // there as usual: the lesson is its full length either way.
  let best:Route|null=null;
  for(let n=ways.length;n>=0;n--){
    const forced=ways.slice(0,n).flat();
    if(n===0&&best&&best.length>=target*.7)break;
    const route=net.planFor(start,target,seed,score,forced.length?6:lesson.routeScore?80:20,{...(forced.length?{forced}:{}),canTurn:gets,prefer:lesson.score});
    if(!best||route.length>=target*.7&&(best.length<target*.7||score(route)>score(best)))best=route;
    if(route.length>=target*.9&&n===ways.length)break;
  }
  return best!;
}
