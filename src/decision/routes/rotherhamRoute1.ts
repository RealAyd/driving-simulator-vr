import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,GREASBROUGH_PEDESTRIAN,HOPE_CAR,MANGHAM_WAY_CAR,RING_CAR,RING_CAR_BACK,TENTER_CAR} from './rotherhamRoute1Paths';

/**
 * Rotherham, Mangham Road and Greasbrough Street: eight challenges on a loop from the test centre on Mangham Way: left at the Car Hill roundabout on to Greasbrough Road, someone stepping out on Greasbrough Road, right into Hope Street across oncoming traffic, left out of Hope Street on to Tenter Street, pulling up and moving off on Greasbrough Street, right at the Car Hill roundabout on to Mangham Road, and right into Mangham Way across oncoming traffic. Chosen from the map and the published evidence (content/packs/rotherham/ROUTES.md). Scene rotherham-route-1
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
  'car-hill-roundabout-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-340.7,-251.7)},when:{actor:'ring-car',at:p(-368.1,-258.4)},frame:{yaw:-60,pitch:26,shift:0},
    state:'At the give way line of the roundabout.'}},
  'hope-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-449.3,574.4)},when:{actor:'hope-car',at:p(-476.2,620.0)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Greasbrough Street to turn right into Hope Street.'}},
  'tenter-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-715.0,562.8)},when:{actor:'tenter-car',at:p(-743.9,575.6)},frame:{yaw:-60,pitch:26,shift:0},
    state:'At the end of Hope Street, at the edge of Tenter Street.'}},
  'car-hill-roundabout-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-365.1,-208.8)},when:{actor:'ring-car-back',at:p(-350.8,-236.4)},frame:{yaw:-55,pitch:26,shift:0},
    state:'At the give way line of the roundabout.'}},
  'mangham-way-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-164.1,-351.4)},when:{actor:'mangham-way-car',at:p(-112.0,-360.1)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Mangham Road to turn right into Mangham Way.'}}
};

export const ROTHERHAM_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'rotherham-1',
  title:'Rotherham: Mangham Road and Greasbrough Street',
  scene:'rotherham-route-1',
  briefing:'Rotherham, Mangham Road and Greasbrough Street: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-115.89,z:-264.27,headingDeg:325.94},
  through:pts([[-250.0,-330.0],[-385.0,455.0],[-555.0,545.0],[-600.0,597.0],[-385.0,455.0],[-250.0,-330.0],[-100.0,-240.0]]),
  shifts:[{from:p(-355.4,-251.3),to:p(-351.6,-248.9),left:-1.2},{from:p(-148.4,-344.3),to:p(-149.9,-349.9),left:-.6},{from:p(-147.1,-343.7),to:p(-157.2,-350.9),left:0.3},{from:p(-375.0,443.3),to:p(-361.7,422.1),left:.5}],
  actors:[
    {id:'ring-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(RING_CAR)},
    {id:'greasbrough-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(GREASBROUGH_PEDESTRIAN)},
    {id:'hope-car',name:'red car',colour:'#b91c1c',speed:10,path:pts(HOPE_CAR)},
    {id:'tenter-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(TENTER_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car-back',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR_BACK)},
    {id:'mangham-way-car',name:'silver car',colour:'#9ca3af',speed:10,path:pts(MANGHAM_WAY_CAR)}
  ],
  challenges:[
    {
      id:'car-hill-roundabout-left',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Mangham Road at the Car Hill roundabout, left on to Greasbrough Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-278.4,-295.1),
      starts:[{actor:'ring-car',at:p(-278.4,-295.1),delay:0}],
      endAt:p(-345.0,-187.2),
      quiet:[{x:-364,z:-237,radius:12},{x:-337,z:-254,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(-314.6,-270.2)},frame:{yaw:0,pitch:22},state:'On Mangham Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-340.7,-251.7)},when:{actor:'ring-car',at:p(-368.1,-258.4)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-340.7,-251.7)},when:{actor:'ring-car',at:p(-373.4,-221.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach: the first exit, Greasbrough Road, is to the left, and the traffic round the roundabout needs to know you are leaving.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit, Greasbrough Road, is to the left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming round from your right was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'greasbrough-pedestrian',
      title:'Pedestrian stepping out',
      where:'Greasbrough Road, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-314.9,60.5),
      starts:[{actor:'greasbrough-pedestrian',at:p(-314.9,60.5),delay:0}],
      endAt:p(-297.4,184.2),
      quiet:[{x:-305.2,z:140.3,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-311.5,98.4)},when:{actor:'greasbrough-pedestrian',at:p(-304.7,139.9)},frame:{yaw:0,pitch:28},
          state:'On Greasbrough Road.'},
        held:{pause:{kind:'stop',at:p(-308.2,120.1)},when:{actor:'greasbrough-pedestrian',at:p(-311.1,140.8)},frame:{yaw:0,pitch:26},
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
      id:'hope-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Greasbrough Street, right into Hope Street',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-417.3,517.8),
      starts:[{actor:'hope-car',at:p(-417.3,517.8),delay:0}],
      endAt:p(-503.5,567.6),
      // (Hope Street's bend at the top, too: no room to pass a car there.)
      quietUntil:p(-669.0,510.8),
      quiet:[{x:-458,z:586,radius:20},{x:-437,z:551,radius:14},{x:-652,z:507,radius:34}],
      place:{
        approach:{pause:{kind:'moving',at:p(-434.2,546.2)},frame:{yaw:0,pitch:20},state:'On Greasbrough Street.'},
        centre:{pause:{kind:'stop',at:p(-449.3,574.4)},when:{actor:'hope-car',at:p(-476.2,620.0)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Hope Street.'},
        clear:{pause:{kind:'stop',at:p(-449.3,574.4)},when:{actor:'hope-car',at:p(-438.2,546.3)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming red car',
              message:'The red car was coming along Greasbrough Street towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming along Greasbrough Street towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Hope Street',
              message:'Look into Hope Street before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Hope Street is clear, then turn: the red car had gone by.'
        }
      ]
    },
    {
      id:'tenter-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Hope Street, left on to Tenter Street',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-669.0,510.8),
      starts:[{actor:'tenter-car',at:p(-669.0,510.8),delay:0}],
      endAt:p(-661.4,583.5),
      // (And the end of Tenter Street, where the car turns right on to Greasbrough Street.)
      quietUntil:p(-459.0,588.0),
      quiet:[{x:-714,z:573,radius:20},{x:-696,z:577,radius:14},{x:-474,z:614,radius:28}],
      place:{
        approach:{pause:{kind:'moving',at:p(-695.8,537.8)},frame:{yaw:0,pitch:22},state:'On Hope Street, Tenter Street ahead.'},
        line:{pause:{kind:'stop',at:p(-715.0,562.8)},when:{actor:'tenter-car',at:p(-743.9,575.6)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-715.0,562.8)},when:{actor:'tenter-car',at:p(-686.2,578.5)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Tenter Street know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Tenter Street from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Tenter Street from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Tenter Street from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Tenter Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'greasbrough-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Greasbrough Street, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-414.7,506.9),
      starts:[{actor:'cyclist',at:p(-414.7,506.9),delay:0}],
      endAt:p(-361.7,422.1),
      selfCancel:false,
      quiet:[{x:-371,z:437,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(-375.0,443.3)},frame:{yaw:-15,pitch:28},state:'On Greasbrough Street.'},
        stopped:{pause:{kind:'stop',at:p(-361.7,422.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'greasbrough-move-off',
      turn:'right',
      title:'Moving off',
      where:'Greasbrough Street, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-361.7,422.1),
      starts:[{actor:'cyclist',at:p(-414.7,506.9),delay:0}],
      endAt:p(-342.4,392.9),
      quiet:[{x:-371,z:437,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(-361.7,422.1)},when:{actor:'cyclist',at:p(-370.3,437.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-361.7,422.1)},when:{actor:'cyclist',at:p(-344.0,395.6)},frame:{yaw:-170,pitch:26},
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
      id:'car-hill-roundabout-right',
      turn:'right',
      title:'Roundabout, turn right (third exit)',
      where:'Greasbrough Road at the Car Hill roundabout, right on to Mangham Road',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-343.6,-125.6),
      starts:[{actor:'ring-car-back',at:p(-343.6,-125.6),delay:0}],
      endAt:p(-320.8,-269.3),
      quiet:[{x:-364,z:-237,radius:12},{x:-364,z:-205,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(-357.4,-177.8)},frame:{yaw:0,pitch:22},state:'On Greasbrough Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-365.1,-208.8)},when:{actor:'ring-car-back',at:p(-350.8,-236.4)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-365.1,-208.8)},when:{actor:'ring-car-back',at:p(-397.3,-226.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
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
      id:'mangham-way-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Mangham Road, right into Mangham Way',
      instruction:'Turn right into the test centre, please.',
      instructAt:p(-226.0,-332.1),
      starts:[{actor:'mangham-way-car',at:p(-226.0,-332.1),delay:0}],
      endAt:p(-134.5,-305.8),
      quiet:[{x:-150,z:-353,radius:20},{x:-189,z:-345,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-195.1,-343.4)},frame:{yaw:0,pitch:20},state:'On Mangham Road.'},
        centre:{pause:{kind:'stop',at:p(-164.1,-351.4)},when:{actor:'mangham-way-car',at:p(-112.0,-360.1)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Mangham Way.'},
        clear:{pause:{kind:'stop',at:p(-164.1,-351.4)},when:{actor:'mangham-way-car',at:p(-192.7,-340.5)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming silver car',
              message:'The silver car was coming along Mangham Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Mangham Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Mangham Way',
              message:'Look into Mangham Way before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Mangham Way is clear, then turn: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
