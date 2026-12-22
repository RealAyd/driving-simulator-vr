import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,GCW_CAR,GRAYLING_CAR,ONCOMING_CAR,RING_CAR,YORK_CAR} from './knaresboroughRoute4Paths';

/**
 * Knaresborough, York Road east and Swallowtail Way: eight challenges from the test centre at Grimbald Crag Court: right
 * out of Grimbald Crag Close on to Grimbald Crag Way, right at the York Road lights from Wetherby Road, the first exit at
 * the Swallowtail Way roundabout with nothing coming, right at the Cardinal Way mini-roundabout, pulling up and moving
 * off on Goldfinch Street, the third exit at the A59 and A658 roundabout, and right off Grimbald Crag Way into Grimbald
 * Crag Close. Blackbird Avenue, Brimstone Drive and Arnold Kellett Way are driven between them. Chosen from the map and
 * the published evidence (content/packs/knaresborough/ROUTES.md). Scene knaresborough-route-4 (OpenStreetMap). A
 * practice route, not a confirmed test route.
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
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the hedge and trees on the corner hide Grimbald Crag Way until there.)
  'gcw-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-190.3,453.6)},when:{actor:'gcw-car',at:p(-166,473.3)},frame:{yaw:-60,pitch:40,shift:4},
    state:'At the end of Grimbald Crag Close, at the edge of Grimbald Crag Way.'}},
  'york-road-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-711.1,-158.2)},lights:'red',when:{actor:'york-car',at:p(-773,-197.3)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Wetherby Road, the York Road lights ahead. They are red.'}},
  'cardinal-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(36,-531.3)},when:{actor:'grayling-car',at:p(45.2,-547.9)},frame:{yaw:30,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout on Swallowtail Way.'}},
  'a59-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(693.9,-339.6)},when:{actor:'ring-car',at:p(687.6,-329)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the A59 and A658 roundabout.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'close-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-185.5,465.7)},when:{actor:'oncoming-car',at:p(-218.4,456.6)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Grimbald Crag Way to turn right into Grimbald Crag Close.'}}
};

export const KNARESBOROUGH_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'knaresborough-4',
  title:'Knaresborough: York Road east and Swallowtail Way',
  scene:'knaresborough-route-4',
  briefing:'Knaresborough, York Road east and Swallowtail Way: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // In the test centre's car park, on its way out, facing Grimbald Crag Close.
  start:{x:-32.9,z:272.6,headingDeg:303.4},
  // The car park's way out, Grimbald Crag Close to Grimbald Crag Way, Wetherby Road north over Grimbald Bridge to the York
  // Road lights, York Road east to the Swallowtail Way roundabout, Swallowtail Way to the Cardinal Way mini-roundabout,
  // Grayling Grove, Goldfinch Street, Blackbird Avenue and Brimstone Drive back to York Road, the A59 and A658
  // roundabout, Arnold Kellett Way south, and Grimbald Crag Way and Grimbald Crag Close into the car park.
  through:pts([[-128.2,349.4],[-294.9,448.3],[-523.4,89.1],[-444.9,-200.4],[13.1,-289.4],[124,-703],[140,-823],[372,-827],[434,-683],[475,-518],[402.8,-27.5],[-111.2,500.9],[-128.2,349.4],[-6.9,273.3]]),
  // Wide of the kerb's corner turning out of the car park (as route 2), pulled in to the kerb on Goldfinch Street
  // (Meadow Brown End 28 m behind, Orange Tip Close 24 m ahead, and room for the cyclist to pass), and off the kerb on
  // the bend of Brimstone Drive at Copper Close; and to its own side where Brimstone Drive splits before its roundabout
  // (both ways' lines meet at one point there: with traffic, pattern 14, a car coming off the roundabout passed the car
  // waiting to join it 0.17 m away).
  shifts:[{from:p(-50.4,262.8),to:p(-63.3,264.4),left:-1.2},{from:p(121.5,-675.5),to:p(122.9,-698.5),left:.5},{from:p(478.6,-497.9),to:p(478.7,-485.3),left:.8},{from:p(474,-461.8),to:p(470.6,-452.4),left:.8}],
  actors:[
    {id:'gcw-car',name:'silver car',colour:'#9ca3af',speed:8,path:pts(GCW_CAR)},
    {id:'york-car',name:'red car',colour:'#dc2626',speed:9,path:pts(YORK_CAR)},
    {id:'grayling-car',name:'blue car',colour:'#2563eb',speed:6,path:pts(GRAYLING_CAR)},
    // Along Goldfinch Street from behind the car at the kerb, past it, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(RING_CAR)},
    {id:'oncoming-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'gcw-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Grimbald Crag Close, right on to Grimbald Crag Way',
      instruction:'When you\'re ready, drive out of the test centre and turn left, then at the end of the road, turn right, please.',
      // (The start of the car's planned line.)
      instructAt:p(-33.8,273.9),
      // (Set going as the car comes down Grimbald Crag Close, so it comes along Grimbald Crag Way as the car reaches the end.)
      starts:[{actor:'gcw-car',at:p(-180.5,417.5),delay:0}],
      endAt:p(-236.8,457.6),
      // The end of Grimbald Crag Close, Grimbald Crag Way to the left, where the silver car comes from, and to the right,
      // where it goes; and the car park's way out on Grimbald Crag Close.
      quiet:[{x:-193,z:458,radius:14},{x:-160,z:476,radius:22},{x:-222,z:459,radius:18},{x:-60,z:256,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-180.5,417.5)},frame:{yaw:0,pitch:22},state:'On Grimbald Crag Close, Grimbald Crag Way ahead.'},
        line:{pause:{kind:'stop',at:p(-190.3,453.6)},when:{actor:'gcw-car',at:p(-166,473.3)},frame:{yaw:-60,pitch:26},state:'At the edge of Grimbald Crag Way.'},
        clear:{pause:{kind:'stop',at:p(-190.3,453.6)},when:{actor:'gcw-car',at:p(-219.9,459.7)},frame:{yaw:20,pitch:26},state:'Still at the edge of Grimbald Crag Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Grimbald Crag Way know where you are going.'}},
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
              message:'Look both ways first: turning right you join the far lane of Grimbald Crag Way, and its traffic comes from the left, from the roundabout.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car coming along Grimbald Crag Way from the left was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the road',
              message:'You could already see the silver car coming: creeping forward puts the front of the car across the near lane with nowhere to go.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the near lane was clear, but the silver car coming along Grimbald Crag Way from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right just before you go: you cross the near lane, and its traffic comes from the right, from Wetherby Road.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the silver car went by. Look left again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and Grimbald Crag Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the silver car had gone by and Grimbald Crag Way was clear both ways.'
        }
      ]
    },
    {
      id:'york-road-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Wetherby Road at the York Road lights, right on to York Road towards York',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-622.9,-92.5),
      // (Set going as the car comes up Wetherby Road, so it comes through the lights as the car arrives. It comes along
      // York Road's east-going side, which has no stop line in the scene: a road user with one would wait at it for good
      // while the lights are held for the car.)
      starts:[{actor:'york-car',at:p(-622.9,-92.5),delay:0}],
      lights:p(-747.6,-189.6),lightsAll:true,
      endAt:p(-706,-198.4),
      // The junction, York Road to the west, where the red car comes from, and to the east, where it goes; and Wetherby
      // Road behind the car.
      quiet:[{x:-746,z:-196,radius:10},{x:-716,z:-198,radius:18},{x:-778,z:-197,radius:20},{x:-733,z:-173,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-711.1,-158.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the York Road lights on Wetherby Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-745.5,-185.6)},lights:'red',when:{actor:'york-car',at:p(-773,-197.3)},frame:{yaw:40,pitch:30},state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-745.5,-185.6)},lights:'red',when:{actor:'york-car',at:p(-718,-198.2)},frame:{yaw:-40,pitch:30},state:'Still at the lights.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','slow-down','speed-up','horn'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the drivers behind and coming out of Chain Lane know where you are going.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at York Road were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red, and the traffic on York Road was coming through across your way on its green.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','slow-down'],['mirror-right','mirror-interior','signal-right','slow-down']],
          next:{then:'line'},
          explain:'Interior and right mirrors, signal right, then slow down: the lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the red car was coming along York Road from your left, across your way, on its green. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the red car was coming through on York Road.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-right','give-way','go'],
          neutral:['mirror-interior','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into York Road',
              message:'Green means go only if the way is clear. Look into York Road, the road you turn into, and across to Chain Lane, before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and York Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into York Road, then go: the lights were green and the red car had gone through.'
        }
      ]
    },
    {
      id:'swallowtail-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'York Road at the Swallowtail Way roundabout, first exit, into Swallowtail Way',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-15.4,-249.5),
      starts:[],
      endAt:p(127.9,-401.6),
      // The way in and the roundabout in front of it (not the other roads' give way lines).
      quiet:[{x:155.6,z:-370.9,radius:9},{x:143,z:-362,radius:7}],
      place:{
        approach:{pause:{kind:'moving',at:p(119.5,-335.5)},frame:{yaw:0,pitch:22},state:'On York Road, the Swallowtail Way roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(142,-363.1)},frame:{yaw:-60,pitch:28},state:'At the give way line. Nothing is coming round.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are leaving at the first exit, into Swallowtail Way.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Coming off a 60 mph road, approach the roundabout at a speed you can stop from at the line: you may have to give way to traffic coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit.'
        },
        {
          id:'line',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'serious',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go on to a roundabout: traffic coming round from the right has priority.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Crept when the way was clear',
              message:'Nothing was coming round: once you have looked right, go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing was coming round from the right: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, then go: nothing was coming round.'
        }
      ]
    },
    {
      id:'cardinal-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Swallowtail Way at the Cardinal Way mini-roundabout, second exit, towards Grayling Grove',
      instruction:'At the mini-roundabout, turn right, then take the first road on the left, please.',
      instructAt:p(91.1,-450.7),
      // (Set going close in: it has 75 m to come.)
      starts:[{actor:'grayling-car',at:p(60.8,-473.6),delay:0}],
      endAt:p(62.1,-559.9),
      // The mini-roundabout, the road from Grayling Grove, where the blue car comes from, Cardinal Way, where it goes,
      // and Swallowtail Way behind the car.
      quiet:[{x:33,z:-544,radius:8},{x:57,z:-555,radius:16},{x:10,z:-544,radius:14},{x:40,z:-520,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(42.7,-508.2)},frame:{yaw:0,pitch:20},state:'On Swallowtail Way, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(36,-531.3)},when:{actor:'grayling-car',at:p(45.2,-547.9)},frame:{yaw:30,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(36,-531.3)},when:{actor:'grayling-car',at:p(15.8,-543.1)},frame:{yaw:-20,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the second exit',
              message:'Signal right on the way in: your exit, towards Grayling Grove, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are leaving at the first exit, along Cardinal Way: the drivers waiting there would pull out expecting it.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the second exit is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming in from Grayling Grove, on your right, was going over the mini-roundabout across your way, to Cardinal Way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car from Grayling Grove, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went round. Look right again, along Grayling Grove, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along Cardinal Way and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off along Cardinal Way.'
        }
      ]
    },
    {
      id:'goldfinch-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Goldfinch Street, between Meadow Brown End and Orange Tip Close',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(122,-653.8),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(122.9,-698.5),
      selfCancel:false,
      // The pull-up, and the stretch of Goldfinch Street behind it.
      quiet:[{x:123,z:-698,radius:34},{x:121,z:-662,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(121.1,-668.5)},frame:{yaw:-15,pitch:28},state:'On Goldfinch Street, coming to Meadow Brown End.'},
        stopped:{pause:{kind:'stop',at:p(122.9,-698.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction, or opposite one: drivers coming out of Meadow Brown End or Orange Tip Close could not see past you.'}},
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
      id:'goldfinch-move-off',
      turn:'right',
      title:'Moving off',
      where:'Goldfinch Street, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(122.9,-698.5),
      // (Set going as the car stops at the kerb, 70 m behind it.)
      starts:[{actor:'cyclist',at:p(122.9,-698.5),delay:0}],
      endAt:p(118.1,-732.8),
      quiet:[{x:123,z:-698,radius:40},{x:121,z:-662,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(122.9,-698.5)},when:{actor:'cyclist',at:p(123.4,-682.4)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(122.9,-698.5)},when:{actor:'cyclist',at:p(124.4,-715.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Goldfinch Street, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'a59-roundabout',
      turn:'right',
      title:'Roundabout, right turn (third exit)',
      where:'York Road at the A59 and A658 roundabout, third exit, on to Arnold Kellett Way',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(511.4,-393.8),
      // (Set going as the direction is given, so it comes round whatever held the car up.)
      starts:[{actor:'ring-car',at:p(511.4,-393.8),delay:0}],
      endAt:p(695.8,-304.3),
      // The way in and the roundabout in front of it (not the other roads' give way lines).
      quiet:[{x:701.9,z:-321.4,radius:13},{x:694,z:-339,radius:8}],
      place:{
        approach:{pause:{kind:'moving',at:p(659.9,-351)},frame:{yaw:0,pitch:22},state:'On York Road, the A59 and A658 roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(693.9,-339.6)},when:{actor:'ring-car',at:p(687.6,-329)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(693.9,-339.6)},when:{actor:'ring-car',at:p(720,-340.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: you are going round past York Road and the next exit, to the third, on to Arnold Kellett Way.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, on along York Road: everyone waiting there would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Coming off a 60 mph road, approach the roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round from your right was going on past your way in, from Arnold Kellett Way to York Road. Give way to it. The examiner had to stop the car.'}},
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
              message:'The red car had gone off along York Road towards York and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off along York Road towards York.'
        }
      ]
    },
    {
      id:'close-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Grimbald Crag Way, right into Grimbald Crag Close',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-95.9,535.4),
      // (Set going as the direction is given: the white car comes along Grimbald Crag Way towards the car.)
      starts:[{actor:'oncoming-car',at:p(-95.9,535.4),delay:0}],
      endAt:p(-188.1,432.6),
      // The mouth of Grimbald Crag Close, Grimbald Crag Way ahead, where the white car comes from, and behind the car,
      // where it goes.
      quiet:[{x:-192,z:458,radius:14},{x:-222,z:457,radius:22},{x:-160,z:476,radius:16},{x:-188,z:435,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-156.1,478.1)},frame:{yaw:0,pitch:20},state:'On Grimbald Crag Way, Grimbald Crag Close ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(-185.5,465.7)},when:{actor:'oncoming-car',at:p(-218.4,456.6)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Grimbald Crag Close.'},
        clear:{pause:{kind:'stop',at:p(-185.5,465.7)},when:{actor:'oncoming-car',at:p(-174.6,466)},frame:{yaw:-40,pitch:32},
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
              message:'The white car coming along Grimbald Crag Way towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the white car coming along Grimbald Crag Way towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Grimbald Crag Close',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Grimbald Crag Close, then go: the white car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
