import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,GGL_S_CAR,QUEENS_CAR,RING_CAR} from './garrettsGreenRoute2Paths';

/**
 * Birmingham (Garretts Green) route 2, Meadway and Queens Road: eight challenges from the test centre on Granby Avenue,
 * out along Granby Avenue and right at its end on to Garretts Green Lane, left at the Meadway roundabout on to Meadway
 * west, over the Meadway signal crossing, left at the Queens Road lights, left at the Sedgemere Road mini-roundabout,
 * Sedgemere Road and Cockshut Hill (pulling up and moving off), left on to Garretts Green Lane, right at the Sheldon
 * Heath Road roundabout, and home up Garretts Green Lane, right into Granby Avenue and left into the test centre. Chosen
 * from the map and the published evidence (content/packs/birmingham-garretts-green/ROUTES.md).
 * Scene birmingham-garretts-green-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the houses on the corner hide Garretts Green Lane to the right until there.)
  'granby-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(426.1,-341.4)},when:{actor:'ggl-s-car',at:p(419.7,-371.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Granby Avenue.'}},
  'meadway-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-123.1,-481.5)},lights:'red',when:{actor:'meadway-pedestrian',at:p(-159.1,-475)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Meadway at 30 mph. The crossing\'s lights are red.'}},
  'queens-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-633.5,-532.2)},lights:'red',when:{actor:'queens-pedestrian',at:p(-673.6,-545.7)},panel:'right',frame:{yaw:0,pitch:40,shift:4},
    state:'On Meadway at 30 mph, the Queens Road lights ahead. They are red.'}},
  // (At the line: the houses on the corner hide Queens Road to the right until there.)
  'queens-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-842,-117.1)},when:{actor:'queens-car',at:p(-852.4,-98.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the road users the decision waits for are set going as the car comes to its stop, so traffic on the
  // way cannot make them early.)
  'sheldon-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(166.2,298.1)},when:{actor:'ring-car',at:p(183.2,309)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Sheldon Heath Road roundabout.'}},
  // (Waiting in the mouth of the junction: traffic on the way, not the map, sets when the car gets there.)
  'granby-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(418.5,-334.8)},when:{actor:'oncoming-car',at:p(419.8,-365.4)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting to turn right into Granby Avenue.'}}
};

export const GARRETTS_GREEN_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'birmingham-garretts-green-2',
  title:'Garretts Green: Meadway and Queens Road',
  scene:'birmingham-garretts-green-route-2',
  briefing:'Garretts Green, Meadway and Queens Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:1001.32,z:-3.87,headingDeg:219.34},
  // The test centre's way out, Granby Avenue, Garretts Green Lane, the Meadway roundabout, Meadway west, Queens Road, the
  // Sedgemere Road mini-roundabout, Sedgemere Road, Cockshut Hill, Garretts Green Lane, the Sheldon Heath Road
  // roundabout, Garretts Green Lane, Granby Avenue and back into the test centre. (The last point is just off the way
  // in, on the side away from the unnamed road beside it, so the plan takes the way in.)
  through:pts([[696,-174],[416,-425],[152,-545],[-230,-475],[-550,-500],[-795,-300],[-700,-70],[-495,60],[-402,298],[-57,450],[257,274],[410,-150],[696,-174],[1024,-16]]),
  // Kept left into the Meadway roundabout from Garretts Green Lane, clear of the bollard on the splitter island's nose
  // (as route 1), and off the splitter islands' bollards round the small roundabout at Holbeach Road (the line cut in
  // to them, turning left round the island's south side). Pulled in to the kerb on Cockshut Hill (no cars parked along
  // it here: room for the cyclist to pass). Kept left into the Sheldon Heath Road roundabout from Garretts Green Lane,
  // clear of the splitter island's bollard, and off the kerb on the way out on to Garretts Green Lane. And kept off the
  // inside corner turning from Granby Avenue into the test centre.
  shifts:[{from:p(333.8,-599.9),to:p(321,-612.4),left:.8},{from:p(47.3,-503.1),to:p(23.8,-497.3),left:.8},{from:p(11.7,-488.8),to:p(-10,-493.7),left:.8},
    {from:p(-402.3,307.7),to:p(-402.5,327.7),left:0.5},{from:p(144.3,308.1),to:p(167.8,297),left:.8},{from:p(206,273.7),to:p(222.5,280.6),left:-.6},
    {from:p(956.1,38.5),to:p(962.4,37.9),left:-.8}],
  actors:[
    {id:'ggl-s-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(GGL_S_CAR)},
    // On the crossing on Meadway, from the kerb on the car's left, across in front of it.
    {id:'meadway-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-158.9,-473],[-160.1,-484.5]])},
    // Across Meadway at the Queens Road lights, from the kerb on the car's left, on the red.
    {id:'queens-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-674.4,-543.9],[-669.9,-554.4]])},
    // (Paced to come up to the mini-roundabout as the car stops at the line, as a driver easing up to it would.)
    {id:'queens-car',name:'green car',colour:'#15803d',speed:9,waits:true,path:pts(QUEENS_CAR)},
    // Behind the car down Cockshut Hill, and out round it at the kerb.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(RING_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(GGL_S_CAR)}
  ],
  challenges:[
    {
      id:'granby-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Granby Avenue, right on to Garretts Green Lane',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(527.5,-310.5),
      starts:[{actor:'ggl-s-car',at:p(503.9,-327.8),delay:0}],
      endAt:p(416.6,-367.7),
      // The junction, Garretts Green Lane to the right (north), where the orange car comes from, and to the left.
      quiet:[{x:422,z:-343,radius:18},{x:419,z:-385,radius:28},{x:423,z:-305,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(454.3,-337.5)},frame:{yaw:0,pitch:22},state:'Approaching the end of Granby Avenue at 20 mph.'},
        line:{pause:{kind:'stop',at:p(426.1,-341.4)},when:{actor:'ggl-s-car',at:p(419.7,-371.4)},frame:{yaw:-80,pitch:26},state:'At the end of Granby Avenue.'},
        clear:{pause:{kind:'stop',at:p(426.1,-341.4)},when:{actor:'ggl-s-car',at:p(422.7,-308.6)},frame:{yaw:-40,pitch:26},state:'Still at the end of Granby Avenue.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Garretts Green Lane knows where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Garretts Green Lane comes from the right, from the Meadway roundabout.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming down Garretts Green Lane from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the orange car\'s lane.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming down Garretts Green Lane from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Turning right, you join the far lane: look left for traffic coming up Garretts Green Lane before you go.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car passed. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Garretts Green Lane was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: Garretts Green Lane was clear both ways.'
        }
      ]
    },
    {
      id:'meadway-crossing',
      title:'Pedestrian crossing',
      where:'Meadway, the signal crossing before the Sheldon Heath Road lights',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-48.7,-489.8),
      // (Set going as the car comes up to the crossing, so they step out as it comes, whatever traffic held it up.)
      starts:[{actor:'meadway-pedestrian',at:p(-87.4,-485.6),delay:0}],
      lights:p(-156.7,-477.4),
      endAt:p(-176.6,-475.5),
      // The crossing, Meadway before it and beyond.
      quiet:[{x:-159,z:-479,radius:24},{x:-135,z:-481,radius:14},{x:-185,z:-476,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-123.1,-481.5)},lights:'red',frame:{yaw:0,pitch:24},state:'On Meadway at 30 mph, the signal crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-153,-477.9)},lights:'red',when:{actor:'meadway-pedestrian',at:p(-159.1,-475)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-153,-477.9)},when:{actor:'meadway-pedestrian',at:p(-159.9,-482.9)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing. The lights have turned green.'}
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
              message:'The lights were red with someone stepping out to cross. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone stepping out to cross.'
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
      id:'queens-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Meadway at the Queens Road lights, left into Queens Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-561.4,-503.7),
      // (Set going as the car comes up to the lights, so they step out as it comes, whatever traffic held it up.)
      starts:[{actor:'queens-pedestrian',at:p(-600.8,-517.7),delay:0}],
      lights:p(-669,-547.6),
      endAt:p(-702,-531.2),
      // Meadway at the stop line, the junction and the mouth of Queens Road the car turns into.
      quiet:[{x:-672,z:-549,radius:16},{x:-690,z:-556,radius:14},{x:-700,z:-535,radius:16},{x:-650,z:-540,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-633.5,-532.2)},lights:'red',frame:{yaw:0,pitch:24},state:'On Meadway at 30 mph, the Queens Road lights ahead.'},
        line:{pause:{kind:'stop',at:p(-664.3,-544.6)},lights:'red',when:{actor:'queens-pedestrian',at:p(-673.6,-545.7)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-664.3,-544.6)},when:{actor:'queens-pedestrian',at:p(-670.9,-552.2)},frame:{yaw:-10,pitch:30},
          state:'Still at the lights. They have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning into Queens Road.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping out across Meadway. Speeding up to get through would put them at risk.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down'],['mirror-interior','mirror-left','slow-down','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, and slow down: the lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing Meadway in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look left along the crossing and into Queens Road before you turn: someone may be late across.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror',
              message:'Check the left mirror before you turn left: a cyclist can come up on your left while you wait at the lights.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the pedestrian was across your side: this was the time to go.'}}
          ],
          accepted:[['mirror-left','look-left','go'],['look-left','mirror-left','go'],['look-right','mirror-left','look-left','go']],
          next:{go:'done'},
          explain:'Left mirror and a look left along the crossing, then go: the lights were green and the pedestrian was across your side.'
        }
      ]
    },
    {
      id:'queens-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Queens Road at the Sedgemere Road mini-roundabout, left into Sedgemere Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-817.5,-200.4),
      // (Set going as the car comes up to the mini-roundabout, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'queens-car',at:p(-817.5,-200.4),delay:0}],
      endAt:p(-801.2,-92.7),
      // (And Sedgemere Road and Cockshut Hill, cars parked along one side, kept quiet until the car is near the pull-up:
      // in traffic, a car coming the other way met it face to face, and one waiting to let it by held it up a minute.)
      quietUntil:p(-399.3,235.1),
      // The mini-roundabout, Queens Road to the right, where the green car comes from, and Sedgemere Road, where it goes;
      // then Sedgemere Road and Cockshut Hill.
      quiet:[{x:-847,z:-106,radius:16},{x:-875,z:-55,radius:24},{x:-812,z:-96,radius:16},
        {x:-773,z:-82,radius:40},{x:-707,z:-62,radius:40},{x:-640,z:-49,radius:40},{x:-573,z:-23,radius:40},{x:-523,z:24,radius:40},
        {x:-477,z:79,radius:40},{x:-438,z:133,radius:40},{x:-406,z:197,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(-835.6,-137.1)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-842,-117.1)},when:{actor:'queens-car',at:p(-852.4,-98.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-842,-117.1)},when:{actor:'queens-car',at:p(-829.8,-102.2)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so everyone at the mini-roundabout knows you are turning into Sedgemere Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming up Queens Road, on your right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming up Queens Road, on your right, was at the mini-roundabout, going round across your way into Sedgemere Road. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming up Queens Road, on your right, was there first, going round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went round. Look right again, down Queens Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on into Sedgemere Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone.'
        }
      ]
    },
    {
      id:'cockshut-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Cockshut Hill',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-399.2,247.8),
      starts:[{actor:'cyclist',at:p(-399.2,247.8),delay:0}],
      endAt:p(-402,327.7),
      selfCancel:false,
      // The pull-up, and Cockshut Hill behind it.
      quiet:[{x:-402,z:327.7,radius:34},{x:-400.6,z:285.8,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-402,299.7)},frame:{yaw:-15,pitch:28},state:'On Cockshut Hill at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-402,327.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the side roads and the parked cars.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of the side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the side roads; mirrors, then signal left.'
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
      id:'cockshut-move-off',
      turn:'right',
      title:'Moving off',
      where:'Cockshut Hill, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-402,327.7),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-399.2,247.8),delay:0}],
      endAt:p(-377.2,418.1),
      quiet:[{x:-402,z:327.7,radius:40},{x:-400.6,z:285.8,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-402,327.7)},when:{actor:'cyclist',at:p(-403.9,310.3)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-402,327.7)},when:{actor:'cyclist',at:p(-403,349.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by down Cockshut Hill and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'sheldon-roundabout',
      title:'Roundabout, ahead',
      where:'Garretts Green Lane at the Sheldon Heath Road roundabout, fourth exit, ahead on Garretts Green Lane',
      instruction:'At the roundabout, take the fourth exit, please.',
      instructAt:p(36.2,356.3),
      // (Set going as the direction is given, from Sheldon Heath Road: paced to come round as the car stops at the line.)
      starts:[{actor:'ring-car',at:p(36.2,356.3),delay:0}],
      endAt:p(237.2,279.3),
      // The entry, the roundabout to the right, where the black car comes round from Sheldon Heath Road, that road's
      // arm, and the way out on to Garretts Green Lane.
      quiet:[{x:166,z:298,radius:12},{x:186,z:312,radius:12},{x:215,z:325,radius:22},{x:232,z:282,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(137.2,311.5)},frame:{yaw:0,pitch:22},state:'Approaching the Sheldon Heath Road roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(166.2,298.1)},when:{actor:'ring-car',at:p(183.2,309)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(166.2,298.1)},when:{actor:'ring-car',at:p(172.6,278.1)},frame:{yaw:-40,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signalled left too early',
              message:'A left signal on the approach says you are leaving at Hengham Road, the first exit. Signal left only once you pass Hollyfaste Road, the exit before yours.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'Garretts Green Lane goes on straight ahead: a right signal says you are going on round past it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead, the fourth exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Sheldon Heath Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Sheldon Heath Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-right','give-way','go'],
          neutral:['look-left','mirror-interior','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on round towards Sheldon Heath Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on round towards Sheldon Heath Road. Signal left once you pass Hollyfaste Road, the exit before yours.'
        }
      ]
    },
    {
      id:'granby-right',
      turn:'right',
      title:'Turning right, oncoming traffic',
      where:'Garretts Green Lane, right into Granby Avenue',
      instruction:'Take the next road on the right, please.',
      instructAt:p(422,-263.1),
      // (Set going as the direction is given, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(422,-263.1),delay:0}],
      endAt:p(460.4,-338.1),
      // (And the last 250 m of Granby Avenue, cars parked along the car's side, kept quiet until the car is in the test
      // centre's way in: in traffic, a car coming the other way crept past it 0.2 m off.)
      quietUntil:p(975.6,21.9),
      // The junction, Garretts Green Lane ahead, where the oncoming car comes from, and the mouth of Granby Avenue; then
      // the end of Granby Avenue.
      quiet:[{x:420,z:-343,radius:20},{x:419,z:-385,radius:28},{x:440,z:-341,radius:12},
        {x:826,z:-67,radius:40},{x:879,z:-23,radius:40},{x:925,z:15,radius:40},{x:956,z:39,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(420.4,-293)},frame:{yaw:0,pitch:20},state:'On Garretts Green Lane at 30 mph, Granby Avenue ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(418.5,-334.8)},when:{actor:'oncoming-car',at:p(419.8,-365.4)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Granby Avenue.'},
        clear:{pause:{kind:'stop',at:p(418.5,-334.8)},when:{actor:'oncoming-car',at:p(422.7,-308.6)},frame:{yaw:30,pitch:32},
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
              message:'Move to just left of the middle of the road to turn right: traffic behind can pass on your left.'}},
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
              message:'Turning right, you give way to traffic coming the other way. The grey car coming down Garretts Green Lane, going ahead past Granby Avenue, was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming down Garretts Green Lane the other way was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Granby Avenue',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Granby Avenue is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    }
  ]
},BEFORE));
