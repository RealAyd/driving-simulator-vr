import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CROSSING_PEDESTRIAN,CYCLIST,EDINBURGH_CAR,PARKWAY_CAR,RING_CAR} from './glasgowBailliestonRoute1Paths';

/**
 * Glasgow (Baillieston), Edinburgh Road and Easterhouse Road: eight challenges from the test centre on Parkway Court,
 * off Springhill Parkway: right out of Parkway Court on to Springhill Parkway, ahead at the Springhill Parkway
 * roundabout, left out of Springhill Parkway on to Edinburgh Road, left at the Easterhouse Road lights, the signal
 * crossing on Easterhouse Road, pulling up and moving off on Springcroft Road, and right off Springhill Parkway back into
 * Parkway Court. Chosen from the map and the published evidence (content/packs/glasgow-baillieston/ROUTES.md). Scene
 * glasgow-baillieston-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the buildings beside Parkway Court hide Springhill Parkway to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(210.9,-297.9)},when:{actor:'parkway-car',at:p(184.8,-289.5)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Parkway Court, at the edge of Springhill Parkway.'}},
  // (At the line: the planting on the island hides the traffic coming round from Springhill Drive North until there.)
  'parkway-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-136.2,-277.5)},when:{actor:'ring-car',at:p(-146.6,-285.5)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Springhill Parkway roundabout.'}},
  // (At the line: the trees on the corner hide Edinburgh Road to the right until there.)
  'edinburgh-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-544.2,4.8)},when:{actor:'edinburgh-car',at:p(-593.2,-0.8)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Springhill Parkway, at the edge of Edinburgh Road.'}},
  'easterhouse-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(256.1,364)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Easterhouse Road lights on Edinburgh Road. They are red.'}},
  'easterhouse-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(539.3,127.9)},lights:'red',when:{actor:'crossing-pedestrian',at:p(555.7,93.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Easterhouse Road. The lights are red.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'test-centre-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(219.5,-287.1)},when:{actor:'oncoming-car',at:p(184.8,-289.5)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Springhill Parkway to turn right into Parkway Court.'}}
};

export const GLASGOW_BAILLIESTON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'glasgow-baillieston-1',
  title:'Glasgow (Baillieston): Edinburgh Road and Easterhouse Road',
  scene:'glasgow-baillieston-route-1',
  briefing:'Glasgow (Baillieston), Edinburgh Road and Easterhouse Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:218,z:-345,headingDeg:180},
  // Parkway Court south, Springhill Parkway west to its roundabout and on north-west to Edinburgh Road, Edinburgh Road
  // east to the Easterhouse Road lights, Easterhouse Road north to the Rhindmuir Road loop, Springcroft Road north-west to
  // the roundabout at Springhill Parkway's east end, Springhill Parkway west, and right back into Parkway Court.
  through:pts([[208,-292],[100,-279],[-130,-278],[-388,-177],[-478,-60],[-400,88],[-293,134],[-180,179],[100,300],[326,399],[415,283],[524,163],[497,41],[421,3],[382,-45],[357,-126],[349,-174],[250,-286],[214,-329],[220,-370]]),
  // Pulled in to the kerb on Springcroft Road (driven once only, no side roads along this stretch, and room for the
  // cyclist to pass).
  shifts:[
    // Out from the bollards on the splitter islands' noses: into and out of the Springhill Parkway roundabout, and into
    // the Rhindmuir Road loop (the car's line ran down the middle); out of the roundabout clear of the corner's kerb first. Wide before the sharp bends, as the car cuts them.
    {from:p(-124.3,-277.5),to:p(-140.2,-276.9),left:.8},{from:p(-168.4,-267),to:p(-172.6,-272.2),left:-1.1},{from:p(-173.8,-272.3),to:p(-178.8,-272.1),left:1.1},{from:p(-156.7,-264),to:p(-165.7,-265.6),left:-1.4},{from:p(299.7,-268.4),to:p(294,-276.2),left:-.9},{from:p(553.1,60.1),to:p(550.5,55.9),left:-1.4},
    {from:p(555.8,76.8),to:p(558.8,64.2),left:.3},
    {from:p(373,-63),to:p(362.5,-90),left:.5},
    {from:p(553.5,58),to:p(549.5,52),left:-.9},{from:p(547.5,50.8),to:p(532,49.6),left:.6},{from:p(331.5,-254.2),to:p(318,-266.5),left:.6},{from:p(298.9,-268.9),to:p(291,-281.4),left:-.5},{from:p(286,-282.1),to:p(276,-283.5),left:1}],
  actors:[
    {id:'parkway-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(PARKWAY_CAR)},
    // (Waits for the car: with traffic holding the car up on Springhill Parkway, a car only slowed went on past its point.)
    {id:'ring-car',name:'green car',colour:'#16a34a',speed:7,waits:true,path:pts(RING_CAR)},
    {id:'edinburgh-car',name:'blue car',colour:'#1e3a8a',speed:11,path:pts(EDINBURGH_CAR)},
    // On the signal crossing over Easterhouse Road, from the far kerb across the car's lane, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts(CROSSING_PEDESTRIAN)},
    // Along Springcroft Road from behind the car at the kerb, past it, and on north.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:8,path:pts(PARKWAY_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The end of Parkway Court, right on to Springhill Parkway',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(218.2,-345),
      // (Set going as the car moves off, so it comes along Springhill Parkway as the car reaches the end.)
      starts:[{actor:'parkway-car',at:p(218.2,-345),delay:0}],
      endAt:p(190.3,-286.6),
      // The end of Parkway Court, Springhill Parkway to the right, where the white car comes from, and to the left, where it goes.
      quiet:[{x:209,z:-291,radius:14},{x:170,z:-286,radius:26},{x:240,z:-289,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(214.5,-321.4)},frame:{yaw:0,pitch:22},state:'Driving down Parkway Court from the test centre.'},
        line:{pause:{kind:'stop',at:p(210.9,-297.9)},when:{actor:'parkway-car',at:p(184.8,-289.5)},frame:{yaw:-70,pitch:26},state:'At the end of Parkway Court.'},
        clear:{pause:{kind:'stop',at:p(210.9,-297.9)},when:{actor:'parkway-car',at:p(232.6,-289.6)},frame:{yaw:-20,pitch:26},state:'Still at the end of Parkway Court.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Springhill Parkway know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Springhill Parkway, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Springhill Parkway from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Springhill Parkway from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Springhill Parkway was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Springhill Parkway was clear both ways.'
        }
      ]
    },
    {
      id:'parkway-roundabout',
      title:'Roundabout, ahead',
      where:'Springhill Parkway at its roundabout with Springhill Drive North and South, ahead, the second exit, on along Springhill Parkway',
      instruction:'At the roundabout, follow the road ahead, the second exit, please.',
      instructAt:p(-73.6,-277.8),
      // (Set going as the car comes along Springhill Parkway, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-73.6,-277.8),delay:0}],
      endAt:p(-193.7,-271.1),
      // The entry, the roundabout's north side, where the green car comes round from Springhill Drive North, and Springhill Drive South, where it goes.
      quiet:[{x:-138,z:-277,radius:12},{x:-150,z:-288,radius:14},{x:-155,z:-320,radius:18},{x:-152,z:-245,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-112.4,-277.6)},frame:{yaw:0,pitch:22},state:'On Springhill Parkway, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-136.2,-277.5)},when:{actor:'ring-car',at:p(-146.6,-285.5)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-136.2,-277.5)},when:{actor:'ring-car',at:p(-153.4,-248.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Springhill Drive South.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead, the second exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the roundabout from Springhill Drive North, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Springhill Drive North, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off down Springhill Drive South and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off down Springhill Drive South. Signal left once you pass it, the exit before yours.'
        }
      ]
    },
    {
      id:'edinburgh-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Springhill Parkway, left on to Edinburgh Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-467.8,-71.2),
      // (Set going as the car comes down Springhill Parkway, so it comes along Edinburgh Road as the car reaches the end.)
      starts:[{actor:'edinburgh-car',at:p(-467.8,-71.2),delay:0}],
      endAt:p(-505.2,37.3),
      // The end of Springhill Parkway, Edinburgh Road to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-550,z:10,radius:14},{x:-600,z:-5,radius:26},{x:-505,z:37,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-519.4,-16.9)},frame:{yaw:0,pitch:22},state:'Approaching the end of Springhill Parkway.'},
        line:{pause:{kind:'stop',at:p(-544.2,4.8)},when:{actor:'edinburgh-car',at:p(-593.2,-0.8)},frame:{yaw:-70,pitch:26},state:'At the edge of Edinburgh Road.'},
        clear:{pause:{kind:'stop',at:p(-544.2,4.8)},when:{actor:'edinburgh-car',at:p(-507.8,36.2)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Edinburgh Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Edinburgh Road know where you are going.'}},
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
              message:'Look right first: the traffic on Edinburgh Road, the side you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Edinburgh Road from the right at 40 mph was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Edinburgh Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: anyone walking across the end of Springhill Parkway.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Edinburgh Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Edinburgh Road was clear.'
        }
      ]
    },
    {
      id:'easterhouse-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Edinburgh Road at the Easterhouse Road lights, left into Easterhouse Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(190.0,335.3),
      starts:[],
      lights:p(286.4,377.2),lightsAll:true,
      endAt:p(337,374.6),
      // The junction, the Edinburgh Road approach, and Easterhouse Road to the north.
      quiet:[{x:316,z:390,radius:24},{x:290,z:378,radius:16},{x:340,z:370,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(256.1,364)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Easterhouse Road lights at 40 mph.'},
        line:{pause:{kind:'stop',at:p(286.4,377.2)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(286.4,377.2)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind and at the lights know you are turning into Easterhouse Road.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic coming out of Easterhouse Road at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-interior','mirror-left','slow-down','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-right','look-left','mirror-left'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          rules:[
            {kind:'required',id:'check-left',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check to the left before turning',
              message:'Before you turn left, check the left mirror and into Easterhouse Road: a cyclist on your inside, or someone on the crossing at its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way into Easterhouse Road was clear: this was the time to go.'}}
          ],
          accepted:[['mirror-left','look-left','go'],['look-left','go'],['mirror-left','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Left mirror and a look into Easterhouse Road, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'easterhouse-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Easterhouse Road, the signal crossing south of Rhindmuir Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(511.3,176.7),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(539.3,127.9),delay:0}],
      lights:p(548.6,102.8),
      endAt:p(552.9,53),
      // The crossing, and the approach to it.
      quiet:[{x:552,z:95,radius:22},{x:540,z:128,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(539.3,127.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(548.6,102.8)},lights:'red',when:{actor:'crossing-pedestrian',at:p(551.4,92.6)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(548.6,102.8)},lights:'red',when:{actor:'crossing-pedestrian',at:p(542.8,90.1)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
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
      id:'springcroft-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Springcroft Road, past Springcroft Avenue',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(399.6,-13),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(375.3,-57.5),
      selfCancel:false,
      // The pull-up, and the stretch of Springcroft Road behind it.
      quiet:[{x:375.3,z:-57.5,radius:34},{x:383.3,z:-38.1,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(383.3,-38.1)},frame:{yaw:-15,pitch:28},state:'On Springcroft Road, past Springcroft Avenue.'},
        stopped:{pause:{kind:'stop',at:p(375.3,-57.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of junctions and driveways.'}},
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
      id:'springcroft-move-off',
      turn:'right',
      title:'Moving off',
      where:'Springcroft Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(375.3,-57.5),
      // (Set going as the car stops at the kerb, 70 m behind it.)
      starts:[{actor:'cyclist',at:p(375.3,-57.5),delay:0}],
      endAt:p(357.6,-114.6),
      quiet:[{x:375.3,z:-57.5,radius:40},{x:383.3,z:-38.1,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(375.3,-57.5)},when:{actor:'cyclist',at:p(383.9,-41.6)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(375.3,-57.5)},when:{actor:'cyclist',at:p(364.8,-85.4)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Springcroft Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'test-centre-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Springhill Parkway, right into Parkway Court and the test centre',
      instruction:'Turn right into the test centre, please.',
      instructAt:p(284.0,-281.5),
      // (Set going as the car comes off the roundabout, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(274.4,-283.2),delay:0}],
      endAt:p(210.2,-312.9),
      // The way in, Springhill Parkway ahead, where the silver car comes from, behind the car, where it goes, and Parkway Court.
      quiet:[{x:210,z:-289,radius:14},{x:180,z:-288,radius:26},{x:240,z:-288,radius:20},{x:210,z:-305,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(236.9,-286.2)},frame:{yaw:0,pitch:22},state:'On Springhill Parkway, Parkway Court ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(219.5,-287.1)},when:{actor:'oncoming-car',at:p(184.8,-289.5)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Parkway Court.'},
        clear:{pause:{kind:'stop',at:p(219.5,-287.1)},when:{actor:'oncoming-car',at:p(232.6,-289.6)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn right.'}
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
              message:'The silver car coming along Springhill Parkway towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Springhill Parkway towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Parkway Court',
              message:'Before you turn, look into Parkway Court (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming along Springhill Parkway: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Parkway Court, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
