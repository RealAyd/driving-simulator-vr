import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,EMERGE_CAR,LEAVE_CAR,MINI_CAR,ONCOMING_CAR,RING_CAR} from './derbyAlvastonRoute1Paths';

/**
 * Derby (Alvaston), Shardlow Road and Boulton Lane: eight challenges from the test centre off Belmore Way, Alvaston:
 * right out of the test centre's way out on to Belmore Way, ahead at the Raynesway Park roundabout on to Raynesway,
 * right from Shardlow Road into Nunsfield Drive, left out of Nunsfield Drive on to Boulton Lane, left at the Brackens
 * Lane mini-roundabout into Crayford Road, pulling up and moving off on Holbrook Road, and the signal crossing on
 * Shardlow Road at Blue Peter Island on the way back, by Field Lane, Shardlow Road, Raynesway and Belmore Way. Chosen
 * from the map and the published evidence (content/packs/derby-alvaston/ROUTES.md). Scene derby-alvaston-route-1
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

/** The side roads along Boulton Lane between Nunsfield Drive and the Brackens Lane mini-roundabout, each a little way
 * in from its mouth (Courtland Drive, Alward's Close, Longshaw Gardens, Rosedale Avenue, Franklyn Drive, St Mary's
 * Close, Oak Drive, Rockhouse Road, Maple Drive, Thanet Drive): kept quiet while the car is on Boulton Lane, so nothing
 * pulls out just ahead of it. (In traffic, a car out of Oak Drive led the car into the mini-roundabout and stood in it,
 * waiting for the green car, which was waiting for the learner's.) Each is on a point of the road's own line, so the
 * road reads as closed. */
const BOULTON_SIDE_ROADS=[{x:65.3,z:269.4,radius:8},{x:-61.2,z:252.8,radius:8},{x:-44.2,z:308.3,radius:7},{x:-112.2,z:326.8,radius:8},
  {x:-103.6,z:441.1,radius:8},{x:-199.9,z:493.8,radius:8},{x:-191.7,z:605.2,radius:8},{x:-279.2,z:541.9,radius:8},{x:-283.2,z:619,radius:8},
  {x:-322.2,z:696.5,radius:8}];

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the traffic coming round is in view only from the entry, close in on the right.)
  'raynesway-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(177.8,-550.3)},when:{actor:'ring-car',at:p(190.5,-536.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Raynesway Park roundabout.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'nunsfield-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(222.4,49.5)},when:{actor:'oncoming-car',at:p(239.3,87)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Shardlow Road to turn right into Nunsfield Drive.'}},
  // (At the line: the houses on the corner hide Boulton Lane until there.)
  'nunsfield-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(26,163.7)},when:{actor:'emerge-car',at:p(30,135.2)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Nunsfield Drive.'}},
  'brackens-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-450.15,705.56)},when:{actor:'mini-car',at:p(-468.7,706.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Brackens Lane mini-roundabout.'}},
  'shardlow-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(188.3,-6.9)},lights:'red',when:{actor:'shardlow-pedestrian',at:p(167.2,-30.2)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Shardlow Road. The lights are red.'}}
};

export const DERBY_ALVASTON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'derby-alvaston-1',
  title:'Derby (Alvaston): Shardlow Road and Boulton Lane',
  scene:'derby-alvaston-route-1',
  briefing:'Derby (Alvaston), Shardlow Road and Boulton Lane: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-19.77,z:-820.76,headingDeg:59.53},
  // The test centre's way out, Belmore Way, the Raynesway Park roundabout, Raynesway, Raynesway Island, Shardlow Road,
  // Blue Peter Island, Shardlow Road, Nunsfield Drive, Boulton Lane, the Brackens Lane mini-roundabout, Crayford Road,
  // Holbrook Road, Field Lane, Shardlow Road, Blue Peter Island, Raynesway Island, Raynesway, the Raynesway Park
  // roundabout and Belmore Way back towards the test centre.
  through:pts([[75,-700],[165,-549],[225,-504],[113,-314],[86,-263],[98,-167],[176,-26],[208,28],[185,131],[100,189],[-102,375],[-264,556],[-430,690],
    [-428,748],[-373,817],[-257,849],[-125,743],[37,674],[127,637],[211,460],[300,285],[283,169],[208,28],[166,-28],[115,-105],[79,-175],[106,-321],
    [195,-448],[159,-539],[72,-680],[55,-780]]),
  shifts:[
    // And wider of the first of them, on the bend before it.
    {from:p(63.7,-622.7),to:p(66,-614),left:-.6},
    // Past the cars parked on Belmore Way's bend: a little wider of the last of them.
    {from:p(77,-590),to:p(84,-580),left:-.25},
    // Joining the Raynesway Park roundabout from Belmore Way: out from the chevron signs on the middle island.
    {from:p(186.5,-553.8),to:p(192,-558.5),left:.4},
    // Pulled in to the kerb on Holbrook Road (no cars parked along this stretch: room for the cyclist to pass).
    {from:p(-188.92,793.62),to:p(-152,763.57),left:.7},
    // Leaving the Raynesway Park roundabout for Belmore Way on the way back: wide of the street name sign on the
    // nose between the roundabout and the narrow way out.
    {from:p(197.5,-527),to:p(186,-532),left:.3}],
  // Brackens Lane, from before the learner is near: everyday cars going into it met the question's green car coming out, and one touched it.
  clear:[{x:-502,z:686,radius:20,from:p(-240.4,543.9),to:p(-454.5,716.9)}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)},
    {id:'emerge-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(EMERGE_CAR)},
    {id:'mini-car',name:'green car',colour:'#15803d',speed:8,path:pts(MINI_CAR)},
    // On the crossing on Shardlow Road, from the island between the carriageways across the car's lane, on the red.
    {id:'shardlow-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[169,-32],[163.3,-26.3],[165.6,-23.8]])},
    // Along Holbrook Road from behind the car at the kerb, past it, and on.
    {id:'cyclist',name:'cyclist',colour:'#ca8a04',speed:6.5,kind:'cyclist',path:pts(CYCLIST)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, right on to Belmore Way',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(-19.8,-820.8),
      // (Set going as the car moves off, so it comes along Belmore Way as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(-19.8,-820.8),delay:0}],
      endAt:p(31.87,-816.23),
      // The way out, Belmore Way to the right, where the orange car comes from, and to the left, where it goes.
      quiet:[{x:8,z:-838,radius:16},{x:30,z:-814,radius:22},{x:55,z:-778,radius:24},{x:-6,z:-868,radius:24}],
      place:{
        line:{pause:{kind:'stop',at:p(5.47,-836.33)},when:{actor:'leave-car',at:p(27.9,-816.7)},frame:{yaw:-60,pitch:32},
          state:'At the end of the test centre\'s way out, at the edge of Belmore Way.'},
        clear:{pause:{kind:'stop',at:p(5.47,-836.33)},when:{actor:'leave-car',at:p(-3.5,-864.6)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of Belmore Way.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic on Belmore Way coming from the right is in the lane you cross.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Belmore Way know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Belmore Way from the right was close, in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the orange car coming from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Belmore Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Belmore Way was clear.'
        }
      ]
    },
    {
      id:'raynesway-roundabout',
      title:'Roundabout, ahead',
      where:'Belmore Way at the Raynesway Park roundabout, second exit on to Raynesway',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(132.97,-548.57),
      // (Set going as the car comes up to the line: it joins the roundabout from Raynesway, just past its stop line.)
      starts:[{actor:'ring-car',at:p(82.4,-582.7),delay:0}],
      endAt:p(237.55,-538),
      // The entry, the roundabout's west and south sides, where the black car comes round from Raynesway, and
      // Raynesway to the north, where it goes.
      quiet:[{x:180,z:-551,radius:14},{x:196,z:-532,radius:16},{x:210,z:-512,radius:14},{x:183,z:-574,radius:20},{x:205,z:-566,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(158.44,-546.03)},frame:{yaw:0,pitch:22},state:'Approaching the Raynesway Park roundabout.'},
        line:{pause:{kind:'stop',at:p(177.8,-550.3)},when:{actor:'ring-car',at:p(190.5,-536.3)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(177.8,-550.3)},when:{actor:'ring-car',at:p(182.4,-577.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Raynesway to the north.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round past Raynesway: everyone waiting at the next entries would be misled.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Raynesway, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Raynesway, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off up Raynesway and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off up Raynesway.'
        }
      ]
    },
    {
      id:'nunsfield-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Shardlow Road, right into Nunsfield Drive',
      instruction:'Take the next road on the right, please.',
      instructAt:p(189.2,-10.1),
      // (Set going as the car comes along Shardlow Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(187.27,-8.64),delay:0}],
      endAt:p(215.66,76.83),
      // The junction, Shardlow Road to the south-east, where the grey car comes from, Nunsfield Drive, and the end of
      // Elvaston Lane opposite.
      quiet:[{x:226,z:58,radius:20},{x:244,z:96,radius:26},{x:212,z:80,radius:18},{x:238,z:40,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(205.4,19.39)},frame:{yaw:0,pitch:20},state:'On Shardlow Road.'},
        centre:{pause:{kind:'stop',at:p(222.4,49.5)},when:{actor:'oncoming-car',at:p(239.3,87)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Nunsfield Drive.'},
        clear:{pause:{kind:'stop',at:p(222.4,49.5)},when:{actor:'oncoming-car',at:p(206.4,27.4)},frame:{yaw:40,pitch:32},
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
              message:'Move to just left of the middle of the road to turn right: anyone behind can pass on your left.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The grey car coming along Shardlow Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Shardlow Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Nunsfield Drive',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'required',id:'check-opposite',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look into Elvaston Lane',
              message:'This is a crossroads: look into Elvaston Lane on your left as well, as a driver coming out of it may be going ahead or turning.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Elvaston Lane and Nunsfield Drive, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'nunsfield-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Nunsfield Drive, left on to Boulton Lane',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(87.33,186.38),
      // (Set going as the car comes along Nunsfield Drive, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(87.33,186.38),delay:0}],
      endAt:p(9.89,181.73),
      // (Kept quiet on down Boulton Lane, for its side roads: until the mini-roundabout's own quiet has begun.)
      quietUntil:p(-305,588),
      // The junction, Boulton Lane to the right, where the blue car comes from, and to the left, where it goes; and
      // the side roads on the way to the mini-roundabout.
      quiet:[{x:20,z:160,radius:20},{x:36,z:120,radius:26},{x:4,z:196,radius:22},...BOULTON_SIDE_ROADS],
      place:{
        approach:{pause:{kind:'moving',at:p(51.06,173.04)},frame:{yaw:0,pitch:22},state:'Approaching the end of Nunsfield Drive.'},
        line:{pause:{kind:'stop',at:p(26,163.7)},when:{actor:'emerge-car',at:p(30,135.2)},frame:{yaw:-70,pitch:26},state:'At the end of Nunsfield Drive.'},
        clear:{pause:{kind:'stop',at:p(26,163.7)},when:{actor:'emerge-car',at:p(-2.8,208.3)},frame:{yaw:-30,pitch:26},state:'Still at the end of Nunsfield Drive.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Boulton Lane knows where you are going.'}},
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
              message:'Look right first: turning left, you join the near lane of Boulton Lane, and its traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Boulton Lane from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Boulton Lane from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be overtaking towards you, or crossing the end of Nunsfield Drive on foot.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Boulton Lane was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Boulton Lane was clear.'
        }
      ]
    },
    {
      id:'brackens-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Boulton Lane at the Brackens Lane mini-roundabout, left into Crayford Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-406.28,670.51),
      // (Set going as the car comes up to the mini-roundabout, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(-406.28,670.51),delay:0}],
      endAt:p(-442.48,730.18),
      // (Kept quiet until the car has turned left into Holbrook Road, for that road's mouth: in traffic, a car coming
      // out of it passed 0.35 m from the car turning in.)
      quietUntil:p(-294,876.6),
      // The mini-roundabout, Brackens Lane to the right, where the green car comes from, Crayford Road to the left,
      // where it goes, and the car's own approach; the side roads on Boulton Lane; and the mouth of Holbrook Road.
      quiet:[{x:-460,z:714,radius:14},{x:-486,z:696,radius:26},{x:-438,z:736,radius:22},{x:-440,z:698,radius:12},...BOULTON_SIDE_ROADS,
        {x:-299,z:882.5,radius:9}],
      place:{
        approach:{pause:{kind:'moving',at:p(-434.67,692.62)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-450.15,705.56)},when:{actor:'mini-car',at:p(-468.7,706.1)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-450.15,705.56)},when:{actor:'mini-car',at:p(-436.7,736.9)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so everyone at the mini-roundabout knows you are turning into Crayford Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming along Brackens Lane, on your right.'}}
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
              message:'The green car coming along Brackens Lane, on your right, was at the mini-roundabout, going ahead across your way into the road you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming along Brackens Lane, on your right, was there first, going ahead in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went across. Look right again, along Brackens Lane, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on down Crayford Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone.'
        }
      ]
    },
    {
      id:'holbrook-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Holbrook Road, past Tonbridge Drive',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-200.46,803.01),
      // (The cyclist is set going by the move-off, once the car is stopped: set going here, it would catch the car up
      // and pass it before it stopped, whenever traffic held the car up on Holbrook Road.)
      starts:[],
      endAt:p(-152,763.57),
      selfCancel:false,
      // The pull-up, and the mouth of Tonbridge Drive behind.
      quiet:[{x:-152,z:764,radius:34},{x:-203,z:806,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-188.92,793.62)},frame:{yaw:-15,pitch:28},state:'On Holbrook Road, just past Tonbridge Drive.'},
        stopped:{pause:{kind:'stop',at:p(-152,763.57)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the side roads and short of the narrow stretch ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Tonbridge Drive could not see past you.'}},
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
      id:'holbrook-move-off',
      turn:'right',
      title:'Moving off',
      where:'Holbrook Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-152,763.57),
      // (Set going as the car stops at the kerb, 60 m behind it.)
      starts:[{actor:'cyclist',at:p(-152,763.57),delay:0}],
      endAt:p(-133.54,748.55),
      // (Kept quiet on through Holbrook Road's single-lane stretch ahead: no room there to meet traffic.)
      quietUntil:p(-14.79,683.81),
      quiet:[{x:-152,z:764,radius:40},{x:-203,z:806,radius:18},{x:-94,z:721,radius:24},{x:-60,z:705,radius:24},{x:-26,z:689,radius:24}],
      place:{
        check:{pause:{kind:'stop',at:p(-152,763.57)},when:{actor:'cyclist',at:p(-163.8,774.4)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-152,763.57)},when:{actor:'cyclist',at:p(-136.8,752.2)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Holbrook Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'shardlow-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Shardlow Road, the signal crossing at Blue Peter Island',
      instruction:'Follow the road ahead, please.',
      instructAt:p(204.14,23.48),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'shardlow-pedestrian',at:p(204.14,23.48),delay:0}],
      lights:p(168.4,-27.1),
      endAt:p(153.44,-42.27),
      // The crossing and the approach to it, and the way on as far as Blue Peter Island (not the roundabout itself:
      // traffic goes on round it).
      quiet:[{x:167,z:-29,radius:22},{x:184,z:-10,radius:18},{x:157,z:-39,radius:9}],
      place:{
        approach:{pause:{kind:'moving',at:p(188.3,-6.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(174.8,-23.3)},lights:'red',when:{actor:'shardlow-pedestrian',at:p(167.2,-30.2)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(174.8,-23.3)},lights:'red',when:{actor:'shardlow-pedestrian',at:p(163.3,-26.3)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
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
    }
  ]
},BEFORE));
