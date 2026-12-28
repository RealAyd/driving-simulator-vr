import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,FAIRVIEW_CAR,LETCHMORE_CAR,ONCOMING_CAR,PRIMETT_CAR,RING_CAR} from './stevenageRoute1Paths';

/**
 * Stevenage, the Old Town and Fairview Road: eight challenges from the test centre on Drapers Way, starting in the car
 * park off Primett Road: left out of the car park on to Primett Road, right at the Pound Avenue mini-roundabout on
 * Letchmore Road, the third exit at the Lytton Way roundabout, right out of Bridge Road on to Fairview Road, pulling up
 * and moving off on Fairview Road, the zebra crossing on High Street, and right off Primett Road back into the car park.
 * Chosen from the map and the published evidence (content/packs/stevenage/ROUTES.md). Scene stevenage-route-1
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the buildings beside the way out hide Primett Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(112.6,115.2)},when:{actor:'primett-car',at:p(127,142.8)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the car park\'s way out, at the edge of Primett Road.'}},
  // (At the line: the buildings on the corner hide Letchmore Road to the right until there.)
  'letchmore-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(324.6,290.1)},when:{actor:'letchmore-car',at:p(329.8,309.9)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the planting on the island hides the traffic coming round from Lytton Way until there.)
  'lytton-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(189.9,431.8)},when:{actor:'ring-car',at:p(182.8,417.8)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Lytton Way roundabout, in the right-hand lane.'}},
  // (At the line: the houses on the corner hide Fairview Road to the right until there.)
  'bridge-road-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-255.1,58.8)},when:{actor:'fairview-car',at:p(-266.9,31.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Bridge Road.'}},
  'high-street-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(162.9,-12.5)},when:{actor:'zebra-pedestrian',at:p(171.1,12.3)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On High Street, the zebra crossing just ahead.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'test-centre-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(120.3,106.8)},when:{actor:'oncoming-car',at:p(126.2,140)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Primett Road to turn right into the test centre car park.'}}
};

export const STEVENAGE_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'stevenage-1',
  title:'Stevenage: the Old Town and Fairview Road',
  scene:'stevenage-route-1',
  briefing:'Stevenage, the Old Town and Fairview Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:105.2,z:104,headingDeg:178},
  // The car park aisle (its east side) and its way out, Primett Road north, Drapers Way, High Street south, Letchmore Road to the Pound
  // Avenue mini-roundabout and south, Trinity Road west to the Lytton Way roundabout, Lytton Way north, Bridge Road,
  // Fairview Road north to the Julian's Road mini-roundabout, Julian's Road east, the Old Town one-way system, High Street
  // south, Drapers Way, Primett Road south, and the way back in to the car park.
  through:pts([[113,115],[140,63],[200,115],[260,265],[330,355],[240,420],[115,420],[65,139],[-20,-25],[-270,-35],[-300,-285],[-210,-425],[-40,-380],[0,-400],[60,-440],[95,-335],[150,-85],[140,63],[115,95],[113,115],[110,125],[107,160]]),
  // (Letchmore Road past the Pound Avenue mini-roundabout: an everyday car ahead turned into it and stood on the ring against the question's red car. And the end of Primett Road,
  // where the silver car goes on past the test centre: one coming out there drove into it.)
  clear:[{x:329,z:322,radius:14,from:p(205.9,117.2),to:p(324.6,290.1)},{x:99,z:28,radius:14,from:p(131.2,65.4),to:p(107,158)}],
  // Pulled in to the kerb on Fairview Road (driven once only, no side roads along this stretch, and room for the cyclist
  // to pass).
  shifts:[{from:p(116.7,71.9),to:p(113.3,73.8),left:-.6},{from:p(-306.2,-326.2),to:p(-311.4,-347.6),left:.5},
    // (Round the Pound Avenue mini-roundabout a little tighter: the speed limit sign's post stands at the kerb on the way out.)
    {from:p(340.3,298.2),to:p(334.0,304.5),left:-.7},
    // (Wider round the corner from Drapers Way into High Street, and off the inside of the bend into Letchmore Road: the
    // car's middle crossed the corner of the pavement at each.)
    {from:p(170.5,54.5),to:p(179.2,55.3),left:.9},{from:p(258.7,275.1),to:p(270.9,285.0),left:-.8}],
  actors:[
    {id:'primett-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(PRIMETT_CAR)},
    {id:'letchmore-car',name:'red car',colour:'#dc2626',speed:7,path:pts(LETCHMORE_CAR)},
    // (Waits for the car: with traffic holding the car up on Trinity Road, a car only slowed went on past its point.)
    {id:'ring-car',name:'green car',colour:'#16a34a',speed:8,waits:true,path:pts(RING_CAR)},
    {id:'fairview-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(FAIRVIEW_CAR)},
    // Along Fairview Road from behind the car at the kerb, past it, and on north.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the zebra crossing over High Street, from the pavement on the car's left across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[173.8,11.5],[171.9,12.1],[171.1,12.3],[169.5,12.7],[168,13.1],[166.4,13.5],[164.9,13.9],[162.2,14.6]])},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:8,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The way out of the test centre car park, left on to Primett Road',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(105.2,104.0),
      // (Set going as the car moves off, so it comes up Primett Road as the car reaches the end.)
      starts:[{actor:'primett-car',at:p(105.2,104),delay:0}],
      endAt:p(115.8,92.4),
      // The end of the way out, Primett Road to the right, where the white car comes from, and to the left, where it goes.
      quiet:[{x:115,z:113,radius:14},{x:128,z:148,radius:26},{x:114,z:88,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(105.0,110.0)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre car park.'},
        line:{pause:{kind:'stop',at:p(112.6,115.2)},when:{actor:'primett-car',at:p(127,142.8)},frame:{yaw:-70,pitch:26},state:'At the edge of Primett Road.'},
        clear:{pause:{kind:'stop',at:p(112.6,115.2)},when:{actor:'primett-car',at:p(115.2,90.2)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Primett Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Primett Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Primett Road, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Primett Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Primett Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming down Primett Road from Drapers Way, and anyone walking across the way out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Primett Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Primett Road was clear both ways.'
        }
      ]
    },
    {
      id:'letchmore-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Letchmore Road at the Pound Avenue mini-roundabout, right, the second exit, down Letchmore Road',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(279.4,287.3),
      // (Set going as the car comes along Letchmore Road, so it is there whatever traffic held the car up on the way; 5 s later, that an everyday car ahead of the learner is off the ring first.)
      starts:[{actor:'letchmore-car',at:p(277.7,287.2),delay:5}],
      endAt:p(329.7,319.9),
      // The mini-roundabout, Letchmore Road to the right, where the red car comes from (and the car goes), and Letchmore Road to the north-east, where it goes.
      quiet:[{x:334,z:296,radius:22},{x:329,z:322,radius:24},{x:348,z:275,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(312.6,289.4)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout on Letchmore Road.'},
        line:{pause:{kind:'stop',at:p(324.6,290.1)},when:{actor:'letchmore-car',at:p(329.8,309.9)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(324.6,290.1)},when:{actor:'letchmore-car',at:p(347.8,275.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so everyone at the mini-roundabout knows you are turning right.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the red car was coming up Letchmore Road, on your right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right. A mini-roundabout this small: keep to the left-hand side of your lane on the way in.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming up Letchmore Road, on your right, was at the mini-roundabout, going over it across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming up Letchmore Road, on your right, was there first, going over in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went over. Look right again, down Letchmore Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on up Letchmore Road to the north-east and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone on up Letchmore Road.'
        }
      ]
    },
    {
      id:'lytton-roundabout',
      turn:'right',
      title:'Roundabout, right turn (third exit)',
      where:'Trinity Road at the Lytton Way roundabout, third exit, Lytton Way towards the Old Town',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(241.3,414.1),
      // (Set going as the car comes along Trinity Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(241.3,414.1),delay:0}],
      endAt:p(157.6,464.5),
      // (Kept to until the car is in Bridge Road: with traffic, pattern 14, a bus waiting at the end of Bridge Road came
      // within 0.2 m as the car turned in off Lytton Way.)
      quietUntil:p(7.2,-33.8),
      // The entry, the roundabout's east side, where the green car comes round from Lytton Way, and Lytton Way to the south, where it goes; and the end of Bridge Road on Lytton Way.
      quiet:[{x:187,z:434,radius:12},{x:183,z:418,radius:14},{x:180,z:452,radius:14},{x:178,z:472,radius:18},{x:12,z:-36,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(205.9,419.9)},frame:{yaw:0,pitch:22},state:'On Trinity Road, the roundabout ahead, in the right-hand lane.'},
        line:{pause:{kind:'stop',at:p(189.9,431.8)},when:{actor:'ring-car',at:p(182.8,417.8)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(189.9,431.8)},when:{actor:'ring-car',at:p(177.9,469.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Lytton Way towards the Old Town, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Lytton Way towards the town centre: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit, Lytton Way towards the Old Town, is past 12 o\'clock. Take the right-hand lane in and round.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the roundabout from Lytton Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Lytton Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off down Lytton Way towards the town centre and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off down Lytton Way. Keep the right signal on until you pass Trinity Road, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'bridge-road-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Bridge Road, right on to Fairview Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-166.1,28.5),
      // (Set going as the car comes along Bridge Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'fairview-car',at:p(-166.1,28.5),delay:0}],
      endAt:p(-269.0,35.2),
      // The junction, Fairview Road to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-262,z:58,radius:16},{x:-270,z:30,radius:24},{x:-252,z:85,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-234.3,51.6)},frame:{yaw:0,pitch:22},state:'Approaching the end of Bridge Road.'},
        line:{pause:{kind:'stop',at:p(-255.1,58.8)},when:{actor:'fairview-car',at:p(-266.9,31.5)},frame:{yaw:-70,pitch:26},state:'At the end of Bridge Road.'},
        clear:{pause:{kind:'stop',at:p(-255.1,58.8)},when:{actor:'fairview-car',at:p(-253.2,80.6)},frame:{yaw:-20,pitch:26},state:'Still at the end of Bridge Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Fairview Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Fairview Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Fairview Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Fairview Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Fairview Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Fairview Road was clear both ways.'
        }
      ]
    },
    {
      id:'fairview-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Fairview Road, past Mayles Close',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-295.9,-284.4),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-311.4,-345.5),
      selfCancel:false,
      // The pull-up, and the stretch of Fairview Road behind it.
      quiet:[{x:-311.4,z:-345.5,radius:34},{x:-305.0,z:-321.3,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-305.0,-321.3)},frame:{yaw:-15,pitch:28},state:'On Fairview Road, past Mayles Close.'},
        stopped:{pause:{kind:'stop',at:p(-311.4,-345.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'fairview-move-off',
      turn:'right',
      title:'Moving off',
      where:'Fairview Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-311.4,-345.5),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-311.4,-345.5),delay:0}],
      endAt:p(-318.1,-374.8),
      quiet:[{x:-311.4,z:-345.5,radius:40},{x:-305.0,z:-321.3,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-311.4,-345.5)},when:{actor:'cyclist',at:p(-305.8,-332.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-311.4,-345.5)},when:{actor:'cyclist',at:p(-317.6,-372.8)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Fairview Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'high-street-zebra',
      title:'Zebra crossing',
      where:'High Street, the zebra crossing north of Drapers Way',
      instruction:'Follow the road ahead, please.',
      instructAt:p(129.4,-160.6),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(157.7,-42.0),delay:0}],
      endAt:p(176.3,35.7),
      // The zebra and the approach the car comes along.
      quiet:[{x:167,z:10,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(162.9,-12.5)},frame:{yaw:0,pitch:22},state:'On High Street, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(168.1,6.8)},when:{actor:'zebra-pedestrian',at:p(169.5,12.7)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(168.1,6.8)},when:{actor:'zebra-pedestrian',at:p(164.9,13.9)},frame:{yaw:0,pitch:30},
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
      id:'test-centre-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Primett Road, right into the test centre car park',
      instruction:'At the end of the road, turn left, then take the next road on the right, please.',
      instructAt:p(167.6,55.4),
      // (Set going as the car comes along Drapers Way, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(131.2,65.4),delay:0}],
      endAt:p(109.5,117.6),
      // The way in, Primett Road ahead, where the silver car comes from, behind the car, where it goes, and the car park's way in.
      quiet:[{x:120,z:112,radius:14},{x:128,z:145,radius:24},{x:115,z:88,radius:18},{x:110,z:116,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(117.8,95.4)},frame:{yaw:0,pitch:22},state:'On Primett Road, the way in to the test centre car park ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(120.3,106.8)},when:{actor:'oncoming-car',at:p(126.2,140)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into the test centre car park.'},
        clear:{pause:{kind:'stop',at:p(120.3,106.8)},when:{actor:'oncoming-car',at:p(116,99.3)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn right.'}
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
              message:'The silver car coming up Primett Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming up Primett Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the way in',
              message:'Before you turn, look into the way in to the car park (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming up Primett Road: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into the way in to the car park, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
