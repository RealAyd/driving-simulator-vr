import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ASPIN_CAR,TURNING_VAN,SOUTH_CAR,WETHERBY_CAR,YORK_CAR,ZEBRA_PEDESTRIAN} from './knaresboroughRoute3Paths';

/**
 * Knaresborough, Manse Lane and Aspin: eight challenges from the test centre at Grimbald Crag Court: left out of the car
 * park with nothing coming, right off Wetherby Road into Manse Lane, left out of Manse Lane on to York Road, straight on
 * at the Wetherby Road lights, the zebra crossing on King James Road, pulling up and moving off on Aspin Lane, and right
 * out of Farfield Avenue on to Wetherby Road. Aspin Park Drive and Farfield Avenue are driven between them, and back over
 * Grimbald Bridge to the test centre. Chosen from the map and the published evidence
 * (content/packs/knaresborough/ROUTES.md). Scene knaresborough-route-3 (OpenStreetMap). A practice route, not a confirmed
 * test route.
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
  // (In the road: waiting to turn, with the oncoming car in view.)
  'manse-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(148.1,-162.7)},when:{actor:'wetherby-car',at:p(133.4,-191.1)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Wetherby Road to turn right into Manse Lane.'}},
  // (At the line: the buildings on the corner hide York Road to the right until there.)
  'york-road-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(424.9,-341.8)},when:{actor:'york-car',at:p(448.9,-349.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Manse Lane, at the edge of York Road.'}},
  'york-road-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(28,-339.9)},lights:'red',when:{actor:'turning-van',at:p(-56.1,-342.1)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On York Road, the Wetherby Road and Chain Lane lights ahead. They are red.'}},
  'king-james-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-471,-377.9)},when:{actor:'zebra-pedestrian',at:p(-482.3,-355.1)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On King James Road, the zebra crossing just ahead.'}},
  'farfield-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(205,124.6)},when:{actor:'south-car',at:p(205.3,97)},frame:{yaw:60,pitch:40,shift:4},
    state:'At the end of Farfield Avenue, at the edge of Wetherby Road.'}}
};

export const KNARESBOROUGH_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'knaresborough-3',
  title:'Knaresborough: Manse Lane and Aspin',
  scene:'knaresborough-route-3',
  briefing:'Knaresborough, Manse Lane and Aspin: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // In the test centre's car park, on its way out, facing Grimbald Crag Close.
  start:{x:673.7,z:127.9,headingDeg:303.4},
  // The car park's way out, Grimbald Crag Close to Grimbald Crag Way, Wetherby Road north over Grimbald Bridge, Manse
  // Lane to York Road, York Road west through the Wetherby Road lights to the King James Road lights, King James Road
  // to the Aspin Lane mini-roundabout, Aspin Lane, Aspin Park Drive and Farfield Avenue to Wetherby Road, and back by
  // Grimbald Bridge, Grimbald Crag Way and Grimbald Crag Close into the car park.
  through:pts([[578.5,204.7],[411.7,303.6],[183.2,-55.7],[405.7,-256],[196.3,-350.7],[-261.7,-356.2],[-536.5,-300.6],[-266,4],[130.9,111.3],[274.8,189.2],[411.7,303.6],[578.5,204.7],[699.8,128.6]]),
  // Wide of the kerb's corner turning out of the car park (as route 2), and pulled in to the kerb on Aspin Lane (St
  // Robert's Road 70 m behind, Aspin Avenue 70 m ahead, and room for the blue car to pass).
  shifts:[{from:p(656.3,118.1),to:p(643.4,119.7),left:-1.2},{from:p(-524.4,-34.7),to:p(-516.2,-13.2),left:.5}],
  actors:[
    {id:'wetherby-car',name:'grey car',colour:'#9ca3af',speed:8,path:pts(WETHERBY_CAR)},
    {id:'york-car',name:'red car',colour:'#dc2626',speed:10,path:pts(YORK_CAR)},
    {id:'turning-van',name:'white van',colour:'#e5e7eb',speed:6,path:pts(TURNING_VAN)},
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts(ZEBRA_PEDESTRIAN)},
    // Along Aspin Lane from behind the car at the kerb, out round it, and on.
    {id:'aspin-car',name:'blue car',colour:'#2563eb',speed:7,path:pts(ASPIN_CAR)},
    {id:'south-car',name:'green car',colour:'#16a34a',speed:8,path:pts(SOUTH_CAR)}
  ],
  challenges:[
    {
      id:'car-park-clear',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The test centre car park\'s way out, left on to Grimbald Crag Close',
      instruction:'When you\'re ready, drive out of the test centre and turn left, then at the end of the road, turn right, please.',
      // (The start of the car's planned line.)
      instructAt:p(672.8,129.2),
      starts:[],
      endAt:p(629.5,136.4),
      // (Kept to until the car is on Grimbald Crag Way: with traffic, a car turning into Grimbald Crag Close met route
      // 1's car turning out face to face.)
      quietUntil:p(459.6,311.9),
      // The way out, Grimbald Crag Close to the right and to the left of it, and the end of the Close.
      quiet:[{x:650,z:113,radius:14},{x:670,z:85,radius:24},{x:625,z:145,radius:20},{x:515,z:316,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(664.6,123.4)},frame:{yaw:0,pitch:22},state:'On the car park\'s way out, Grimbald Crag Close ahead.'},
        line:{pause:{kind:'stop',at:p(653.2,115.4)},frame:{yaw:-70,pitch:26},state:'At the edge of Grimbald Crag Close. Nothing is coming either way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so anyone on Grimbald Crag Close knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'serious',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you pull out: the traffic in the lane you join comes down Grimbald Crag Close from the right.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming up Grimbald Crag Close, and anyone walking across the way out.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Crept when the way was clear',
              message:'You could see both ways along Grimbald Crag Close from the line and nothing was coming: once you have looked, go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing was coming along Grimbald Crag Close either way: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left, then go: nothing was coming along Grimbald Crag Close.'
        }
      ]
    },
    {
      id:'manse-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Wetherby Road, right into Manse Lane',
      instruction:'Take the next road on the right, please.',
      instructAt:p(192.7,-20.3),
      // (Set going as the direction is given: the grey car comes down Wetherby Road towards the car.)
      starts:[{actor:'wetherby-car',at:p(192.7,-20.3),delay:0}],
      endAt:p(172.9,-172.4),
      // The mouth of Manse Lane, Wetherby Road ahead, where the grey car comes from, and behind the car, where it goes.
      quiet:[{x:150,z:-172,radius:14},{x:125,z:-205,radius:22},{x:160,z:-135,radius:16},{x:172,z:-172,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(160.9,-130.1)},frame:{yaw:0,pitch:20},state:'On Wetherby Road, Manse Lane ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(148.1,-162.7)},when:{actor:'wetherby-car',at:p(133.4,-191.1)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Manse Lane.'},
        clear:{pause:{kind:'stop',at:p(148.1,-162.7)},when:{actor:'wetherby-car',at:p(155.9,-152.5)},frame:{yaw:-40,pitch:32},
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
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The grey car coming down Wetherby Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming down Wetherby Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Manse Lane',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Manse Lane, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'york-road-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Manse Lane, left on to York Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(399.6,-212),
      // (Set going as the car comes up Manse Lane, so it comes along York Road as the car reaches the end.)
      starts:[{actor:'york-car',at:p(408.6,-305.4),delay:0}],
      endAt:p(397.9,-348.4),
      // The end of Manse Lane, York Road to the right, where the red car comes from, and to the left, where it goes.
      quiet:[{x:426,z:-346,radius:14},{x:462,z:-350,radius:24},{x:395,z:-349,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(408.6,-305.4)},frame:{yaw:0,pitch:22},state:'On Manse Lane, York Road ahead.'},
        line:{pause:{kind:'stop',at:p(424.9,-341.8)},when:{actor:'york-car',at:p(448.9,-349.4)},frame:{yaw:-70,pitch:26},state:'At the edge of York Road.'},
        clear:{pause:{kind:'stop',at:p(424.9,-341.8)},when:{actor:'york-car',at:p(398.9,-348.5)},frame:{yaw:-20,pitch:26},state:'Still at the edge of York Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on York Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of York Road, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along York Road from the right was close and travelling at 40 mph, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along York Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone overtaking on York Road, or anyone crossing the end of Manse Lane.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and York Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and York Road was clear both ways.'
        }
      ]
    },
    {
      id:'york-road-lights',
      title:'Traffic lights, ahead',
      where:'York Road at the Wetherby Road and Chain Lane lights, straight on towards the town centre',
      instruction:'At the traffic lights, go straight ahead, please.',
      instructAt:p(118,-341.3),
      // (Set going as the car comes along York Road, so it turns across as the car reaches the lights. It comes along
      // York Road's east-going side, which has no stop line in the scene: a road user with one would wait at it for good
      // while the lights are held for the car.)
      starts:[{actor:'turning-van',at:p(118,-341.3),delay:0}],
      lights:p(-25.1,-340.9),lightsAll:true,
      endAt:p(-62,-338.5),
      // The junction past the stop line, York Road beyond it, where the white van comes from, the mouth of Wetherby Road,
      // where it goes, and York Road behind the car.
      quiet:[{x:-36,z:-339,radius:10},{x:-66,z:-341,radius:20},{x:-28,z:-322,radius:12},{x:0,z:-339,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(28,-339.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Wetherby Road and Chain Lane lights on York Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-20,-339.2)},lights:'red',when:{actor:'turning-van',at:p(-56.1,-342.1)},frame:{yaw:-20,pitch:30},state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-20,-339.2)},lights:'red',when:{actor:'turning-van',at:p(-23.3,-321.8)},frame:{yaw:20,pitch:30},state:'Still at the lights.'}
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
              message:'The lights at Wetherby Road and Chain Lane were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red, and a van coming the other way was turning right across your way, into Wetherby Road.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the white van coming the other way was turning right across your way, into Wetherby Road. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the white van was turning right across your way, into Wetherby Road.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-left','look-right'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the white van had gone into Wetherby Road: this was the time to go.'}}
          ],
          accepted:[['go'],['look-right','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Go: the lights were green and the white van had gone into Wetherby Road.'
        }
      ]
    },
    {
      id:'king-james-zebra',
      title:'Zebra crossing',
      where:'King James Road, the zebra crossing by the school',
      instruction:'At the traffic lights, turn left, then at the mini-roundabout, take the first exit, please.',
      instructAt:p(-331.7,-342.8),
      // (Set going from close in, as the car turns into King James Road: on foot, someone set going early walks on past
      // the moment depicted if the lights hold the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(-463.2,-387.9),delay:0}],
      endAt:p(-495.3,-345.3),
      // The zebra and the approach the car comes along.
      quiet:[{x:-484,z:-357,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-471,-377.9)},frame:{yaw:0,pitch:22},state:'On King James Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-480.1,-362.4)},when:{actor:'zebra-pedestrian',at:p(-482.3,-355.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-480.1,-362.4)},when:{actor:'zebra-pedestrian',at:p(-488.1,-359)},frame:{yaw:0,pitch:30},
          state:'Still at the zebra crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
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
      id:'aspin-lane-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Aspin Lane, between St Robert\'s Road and Aspin Avenue',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-533.6,-59),
      // (The blue car is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-516.2,-13.2),
      selfCancel:false,
      // The pull-up, and the stretch of Aspin Lane behind it.
      quiet:[{x:-516,z:-13,radius:34},{x:-530,z:-48,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-528.5,-46)},frame:{yaw:-15,pitch:28},state:'On Aspin Lane, past St Robert\'s Road.'},
        stopped:{pause:{kind:'stop',at:p(-516.2,-13.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction, or opposite one: drivers coming out of St Robert\'s Road or Aspin Avenue could not see past you.'}},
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
      id:'aspin-lane-move-off',
      turn:'right',
      title:'Moving off',
      where:'Aspin Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-516.2,-13.2),
      // (Set going as the car stops at the kerb, 75 m behind it.)
      starts:[{actor:'aspin-car',at:p(-516.2,-13.2),delay:0}],
      endAt:p(-503.6,19.4),
      // (Kept to until the car is on Aspin Park Drive: the turn into it is sharper than a right angle, and with traffic,
      // pattern 4, a bus waiting at its mouth stood where the car swings round, touching distance away.)
      quietUntil:p(-397.5,141.8),
      // The kerb and Aspin Lane behind it, and the mouth of Aspin Park Drive.
      quiet:[{x:-516,z:-13,radius:40},{x:-530,z:-48,radius:30},{x:-415,z:159,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-516.2,-13.2)},when:{actor:'aspin-car',at:p(-523.5,-26.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-516.2,-13.2)},when:{actor:'aspin-car',at:p(-511.5,4.3)},frame:{yaw:-170,pitch:26},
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
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the blue car\'s way',
              message:'The blue car was just behind you, coming past. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the driver behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the blue car was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: another blue car or a motorblue car can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The blue car had gone by, on along Aspin Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the blue car had gone by.'
        }
      ]
    },
    {
      id:'farfield-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Farfield Avenue, right on to Wetherby Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(85.7,87.5),
      // (Set going as the car comes along Farfield Avenue, so it comes down Wetherby Road as the car reaches the end.)
      starts:[{actor:'south-car',at:p(168.3,123.3),delay:0}],
      endAt:p(230.5,147.2),
      // The end of Farfield Avenue, Wetherby Road to the left, where the green car comes from, and to the right, where it
      // goes.
      quiet:[{x:211,z:124,radius:14},{x:204,z:92,radius:24},{x:230,z:147,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(168.3,123.3)},frame:{yaw:0,pitch:22},state:'On Farfield Avenue, Wetherby Road ahead.'},
        line:{pause:{kind:'stop',at:p(205,124.6)},when:{actor:'south-car',at:p(205.3,97)},frame:{yaw:60,pitch:26},state:'At the edge of Wetherby Road.'},
        clear:{pause:{kind:'stop',at:p(205,124.6)},when:{actor:'south-car',at:p(229.4,145.7)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Wetherby Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Wetherby Road know where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look both ways first: turning right you join the far lane of Wetherby Road, and its traffic comes from the left, from the York Road lights.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming down Wetherby Road from the left was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the road',
              message:'You could already see the green car coming: creeping forward puts the front of the car across the near lane with nowhere to go.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the near lane was clear, but the green car coming down Wetherby Road from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right just before you go: you cross the near lane, and its traffic comes from the right, over Grimbald Bridge.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the green car went by. Look left again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone by and Wetherby Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the green car had gone by and Wetherby Road was clear both ways.'
        }
      ]
    }
  ]
},BEFORE));
