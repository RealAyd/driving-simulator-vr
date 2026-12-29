import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BRIDPORT_CROSSING_PEDESTRIAN,BRIDPORT_RIGHT_CAR,MIDDLE_FARM_ROUNDABOUT_CAR,PEVERELL_CYCLIST,PEVERELL_ROUNDABOUT_CAR,WHITFIELD_LEFT_CAR,WINDSOR_RIGHT_CAR} from './dorchesterRoute1Paths';

/**
 * Dorchester, Bridport Road and Damers Road: eight challenges on a loop from the test centre on Peverell Avenue West: left at the Peverell Avenue West roundabout, the Bridport Road signal crossing, right into Windsor Road across oncoming traffic, right out of Gloucester Road, left out of Wessex Road, right at the Middle Farm Way roundabout, and pulling up and moving off on Peverell Avenue East. Chosen from the map and the published evidence (content/packs/dorchester/ROUTES.md).
 * Scene dorchester-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
  'peverell-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(25.6,85.8)},when:{actor:'peverell-roundabout-car',at:p(0.8,99.1)},frame:{yaw:-75,pitch:26,shift:0},
    state:'At the give way line of the roundabout.'}},
  'bridport-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(977.4,86.7)},lights:'red',panel:'right',when:{actor:'bridport-crossing-pedestrian',at:p(1018,84.1)},frame:{yaw:0,pitch:44,shift:4},
    state:'On Bridport Road, the crossing just ahead.'}},
  'windsor-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(1372.5,108.1)},when:{actor:'windsor-right-car',at:p(1422.6,125.3)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Damers Road to turn right into Windsor Road.'}},
  'bridport-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(1455.7,-2.5)},when:{actor:'bridport-right-car',at:p(1512.8,-25.5)},frame:{yaw:-75,pitch:26,shift:0},
    state:'At the end of Gloucester Road, at the edge of Bridport Road.'}},
  'whitfield-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(1037.9,-0.4)},when:{actor:'whitfield-left-car',at:p(1027.3,-33.8)},frame:{yaw:-75,pitch:26,shift:0},
    state:'At the end of Wessex Road, at the edge of Whitfield Road.'}},
  'middle-farm-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(871.2,99.7)},when:{actor:'middle-farm-roundabout-car',at:p(849.4,57.3)},frame:{yaw:-75,pitch:26,shift:0},
    state:'At the give way line of the roundabout.'}}
};

export const DORCHESTER_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'dorchester-1',
  title:'Dorchester: Bridport Road and Damers Road',
  scene:'dorchester-route-1',
  briefing:'Dorchester, Bridport Road and Damers Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:15.1,z:7.4,headingDeg:205},
  through:pts([[8.6,36.8],[23.5,78.9],[127.5,104.2],[264,99.5],[386.3,95.2],[525.8,96.6],[651.5,91.9],[767.2,92],[903.5,82.5],[1073.9,82.7],[1273.6,94.4],[1362.7,199.8],[1384.5,294.7],[1434.7,216.6],[1467,64.3],[1488,-19.4],[1493.1,-80.3],[1386.8,-99.4],[1245.8,-54.5],[1104.8,-9.4],[1035.5,41.7],[1010.9,87.4],[903.3,98.3],[804,17.6],[691,-59],[577.2,-134.5],[460.5,-199.9],[305.2,-197.9],[150,-120],[-16,-24]]),
  // (Lydgate Street and Chetcombe Street at Bridport Road, where cars from both sides stood nose to nose before the learner came.)
  clear:[{x:246,z:100,radius:18,from:p(45,96),to:p(296,98)}],
  shifts:[{from:p(544.4,-154.8),to:p(523.9,-169.1),left:0.5}],
  actors:[
    {id:'peverell-roundabout-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(PEVERELL_ROUNDABOUT_CAR)},
    {id:'bridport-crossing-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(BRIDPORT_CROSSING_PEDESTRIAN)},
    {id:'windsor-right-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(WINDSOR_RIGHT_CAR)},
    {id:'bridport-right-car',name:'black car',colour:'#1f2328',speed:10,path:pts(BRIDPORT_RIGHT_CAR)},
    {id:'whitfield-left-car',name:'green car',colour:'#15803d',speed:10,path:pts(WHITFIELD_LEFT_CAR)},
    {id:'middle-farm-roundabout-car',name:'orange car',colour:'#c2410c',speed:8,path:pts(MIDDLE_FARM_ROUNDABOUT_CAR)},
    {id:'peverell-cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(PEVERELL_CYCLIST)}
  ],
  challenges:[
    {
      id:'peverell-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Peverell Avenue West at the Bridport Road roundabout, left on to Bridport Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(11.2,18.7),
      starts:[{actor:'peverell-roundabout-car',at:p(14.5,8.6),delay:0}],
      endAt:p(57.3,103.6),
      quiet:[{x:-5,z:100,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(14.6,54.8)},frame:{yaw:0,pitch:22},state:'On Peverell Avenue West, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(25.6,85.8)},when:{actor:'peverell-roundabout-car',at:p(0.8,99.1)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(25.6,85.8)},when:{actor:'peverell-roundabout-car',at:p(45.3,100.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach: you are taking the first exit.'}},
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Edging out put the car in the white car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'bridport-crossing',
      title:'Pedestrian crossing',
      where:'Bridport Road, second exit at the St John Way roundabout, the signal crossing past it',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(893.0,82.8),
      starts:[{actor:'bridport-crossing-pedestrian',at:p(949.7,77.0),delay:0}],
      lights:p(1015.5,85.6),
      endAt:p(1052.1,81.8),
      quiet:[{x:1018,z:87,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(977.4,86.7)},lights:'red',frame:{yaw:0,pitch:24},state:'On Bridport Road, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(1010.1,85.8)},lights:'red',when:{actor:'bridport-crossing-pedestrian',at:p(1018.2,85.8)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(1010.1,85.8)},lights:'red',when:{actor:'bridport-crossing-pedestrian',at:p(1018.7,90.5)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
      id:'windsor-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Damers Road, right into Windsor Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(1308.7,96.0),
      starts:[{actor:'windsor-right-car',at:p(1308.7,96.0),delay:0}],
      endAt:p(1377.0,138.2),
      quiet:[{x:1383,z:110,radius:20},{x:1427,z:127,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(1340.4,100.8)},frame:{yaw:0,pitch:20},state:'On Damers Road.'},
        centre:{pause:{kind:'stop',at:p(1372.5,108.1)},when:{actor:'windsor-right-car',at:p(1422.6,125.3)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Windsor Road.'},
        clear:{pause:{kind:'stop',at:p(1372.5,108.1)},when:{actor:'windsor-right-car',at:p(1370.1,110.9)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming blue car',
              message:'The blue car was coming along Damers Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the blue car coming along Damers Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Windsor Road',
              message:'Look into Windsor Road before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Windsor Road is clear, then turn: the blue car had gone by.'
        }
      ]
    },
    {
      id:'bridport-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Gloucester Road, right on to Bridport Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(1467.0,61.5),
      starts:[{actor:'bridport-right-car',at:p(1467.0,61.5),delay:0}],
      endAt:p(1480.2,-18.7),
      quiet:[{x:1454,z:-11,radius:20},{x:1517,z:-28,radius:14},{x:1470,z:120,radius:22},{x:1490,z:-85,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(1461.5,30.0)},frame:{yaw:0,pitch:22},state:'On Gloucester Road, Bridport Road ahead.'},
        line:{pause:{kind:'stop',at:p(1455.7,-2.5)},when:{actor:'bridport-right-car',at:p(1512.8,-25.5)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(1455.7,-2.5)},when:{actor:'bridport-right-car',at:p(1445.1,-4.2)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Bridport Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Bridport Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming along Bridport Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming along Bridport Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and Bridport Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the black car had gone by.'
        }
      ]
    },
    {
      id:'whitfield-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Wessex Road, left on to Whitfield Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(1128.8,-17.6),
      // (Not sooner: it came to its place long before the car, and stood there in the road.)
      starts:[{actor:'whitfield-left-car',at:p(1078,-4.7),delay:0}],
      endAt:p(1035.3,24.3),
      quiet:[{x:1033,z:-1,radius:20},{x:1027,z:-39,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(1070.5,-4.6)},frame:{yaw:0,pitch:22},state:'On Wessex Road, Whitfield Road ahead.'},
        line:{pause:{kind:'stop',at:p(1037.9,-0.4)},when:{actor:'whitfield-left-car',at:p(1027.3,-33.8)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(1037.9,-0.4)},when:{actor:'whitfield-left-car',at:p(1034.7,28.8)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Whitfield Road know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Whitfield Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming along Whitfield Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming along Whitfield Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone by and Whitfield Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the green car had gone by.'
        }
      ]
    },
    {
      id:'middle-farm-roundabout',
      turn:'right',
      title:'Roundabout, turn right (third exit)',
      where:'Bridport Road at the Middle Farm Way roundabout, right on to Peverell Avenue East',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(915.7,98.0),
      starts:[{actor:'middle-farm-roundabout-car',at:p(915.7,98.0),delay:0}],
      endAt:p(849.9,60.0),
      quiet:[{x:837,z:40,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(904.1,98.1)},frame:{yaw:0,pitch:22},state:'On Bridport Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(871.2,99.7)},when:{actor:'middle-farm-roundabout-car',at:p(849.4,57.3)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(871.2,99.7)},when:{actor:'middle-farm-roundabout-car',at:p(857.9,107.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'Edging out put the car in the orange car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the orange car had gone by.'
        }
      ]
    },
    {
      id:'peverell-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Peverell Avenue East, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(606.6,-112.8),
      starts:[{actor:'peverell-cyclist',at:p(606.6,-112.8),delay:0}],
      endAt:p(523.6,-168.7),
      selfCancel:false,
      quiet:[{x:537,z:-160,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(544.2,-154.4)},frame:{yaw:-15,pitch:28},state:'On Peverell Avenue East.'},
        stopped:{pause:{kind:'stop',at:p(523.6,-168.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'peverell-move-off',
      turn:'right',
      title:'Moving off',
      where:'Peverell Avenue East, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(523.6,-168.7),
      starts:[{actor:'peverell-cyclist',at:p(523.6,-168.7),delay:0}],
      endAt:p(495.2,-189.0),
      quiet:[{x:537,z:-160,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(523.6,-168.7)},when:{actor:'peverell-cyclist',at:p(538.2,-160.0)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(523.6,-168.7)},when:{actor:'peverell-cyclist',at:p(497.0,-187.8)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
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
    }
  ]
},BEFORE));
