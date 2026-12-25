import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BYPASS_CAR,CYCLIST,LONGACRES_CAR,MEADOW_CAR,PORTFIELD_CAR,RESORT_CAR,WESTHAMPNETT_CAR} from './chichesterRoute1Paths';

/**
 * Chichester, Portfield and Tangmere Road: eight challenges from the test centre at York House, City Fields Business
 * Park, Tangmere: right out of City Fields Way on to Meadow Way, the third exit at the Portfield Roundabout from the A27,
 * the first exit at the Resort Hotel roundabout, the second at the Westhampnett Road one, the third exit at the Portfield Roundabout from
 * Portfield Way, right out of Western Road on to Longacres Way, and pulling up and moving off on Shopwhyke Road. Chosen
 * from the map and the published evidence (content/packs/chichester/ROUTES.md). Scene chichester-route-1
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
const SPEED_UP={kind:'distractor' as const,id:'speed-up',action:'speed-up',fault:{level:'serious' as const,heading:'Junctions - approach speed',title:'Sped up into the roundabout',
  message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}};
void PED_HORN;void HORN;void WRONG_LEFT;void WRONG_RIGHT;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), taken at the line where the
 * junction and what is coming are both in view. */
const BEFORE:Record<string,BeforeMerge>={
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(1516.6,-765.1)},when:{actor:'meadow-car',at:p(1518.7,-785.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of City Fields Way, at the edge of Meadow Way.'}},
  'portfield-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1457.8,506.3)},when:{actor:'portfield-car',at:p(-1465.2,488.8)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Portfield Roundabout.'}},
  'resort-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1563.7,50.3)},when:{actor:'resort-car',at:p(-1547.6,39.4)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Resort Hotel roundabout.'}},
  'westhampnett-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1743.1,326.5)},when:{actor:'westhampnett-car',at:p(-1758.9,340.2)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Westhampnett Road roundabout.'}},
  'portfield-third-exit':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1544.3,485.6)},when:{actor:'bypass-car',at:p(-1544.4,508.3)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Portfield Roundabout, from Portfield Way.'}},
  'western-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1217.4,718.4)},when:{actor:'longacres-car',at:p(-1198.0,729.3)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Western Road, at the edge of Longacres Way.'}}
};

export const CHICHESTER_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'chichester-1',
  title:'Chichester: Portfield and Tangmere Road',
  scene:'chichester-route-1',
  briefing:'Chichester, Portfield and Tangmere Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:1613.06,z:-724.15,headingDeg:352.38},
  // Out of the car park on to City Fields Way, Meadow Way north, the A27 west from the Meadow Way roundabout to the Portfield Roundabout, north to the Resort Hotel roundabout, Westhampnett Road south, Portfield Way, the A27 south, Western Road, Longacres Way, Shopwhyke Road, Tangmere Road back through Tangmere, Meadow Way, City Fields Way, the way in and the aisle behind York House.
  through:pts([[1611,-759],[1515,-854],[1157,-943],[358,-746],[217,-660],[-1289,410],[-1540,240],[-1644,90],[-1714,226],[-1682,415],[-1480,600],[-1490,691],[-1339,735],[-1137,789],[-942,887],[533,360],[1162,-210],[1382,-481],[1492,-730],[1563,-735],[1520,-704]]),
  shifts:[{from:p(1611.2,-742.1),to:p(1594.3,-756.2),left:-1.2},{from:p(-1679.0,144.2),to:p(-1685.0,149.4),left:-0.8},{from:p(-830.4,857.3),to:p(-811.3,851.6),left:0.5}],
  actors:[
    {id:'meadow-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(MEADOW_CAR)},
    {id:'portfield-car',name:'grey car',colour:'#6b7280',speed:10,path:pts(PORTFIELD_CAR)},
    {id:'resort-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(RESORT_CAR)},
    {id:'westhampnett-car',name:'blue car',colour:'#1e3a8a',speed:7,path:pts(WESTHAMPNETT_CAR)},
    {id:'bypass-car',name:'green car',colour:'#16a34a',speed:10,path:pts(BYPASS_CAR)},
    {id:'longacres-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(LONGACRES_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The end of City Fields Way, right on to Meadow Way',
      instruction:'When you\'re ready, drive out of the test centre, and at the end of the road turn right, please.',
      instructAt:p(1613.1,-724.2),
      // (The start of the car's planned line; the car comes out of the car park on to City Fields Way and along to its end. Set going as the car moves off, so it comes down Meadow Way as the car reaches the end.)
      starts:[{actor:'meadow-car',at:p(1613.1,-724.2),delay:0}],
      endAt:p(1517.6,-799.6),
      quiet:[{x:1514,z:-767,radius:14},{x:1518,z:-800,radius:26},{x:1505,z:-742,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(1534.6,-759.3)},frame:{yaw:0,pitch:22},state:'Driving along City Fields Way to its end.'},
        line:{pause:{kind:'stop',at:p(1516.6,-765.1)},when:{actor:'meadow-car',at:p(1518.7,-785.4)},frame:{yaw:-70,pitch:28},state:'At the end of City Fields Way.'},
        clear:{pause:{kind:'stop',at:p(1516.6,-765.1)},when:{actor:'meadow-car',at:p(1504.5,-746.0)},frame:{yaw:-15,pitch:28},state:'Still at the end of City Fields Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Meadow Way know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Meadow Way, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Meadow Way from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming down Meadow Way from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Meadow Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Meadow Way was clear both ways.'
        }
      ]
    },
    {
      id:'portfield-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'The A27 (Arundel Road) at the Portfield Roundabout, third exit, north to the Resort Hotel roundabout',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-1292.5,414.3),
      // (Set going as the car comes along the A27, so it comes round whatever held the car up on the way.)
      starts:[{actor:'portfield-car',at:p(-1292.5,414.3),delay:0}],
      endAt:p(-1518.3,452.0),
      quiet:[{x:-1460,z:509,radius:14},{x:-1468,z:488,radius:18},{x:-1500,z:468,radius:22},{x:-1545,z:480,radius:20},{x:-1468,z:535,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1424.6,484.7)},frame:{yaw:0,pitch:22},state:'On the A27, the Portfield Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-1457.8,506.3)},when:{actor:'portfield-car',at:p(-1465.2,488.8)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-1457.8,506.3)},when:{actor:'portfield-car',at:p(-1464.8,529.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, north to the Resort Hotel roundabout, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, the A27 south: everyone round you would be misled.'}},
            SPEED_UP
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming round the Portfield Roundabout from Portfield Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming round from Portfield Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone off on to the A27 south and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone off on to the A27 south. Keep the right signal on until you pass Portfield Way, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'resort-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'The old bypass road at the Resort Hotel roundabout, first exit, on to Westhampnett Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-1535.4,189.4),
      // (Set going as the car comes up the old bypass road, so it comes round whatever held the car up.)
      starts:[{actor:'resort-car',at:p(-1535.4,189.4),delay:0}],
      endAt:p(-1614.8,57.1),
      quiet:[{x:-1565,z:48,radius:12},{x:-1548,z:30,radius:16},{x:-1530,z:10,radius:18},{x:-1588,z:38,radius:16},{x:-1612,z:55,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1551.7,72.6)},frame:{yaw:0,pitch:22},state:'On the old bypass road, the Resort Hotel roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-1563.7,50.3)},when:{actor:'resort-car',at:p(-1547.6,39.4)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-1563.7,50.3)},when:{actor:'resort-car',at:p(-1588.5,39.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Westhampnett Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            SPEED_UP
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Westhampnett Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round the roundabout from Stane Street, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Stane Street, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along Westhampnett Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off along Westhampnett Road, the way you are going.'
        }
      ]
    },
    {
      id:'westhampnett-roundabout',
      title:'Roundabout, ahead',
      where:'Westhampnett Road at its roundabout with Portfield Way, second exit, on to Portfield Way',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-1705.7,211.3),
      // (Set going as the car comes down Westhampnett Road past the crossing, so it comes round whatever held the car up.)
      starts:[{actor:'westhampnett-car',at:p(-1705.7,211.3),delay:0}],
      endAt:p(-1720.7,373.2),
      quiet:[{x:-1742,z:329,radius:10},{x:-1760,z:342,radius:12},{x:-1790,z:372,radius:16},{x:-1732,z:355,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1749.0,301.4)},frame:{yaw:0,pitch:22},state:'On Westhampnett Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-1743.1,326.5)},when:{actor:'westhampnett-car',at:p(-1758.9,340.2)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-1743.1,326.5)},when:{actor:'westhampnett-car',at:p(-1731.5,348.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the Sainsbury\'s entrance, the exit before yours.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past Portfield Way: everyone waiting at the other entries would be misled.'}},
            SPEED_UP
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead, the second exit, Portfield Way.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round the roundabout from Westhampnett Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from the city side of Westhampnett Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along Portfield Way and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off along Portfield Way, the way you are going.'
        }
      ]
    },
    {
      id:'portfield-third-exit',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Portfield Way at the Portfield Roundabout, third exit, on to the A27 south',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-1623.7,458.4),
      // (Set going as the car leaves the Westhampnett Road roundabout, so it comes round whatever held the car up; no Skip ahead over this short stretch.)
      starts:[{actor:'bypass-car',at:p(-1717.5,378.3),delay:0}],
      endAt:p(-1467.9,548.5),
      quiet:[{x:-1541,z:484,radius:12},{x:-1532,z:505,radius:16},{x:-1520,z:535,radius:18},{x:-1495,z:560,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1566.5,487.7)},frame:{yaw:0,pitch:22},state:'On Portfield Way, the Portfield Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-1544.3,485.6)},when:{actor:'bypass-car',at:p(-1544.4,508.3)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-1544.3,485.6)},when:{actor:'bypass-car',at:p(-1526.7,469.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, the A27 south, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, north to the Resort Hotel roundabout: everyone round you would be misled.'}},
            SPEED_UP
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit, the A27 south, is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the Portfield Roundabout from the A27 south, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from the A27 south, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off north and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off north to the Resort Hotel roundabout. Keep the right signal on until you pass the A27 east, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'western-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Western Road, right on to Longacres Way',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-1450.6,705.2),
      // (Set going as the car comes off the A27 into Western Road, so it is there whatever traffic held the car up.)
      starts:[{actor:'longacres-car',at:p(-1450.6,705.2),delay:0}],
      endAt:p(-1179.8,738.6),
      quiet:[{x:-1468,z:703,radius:22},{x:-1214,z:719,radius:14},{x:-1196,z:732,radius:24},{x:-1222,z:697,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1251.5,729.0)},frame:{yaw:0,pitch:22},state:'Approaching the end of Western Road.'},
        line:{pause:{kind:'stop',at:p(-1217.4,718.4)},when:{actor:'longacres-car',at:p(-1198.0,729.3)},frame:{yaw:-70,pitch:28},state:'At the end of Western Road.'},
        clear:{pause:{kind:'stop',at:p(-1217.4,718.4)},when:{actor:'longacres-car',at:p(-1221.6,696.3)},frame:{yaw:-15,pitch:28},state:'Still at the end of Western Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Longacres Way know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Longacres Way, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car coming up Longacres Way from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the silver car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car coming up Longacres Way from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the silver car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and Longacres Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the silver car had gone by and Longacres Way was clear both ways.'
        }
      ]
    },
    {
      id:'shopwhyke-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Shopwhyke Road, past Eider Drive',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-987.7,896.2),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      selfCancel:false,
      endAt:p(-813.2,852.2),
      quiet:[{x:-813,z:852,radius:34},{x:-856,z:865,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-839.1,859.9)},frame:{yaw:-15,pitch:28},state:'On Shopwhyke Road, past Eider Drive.'},
        stopped:{pause:{kind:'stop',at:p(-813.2,852.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of Eider Drive and Coach Road.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of a side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of junctions; mirrors, then signal left.'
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
      id:'shopwhyke-move-off',
      turn:'right',
      title:'Moving off',
      where:'Shopwhyke Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-813.2,852.2),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-813.2,852.2),delay:0}],
      endAt:p(-790.3,844.9),
      quiet:[{x:-813,z:852,radius:40},{x:-856,z:865,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-813.2,852.2)},when:{actor:'cyclist',at:p(-828.6,860.1)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-813.2,852.2)},when:{actor:'cyclist',at:p(-796.0,850.1)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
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
              message:'The cyclist had gone by, on along Shopwhyke Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    }
  ]
},BEFORE));
