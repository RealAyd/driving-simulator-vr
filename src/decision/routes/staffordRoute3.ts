import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,SANDON_CAR} from './staffordRoute3Paths';

/**
 * Stafford, Queensway and Corporation Street: eight challenges from the test centre on Greyfriars Business Park:
 * Greyfriars Way, Greyfriars Place and Pans Road, Foregate Street, ahead at the Gaol Square lights, Queensway east over
 * the Saint Georges Parkway lights and the Lammascote Road roundabout lights, left at the Weston Road lights into
 * Corporation Street (pulling up and moving off), left out on to Sandon Road, Browning Street, Greyfriars north and left
 * into Greyfriars Place, and Greyfriars Way back to the test centre. Chosen from the map and the published evidence
 * (content/packs/stafford/ROUTES.md). Scene stafford-route-3 (OpenStreetMap). A practice route, not a confirmed test
 * route.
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
  'gaol-square-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-342.2,-42.7)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Foregate Street, the Gaol Square lights ahead. They are red.'}},
  'queensway-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-109.5,52.9)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Queensway, the Saint Georges Parkway lights ahead. They are red.'}},
  'lammascote-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(347.1,282.5)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Queensway, the lights on to the Lammascote Road roundabout ahead. They are red.'}},
  'weston-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(561,434.7)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Lammascote Road, the Weston Road lights ahead. They are red.'}},
  // (At the line: the buildings on the corner hide Sandon Road to the right until there.)
  'sandon-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-111.3,-534.3)},when:{actor:'sandon-car',at:p(-105.9,-558)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Corporation Street.'}},
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'greyfriars-place-left':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(-513,-477.4)},when:{actor:'place-walker',at:p(-522.8,-486.3)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Greyfriars, turning left into Greyfriars Place.'}}
};

export const STAFFORD_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'stafford-3',
  title:'Stafford: Queensway and Corporation Street',
  scene:'stafford-route-3',
  briefing:'Stafford, Queensway and Corporation Street: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-620.3,z:-307.9,headingDeg:352.41},
  // Greyfriars Way, Greyfriars Place, Pans Road, Foregate Street, Gaol Square, Queensway, Lammascote Road, Corporation
  // Street, Sandon Road, Browning Street, Greyfriars, Greyfriars Place and Greyfriars Way.
  through:pts([[-680,-405],[-561,-476],[-523,-323],[-487,-175],[-468,-150],[-400,-180],[-372,-96],[-340,-48],[-292,0],[-228,31],[-196,73],[-129,64],[-77,48],[31,45],
    [154,73],[296,170],[339,255],[358,353],[368,371],[398,400],[428,413],[506,434],[608,425],[624,285],[634,113],[441,-92],[113,-359],[-42,-485],
    [-123,-544],[-189,-468],[-262,-378],[-272,-364],[-356,-336],[-423,-325],[-459,-311],[-480,-386],[-517,-489],[-561,-476],[-680,-405],[-620,-300]]),
  shifts:[
    // Pulled in to the kerb on Corporation Street (nothing parked along this stretch: room for the cyclist to pass).
    {from:p(640.7,212.3),to:p(642.6,177.4),left:0.4},
    // Back into the test centre's road off Greyfriars Way, kept off the footway on the inside of the corner.
    {from:p(-675,-333.4),to:p(-665.1,-322.6),left:-1.0}],
  actors:[
    // Behind the car along Corporation Street, past it at the kerb, and on north.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'sandon-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(SANDON_CAR)},
    // Along the footway on the car's side of Greyfriars, across the mouth of Greyfriars Place.
    {id:'place-walker',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-521,-480.5],[-521.5,-481.9],[-521.9,-483.4],[-522.4,-484.9],[-522.8,-486.3],[-523.2,-487.8],[-523.7,-489.2],[-524.1,-490.6],[-524.6,-492.1],[-525,-493.6],[-525.5,-495]])}
  ],
  challenges:[
    {
      id:'gaol-square-lights',
      title:'Traffic lights at Gaol Square',
      where:'Foregate Street, ahead at the Gaol Square lights',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(-360.8,-89.1),
      starts:[],
      lights:p(-314.6,-3.3),lightsAll:true,
      endAt:p(-222.2,44.6),
      // The lights into Gaol Square, the square's carriageway in front, and Queensway, where the car goes.
      quiet:[{x:-310,z:0,radius:20},{x:-280,z:-5,radius:20},{x:-222,z:45,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-342.2,-42.7)},lights:'red',frame:{yaw:0,pitch:22},state:'On Foregate Street, the Gaol Square lights ahead.'},
        line:{pause:{kind:'stop',at:p(-325.6,-7.5)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-325.6,-7.5)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts everyone crossing at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down for the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with Gaol Square traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look across Gaol Square for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look across the square, then go ahead: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'queensway-lights',
      title:'Traffic lights',
      where:'Queensway, ahead at the Saint Georges Parkway lights',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(-156.2,70.4),
      starts:[],
      lights:p(-57.3,45.5),lightsAll:true,
      endAt:p(-21.1,42),
      // The junction, Saint Georges Parkway to the left, whose traffic comes out in front, and Queensway beyond.
      quiet:[{x:-50,z:47,radius:18},{x:-60,z:30,radius:16},{x:-21,z:42,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-109.5,52.9)},lights:'red',frame:{yaw:0,pitch:22},state:'On Queensway, the Saint Georges Parkway lights ahead.'},
        line:{pause:{kind:'stop',at:p(-69,43.1)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-69,43.1)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts everyone crossing at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down for the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with Saint Georges Parkway traffic coming out. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look left into Saint Georges Parkway for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look into Saint Georges Parkway, then go ahead: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'lammascote-lights',
      turn:'left',
      title:'Traffic lights at the Lammascote Road roundabout, first exit',
      where:'Queensway at the Lammascote Road roundabout lights, first exit, on to Lammascote Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(164.3,75.3),
      starts:[],
      lights:p(353.6,333.8),lightsAll:true,
      endAt:p(382.2,384.3),
      // The lights on to the roundabout, its carriageway in front, and the exit on to Lammascote Road.
      quiet:[{x:355,z:340,radius:18},{x:382,z:384,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(347.1,282.5)},lights:'red',frame:{yaw:0,pitch:22},state:'On Queensway, the lights on to the Lammascote Road roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(352.6,321.1)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(352.6,321.1)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with the roundabout\'s traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look right round the roundabout for anyone late through the lights, and check your left mirror, before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right round the roundabout and check your left side, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'weston-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Lammascote Road, left at the Weston Road lights into Corporation Street',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(511.4,433.6),
      starts:[],
      lights:p(598.6,428),lightsAll:true,
      endAt:p(593,390.8),
      // The junction, Weston Road and Riverway, whose traffic crosses in front, and Corporation Street, where the car goes.
      quiet:[{x:605,z:425,radius:20},{x:630,z:460,radius:18},{x:593,z:391,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(561,434.7)},lights:'red',frame:{yaw:0,pitch:22},state:'On Lammascote Road, the Weston Road lights ahead.'},
        line:{pause:{kind:'stop',at:p(584.6,430.1)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(584.6,430.1)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with Weston Road and Riverway traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing over Corporation Street and your left mirror for a cyclist before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Check the crossing and your left side, then turn left: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'corporation-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Corporation Street, north of Weston Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(640.7,212.3),
      // (Set going as the direction is given, behind the car.)
      starts:[{actor:'cyclist',at:p(640.7,212.3),delay:0}],
      endAt:p(642.6,177.4),
      selfCancel:false,
      // The pull-up, and the road behind it.
      quiet:[{x:642,z:177,radius:34},{x:641,z:212,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(642.1,197.4)},frame:{yaw:-15,pitch:28},state:'On Corporation Street at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(642.6,177.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the cyclist behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight, clear of Weston Road behind you.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Weston Road behind you could not see past you.'}},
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
      id:'corporation-move-off',
      turn:'right',
      title:'Moving off',
      where:'Corporation Street, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(642.6,177.4),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(640.7,212.3),delay:0}],
      endAt:p(633.6,118.3),
      quiet:[{x:642,z:177,radius:40},{x:634,z:118,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(642.6,177.4)},when:{actor:'cyclist',at:p(644.3,185)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(642.6,177.4)},when:{actor:'cyclist',at:p(637.5,132.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Corporation Street, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'sandon-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Corporation Street, left on to Sandon Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-56.2,-494.4),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'sandon-car',at:p(-56.2,-494.4),delay:0}],
      endAt:p(-155.8,-505.9),
      // (Held until challenge 8's direction: the short link into Greyfriars Place is cleared of traffic before its mouth is
      // kept clear for challenge 8. With traffic, pattern 14, and with Skip ahead, a car caught in the link by those
      // circles met the car face to face, and neither could pass the cars parked along it.)
      quietUntil:p(-489.7,-413.8),
      // The junction (where the blue car is when the car may go: with traffic, pattern 14, a bus queued up behind it there), Albert Terrace opposite, and Sandon Road to the left, where the blue car and the car go; and the link into Greyfriars Place, Greyfriars Place north of it and Greyfriars Way, its other ways in.
      quiet:[{x:-120,z:-542,radius:10},{x:-150,z:-512,radius:14},{x:-128,z:-536,radius:16},{x:-545,z:-480,radius:14},{x:-561,z:-476,radius:16},{x:-555,z:-450,radius:16},{x:-590,z:-466,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-88.5,-518)},frame:{yaw:0,pitch:22},state:'Approaching the end of Corporation Street.'},
        line:{pause:{kind:'stop',at:p(-111.3,-534.3)},when:{actor:'sandon-car',at:p(-105.9,-558)},frame:{yaw:-60,pitch:30},state:'At the end of Corporation Street.'},
        clear:{pause:{kind:'stop',at:p(-111.3,-534.3)},when:{actor:'sandon-car',at:p(-134.2,-529.7)},frame:{yaw:-20,pitch:30},state:'Still at the end of Corporation Street.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Sandon Road knows where you are going.'}},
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
              message:'Look right first: the blue car coming down Sandon Road from the right, in the lane you were joining was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Sandon Road from the right, in the lane you were joining was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Edging out put the car\'s nose into the blue car\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Sandon Road from the right, in the lane you were joining was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic, or someone crossing, can come from that side as well.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Sandon Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the blue car had gone by and Sandon Road was clear.'
        }
      ]
    },
    {
      id:'greyfriars-place-left',
      turn:'left',
      title:'Turning left into Greyfriars Place',
      where:'Greyfriars, left into Greyfriars Place',
      instruction:'Take the next road on the left, please.',
      instructAt:p(-489.7,-413.8),
      // (Set going as the direction is given: paced to come to the mouth of Greyfriars Place as the car gets there.)
      starts:[{actor:'place-walker',at:p(-489.7,-413.8),delay:0}],
      endAt:p(-560.6,-475.8),
      // (Kept clear until the car is along Greyfriars Way: with traffic, pattern 4, a car coming the other way squeezed past it beside the cars parked there, 0.2 m away.)
      quietUntil:p(-685.5,-387.6),
      // Greyfriars up to Greyfriars Place, its mouth, the footway across it, and Greyfriars Place both ways from its bend (with
      // Skip ahead, a car coming down Greyfriars Place met the car face to face in the short link and neither could pass).
      quiet:[{x:-514,z:-478,radius:12},{x:-523,z:-487,radius:10},{x:-545,z:-480,radius:14},{x:-561,z:-476,radius:16},{x:-555,z:-450,radius:16},{x:-590,z:-466,radius:22},{x:-625,z:-450,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-501,-452.1)},frame:{yaw:0,pitch:20},state:'On Greyfriars, Greyfriars Place coming up on the left.'},
        give:{pause:{kind:'stop',at:p(-513,-477.4)},when:{actor:'place-walker',at:p(-522.8,-486.3)},frame:{yaw:-30,pitch:32},state:'Turning left into Greyfriars Place.'},
        clear:{pause:{kind:'stop',at:p(-513,-477.4)},when:{actor:'place-walker',at:p(-525,-493.6)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'give'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'give',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'turned-into-walker',action:'go',fault:{level:'dangerous',heading:'Junctions - turning left',title:'Turned in across the pedestrian',
              message:'Someone was walking across the mouth of Greyfriars Place. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the mouth of Greyfriars Place, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check Greyfriars Place and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across Greyfriars Place and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check Greyfriars Place and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
