import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {EMERGE_CAR,LEAVE_VAN,MINI_CAR,MOVE_OFF_CAR,RING_CAR} from './enfieldRoute3Paths';

/**
 * Enfield (Innova Business Park) route 3, Bullsmoor Lane, Hoe Lane and Green Street: eight challenges from the test centre
 * on Solar Way: right out of the test centre on to Solar Way, the Solar Way roundabout, Mollison Avenue west, ahead at the
 * Hertford Road lights into Bullsmoor Lane, left on to the A10 (Great Cambridge Road) south, Hoe Lane (pulling up and
 * moving off), right on to Hertford Road, ahead at the Carterhatch Lane mini-roundabout, left at the Green Street lights,
 * over the zebra crossing on Green Street, left at the Mollison Avenue lights, Mollison Avenue north, and the first exit
 * at the Solar Way roundabout back to the test centre. Chosen from the map and the published evidence
 * (content/packs/enfield-innova/ROUTES.md). Scene enfield-innova-route-3 (OpenStreetMap). A practice route, not a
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  'bullsmoor-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(484.9,-1325.3)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Hertford Road lights at red.'}},
  // (At the line: the blue car is set by where the car waits at the end of Hoe Lane.)
  'hoe-lane-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-182,154.9)},when:{actor:'emerge-car',at:p(-192.2,192.4)},frame:{yaw:70,pitch:40,shift:4},
    state:'At the end of Hoe Lane.'}},
  // (At the line: the red car is set by where the car waits at the give way line.)
  'hertford-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-425.6,871.6)},when:{actor:'mini-car',at:p(-444.6,878)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'green-street-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(65,1316.7)},when:{actor:'zebra-pedestrian',at:p(84,1323.2)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Green Street, the zebra crossing just ahead.'}},
  // (At the line: the traffic coming round from Mollison Avenue's west arm is in view only from the entry.)
  'solar-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(1454.8,-1261.9)},when:{actor:'ring-car',at:p(1458.6,-1280.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Solar Way roundabout.'}}
};

export const ENFIELD_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'enfield-innova-3',
  title:'Enfield (Innova): Bullsmoor Lane, Hoe Lane and Green Street',
  scene:'enfield-innova-route-3',
  briefing:'Enfield (Innova Business Park), Bullsmoor Lane, Hoe Lane and Green Street: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:1472,z:-1117.6,headingDeg:277},
  // The test centre's way out, Solar Way north, the Solar Way roundabout, Mollison Avenue west, the Hertford Road lights,
  // Bullsmoor Lane, the A10 (Great Cambridge Road) south, Hoe Lane, Hertford Road south, the Carterhatch Lane
  // mini-roundabout, the Green Street lights, Green Street, the Goldsdown Road mini-roundabout, the Mollison Avenue lights,
  // Mollison Avenue north past the Ordnance Road lights, the Solar Way roundabout, and Solar Way to the test centre.
  // (The lights at (877,541): everyday cars turning across each other in the middle stood nose to nose there, and the learner a minute and a half behind them.)
  clear:[{x:877,z:541,radius:14,from:p(785,684),to:p(900,521)}],
  through:pts([[1374.1,-1208.6],[897,-1280.6],[162.4,-1445.6],[-347.6,-1452.6],[-784.6,-1065.6],[-1006.6,-117.6],[-815.6,236.4],
    [-372.6,152.4],[-284.6,412.4],[-375.6,677.4],[-446.3,947.5],[-467.7,1107.9],[-282,1212.4],[84,1324.4],[352,1409.4],[475,1456.4],
    [607,1374.4],[690,1310.4],[745.6,1253.2],[752.8,904],[837.6,585.8],[1215.7,200.5],[1446.6,-256.6],[1538,-893.6],[1529,-1188.6],
    [1405,-1229.6],[1366,-1143.6],[1395,-1120.6]]),
  // Pulled in to the kerb on Hoe Lane, west of Mapleton Crescent (no cars parked along this stretch).
  shifts:[{from:p(-600.6,166.1),to:p(-574.9,158),left:.6},
    // Out of the test centre: kept to the left of its slanting way out as far as the give way line, not cutting the corner.
    {from:p(1371.9,-1119.6),to:p(1368.2,-1118.1),left:1},
    // Left from Hertford Road into Green Street: out wide of the inside corner's kerb (the way planned on the scene's
    // roads turns at the corner itself).
    {from:p(-465.2,1206.2),to:p(-458.5,1209.2),left:-1.4},{from:p(-463.6,1207.6),to:p(-463.6,1207.6),left:-1.4},
    // Solar Way into the centre's service road: wider of the strip of pavement between them on the inside of the turn.
    {from:p(1364.5,-1119.2),to:p(1364.5,-1119.2),left:-1}],
  actors:[
    {id:'leave-van',name:'white van',colour:'#e5e7eb',speed:9,path:pts(LEAVE_VAN)},
    // Behind the car along Hoe Lane, past it at the kerb, and on.
    {id:'move-off-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(MOVE_OFF_CAR)},
    {id:'emerge-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(EMERGE_CAR)},
    {id:'mini-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(MINI_CAR)},
    // Waiting at the Green Street zebra on the left, then across in front of the car.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[85.1,1319.1],[84,1323.2],[83.1,1326.8],[82.3,1329.7]])},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The test centre\'s way out, right on to Solar Way',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(1472,-1117.6),
      // (Set going as the car moves off, so it comes down Solar Way as the car reaches the line.)
      starts:[{actor:'leave-van',at:p(1472,-1117.6),delay:0}],
      endAt:p(1363.1,-1144.8),
      // The end of the way out, Solar Way to the right, where the van comes from, and to the left, where it goes.
      quiet:[{x:1366,z:-1119,radius:16},{x:1372,z:-1165,radius:24},{x:1360,z:-1080,radius:24}],
      place:{
        line:{pause:{kind:'stop',at:p(1368.9,-1117.4)},when:{actor:'leave-van',at:p(1368.6,-1158.2)},frame:{yaw:-60,pitch:32},
          state:'At the end of the test centre\'s way out, at the edge of Solar Way.'},
        clear:{pause:{kind:'stop',at:p(1368.9,-1117.4)},when:{actor:'leave-van',at:p(1361.4,-1087.3)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of Solar Way.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic coming down Solar Way from the roundabout is in the near lane, which you cross.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Solar Way know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the van',
              message:'The white van coming down Solar Way from the right was close, in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the white van coming from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the van went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes up Solar Way from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The van had gone by and Solar Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the van had gone by and Solar Way was clear.'
        }
      ]
    },
    {
      id:'bullsmoor-lights',
      title:'Traffic lights, ahead',
      where:'Mollison Avenue at the Hertford Road lights, ahead into Bullsmoor Lane',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(597.6,-1285),
      starts:[],
      lights:p(464,-1338.1),
      endAt:p(413.1,-1359.2),
      // The junction (Hertford Road both ways), and the start of Bullsmoor Lane beyond it.
      quiet:[{x:448,z:-1342,radius:24},{x:470,z:-1332,radius:14},{x:415,z:-1358,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(484.9,-1325.3)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights.'},
        line:{pause:{kind:'stop',at:p(467,-1334.3)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(467,-1334.3)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic crossing on Hertford Road at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead into Bullsmoor Lane: a left signal says you are turning on to Hertford Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead into Bullsmoor Lane: a right signal says you are turning on to Hertford Road.'}}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red. No signal: you were going ahead.'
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
              message:'Green means go only if the way is clear. Look both ways along Hertford Road for anyone late through the lights before you cross.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along Hertford Road, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'hoe-lane-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Hoe Lane, west of Mapleton Crescent',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-624.1,174.8),
      // (The silver car is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-574.9,158),
      selfCancel:false,
      // The pull-up, and the mouth of Mapleton Crescent ahead.
      quiet:[{x:-575,z:158,radius:30},{x:-514,z:153,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(-600.6,166.1)},frame:{yaw:-15,pitch:28},state:'On Hoe Lane, west of Mapleton Crescent.'},
        stopped:{pause:{kind:'stop',at:p(-574.9,158)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well short of Mapleton Crescent ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of Mapleton Crescent could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of Mapleton Crescent; mirrors, then signal left.'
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
      id:'hoe-lane-move-off',
      turn:'right',
      title:'Moving off',
      where:'Hoe Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-574.9,158),
      // (Set going as the car stops at the kerb, 90 m behind it.)
      starts:[{actor:'move-off-car',at:p(-574.9,158),delay:0}],
      endAt:p(-547.4,152.9),
      quiet:[{x:-575,z:158,radius:36},{x:-514,z:153,radius:12}],
      place:{
        check:{pause:{kind:'stop',at:p(-574.9,158)},when:{actor:'move-off-car',at:p(-609.9,169.3)},frame:{yaw:-160,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-574.9,158)},when:{actor:'move-off-car',at:p(-551.7,153.8)},frame:{yaw:-170,pitch:26},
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
              message:'The silver car coming along Hoe Lane from behind was close, about to pass you. Let it go by before you move off. The examiner had to stop the car.'}},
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
              message:'The silver car had gone by, on along Hoe Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the silver car had gone by.'
        }
      ]
    },
    {
      id:'hoe-lane-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Hoe Lane, right on to Hertford Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-267.9,152.5),
      // (Set going as the car comes along Hoe Lane, so it is there whatever held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(-267.9,152.5),delay:0}],
      endAt:p(-192.8,201.9),
      // The junction, Hertford Road to the right, where the blue car comes from, and to the left, where it goes; and Hoe
      // Lane along the cars parked on the car's side, with no room to pass one coming the other way.
      quiet:[{x:-178,z:157,radius:16},{x:-195,z:200,radius:24},{x:-166,z:132,radius:20},{x:-240,z:152,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-208,152.5)},frame:{yaw:0,pitch:22},state:'Approaching the end of Hoe Lane.'},
        line:{pause:{kind:'stop',at:p(-182,154.9)},when:{actor:'emerge-car',at:p(-192.2,192.4)},frame:{yaw:70,pitch:26},state:'At the end of Hoe Lane.'},
        clear:{pause:{kind:'stop',at:p(-182,154.9)},when:{actor:'emerge-car',at:p(-166.2,137.1)},frame:{yaw:30,pitch:26},state:'Still at the end of Hoe Lane.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Hertford Road knows where you are going.'}},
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
              message:'Look right first: the traffic coming up Hertford Road from the right is in the near lane, which you cross.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming up Hertford Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming up Hertford Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes down Hertford Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Hertford Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Hertford Road was clear.'
        }
      ]
    },
    {
      id:'hertford-mini',
      title:'Mini-roundabout, ahead',
      where:'Hertford Road at the Carterhatch Lane mini-roundabout, ahead',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-406.7,791.9),
      // (Set going as the car comes down Hertford Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(-406.7,791.9),delay:0}],
      endAt:p(-433.6,911.5),
      // The mini-roundabout, Carterhatch Lane to the right, where the red car comes from, Hertford Road on south, where
      // it goes, and the car's own approach.
      quiet:[{x:-430,z:881,radius:14},{x:-450,z:878,radius:16},{x:-436,z:912,radius:16},{x:-422,z:860,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-420.4,850.2)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-425.6,871.6)},when:{actor:'mini-car',at:p(-444.6,878)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-425.6,871.6)},when:{actor:'mini-car',at:p(-431.6,901.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Hertford Road: a left signal says you are turning off before the mini-roundabout.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Hertford Road: a right signal says you are turning into Carterhatch Lane.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the red car was coming along Carterhatch Lane to it from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Carterhatch Lane, on your right, was at the mini-roundabout, going round across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Carterhatch Lane, on your right, was there first, going round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on down Hertford Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go ahead: the red car had gone.'
        }
      ]
    },
    {
      id:'green-street-zebra',
      title:'Zebra crossing',
      where:'Green Street, the zebra crossing by Mayfield Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-11.6,1293.9),
      // (Set going as the car comes up to the crossing, so they step on as it comes, whatever held it up.)
      starts:[{actor:'zebra-pedestrian',at:p(26.8,1304.8),delay:0}],
      endAt:p(103.5,1327.5),
      // The crossing, and Mayfield Road just past it.
      quiet:[{x:84,z:1324,radius:22},{x:105,z:1330,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(50.6,1312.5)},frame:{yaw:0,pitch:22},state:'On Green Street, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(77.3,1320.8)},when:{actor:'zebra-pedestrian',at:p(84,1323.2)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(77.3,1320.8)},when:{actor:'zebra-pedestrian',at:p(82.3,1329.7)},frame:{yaw:0,pitch:30},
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
      id:'solar-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Mollison Avenue at the Solar Way roundabout, first exit into Solar Way',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(1546.9,-1165.9),
      // (Set going as the car comes up Mollison Avenue, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(1546.9,-1165.9),delay:0}],
      endAt:p(1415.2,-1238.5),
      // The roundabout's ring past the car's entry, the way round from Mollison Avenue's west arm, where the black car
      // comes from, and Solar Way, where it goes.
      quiet:[{x:1447,z:-1266,radius:16},{x:1458,z:-1292,radius:16},{x:1420,z:-1244,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(1476.6,-1260.4)},frame:{yaw:0,pitch:22},state:'Approaching the Solar Way roundabout.'},
        line:{pause:{kind:'stop',at:p(1454.8,-1261.9)},when:{actor:'ring-car',at:p(1458.6,-1280.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(1454.8,-1261.9)},when:{actor:'ring-car',at:p(1424.7,-1246.1)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach, so everyone at the roundabout knows you are leaving at Solar Way.'}},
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
              message:'The black car coming round the roundabout from Mollison Avenue, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Mollison Avenue, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off down Solar Way and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off down Solar Way.'
        }
      ]
    }
  ]
},BEFORE));
