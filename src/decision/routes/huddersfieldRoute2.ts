import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEFT_CAR,ONCOMING_CAR,RING_CAR,ROBIN_CAR} from './huddersfieldRoute2Paths';

/**
 * Huddersfield, Long Hill Road and Bradford Road: eight challenges from the test centre at the Chestnut Centre,
 * Sheepridge: right out of Chestnut Street on to Sheepridge Road, left into Wiggan Lane over someone crossing its
 * mouth, right from Bradley Boulevard into Long Hill Road across oncoming traffic, ahead at the Robin Hood Road
 * mini-roundabout, the second exit at the Bradford Road (A641) roundabout, pulling up and moving off on Ashbrow Road, and
 * right back into Chestnut Street over someone crossing its mouth. Chosen from the map and the published evidence
 * (content/packs/huddersfield/ROUTES.md). Scene huddersfield-route-2 (OpenStreetMap). A practice route, not a confirmed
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  'wiggan-turn':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(478.5,152.9)},when:{actor:'wiggan-pedestrian',at:p(503.2,130)},frame:{yaw:15,pitch:40,shift:-4},
    state:'Coming up to Wiggan Lane on Sheepridge Road, to turn left.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'long-hill-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(363.3,-107.9)},when:{actor:'oncoming-car',at:p(329.6,-68.4)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Bradley Boulevard to turn right into Long Hill Road.'}},
  // (At the line: the roundabout's island and the corner hide the traffic coming round until there.)
  'bradford-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-390.2,-228)},when:{actor:'ring-car',at:p(-405.2,-219.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Bradford Road roundabout.'}},
  'test-centre-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(252.7,330)},when:{actor:'chestnut-pedestrian',at:p(269.7,324.5)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'Waiting on Sheepridge Road to turn right into Chestnut Street.'}}
};

export const HUDDERSFIELD_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'huddersfield-2',
  title:'Huddersfield: Long Hill Road and Bradford Road',
  scene:'huddersfield-route-2',
  briefing:'Huddersfield, Long Hill Road and Bradford Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:305.11,z:331.81,headingDeg:268.01},
  // Chestnut Street, Sheepridge Road, Wiggan Lane, New House Road, Bradley Boulevard, Long Hill Road and its
  // mini-roundabouts, Bradford Road (A641) and its roundabout, Ashbrow Road and its mini-roundabout, Sheepridge Road
  // and back into Chestnut Street.
  through:pts([[365,221],[489,60],[439,-85],[184,-233],[-79,-344],[-394,-69],[-508,208],[-299,372],[-19,370],[235,355],[325,328]]),
  // Waiting to turn right into Long Hill Road: kept 0.5 m left (Bradley Boulevard is 6 m wide there; the grey car coming
  // the other way keeps 0.6 m nearer its own kerb to pass). Then pulled in to the kerb on Ashbrow Road (no cars parked on
  // that side there: room for the cyclist to pass).
  shifts:[{from:p(371.1,-118.3),to:p(363.3,-107.9),left:.5},{from:p(-247.8,356.2),to:p(-232.5,348.8),left:.5}],
  actors:[
    {id:'left-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(LEFT_CAR)},
    // Along the pavement of Sheepridge Road, across the mouth of Wiggan Lane from the right.
    {id:'wiggan-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,
      path:pts([[509.2,130.4],[506.2,130.2],[503.2,130],[500.2,129.8],[498.8,128.5]])},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)},
    {id:'robin-car',name:'red car',colour:'#b91c1c',speed:7,waits:true,path:pts(ROBIN_CAR)},
    {id:'ring-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(RING_CAR)},
    // Behind the car along Ashbrow Road, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // Along the pavement of Sheepridge Road, across the mouth of Chestnut Street.
    {id:'chestnut-pedestrian',name:'pedestrian',colour:'#1e3a8a',speed:1.3,kind:'pedestrian',waits:true,
      path:pts([[269.3,321.5],[269.7,324.5],[270.1,327.5],[270.5,330.5],[272,332]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The end of Chestnut Street, right on to Sheepridge Road',
      instruction:'When you\'re ready, drive on, and at the end of the road turn right, please.',
      instructAt:p(305.1,331.8),
      // (Set going as the car moves off, so it comes up Sheepridge Road as the car reaches the line.)
      starts:[{actor:'left-car',at:p(305.1,331.8),delay:0}],
      endAt:p(270.5,306.6),
      // The junction, Sheepridge Road to the left, where the white car comes from, and to the right, where it goes.
      quiet:[{x:262,z:324,radius:14},{x:236,z:352,radius:20},{x:288,z:290,radius:18}],
      place:{
        line:{pause:{kind:'stop',at:p(267.6,327.6)},when:{actor:'left-car',at:p(250.7,332.4)},frame:{yaw:60,pitch:32},
          state:'At the end of Chestnut Street, at the edge of Sheepridge Road.'},
        clear:{pause:{kind:'stop',at:p(267.6,327.6)},when:{actor:'left-car',at:p(282,292.2)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of Sheepridge Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-right','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left too: turning right, you join the far lane of Sheepridge Road, and its traffic comes from the left.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Sheepridge Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Sheepridge Road from the left was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-left','signal-right','give-way'],['signal-right','look-left','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the white car coming up Sheepridge Road from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go: turning right, you cross the near lane of Sheepridge Road, and its traffic comes from the right.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the white car went by. Look left again just before you go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Sheepridge Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Sheepridge Road was clear both ways.'
        }
      ]
    },
    {
      id:'wiggan-turn',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'Sheepridge Road, left into Wiggan Lane',
      instruction:'Take the next road on the left, please.',
      instructAt:p(411.0,185.6),
      // (Set going as the direction is given, so they are crossing as the car comes up to the corner.)
      starts:[{actor:'wiggan-pedestrian',at:p(456.8,163.1),delay:0}],
      endAt:p(502.4,122.3),
      // The corner, Wiggan Lane, Deighton Road ahead and Sheepridge Road behind.
      quiet:[{x:504,z:134,radius:16},{x:500,z:110,radius:16},{x:525,z:125,radius:14},{x:480,z:152,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(478.5,152.9)},frame:{yaw:10,pitch:26},
          state:'On Sheepridge Road, coming up to Wiggan Lane on the left.'},
        line:{pause:{kind:'stop',at:p(496,143.2)},when:{actor:'wiggan-pedestrian',at:p(503.2,130)},frame:{yaw:25,pitch:30},
          state:'At the corner of Wiggan Lane. Someone is crossing its mouth.'},
        clear:{pause:{kind:'stop',at:p(496,143.2)},when:{actor:'wiggan-pedestrian',at:p(498.8,128.5)},frame:{yaw:20,pitch:30},
          state:'Still at the corner.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind and the person crossing know you are turning into Wiggan Lane.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Junctions - approach speed',title:'Did not slow for the turn',
              message:'Slow down for the corner: someone was stepping into the mouth of Wiggan Lane.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Junctions - approach speed',title:'Sped up into the turn',
              message:'Someone was crossing the road you were turning into. Speeding up would put them at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: someone was crossing the mouth of Wiggan Lane.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-left'],
          rules:[
            {kind:'unsafe',id:'turned-into-pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned into the person crossing',
              message:'Someone crossing the road you are turning into has priority over you. They were in the mouth of Wiggan Lane, in your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone crossing the road you are turning into has priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Wiggan Lane',
              message:'Before you turn, look into Wiggan Lane again: someone else may be stepping off the kerb.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across and Wiggan Lane was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','go'],['mirror-left','look-left','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Wiggan Lane again, then turn: the pedestrian was across.'
        }
      ]
    },
    {
      id:'long-hill-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Bradley Boulevard, right into Long Hill Road',
      // (Given on New House Road: its end, a T 26 m on, comes first, left on to Bradley Boulevard.)
      instruction:'At the end of the road, turn left, then take the next road on the right, please.',
      instructAt:p(376.8,-125.6),
      // (Set going as the direction is given, so it comes up Bradley Boulevard as the car comes up to wait.)
      starts:[{actor:'oncoming-car',at:p(402.1,-117.5),delay:0}],
      endAt:p(346,-106.4),
      // The junction, Bradley Boulevard to the south-west, where the grey car comes from, Long Hill Road, and the lane
      // beside the car, where the grey car goes.
      quiet:[{x:356,z:-101,radius:16},{x:322,z:-57,radius:26},{x:336,z:-114,radius:14},{x:386,z:-128,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(372.3,-120)},frame:{yaw:0,pitch:20},state:'On Bradley Boulevard at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(363.3,-107.9)},when:{actor:'oncoming-car',at:p(329.6,-68.4)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Long Hill Road.'},
        clear:{pause:{kind:'stop',at:p(363.3,-107.9)},when:{actor:'oncoming-car',at:p(385.4,-130.9)},frame:{yaw:40,pitch:32},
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
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The grey car coming up Bradley Boulevard towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming up Bradley Boulevard towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Long Hill Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Long Hill Road is clear to turn into, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'long-hill-mini',
      title:'Mini-roundabout, ahead',
      where:'Long Hill Road at the Robin Hood Road mini-roundabout, second exit, ahead on Long Hill Road',
      instruction:'At the mini-roundabout, take the second exit, please.',
      instructAt:p(172.3,-240.0),
      // (Seen waiting at Robin Hood Road's line from the approach; set going once the car is round.)
      starts:[{actor:'robin-car',at:p(80.5,-290.7),delay:1}],
      endAt:p(80.5,-290.7),
      // The mini-roundabout, Sylvan Ridge on the right, Long Hill Road west, the way off, and Robin Hood Road, where the
      // red car waits.
      quiet:[{x:95,z:-286,radius:16},{x:99,z:-300,radius:14},{x:74,z:-296,radius:14},{x:85,z:-272,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(107.7,-277.9)},frame:{yaw:15,pitch:30,shift:-2},
          state:'On Long Hill Road at the mini-roundabout. Nothing is coming from the right; a car waits at Robin Hood Road, on your left.'}
      },
      stages:[
        {
          id:'approach',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','look-right','look-left','give-way','go'],
          neutral:['mirror-right','mirror-left','look-left'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round to the right, into Sylvan Ridge: you are going ahead.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal not needed',
              message:'Going ahead at a mini-roundabout this small, give no signal: a left signal on the approach says you are turning into Robin Hood Road, and the red car waiting there would be misled.'}},
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go on to the mini-roundabout: traffic coming from Sylvan Ridge, on the right, has priority.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Gave way when there was no need',
              message:'Nothing was coming from the right. The red car waiting at Robin Hood Road, on your left, gives way to you: there was no one to give way to.'}}
          ],
          accepted:[['mirror-interior','look-right','go'],['mirror-interior','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Interior mirror, no signal, look right, then carry on without stopping: nothing was coming from the right, and the red car waiting on your left gives way to you.'
        }
      ]
    },
    {
      id:'bradford-roundabout',
      title:'Roundabout, ahead',
      where:'Bradford Road (A641) at the roundabout south of Long Hill Road, second exit, on along Bradford Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-387.6,-278.9),
      // (Set going as the direction is given, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-387.6,-278.9),delay:0}],
      endAt:p(-384.1,-182.1),
      // The entry, the roundabout, the road by the shops, where the blue car comes from, and Bradford Road south, where
      // it and the car go.
      quiet:[{x:-391,z:-230,radius:14},{x:-396,z:-206,radius:18},{x:-420,z:-205,radius:14},{x:-384,z:-182,radius:14},{x:-410,z:-180,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-392.8,-255.4)},frame:{yaw:0,pitch:22},state:'Coming down Bradford Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-390.2,-228)},when:{actor:'ring-car',at:p(-405.2,-219.2)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-390.2,-228)},when:{actor:'ring-car',at:p(-383.2,-187.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the Asda entrance, the exit before yours.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round the roundabout from the road by the shops, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from the road by the shops, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off down Bradford Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off down Bradford Road.'
        }
      ]
    },
    {
      id:'ashbrow-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Ashbrow Road, before the Bradley Boulevard mini-roundabout',
      instruction:'Pull up on the left at a convenient place, please.',
      // (Given as the car comes on to Ashbrow Road: the stop is well along it, past the bus stop and the parked cars.)
      instructAt:p(-399,344.3),
      starts:[{actor:'cyclist',at:p(-270.8,363),delay:0}],
      endAt:p(-232.5,348.8),
      selfCancel:false,
      // The pull-up, and Ashbrow Road behind it.
      quiet:[{x:-232,z:349,radius:34},{x:-275,z:364,radius:18},{x:-410,z:344,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-253.5,358.1)},frame:{yaw:-15,pitch:28},state:'On Ashbrow Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-232.5,348.8)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the side roads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of the side road could not see past you.'}},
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
      id:'ashbrow-move-off',
      turn:'right',
      title:'Moving off',
      where:'Ashbrow Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-232.5,348.8),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-270.8,363),delay:0}],
      endAt:p(-212.2,338),
      quiet:[{x:-232,z:349,radius:40},{x:-275,z:364,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-232.5,348.8)},when:{actor:'cyclist',at:p(-251.2,358.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-232.5,348.8)},when:{actor:'cyclist',at:p(-205.8,335.1)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Ashbrow Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'test-centre-turn',
      turn:'right',
      title:'Right turn, someone crossing the side road',
      where:'Sheepridge Road, right into Chestnut Street and the test centre',
      instruction:'Take the next road on the right, please.',
      instructAt:p(212.2,379.4),
      // (Set going as the direction is given, so they are crossing as the car comes up to turn.)
      starts:[{actor:'chestnut-pedestrian',at:p(212.2,379.4),delay:0}],
      endAt:p(290.5,329.3),
      // The junction, Chestnut Street, and Sheepridge Road both ways.
      quiet:[{x:262,z:324,radius:16},{x:285,z:328,radius:14},{x:290,z:290,radius:24},{x:236,z:352,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(231.2,356.2)},frame:{yaw:0,pitch:20},state:'On Sheepridge Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(252.7,330)},when:{actor:'chestnut-pedestrian',at:p(269.7,324.5)},frame:{yaw:-20,pitch:32},
          state:'Waiting to turn right into Chestnut Street. Someone is crossing its mouth.'},
        clear:{pause:{kind:'stop',at:p(252.7,330)},when:{actor:'chestnut-pedestrian',at:p(272,332)},frame:{yaw:-20,pitch:32},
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
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-into-pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned into the person crossing',
              message:'Someone crossing the road you are turning into has priority over you. They were in the mouth of Chestnut Street, in your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone crossing the road you are turning into has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Chestnut Street',
              message:'Before you turn, look into Chestnut Street again: someone else may be stepping off the kerb.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The pedestrian was across and nothing was coming down Sheepridge Road: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look into Chestnut Street again, then turn: the pedestrian was across and nothing was coming.'
        }
      ]
    }
  ]
},BEFORE));
