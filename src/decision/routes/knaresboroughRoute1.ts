import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BRIDGE_CAR,CLOSE_CAR,CYCLIST,LIGHTS_PEDESTRIAN,MOUTH_PEDESTRIAN,RING_CAR,SWALLOW_CAR} from './knaresboroughRoute1Paths';

/**
 * Knaresborough, Arnold Kellett Way and Wetherby Road: eight challenges from the test centre at Grimbald Crag Court:
 * left out of the car park on to Grimbald Crag Close, the first exit at the A59 and A658 roundabout, the first exit at the
 * Swallowtail Way roundabout, left at the York Road lights into Wetherby Road, pulling up and moving off on Wetherby Road,
 * the lights at Grimbald Bridge, and right into the test centre on the way back, someone crossing its way in. Grimbald Crag Way, Arnold Kellett Way
 * and York Road are driven between them. Chosen from the map and the published evidence
 * (content/packs/knaresborough/ROUTES.md). Scene knaresborough-route-1 (OpenStreetMap). A practice route, not a
 * confirmed test route.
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
  // (At the line: the units on the corner hide Grimbald Crag Close to the right until there.)
  'car-park-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-66.5,148.8)},when:{actor:'close-car',at:p(-58.4,127.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the car park\'s way out, at the edge of Grimbald Crag Close.'}},
  'a59-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(666.5,-424.4)},when:{actor:'ring-car',at:p(680,-418.7)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the A59 and A658 roundabout.'}},
  'swallowtail-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(162.6,-484.1)},when:{actor:'swallow-car',at:p(145.5,-491.3)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Swallowtail Way roundabout.'}},
  'york-road-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-701.8,-306.5)},lights:'red',when:{actor:'lights-pedestrian',at:p(-758.0,-302.4)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On York Road, the Wetherby Road lights ahead. They are red.'}},
  'grimbald-bridge-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-437.1,239.4)},lights:'red',when:{actor:'bridge-car',at:p(-383.5,294.5)},frame:{yaw:0,pitch:44,shift:-6},
    state:'On Wetherby Road, the lights at Grimbald Bridge ahead. They are red.'}},
  // (In the road: waiting to turn, with the pedestrian crossing the way in.)
  'car-park-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-79.5,152.9)},when:{actor:'mouth-pedestrian',at:p(-69.4,149.2)},frame:{yaw:20,pitch:32,shift:-4},
    state:'Waiting on Grimbald Crag Close to turn right into the test centre.'}}
};

export const KNARESBOROUGH_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'knaresborough-1',
  title:'Knaresborough: Arnold Kellett Way and Wetherby Road',
  scene:'knaresborough-route-1',
  briefing:'Knaresborough, Arnold Kellett Way and Wetherby Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // In the test centre's car park, on its way out, facing Grimbald Crag Close.
  start:{x:-46,z:161.3,headingDeg:303.4},
  // The car park's way out to Grimbald Crag Close, the Close to Grimbald Crag Way, east round the Grimbald Crag Road
  // roundabout to the A658 roundabout, Arnold Kellett Way north to the A59 and A658 roundabout, York Road west through
  // the Brimstone Drive and Swallowtail Way roundabouts to the Wetherby Road lights, Wetherby Road south over Grimbald
  // Bridge, Grimbald Crag Way, Grimbald Crag Close and back into the car park.
  through:pts([[-199.6,322.8],[-130,392],[-30,500],[389.7,-138.8],[496.9,-505.5],[-291.7,-317.6],[-633.2,-203.9],[-308,336],[-199.6,322.8],[-20,162]]),
  // Pulled in to the kerb on Wetherby Road (no side road on the left along this stretch, and room for the cyclist to pass).
  shifts:[{from:p(-550.5,-83.8),to:p(-541.3,-60.6),left:.5},
    // (Out of the tight turn, wide of the kerb.)
    {from:p(-760.1,-303.2),to:p(-752.2,-295.3),left:-.5}],
  // (The mouth of Wetherby Road: a car came up to its line there as the learner turned in, whose way is across that lane, and was touched.)
  clear:[{x:-757,z:-296,radius:10,from:p(-701.8,-306.5),to:p(-733.1,-280.6)}],
  actors:[
    {id:'close-car',name:'white van',colour:'#e5e7eb',speed:7,path:pts(CLOSE_CAR)},
    {id:'ring-car',name:'red car',colour:'#dc2626',speed:9,path:pts(RING_CAR)},
    {id:'swallow-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(SWALLOW_CAR)},
    {id:'lights-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',path:pts(LIGHTS_PEDESTRIAN)},
    // Along Wetherby Road from behind the car at the kerb, past it, and on south.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'bridge-car',name:'green car',colour:'#16a34a',speed:7,path:pts(BRIDGE_CAR)},
    {id:'mouth-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(MOUTH_PEDESTRIAN)}
  ],
  challenges:[
    {
      id:'car-park-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The test centre car park\'s way out, left on to Grimbald Crag Close',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      // (The start of the car's planned line.)
      instructAt:p(-46.9,162.6),
      // (Set going as the car moves off, so it comes down Grimbald Crag Close as the car reaches the end of the way out.)
      starts:[{actor:'close-car',at:p(-49.3,160.8),delay:0}],
      endAt:p(-90.2,169.8),
      // (Kept to until the car is on Grimbald Crag Way: with traffic, pattern 4, a car turning into Grimbald Crag Close met
      // the car turning out of it face to face.)
      quietUntil:p(-155,370.4),
      // The end of the way out, Grimbald Crag Close to the right, where the white van comes from, and to the left, where it
      // goes; and the end of Grimbald Crag Close on Grimbald Crag Way.
      quiet:[{x:-70,z:146,radius:14},{x:-50,z:118,radius:24},{x:-95,z:178,radius:20},{x:-205,z:349,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-55.1,156.8)},frame:{yaw:0,pitch:22},state:'On the car park\'s way out, Grimbald Crag Close ahead.'},
        line:{pause:{kind:'stop',at:p(-66.5,148.8)},when:{actor:'close-car',at:p(-58.4,127.4)},frame:{yaw:-70,pitch:26},state:'At the edge of Grimbald Crag Close.'},
        clear:{pause:{kind:'stop',at:p(-66.5,148.8)},when:{actor:'close-car',at:p(-90.8,170.5)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Grimbald Crag Close.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Grimbald Crag Close know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Grimbald Crag Close, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white van',
              message:'The white van coming down Grimbald Crag Close from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white van\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white van\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white van coming down Grimbald Crag Close from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white van went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming up Grimbald Crag Close, and anyone walking across the way out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white van had gone by and Grimbald Crag Close was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white van had gone by and Grimbald Crag Close was clear both ways.'
        }
      ]
    },
    {
      id:'a59-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Arnold Kellett Way at the A59 and A658 roundabout, first exit, on to York Road towards the town',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(559.5,-334.9),
      // (Set going as the car comes up Arnold Kellett Way, so it comes round as the car reaches the line.)
      starts:[{actor:'ring-car',at:p(598.4,-366.3),delay:0}],
      endAt:p(665.2,-451),
      // The way in, the roundabout's south side, where the red car comes round from York Road, and York Road towards the
      // town, where the car goes.
      quiet:[{x:670,z:-428,radius:14},{x:690,z:-418,radius:18},{x:705,z:-434,radius:16},{x:665,z:-450,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(638.9,-395.7)},frame:{yaw:0,pitch:22},state:'On Arnold Kellett Way, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(666.5,-424.4)},when:{actor:'ring-car',at:p(680,-418.7)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(666.5,-424.4)},when:{actor:'ring-car',at:p(664.6,-452.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are leaving at the first exit, on to York Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Coming off a 60 mph road, approach the roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round from your right was going on past your way in, to the same exit. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from your right was going on past your way in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along York Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off along York Road.'
        }
      ]
    },
    {
      id:'swallowtail-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'York Road at the Swallowtail Way roundabout, first exit, on along York Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(250.3,-508.7),
      // (Set going as the car comes along York Road, so it comes round as the car reaches the line.)
      starts:[{actor:'swallow-car',at:p(250.3,-508.7),delay:0}],
      endAt:p(132.3,-462.2),
      // The way in, the roundabout's north and east sides, where the blue car comes round from Swallowtail Way, and York
      // Road beyond, where the car goes.
      quiet:[{x:156,z:-481,radius:12},{x:140,z:-494,radius:14},{x:118,z:-512,radius:16},{x:135,z:-462,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(211.6,-498.7)},frame:{yaw:0,pitch:22},state:'On York Road, the Swallowtail Way roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(162.6,-484.1)},when:{actor:'swallow-car',at:p(145.5,-491.3)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(162.6,-484.1)},when:{actor:'swallow-car',at:p(139.2,-466.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: York Road towards the town is the first exit.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from Swallowtail Way, on the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round from Swallowtail Way, on your right, was going on past your way in. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Swallowtail Way, on your right, was going on past your way in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along York Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off along York Road.'
        }
      ]
    },
    {
      id:'york-road-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'York Road at the Wetherby Road and Chain Lane lights, left into Wetherby Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-646.8,-307.2),
      // (Set going as the car comes along York Road, so they are crossing as the car arrives, whatever held it up.)
      starts:[{actor:'lights-pedestrian',at:p(-646.8,-307.2),delay:0}],
      // (Not all of them green together: the way out of the tight left turn is across Wetherby Road's lane, whose traffic had green too.)
      lights:p(-744.8,-307.5),
      endAt:p(-733.1,-280.6),
      // The lights, the crossing at the mouth of Wetherby Road (short of its stop line, where its traffic waits), and York
      // Road on both sides of the junction.
      quiet:[{x:-743,z:-307,radius:10},{x:-762,z:-304,radius:4},{x:-715,z:-306,radius:20},{x:-785,z:-307,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-686.8,-306.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Wetherby Road lights on York Road.'},
        line:{pause:{kind:'stop',at:p(-739.8,-306.0)},lights:'red',when:{actor:'lights-pedestrian',at:p(-760.7,-301.0)},frame:{yaw:-20,pitch:30},state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-739.8,-306.0)},lights:'red',when:{actor:'lights-pedestrian',at:p(-763.8,-299.4)},frame:{yaw:-20,pitch:30},state:'Still at the lights.'}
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
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at Wetherby Road were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping out across Wetherby Road. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, with someone crossing Wetherby Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing the road you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing Wetherby Road.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-left','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Wetherby Road',
              message:'Green means go only if the way is clear. Look into Wetherby Road, the road you turn into, for anyone late across before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the mouth of Wetherby Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look into Wetherby Road, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'wetherby-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Wetherby Road, south of Manse Lane',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-571.5,-134.6),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-541.3,-60.6),
      selfCancel:false,
      // The pull-up, and the stretch of Wetherby Road behind it.
      quiet:[{x:-541,z:-61,radius:34},{x:-555,z:-95,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-559.4,-107.2)},frame:{yaw:-15,pitch:28},state:'On Wetherby Road, past Manse Lane.'},
        stopped:{pause:{kind:'stop',at:p(-541.3,-60.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction, or opposite one: drivers coming out of Manse Lane could not see past you.'}},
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
      id:'wetherby-move-off',
      turn:'right',
      title:'Moving off',
      where:'Wetherby Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-541.3,-60.6),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-541.3,-60.6),delay:0}],
      endAt:p(-534.1,-42),
      quiet:[{x:-541,z:-61,radius:40},{x:-555,z:-95,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-541.3,-60.6)},when:{actor:'cyclist',at:p(-547.7,-70.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-541.3,-60.6)},when:{actor:'cyclist',at:p(-536.5,-43.2)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on down Wetherby Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'grimbald-bridge-lights',
      title:'Traffic lights at a narrow bridge',
      where:'Wetherby Road at the Grimbald Bridge lights, on over the bridge',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-449.7,226.6),
      // (Set going as the car comes down Wetherby Road, so it is coming over the bridge as the car reaches the lights.)
      starts:[{actor:'bridge-car',at:p(-484,187.5),delay:0}],
      lights:p(-413.1,263.7),
      endAt:p(-393.5,280.6),
      // The bridge and both ends of it, and the stretch before the lights.
      quiet:[{x:-405,z:272,radius:20},{x:-385,z:292,radius:20},{x:-430,z:248,radius:20},{x:-445,z:236,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-437.1,239.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Grimbald Bridge lights.'},
        line:{pause:{kind:'stop',at:p(-415.9,259.3)},lights:'red',when:{actor:'bridge-car',at:p(-398.8,280.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-415.9,259.3)},lights:'red',when:{actor:'bridge-car',at:p(-424.7,255.2)},frame:{yaw:0,pitch:30},
          state:'Still at the lights.'}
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
              message:'The bridge\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red: the bridge is too narrow for two cars, and traffic was coming over it towards you.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the bridge\'s lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the green car was coming over the narrow bridge towards you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the green car was coming over the bridge.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-left','look-right'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the green car was off the bridge: this was the time to go.'}}
          ],
          accepted:[['go'],['look-right','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Go: the lights were green and the green car was off the bridge.'
        }
      ]
    },
    {
      id:'car-park-right',
      turn:'right',
      title:'Right turn into the test centre',
      where:'Grimbald Crag Close, right into the test centre car park',
      instruction:'Turn right into the test centre, please.',
      instructAt:p(-138.6,233.4),
      // (Set going close in: someone walking along Grimbald Crag Close's footway steps across the way in.)
      starts:[{actor:'mouth-pedestrian',at:p(-103.1,185.1),delay:0}],
      endAt:p(-63.9,147.8),
      // (Kept to until the car is in the car park: its way in is short.)
      quietUntil:p(-41,160.3),
      // The car park's way in, Grimbald Crag Close ahead of it and behind it, and the way in to the yard.
      quiet:[{x:-70,z:146,radius:12},{x:-55,z:125,radius:20},{x:-92,z:172,radius:16},{x:-45,z:162,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-109.2,193)},frame:{yaw:0,pitch:20},state:'On Grimbald Crag Close, the test centre ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(-79.5,152.9)},when:{actor:'mouth-pedestrian',at:p(-69.4,149.2)},frame:{yaw:20,pitch:32},
          state:'Waiting to turn right into the test centre.'},
        clear:{pause:{kind:'stop',at:p(-79.5,152.9)},when:{actor:'mouth-pedestrian',at:p(-63.7,140.7)},frame:{yaw:30,pitch:32},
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
          buttons:['look-right','look-left','mirror-right','give-way','go','horn'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking into the way in',
              message:'Look into the way in (on your right) as you wait: that is where the pedestrian was crossing.'}},
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned into the pedestrian\'s way',
              message:'The pedestrian walking along Grimbald Crag Close was crossing the way in, and someone already crossing the road you turn into has priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the way in, and has priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-oncoming',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look along Grimbald Crag Close',
              message:'Before you turn across Grimbald Crag Close, look ahead along it for anything coming towards you.'}},
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the car park',
              message:'Look into the way in again before you turn: the pedestrian was just across it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The pedestrian was across and nothing was coming along Grimbald Crag Close: this was the time to turn.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look along Grimbald Crag Close and into the way in, then go: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
