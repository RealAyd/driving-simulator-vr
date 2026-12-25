import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CENTRE_CAR,CYCLIST,KEYSTONE_CAR,LEAVE_CAR,RING2_CAR,RING_CAR} from './pontefractRoute1Paths';

/**
 * Pontefract, Colorado Way and Keystone Avenue: eight challenges from the test centre at Flemming Court, off Whistler
 * Drive, Glasshoughton, Castleford: left out of the test centre on to Whistler Drive, the first exit at the Colorado Way
 * roundabout (A639), ahead over the signal crossing on Colorado Way, right at the end of Keystone Avenue, pulling up and
 * moving off on Colorado Way, right at the Colorado Way roundabout on to Whistler Drive, and right into the test centre.
 * Chosen from the map and the published evidence (content/packs/pontefract/ROUTES.md). Scene pontefract-route-1
 * (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the roundabout's island hides the traffic coming round until there.)
  'colorado-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(288.3,135.9)},when:{actor:'ring-car',at:p(309.6,128.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Colorado Way roundabout.'}},
  'colorado-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(43.1,143.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(15.6,132.4)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Colorado Way. The lights are red.'}},
  // (At the line: the houses on the corner hide the road to the right until there.)
  'keystone-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-210.3,-217.4)},when:{actor:'keystone-car',at:p(-190,-217.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of the road, on Keystone Avenue.'}},
  // (At the line, as above.)
  'whistler-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(264.1,111.9)},when:{actor:'ring2-car',at:p(288,133.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Colorado Way roundabout.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'centre-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(49.4,351.9)},when:{actor:'centre-car',at:p(28.3,343.9)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Whistler Drive to turn right into the test centre.'}}
};

export const PONTEFRACT_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'pontefract-1',
  title:'Pontefract: Colorado Way and Keystone Avenue',
  scene:'pontefract-route-1',
  briefing:'Pontefract, Colorado Way and Keystone Avenue: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:45.1,z:315.1,headingDeg:180},
  // The test centre's way out, Whistler Drive, the Colorado Way roundabout, Colorado Way, the Thunderhead Ridge
  // roundabout, Keystone Avenue, Lee Way, Champion Avenue, Merefield Way, Keystone Avenue, the roundabout again, Colorado
  // Way, the Colorado Way roundabout, Whistler Drive and back into the test centre's way in.
  through:pts([[128,340],[198,240],[125,155],[-74,99],[-242,-125],[-222,-191],[-183,-216],[-146,-260],[-140,-333],[-223,-337],[-279,-197],[-242,-125],
    [-119,70],[125,155],[198,240],[128,340],[44,320]]),
  // Pulled in to the kerb on Colorado Way (no cars parked along it: room for the cyclist to pass).
  shifts:[{from:p(-205.6,-2.9),to:p(-180.2,21.1),left:.5},{from:p(-161.7,-218.4),to:p(-149.3,-226.2),left:-1.1},
    // (Left from Champion Avenue into Merefield Way, wide of the corner's kerb, which the line clipped.)
    {from:p(-311.2,-299.4),to:p(-312.7,-294.8),left:-.9},
    // (And the same left from Lee Way into Champion Avenue.)
    {from:p(-149.7,-340.4),to:p(-156.2,-342.4),left:-.9}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(RING_CAR)},
    // On the crossing on Colorado Way, from the far (north) kerb across the car's lane, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[16.1,130.1],[13.9,139.7],[11,139]])},
    {id:'keystone-car',name:'green car',colour:'#15803d',speed:8,path:pts(KEYSTONE_CAR)},
    // Behind the car along Colorado Way, past it at the kerb, and on towards the crossing.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring2-car',name:'black car',colour:'#1f2328',speed:9,path:pts(RING2_CAR)},
    {id:'centre-car',name:'grey car',colour:'#555b63',speed:9,path:pts(CENTRE_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, left on to Whistler Drive',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(45.1,315.1),
      // (Set going as the car moves off, so it comes along as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(45.1,315.1),delay:0}],
      endAt:p(73.6,350.8),
      // The way out, Whistler Drive to the right, where the orange car comes from, and to the left, where it goes.
      quiet:[{x:43,z:345,radius:16},{x:-20,z:330,radius:24},{x:18,z:341,radius:22},{x:62,z:350,radius:22},{x:100,z:348,radius:22}],
      place:{
        line:{pause:{kind:'stop',at:p(43.8,341.6)},when:{actor:'leave-car',at:p(25.8,343.3)},frame:{yaw:-70,pitch:32},
          state:'At the end of the test centre\'s way out, at the edge of Whistler Drive.'},
        clear:{pause:{kind:'stop',at:p(43.8,341.6)},when:{actor:'leave-car',at:p(77.6,350.7)},frame:{yaw:-30,pitch:32},
          state:'Still at the edge of Whistler Drive.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','signal-left','signal-right','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the near lane of Whistler Drive, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on Whistler Drive know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Whistler Drive from the right was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-left','give-way'],['signal-left','look-right','give-way'],['look-right','look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the orange car coming along Whistler Drive from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be overtaking towards you, or crossing the way out on foot.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Whistler Drive was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Whistler Drive was clear.'
        }
      ]
    },
    {
      id:'colorado-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Whistler Drive at the Colorado Way roundabout (A639), first exit on to Colorado Way',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(242.9,195.2),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(268.2,177.3),delay:0}],
      endAt:p(252.5,129.3),
      // The roundabout, the Whistler Drive entry, Colorado Way from Park Road, where the black car comes from, and the
      // exit on to Colorado Way.
      quiet:[{x:298,z:103,radius:40},{x:288,z:150,radius:14},{x:352,z:83,radius:18},{x:252,z:129,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(283.6,163.2)},frame:{yaw:0,pitch:22},state:'Approaching the Colorado Way roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(288.3,135.9)},when:{actor:'ring-car',at:p(309.6,128.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(288.3,135.9)},when:{actor:'ring-car',at:p(270.8,119.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach, so everyone at the roundabout knows you are leaving at Colorado Way.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from the Park Road side, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from the Park Road side, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off up Tomahawk Trail and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off up Tomahawk Trail.'
        }
      ]
    },
    {
      id:'colorado-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Colorado Way, the signal crossing by Xscape',
      instruction:'Follow the road ahead, please.',
      instructAt:p(70.4,149.4),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(68.4,149),delay:0}],
      lights:p(18.4,137.6),
      endAt:p(-7,129.6),
      // The crossing, the approach to it, and the road just past it.
      quiet:[{x:16,z:135,radius:22},{x:42,z:143,radius:18},{x:-12,z:128,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(43.1,143.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(26.5,139.4)},lights:'red',when:{actor:'crossing-pedestrian',at:p(15.6,132.4)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(26.5,139.4)},lights:'red',when:{actor:'crossing-pedestrian',at:p(13.9,139.7)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone crossing.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing both ways for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'keystone-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Keystone Avenue, right at the end of the road towards Lee Way',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-231.1,-175.3),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'keystone-car',at:p(-231.1,-175.3),delay:0}],
      endAt:p(-177.3,-218.1),
      // (And the estate's roads on the car's way, Lee Way, Champion Avenue and Merefield Way, narrow with cars parked,
      // kept quiet until the car is back at the roundabout: the estate has no other way out.)
      quietUntil:p(-244.7,-83.1),
      // The junction, Keystone Avenue to the right, where the green car comes from down Lee Way, and to the left, where
      // it goes; then Lee Way, Champion Avenue, Merefield Way and Keystone Avenue back to the roundabout.
      quiet:[{x:-207,z:-220,radius:20},{x:-180,z:-216,radius:20},{x:-150,z:-215,radius:18},{x:-146,z:-240,radius:18},{x:-232,z:-234,radius:18},
        {x:-143,z:-275,radius:26},{x:-136,z:-315,radius:22},{x:-170,z:-338,radius:26},{x:-215,z:-336,radius:26},{x:-262,z:-327,radius:26},
        {x:-300,z:-308,radius:22},{x:-309,z:-270,radius:26},{x:-296,z:-228,radius:26},{x:-270,z:-188,radius:26},{x:-240,z:-165,radius:18},
        {x:-222,z:-195,radius:22},{x:-240,z:-135,radius:26},{x:-247,z:-100,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-219.8,-198.7)},frame:{yaw:0,pitch:22},state:'Approaching the end of the road at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-210.3,-217.4)},when:{actor:'keystone-car',at:p(-190,-217.3)},frame:{yaw:-60,pitch:28},state:'At the end of the road.'},
        clear:{pause:{kind:'stop',at:p(-210.3,-217.4)},when:{actor:'keystone-car',at:p(-225,-229.1)},frame:{yaw:-20,pitch:28},state:'Still at the end of the road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic along the top of Keystone Avenue knows where you are going.'}},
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
              message:'Look right first: the traffic in the near lane, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming along Keystone Avenue from Lee Way, on your right, was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming along Keystone Avenue from Lee Way, on your right, was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone by and the road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the green car had gone by and the road was clear.'
        }
      ]
    },
    {
      id:'colorado-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Colorado Way, past the Thunderhead Ridge roundabout',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-228.7,-40.7),
      starts:[{actor:'cyclist',at:p(-205.6,-2.9),delay:0}],
      endAt:p(-180.2,21.1),
      selfCancel:false,
      // The pull-up, and the roundabout's exit behind it, where the cyclist comes from.
      quiet:[{x:-180,z:21,radius:34},{x:-215,z:-15,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-199.8,2.6)},frame:{yaw:-15,pitch:28},state:'On Colorado Way at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-180.2,21.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well past the roundabout\'s exit.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: at the roundabout\'s exit you would be in the way of everyone coming off it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, well past the roundabout; mirrors, then signal left.'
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
      id:'colorado-move-off',
      turn:'right',
      title:'Moving off',
      where:'Colorado Way, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-180.2,21.1),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-205.6,-2.9),delay:0}],
      endAt:p(-145.3,49.5),
      quiet:[{x:-180,z:21,radius:40},{x:-140,z:52,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-180.2,21.1)},when:{actor:'cyclist',at:p(-190.4,12.3)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-180.2,21.1)},when:{actor:'cyclist',at:p(-153.1,42.8)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Colorado Way, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'whistler-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Colorado Way at the Colorado Way roundabout (A639), fourth exit on to Whistler Drive',
      instruction:'At the roundabout, take the fourth exit, that\'s to the right.',
      instructAt:p(163.1,151.6),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'ring2-car',at:p(226.3,137.7),delay:0}],
      endAt:p(291.6,151),
      // The roundabout, the Colorado Way entry, Whistler Drive, where the black car comes from, and Tomahawk Trail,
      // where it goes.
      quiet:[{x:298,z:103,radius:40},{x:252,z:128,radius:16},{x:276,z:170,radius:18},{x:290,z:150,radius:14},{x:266,z:55,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(249.3,128.2)},frame:{yaw:0,pitch:22},state:'Approaching the Colorado Way roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(264.1,111.9)},when:{actor:'ring2-car',at:p(288,133.4)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(264.1,111.9)},when:{actor:'ring2-car',at:p(271.9,83.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so everyone at it knows you are going round.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: you are taking the fourth exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Whistler Drive, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Whistler Drive, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off up Tomahawk Trail and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off up Tomahawk Trail.'
        }
      ]
    },
    {
      id:'centre-right',
      turn:'right',
      title:'Right turn into the test centre',
      where:'Whistler Drive, right into the test centre',
      instruction:'Turn right into the test centre, please.',
      instructAt:p(132.1,338.3),
      // (Set going as the car comes up to wait, so it is there whatever held the car up on the way.)
      starts:[{actor:'centre-car',at:p(95.2,352.8),delay:0}],
      endAt:p(41.6,332.9),
      // The way in, Whistler Drive ahead, where the oncoming grey car comes from, and behind, where it goes.
      quiet:[{x:45,z:350,radius:20},{x:10,z:340,radius:24},{x:-22,z:330,radius:22},{x:42,z:333,radius:14},{x:82,z:352,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(90.3,353.6)},frame:{yaw:0,pitch:20},state:'On Whistler Drive at 30 mph, the test centre\'s way in ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(49.4,351.9)},when:{actor:'centre-car',at:p(28.3,343.9)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the test centre.'},
        clear:{pause:{kind:'stop',at:p(49.4,351.9)},when:{actor:'centre-car',at:p(70.1,350.6)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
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
              message:'Mirrors, signal, then position: signal before you move towards the middle of the road.'}},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming grey car',
              message:'The grey car coming along Whistler Drive towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Whistler Drive towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the way in',
              message:'Before you turn, look into the way in (on your right) for anyone walking across it or a car coming out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the way in is clear, then turn: nothing more was coming the other way.'
        }
      ]
    }
  ]
},BEFORE));
