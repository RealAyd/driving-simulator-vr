import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,EMERGE_CAR,LEAVE_CAR,MINI_CAR,ONCOMING_CAR,RING_CAR} from './colchesterRoute1Paths';

/**
 * Colchester, Old Heath Road and the Hythe: eight challenges from the test centre on Grange Way, Colchester: left out of
 * the test centre's way out on to Grange Way, the zebra crossing on Old Heath Road, pulling up and moving off on Old
 * Heath Road, right at the Old Heath Road lights into Wimpole Road, right out of Port Lane on to Hythe Hill, ahead at
 * the Haven Road roundabout, and right at the Haven Road mini-roundabout into Whitehall Road; back by Whitehall Road and
 * Grange Way. Chosen from the map and the published evidence (content/packs/colchester/ROUTES.md). Scene
 * colchester-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the units on the corner hide Grange Way to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(399.8,646.3)},when:{actor:'leave-car',at:p(403.8,672.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the test centre\'s way out, at the edge of Grange Way.'}},
  'old-heath-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(78.9,504.1)},when:{actor:'zebra-pedestrian',at:p(68.4,479.8)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Old Heath Road, the zebra crossing just ahead.'}},
  // (In the junction's mouth: waiting to turn, with the oncoming car in view.)
  'old-heath-lights':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-625,-231.1)},when:{actor:'oncoming-car',at:p(-651.9,-258.1)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting at the lights to turn right into Wimpole Road. The lights are green.'}},
  // (At the line: the houses on the corner hide Hythe Hill to the right until there.)
  'port-lane-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-296.6,-698.4)},when:{actor:'emerge-car',at:p(-274.2,-701.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Port Lane.'}},
  // (At the line: the roundabout's island hides the traffic coming round until there.)
  'haven-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(251.1,-224.3)},when:{actor:'ring-car',at:p(243.4,-209.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Haven Road roundabout.'}},
  // (At the line: the corner hides Whitehall Road until there.)
  'haven-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(651.5,160.2)},when:{actor:'mini-car',at:p(642.8,180.7)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}}
};

export const COLCHESTER_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'colchester-1',
  title:'Colchester: Old Heath Road and the Hythe',
  scene:'colchester-route-1',
  briefing:'Colchester, Old Heath Road and the Hythe: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:356.55,z:669.93,headingDeg:39.6},
  // The test centre's way out, Grange Way, Whitehall Road, the mini-roundabout, Old Heath Road to the lights, Wimpole
  // Road, Harsnett Road, Port Lane, Hythe Hill, Maudlyn Road, Hythe Quay, the Haven Road roundabout, Haven Road, the
  // mini-roundabout, Whitehall Road, Grange Way and the way in.
  through:pts([[370,563],[225,475],[32,393],[-233,142],[-433,-64],[-635,-355],[-450,-393],[-290,-545],[-100,-685],[150,-585],
    [223,-388],[253,-149],[337,-19],[500,77],[600,203],[323,368],[370,563],[380,651]]),
  // Pulled in to the kerb on Old Heath Road, past Scarletts Road (no cars parked along this stretch: room for the
  // cyclist to pass).
  shifts:[{from:p(-289,82),to:p(-299.5,71.2),left:.6}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    // On the zebra on Old Heath Road, from the pavement on the car's side across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[67.3,480.2],[76.7,477]])},
    // Along Old Heath Road from behind the car at the kerb, past it, and on towards Recreation Road.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)},
    {id:'emerge-car',name:'blue car',colour:'#2563eb',speed:9,path:pts(EMERGE_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    {id:'mini-car',name:'white car',colour:'#e8eaed',speed:7,path:pts(MINI_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The test centre\'s way out, left on to Grange Way',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(356.55,669.93),
      // (Set going as the car moves off, so it comes along as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(356.55,669.93),delay:0}],
      endAt:p(402.6,614.1),
      // The way out, Grange Way to the right, where the orange car comes from, and to the left, where it goes, and the
      // mouth of Commerce Way.
      quiet:[{x:400,z:646,radius:14},{x:404,z:675,radius:24},{x:396,z:712,radius:24},{x:405,z:625,radius:18},{x:420,z:605,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(376.6,651.2)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(399.8,646.3)},when:{actor:'leave-car',at:p(403.8,672.4)},frame:{yaw:-70,pitch:26},state:'At the edge of Grange Way.'},
        clear:{pause:{kind:'stop',at:p(399.8,646.3)},when:{actor:'leave-car',at:p(403.4,617.7)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Grange Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come out, so the drivers on Grange Way know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the lane you join comes up Grange Way from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming up Grange Way from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming up Grange Way from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: the orange car is turning off just ahead, and something may be coming out of Commerce Way.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Grange Way was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Grange Way was clear.'
        }
      ]
    },
    {
      id:'old-heath-zebra',
      title:'Zebra crossing',
      where:'Old Heath Road, the zebra crossing north of the Whitehall Road mini-roundabout',
      instruction:'Follow the road ahead, please.',
      instructAt:p(90.6,545.5),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(87.9,535.9),delay:0}],
      endAt:p(61.4,460.6),
      // (The zebra and the approach the car comes along: not Old Heath Road beyond it, where traffic coming the other way
      // queues for the pedestrian.)
      quiet:[{x:72,z:480,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(78.9,504.1)},frame:{yaw:0,pitch:22},state:'On Old Heath Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(72.5,484.7)},when:{actor:'zebra-pedestrian',at:p(69.8,479.4)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(72.5,484.7)},when:{actor:'zebra-pedestrian',at:p(75.3,477.5)},frame:{yaw:0,pitch:30},
          state:'Still at the zebra crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Pedestrian crossings',title:'Did not slow for the crossing',
              message:'Someone was stepping on to the zebra crossing. Slow down in good time to stop for them.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Sped up at a zebra crossing',
              message:'The pedestrian was stepping on to the zebra. Speeding up to get over first puts them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'zebra'},
          explain:'Interior mirror, then slow down: the pedestrian was stepping on to the zebra crossing.'
        },
        {
          id:'zebra',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'zebra',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove on to the zebra with someone crossing',
              message:'The pedestrian was on the zebra crossing in front of you. Give way to anyone on a zebra. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was on the zebra crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Before you drive over the crossing, look both ways along it for anyone else about to step on.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a clear crossing',
              message:'The pedestrian was across and no one else was waiting: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'old-heath-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Old Heath Road, past Scarletts Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-248.8,126.4),
      // (The cyclist is set going by the move-off, once the car is stopped: set going here, it would catch the car up
      // and pass it before it stopped, whenever traffic held the car up on Old Heath Road.)
      starts:[],
      endAt:p(-299.5,71.2),
      selfCancel:false,
      // The pull-up, and the mouth of Scarletts Road behind it.
      quiet:[{x:-299,z:71,radius:34},{x:-262,z:112,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-278.9,93.1)},frame:{yaw:-15,pitch:28},state:'On Old Heath Road, past Scarletts Road.'},
        stopped:{pause:{kind:'stop',at:p(-299.5,71.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so anyone behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight past Scarletts Road, well clear of its mouth.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Scarletts Road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, past Scarletts Road; mirrors, then signal left.'
        },
        {
          id:'stopped',safe:'approach',
          buttons:['handbrake','neutral','signal-off','hazards','horn'],
          rules:[
            {kind:'required',id:'handbrake',anyOf:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Handbrake not on',
              message:'Put the handbrake on when you stop: the car must not roll.'}},
            {kind:'required',id:'neutral',anyOf:['neutral'],fault:{level:'minor',heading:'Control - gears',title:'Left in gear',
              message:'Select neutral once the handbrake is on.'}},
            {kind:'required',id:'cancel',anyOf:['signal-off'],fault:{level:'minor',heading:'Signals - correctly',title:'Signal left on',
              message:'Cancel the signal once you have stopped: left on, others may wait, thinking you are about to turn.'}},
            {kind:'before',id:'handbrake-first',action:'neutral',needs:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Neutral before the handbrake',
              message:'Handbrake first, then neutral: in that order the car cannot roll.'}},
            {kind:'distractor',id:'hazards',action:'hazards',fault:{level:'feedback',heading:'Signals - correctly',title:'Hazard lights not needed',
              message:'Hazard lights are for warning of a hazard or an obstruction, not for a normal stop at the kerb.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['handbrake','neutral','signal-off'],['handbrake','signal-off','neutral'],['signal-off','handbrake','neutral']],
          next:{then:'done'},
          explain:'Handbrake on, neutral, and cancel the signal.'
        }
      ]
    },
    {
      id:'old-heath-move-off',
      turn:'right',
      title:'Moving off',
      where:'Old Heath Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-299.5,71.2),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-299.5,71.2),delay:0}],
      endAt:p(-317.8,54.2),
      quiet:[{x:-299,z:71,radius:40},{x:-255,z:118,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-299.5,71.2)},when:{actor:'cyclist',at:p(-287.6,80.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-299.5,71.2)},when:{actor:'cyclist',at:p(-309.3,59.7)},frame:{yaw:-170,pitch:26},
          state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-cyclist',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the cyclist',
              message:'The cyclist was just behind you, coming past. Let them go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the cyclist behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the cyclist was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: another cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The cyclist had gone by, on up Old Heath Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'old-heath-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Old Heath Road at the lights with Military Road and Bourne Road, right into Wimpole Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-539.9,-161.5),
      // (Set going as the car comes up to the lights, so it comes over the junction as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(-563.4,-180.2),delay:0}],
      lights:p(-627,-233.2),lightsAll:true,
      endAt:p(-631.3,-278.2),
      // Harsnett Road and Port Lane have cars parked along them, with no room to meet traffic: kept quiet until the car
      // is at the end of Port Lane (the next challenge).
      quietUntil:p(-296.6,-698.4),
      // The junction, Military Road opposite, where the grey car comes from, Old Heath Road behind the car, where it goes,
      // Wimpole Road and Bourne Road; then Harsnett Road and Port Lane.
      quiet:[{x:-632,z:-242,radius:24},{x:-660,z:-263,radius:26},{x:-700,z:-285,radius:28},{x:-600,z:-212,radius:24},
        {x:-633,z:-268,radius:22},{x:-652,z:-222,radius:20},
        {x:-612,z:-392,radius:26},{x:-575,z:-391,radius:26},{x:-538,z:-389,radius:26},{x:-500,z:-386,radius:26},{x:-455,z:-385,radius:26},{x:-410,z:-389,radius:26},{x:-365,z:-392,radius:26},{x:-320,z:-396,radius:26},
        {x:-283,z:-410,radius:24},{x:-286,z:-450,radius:24},{x:-290,z:-490,radius:24},{x:-293,z:-530,radius:24},{x:-297,z:-570,radius:24},
        {x:-300,z:-610,radius:24},{x:-300,z:-650,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-611.3,-219.5)},frame:{yaw:0,pitch:20},state:'Approaching the Old Heath Road lights on green.'},
        centre:{pause:{kind:'stop',at:p(-625,-231.1)},when:{actor:'oncoming-car',at:p(-651.9,-258.1)},frame:{yaw:0,pitch:32},
          state:'Waiting at the lights to turn right.'},
        clear:{pause:{kind:'stop',at:p(-625,-231.1)},when:{actor:'oncoming-car',at:p(-606.2,-219.2)},frame:{yaw:30,pitch:32},
          state:'Still waiting to turn right. The lights are green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time so the drivers behind and coming the other way know you are turning.'}},
            {kind:'required',id:'no-position',anyOf:['position-right'],fault:{level:'minor',heading:'Positioning - normal driving',title:'Not positioned for the right turn',
              message:'Move to just left of the middle of the road to turn right: traffic behind can pass on your left.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The grey car coming down Military Road opposite, going straight over on its green, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming down Military Road opposite was going straight over, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Wimpole Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming down Military Road and the lights were still green: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Wimpole Road is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'port-lane-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Port Lane, right on to Hythe Hill',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-299.1,-602),
      // (Set going as the car comes down Port Lane, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(-298.6,-652),delay:0}],
      endAt:p(-258.7,-703.6),
      // The junction, Hythe Hill to the right, where the blue car comes from, and Barrack Street to the left, where it goes.
      quiet:[{x:-296,z:-703,radius:18},{x:-262,z:-700,radius:24},{x:-220,z:-696,radius:26},{x:-335,z:-709,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-296.7,-676.9)},frame:{yaw:0,pitch:22},state:'Approaching the end of Port Lane.'},
        line:{pause:{kind:'stop',at:p(-296.6,-698.4)},when:{actor:'emerge-car',at:p(-274.2,-701.8)},frame:{yaw:-60,pitch:28},state:'At the end of Port Lane.'},
        clear:{pause:{kind:'stop',at:p(-296.6,-698.4)},when:{actor:'emerge-car',at:p(-324,-706.9)},frame:{yaw:-20,pitch:28},state:'Still at the end of Port Lane.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Hythe Hill knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane of Hythe Hill, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Hythe Hill from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Hythe Hill from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes along Barrack Street from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Hythe Hill was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Hythe Hill was clear both ways.'
        }
      ]
    },
    {
      id:'haven-roundabout',
      title:'Roundabout, ahead',
      where:'Hythe Quay at the Haven Road roundabout, second exit, ahead on Haven Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(226.1,-310.6),
      // (Set going as the car comes down Hythe Quay, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(229,-280.8),delay:0}],
      endAt:p(275.4,-199),
      // The entry, the roundabout's west and south sides, where the black car comes round from Haven Road, Haven Road
      // (its way in, and the car's way out), and Colne Causeway, where the black car goes.
      quiet:[{x:251,z:-224,radius:14},{x:244,z:-205,radius:14},{x:252,z:-178,radius:16},{x:256,z:-140,radius:22},{x:275,z:-212,radius:14},{x:300,z:-210,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(239.3,-240.2)},frame:{yaw:0,pitch:22},state:'Coming down Hythe Quay at 30 mph, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(251.1,-224.3)},when:{actor:'ring-car',at:p(243.4,-209.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(251.1,-224.3)},when:{actor:'ring-car',at:p(277.4,-213.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Colne Causeway.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead, the second exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Haven Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Haven Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off on to Colne Causeway and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off on to Colne Causeway.'
        }
      ]
    },
    {
      id:'haven-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Haven Road at the mini-roundabout, right into Whitehall Road',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(586.3,120.5),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(599.7,127.1),delay:0}],
      endAt:p(637.6,188.8),
      // The mini-roundabout, Whitehall Road to the right, where the white car comes from (and the car's way out), and
      // Haven Road beyond, where it goes.
      quiet:[{x:651,z:162,radius:14},{x:640,z:183,radius:16},{x:612,z:194,radius:22},{x:670,z:175,radius:16},{x:690,z:190,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(636.7,147)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout on Haven Road.'},
        line:{pause:{kind:'stop',at:p(651.5,160.2)},when:{actor:'mini-car',at:p(642.8,180.7)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(651.5,160.2)},when:{actor:'mini-car',at:p(676.8,176.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so everyone at the mini-roundabout knows you are turning right.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the white car was coming along Whitehall Road, on your right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Whitehall Road, on your right, was at the mini-roundabout, going ahead across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Whitehall Road, on your right, was there first, going ahead in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went over. Look right again, along Whitehall Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone on along Haven Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone on along Haven Road.'
        }
      ]
    }
  ]
},BEFORE));
