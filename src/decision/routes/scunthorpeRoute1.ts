import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CROSSING_PEDESTRIAN,CYCLIST,FRODINGHAM_CAR,MINI_CAR,MULGRAVE_PEDESTRIAN,NORMANBY_CAR,WARREN_CAR} from './scunthorpeRoute1Paths';

/**
 * Scunthorpe, Normanby Road and Frodingham Road: eight challenges on a loop from the test centre off Warren Road: right out of the centre's road on to Warren Road, right off Normanby Road into Sheffield Street East across oncoming traffic, someone stepping out on Mulgrave Street South, left out of Parkinson Avenue on to Frodingham Road, pulling up and moving off on Frodingham Road, the signal crossing on Frodingham Road by Old Crosby, and ahead at the mini-roundabout from Old Crosby on to Warren Road. Chosen from the map and the published evidence (content/packs/scunthorpe/ROUTES.md). Scene scunthorpe-route-1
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
  'centre-exit':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(211.3,-284.8)},when:{actor:'warren-car',at:p(188.5,-280.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of the test centre road, at the edge of Warren Road.'}},
  'sheffield-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(168.8,76.5)},when:{actor:'normanby-car',at:p(180.8,106.4)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Normanby Road to turn right into Sheffield Street East.'}},
  'parkinson-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-137.9,482.3)},when:{actor:'frodingham-car',at:p(-130.8,501.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Parkinson Avenue, at the edge of Frodingham Road.'}},
  'frodingham-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-231.1,-142.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-238.9,-191.6)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Frodingham Road. The lights are red.'}},
  'warren-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(60.7,-276.6)},when:{actor:'mini-car',at:p(85.8,-269.4)},frame:{yaw:-50,pitch:36,shift:-4},
    state:'At the give way line of the mini-roundabout.'}}
};

export const SCUNTHORPE_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'scunthorpe-1',
  title:'Scunthorpe: Normanby Road and Frodingham Road',
  scene:'scunthorpe-route-1',
  briefing:'Scunthorpe, Normanby Road and Frodingham Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:181.56,z:-463.11,headingDeg:91},
  through:pts([[210,-375],[150,-279],[115,-65],[85,97],[-10,185],[-80,265],[-282,370],[-185,135],[-215,-230],[-65,-233],[150,-279],[210,-375],[195,-462]]),
  // (Kept to the left of its lane coming off the mini-roundabout on to Normanby Road, a turn of nearly 120 degrees: clear of
  // a car waiting to come on to it; and pulled in to the kerb on Frodingham Road.)
  shifts:[{from:p(89.8,-267.5),to:p(101.1,-243.0),left:.6},{from:p(-171.8,232.5),to:p(-176.8,196.8),left:.5}],
  actors:[
    {id:'warren-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(WARREN_CAR)},
    {id:'normanby-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(NORMANBY_CAR)},
    {id:'mulgrave-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(MULGRAVE_PEDESTRIAN)},
    {id:'frodingham-car',name:'black car',colour:'#1f2328',speed:8,path:pts(FRODINGHAM_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts(CROSSING_PEDESTRIAN)},
    {id:'mini-car',name:'white car',colour:'#e5e7eb',speed:7,path:pts(MINI_CAR)}
  ],
  challenges:[
    {
      id:'centre-exit',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The test centre road, right on to Warren Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(189.5,-462.9),
      starts:[{actor:'warren-car',at:p(211.6,-359.8),delay:0}],
      endAt:p(161.7,-277.6),
      // (And the junction at the end of Warren Road, where a bus waiting to come out leaves no room to turn, until the car is round.)
      quietUntil:p(105.3,-228.3),
      quiet:[{x:211,z:-280,radius:20},{x:156,z:-280,radius:14},{x:246,z:-279,radius:12},{x:88,z:-269,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(212.0,-316.9)},frame:{yaw:0,pitch:22},state:'On the test centre road, Warren Road ahead.'},
        line:{pause:{kind:'stop',at:p(211.3,-284.8)},when:{actor:'warren-car',at:p(188.5,-280.6)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(211.3,-284.8)},when:{actor:'warren-car',at:p(242.5,-280.3)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Warren Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Warren Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Warren Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Warren Road from the right was close.'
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
              message:'The blue car had gone by and Warren Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'sheffield-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Normanby Road, right into Sheffield Street East',
      instruction:'Take the next road on the right, please.',
      instructAt:p(140.4,-13.1),
      starts:[{actor:'normanby-car',at:p(140.4,-13.1),delay:0}],
      endAt:p(131.9,90.9),
      // (And the crossroads at the end of Sheffield Street East, until the car has turned into Mulgrave Street South:
      // narrow streets with cars parked at the corner, no room to meet traffic.)
      quietUntil:p(-15.3,125.2),
      quiet:[{x:169,z:83,radius:20},{x:190,z:122,radius:14},{x:158,z:44,radius:14},{x:-16,z:116,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(156.2,36.4)},frame:{yaw:0,pitch:20},state:'On Normanby Road.'},
        centre:{pause:{kind:'stop',at:p(168.8,76.5)},when:{actor:'normanby-car',at:p(180.8,106.4)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Sheffield Street East.'},
        clear:{pause:{kind:'stop',at:p(168.8,76.5)},when:{actor:'normanby-car',at:p(158.9,56.9)},frame:{yaw:40,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming red car',
              message:'The red car was coming along Normanby Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming along Normanby Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Sheffield Street East',
              message:'Look into Sheffield Street East before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Sheffield Street East is clear, then turn: the red car had gone by.'
        }
      ]
    },
    {
      id:'mulgrave-pedestrian',
      title:'Pedestrian stepping out',
      where:'Mulgrave Street South, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-14.4,131.2),
      starts:[{actor:'mulgrave-pedestrian',at:p(-14.4,131.2),delay:0}],
      endAt:p(-2.7,210.3),
      // (And Berkeley Street as far as Burke Street, until the car is along it: cars parked at both kerbs, no room to
      // meet traffic.)
      quietUntil:p(-99.0,268.9),
      quiet:[{x:-5,z:186,radius:26},{x:-28,z:258,radius:24},{x:-72,z:265,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-11.2,149.8)},when:{actor:'mulgrave-pedestrian',at:p(-3.2,186.2)},frame:{yaw:0,pitch:28},
          state:'On Mulgrave Street South.'},
        held:{pause:{kind:'stop',at:p(-7.1,169.5)},when:{actor:'mulgrave-pedestrian',at:p(-10.2,186.9)},frame:{yaw:0,pitch:26},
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
      id:'parkinson-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Parkinson Avenue, left on to Frodingham Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-223.3,495.3),
      starts:[{actor:'frodingham-car',at:p(-207.1,492.7),delay:0}],
      endAt:p(-141.2,437.7),
      quiet:[{x:-132,z:483,radius:20},{x:-126,z:528,radius:16},{x:-177,z:488,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-169.5,486.9)},frame:{yaw:0,pitch:22},state:'On Parkinson Avenue, Frodingham Road ahead.'},
        line:{pause:{kind:'stop',at:p(-137.9,482.3)},when:{actor:'frodingham-car',at:p(-130.8,501.2)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-137.9,482.3)},when:{actor:'frodingham-car',at:p(-135.3,471.6)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Frodingham Road know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Frodingham Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming along Frodingham Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming along Frodingham Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and the signal crossing just along Frodingham Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and Frodingham Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the black car had gone by.'
        }
      ]
    },
    {
      id:'frodingham-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Frodingham Road, north of Berkeley Street',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-165.6,270.9),
      starts:[{actor:'cyclist',at:p(-168.0,256.2),delay:0}],
      endAt:p(-176.8,196.8),
      selfCancel:false,
      quiet:[{x:-175,z:207,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(-171.8,232.5)},frame:{yaw:-15,pitch:28},state:'On Frodingham Road.'},
        stopped:{pause:{kind:'stop',at:p(-176.8,196.8)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the junctions and the crossing.'}},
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
      id:'frodingham-move-off',
      turn:'right',
      title:'Moving off',
      where:'Frodingham Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-176.8,196.8),
      starts:[{actor:'cyclist',at:p(-168.0,256.2),delay:0}],
      endAt:p(-181.4,163.1),
      quiet:[{x:-175,z:207,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(-176.8,196.8)},when:{actor:'cyclist',at:p(-174.3,214.6)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-176.8,196.8)},when:{actor:'cyclist',at:p(-181.3,164.1)},frame:{yaw:-170,pitch:26},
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
      id:'frodingham-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Frodingham Road, the signal crossing by Old Crosby',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-225.5,-108.6),
      // (Set going from close in, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-231.1,-142.2),delay:0}],
      lights:p(-237.7,-191.0),
      endAt:p(-243.7,-215.1),
      quiet:[{x:-238,z:-191,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-231.1,-142.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing on Frodingham Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-238.0,-183.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-238.9,-191.6)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-238.0,-183.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-232.8,-192.7)},frame:{yaw:0,pitch:30},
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
      id:'warren-mini',
      title:'Mini-roundabout, ahead',
      where:'Old Crosby at the Normanby Road mini-roundabout, ahead on to Warren Road',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-0.1,-252.2),
      // (Set going as the direction is given: paced to come to the mini-roundabout as the car stops at the line.)
      starts:[{actor:'mini-car',at:p(-0.1,-252.2),delay:0}],
      endAt:p(100.9,-281.1),
      // The mini-roundabout, Normanby Road to the right, where the white car comes from, and Normanby Road to the
      // left, where it goes.
      quiet:[{x:80,z:-280,radius:16},{x:92,z:-256,radius:14},{x:65,z:-291,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(32.8,-266.7)},frame:{yaw:0,pitch:22},state:'On Old Crosby at 30 mph, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(60.7,-276.6)},when:{actor:'mini-car',at:p(85.8,-269.4)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(60.7,-276.6)},when:{actor:'mini-car',at:p(64.7,-290.6)},frame:{yaw:20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:NOT_TURNING},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:NOT_TURNING},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: you may have to give way to traffic from the right.'}}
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Normanby Road, on your right, was there first, going across in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Edging out put the car in the white car\'s way. Wait at the line until it has gone across.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Normanby Road, on your right, was there first, going across in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come up Normanby Road since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone on up Normanby Road and nothing else was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go ahead: the white car had gone on up Normanby Road.'
        }
      ]
    }
  ]
},BEFORE));
