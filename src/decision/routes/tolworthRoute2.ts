import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEAVE_CAR,MINI_CAR,RING_CAR} from './tolworthRoute2Paths';

/**
 * Tolworth, Upper Brighton Road and Red Lion Road: eight challenges from the test centre at Douglas House, Douglas
 * Road, Tolworth: left out of Douglas Road on to Ewell Road, then Kingsdowne Road to the Upper Brighton Road roundabout
 * (first exit), the signal crossing on Upper Brighton Road, Hook Road, pulling up and moving off on Thornhill Road, the
 * Red Lion Road mini-roundabout (left), the zebra crossing on Red Lion Road, and the zebra crossing on Ewell Road by
 * Douglas Road on the way back. Chosen from the map and the published evidence (content/packs/tolworth-london/ROUTES.md).
 * Scene tolworth-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the houses on the corner hide Ewell Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(287,-215.7)},when:{actor:'leave-car',at:p(307.5,-212.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Douglas Road, at the edge of Ewell Road.'}},
  // (At the line: the roundabout's island hides the traffic coming round until there.)
  'kingsdowne-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-271.5,-479.6)},when:{actor:'ring-car',at:p(-299.8,-499.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Upper Brighton Road roundabout.'}},
  'brighton-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-246.3,-140.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-245.8,-110.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Upper Brighton Road. The lights are red.'}},
  // (At the line: the fences on the corner hide Red Lion Road to the right until there.)
  'red-lion-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(297,484.8)},when:{actor:'mini-car',at:p(296.1,501.8)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'red-lion-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(485.3,61.8)},when:{actor:'zebra-pedestrian',at:p(487.5,38.9)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Red Lion Road, the zebra crossing just ahead.'}},
  'ewell-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(321.9,-205.6)},when:{actor:'ewell-pedestrian',at:p(304.9,-212.3)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Ewell Road, the zebra crossing just ahead by Douglas Road.'}}
};

export const TOLWORTH_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'tolworth-london-2',
  title:'Tolworth: Upper Brighton Road and Red Lion Road',
  scene:'tolworth-route-2',
  briefing:'Tolworth, Upper Brighton Road and Red Lion Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:245.25,z:-185.78,headingDeg:114.79},
  // Sage Yard and Douglas Road, Ewell Road through the Ditton Road lights, Kingsdowne Road, the Upper Brighton Road
  // roundabout, Upper Brighton Road and Hook Road, Thornhill Road, the Red Lion Road mini-roundabout, Red Lion Road,
  // Ewell Road, Douglas Road and Sage Yard.
  through:pts([[283,-200],[205,-255],[-105,-405],[-265,-310],[-312,140],[-243,315],[106,444],[457.4,206.9],[425,-159],[283,-200],[255,-180]]),
  // Kept clear of the splitter island leaving the Upper Brighton Road roundabout (the lane path ran over its bollard);
  // pulled in to the kerb on Thornhill Road, past Malvern Road (room for the cyclist to pass); kept off the corner's
  // pavement turning left out of Red Lion Road on to Ewell Road.
  shifts:[{from:p(-278.9,-475.7),to:p(-277.7,-457.6),left:1.3},{from:p(-215.9,320),to:p(-178.9,329.5),left:.5},
    {from:p(535.1,-68.5),to:p(521.6,-112.1),left:-4.2}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:7,path:pts(RING_CAR)},
    // On the signal crossing on Upper Brighton Road, from the pavement on the left across to the far one.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-245.8,-110.8],[-251,-111.3],[-256.2,-111.8]])},
    // Along Thornhill Road from behind the car at the kerb, past it, and on towards Red Lion Road.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'mini-car',name:'green car',colour:'#166534',speed:7,path:pts(MINI_CAR)},
    // On the zebra on Red Lion Road, from the pavement on the car's side across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[486.1,38.4],[495.9,40.4]])},
    // On the zebra on Ewell Road by Douglas Road, from the pavement on the car's side across to the far one.
    {id:'ewell-pedestrian',name:'pedestrian',colour:'#9a3412',speed:1.3,kind:'pedestrian',waits:true,path:pts([[304,-210.5],[308.4,-219.5]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'Douglas Road, left on to Ewell Road',
      instruction:'When you\'re ready, drive out of the test centre, and at the end of the road turn left, please.',
      instructAt:p(245.25,-185.78),
      // (Set going as the car comes out of Sage Yard, so it is there whatever the start.)
      starts:[{actor:'leave-car',at:p(262.8,-177.7),delay:0}],
      endAt:p(260,-235.2),
      // The end of Douglas Road, Ewell Road to the right, where the orange car comes from, and to the left, where it goes,
      // and the end of Broomfield Road opposite.
      quiet:[{x:288,z:-220,radius:16},{x:318,z:-206,radius:22},{x:360,z:-187,radius:26},{x:250,z:-238,radius:24},{x:286,z:-232,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(278.7,-190.3)},frame:{yaw:0,pitch:22},state:'Driving up Douglas Road from the test centre.'},
        line:{pause:{kind:'stop',at:p(287,-215.7)},when:{actor:'leave-car',at:p(307.5,-212.4)},frame:{yaw:-70,pitch:26},state:'At the edge of Ewell Road.'},
        clear:{pause:{kind:'stop',at:p(287,-215.7)},when:{actor:'leave-car',at:p(262.4,-234.1)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Ewell Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come up to Ewell Road, so the drivers on it know where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes along Ewell Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Ewell Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Ewell Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you along Ewell Road, or coming out of Broomfield Road opposite.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Ewell Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, into Broomfield Road opposite too, then go: the orange car had gone by and Ewell Road was clear.'
        }
      ]
    },
    {
      id:'kingsdowne-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Kingsdowne Road at the Upper Brighton Road roundabout, first exit on to Upper Brighton Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-224.3,-457.4),
      // (Set going as the car comes up to the roundabout, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-197.3,-444.5),delay:0}],
      endAt:p(-277.7,-457.6),
      // The entry, the roundabout's north side, where the black car comes round from Upper Brighton Road, Upper Brighton
      // Road and Langley Road, and the exit, where the black car goes.
      quiet:[{x:-275,z:-480,radius:12},{x:-290,z:-495,radius:14},{x:-325,z:-530,radius:24},{x:-270,z:-505,radius:16},{x:-280,z:-462,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-250.6,-471.8)},frame:{yaw:0,pitch:22},state:'Approaching the Upper Brighton Road roundabout.'},
        line:{pause:{kind:'stop',at:p(-271.5,-479.6)},when:{actor:'ring-car',at:p(-299.8,-499.5)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-271.5,-479.6)},when:{actor:'ring-car',at:p(-275.4,-449.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach, so everyone at the roundabout knows you are leaving at Upper Brighton Road.'}},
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
              message:'The black car coming round the roundabout from Upper Brighton Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Upper Brighton Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off down Upper Brighton Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off down Upper Brighton Road.'
        }
      ]
    },
    {
      id:'brighton-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Upper Brighton Road, the signal crossing above Ditton Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-242.6,-190.9),
      // (Set going from close in, as the car comes down to the crossing, so they step on as the car arrives, whatever held
      // it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-245.9,-144.5),delay:0}],
      lights:p(-250.5,-115.8),
      endAt:p(-251.8,-92.7),
      // The crossing and the approach to it.
      quiet:[{x:-251,z:-112,radius:20},{x:-247,z:-135,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-246.3,-140.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-248.3,-120.3)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-251,-111.3)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-248.3,-120.3)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-256.2,-111.8)},frame:{yaw:0,pitch:30},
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
      id:'thornhill-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Thornhill Road, past Malvern Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-245.1,312.7),
      // (The cyclist is set going by the move-off, once the car is stopped: set going here, it would catch the car up
      // and pass it before it stopped, whenever traffic held the car up on Thornhill Road.)
      starts:[],
      endAt:p(-196.2,325.2),
      selfCancel:false,
      // The pull-up, and the mouth of Malvern Road behind it.
      quiet:[{x:-196,z:325,radius:34},{x:-238,z:313,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-233.6,315.6)},frame:{yaw:-15,pitch:28},state:'On Thornhill Road, just past Malvern Road.'},
        stopped:{pause:{kind:'stop',at:p(-196.2,325.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight past Malvern Road, clear of its mouth.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Malvern Road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, past Malvern Road; mirrors, then signal left.'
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
      id:'thornhill-move-off',
      turn:'right',
      title:'Moving off',
      where:'Thornhill Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-196.2,325.2),
      // (Set going as the car stops at the kerb, 90 m behind it.)
      starts:[{actor:'cyclist',at:p(-196.2,325.2),delay:0}],
      endAt:p(-167.4,332.3),
      // (And the Red Lion Road mini-roundabout ahead, kept quiet from here until the car is at its line: in traffic, a
      // car already on it when the next challenge began was still there as the scene stopped.)
      quietUntil:p(297,484.8),
      quiet:[{x:-196,z:325,radius:40},{x:-240,z:313,radius:30},{x:306,z:492,radius:16},{x:280,z:518,radius:20},{x:326,z:476,radius:14}],
      place:{
        check:{pause:{kind:'stop',at:p(-196.2,325.2)},when:{actor:'cyclist',at:p(-216.4,322)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-196.2,325.2)},when:{actor:'cyclist',at:p(-175.2,332.2)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Thornhill Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'red-lion-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Thornhill Road at the Red Lion Road mini-roundabout, left up Red Lion Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(254.2,474.3),
      // (Set going as the car comes along Thornhill Road, so it comes up to the mini-roundabout as the car does.)
      starts:[{actor:'mini-car',at:p(224.9,468),delay:0}],
      endAt:p(341,462.1),
      // The mini-roundabout, Red Lion Road from the south, where the green car comes from, and Red Lion Road beyond,
      // where it goes.
      quiet:[{x:306,z:492,radius:14},{x:275,z:522,radius:26},{x:328,z:474,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(274.6,478.8)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout on Thornhill Road.'},
        line:{pause:{kind:'stop',at:p(297,484.8)},when:{actor:'mini-car',at:p(296.1,501.8)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(297,484.8)},when:{actor:'mini-car',at:p(349.5,454.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so everyone at the mini-roundabout knows you are turning up Red Lion Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming up Red Lion Road, on your right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming up Red Lion Road, on your right, was at the mini-roundabout, going ahead across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming up Red Lion Road, on your right, was there first, going ahead in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went across. Look right again, down Red Lion Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on up Red Lion Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on up Red Lion Road.'
        }
      ]
    },
    {
      id:'red-lion-zebra',
      title:'Zebra crossing',
      where:'Red Lion Road, the zebra crossing by School Lane',
      instruction:'Follow the road ahead, please.',
      instructAt:p(476.9,102.8),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(483,72),delay:0}],
      endAt:p(499.9,3.8),
      // (And the end of Red Lion Road, kept quiet until the car is out on Ewell Road: three lanes wide at the mouth, the
      // car turning left out of it met cars turning in, a bus among them, and stood there.)
      quietUntil:p(502.8,-121.1),
      // The zebra and the approach the car comes along (not Red Lion Road beyond it, where traffic coming the other way
      // queues for the pedestrian); then the end of Red Lion Road and Ewell Road either side of it.
      quiet:[{x:490,z:40,radius:20},{x:540,z:-82,radius:18},{x:548,z:-98,radius:16},{x:572,z:-90,radius:20},{x:528,z:-108,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(485.3,61.8)},frame:{yaw:0,pitch:22},state:'On Red Lion Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(488.2,45.4)},when:{actor:'zebra-pedestrian',at:p(491,39.4)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(488.2,45.4)},when:{actor:'zebra-pedestrian',at:p(495.9,40.4)},frame:{yaw:0,pitch:30},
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
      id:'ewell-zebra',
      title:'Zebra crossing',
      where:'Ewell Road, the zebra crossing by Douglas Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(359.5,-187.5),
      // (Set going from close in, as the car comes to the zebra.)
      starts:[{actor:'ewell-pedestrian',at:p(340.7,-196.6),delay:0}],
      endAt:p(300.8,-216),
      // (The zebra and the approach the car comes along.)
      quiet:[{x:306,z:-215,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(321.9,-205.6)},frame:{yaw:0,pitch:22},state:'On Ewell Road, the zebra crossing ahead by Douglas Road.'},
        zebra:{pause:{kind:'stop',at:p(312.3,-210.2)},when:{actor:'ewell-pedestrian',at:p(306.2,-215)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(312.3,-210.2)},when:{actor:'ewell-pedestrian',at:p(308.4,-219.5)},frame:{yaw:0,pitch:30},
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
    }
  ]
},BEFORE));
