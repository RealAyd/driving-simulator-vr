import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {FIELDS_CAR,JAMES_CAR,MEADOW_CAR,OVING_CAR,PORTFIELD_CAR,RING_CAR} from './chichesterRoute2Paths';

/**
 * Chichester, Westhampnett Road and Oving Road: eight challenges from the test centre at York House, City Fields
 * Business Park, Tangmere: left out of City Fields Way on to Meadow Way, the signal crossing on Longacres Way, the second
 * exit at the Portfield Roundabout, left at the St James' Road and Oving Road mini-roundabouts, left at the A27 lights
 * over a crossing, the third exit at the Meadow Way roundabout, and right into the test centre. Chosen from the map and
 * the published evidence (content/packs/chichester/ROUTES.md). Scene chichester-route-2 (OpenStreetMap). A practice
 * route, not a confirmed test route.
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
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(1833.4,-876.3)},when:{actor:'meadow-car',at:p(1835.4,-898.8)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of City Fields Way, at the edge of Meadow Way.'}},
  'longacres-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-900.9,595.6)},lights:'red',when:{actor:'longacres-pedestrian',at:p(-912.3,562)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Longacres Way, the crossing just ahead, at red.'}},
  'portfield-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1138.5,397.4)},when:{actor:'portfield-car',at:p(-1149.6,375.9)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Portfield Roundabout.'}},
  'st-james-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1788.0,493.2)},when:{actor:'james-car',at:p(-1814.3,506.2)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the St James\' Road mini-roundabout.'}},
  'oving-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1657.4,942.5)},when:{actor:'oving-car',at:p(-1667.7,951.8)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the Oving Road mini-roundabout.'}},
  'oving-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-1228.6,861.6)},lights:'red',when:{actor:'oving-pedestrian',at:p(-1200.1,856.2)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Oving Road, the A27 lights just ahead, at red.'}},
  'meadow-way-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(1789.9,-1095.9)},when:{actor:'ring-car',at:p(1803.4,-1075.8)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Meadow Way roundabout.'}},
  'centre-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(1871.1,-869.1)},when:{actor:'fields-car',at:p(1897.0,-867.3)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on City Fields Way to turn right into the test centre.'}}
};

export const CHICHESTER_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'chichester-2',
  title:'Chichester: Westhampnett Road and Oving Road',
  scene:'chichester-route-2',
  briefing:'Chichester, Westhampnett Road and Oving Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:1929.4,z:-835.47,headingDeg:352.38},
  // Out of the car park on to City Fields Way, Meadow Way south, Tangmere Road through Tangmere and south-west, Shopwhyke Road, Longacres Way north, the A27 west to the Portfield Roundabout, Portfield Way, Westhampnett Road south-west, St James' Road, Oving Road, the A27 north from the Oving Road lights, the A27 east to the Meadow Way roundabout, Meadow Way, City Fields Way, the way in and the aisle behind York House.
  through:pts([[1927,-870],[1856,-875],[1750,-718],[1478,-321],[849,249],[-625,776],[-821,678],[-770,366],[-678,153],[-973,299],[-1365,304],[-1606,361],[-1743,730],[-1437,875],[-1201,856],[-1193,463],[-229,-47],[550,-798],[729,-898],[1730,-1090],[1835,-906],[1856,-875],[1879,-846],[1836,-815]]),
  shifts:[{from:p(1927.6,-853.4),to:p(1910.6,-867.6),left:-1.2},
    // (Clear of the bollard at the roundabout.)
    {from:p(-1521,293),to:p(-1525,294.7),left:-.3}],
  // Shopwhyke Road's junction by Longacres Way: cars coming out met nose to nose there and held the learner 47 s (pattern 14).
  clear:[{x:-755,z:792,radius:22,from:p(-480,745),to:p(-768,775)}],
  actors:[
    {id:'meadow-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(MEADOW_CAR)},
    {id:'longacres-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-917.9,563.2],[-916.1,562.9],[-914.0,562.4],[-911.1,561.8],[-908.9,561.4],[-907.1,561.0],[-905.2,560.6]])},
    {id:'portfield-car',name:'grey car',colour:'#6b7280',speed:10,path:pts(PORTFIELD_CAR)},
    {id:'james-car',name:'orange car',colour:'#ea580c',speed:7,path:pts(JAMES_CAR)},
    {id:'oving-car',name:'black car',colour:'#1f2328',speed:7,path:pts(OVING_CAR)},
    {id:'oving-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-1198.9,858.4],[-1199.3,857.2],[-1202.6,852.9],[-1202.6,849.5]])},
    {id:'ring-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(RING_CAR)},
    {id:'fields-car',name:'silver car',colour:'#9ca3af',speed:8,path:pts(FIELDS_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The end of City Fields Way, left on to Meadow Way',
      instruction:'When you\'re ready, drive out of the test centre, and at the end of the road turn left, please.',
      instructAt:p(1929.4,-835.5),
      // (The start of the car's planned line; the car comes out of the car park on to City Fields Way and along to its end. Set going as the car moves off, so it comes down Meadow Way as the car reaches the end.)
      starts:[{actor:'meadow-car',at:p(1929.4,-835.5),delay:0}],
      endAt:p(1817.1,-851.1),
      quiet:[{x:1831,z:-878,radius:14},{x:1835,z:-910,radius:26},{x:1822,z:-850,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(1851.0,-870.6)},frame:{yaw:0,pitch:22},state:'Driving along City Fields Way to its end.'},
        line:{pause:{kind:'stop',at:p(1833.4,-876.3)},when:{actor:'meadow-car',at:p(1835.4,-898.8)},frame:{yaw:-70,pitch:28},state:'At the end of City Fields Way.'},
        clear:{pause:{kind:'stop',at:p(1833.4,-876.3)},when:{actor:'meadow-car',at:p(1820.9,-857.4)},frame:{yaw:-15,pitch:28},state:'Still at the end of City Fields Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Meadow Way know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Meadow Way, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Meadow Way from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming down Meadow Way from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming the other way along Meadow Way, and anyone crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Meadow Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Meadow Way was clear.'
        }
      ]
    },
    {
      id:'longacres-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Longacres Way, the signal crossing at Western Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-814.9,692.2),
      // (Set going as the car comes up Longacres Way, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'longacres-pedestrian',at:p(-814.9,692.2),delay:0}],
      lights:p(-911.6,565.3),
      endAt:p(-916.5,540.0),
      quiet:[{x:-913,z:562,radius:16},{x:-900,z:597,radius:18},{x:-917,z:520,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-898.2,602.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing\'s lights.'},
        line:{pause:{kind:'stop',at:p(-910.1,570.3)},lights:'red',when:{actor:'longacres-pedestrian',at:p(-914.0,562.4)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-910.1,570.3)},lights:'red',when:{actor:'longacres-pedestrian',at:p(-907.1,561.0)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
          explain:'Interior mirror, then slow down: the lights were red, with someone crossing.'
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
      id:'portfield-roundabout',
      title:'Roundabout, ahead',
      where:'The A27 (Arundel Road) at the Portfield Roundabout, second exit, on to Portfield Way',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-983.0,307.3),
      // (Set going as the car comes along the A27, so it comes round whatever held the car up on the way.)
      starts:[{actor:'portfield-car',at:p(-983.0,307.3),delay:0}],
      endAt:p(-1269.6,384.7),
      quiet:[{x:-1143,z:398,radius:14},{x:-1152,z:377,radius:18},{x:-1185,z:357,radius:22},{x:-1228,z:370,radius:20},{x:-1152,z:425,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1111.1,374.7)},frame:{yaw:0,pitch:22},state:'On the A27, the Portfield Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-1138.5,397.4)},when:{actor:'portfield-car',at:p(-1149.6,375.9)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-1138.5,397.4)},when:{actor:'portfield-car',at:p(-1148.7,418.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going past 12 o\'clock: Portfield Way, the second exit, is before it.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - timed',title:'Signal left too early',
              message:'Signal left once you pass the exit before yours, the A27 south, not on the way in.'}},
            SPEED_UP
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror, no signal on the way in: the second exit, Portfield Way, is before 12 o\'clock.'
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
          explain:'Look right again, then go: the grey car had gone off on to the A27 south. Signal left once you pass the A27 south, the exit before yours.'
        }
      ]
    },
    {
      id:'st-james-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Westhampnett Road at the St James\' Road mini-roundabout, left into St James\' Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-1625.2,377.1),
      // (Set going as the car comes along Westhampnett Road past the crossing, so it comes whatever held the car up.)
      starts:[{actor:'james-car',at:p(-1625.2,377.1),delay:0}],
      endAt:p(-1779.0,531.3),
      quiet:[{x:-1798,z:501,radius:16},{x:-1825,z:520,radius:22},{x:-1785,z:540,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1764.0,475.2)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-1788.0,493.2)},when:{actor:'james-car',at:p(-1814.3,506.2)},frame:{yaw:-40,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-1788.0,493.2)},when:{actor:'james-car',at:p(-1785.8,516.2)},frame:{yaw:10,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to turn left at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for St James\' Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming the other way along Westhampnett Road was already turning right into St James\' Road, across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming the other way was turning right into St James\' Road, across your way.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone on down St James\' Road and nothing more was coming from the right: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the orange car had gone on down St James\' Road.'
        }
      ]
    },
    {
      id:'oving-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'St James\' Road at the Florence Road and Oving Road mini-roundabout, left on to Oving Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-1722.2,778.5),
      // (Set going as the car comes down St James' Road, so it comes whatever held the car up.)
      starts:[{actor:'oving-car',at:p(-1722.2,778.5),delay:0}],
      endAt:p(-1630.3,940.8),
      quiet:[{x:-1655,z:952,radius:16},{x:-1690,z:958,radius:22},{x:-1625,z:945,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1665.2,917.2)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-1657.4,942.5)},when:{actor:'oving-car',at:p(-1667.7,951.8)},frame:{yaw:-40,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-1657.4,942.5)},when:{actor:'oving-car',at:p(-1646.4,947.0)},frame:{yaw:10,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to turn left at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for Oving Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming along Oving Road from the right was going straight over the mini-roundabout, across your way and into the road you are turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming along Oving Road from the right was coming over the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on along Oving Road and nothing more was coming from the right: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on along Oving Road ahead of you.'
        }
      ]
    },
    {
      id:'oving-lights',
      turn:'left',
      title:'Traffic lights, left turn, someone crossing',
      where:'Oving Road at the A27 lights, left on to the A27 north',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-1402.9,864.5),
      // (Set going as the car comes along Oving Road, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'oving-pedestrian',at:p(-1402.9,864.5),delay:0}],
      lights:p(-1201.0,856.6),
      endAt:p(-1202.0,812.5),
      quiet:[{x:-1200,z:854,radius:16},{x:-1234,z:861,radius:18},{x:-1202,z:808,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1238.6,861.0)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the A27 lights on Oving Road.'},
        line:{pause:{kind:'stop',at:p(-1204.0,860.5)},lights:'red',when:{actor:'oving-pedestrian',at:p(-1200.1,856.2)},frame:{yaw:0,pitch:30},state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-1204.0,860.5)},lights:'red',when:{actor:'oving-pedestrian',at:p(-1202.6,851.8)},frame:{yaw:0,pitch:30},state:'Still at the lights.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the drivers behind and the people crossing know where you are going.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at the A27 were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping out to cross. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, with someone crossing.'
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
          buttons:['look-right','look-left','mirror-interior','mirror-left','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Look both ways for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways, then go: the lights were green and the pedestrian was across. The left signal stays on until you are round on to the A27.'
        }
      ]
    },
    {
      id:'meadow-way-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'The A27 at the Meadow Way roundabout, third exit, into Meadow Way',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(1578.0,-1077.1),
      // (Set going as the car comes along the A27, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(1578.0,-1077.1),delay:0}],
      endAt:p(1836.4,-1070.6),
      quiet:[{x:1792,z:-1099,radius:14},{x:1800,z:-1075,radius:18},{x:1826,z:-1060,radius:20},{x:1850,z:-1090,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(1757.6,-1089.7)},frame:{yaw:0,pitch:22},state:'On the A27, the Meadow Way roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(1789.9,-1095.9)},when:{actor:'ring-car',at:p(1803.4,-1075.8)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(1789.9,-1095.9)},when:{actor:'ring-car',at:p(1807.8,-1116.0)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Meadow Way, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, The Street: everyone round you would be misled.'}},
            SPEED_UP
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit, Meadow Way, is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round the roundabout from Meadow Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Meadow Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off towards The Street and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone round ahead of you. Keep the right signal on until you pass the A27 east, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'centre-right',
      turn:'right',
      title:'Right turn into the test centre',
      where:'City Fields Way, right into the test centre',
      instruction:'Take the next road on the left, please. Turn right into the test centre, please.',
      instructAt:p(1835.3,-955.4),
      // (Set going as the car turns into City Fields Way, so it is there whatever held the car up.)
      starts:[{actor:'fields-car',at:p(1835.7,-901.1),delay:0}],
      endAt:p(1881.1,-841.2),
      quiet:[{x:1871,z:-869,radius:18},{x:1915,z:-873,radius:26},{x:1841,z:-877,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(1854.4,-871.2)},frame:{yaw:0,pitch:20},state:'On City Fields Way, the test centre ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(1871.1,-869.1)},when:{actor:'fields-car',at:p(1897.0,-867.3)},frame:{yaw:0,pitch:32},state:'Waiting on City Fields Way to turn right into the test centre.'},
        clear:{pause:{kind:'stop',at:p(1871.1,-869.1)},when:{actor:'fields-car',at:p(1857.2,-869.3)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn right.'}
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
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The silver car coming along City Fields Way towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along City Fields Way towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the test centre',
              message:'Before you turn, look into the test centre (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming along City Fields Way: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into the test centre\'s way in, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
