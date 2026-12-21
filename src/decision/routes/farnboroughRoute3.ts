import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CANT_CAR,CYCLIST,FARN_CAR,HERCULES_CAR} from './farnboroughRoute3Paths';

/**
 * Farnborough route 3, Pinehurst and Church Circle: eight challenges from the test centre on Hercules Way: out of the
 * test centre on to Hercules Way, Aerospace Boulevard ahead through its roundabout, Government House Road and Queen's
 * Roundabout, Farnborough Road north through the Boundary Road lights to Pinehurst Roundabout and all the way round (fourth exit), back down Farnborough
 * Road, left into Boundary Road, right at its end on to Canterbury Road, Church Road East
 * (pulling up and moving off), Church Circle, Church Road West and left at its end on to Farnborough Road, back by
 * Queen's Roundabout and Government House Road. Chosen from the map and the published evidence
 * (content/packs/farnborough/ROUTES.md). Scene farnborough-route-3 (OpenStreetMap). A practice route, not a confirmed
 * test route.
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
const SPEED_UP:Fault={level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
  message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-438,798)},when:{actor:'hercules-car',at:p(-447,775.7)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the way out of the test centre, at the edge of Hercules Way.'}},
  'boundary-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(849.7,-386)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Boundary Road lights on Farnborough Road. They are red.'}},
  // (At the line: the houses on the corner hide Canterbury Road until there.)
  'canterbury-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(1425,-480.3)},when:{actor:'cant-car',at:p(1429.7,-459.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Boundary Road.'}},
  // (At the line: the buildings on the corner hide Farnborough Road until there.)
  'farnborough-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(848,-166.6)},when:{actor:'farn-car',at:p(844.4,-191.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Church Road West.'}}
};

export const FARNBOROUGH_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'farnborough-3',
  title:'Farnborough: Pinehurst and Church Circle',
  scene:'farnborough-route-3',
  briefing:'Farnborough, Pinehurst and Church Circle: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-411,z:767.4,headingDeg:180},
  // Hercules Way, Aerospace Boulevard, Government House Road, Queen's Roundabout, Farnborough Road north, Pinehurst
  // Roundabout, Farnborough Road south, Boundary Road, Canterbury Road, Church Road East, Church Circle, Church Road West,
  // Farnborough Road south, Queen's Roundabout, Government House Road, Aerospace Boulevard and Hercules Way.
  through:pts([[-442,841],[-282,854],[218,781],[853,-310],[942,-444],[1200,-465],[1432,-471],[1408,-215],[1292,-207],[1199,-198],[995,-181],[841,-164],[700,400],[620,650],[218,781],[-282,848],[-442,841],[-426,796]]),
  // Pulled in to the kerb on Church Road East. And round the Aerospace Boulevard roundabout both ways as route 1 (clear
  // of the car parked before it, the splitters and the kerb on the way off).
  shifts:[{from:p(1437.9,-217.4),to:p(1408.1,-214.9),left:.35},{from:p(-225,845.2),to:p(-196,843.6),left:-.9},
   {from:p(-165.4,824.2),to:p(-151.5,826.9),left:-1.5},
    {from:p(-179.7,852),to:p(-181.8,849),left:-1.3},{from:p(-186.5,844.7),to:p(-197,845.8),left:.6}],
  actors:[
    {id:'hercules-car',name:'white car',colour:'#e5e7eb',speed:7,path:pts(HERCULES_CAR)},
    {id:'cant-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(CANT_CAR)},
    // Behind the car along Church Road East, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'farn-car',name:'blue car',colour:'#2563eb',speed:11,path:pts(FARN_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The way out of the test centre, left on to Hercules Way',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      // (The start of the car's planned line.)
      instructAt:p(-409.7,767.3),
      // (Set going as the car moves off, so it comes down Hercules Way as the car reaches the end.)
      starts:[{actor:'hercules-car',at:p(-409.7,767.3),delay:0}],
      endAt:p(-441.4,832.4),
      // (Kept to until the car is through the Aerospace Boulevard roundabout: with traffic, pattern 4, the car waiting at
      // its give way line, beside the splitter island's bollard, touched the bollard turning in from standstill.)
      quietUntil:p(-155.6,828.1),
      // The end of the way out, Hercules Way to the right, where the white car comes from, and to the left, where it goes;
      // and the Aerospace Boulevard roundabout.
      quiet:[{x:-443.5,z:798.4,radius:14},{x:-447.5,z:771.4,radius:24},{x:-441.5,z:826.4,radius:20},{x:-171.5,z:838.4,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-416.9,795.3)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(-438,798)},when:{actor:'hercules-car',at:p(-447,775.7)},frame:{yaw:-70,pitch:26},state:'At the edge of Hercules Way.'},
        clear:{pause:{kind:'stop',at:p(-438,798)},when:{actor:'hercules-car',at:p(-442,823.4)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Hercules Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Hercules Way know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Hercules Way, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Hercules Way from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming down Hercules Way from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming up Hercules Way from Aerospace Boulevard, and anyone crossing the way out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Hercules Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Hercules Way was clear.'
        }
      ]
    },
    {
      id:'aerospace-roundabout',
            title:'Roundabout, ahead',
      where:'Aerospace Boulevard at its roundabout, ahead',
      instruction:'At the roundabout, follow the road ahead, please.',
      instructAt:p(-244.8,847.9),
      starts:[],
      endAt:p(-145.3,825.2),
      // The roundabout, and Aerospace Boulevard both sides of it.
      quiet:[{x:-168,z:838,radius:24},{x:-140,z:828,radius:16},{x:-200,z:845,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-206.1,845.2)},frame:{yaw:-10,pitch:30,shift:-2},
          state:'On Aerospace Boulevard at the roundabout. Nothing is coming round from the right.'}
      },
      stages:[
        {
          id:'approach',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','look-right','look-left','give-way','go'],
          neutral:['mirror-left','mirror-right','look-left'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Aerospace Boulevard: a left signal says you are leaving by an exit you are not taking.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Aerospace Boulevard: a right signal says you are going all the way round.'}},
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go on to the roundabout: traffic coming round from the right has priority.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Gave way when there was no need',
              message:'Nothing was coming round from the right: there was no one to give way to, and waiting holds up the traffic behind.'}}
          ],
          accepted:[['mirror-interior','look-right','go'],['mirror-interior','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Interior mirror, no signal, look right, then carry on without stopping: nothing was coming round from the right.'
        }
      ]
    },
    {
      id:'boundary-lights',
      title:'Traffic lights, ahead',
      where:'Farnborough Road at the Boundary Road lights, ahead',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(850.3,-345.2),
      starts:[],
      // (A crossroads: its stop lines and crossings are one set, held together.)
      lights:p(859.6,-449),lightsAll:true,
      endAt:p(858.9,-484.1),
      // The junction, and Farnborough Road past it.
      quiet:[{x:860,z:-449,radius:30},{x:858,z:-484,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(849.7,-386)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Boundary Road lights.'},
        line:{pause:{kind:'stop',at:p(851.9,-418.7)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(851.9,-418.7)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red. Speeding up to get through puts the traffic coming out of Boundary Road and North Gate Road at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight ahead on Farnborough Road: a left signal says you are turning into North Gate Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight ahead on Farnborough Road: a right signal says you are turning into Boundary Road.'}}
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
              message:'Green means go only if the way is clear. Look both ways across the junction for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way on along Farnborough Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways across the junction, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'pinehurst-roundabout',
      turn:'right',
      title:'Roundabout, fourth exit',
      where:'Farnborough Road at Pinehurst Roundabout, fourth exit back on to Farnborough Road south',
      instruction:'At the roundabout, take the fourth exit, please.',
      instructAt:p(842.6,-802),
      starts:[],
      endAt:p(841.3,-852.6),
      // The roundabout, and Farnborough Road north, where traffic comes round from.
      quiet:[{x:805,z:-900,radius:60},{x:840,z:-830,radius:24},{x:760,z:-870,radius:20},{x:818,z:-975,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(827.6,-837.2)},frame:{yaw:-10,pitch:30,shift:-2},
          state:'Approaching Pinehurst Roundabout. Nothing is coming round from the right.'}
      },
      stages:[
        {
          id:'approach',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','look-right','look-left','give-way','go'],
          neutral:['mirror-left','look-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the fourth exit',
              message:'The fourth exit, back down Farnborough Road, is past straight ahead: signal right on the approach, then left once you pass the third exit.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go on to the roundabout: traffic coming round from the right has priority.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Gave way when there was no need',
              message:'Nothing was coming round from the right: there was no one to give way to, and waiting holds up the traffic behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','look-right','go'],['mirror-interior','mirror-right','signal-right','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Interior and right mirrors, signal right, look right, then carry on without stopping: nothing was coming round from the right.'
        }
      ]
    },
    {
      id:'canterbury-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Boundary Road, right at its end on to Canterbury Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(1366.7,-479.3),
      // (Set going as the car comes along Boundary Road, so it comes up Canterbury Road as the car gets to the line.)
      starts:[{actor:'cant-car',at:p(1366.7,-479.3),delay:0}],
      endAt:p(1434.9,-441.9),
      // The junction, Canterbury Road to the right, where the red car comes from, and to the left, where it goes.
      quiet:[{x:1432,z:-476,radius:20},{x:1430,z:-450,radius:22},{x:1440,z:-505,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(1405.4,-481.4)},frame:{yaw:0,pitch:22},state:'Approaching the end of Boundary Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(1425,-480.3)},when:{actor:'cant-car',at:p(1429.7,-459.3)},frame:{yaw:-70,pitch:26},state:'At the end of Boundary Road.'},
        clear:{pause:{kind:'stop',at:p(1425,-480.3)},when:{actor:'cant-car',at:p(1438.9,-503.1)},frame:{yaw:-20,pitch:26},state:'Still at the end of Boundary Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Canterbury Road knows where you are going.'}},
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
              message:'Look right first: turning right, you cross the near lane of Canterbury Road, and its traffic comes up from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming up Canterbury Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming up Canterbury Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes down Canterbury Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Canterbury Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Canterbury Road was clear both ways.'
        }
      ]
    },
    {
      id:'church-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Church Road East, west of Canterbury Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(1470.5,-222),
      starts:[{actor:'cyclist',at:p(1470.5,-222),delay:0}],
      endAt:p(1408.1,-214.9),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:1408,z:-215,radius:34},{x:1438,z:-217,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(1437.9,-217.4)},frame:{yaw:-15,pitch:28},state:'On Church Road East at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(1408.1,-214.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction: drivers turning in from the side road could not see past you.'}},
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
      id:'church-move-off',
      turn:'right',
      title:'Moving off',
      where:'Church Road East, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(1408.1,-214.9),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(1470.5,-222),delay:0}],
      endAt:p(1348.4,-209.5),
      quiet:[{x:1408,z:-215,radius:50},{x:1348,z:-210,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(1408.1,-214.9)},when:{actor:'cyclist',at:p(1422.8,-218.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(1408.1,-214.9)},when:{actor:'cyclist',at:p(1386.6,-213.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Church Road East, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'farnborough-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Church Road West, left at its end on to Farnborough Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(905.8,-172),
      // (Set going as the car comes along Church Road West, so it comes down Farnborough Road as the car gets to the line.)
      starts:[{actor:'farn-car',at:p(905.8,-172),delay:0}],
      endAt:p(836.8,-130.8),
      // The junction, Farnborough Road to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:842,z:-166,radius:20},{x:845,z:-195,radius:22},{x:837,z:-135,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(867,-167.7)},frame:{yaw:0,pitch:22},state:'Approaching the end of Church Road West at 30 mph.'},
        line:{pause:{kind:'stop',at:p(848,-166.6)},when:{actor:'farn-car',at:p(844.4,-191.2)},frame:{yaw:-70,pitch:26},state:'At the end of Church Road West.'},
        clear:{pause:{kind:'stop',at:p(848,-166.6)},when:{actor:'farn-car',at:p(837,-131.8)},frame:{yaw:-30,pitch:26},state:'Still at the end of Church Road West.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Farnborough Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes from the right, down Farnborough Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Farnborough Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Farnborough Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you up Farnborough Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Farnborough Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Farnborough Road was clear.'
        }
      ]
    },
  ]
},BEFORE));
