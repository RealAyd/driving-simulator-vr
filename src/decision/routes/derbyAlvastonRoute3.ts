import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,MOVE_OFF_CAR,RING_CAR,THULSTON_CAR} from './derbyAlvastonRoute3Paths';

/**
 * Derby (Alvaston), Shardlow Road and the Alvaston Bypass: eight challenges from the test centre off Belmore Way, right
 * out of the way out on to Belmore Way, left at Raynesway Island (traffic lights) into Shardlow Road, through
 * Blue Peter Island, the signal crossing on Shardlow Road, pulling up and moving off past Petersham Drive, through the
 * Keldholme Lane roundabout, the first exit at Snelsmoor Island, the first exit at Thulston Island on to the Alvaston
 * Bypass north, and the lights and crossing at the bypass's entry to the Raynesway Park roundabout, back to Belmore Way. Chosen from the map and the published evidence
 * (content/packs/derby-alvaston/ROUTES.md). Scene derby-alvaston-route-3 (OpenStreetMap). A practice route, not a
 * confirmed test route.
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
  'raynesway-island':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-778.2,-477.7)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching Raynesway Island in the left-hand lane. The lights are red.'}},
  'shardlow-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-580.7,15.1)},lights:'red',when:{actor:'shardlow-pedestrian',at:p(-546.4,60.5)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Shardlow Road, the signal crossing just ahead, at red.'}},
  // (At the line: the island's planting hides the traffic coming round from Snelsmoor Lane until there.)
  'snelsmoor-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(609.3,876.2)},when:{actor:'ring-car',at:p(602.8,899)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of Snelsmoor Island.'}},
  // (At the line: the island's planting hides the traffic coming round from the B5010 until there.)
  'thulston-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(789.5,972)},when:{actor:'thulston-car',at:p(802.5,997.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of Thulston Island.'}},
  'raynesway-park-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-618.7,-772.4)},lights:'red',when:{actor:'bypass-pedestrian',at:p(-643.3,-746.2)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On the Alvaston Bypass, the lights and crossing at the Raynesway Park roundabout just ahead, at red.'}}
};

export const DERBY_ALVASTON_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'derby-alvaston-3',
  title:'Derby (Alvaston): Shardlow Road and the Alvaston Bypass',
  scene:'derby-alvaston-route-3',
  briefing:'Derby (Alvaston), Shardlow Road and the Alvaston Bypass: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-903.2,z:-1000.3,headingDeg:59.51},
  // The test centre's way out, Belmore Way, the Raynesway Park roundabout, Raynesway, Raynesway Island, Shardlow Road,
  // Blue Peter Island, Shardlow Road past Elvaston Lane and Petersham Drive, the Keldholme Lane roundabout, Snelsmoor Island,
  // Thulston Island, the Alvaston Bypass north, the Raynesway Park roundabout and Belmore Way back towards the test
  // centre. (Points on the bypass are on its own line: it bows away from the houses beside it.)
  through:pts([[-808.5,-879.9],[-718.5,-728.8],[-658.6,-683.8],[-770.6,-493.8],[-745,-262],[-600,-10],[-300,291],[300,693],
    [730,933],[809,905],[651,474],[219,-265],[-272,-724.6],[-527.3,-790.7],[-811.6,-859.8],[-828.5,-959.9]]),
  // Pulled in to the kerb on Shardlow Road, past Petersham Drive (no side roads within 40 m, no cars parked along it).
  shifts:[{from:p(-300.7,294.2),to:p(-274.1,318.3),left:.6},
    // (Clear of the car parked on the left.)
    {from:p(-819.5,-805),to:p(-819.5,-798),left:-.3}],
  actors:[
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6,kind:'cyclist',path:pts(CYCLIST)},
    // Behind the car along Shardlow Road, past it at the kerb, and on.
    {id:'move-off-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(MOVE_OFF_CAR)},
    // On the signal crossing on Shardlow Road, from the left kerb across the car's lane.
    {id:'shardlow-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,
      path:pts([[-544.9,59.5],[-546.4,60.5],[-548.6,62],[-550.8,63.5],[-552.1,64.4]])},
    {id:'thulston-car',name:'green car',colour:'#166534',speed:9,path:pts(THULSTON_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(RING_CAR)},
    // On the crossing at the bypass's entry to the Raynesway Park roundabout, from the left kerb across the car's lane.
    {id:'bypass-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,
      path:pts([[-642,-744.9],[-643.3,-746.2],[-646,-748.7],[-648.7,-751.3],[-650,-752.5]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The test centre\'s way out, right on to Belmore Way',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(-903.2,-1000.3),
      // (Set going as the car moves off, so it comes along Belmore Way as the car reaches the line.)
      starts:[{actor:'cyclist',at:p(-903.2,-1000.3),delay:0}],
      endAt:p(-851.5,-995.8),
      // The way out, Belmore Way to the right, where the cyclist comes from, and to the left, where they go.
      quiet:[{x:-875.4,z:-1017.6,radius:16},{x:-853.4,z:-993.6,radius:22},{x:-828.4,z:-957.6,radius:24},{x:-889.4,z:-1047.6,radius:24}],
      place:{
        line:{pause:{kind:'stop',at:p(-877.9,-1015.9)},when:{actor:'cyclist',at:p(-852,-989.6)},frame:{yaw:-60,pitch:32},
          state:'At the end of the test centre\'s way out, at the edge of Belmore Way.'},
        clear:{pause:{kind:'stop',at:p(-877.9,-1015.9)},when:{actor:'cyclist',at:p(-890.3,-1048)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of Belmore Way.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic on Belmore Way coming from the right is in the lane you cross.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the cyclist and the drivers on Belmore Way know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the cyclist',
              message:'The cyclist coming along Belmore Way from the right, close to the kerb, was near, in the lane you were crossing. Wait for them to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the cyclist coming from the right, close to the kerb, was near, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the cyclist went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The cyclist had gone by and Belmore Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the cyclist had gone by and Belmore Way was clear.'
        }
      ]
    },
    {
      id:'raynesway-island',
      turn:'left',
      title:'Roundabout with traffic lights, left turn',
      where:'Raynesway at Raynesway Island, left into Shardlow Road',
      instruction:'At the roundabout, turn left into Shardlow Road, please.',
      instructAt:p(-726.8,-545.2),
      starts:[],
      lights:p(-795.4,-447.4),lightsAll:true,
      endAt:p(-796.1,-372.7),
      // The roundabout, its entry from Raynesway and the way out on to Shardlow Road.
      quiet:[{x:-813,z:-406,radius:24},{x:-795,z:-447,radius:16},{x:-797,z:-385,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-778.2,-477.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching Raynesway Island at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-792,-451.1)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-792,-451.1)},lights:'red',frame:{yaw:-30,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','lane-right','slow-down','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'You are turning left into Shardlow Road: signal left on the approach, so the traffic round the roundabout knows where you are going.'}},
            {kind:'distractor',id:'lane-right',action:'lane-right',fault:{level:'minor',heading:'Positioning - lane discipline',title:'In the wrong lane',
              message:'For Shardlow Road, stay in the left-hand lane: the right-hand lanes are for London Road and beyond.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at the roundabout were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic going round the roundabout at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left in the left-hand lane, then slow down: the lights were red.'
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
          buttons:['look-right','look-left','mirror-interior','mirror-left','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Green means go only if the way is clear. Look right, round the roundabout, for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the roundabout was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right round the roundabout, and left, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'shardlow-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Shardlow Road, the signal crossing past Elvaston Lane',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-606.8,-24.5),
      // (Set going as the car comes down Shardlow Road, so they are on it as the car arrives.)
      starts:[{actor:'shardlow-pedestrian',at:p(-606.8,-24.5),delay:0}],
      lights:p(-555.7,54.3),
      endAt:p(-542,71.6),
      // The crossing, the approach to it, and the way on past it.
      quiet:[{x:-550,z:62,radius:14},{x:-570,z:32,radius:16},{x:-535,z:84,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-580.7,15.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-557.8,48.5)},lights:'red',when:{actor:'shardlow-pedestrian',at:p(-546.4,60.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-557.8,48.5)},lights:'red',when:{actor:'shardlow-pedestrian',at:p(-552.1,64.4)},frame:{yaw:0,pitch:30},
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
              message:'The lights at the crossing were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights at the crossing were red, with someone crossing.'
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
      id:'shardlow-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Shardlow Road, past Petersham Drive',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-331.2,257.6),
      // (The silver car is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-274.1,318.3),
      selfCancel:false,
      // The pull-up, and the mouth of Petersham Drive behind.
      quiet:[{x:-276,z:316,radius:30},{x:-356,z:221,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-300.7,294.2)},frame:{yaw:-15,pitch:28},state:'On Shardlow Road, just past Petersham Drive.'},
        stopped:{pause:{kind:'stop',at:p(-274.1,318.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of Petersham Drive behind and the crossing ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Petersham Drive could not see past you.'}},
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
      id:'shardlow-move-off',
      turn:'right',
      title:'Moving off',
      where:'Shardlow Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-274.1,318.3),
      // (Set going as the car stops at the kerb, 50 m behind it.)
      starts:[{actor:'move-off-car',at:p(-274.1,318.3),delay:0}],
      endAt:p(-251.6,338.2),
      quiet:[{x:-276,z:316,radius:36},{x:-356,z:221,radius:16}],
      place:{
        check:{pause:{kind:'stop',at:p(-274.1,318.3)},when:{actor:'move-off-car',at:p(-298,297.9)},frame:{yaw:-160,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-274.1,318.3)},when:{actor:'move-off-car',at:p(-258.7,334)},frame:{yaw:-170,pitch:26},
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
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the silver car',
              message:'The silver car coming along Shardlow Road from behind was close, about to pass you. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the driver behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the silver car was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: a cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The silver car had gone by, on along Shardlow Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the silver car had gone by.'
        }
      ]
    },
    {
      id:'snelsmoor-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'Shardlow Road at Snelsmoor Island, first exit towards Thulston Island',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(445.9,777.5),
      // (Set going as the car comes along Shardlow Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(502.7,817.2),delay:0}],
      endAt:p(670.9,906.7),
      // The roundabout, the car's entry, Snelsmoor Lane's way in, where the black car comes from, and the way out
      // towards Thulston Island, where it goes.
      quiet:[{x:632,z:905,radius:34},{x:600,z:870,radius:14},{x:575,z:955,radius:24},{x:680,z:913,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(580.6,862.2)},frame:{yaw:0,pitch:22},state:'On Shardlow Road, Snelsmoor Island ahead.'},
        line:{pause:{kind:'stop',at:p(609.3,876.2)},when:{actor:'ring-car',at:p(602.8,899)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(609.3,876.2)},when:{actor:'ring-car',at:p(662.2,896.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach and keep it on as you go round.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round from Snelsmoor Lane, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Snelsmoor Lane, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off towards Thulston Island and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off towards Thulston Island.'
        }
      ]
    },
    {
      id:'thulston-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'The link from Snelsmoor Island at Thulston Island, first exit on to the Alvaston Bypass',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(700,927.6),
      // (Set going as the car comes along the link, so it comes round whatever held the car up on the way.)
      starts:[{actor:'thulston-car',at:p(700,927.6),delay:0}],
      endAt:p(814.7,934.7),
      // The ring's west side, the car's entry, where the green car comes round from the B5010, and the way out on to the
      // bypass.
      quiet:[{x:803,z:995,radius:22},{x:796,z:972,radius:14},{x:815,z:945,radius:18},{x:845,z:948,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(754.1,958.3)},frame:{yaw:0,pitch:22},state:'On the link from Snelsmoor Island, Thulston Island ahead.'},
        line:{pause:{kind:'stop',at:p(789.5,972)},when:{actor:'thulston-car',at:p(802.5,997.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(789.5,972)},when:{actor:'thulston-car',at:p(837.2,947.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach and keep it on as you go round.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round from the B5010, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from the B5010, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on round past the bypass and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on round past the bypass.'
        }
      ]
    },
    {
      id:'raynesway-park-lights',
      title:'Pedestrian crossing at the traffic lights: Raynesway Park roundabout, ahead',
      where:'The Alvaston Bypass at the Raynesway Park roundabout, the signal crossing at its lights, second exit on to Belmore Way',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-541.5,-790.5),
      // (Set going as the car comes off the bypass, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'bypass-pedestrian',at:p(-541.5,-790.5),delay:0}],
      // (The whole set held green but for the crossing's red: the ring's own lights are in the same set.)
      lights:p(-642.8,-752.9),lightsAll:true,
      endAt:p(-702.7,-712.7),
      // The crossing, the approach to it, and the roundabout past it.
      quiet:[{x:-646,z:-749,radius:14},{x:-630,z:-767,radius:16},{x:-675,z:-728,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-618.7,-772.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the roundabout\'s lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-641,-757.5)},lights:'red',when:{actor:'bypass-pedestrian',at:p(-646,-748.7)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-641,-757.5)},lights:'red',when:{actor:'bypass-pedestrian',at:p(-650,-752.5)},frame:{yaw:0,pitch:30},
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
              message:'The lights at the roundabout\'s entry were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights at the roundabout were red, with someone crossing.'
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
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across. Second exit: no signal on the way in, then left once you pass Raynesway.'
        }
      ]
    }
  ]
},BEFORE));
