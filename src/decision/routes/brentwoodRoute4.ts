import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,EAGLE_CAR,MINI_CAR,WARLEY_CAR,WARLEY_ROAD_CAR} from './brentwoodRoute4Paths';

/**
 * Brentwood, Eagle Way and Warley Gap: eight challenges from the kerb on Junction Road, where the recorded tests set off
 * and finish: right at the end of Junction Road on to Warley Hill, ahead at The Drive mini-roundabout, left into Eagle
 * Way at the crossroads with someone crossing its mouth, right into Clive Road across oncoming traffic, pulling up and
 * moving off on Clive Road, right at the end of Warley Gap on to Warley Road, and left off Warley Hill back into Junction
 * Road with someone crossing its mouth. Chosen from the map and the recorded test routes (content/packs/brentwood/
 * ROUTES.md). Scene brentwood-route-4 (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the houses on the corner hide Warley Hill to the right until there.)
  'warley-hill-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(219.6,-493.8)},when:{actor:'warley-car',at:p(219.6,-463.6)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the give way line at the end of Junction Road.'}},
  'drive-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(63,-31.9)},when:{actor:'mini-car',at:p(48.2,-9.3)},frame:{yaw:-35,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'eagle-way-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-196.4,442.1)},when:{actor:'eagle-pedestrian',at:p(-191.9,450)},panel:'right',frame:{yaw:-20,pitch:40,shift:-3},
    state:'Slowed to turn into Eagle Way.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'clive-road-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(206.8,573.3)},when:{actor:'eagle-car',at:p(252.6,580.7)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Eagle Way to turn right into Clive Road.'}},
  // (At the line: the trees on the corner hide Warley Road to the right until there.)
  'warley-road-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-333.8,637.1)},when:{actor:'warley-road-car',at:p(-321.6,617.4)},frame:{yaw:-80,pitch:40,shift:-4},
    state:'At the give way line at the end of Warley Gap.'}},
  'junction-road-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(222.2,-476.9)},when:{actor:'junction-pedestrian',at:p(218.0,-491.7)},panel:'right',frame:{yaw:-20,pitch:40,shift:-3},
    state:'Slowed to turn into Junction Road.'}}
};

export const BRENTWOOD_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'brentwood-4',
  title:'Brentwood: Eagle Way and Warley Gap',
  scene:'brentwood-route-4',
  briefing:'Brentwood, Eagle Way and Warley Gap: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:97.95,z:-563.29,headingDeg:161.99},
  // Junction Road south-east, Warley Hill south through The Drive mini-roundabout to the crossroads, Eagle Way east,
  // Clive Road south, Warley Gap west, Warley Road north-east, Warley Hill north, and Junction Road to the finish.
  through:pts([[210,-420],[26,37],[-100,490],[165,571],[210,650],[0,712],[-270,568],[-111,312],[206,-378],[180,-500],[145,-509]]),
  // Pulled in to the kerb on Clive Road, at 30 mph (Warley Gap is a 60 mph road; room for the cyclist to pass); and 0.9 m left past the island in the one-way piece of the small Warley Hill / Pastoral Way ring going north (as planned, the car's right side crossed its kerb).
  // (Those the car's lane made needless are out: tools/centres/needless_shifts.mjs.)
  shifts:[{from:p(208.6,675.8),to:p(208.1,693.8),left:0.5}],
  actors:[
    {id:'warley-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(WARLEY_CAR)},
    {id:'mini-car',name:'yellow car',colour:'#eab308',speed:7,path:pts(MINI_CAR)},
    // Walking down the footway of Warley Hill, across the mouth of Eagle Way as the car comes to turn in.
    {id:'eagle-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-190.6,447],[-195,457]])},
    {id:'eagle-car',name:'silver car',colour:'#9ca3af',speed:10,path:pts(EAGLE_CAR)},
    // Along Clive Road from behind the car at the kerb, past it, and on into Warley Gap.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'warley-road-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(WARLEY_ROAD_CAR)},
    // Walking up the footway of Warley Hill, across the mouth of Junction Road as the car comes to turn in.
    {id:'junction-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[217.3,-487.1],[219.1,-497.9]])}
  ],
  challenges:[
    {
      id:'warley-hill-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Junction Road, right on to Warley Hill',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(119.1,-530),
      // (Set going as the car comes along Junction Road, so it comes up Warley Hill as the car reaches the end.)
      starts:[{actor:'warley-car',at:p(119.1,-530),delay:0}],
      endAt:p(222.8,-462.9),
      // The end of Junction Road, Warley Hill to the right, where the white car comes from, and to the left, where it goes.
      quiet:[{x:226,z:-489,radius:14},{x:234,z:-455,radius:26},{x:240,z:-530,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(198,-498.3)},frame:{yaw:0,pitch:22},state:'On Junction Road, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(219.6,-493.8)},when:{actor:'warley-car',at:p(219.6,-463.6)},frame:{yaw:-70,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(219.6,-493.8)},when:{actor:'warley-car',at:p(230.8,-525.4)},frame:{yaw:-20,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Warley Hill know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Warley Hill, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Warley Hill from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Warley Hill from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Warley Hill was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Warley Hill was clear.'
        }
      ]
    },
    {
      id:'drive-mini',
      title:'Mini-roundabout, ahead',
      where:'Warley Hill at The Drive mini-roundabout, ahead, on down Warley Hill',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(111.6,-127.8),
      // (Set going as the car comes down Warley Hill, so it is there whatever held the car up on the way.)
      starts:[{actor:'mini-car',at:p(111.6,-127.8),delay:0}],
      endAt:p(48.7,-3.2),
      // The mini-roundabout, Warley Hill south-west, where the yellow car comes from, and The Drive, where it goes.
      quiet:[{x:58,z:-25,radius:16},{x:38,z:12,radius:22},{x:82,z:-12,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(74.4,-54.2)},frame:{yaw:0,pitch:20},state:'On Warley Hill, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(63,-31.9)},when:{actor:'mini-car',at:p(48.2,-9.3)},frame:{yaw:-35,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(63,-31.9)},when:{actor:'mini-car',at:p(85.3,-13.4)},frame:{yaw:10,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal not needed',
              message:'Going ahead at a mini-roundabout, give no signal on the approach.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: you are going ahead.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the mini-roundabout',
              message:'Approach at a speed you can stop from at the line: traffic was coming from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming up Warley Hill from the south, on your right, was going round the mini-roundabout across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car coming up Warley Hill from the south, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone round into The Drive and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone round into The Drive.'
        }
      ]
    },
    {
      id:'eagle-way-left',
      turn:'left',
      title:'Turning left into a side road',
      where:'Warley Hill at the Eagle Way crossroads, left into Eagle Way',
      instruction:'At the crossroads, turn left, please.',
      instructAt:p(-145,365.9),
      // (Set going as the car comes down Warley Hill to the crossroads.)
      starts:[{actor:'eagle-pedestrian',at:p(-145,365.9),delay:0}],
      endAt:p(-160.9,464.5),
      laneClear:true,
      // The mouth of Eagle Way, and Warley Hill at it.
      quiet:[{x:-196,z:450,radius:18},{x:-185,z:425,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-181.3,418.5)},frame:{yaw:0,pitch:22},state:'On Warley Hill, the crossroads ahead.'},
        line:{pause:{kind:'stop',at:p(-196.4,442.1)},when:{actor:'eagle-pedestrian',at:p(-191.9,450)},panel:'right',frame:{yaw:-20,pitch:34,shift:-3},state:'Slowed to turn into Eagle Way.'},
        clear:{pause:{kind:'stop',at:p(-196.4,442.1)},when:{actor:'eagle-pedestrian',at:p(-195,457)},panel:'right',frame:{yaw:-30,pitch:34,shift:-3},state:'Still waiting to turn in.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn in.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the turn',
              message:'Slow down for the turn: someone was walking towards the mouth of Eagle Way.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into the road you are turning into first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'turned-into-pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in on the pedestrian',
              message:'The pedestrian was crossing the mouth of Eagle Way. People crossing the road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['look-left','look-right','give-way'],['look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the mouth of Eagle Way, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Eagle Way',
              message:'Look into Eagle Way again before you turn: the pedestrian may not be the only one crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The pedestrian was across and nothing was coming: this was the time to turn.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Eagle Way again, then turn in: the pedestrian was across.'
        }
      ]
    },
    {
      id:'clive-road-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Eagle Way, right into Clive Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(120.1,566.2),
      // (Set going as the car comes along Eagle Way, so it is there whatever held the car up on the way.)
      starts:[{actor:'eagle-car',at:p(120.1,566.2),delay:0}],
      endAt:p(213.3,606),
      // The end of Clive Road, Eagle Way ahead, where the silver car comes from, and behind the car, where it goes.
      quiet:[{x:214,z:578,radius:16},{x:256,z:581,radius:24},{x:180,z:571,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(179,570.7)},frame:{yaw:0,pitch:20},state:'On Eagle Way, Clive Road ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(206.8,573.3)},when:{actor:'eagle-car',at:p(252.6,580.7)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Clive Road.'},
        clear:{pause:{kind:'stop',at:p(206.8,573.3)},when:{actor:'eagle-car',at:p(179.1,573.9)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn right.'}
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
              message:'The silver car coming along Eagle Way towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Eagle Way towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Clive Road',
              message:'Before you turn, look into Clive Road (on your right): someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Clive Road, then go: the silver car had gone by.'
        }
      ]
    },
    {
      id:'warley-gap-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Clive Road, before Warley Gap',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(211.1,637.9),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(208.6,693.8),
      selfCancel:false,
      // The pull-up, and the stretch of Clive Road behind it.
      quiet:[{x:208.6,z:693.8,radius:34},{x:209.9,z:651.8,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(209.1,667.8)},frame:{yaw:-15,pitch:28},state:'On Clive Road.'},
        stopped:{pause:{kind:'stop',at:p(208.6,693.8)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of Clive Road behind and the side roads ahead.'}},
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
      id:'warley-gap-move-off',
      turn:'right',
      title:'Moving off',
      where:'Clive Road, from the kerb',
      instruction:'Move off when you\'re ready, please. Take the next road on the right, please.',
      instructAt:p(208.6,693.8),
      // (Set going as the car stops at the kerb, 70 m behind it.)
      starts:[{actor:'cyclist',at:p(208.6,693.8),delay:0}],
      endAt:p(207.3,717.8),
      quiet:[{x:208.6,z:693.8,radius:40},{x:209.9,z:651.8,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(208.6,693.8)},when:{actor:'cyclist',at:p(207,676.3)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(208.6,693.8)},when:{actor:'cyclist',at:p(206.8,712.8)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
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
              message:'The cyclist had gone by, on along Clive Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'warley-road-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Warley Gap, right on to Warley Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-263.9,657.4),
      // (Set going as the car comes along Warley Gap, so it comes down Warley Road as the car reaches the end.)
      starts:[{actor:'warley-road-car',at:p(-312.3,641.5),delay:0}],
      endAt:p(-319,611),
      // The end of Warley Gap, Warley Road to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-341,z:632,radius:14},{x:-318,z:612,radius:24},{x:-372,z:664,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-314.2,641)},frame:{yaw:0,pitch:22},state:'On Warley Gap, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-333.8,637.1)},when:{actor:'warley-road-car',at:p(-321.6,617.4)},frame:{yaw:-80,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-333.8,637.1)},when:{actor:'warley-road-car',at:p(-385.6,677.3)},frame:{yaw:-30,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Warley Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Warley Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Warley Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Warley Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Warley Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Warley Road was clear.'
        }
      ]
    },
    {
      id:'junction-road-left',
      turn:'left',
      title:'Turning left into a side road',
      where:'Warley Hill, left into Junction Road',
      instruction:'Take the next road on the left, please.',
      // (Given past Lorne Road, the road on the left before Junction Road.)
      instructAt:p(212.6,-428.5),
      // (Set going as the car comes up Warley Hill towards Junction Road.)
      starts:[{actor:'junction-pedestrian',at:p(209.6,-411.1),delay:0}],
      endAt:p(185.5,-499.7),
      // The mouth of Junction Road, and Warley Hill at it.
      quiet:[{x:220,z:-490,radius:16},{x:221,z:-462,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(217.1,-451.3)},frame:{yaw:0,pitch:22},state:'On Warley Hill, Junction Road ahead on the left.'},
        line:{pause:{kind:'stop',at:p(222.2,-476.9)},when:{actor:'junction-pedestrian',at:p(218.0,-491.7)},panel:'right',frame:{yaw:-20,pitch:34,shift:-3},state:'Slowed to turn into Junction Road.'},
        clear:{pause:{kind:'stop',at:p(222.2,-476.9)},when:{actor:'junction-pedestrian',at:p(219.1,-497.9)},panel:'right',frame:{yaw:-30,pitch:34,shift:-3},state:'Still waiting to turn in.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn in.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the turn',
              message:'Slow down for the turn: someone was walking towards the mouth of Junction Road.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into the road you are turning into first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'turned-into-pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in on the pedestrian',
              message:'The pedestrian was crossing the mouth of Junction Road. People crossing the road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['look-left','look-right','give-way'],['look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the mouth of Junction Road, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Junction Road',
              message:'Look into Junction Road again before you turn: the pedestrian may not be the only one crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The pedestrian was across and nothing was coming: this was the time to turn.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Junction Road again, then turn in: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
