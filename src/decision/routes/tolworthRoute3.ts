import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BERRY_CAR,CYCLIST,DOUG_CAR,KC_CAR,LEAVE_CAR} from './tolworthRoute3Paths';

/**
 * Tolworth (London) route 3, King Charles' Road and Berrylands Road: eight challenges from the test centre at Sage Yard:
 * left out of Douglas Road on to Ewell Road, through the Ditton Road lights and into Hollyfield Road, left at its end on
 * to King Charles' Road, pulling up and moving off on it, left from Berrylands Road on to Ewell Road, the signal crossing
 * south of Browns Road, ahead at the Ditton Road lights back towards Tolworth, and right into Douglas Road. Chosen from
 * the map and the published evidence (content/packs/tolworth-london/ROUTES.md). Scene tolworth-route-3 (OpenStreetMap).
 * A practice route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them, and they have every right to be there.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(50.1,-29.9)},when:{actor:'leave-car',at:p(70.6,-26.6)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Douglas Road, at the edge of Ewell Road.'}},
  // (At the line: the houses on the corner hide King Charles' Road until there.)
  'king-charles-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(127.3,-323.6)},when:{actor:'kc-car',at:p(137.5,-303.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Hollyfield Road.'}},
  // (At the line: the buildings on the corner hide Ewell Road until there.)
  'berrylands-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-358,-1019.3)},when:{actor:'berry-car',at:p(-365.4,-1032.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Berrylands Road.'}},
  'ewell-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-323.5,-712)},lights:'red',when:{actor:'ewell-pedestrian',at:p(-321,-670.3)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Ewell Road. The lights are red.'}},
  'ditton-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-194.7,-225.4)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Ditton Road lights on Ewell Road. They are red.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'douglas-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(43.7,-43.4)},when:{actor:'doug-car',at:p(74.9,-24.7)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Ewell Road to turn right into Douglas Road.'}}
};

export const TOLWORTH_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'tolworth-london-3',
  title:'Tolworth (London): King Charles\' Road and Berrylands Road',
  scene:'tolworth-route-3',
  briefing:'Tolworth (London), King Charles\' Road and Berrylands Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:1.3,z:-2.9,headingDeg:115},
  // Sage Yard, Douglas Road, Ewell Road west, Hollyfield Road, King Charles' Road north, Berrylands Road, Ewell Road south
  // and east, and Douglas Road.
  through:pts([[54,-37],[-82,-101],[-152,-174],[-12,-268],[136,-312],[3,-715],[-110,-1012],[-218,-1009],[-313,-1022],[-339,-811],[-311,-617],[-230,-298],[-141,-144],[-82,-101],[54,-37],[30,60]]),
  // Pulled in to the kerb on King Charles' Road.
  // (An everyday car stood here at the end of its way, the learner's queue behind it.)
  clear:[{x:-176,z:-193,radius:14,from:p(-279.7,-486.2),to:p(-153.8,-162)}],
  shifts:[{from:p(43.5,-42.9),to:p(49.1,-39.9),left:0.4,ease:8},{from:p(34.1,-622.1),to:p(19.1,-667.6),left:.35}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    {id:'kc-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(KC_CAR)},
    // Behind the car along King Charles' Road, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'berry-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(BERRY_CAR)},
    // Across Ewell Road on the crossing, from the far kerb into the car's lane.
    {id:'ewell-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-323.1,-670],[-318.9,-670.6],[-314.8,-671.1]])},
    {id:'doug-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(DOUG_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'Douglas Road, left on to Ewell Road',
      instruction:'When you\'re ready, drive out of the test centre, and at the end of the road turn left, please.',
      instructAt:p(8.3,0),
      // (Set going as the car comes out of Sage Yard, so it is there whatever the start.)
      starts:[{actor:'leave-car',at:p(25.9,8.1),delay:0}],
      endAt:p(23.1,-49.4),
      // The end of Douglas Road, Ewell Road to the right, where the orange car comes from, and to the left, where it goes,
      // and the end of Broomfield Road opposite.
      // (And the turn from Ewell Road into Hollyfield Road, kept quiet until the car is in it: in traffic, a car waiting
      // there was squeezed past. And the lights before it on Ewell Road: closed beyond them alone, traffic filled the junction and the car stood in it.)
      quiet:[{x:51.1,z:-34.2,radius:16},{x:81.1,z:-20.2,radius:22},{x:123.1,z:-1.2,radius:26},{x:13.1,z:-52.2,radius:24},{x:49.1,z:-46.2,radius:10},
        {x:-155,z:-172,radius:22},{x:-140,z:-134,radius:22},{x:-110,z:-110,radius:22}],
      quietUntil:p(-104.2,-209),
      place:{
        approach:{pause:{kind:'moving',at:p(41.8,-4.5)},frame:{yaw:0,pitch:22},state:'Driving up Douglas Road from the test centre.'},
        line:{pause:{kind:'stop',at:p(50.1,-29.9)},when:{actor:'leave-car',at:p(70.6,-26.6)},frame:{yaw:-70,pitch:26},state:'At the edge of Ewell Road.'},
        clear:{pause:{kind:'stop',at:p(50.1,-29.9)},when:{actor:'leave-car',at:p(25.5,-48.3)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Ewell Road.'}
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
      id:'king-charles-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Hollyfield Road, left at its end on to King Charles\' Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(71.2,-302.1),
      // (Set going as the car comes along Hollyfield Road, so it comes up King Charles' Road as the car gets to the line.)
      starts:[{actor:'kc-car',at:p(71.2,-302.1),delay:0}],
      endAt:p(120.9,-360.8),
      // The junction, King Charles' Road to the right, where the red car comes from, and to the left, where it goes.
      quiet:[{x:134,z:-318,radius:20},{x:145,z:-290,radius:22},{x:125,z:-350,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(99.1,-312.5)},frame:{yaw:0,pitch:22},state:'Approaching the end of Hollyfield Road.'},
        line:{pause:{kind:'stop',at:p(127.3,-323.6)},when:{actor:'kc-car',at:p(137.5,-303.1)},frame:{yaw:-70,pitch:26},state:'At the end of Hollyfield Road.'},
        clear:{pause:{kind:'stop',at:p(127.3,-323.6)},when:{actor:'kc-car',at:p(123,-354.2)},frame:{yaw:-30,pitch:26},state:'Still at the end of Hollyfield Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on King Charles\' Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes from the right, up King Charles\' Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming up King Charles\' Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming up King Charles\' Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you down King Charles\' Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and King Charles\' Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and King Charles\' Road was clear.'
        }
      ]
    },
    {
      id:'king-charles-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'King Charles\' Road, past Britannia Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(49.3,-579.8),
      starts:[{actor:'cyclist',at:p(49.3,-579.8),delay:0}],
      endAt:p(19.1,-667.6),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:19,z:-668,radius:34},{x:34,z:-622,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(34.1,-622.1)},frame:{yaw:-15,pitch:28},state:'On King Charles\' Road.'},
        stopped:{pause:{kind:'stop',at:p(19.1,-667.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the junction.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in from Britannia Road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junction; mirrors, then signal left.'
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
      id:'king-charles-move-off',
      turn:'right',
      title:'Moving off',
      where:'King Charles\' Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(19.1,-667.6),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(49.3,-579.8),delay:0}],
      endAt:p(-2,-722.7),
      quiet:[{x:19,z:-668,radius:50},{x:-2,z:-723,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(19.1,-667.6)},when:{actor:'cyclist',at:p(26.9,-654.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(19.1,-667.6)},when:{actor:'cyclist',at:p(10.9,-690.2)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along King Charles\' Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'berrylands-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Berrylands Road, left at its end on to Ewell Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-298.7,-1020.6),
      // (Set going as the car comes along Berrylands Road, so it comes down Ewell Road as the car gets to the line.)
      starts:[{actor:'berry-car',at:p(-298.7,-1020.6),delay:0}],
      endAt:p(-361.9,-985.4),
      // The junction, Ewell Road to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-365,z:-1017,radius:20},{x:-367,z:-1045,radius:22},{x:-362,z:-990,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-327.9,-1020)},frame:{yaw:0,pitch:22},state:'Approaching the end of Berrylands Road.'},
        line:{pause:{kind:'stop',at:p(-358,-1019.3)},when:{actor:'berry-car',at:p(-365.4,-1032.4)},frame:{yaw:-70,pitch:26},state:'At the end of Berrylands Road.'},
        clear:{pause:{kind:'stop',at:p(-358,-1019.3)},when:{actor:'berry-car',at:p(-362.2,-990.8)},frame:{yaw:-30,pitch:26},state:'Still at the end of Berrylands Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Ewell Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes from the right, down Ewell Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Ewell Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Ewell Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you up Ewell Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Ewell Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Ewell Road was clear.'
        }
      ]
    },
    {
      id:'ewell-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Ewell Road, the signal crossing south of Browns Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-327.1,-737.9),
      // (Set going as the car comes down Ewell Road, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'ewell-pedestrian',at:p(-327.1,-737.9),delay:0}],
      lights:p(-319.4,-670.5),
      endAt:p(-311.6,-620),
      // The crossing, and the approach to it.
      quiet:[{x:-319,z:-671,radius:20},{x:-323,z:-705,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-323.5,-712)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(-319.4,-682.7)},lights:'red',when:{actor:'ewell-pedestrian',at:p(-321,-670.3)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-319.4,-682.7)},lights:'red',when:{actor:'ewell-pedestrian',at:p(-314.8,-671.1)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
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
      id:'ditton-lights',
      title:'Traffic lights, ahead',
      where:'Ewell Road at the Ditton Road lights, ahead towards Tolworth',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(-212.6,-262.7),
      starts:[],
      lights:p(-151.5,-156.9),lightsAll:true,
      endAt:p(-110.5,-117.4),
      // The junction, and Ewell Road east of it.
      quiet:[{x:-134,z:-128,radius:26},{x:-110,z:-117,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-194.7,-225.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Ditton Road lights.'},
        line:{pause:{kind:'stop',at:p(-153.8,-162)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-153.8,-162)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic coming out of Ditton Road and Kingsdowne Road at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight ahead on Ewell Road: a left signal says you are turning into Hollyfield Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight ahead on Ewell Road: a right signal says you are turning into Ditton Road.'}}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down, no signal: the lights were red and you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-interior','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look along Ewell Road and at the crossings for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way on along Ewell Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look along Ewell Road, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'douglas-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Ewell Road, right into Douglas Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(1.1,-63.9),
      // (Set going before the direction is given, so it comes along Ewell Road as the car comes up to wait.)
      starts:[{actor:'doug-car',at:p(-60,-93),delay:0}],
      endAt:p(46.9,-11),
      // The junction, Ewell Road to the east, where the white car comes from, and Douglas Road.
      quiet:[{x:52,z:-37,radius:20},{x:80,z:-22,radius:24},{x:45,z:-10,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(25.1,-52.4)},frame:{yaw:0,pitch:20},state:'On Ewell Road.'},
        centre:{pause:{kind:'stop',at:p(43.7,-43.4)},when:{actor:'doug-car',at:p(74.9,-24.7)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Douglas Road.'},
        clear:{pause:{kind:'stop',at:p(43.7,-43.4)},when:{actor:'doug-car',at:p(10.3,-55.6)},frame:{yaw:40,pitch:32},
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
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The white car coming down Ewell Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the white car coming down Ewell Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Douglas Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Douglas Road is clear to turn into, then go: the white car had gone by.'
        }
      ]
    },
  ]
},BEFORE));
