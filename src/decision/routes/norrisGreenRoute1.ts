import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,FAIRMEAD_CAR,PARTHENON_CAR,SLIP_PEDESTRIAN,TOWNSEND_CAR,UTTING_PEDESTRIAN,WALTON_PEDESTRIAN} from './norrisGreenRoute1Paths';

/**
 * Norris Green (Liverpool), East Lancashire Road and Parthenon Drive: eight challenges from the test centre off Falklands
 * Approach: left out of Falklands Approach on to Parthenon Drive, left at the Townsend Avenue lights on to East Lancashire
 * Road, left at the Walton Hall Avenue lights on to Parthenon Drive, someone on the slip road's crossing, pulling up and
 * moving off on Parthenon Drive, straight across Townsend Avenue's dual carriageway, left at the Utting Avenue East lights,
 * and right out of Fairmead Road on to Parthenon Drive on the way back. Townsend Avenue, East Lancashire Road, Utting
 * Avenue East, Sedgemoor Road and Abbotsford Road are driven between them. Chosen from the map and the published evidence
 * (content/packs/norris-green-liverpool/ROUTES.md). Scene norris-green-liverpool-route-1 (OpenStreetMap). A practice
 * route, not a confirmed test route.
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
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the houses and parked cars on the corner hide Parthenon Drive to the right until there.)
  'parthenon-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(136.5,355.3)},when:{actor:'parthenon-car',at:p(155.8,368.3)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Falklands Approach, at the edge of Parthenon Drive.'}},
  'east-lancs-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(127.3,-426.3)},lights:'red',when:{actor:'slip-pedestrian',at:p(126.3,-507.3)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Townsend Avenue, the East Lancashire Road lights ahead. They are red.'}},
  'walton-hall-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-242.2,-331.5)},lights:'red',when:{actor:'walton-pedestrian',at:p(-276.9,-299.4)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On East Lancashire Road, the slip road to Parthenon Drive ahead. Its crossing\'s lights are red.'}},
  // (At the line: the central reserve's railings hide the north-going carriageway to the right until there.)
  'townsend-crossroads':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(6.2,181.6)},when:{actor:'townsend-car',at:p(12.5,204.3)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the edge of Townsend Avenue\'s north-going carriageway.'}},
  'utting-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(182.3,392.6)},lights:'red',when:{actor:'utting-pedestrian',at:p(239.2,438.7)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Parthenon Drive, the Utting Avenue East lights ahead. They are red.'}},
  // (At the line: the houses on the corner hide Parthenon Drive to the right until there.)
  'fairmead-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(186.1,379.2)},when:{actor:'fairmead-car',at:p(164.1,373.1)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Fairmead Road, at the edge of Parthenon Drive.'}}
};

export const NORRIS_GREEN_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'norris-green-liverpool-1',
  title:'Norris Green: East Lancashire Road and Parthenon Drive',
  scene:'norris-green-liverpool-route-1',
  briefing:'Norris Green, East Lancashire Road and Parthenon Drive: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // On the test centre's way out, facing Falklands Approach.
  start:{x:83.9,z:359.8,headingDeg:139.4},
  // The way out to Falklands Approach, Parthenon Drive north-west to Townsend Avenue, right on to its north-going
  // carriageway to the East Lancashire Road lights, East Lancashire Road west to the Walton Hall Avenue lights, Parthenon
  // Drive south, straight across Townsend Avenue, Parthenon Drive to the Utting Avenue East lights, Utting Avenue East to
  // Sedgemoor Road, Sedgemoor, Abbotsford and Fairmead Roads, Parthenon Drive, Falklands Approach and back in.
  through:pts([[126.8,367.1],[84.8,278.1],[66.8,-77.9],[-33.2,-435.9],[-233.2,-157.9],[-66.2,93.1],[84.8,278.1],[200,420],[400,365],[120,370],[89,368]]),
  // Pulled in to the kerb on Parthenon Drive (no side road on the left along this stretch, and room for the cyclist to pass).
  shifts:[{from:p(-209.3,-116.6),to:p(-198.1,-94.2),left:.5},{from:p(97.8,373.7),to:p(111.7,374.6),left:-1.2},{from:p(261,255.6),to:p(253.2,254.5),left:-.5}],
  actors:[
    {id:'parthenon-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(PARTHENON_CAR)},
    {id:'slip-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',path:pts(SLIP_PEDESTRIAN)},
    {id:'walton-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(WALTON_PEDESTRIAN)},
    // Along Parthenon Drive from behind the car at the kerb, past it, and on south.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'townsend-car',name:'red car',colour:'#dc2626',speed:10,path:pts(TOWNSEND_CAR)},
    {id:'utting-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(UTTING_PEDESTRIAN)},
    {id:'fairmead-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(FAIRMEAD_CAR)}
  ],
  challenges:[
    {
      id:'parthenon-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Falklands Approach, left on to Parthenon Drive',
      instruction:'When you\'re ready, drive out of the test centre and turn left, then at the end of the road, turn left, please.',
      // (The start of the car's planned line.)
      instructAt:p(85,358.9),
      // (Set going as the car moves off, so it comes along Parthenon Drive as the car reaches the end of Falklands Approach.)
      starts:[{actor:'parthenon-car',at:p(97.9,374.1),delay:0}],
      endAt:p(114.5,316.6),
      // The end of Falklands Approach, Parthenon Drive to the right, where the white car comes from, and to the left, where
      // it goes.
      quiet:[{x:142,z:350,radius:12},{x:160,z:372,radius:20},{x:124,z:330,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(125,365.6)},frame:{yaw:0,pitch:22},state:'On Falklands Approach, Parthenon Drive ahead.'},
        line:{pause:{kind:'stop',at:p(136.5,355.3)},when:{actor:'parthenon-car',at:p(155.8,368.3)},frame:{yaw:-70,pitch:26},state:'At the edge of Parthenon Drive.'},
        clear:{pause:{kind:'stop',at:p(136.5,355.3)},when:{actor:'parthenon-car',at:p(127.6,333.4)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Parthenon Drive.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Parthenon Drive know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Parthenon Drive, the lane you join, comes from the right, from the Utting Avenue East lights.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Parthenon Drive from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Parthenon Drive from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming the other way along Parthenon Drive, and anyone crossing the end of Falklands Approach.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Parthenon Drive was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Parthenon Drive was clear both ways.'
        }
      ]
    },
    {
      id:'east-lancs-lights',
      turn:'left',
      title:'Pedestrian crossing at the lights, left turn',
      where:'Townsend Avenue at the East Lancashire Road lights, left by the slip road on to East Lancashire Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(120,-386.9),
      // (Set going as the car comes up Townsend Avenue, so they are crossing as the car arrives, whatever held it up.)
      starts:[{actor:'slip-pedestrian',at:p(120,-386.9),delay:0}],
      lights:p(130.4,-507.1),lightsAll:true,
      endAt:p(107,-504.9),
      // Where the pedestrian crosses the slip road, and the slip road behind the car.
      quiet:[{x:128,z:-509,radius:6},{x:136,z:-478,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(133.1,-455.8)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the East Lancashire Road lights on the slip road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(133.6,-501.3)},lights:'red',when:{actor:'slip-pedestrian',at:p(128.2,-509.2)},frame:{yaw:-20,pitch:30},state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(133.6,-501.3)},lights:'red',when:{actor:'slip-pedestrian',at:p(131,-512.1)},frame:{yaw:-20,pitch:30},state:'Still at the lights.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the drivers behind and the people crossing know where you are going.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at East Lancashire Road were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping out across the slip road. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, with someone crossing the slip road.'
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
          explain:'Wait at the line: the lights were red and the pedestrian was crossing the slip road.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-left','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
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
      id:'walton-hall-crossing',
      turn:'left',
      title:'Pedestrian crossing at the lights, left turn',
      where:'East Lancashire Road at the Walton Hall Avenue lights, left by the slip road on to Parthenon Drive',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-170.6,-367.1),
      // (Set going as the car comes along East Lancashire Road, so they are on the crossing as the car arrives, whatever
      // held it up.)
      starts:[{actor:'walton-pedestrian',at:p(-170.6,-367.1),delay:0}],
      lights:p(-279.7,-300.5),lightsAll:true,
      endAt:p(-285.6,-283.2),
      // The slip road's crossing, and the slip road behind the car.
      quiet:[{x:-280,z:-300,radius:6},{x:-264,z:-321,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-242.2,-331.5)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the slip road\'s crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-277,-307.8)},lights:'red',when:{actor:'walton-pedestrian',at:p(-279.7,-300.5)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-277,-307.8)},lights:'red',when:{actor:'walton-pedestrian',at:p(-283.9,-302.1)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you take the slip road, so the drivers behind and the people crossing know where you are going.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the crossing was at red, with someone crossing.'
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
          buttons:['look-right','look-left','mirror-interior','mirror-left','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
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
      id:'parthenon-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Parthenon Drive, south of the Walton Hall Avenue lights',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-222.8,-143.4),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-197.7,-94.4),
      selfCancel:false,
      // The pull-up, and the stretch of Parthenon Drive behind it.
      quiet:[{x:-198,z:-94,radius:34},{x:-212,z:-122,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-211.5,-121)},frame:{yaw:-15,pitch:28},state:'On Parthenon Drive, heading south.'},
        stopped:{pause:{kind:'stop',at:p(-197.7,-94.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of junctions and driveways.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction, or opposite one: drivers coming out of the side roads could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of junctions; mirrors, then signal left.'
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
      id:'parthenon-move-off',
      turn:'right',
      title:'Moving off',
      where:'Parthenon Drive, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-197.7,-94.4),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-197.7,-94.4),delay:0}],
      endAt:p(-183.5,-64.6),
      quiet:[{x:-198,z:-94,radius:40},{x:-212,z:-122,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-197.7,-94.4)},when:{actor:'cyclist',at:p(-207.3,-108.6)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-197.7,-94.4)},when:{actor:'cyclist',at:p(-192.5,-79.1)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on down Parthenon Drive, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'townsend-crossroads',
      title:'Crossroads, straight across a dual carriageway',
      where:'Parthenon Drive, straight across Townsend Avenue\'s two carriageways',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-23,146.1),
      // (Set going as the car comes along Parthenon Drive, so it comes up Townsend Avenue as the car reaches the line.)
      starts:[{actor:'townsend-car',at:p(-23,146.1),delay:0}],
      endAt:p(47,232.3),
      // The gap in the central reserve, the north-going carriageway to the right, where the red car comes from, and to the
      // left, where it goes, and the south-going carriageway the car crosses into.
      quiet:[{x:18,z:186,radius:10},{x:34,z:190,radius:10},{x:30,z:205,radius:12},{x:9,z:215,radius:14},{x:22,z:158,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-13.3,157.5)},frame:{yaw:0,pitch:22},state:'On Parthenon Drive, Townsend Avenue ahead.'},
        line:{pause:{kind:'stop',at:p(6.2,181.6)},when:{actor:'townsend-car',at:p(12.5,204.3)},frame:{yaw:-70,pitch:26},state:'At the edge of Townsend Avenue\'s north-going carriageway.'},
        clear:{pause:{kind:'stop',at:p(6.2,181.6)},when:{actor:'townsend-car',at:p(20.8,160)},frame:{yaw:-20,pitch:26},state:'Still at the edge of the north-going carriageway.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the crossroads: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight across: a left signal says you are turning on to Townsend Avenue, and its drivers would act on it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight across: a right signal says you are turning on to Townsend Avenue, and its drivers would act on it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the crossroads',
              message:'Slow down for the crossroads: Townsend Avenue is a dual carriageway, and you give way to both its carriageways.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going straight across.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the north-going carriageway\'s traffic, the first you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming up Townsend Avenue from the right was close, in the carriageway you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming up Townsend Avenue from the right was close, in the carriageway you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: the south-going carriageway\'s traffic, which you cross next, comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and both carriageways were clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and both carriageways were clear.'
        }
      ]
    },
    {
      id:'utting-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Parthenon Drive at the Utting Avenue East lights, left on to Utting Avenue East',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(161.9,370.7),
      // (Set going as the car comes along Parthenon Drive, so they are crossing as the car arrives, whatever held it up.)
      starts:[{actor:'utting-pedestrian',at:p(161.9,370.7),delay:0}],
      lights:p(219.8,439.5),lightsAll:true,
      endAt:p(253.8,433.7),
      // Where the pedestrian crosses Utting Avenue East, and Parthenon Drive behind the car.
      quiet:[{x:240,z:441,radius:5},{x:198,z:412,radius:14},{x:221,z:442,radius:9},{x:514,z:217,radius:14},{x:472,z:240,radius:16},{x:312,z:266,radius:14}],
      // Kept clear along the narrow streets linking Sedgemoor and Abbotsford Roads: no room to meet traffic there.
      quietUntil:p(300,266),
      place:{
        approach:{pause:{kind:'moving',at:p(182.3,392.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Utting Avenue East lights on Parthenon Drive at 30 mph.'},
        line:{pause:{kind:'stop',at:p(216.6,434.2)},lights:'red',when:{actor:'utting-pedestrian',at:p(240.5,441)},frame:{yaw:-30,pitch:30},state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(216.6,434.2)},lights:'red',when:{actor:'utting-pedestrian',at:p(242.4,444.5)},frame:{yaw:-30,pitch:30},state:'Still at the lights.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the drivers behind and the people crossing know where you are going.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at Utting Avenue East were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping out across Utting Avenue East. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, with someone crossing Utting Avenue East.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing the road you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing Utting Avenue East.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-left','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Utting Avenue East',
              message:'Green means go only if the way is clear. Look into Utting Avenue East, the road you turn into, for anyone late across before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and Utting Avenue East was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look into Utting Avenue East, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'fairmead-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Fairmead Road, right on to Parthenon Drive',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(239.3,305.2),
      // (Set going as the car comes down Fairmead Road, so it comes along Parthenon Drive as the car reaches the end.)
      starts:[{actor:'fairmead-car',at:p(239.3,305.2),delay:0}],
      endAt:p(153,362.7),
      // (Kept to until the car is on the test centre's way in: Falklands Approach is short.)
      quietUntil:p(100.6,381.1),
      // The end of Fairmead Road, Parthenon Drive to the right, where the blue car comes from, and to the left, where it
      // goes; and Falklands Approach to the way in.
      quiet:[{x:232,z:326,radius:12},{x:177,z:385,radius:12},{x:160,z:368,radius:16},{x:195,z:405,radius:16},{x:142,z:350,radius:10},{x:120,z:368,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(213.8,357.8)},frame:{yaw:0,pitch:22},state:'On Fairmead Road, Parthenon Drive ahead.'},
        line:{pause:{kind:'stop',at:p(186.1,379.2)},when:{actor:'fairmead-car',at:p(164.1,373.1)},frame:{yaw:-70,pitch:26},state:'At the edge of Parthenon Drive.'},
        clear:{pause:{kind:'stop',at:p(186.1,379.2)},when:{actor:'fairmead-car',at:p(189.5,402.6)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Parthenon Drive.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Parthenon Drive know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Parthenon Drive, which you cross, comes from the right, from Falklands Approach.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Parthenon Drive from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Parthenon Drive from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left, from the Utting Avenue East lights.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Parthenon Drive was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Parthenon Drive was clear both ways.'
        }
      ]
    }
  ]
},BEFORE));
