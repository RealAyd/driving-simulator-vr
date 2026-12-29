import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,DERI_CAR,ONCOMING_CAR,PARC_CAR,RING_CAR,RING_CAR_2} from './cardiffLlanishenRoute4Paths';

/**
 * Cardiff (Llanishen), Thornhill Road and Heol y Deri: eight challenges from the test centre on Lambourne Crescent: left
 * out of Lambourne Crescent on to Parc Tŷ Glas, the third exit at the Morrisons roundabout on to Thornhill Road, the zebra
 * crossing on Thornhill Road, left out of Heol Llanishen Fach on to Heol y Deri, pulling up and moving off on Heol y Deri,
 * the second exit at the Morrisons roundabout from Beulah Road, and right into Lambourne Crescent across oncoming traffic.
 * Chosen from the map and the recorded test routes (content/packs/cardiff-llanishen/ROUTES.md). Scene
 * cardiff-llanishen-route-4 (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the buildings on the corner hide Parc Tŷ Glas to the right until there.)
  'lambourne-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(845,406.2)},when:{actor:'parc-car',at:p(875.8,396.7)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the give way line at the end of Lambourne Crescent.'}},
  'morrisons-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(163,122.5)},when:{actor:'ring-car',at:p(158.5,115.2)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Morrisons roundabout.'}},
  'thornhill-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(157.7,-196.6)},when:{actor:'zebra-pedestrian',at:p(161.4,-218.9)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Thornhill Road, the zebra crossing just ahead.'}},
  // (At the line: the houses on the corner hide Heol y Deri to the right until there.)
  'deri-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-865.5,-73.4)},when:{actor:'deri-car',at:p(-887,-85.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line at the end of Heol Llanishen Fach.'}},
  'beulah-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(143.1,126.1)},when:{actor:'ring-car-2',at:p(150.1,131)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Morrisons roundabout.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'lambourne-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(839.6,396.3)},when:{actor:'oncoming-car',at:p(881.8,396.8)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Parc Tŷ Glas to turn right into Lambourne Crescent.'}}
};

export const CARDIFF_LLANISHEN_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'cardiff-llanishen-4',
  title:'Cardiff (Llanishen): Thornhill Road and Heol y Deri',
  scene:'cardiff-llanishen-route-4',
  briefing:'Cardiff (Llanishen), Thornhill Road and Heol y Deri: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:847.25,z:450.08,headingDeg:356.87},
  // Lambourne Crescent, Parc Tŷ Glas north (the west side), Tŷ Glas Avenue and Tŷ Glas Road west to the Morrisons
  // roundabout, Thornhill Road north, Heol Llanishen Fach west, Heol y Deri south, Beulah Road east to the roundabout, Tŷ
  // Glas Road, Ashbourn Way, Malvern Drive, Parc Tŷ Glas and Lambourne Crescent to the finish.
  through:pts([[780,397],[692,194],[656,-80],[334,-40],[139,0],[104,-417],[-200,-357],[-874,-68],[-600,300],[-364,415],[67,170],[270,49],[454,86],[552,332],[631,426],[740,396],[850,420]]),
  // (Tŷ Glas Avenue's lights at Tŷ Glas Road: everyday cars turning right from both sides stood nose to nose in the middle, the learner's queue behind them.)
  clear:[{x:584,z:-163,radius:14,from:p(708,-14.6),to:p(560,-166)}],
  // 1 m left into the Morrisons roundabout from Tŷ Glas Road (as planned, the line ran over the keep-left bollard at the island's nose); and pulled in to the kerb on Heol y Deri (room for the cyclist to pass).
  shifts:[{from:p(-660.9,214.3),to:p(-644.9,237.3),left:.5}],
  actors:[
    {id:'parc-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(PARC_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:7,path:pts(RING_CAR)},
    // On the zebra on Thornhill Road, from the pavement on the car's left across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[157.5,-219.3],[160.3,-219],[163.1,-218.7],[165.9,-218.4],[168.7,-218.1]])},
    {id:'deri-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(DERI_CAR)},
    // Along Heol y Deri from behind the car at the kerb, past it, and on south.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car-2',name:'grey car',colour:'#555b63',speed:7,path:pts(RING_CAR_2)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'lambourne-emerge',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The end of Lambourne Crescent, left on to Parc Tŷ Glas',
      instruction:'At the end of the road, turn left, please.',
      // (The start of the car's planned line.)
      instructAt:p(847.2,449.6),
      // (Set going as the car moves off, so it comes along Parc Tŷ Glas as the car reaches the end.)
      starts:[{actor:'parc-car',at:p(847.2,449.6),delay:0}],
      endAt:p(815.3,399.9),
      // The end of Lambourne Crescent, Parc Tŷ Glas to the right, where the white car comes from, and to the left, where it goes.
      quiet:[{x:846,z:397,radius:14},{x:880,z:392,radius:24},{x:810,z:400,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(846.1,428.1)},frame:{yaw:0,pitch:22},state:'On Lambourne Crescent, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(845,406.2)},when:{actor:'parc-car',at:p(875.8,396.7)},frame:{yaw:-70,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(845,406.2)},when:{actor:'parc-car',at:p(811.5,400.1)},frame:{yaw:-20,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Parc Tŷ Glas know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Parc Tŷ Glas, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Parc Tŷ Glas from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Parc Tŷ Glas from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming the other way along Parc Tŷ Glas, and anyone crossing the end of the road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Parc Tŷ Glas was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Parc Tŷ Glas was clear.'
        }
      ]
    },
    {
      id:'morrisons-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Tŷ Glas Road at the Morrisons roundabout, third exit, on to Thornhill Road',
      instruction:'At the roundabout, turn right, the third exit, please.',
      instructAt:p(236.3,79.8),
      // (Set going as the car comes along Tŷ Glas Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(236.3,79.8),delay:0}],
      endAt:p(143.5,62.1),
      // The entry, the roundabout, Thornhill Road, where the black car comes from, and Caerphilly Road, where it goes.
      quiet:[{x:155,z:124,radius:14},{x:148,z:80,radius:18},{x:164,z:165,radius:16},{x:185,z:108,radius:14},{x:167,z:190,radius:14},{x:172,z:215,radius:22},{x:178,z:252,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(182.6,111.2)},frame:{yaw:0,pitch:22},state:'On Tŷ Glas Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(163,122.5)},when:{actor:'ring-car',at:p(158.5,115.2)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(163,122.5)},when:{actor:'ring-car',at:p(164.6,164.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Thornhill Road, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Caerphilly Road: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Thornhill Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Thornhill Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off down Caerphilly Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off down Caerphilly Road. Keep the right signal on until you pass Beulah Road, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'thornhill-zebra',
      title:'Zebra crossing',
      where:'Thornhill Road, the zebra crossing north of the Morrisons roundabout',
      instruction:'Follow the road ahead, please.',
      instructAt:p(147.8,-146.8),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(152.4,-169.2),delay:0}],
      endAt:p(162.5,-235.4),
      // The zebra and the approach the car comes along.
      quiet:[{x:163.1,z:-218.7,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(157.7,-196.6)},frame:{yaw:0,pitch:22},state:'On Thornhill Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(160.6,-213.4)},when:{actor:'zebra-pedestrian',at:p(160.3,-219)},frame:{yaw:0,pitch:30},state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(160.6,-213.4)},when:{actor:'zebra-pedestrian',at:p(168.7,-218.1)},frame:{yaw:0,pitch:30},state:'Still at the zebra crossing.'}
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
      id:'deri-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Heol Llanishen Fach, left on to Heol y Deri',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-797.5,-119),
      // (Set going as the car comes along Heol Llanishen Fach, so it comes down Heol y Deri as the car reaches the end.)
      starts:[{actor:'deri-car',at:p(-797.5,-119),delay:0}],
      endAt:p(-851.4,-44.7),
      // The end of Heol Llanishen Fach, Heol y Deri to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-872,z:-70,radius:14},{x:-905,z:-110,radius:24},{x:-845,z:-35,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-848.2,-86.9)},frame:{yaw:0,pitch:22},state:'On Heol Llanishen Fach, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-865.5,-73.4)},when:{actor:'deri-car',at:p(-887,-85.3)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-865.5,-73.4)},when:{actor:'deri-car',at:p(-839.6,-31.4)},frame:{yaw:-20,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Heol y Deri know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Heol y Deri, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Heol y Deri from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Heol y Deri from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming the other way along Heol y Deri, and anyone crossing the end of the road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Heol y Deri was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Heol y Deri was clear.'
        }
      ]
    },
    {
      id:'deri-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Heol y Deri, between the zebra crossing and Maes y Deri',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-672.8,195.8),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-644.9,237.3),
      selfCancel:false,
      // The pull-up, and the stretch of Heol y Deri behind it.
      quiet:[{x:-644.9,z:237.3,radius:34},{x:-667.3,z:204.1,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-658.8,217.7)},frame:{yaw:-15,pitch:28},state:'On Heol y Deri.'},
        stopped:{pause:{kind:'stop',at:p(-644.9,237.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the zebra crossing behind and Maes y Deri ahead.'}},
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
      id:'deri-move-off',
      turn:'right',
      title:'Moving off',
      where:'Heol y Deri, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-644.9,237.3),
      // (Set going as the car stops at the kerb, 70 m behind it.)
      starts:[{actor:'cyclist',at:p(-644.9,237.3),delay:0}],
      endAt:p(-630.7,256.6),
      quiet:[{x:-644.9,z:237.3,radius:40},{x:-667.3,z:204.1,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-644.9,237.3)},when:{actor:'cyclist',at:p(-655.8,225.5)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-644.9,237.3)},when:{actor:'cyclist',at:p(-635.9,251.7)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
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
              message:'The cyclist had gone by, on along Heol y Deri, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'beulah-roundabout',
      title:'Roundabout, ahead',
      where:'Beulah Road at the Morrisons roundabout, second exit, on to Tŷ Glas Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(71,166),
      // (Set going as the car comes along Beulah Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car-2',at:p(71,166),delay:0}],
      endAt:p(189,103.2),
      // The entry, the roundabout, Caerphilly Road, where the grey car comes from, and Thornhill Road, where it goes.
      quiet:[{x:155,z:124,radius:14},{x:158,z:160,radius:18},{x:148,z:80,radius:16},{x:128,z:138,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(124.3,136.6)},frame:{yaw:0,pitch:22},state:'On Beulah Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(143.1,126.1)},when:{actor:'ring-car-2',at:p(150.1,131)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(143.1,126.1)},when:{actor:'ring-car-2',at:p(146.7,79.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Thornhill Road.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming round the roundabout from Caerphilly Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming round from Caerphilly Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone off up Thornhill Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone off up Thornhill Road. Signal left once you pass Thornhill Road.'
        }
      ]
    },
    {
      id:'lambourne-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Parc Tŷ Glas, right into Lambourne Crescent, back to the test centre',
      instruction:'Take the next road on the right, please.',
      instructAt:p(771.8,399.7),
      // (Set going as the car comes along Parc Tŷ Glas, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(771.8,399.7),delay:0}],
      endAt:p(849,433.3),
      // The end of Lambourne Crescent, Parc Tŷ Glas ahead, where the silver car comes from, and behind the car, where it goes.
      quiet:[{x:846,z:399,radius:16},{x:880,z:392,radius:24},{x:815,z:400,radius:20},{x:770,z:400,radius:26},{x:718,z:400,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(811.8,398.7)},frame:{yaw:0,pitch:20},state:'On Parc Tŷ Glas, Lambourne Crescent ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(839.6,396.3)},when:{actor:'oncoming-car',at:p(881.8,396.8)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Lambourne Crescent.'},
        clear:{pause:{kind:'stop',at:p(839.6,396.3)},when:{actor:'oncoming-car',at:p(814.6,400.4)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn right.'}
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming silver car',
              message:'The silver car coming along Parc Tŷ Glas towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Parc Tŷ Glas towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Lambourne Crescent',
              message:'Before you turn, look into Lambourne Crescent (on your right): someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Lambourne Crescent, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
