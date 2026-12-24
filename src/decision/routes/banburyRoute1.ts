import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,FAIRWAY_CAR,MEWBURN_CAR,ONCOMING_CAR,RETURN_CAR,RING_CAR,STEPPING_PEDESTRIAN} from './banburyRoute1Paths';

/**
 * Banbury, Woodgreen Avenue and Park Road: eight challenges on a loop from the test centre on Mewburn Road: left out of the centre on to Mewburn Road, by Kingsway to Broughton Road, someone stepping out on Broughton Road, right at the Broughton Road roundabout on to Woodgreen Avenue, right at The Fairway roundabout, right into Park Road, pulling up and moving off on Deacon Way, and ahead at the Broughton Road roundabout into Queensway on the way back. Chosen from the map and the published evidence (content/packs/banbury/ROUTES.md). Scene banbury-route-1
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
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};
void HORN;void WRONG_LEFT;void WRONG_RIGHT;void NOT_TURNING;void PED_HORN;void RED_SLOW;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
  'centre-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(132.9,237.8)},when:{actor:'mewburn-car',at:p(121.7,262)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of the centre\'s way out, at the edge of Mewburn Road.'}},
  'broughton-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-119.2,244.9)},when:{actor:'ring-car',at:p(-143.9,237.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'fairway-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-143.4,-357)},when:{actor:'fairway-car',at:p(-117.5,-357.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'park-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(16.6,-441.3)},when:{actor:'oncoming-car',at:p(46.9,-457.1)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting to turn right into Park Road.'}},
  'woodgreen-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-157.2,232.7)},when:{actor:'return-car',at:p(-167.5,261.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}}
};

export const BANBURY_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'banbury-1',
  title:'Banbury: Woodgreen Avenue and Park Road',
  scene:'banbury-route-1',
  briefing:'Banbury, Woodgreen Avenue and Park Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:116,z:224,headingDeg:132.7},
  through:pts([[188,200],[282,129],[384,109],[403,66],[300,4],[96,2],[-23,126],[-237,141],[-271,-71],[-182,-290],[-87,-383],[-33,-410],[64,-346],[115,-278],[88,-143],[25,-140],[-39,-99],[-109,-51],[-189,-56],[-246,24],[-192,178],[-55,337],[32,364],[100,287],[115,223]]),
  shifts:[{from:p(414,51),to:p(406,27),left:-1},{from:p(-171,263),to:p(-174,244),left:-1.2},{from:p(-101,-401),to:p(-95,-390),left:-1.2},{from:p(22,-140),to:p(-6,-138),left:0.4},{from:p(-120,262),to:p(-116,281),left:-1.2},{from:p(-149.5,-52.9),to:p(-171.5,-52.9),left:.4}],
  actors:[
    {id:'mewburn-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(MEWBURN_CAR)},
    {id:'stepping-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(STEPPING_PEDESTRIAN)},
    {id:'ring-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(RING_CAR)},
    {id:'fairway-car',name:'silver car',colour:'#9ca3af',speed:8,path:pts(FAIRWAY_CAR)},
    {id:'oncoming-car',name:'green car',colour:'#15803d',speed:8,path:pts(ONCOMING_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#7c3aed',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'return-car',name:'grey car',colour:'#4b5563',speed:8,path:pts(RETURN_CAR)}
  ],
  challenges:[
    {
      id:'centre-emerge',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The test centre\'s way out, left on to Mewburn Road',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(118.7,224.1),
      starts:[{actor:'mewburn-car',at:p(118.7,224.1),delay:0}],
      endAt:p(160.7,222.3),
      quietUntil:p(400,26.4),
      quiet:[{x:139,z:241,radius:20},{x:119,z:265,radius:14},{x:157,z:226,radius:14},{x:182,z:205,radius:40},{x:234,z:166,radius:40},{x:286,z:128,radius:40},{x:342,z:148,radius:40},{x:384,z:106,radius:40},{x:416,z:50,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(117.3,222.7)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre, Mewburn Road ahead.'},
        line:{pause:{kind:'stop',at:p(132.9,237.8)},when:{actor:'mewburn-car',at:p(121.7,262)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(132.9,237.8)},when:{actor:'mewburn-car',at:p(156.6,225.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Mewburn Road know where you are going.'}},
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
              message:'Look right first: turning left, you join the near lane, and its traffic comes along Mewburn Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Mewburn Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Mewburn Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be crossing the end of the road, or overtaking towards you on Mewburn Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Mewburn Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Mewburn Road was clear.'
        }
      ]
    },
    {
      id:'broughton-pedestrian',
      title:'Pedestrian stepping out',
      where:'Broughton Road, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(234.9,-2.9),
      starts:[{actor:'stepping-pedestrian',at:p(234.9,-2.9),delay:0}],
      endAt:p(131,-5.1),
      quiet:[{x:171,z:-6,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(222.9,-3.7)},when:{actor:'stepping-pedestrian',at:p(171,-3.9)},panel:'right',frame:{yaw:0,pitch:28},
          state:'On Broughton Road.'},
        held:{pause:{kind:'stop',at:p(186.5,-5.7)},when:{actor:'stepping-pedestrian',at:p(171,-10.9)},frame:{yaw:0,pitch:26},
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
      id:'broughton-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Broughton Road at the Queensway roundabout, third exit, Woodgreen Avenue',
      instruction:'At the roundabout, turn right, the third exit, please.',
      instructAt:p(-47.3,162.3),
      starts:[{actor:'ring-car',at:p(-47.3,162.3),delay:0}],
      endAt:p(-130.4,278.4),
      quiet:[{x:-128,z:262,radius:9},{x:-150,z:236,radius:12},{x:-120,z:282,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-107.2,226.4)},frame:{yaw:0,pitch:22},state:'On Broughton Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-119.2,244.9)},when:{actor:'ring-car',at:p(-143.9,237.4)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-119.2,244.9)},when:{actor:'ring-car',at:p(-121,274.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Woodgreen Avenue, is past 12 o\'clock.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round the roundabout from Woodgreen Avenue, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Woodgreen Avenue, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off into Queensway and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off into Queensway. Keep the right signal on until you pass Broughton Road, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'fairway-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Woodgreen Avenue at The Fairway roundabout, third exit, Hilton Road',
      instruction:'At the roundabout, turn right, the third exit, please.',
      instructAt:p(-215.6,-237.1),
      starts:[{actor:'fairway-car',at:p(-215.6,-237.1),delay:0}],
      endAt:p(-142.2,-392),
      quietUntil:p(-51.3,-398.7),
      quiet:[{x:-140,z:-374,radius:9},{x:-97,z:-402,radius:9},{x:-155,z:-388,radius:8},{x:-66,z:-388,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-154,-337.7)},frame:{yaw:0,pitch:22},state:'On Woodgreen Avenue, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-143.4,-357)},when:{actor:'fairway-car',at:p(-117.5,-357.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-143.4,-357)},when:{actor:'fairway-car',at:p(-149.8,-386.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Hilton Road, is to the right, past Orchard Way ahead.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car coming round the roundabout from Orchard Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the silver car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car coming round from Orchard Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the silver car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone off along The Fairway and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the silver car had gone off along The Fairway. Keep the right signal on until you pass Orchard Way, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'park-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Hilton Road, right into Park Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-39.7,-406.9),
      starts:[{actor:'oncoming-car',at:p(-39.7,-406.9),delay:0}],
      endAt:p(39.8,-409.6),
      quietUntil:p(-65.5,-51.8),
      quiet:[{x:23,z:-440,radius:20},{x:57,z:-462,radius:26},{x:40,z:-409,radius:22},{x:35,z:-419,radius:20},{x:65,z:-342,radius:40},{x:109,z:-287,radius:40},{x:149,z:-236,radius:35},{x:7,z:-138,radius:35},{x:-37,z:-105,radius:35}],
      place:{
        approach:{pause:{kind:'moving',at:p(-17.7,-420.8)},frame:{yaw:0,pitch:20},state:'On Hilton Road at 20 mph.'},
        centre:{pause:{kind:'stop',at:p(16.6,-441.3)},when:{actor:'oncoming-car',at:p(46.9,-457.1)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Park Road.'},
        clear:{pause:{kind:'stop',at:p(16.6,-441.3)},when:{actor:'oncoming-car',at:p(37.9,-413.4)},frame:{yaw:-40,pitch:32},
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
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The green car coming along Hilton Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the green car coming along Hilton Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-right','mirror-interior'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Park Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had turned into Park Road ahead of you and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Park Road is clear to turn into, then go: the green car had turned into Park Road ahead of you.'
        }
      ]
    },
    {
      id:'deacon-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Deacon Way, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-123.6,-52.2),
      starts:[{actor:'cyclist',at:p(-123.6,-52.2),delay:0}],
      endAt:p(-171.5,-52.9),
      selfCancel:false,
      quiet:[{x:-172,z:-53,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(-149.5,-52.9)},frame:{yaw:-15,pitch:28},state:'On Deacon Way.'},
        stopped:{pause:{kind:'stop',at:p(-171.5,-52.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'deacon-move-off',
      turn:'right',
      title:'Moving off',
      where:'Deacon Way, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-171.5,-52.9),
      starts:[{actor:'cyclist',at:p(-123.6,-52.2),delay:0}],
      endAt:p(-204.4,-55.3),
      quiet:[{x:-172,z:-53,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(-171.5,-52.9)},when:{actor:'cyclist',at:p(-156.5,-54.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-171.5,-52.9)},when:{actor:'cyclist',at:p(-203.1,-55.2)},frame:{yaw:-170,pitch:26},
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
      id:'woodgreen-roundabout',
      title:'Roundabout, ahead',
      where:'Woodgreen Avenue at the Broughton Road roundabout, second exit, Queensway',
      instruction:'At the roundabout, follow the road ahead, the second exit, please.',
      instructAt:p(-202.1,159.5),
      starts:[{actor:'return-car',at:p(-211.1,142.8),delay:0}],
      endAt:p(-127.4,244.9),
      quietUntil:p(115.1,224.5),
      quiet:[{x:-152,z:246,radius:8},{x:-131,z:292,radius:9},{x:-120,z:232,radius:10},{x:20,z:379,radius:40},{x:60,z:330,radius:40},{x:105,z:282,radius:40},{x:126,z:235,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-168.7,214)},frame:{yaw:0,pitch:22},state:'On Woodgreen Avenue, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-157.2,232.7)},when:{actor:'return-car',at:p(-167.5,261.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-157.2,232.7)},when:{actor:'return-car',at:p(-132.7,239)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'no-mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:NOT_TURNING},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:NOT_TURNING}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror; no signal on the approach, going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming round the roundabout from Queensway, on your right, was close, crossing your way in. Give way to traffic from the right at a roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming round from Queensway, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone off along Broughton Road towards the town and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone off along Broughton Road. Signal left as you pass Broughton Road, the exit before yours.'
        }
      ]
    }
  ]
},BEFORE));
