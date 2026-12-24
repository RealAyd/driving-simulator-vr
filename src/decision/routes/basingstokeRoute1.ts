import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BRIGHTON_HILL_CAR,BRIGHTON_WAY_CROSSING_PEDESTRIAN,CYCLIST,HATCH_WARREN_CAR,SULLIVAN_CAR,SULLIVAN_PEDESTRIAN,WOODS_LANE_RING_CAR} from './basingstokeRoute1Paths';

/**
 * Basingstoke: Sullivan Road, Hatch Warren Way and Brighton Way: eight challenges on a loop from the test centre at Brighton Hill: right out of Brighton Hill on to Sullivan Road, someone stepping out on Sullivan Road, right out of Sullivan Road on to Hatch Warren Way, the third exit at the Woods Lane Roundabout, pulling up and moving off on Brighton Way, the signal crossing on Brighton Way, and right into Brighton Hill across oncoming traffic. Chosen from the map and the published evidence (content/packs/basingstoke/ROUTES.md). Scene basingstoke-route-1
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
const NOT_TURNING:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
  message:'You were going ahead: a signal tells everyone waiting that you are turning, and they may pull out in front of you.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross.'};
void HORN;void WRONG_LEFT;void WRONG_RIGHT;void NOT_TURNING;void PED_HORN;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
  'sullivan-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-17.4,-11.1)},when:{actor:'sullivan-car',at:p(13.8,-6.7)},frame:{yaw:-45,pitch:20},
    state:'At the end of Brighton Hill, at the edge of Sullivan Road.'}},
  'hatch-warren-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(637.1,112.9)},when:{actor:'hatch-warren-car',at:p(629.4,141.8)},frame:{yaw:-45,pitch:20},
    state:'At the end of Sullivan Road, at the edge of Hatch Warren Way.'}},
  'woods-lane-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(191.8,744.8)},when:{actor:'woods-lane-ring-car',at:p(170.0,742.1)},frame:{yaw:-65,pitch:16},
    state:'At the give way line of the roundabout.'}},
  'brighton-way-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-202.8,-4.8)},lights:'red',when:{actor:'brighton-way-crossing-pedestrian',at:p(-176.3,-39.0)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Brighton Way, the crossing just ahead.'}},
  'brighton-hill-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-16.8,-22.3)},when:{actor:'brighton-hill-car',at:p(15.3,-6.3)},frame:{yaw:-10,pitch:30,shift:-4},
    state:'Waiting on Sullivan Road to turn right into Brighton Hill.'}}
};

export const BASINGSTOKE_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'basingstoke-1',
  title:'Basingstoke: Sullivan Road, Hatch Warren Way and Brighton Way',
  scene:'basingstoke-route-1',
  briefing:'Basingstoke, Sullivan Road, Hatch Warren Way and Brighton Way: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-40,z:13,headingDeg:43},
  through:pts([[200,-250],[264.9,-371.2],[624.7,-250.5],[489.4,-8.7],[440,421],[262,638],[0,620],[-350,250],[-150,-55],[-60,-55],[-48,22]]),
  shifts:[{from:p(-47.5,602.8),to:p(-65.9,585.9),left:0.5}],
  actors:[
    {id:'sullivan-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(SULLIVAN_CAR)},
    {id:'sullivan-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(SULLIVAN_PEDESTRIAN)},
    {id:'hatch-warren-car',name:'blue car',colour:'#1d4ed8',speed:9,path:pts(HATCH_WARREN_CAR)},
    {id:'woods-lane-ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(WOODS_LANE_RING_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'brighton-way-crossing-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts(BRIGHTON_WAY_CROSSING_PEDESTRIAN)},
    {id:'brighton-hill-car',name:'orange car',colour:'#ea580c',speed:10,path:pts(BRIGHTON_HILL_CAR)}
  ],
  challenges:[
    {
      id:'sullivan-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Brighton Hill, right on to Sullivan Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-38.9,11.2),
      starts:[{actor:'sullivan-car',at:p(-38.9,11.2),delay:0}],
      endAt:p(38.7,-9.6),
      quiet:[{x:-13,z:-18,radius:20},{x:19,z:-6,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-36.1,8.4)},frame:{yaw:0,pitch:22},state:'On Brighton Hill, Sullivan Road ahead.'},
        line:{pause:{kind:'stop',at:p(-17.4,-11.1)},when:{actor:'sullivan-car',at:p(13.8,-6.7)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-17.4,-11.1)},when:{actor:'sullivan-car',at:p(-31.5,-30.7)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Sullivan Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Sullivan Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Sullivan Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Sullivan Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Sullivan Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'sullivan-pedestrian',
      title:'Pedestrian stepping out',
      where:'Sullivan Road, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(291.5,-413.9),
      starts:[{actor:'sullivan-pedestrian',at:p(291.5,-413.9),delay:0}],
      endAt:p(416.1,-416.6),
      quietUntil:p(617.6,-232.0),
      quiet:[{x:364,z:-439,radius:26},{x:290,z:-409,radius:24},{x:330,z:-436,radius:22},{x:420,z:-414,radius:24},{x:448,z:-402,radius:24},{x:578,z:-351,radius:20},{x:629,z:-296,radius:24},{x:628,z:-264,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(305.6,-427.7)},when:{actor:'sullivan-pedestrian',at:p(365.1,-444.5)},panel:'right',frame:{yaw:0,pitch:28},
          state:'On Sullivan Road.'},
        held:{pause:{kind:'stop',at:p(343.7,-438.8)},when:{actor:'sullivan-pedestrian',at:p(362.1,-433.0)},frame:{yaw:0,pitch:26},
          state:'Stopped short of where the pedestrian crossed.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','flash-lights','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'unsafe',id:'drove-at-pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove on at someone stepping out',
              message:'The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the pedestrian',
              message:'Flashing your headlights means only "I am here": the pedestrian could take it as a signal to cross, or to stop in the road.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-left','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then slow down and stop: someone was stepping off the kerb ahead.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across.'
        }
      ]
    },
    {
      id:'hatch-warren-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Sullivan Road, right on to Hatch Warren Way',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(577.8,82.1),
      starts:[{actor:'hatch-warren-car',at:p(577.8,82.1),delay:0}],
      endAt:p(620.9,164.0),
      quiet:[{x:645,z:117,radius:20},{x:627,z:146,radius:14},{x:600,z:94,radius:26},{x:552,z:68,radius:28},{x:515,z:45,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(606.5,98.3)},frame:{yaw:0,pitch:22},state:'On Sullivan Road, Hatch Warren Way ahead.'},
        line:{pause:{kind:'stop',at:p(637.1,112.9)},when:{actor:'hatch-warren-car',at:p(629.4,141.8)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(637.1,112.9)},when:{actor:'hatch-warren-car',at:p(654.4,96.2)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Hatch Warren Way know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Hatch Warren Way from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Hatch Warren Way from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Hatch Warren Way from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Hatch Warren Way was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'woods-lane-roundabout',
      turn:'right',
      title:'Roundabout, turn right (third exit)',
      where:'Hatch Warren Way at the Woods Lane Roundabout, right, the third exit, on to Brighton Way',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(230.3,682.0),
      starts:[{actor:'woods-lane-ring-car',at:p(230.3,682.0),delay:0}],
      endAt:p(127.1,747.6),
      quiet:[{x:190,z:759,radius:18},{x:134,z:761,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(202.9,717.7)},frame:{yaw:0,pitch:22},state:'On Hatch Warren Way, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(191.8,744.8)},when:{actor:'woods-lane-ring-car',at:p(170.0,742.1)},frame:{yaw:-65,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(191.8,744.8)},when:{actor:'woods-lane-ring-car',at:p(194.5,775.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: you are taking the third exit.'}},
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
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'Edging out put the car in the black car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone by.'
        }
      ]
    },
    {
      id:'brighton-way-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Brighton Way, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(7.9,653.4),
      starts:[{actor:'cyclist',at:p(7.9,653.4),delay:0}],
      endAt:p(-65.9,585.9),
      selfCancel:false,
      quiet:[{x:-53,z:598,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(-47.5,602.8)},frame:{yaw:-15,pitch:28},state:'On Brighton Way.'},
        stopped:{pause:{kind:'stop',at:p(-65.9,585.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the junctions.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of the side road could not see past you.'}},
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
      id:'brighton-way-move-off',
      turn:'right',
      title:'Moving off',
      where:'Brighton Way, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-65.9,585.9),
      starts:[{actor:'cyclist',at:p(7.9,653.4),delay:0}],
      endAt:p(-91.6,562.2),
      quiet:[{x:-53,z:598,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(-65.9,585.9)},when:{actor:'cyclist',at:p(-52.0,597.4)},frame:{yaw:-155,pitch:21},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-65.9,585.9)},when:{actor:'cyclist',at:p(-89.2,564.0)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'brighton-way-crossing',
      title:'Pedestrian crossing',
      where:'Brighton Way, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-276.1,70.2),
      starts:[{actor:'brighton-way-crossing-pedestrian',at:p(-276.1,70.2),delay:0}],
      lights:p(-171.83,-34.99),
      endAt:p(-147.1,-62.2),
      quiet:[{x:-173,z:-36,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-202.8,-4.8)},lights:'red',frame:{yaw:0,pitch:24},state:'On Brighton Way, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-180.6,-28.4)},lights:'red',when:{actor:'brighton-way-crossing-pedestrian',at:p(-173.9,-36.6)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-180.6,-28.4)},lights:'red',when:{actor:'brighton-way-crossing-pedestrian',at:p(-167.4,-30.2)},frame:{yaw:0,pitch:30},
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
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Sped up at a crossing',
              message:'Someone was crossing. Speeding up to get through first puts them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'line',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove on with someone crossing',
              message:'The pedestrian was on the crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was on the crossing in front of you.'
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
      id:'brighton-hill-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Sullivan Road, right into Brighton Hill',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-66.2,-66.0),
      starts:[{actor:'brighton-hill-car',at:p(-66.2,-66.0),delay:0}],
      endAt:p(-36.9,11.3),
      quiet:[{x:-16,z:-22,radius:20},{x:-38,z:-40,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-41.8,-43.8)},frame:{yaw:0,pitch:20},state:'On Sullivan Road.'},
        centre:{pause:{kind:'stop',at:p(-16.8,-22.3)},when:{actor:'brighton-hill-car',at:p(15.3,-6.3)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Brighton Hill.'},
        clear:{pause:{kind:'stop',at:p(-16.8,-22.3)},when:{actor:'brighton-hill-car',at:p(-34.9,-33.6)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming orange car',
              message:'The orange car was coming along Sullivan Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the orange car coming along Sullivan Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Brighton Hill',
              message:'Look into Brighton Hill before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Brighton Hill is clear, then turn: the orange car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
