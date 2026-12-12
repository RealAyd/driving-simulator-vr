import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {LEAVE_CAR,MINI_CAR,MOVE_OFF_CAR,ONCOMING_CAR,RETURN_RING_CAR,RING_CAR} from './derbyAlvastonRoute4Paths';

/**
 * Derby (Alvaston), Spondon and Chapel Street: eight challenges from the test centre off Belmore Way, right out of the
 * way out on to Belmore Way, the third exit at the Raynesway Park roundabout on to Raynesway north, Derby Road and the
 * Spondon Roundabout, the signal crossing on Nottingham Road, left up Willowcroft Road (pulling up and moving off), Sitwell
 * Street and Church Street, right into Chapel Street, right at the Sitwell Street mini-roundabout, and back by Willowcroft
 * Road, Nottingham Road and Derby Road to the roundabout at the north end of Raynesway, Raynesway south and Belmore Way.
 * Chosen from the map and the published evidence (content/packs/derby-alvaston/ROUTES.md). Scene derby-alvaston-route-4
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
  // (At the line: the traffic coming round is in view only from the entry, close in on the right.)
  'raynesway-park-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-705.3,1240.5)},when:{actor:'ring-car',at:p(-692.7,1254.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Raynesway Park roundabout.'}},
  'nottingham-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(475.6,-396.2)},lights:'red',when:{actor:'nottingham-pedestrian',at:p(497.4,-384.6)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Nottingham Road, the crossing just ahead, at red.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'chapel-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(535.4,-1213.8)},when:{actor:'oncoming-car',at:p(573.1,-1243.5)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Church Street to turn right into Chapel Street.'}},
  // (At the line: the buildings on the corner hide Sitwell Street until there.)
  'moor-street-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(872.6,-1090.6)},when:{actor:'mini-car',at:p(850.6,-1052.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout, at the end of Chapel Street.'}},
  // (At the line: the island hides the traffic coming round from Derby Road until there.)
  'raynesway-north-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-384.2,-816.6)},when:{actor:'return-ring-car',at:p(-417.6,-837.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout at the north end of Raynesway.'}}
};

export const DERBY_ALVASTON_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'derby-alvaston-4',
  title:'Derby (Alvaston): Spondon and Chapel Street',
  scene:'derby-alvaston-route-4',
  briefing:'Derby (Alvaston), Spondon and Chapel Street: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-902.8,z:970,headingDeg:59.51},
  // The test centre's way out, Belmore Way, the Raynesway Park roundabout (all the way round to Raynesway north),
  // Raynesway north, the roundabout at its north end, Derby Road, the Spondon Roundabout, Derby Road, the Derwent Road
  // roundabout, Nottingham Road, Willowcroft Road, Sitwell Street, Church Hill, Church Street, Chapel Street, the
  // Sitwell Street mini-roundabout, Sitwell Street, Willowcroft Road, Nottingham Road, Derby Road, the Spondon
  // Roundabout, Derby Road, the roundabout at the north end of Raynesway, Raynesway south, the Raynesway Park roundabout
  // and Belmore Way back towards the test centre. (Points on the roads' own lines: Willowcroft Road bows east over the
  // A52.)
  through:pts([[-808.2,1090.5],[-762,1085],[-944,255],[-504,-281],[-428,-692],[-134.9,-733.6],[383.3,-440.8],[459,-407],[636,-458],[760,-747],
    [617.6,-858.3],[498,-1092],[738,-1149],[798,-979],[636,-458],[459,-407],[-134.9,-733.6],[-420,-631],[-932,263],[-811.2,1110.5],[-828.2,1010.5]]),
  shifts:[
    // Past the cars parked on Belmore Way's bend: a little wider of the last of them (as route 1).
    {from:p(-806.1,1200.8),to:p(-799.1,1210.8),left:-.25},
    // Joining the Raynesway Park roundabout from Belmore Way: out from the chevron signs on the middle island (as route 1).
    {from:p(-696.6,1237),to:p(-691.1,1232.3),left:.4},
    // Pulled in to the kerb on Willowcroft Road (no cars parked along this stretch).
    {from:p(634.6,-458.3),to:p(641.4,-477.1),left:.6},
    // Chapel Street's one lane up to the Sitwell Street mini-roundabout: kept in the middle of it (the lane path leans towards the two-lane end).
    {from:p(845.1,-1103.9),to:p(876.7,-1088.9),left:.9},
    // Leaving the Raynesway Park roundabout for Belmore Way on the way back: wide of the street name sign (as route 1).
    {from:p(-685.6,1263.8),to:p(-697.1,1258.8),left:.3},
    // Round the Raynesway Park roundabout, both times: wide of the chevron signs on the middle island.
    {from:p(-672.9,1224.9),to:p(-657.1,1251.5),left:.85},
    {from:p(-669.4,1216),to:p(-658.3,1253.2),left:.4},
    // Past the bollards on the splitter islands of Derby Road (both ways) and at Nottingham Road (both ways).
    {from:p(-388.8,-828.8),to:p(-368,-814.1),left:.4},
    {from:p(-377.1,-814.3),to:p(-399.8,-803.3),left:.7},
    {from:p(411.5,-427.8),to:p(443.8,-423.8),left:.8},
    {from:p(469.2,-396.9),to:p(407.8,-427),left:.3}],
  actors:[
    {id:'leave-car',name:'green car',colour:'#15803d',speed:8,path:pts(LEAVE_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // On the crossing on Nottingham Road, from the left kerb across the car's lane, on the red.
    {id:'nottingham-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,
      path:pts([[498.7,-386.6],[497.4,-384.6],[495.7,-382],[494,-379.4],[492.7,-377.4]])},
    // Behind the car up Willowcroft Road, past it at the kerb, and on.
    {id:'move-off-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(MOVE_OFF_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)},
    {id:'mini-car',name:'yellow car',colour:'#eab308',speed:8,path:pts(MINI_CAR)},
    {id:'return-ring-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(RETURN_RING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The test centre\'s way out, right on to Belmore Way',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(-902.8,970),
      starts:[{actor:'leave-car',at:p(-902.8,970),delay:0}],
      endAt:p(-855.9,967.7),
      // The way out, and Belmore Way to the left (the dead end, where the green car comes from) and to the right.
      quiet:[{x:-877.2,z:954.5,radius:18},{x:-887.2,z:923.5,radius:26},{x:-852.2,z:973.5,radius:24}],
      place:{
        line:{pause:{kind:'stop',at:p(-877.6,954.5)},when:{actor:'leave-car',at:p(-881,929.7)},frame:{yaw:50,pitch:32},
          state:'At the end of the way out, at the edge of Belmore Way.'},
        clear:{pause:{kind:'stop',at:p(-877.6,954.5)},when:{actor:'leave-car',at:p(-848,979.2)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of Belmore Way.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left as well as right: turning right, you join the far lane of Belmore Way, and its traffic comes from the left, from the units at the dead end.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Belmore Way know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming along Belmore Way from the left was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','look-left','signal-right','give-way'],['signal-right','look-right','look-left','give-way'],['look-left','look-right','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Look both ways, signal right and wait: the green car coming along Belmore Way from the left was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again before you go: the near lane, which you cross, carries the traffic coming up from the roundabout.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the green car went by. Look left again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone by and Belmore Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the green car had gone by and Belmore Way was clear.'
        }
      ]
    },
    {
      id:'raynesway-park-roundabout',
      turn:'right',
      title:'Roundabout, right turn (third exit)',
      where:'Belmore Way at the Raynesway Park roundabout, third exit on to Raynesway north',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-750.1,1242.2),
      // (Set going as the car comes along Belmore Way: it comes off the bypass just past its own stop line.)
      starts:[{actor:'ring-car',at:p(-750.1,1242.2),delay:0}],
      endAt:p(-705.9,1193.3),
      // The entry, the roundabout, the bypass's way in, where the black car comes from, and Raynesway north, where both go.
      quiet:[{x:-700,z:1239,radius:14},{x:-674.5,z:1242.1,radius:26},{x:-650,z:1228,radius:14},{x:-706,z:1196,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-724.7,1244.8)},frame:{yaw:0,pitch:22},state:'Approaching the Raynesway Park roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-705.3,1240.5)},when:{actor:'ring-car',at:p(-692.7,1254.3)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-705.3,1240.5)},when:{actor:'ring-car',at:p(-706.8,1191.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Raynesway north is the third exit, all the way round: signal right on the approach, and left once you pass Belmore Way\'s way out.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit, all the way round.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round off the Alvaston Bypass, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round off the bypass, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-right','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off up Raynesway and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off up Raynesway.'
        }
      ]
    },
    {
      id:'nottingham-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Nottingham Road, the signal crossing short of Willowcroft Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(455.2,-416.1),
      // (Set going as the car leaves the Derwent Road roundabout, so they are on it as the car arrives.)
      starts:[{actor:'nottingham-pedestrian',at:p(455.2,-416.1),delay:0}],
      lights:p(495.7,-382),
      endAt:p(521.6,-366.1),
      // The crossing, the approach to it, and the way on towards the Willowcroft Road lights.
      quiet:[{x:496,z:-382,radius:14},{x:476,z:-396,radius:14},{x:520,z:-366,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(475.6,-396.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(491.8,-386.3)},lights:'red',when:{actor:'nottingham-pedestrian',at:p(495.7,-382)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(491.8,-386.3)},lights:'red',when:{actor:'nottingham-pedestrian',at:p(492.7,-377.4)},frame:{yaw:0,pitch:30},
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
      id:'willowcroft-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Willowcroft Road, past the Nottingham Road lights',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(634.6,-458.3),
      // (The white car is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(641.4,-477.1),
      selfCancel:false,
      // The pull-up, and the signal crossing ahead.
      quiet:[{x:641,z:-477,radius:30},{x:657,z:-515,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(637,-464.9)},frame:{yaw:-15,pitch:28},state:'On Willowcroft Road, the crossing ahead.'},
        stopped:{pause:{kind:'stop',at:p(641.4,-477.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the side roads and short of the crossing\'s zigzag lines ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction, or on a crossing\'s zigzag lines: others could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junctions and the crossing; mirrors, then signal left.'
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
      id:'willowcroft-move-off',
      turn:'right',
      title:'Moving off',
      where:'Willowcroft Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(641.4,-477.1),
      // (Set going as the car stops at the kerb, from the lights behind it.)
      starts:[{actor:'move-off-car',at:p(641.4,-477.1),delay:0}],
      endAt:p(648.9,-497.8),
      quiet:[{x:641,z:-477,radius:36},{x:600,z:-360,radius:18},{x:657,z:-515,radius:14}],
      place:{
        check:{pause:{kind:'stop',at:p(641.4,-477.1)},when:{actor:'move-off-car',at:p(628.7,-440.5)},frame:{yaw:-160,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(641.4,-477.1)},when:{actor:'move-off-car',at:p(658.8,-524.5)},frame:{yaw:-170,pitch:26},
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
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the white car',
              message:'The white car coming up Willowcroft Road from the lights behind was close, about to pass you. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the driver behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the white car was coming past.'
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
              message:'The white car had gone by, on up Willowcroft Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the white car had gone by.'
        }
      ]
    },
    {
      id:'chapel-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Church Street, right into Chapel Street',
      instruction:'Take the next road on the right, please.',
      instructAt:p(509.9,-1143.5),
      // (Set going as the car comes up Church Street, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(509.9,-1143.5),delay:0}],
      endAt:p(573.7,-1211.8),
      // The junction, Locko Road ahead, where the grey car comes from, the mouth of Chapel Street, and West Road's mouth
      // on the left just before it.
      quiet:[{x:545,z:-1221,radius:18},{x:585,z:-1258,radius:26},{x:562,z:-1218,radius:12},{x:528,z:-1208,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(522.7,-1191.8)},frame:{yaw:0,pitch:20},state:'On Church Street at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(535.4,-1213.8)},when:{actor:'oncoming-car',at:p(573.1,-1243.5)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Chapel Street.'},
        clear:{pause:{kind:'stop',at:p(535.4,-1213.8)},when:{actor:'oncoming-car',at:p(524.7,-1188.2)},frame:{yaw:40,pitch:32},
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
              message:'Signal right in good time, once you are past West Road on the left, so the drivers behind and coming the other way know you are turning.'}},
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
              message:'The grey car coming down from Locko Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Chapel Street',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look ahead up Locko Road and into Chapel Street, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'moor-street-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Chapel Street at the mini-roundabout with Moor Street, right on to Sitwell Street',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(832.6,-1108.9),
      // (Set going as the car comes along Chapel Street, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(832.6,-1108.9),delay:0}],
      endAt:p(847.7,-1045.9),
      // The mini-roundabout, Sitwell Street to the right, where the yellow car comes from and where the car goes, and Moor
      // Street, where the yellow car goes.
      quiet:[{x:882,z:-1076,radius:14},{x:840,z:-1045,radius:22},{x:910,z:-1088,radius:18},{x:860,z:-1094,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(860,-1096.6)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at the end of Chapel Street.'},
        line:{pause:{kind:'stop',at:p(872.6,-1090.6)},when:{actor:'mini-car',at:p(850.6,-1052.8)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(872.6,-1090.6)},when:{actor:'mini-car',at:p(911,-1086)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so everyone at the mini-roundabout knows you are going round on to Sitwell Street.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the yellow car was coming up Sitwell Street, on your right.'}}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming up Sitwell Street, on your right, was at the mini-roundabout, going on into Moor Street across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the yellow car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the yellow car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car coming up Sitwell Street, on your right, was there first.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went across. Look right again, down Sitwell Street, just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too, along Moor Street: turning right, you go round past its way in.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone on along Moor Street and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the yellow car had gone.'
        }
      ]
    },
    {
      id:'raynesway-north-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'Derby Road at the roundabout at the north end of Raynesway, first exit on to Raynesway south',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-275.9,-781),
      // (Set going as the car comes along Derby Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'return-ring-car',at:p(-275.9,-781),delay:0}],
      endAt:p(-403.8,-780.8),
      // The roundabout, the car's entry, the old Derby Road's way in, where the blue car comes from, and Raynesway south,
      // where both go.
      quiet:[{x:-406.7,z:-824.8,radius:22},{x:-385,z:-816,radius:12},{x:-440,z:-843,radius:16},{x:-402,z:-798,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-352,-805.8)},frame:{yaw:0,pitch:22},state:'On Derby Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-384.2,-816.6)},when:{actor:'return-ring-car',at:p(-417.6,-837.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-384.2,-816.6)},when:{actor:'return-ring-car',at:p(-400.5,-800.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round from the old Derby Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off down Raynesway and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off down Raynesway.'
        }
      ]
    }
  ]
},BEFORE));
