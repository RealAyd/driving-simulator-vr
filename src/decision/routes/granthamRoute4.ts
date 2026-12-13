import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {COLD_HARBOUR_CAR,CYCLIST,MINI_CAR,RING_CAR,SIGNAL_CAR} from './granthamRoute4Paths';

/**
 * Grantham (Somerby) route 4, Harrowby Lane and High Dike: eight challenges from the test centre on Somerby Hill, down
 * Somerby Hill and Bridge End Road, up Harrowby Road, ahead at the Sandon Road lights, Sandon Road, Gorse Rise, Hill
 * Avenue and Signal Road, right out of Signal Road on to Harrowby Lane, ahead at the New Beacon Road mini-roundabout,
 * Harrowby Lane's zebra, pulling up and moving off on Harrowby Lane, east to High Dike, right out of High Dike on to the
 * A52 at Cold Harbour, and the Somerby Roundabout's fourth exit back on to Somerby Hill and the test centre. Chosen from
 * the map and the published evidence (content/packs/grantham-somerby/ROUTES.md). Scene grantham-somerby-route-4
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

const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  'sandon-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-1761.2,-419.8)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Harrowby Road at 30 mph, the Sandon Road lights ahead. They are red.'}},
  // (At the line: the houses on the corners hide Harrowby Lane to the right until there.)
  'signal-road-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1426.6,-1331.4)},when:{actor:'signal-car',at:p(-1399.7,-1323.8)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Signal Road.'}},
  'new-beacon-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1118.9,-1295.1)},when:{actor:'mini-car',at:p(-1114.3,-1279.3)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'harrowby-lane-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-933.9,-1317.8)},when:{actor:'zebra-pedestrian',at:p(-874.1,-1335.8)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Harrowby Lane, the zebra crossing just ahead.'}},
  'cold-harbour-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(1307.6,564.7)},when:{actor:'cold-harbour-car',at:p(1290.1,594)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of High Dike, at Cold Harbour.'}},
  'somerby-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(997.6,1291.4)},when:{actor:'ring-car',at:p(973,1289.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Somerby Roundabout.'}}
};

export const GRANTHAM_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'grantham-somerby-4',
  title:'Grantham (Somerby): Harrowby Lane and High Dike',
  scene:'grantham-somerby-route-4',
  briefing:'Grantham (Somerby), Harrowby Lane and High Dike: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-331.4,z:842.4,headingDeg:178},
  // The airfield's road and the old main gate, Somerby Hill, Bridge End Road, Harrowby Road, the Sandon Road lights,
  // Sandon Road, Gorse Rise, Hill Avenue, Signal Road, Harrowby Lane and its New Beacon Road mini-roundabout, High Dike,
  // the A52 at Cold Harbour, the Somerby Roundabout, Somerby Hill and back through the gate (as routes 1 to 3).
  through:pts([[-319,987],[-1270,604],[-1686,-2],[-1763,-700],[-1440,-1342],[-1103,-1287],[-651,-1339],[705,-770],[1600,-971],[1827,-809],[1590,-183],[1138,945],[472,1195],[-331.5,882.3]]),
  // Kept 0.25 m left on Signal Road past Hill Avenue (narrow; the line ran on its mapped centre, close to traffic waiting
  // the other way). Pulled in to the kerb on Harrowby Lane.
  shifts:[{from:p(-1534.5,-1012),to:p(-1531,-1032),left:.25},{from:p(46.5,-982.6),to:p(76.8,-956.4),left:.5}],
  actors:[
    {id:'signal-car',name:'blue car',colour:'#2563eb',speed:9,path:pts(SIGNAL_CAR)},
    {id:'mini-car',name:'green car',colour:'#15803d',speed:7,path:pts(MINI_CAR)},
    // Waiting at the Harrowby Lane zebra on the left, then across in front of the car.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-874.5,-1337.3],[-871.7,-1325.7]])},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'cold-harbour-car',name:'white car',colour:'#e5e7eb',speed:13,path:pts(COLD_HARBOUR_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(RING_CAR)}
  ],
  challenges:[
    {
      id:'sandon-lights',
      title:'Traffic lights, ahead',
      where:'Harrowby Road at the Sandon Road lights, ahead on to Sandon Road',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(-1771.4,-323.4),
      starts:[],
      // (The whole set held green: its other stop lines lie on the car's way across.)
      lights:p(-1748.4,-471.3),lightsAll:true,
      endAt:p(-1752.4,-538.2),
      // The junction, Beacon Lane to the right, Sandon Road ahead, and Harrowby Road on the way to it (narrow there: a car
      // ahead of the learner met one coming the other way, and the two stood nose to nose).
      quiet:[{x:-1752,z:-482,radius:22},{x:-1773,z:-400,radius:20},{x:-1722,z:-482,radius:14},{x:-1754,z:-525,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1761.2,-419.8)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Sandon Road lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-1750.1,-462.2)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-1750.1,-462.2)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red. Speeding up to get through puts anyone on its crossing, and the traffic from Beacon Lane, at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on to Sandon Road: a left signal misleads the drivers round you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on to Sandon Road: a right signal says you are turning into Beacon Lane.'}}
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
              message:'Green means go only if the way is clear. Look right into Beacon Lane and left for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right into Beacon Lane and left, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'signal-road-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Signal Road, right on to Harrowby Lane',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-1468.5,-1205.2),
      // (Set going as the direction is given, so it is there whatever held the car up on the way.)
      starts:[{actor:'signal-car',at:p(-1468.5,-1205.2),delay:0}],
      endAt:p(-1375.1,-1317.0),
      // The junction, Harrowby Lane to the right (east), where the blue car comes from, and to the left.
      quiet:[{x:-1424,z:-1338,radius:14},{x:-1395,z:-1324,radius:16},{x:-1455,z:-1346,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1437.1,-1300.1)},frame:{yaw:0,pitch:22},state:'Approaching the end of Signal Road at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-1426.6,-1331.4)},when:{actor:'signal-car',at:p(-1399.7,-1323.8)},frame:{yaw:-80,pitch:26},state:'At the end of Signal Road.'},
        clear:{pause:{kind:'stop',at:p(-1426.6,-1331.4)},when:{actor:'signal-car',at:p(-1458.5,-1346.4)},frame:{yaw:-40,pitch:26},state:'Still at the end of Signal Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic along the road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right'],['mirror-interior','mirror-right','signal-right','position-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane comes from the right, from New Beacon Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s lane.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Turning right, you join the far lane: look left for traffic coming from the left, from Belton Lane, before you go.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car passed. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the road was clear both ways.'
        }
      ]
    },
    {
      id:'new-beacon-mini',
      title:'Mini-roundabout, ahead',
      where:'Harrowby Lane at the New Beacon Road mini-roundabout, ahead on Harrowby Lane',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-1258.6,-1293.3),
      // (Set going as the direction is given, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(-1258.6,-1293.3),delay:0}],
      endAt:p(-1061.7,-1296.6),
      // The mini-roundabout, New Beacon Road and Uplands Drive to the right, and Harrowby Lane ahead.
      quiet:[{x:-1103,z:-1287,radius:14},{x:-1118,z:-1272,radius:16},{x:-1085,z:-1270,radius:12},{x:-1080,z:-1296,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1158.7,-1295.6)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-1118.9,-1295.1)},when:{actor:'mini-car',at:p(-1114.3,-1279.3)},frame:{yaw:-40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-1118.9,-1295.1)},when:{actor:'mini-car',at:p(-1038.8,-1297.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'There is no road to the left here: a left signal misleads the green car coming out of New Beacon Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are going ahead on Harrowby Lane: a right signal says you are turning into Uplands Drive or New Beacon Road.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car coming out of New Beacon Road was turning right round it, across your way.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming out of New Beacon Road, on your right, turning right on to Harrowby Lane, was at the mini-roundabout, going round across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming out of New Beacon Road, on your right, was there first, going round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the green car had gone.'
        }
      ]
    },
    {
      id:'harrowby-lane-zebra',
      title:'Zebra crossing',
      where:'Harrowby Lane, the zebra crossing by Shelley Avenue',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-953.3,-1312.9),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(-933.9,-1317.8),delay:0}],
      endAt:p(-827.1,-1343.9),
      // (The zebra and the approach the car comes along: not Harrowby Lane beyond it, where traffic coming the other way
      // queues for the pedestrian.)
      quiet:[{x:-885,z:-1329,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-933.9,-1317.8)},frame:{yaw:0,pitch:22},state:'On Harrowby Lane at 25 mph, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-883.5,-1330.6)},when:{actor:'zebra-pedestrian',at:p(-874.1,-1335.8)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-883.5,-1330.6)},when:{actor:'zebra-pedestrian',at:p(-872,-1327.2)},frame:{yaw:0,pitch:30},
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
      id:'harrowby-lane-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Harrowby Lane',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-16.3,-1072.1),
      starts:[{actor:'cyclist',at:p(-16.3,-1072.1),delay:0}],
      endAt:p(76.8,-956.4),
      selfCancel:false,
      // The pull-up, and Harrowby Lane behind it.
      quiet:[{x:76.8,z:-956.4,radius:34},{x:20.0,z:-1012.3,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(46.5,-982.6)},frame:{yaw:-15,pitch:28},state:'On Harrowby Lane at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(76.8,-956.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the side roads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of the side road could not see past you.'}},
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
      id:'harrowby-lane-move-off',
      turn:'right',
      title:'Moving off',
      where:'Harrowby Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(76.8,-956.4),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-16.3,-1072.1),delay:0}],
      endAt:p(139.9,-907.4),
      quiet:[{x:76.8,z:-956.4,radius:50},{x:132.0,z:-913.4,radius:22}],
      place:{
        check:{pause:{kind:'stop',at:p(76.8,-956.4)},when:{actor:'cyclist',at:p(62.5,-965.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(76.8,-956.4)},when:{actor:'cyclist',at:p(99.5,-935.0)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by along Harrowby Lane and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'cold-harbour-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of High Dike at Cold Harbour, right on to the A52',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(1342.0,428.2),
      // (Set going as the direction is given, so it is there whatever held the car up on the way.)
      starts:[{actor:'cold-harbour-car',at:p(1342.0,428.2),delay:0}],
      endAt:p(1279.7,613.6),
      // The junction, the A52 to the right (south-west), where the white car comes from, and to the left.
      quiet:[{x:1309,z:572,radius:14},{x:1290,z:595,radius:16},{x:1335,z:552,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(1306.5,521.7)},frame:{yaw:0,pitch:22},state:'Approaching the A52 at Cold Harbour.'},
        line:{pause:{kind:'stop',at:p(1307.6,564.7)},when:{actor:'cold-harbour-car',at:p(1290.1,594)},frame:{yaw:-80,pitch:26},state:'At the end of High Dike, at Cold Harbour.'},
        clear:{pause:{kind:'stop',at:p(1307.6,564.7)},when:{actor:'cold-harbour-car',at:p(1342.7,545)},frame:{yaw:-40,pitch:26},state:'Still at the end of High Dike, at Cold Harbour.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic along the road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right'],['mirror-interior','mirror-right','signal-right','position-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane comes from the right, from the Somerby Roundabout.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the white car\'s lane.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Turning right, you join the far lane: look left for traffic coming from the left, from Bridge End Road (the A52 from Boston), before you go.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car passed. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the road was clear both ways.'
        }
      ]
    },
    {
      id:'somerby-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'The A52 at the Somerby Roundabout, right (fourth exit) on to Somerby Hill',
      instruction:'At the roundabout, take the fourth exit, that\'s to the right.',
      instructAt:p(1071.4,1121.7),
      starts:[{actor:'ring-car',at:p(1071.4,1121.7),delay:0}],
      endAt:p(904.6,1289.6),
      // The entry, the roundabout to the right, where the black car comes round from Somerby Hill, and the way round.
      quiet:[{x:998,z:1292,radius:12},{x:985,z:1292,radius:14},{x:965,z:1290,radius:14},{x:1006,z:1312,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(1014.8,1249.3)},frame:{yaw:0,pitch:22},state:'Approaching the Somerby Roundabout.'},
        line:{pause:{kind:'stop',at:p(997.6,1291.4)},when:{actor:'ring-car',at:p(973,1289.8)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(997.6,1291.4)},when:{actor:'ring-car',at:p(1010.3,1314.8)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so the traffic round it knows you are not leaving on Grantham Road, High Dike or the relief road.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for the fourth exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Somerby Hill, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Somerby Hill, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off on Grantham Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off on Grantham Road.'
        }
      ]
    }
  ]
},BEFORE));
