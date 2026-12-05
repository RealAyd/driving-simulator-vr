import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,EMERGE_CAR,LEAVE_CAR,MINI_CAR,ONCOMING_CAR,RING_CAR} from './sidcupRoute1Paths';

/**
 * Sidcup, Ruxley Corner and Rectory Lane: eight challenges from the test centre on the Five Arches Business Estate,
 * Maidstone Road, Sidcup: left out of the test centre's way out on to Maidstone Road, the first exit at the Ruxley
 * Corner roundabout on to North Cray Road, pulling up and moving off on Ellenborough Road, right out of Palm Avenue on
 * to Maidstone Road, right at the Foots Cray lights into Rectory Lane, left at the mini-roundabout into Knoll Road, and
 * the zebra crossing on Sidcup Hill; back over the Foots Cray lights and along Foots Cray High Street. Chosen from the
 * map and the published evidence (content/packs/sidcup-london/ROUTES.md). Scene sidcup-london-route-1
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
  // (At the line: the buildings on the corner hide Maidstone Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-15.5,330.2)},when:{actor:'leave-car',at:p(-36.9,322)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the test centre\'s way out, at the edge of Maidstone Road.'}},
  // (At the line: the roundabout's island hides the traffic coming round until there.)
  'ruxley-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(278.3,535.6)},when:{actor:'ring-car',at:p(270.6,555.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Ruxley Corner roundabout.'}},
  // (At the line: the houses on the corner hide Maidstone Road to the right until there.)
  'palm-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(90.1,433.7)},when:{actor:'emerge-car',at:p(65,417.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Palm Avenue.'}},
  // (In the junction: waiting to turn, with the oncoming car in view.)
  'foots-cray-lights':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-295.3,167)},when:{actor:'oncoming-car',at:p(-322.2,142.4)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting in the junction to turn right into Rectory Lane. The lights are green.'}},
  // (At the line: the corner hides The Drive until there.)
  'knoll-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-675.3,-588.7)},when:{actor:'mini-car',at:p(-693.7,-612.7)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'sidcup-hill-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-555.6,-21.1)},when:{actor:'zebra-pedestrian',at:p(-531.3,-8.9)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Sidcup Hill, the zebra crossing just ahead.'}}
};

export const SIDCUP_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'sidcup-london-1',
  title:'Sidcup: Ruxley Corner and Rectory Lane',
  scene:'sidcup-london-route-1',
  briefing:'Sidcup, Ruxley Corner and Rectory Lane: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:23.5,z:162.1,headingDeg:119.5},
  // The estate road and the test centre's way out, Maidstone Road, Ruxley Corner, North Cray Road, St James Way,
  // Ellenborough Road, Palm Avenue, Maidstone Road and Foots Cray High Street, the Foots Cray lights, Rectory Lane,
  // the mini-roundabout, Knoll Road, Sidcup Hill, the lights again, Foots Cray High Street and the way in.
  through:pts([[215,520],[475,380],[690,60],[780,-180],[730,-40],[565,-28],[395,-52],[260,160],[178,310],[-85,296],[-225,60],[-115,-185],
    [-585,-555],[-705,-350],[-645,-74],[-533,-6],[-185,240],[15,250]]),
  // Pulled in to the kerb on Ellenborough Road, past Harvill Road (no cars parked along this stretch: room for the
  // cyclist to pass).
  shifts:[{from:p(285.5,51.4),to:p(281.6,71),left:.5}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // Down Ellenborough Road from behind the car at the kerb, past it, and on towards Palm Avenue.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'emerge-car',name:'blue car',colour:'#2563eb',speed:9,path:pts(EMERGE_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)},
    {id:'mini-car',name:'green car',colour:'#166534',speed:7,path:pts(MINI_CAR)},
    // On the zebra on Sidcup Hill, from the pavement on the car's side across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-530.2,-10.9],[-535.6,-1.2]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The test centre\'s way out, left on to Maidstone Road',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(23.5,162.1),
      // (Set going as the car comes down the way out, so it is there whatever the start.)
      starts:[{actor:'leave-car',at:p(31.6,258),delay:0}],
      endAt:p(3.7,354.8),
      // The way out, Maidstone Road to the right, where the orange car comes from, and to the left, where it goes.
      quiet:[{x:-15,z:335,radius:16},{x:-50,z:315,radius:24},{x:-98,z:290,radius:28},{x:22,z:372,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(1.8,300.5)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(-15.5,330.2)},when:{actor:'leave-car',at:p(-36.9,322)},frame:{yaw:-70,pitch:26},state:'At the edge of Maidstone Road.'},
        clear:{pause:{kind:'stop',at:p(-15.5,330.2)},when:{actor:'leave-car',at:p(13.6,364.1)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Maidstone Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come out, so the drivers on Maidstone Road know where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes along Maidstone Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Maidstone Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Maidstone Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you along Maidstone Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Maidstone Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Maidstone Road was clear.'
        }
      ]
    },
    {
      id:'ruxley-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Maidstone Road at the Ruxley Corner roundabout, first exit on to North Cray Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(201.8,503.2),
      // (Set going as the car comes up to the roundabout, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(215,510.2),delay:0}],
      endAt:p(317,515.4),
      // (And the end of St James Way on North Cray Road, where the car turns left off the dual carriageway into a road
      // 5.5 m wide, kept quiet until the car is round the corner: in traffic, its front swung within a hand's width of
      // a car waiting there at the give way line.)
      quietUntil:p(765.7,-259.2),
      // The entry, the roundabout's north-west side, where the black car comes round from Edgington Way, Edgington Way,
      // the exit on to North Cray Road, and the roundabout's east side, where the black car goes; the end of St James
      // Way.
      quiet:[{x:278,z:536,radius:14},{x:275,z:552,radius:16},{x:240,z:566,radius:24},{x:308,z:524,radius:16},{x:322,z:548,radius:16},
        {x:778,z:-268,radius:17}],
      place:{
        approach:{pause:{kind:'moving',at:p(250.5,528.6)},frame:{yaw:0,pitch:22},state:'Approaching the Ruxley Corner roundabout.'},
        line:{pause:{kind:'stop',at:p(278.3,535.6)},when:{actor:'ring-car',at:p(270.6,555.3)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(278.3,535.6)},when:{actor:'ring-car',at:p(329.5,550.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach, so everyone at the roundabout knows you are leaving at North Cray Road.'}},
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
              message:'The black car coming round the roundabout from Edgington Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Edgington Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on round the roundabout and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on round the roundabout.'
        }
      ]
    },
    {
      id:'ellenborough-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Ellenborough Road, south of Harvill Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(297.8,-2),
      // (The cyclist is set going by the move-off, once the car is stopped: set going here, it would catch the car up
      // and pass it before it stopped, whenever traffic held the car up on Ellenborough Road.)
      starts:[],
      endAt:p(281.6,71),
      selfCancel:false,
      // The pull-up, and the mouth of Harvill Road behind it.
      quiet:[{x:282,z:71,radius:34},{x:290,z:20,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(292.5,14.1)},frame:{yaw:-15,pitch:28},state:'On Ellenborough Road, Harvill Road just ahead on the left.'},
        stopped:{pause:{kind:'stop',at:p(281.6,71)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight past Harvill Road, clear of its mouth and of the cars parked further down.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Harvill Road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, past Harvill Road; mirrors, then signal left.'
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
      id:'ellenborough-move-off',
      turn:'right',
      title:'Moving off',
      where:'Ellenborough Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(281.6,71),
      // (Set going as the car stops at the kerb, 90 m behind it.)
      starts:[{actor:'cyclist',at:p(281.6,71),delay:0}],
      endAt:p(275.6,95.3),
      quiet:[{x:282,z:71,radius:40},{x:290,z:15,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(281.6,71)},when:{actor:'cyclist',at:p(284.7,55.4)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(281.6,71)},when:{actor:'cyclist',at:p(277,89.5)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on down Ellenborough Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'palm-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Palm Avenue, right on to Maidstone Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(154.6,366.7),
      // (Set going as the car comes down Palm Avenue, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(143.9,377.3),delay:0}],
      endAt:p(58.3,415),
      // The junction, Maidstone Road to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:86,z:436,radius:20},{x:55,z:408,radius:26},{x:15,z:368,radius:30},{x:118,z:456,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(106,417.2)},frame:{yaw:0,pitch:22},state:'Approaching the end of Palm Avenue.'},
        line:{pause:{kind:'stop',at:p(90.1,433.7)},when:{actor:'emerge-car',at:p(65,417.3)},frame:{yaw:-60,pitch:28},state:'At the end of Palm Avenue.'},
        clear:{pause:{kind:'stop',at:p(90.1,433.7)},when:{actor:'emerge-car',at:p(113,454.3)},frame:{yaw:-20,pitch:28},state:'Still at the end of Palm Avenue.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Maidstone Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Maidstone Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Maidstone Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Maidstone Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Maidstone Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Maidstone Road was clear both ways.'
        }
      ]
    },
    {
      id:'foots-cray-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Foots Cray High Street at the Foots Cray lights, right into Rectory Lane',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-192.9,238.3),
      // (Set going as the car comes up to the lights, so it comes over the junction as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(-222.2,219.1),delay:0}],
      lights:p(-288.7,171.4),lightsAll:true,
      endAt:p(-282.7,132.2),
      // (And Rectory Lane beyond: 760 m of it, up to Bexley Lane, is a single track with no room to meet
      // traffic, kept quiet until the car is out of it.)
      quietUntil:p(-613.8,-559.9),
      // The junction, Sidcup Hill opposite, where the grey car comes from, Foots Cray High Street behind the car, Rectory
      // Lane and Cray Road; then the single track of Rectory Lane, end to end.
      quiet:[{x:-302,z:160,radius:28},{x:-345,z:124,radius:32},{x:-262,z:190,radius:24},{x:-284,z:130,radius:22},{x:-322,z:192,radius:22},
        {x:-123,z:-46,radius:40},{x:-105,z:-97,radius:40},{x:-107,z:-154,radius:40},{x:-127,z:-204,radius:40},{x:-171,z:-246,radius:40},
        {x:-213,z:-288,radius:40},{x:-259,z:-327,radius:40},{x:-297,z:-370,radius:40},{x:-344,z:-395,radius:40},{x:-401,z:-413,radius:40},
        {x:-455,z:-440,radius:40},{x:-505,z:-474,radius:40},{x:-554,z:-508,radius:40},{x:-597,z:-550,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(-261.4,193.4)},frame:{yaw:0,pitch:20},state:'Approaching the Foots Cray lights on green.'},
        centre:{pause:{kind:'stop',at:p(-295.3,167)},when:{actor:'oncoming-car',at:p(-322.2,142.4)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right.'},
        clear:{pause:{kind:'stop',at:p(-295.3,167)},when:{actor:'oncoming-car',at:p(-269.5,182.1)},frame:{yaw:30,pitch:32},
          state:'Still waiting in the junction. The lights are green.'}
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
              message:'The grey car coming down Sidcup Hill opposite, going straight over on its green, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming down Sidcup Hill opposite was going straight over, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Rectory Lane',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming down Sidcup Hill and the lights were still green: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Rectory Lane is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'knoll-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Rectory Lane at the mini-roundabout by The Drive, left into Knoll Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-618.2,-562.3),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(-642,-574.9),delay:0}],
      endAt:p(-682.3,-548.6),
      // The mini-roundabout, The Drive to the right, where the green car comes from, Rectory Lane beyond, where it goes,
      // and Knoll Road.
      quiet:[{x:-688,z:-591,radius:22},{x:-698,z:-624,radius:28},{x:-718,z:-583,radius:22},{x:-682,z:-560,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-653.8,-580.5)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout on Rectory Lane.'},
        line:{pause:{kind:'stop',at:p(-675.3,-588.7)},when:{actor:'mini-car',at:p(-693.7,-612.7)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-675.3,-588.7)},when:{actor:'mini-car',at:p(-709.4,-585.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so everyone at the mini-roundabout knows you are turning left.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming down The Drive, on your right.'}}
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
              message:'The green car coming down The Drive, on your right, was at the mini-roundabout, turning right round it across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming down The Drive, on your right, was there first, turning round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went round. Look right again, up The Drive, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on along Rectory Lane and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on along Rectory Lane.'
        }
      ]
    },
    {
      id:'sidcup-hill-zebra',
      title:'Zebra crossing',
      where:'Sidcup Hill, the zebra crossing by Middleton Avenue',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-616.5,-55.5),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(-574.7,-32.1),delay:0}],
      endAt:p(-510.3,4.5),
      // (The zebra and the approach the car comes along: not Sidcup Hill beyond it, where traffic coming the other way
      // queues for the pedestrian.)
      quiet:[{x:-538,z:-11,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-555.6,-21.1)},frame:{yaw:0,pitch:22},state:'On Sidcup Hill, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-538.2,-11.2)},when:{actor:'zebra-pedestrian',at:p(-531.3,-8.9)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-538.2,-11.2)},when:{actor:'zebra-pedestrian',at:p(-534.8,-2.6)},frame:{yaw:0,pitch:30},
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
