import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {A690_CAR,CYCLIST,LEAVE_CAR,MAIN_CAR,ONCOMING_CAR,PIT_CAR} from './durhamRoute1Paths';

/**
 * Durham, Langley Moor and Brandon: eight challenges from the test centre at Whitfield Court, St Johns Road,
 * Meadowfield: right out of Whitfield Court, the test centre's way out, on to St. John's Road, right at its end on to
 * the A690, ahead over the signal crossing on High Street in Langley Moor, pulling up and moving off on Brandon Lane,
 * left at the end of Brandon Lane, left out of Sawmill Lane on to the A690, and right into Browney Lane; back by
 * Browney Lane to St. John's Road. Chosen from the map and the published evidence (content/packs/durham/ROUTES.md).
 * Scene durham-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the units on the corner hide the A690 to the right until there.)
  'a690-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(479,-103.4)},when:{actor:'main-car',at:p(491.9,-129.9)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of St. John\'s Road, at the edge of the A690.'}},
  'langley-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(887.7,-674.4)},lights:'red',when:{actor:'langley-pedestrian',at:p(905.5,-701)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on High Street. The lights are red.'}},
  // (At the line: the hedges on the corner hide Pit Lane, to the right, until there.)
  'brandon-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1025.8,-170.5)},when:{actor:'pit-car',at:p(-1041.1,-190.2)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Brandon Lane.'}},
  // (At the line: the houses on the corner hide the A690 to the right until there.)
  'sawmill-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-299.7,449.6)},when:{actor:'a690-car',at:p(-322.3,467.2)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Sawmill Lane, at the give way line.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'browney-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-10,339.5)},when:{actor:'oncoming-car',at:p(20,328.4)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on the A690 to turn right into Browney Lane.'}}
};

export const DURHAM_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'durham-1',
  title:'Durham: Langley Moor and Brandon',
  scene:'durham-route-1',
  briefing:'Durham, Langley Moor and Brandon: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:885.1,z:613.4,headingDeg:267},
  // Whitfield Court, St. John's Road north, the A690 north-east through Langley Moor (High Street), Sleetburn Lane,
  // Brandon Lane west to its end, the road down to Sawmill Lane, Sawmill Lane, the A690 north-east, Browney Lane, and
  // St. John's Road towards the test centre.
  through:pts([[790,303],[584,27],[680,-400],[907,-700],[980,-925],[530,-760],[220,-460],[-335,-275],[-710,-215],[-940,-10],[-606,217],
    [-150,410],[230,550],[620,943]]),
  // Pulled in to the kerb on Brandon Lane, between Church Square and Carr Avenue.
  shifts:[{from:p(-195.3,-313.3),to:p(-233.6,-301.8),left:.6}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    {id:'main-car',name:'black car',colour:'#1f2328',speed:9,path:pts(MAIN_CAR)},
    // On the crossing on High Street, from the far kerb across the car's lane, on the red.
    {id:'langley-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[910.9,-697.5],[903.1,-702.5],[901.5,-699.9]])},
    // West along Brandon Lane from behind the car at the kerb, past it, and on towards Carr Avenue.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'pit-car',name:'grey car',colour:'#555b63',speed:9,path:pts(PIT_CAR)},
    {id:'a690-car',name:'blue car',colour:'#2563eb',speed:9,path:pts(A690_CAR)},
    {id:'oncoming-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'Whitfield Court, the test centre\'s way out, right on to St. John\'s Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(885.1,613.4),
      // (Set going as the car moves off, so it comes up St. John's Road as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(885.1,613.4),delay:0}],
      endAt:p(813.4,588.3),
      // The way out, St. John's Road to the left, where the orange car comes from, and to the right, where it goes.
      quiet:[{x:820,z:616,radius:16},{x:819,z:645,radius:24},{x:813,z:588,radius:22},{x:823,z:690,radius:26}],
      place:{
        line:{pause:{kind:'stop',at:p(822.7,615.9)},when:{actor:'leave-car',at:p(816.1,634)},panel:'right',frame:{yaw:60,pitch:32},
          state:'At the end of Whitfield Court, at the edge of St. John\'s Road.'},
        clear:{pause:{kind:'stop',at:p(822.7,615.9)},when:{actor:'leave-car',at:p(813.6,594.6)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of St. John\'s Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-right','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left as well as right: turning right, you join the far lane of St. John\'s Road, and its traffic comes from the left.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on St. John\'s Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming up St. John\'s Road from the left was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','look-left','signal-right','give-way'],['look-left','signal-right','give-way'],['signal-right','look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the orange car coming from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right just before you go: you cross the near lane, and its traffic comes from the right.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the orange car went by. Look left again just before you go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and St. John\'s Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and St. John\'s Road was clear.'
        }
      ]
    },
    {
      id:'a690-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'St. John\'s Road, right on to the A690',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(542,-47.5),
      // (Set going as the car comes up St. John's Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'main-car',at:p(542,-47.5),delay:0}],
      endAt:p(489.9,-133.2),
      // The junction, the A690 to the right, where the black car comes from, and to the left, where it goes.
      quiet:[{x:476,z:-108,radius:20},{x:497,z:-140,radius:26},{x:455,z:-78,radius:24},{x:525,z:-180,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(498.7,-88.8)},frame:{yaw:0,pitch:22},state:'Approaching the end of St. John\'s Road.'},
        line:{pause:{kind:'stop',at:p(479,-103.4)},when:{actor:'main-car',at:p(491.9,-129.9)},frame:{yaw:-70,pitch:26},state:'At the end of St. John\'s Road.'},
        clear:{pause:{kind:'stop',at:p(479,-103.4)},when:{actor:'main-car',at:p(461.4,-84.8)},frame:{yaw:-20,pitch:26},state:'Still at the end of St. John\'s Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on the A690 knows where you are going.'}},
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
              message:'Look right first: turning right, you cross the near lane of the A690, and its traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming along the A690 from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming along the A690 from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and the A690 was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the black car had gone by and the A690 was clear both ways.'
        }
      ]
    },
    {
      id:'langley-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'High Street, Langley Moor, the signal crossing by Black Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(858.1,-631.6),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'langley-pedestrian',at:p(858.1,-631.6),delay:0}],
      lights:p(903.4,-697.7),
      endAt:p(919.6,-722.8),
      // The crossing, the approach to it, and the mouths of Black Road and Littleburn Lane beside it.
      quiet:[{x:906,z:-699,radius:22},{x:889,z:-676,radius:18},{x:886,z:-694,radius:14},{x:912,z:-686,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(887.7,-674.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(900.4,-693)},lights:'red',when:{actor:'langley-pedestrian',at:p(905.5,-701)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(900.4,-693)},lights:'red',when:{actor:'langley-pedestrian',at:p(903.1,-702.5)},frame:{yaw:0,pitch:30},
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
      id:'brandon-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Brandon Lane, between Church Square and Carr Avenue',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-152.2,-326.2),
      // (The cyclist is set going by the move-off, once the car is stopped: set going here, it would catch the car up
      // and pass it before it stopped, whenever traffic held the car up on Brandon Lane.)
      starts:[],
      endAt:p(-233.4,-301.2),
      selfCancel:false,
      // The pull-up, and the mouth of Church Square behind.
      quiet:[{x:-233,z:-301,radius:34},{x:-180,z:-318,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-185.7,-316.2)},frame:{yaw:-15,pitch:28},state:'On Brandon Lane at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-233.4,-301.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well past Church Square and short of Carr Avenue.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Church Square could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junctions; mirrors, then signal left.'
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
      id:'brandon-move-off',
      turn:'right',
      title:'Moving off',
      where:'Brandon Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-233.4,-301.2),
      // (Set going as the car stops at the kerb, 60 m behind it.)
      starts:[{actor:'cyclist',at:p(-233.4,-301.2),delay:0}],
      endAt:p(-276.7,-289),
      quiet:[{x:-233,z:-301,radius:40},{x:-180,z:-318,radius:24}],
      place:{
        check:{pause:{kind:'stop',at:p(-233.4,-301.2)},when:{actor:'cyclist',at:p(-219.9,-308.3)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-233.4,-301.2)},when:{actor:'cyclist',at:p(-252.9,-296.6)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Brandon Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'brandon-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Brandon Lane, left at its end towards Sawmill Lane',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-944.2,-199.3),
      // (Set going as the car comes along Brandon Lane, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'pit-car',at:p(-944.2,-199.3),delay:0}],
      endAt:p(-1020.7,-137.1),
      // The junction, Pit Lane to the right, where the grey car comes from, and the road to the left, where it goes.
      quiet:[{x:-1032,z:-170,radius:20},{x:-1048,z:-205,radius:26},{x:-1018,z:-130,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1000.9,-179.5)},frame:{yaw:0,pitch:22},state:'Approaching the end of Brandon Lane at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-1025.8,-170.5)},when:{actor:'pit-car',at:p(-1041.1,-190.2)},frame:{yaw:-70,pitch:26},state:'At the end of Brandon Lane.'},
        clear:{pause:{kind:'stop',at:p(-1025.8,-170.5)},when:{actor:'pit-car',at:p(-1023,-144.1)},frame:{yaw:30,pitch:26},state:'Still at the end of Brandon Lane.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic coming down Pit Lane knows where you are going.'}},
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
              message:'Look right first: turning left, you join the near lane, and its traffic comes down Pit Lane from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming down Pit Lane from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming down Pit Lane from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be overtaking towards you, or crossing the end of Brandon Lane on foot.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and the road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the grey car had gone by and the road was clear.'
        }
      ]
    },
    {
      id:'sawmill-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Sawmill Lane, left on to the A690',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-366.2,396.1),
      // (Set going as the car comes down Sawmill Lane, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'a690-car',at:p(-366.2,396.1),delay:0}],
      endAt:p(-269.1,442.7),
      // The junction, the A690 to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-297,z:454,radius:20},{x:-330,z:470,radius:26},{x:-265,z:442,radius:24},{x:-370,z:495,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-319.5,432.1)},frame:{yaw:0,pitch:22},state:'Approaching the end of Sawmill Lane at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-299.7,449.6)},when:{actor:'a690-car',at:p(-322.3,467.2)},frame:{yaw:-70,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-299.7,449.6)},when:{actor:'a690-car',at:p(-270.5,443.3)},frame:{yaw:30,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on the A690 knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up towards the give way line',
              message:'Approach a give way line at a speed you can stop from: the A690\'s traffic has priority.'}}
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
              message:'Look right first: turning left, you join the near lane of the A690, and its traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along the A690 from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along the A690 from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be overtaking towards you, or crossing the end of Sawmill Lane on foot.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and the A690 was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and the A690 was clear.'
        }
      ]
    },
    {
      id:'browney-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'The A690 in Meadowfield, right into Browney Lane',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-96.7,375.6),
      // (Set going as the car comes along the A690, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-96.7,375.6),delay:0}],
      // (The signal crossing 35 m before the turn, held green both ways: the decision is the oncoming car, not the lights.)
      lights:p(-38.7,352.4),lightsAll:true,
      endAt:p(19.1,352.6),
      // The junction, the crossing before it, the A690 to the north-east, where the white car comes from, and Browney Lane.
      quiet:[{x:0,z:337,radius:20},{x:-36,z:353,radius:18},{x:45,z:314,radius:26},{x:20,z:354,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-54.9,358.9)},frame:{yaw:0,pitch:20},state:'On the A690 at 30 mph. The crossing ahead is at green.'},
        centre:{pause:{kind:'stop',at:p(-10,339.5)},when:{actor:'oncoming-car',at:p(20,328.4)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Browney Lane.'},
        clear:{pause:{kind:'stop',at:p(-10,339.5)},when:{actor:'oncoming-car',at:p(-24.6,350.1)},frame:{yaw:-40,pitch:32},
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
              message:'Move to just left of the middle of the road to turn right: anyone behind can pass on your left.'}},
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
              message:'The white car coming along the A690 towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the white car coming along the A690 towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Browney Lane',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Browney Lane is clear to turn into, then go: the white car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
