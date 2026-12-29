import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {GATE_CAR,HILL_CAR,LONDON_CAR,MINI_CAR,SPRINGFIELD_CAR} from './granthamRoute2Paths';

/**
 * Grantham (Somerby), London Road and Station Road: eight challenges from the test centre on Spitalgate Airfield, right
 * out of the old main gate on to Somerby Hill, down the hill and Bridge End Road, right at the London Road lights, left
 * at the Wharf Road lights over the crossing, Wharf Road, left into Station Road, left at the Station Road East
 * mini-roundabout, right out of Station Road East on to London Road, back along Bridge End Road over its zebra, pulling
 * up and moving off on Somerby Hill, and back into the airfield. Chosen from the map and the published evidence
 * (content/packs/grantham-somerby/ROUTES.md). Scene grantham-somerby-route-2 (OpenStreetMap). A practice route, not a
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  // (In the junction: the queue at these lights, not the map, sets when the car gets there.)
  'bridge-end-lights':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-538.5,-34.9)},when:{actor:'springfield-car',at:p(-576.3,-24.5)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting in the junction to turn right on to London Road. The lights are green.'}},
  'wharf-road-lights':{first:'approach',second:'turn',place:{pause:{kind:'moving',at:p(-775.8,-591.2)},when:{actor:'wharf-pedestrian',at:p(-811.2,-617.5)},frame:{yaw:-10,pitch:44,shift:-4},
    state:'Approaching the Wharf Road lights on green.'}},
  // (At the line: the mini-roundabout's corner hides Station Road East until there.)
  'station-road-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-936.8,-245.6)},when:{actor:'mini-car',at:p(-923.8,-235.6)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the corner hides London Road until there.)
  'station-road-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-662.5,-327.8)},when:{actor:'london-car',at:p(-651.7,-299.8)},frame:{yaw:-75,pitch:40,shift:-4},
    state:'At the stop line at the end of Station Road East.'}},
  'bridge-end-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-365.4,0.2)},when:{actor:'zebra-pedestrian',at:p(-331.7,-4.5)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Bridge End Road, the zebra crossing just ahead.'}}
};

export const GRANTHAM_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'grantham-somerby-2',
  title:'Grantham (Somerby) route 2',
  scene:'grantham-somerby-route-2',
  briefing:'Grantham (Somerby) route 2: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:1080.85,z:418.28,headingDeg:177.99},
  // The airfield site's road and way out, Somerby Hill, Bridge End Road, London Road, Wharf Road, Station Road, the
  // mini-roundabout, Station Road East, London Road, Bridge End Road, Somerby Hill, and back in by the site's way in.
  through:pts([[388.3,253.1],[-304.7,-5.9],[-636.4,-220.6],[-709.7,-484.9],[-909.7,-595.9],[-1117.7,-500.9],[-736.7,-299.9],[-636.4,-220.6],[-304.7,-5.9],
    [388.3,253.1],[1086.8,568.3],[1082.8,448.3]]),
  // Kept left on the narrow one-way link from Wharf Road into Station Road (3 m wide, a crossing on it): stopped there
  // on the bend in traffic, the car stood with its middle over the kerb on the right.
  shifts:[{from:p(-1174,-605.2),to:p(-1183,-593.6),left:.6},{from:p(149,172.2),to:p(155,175.5),left:0.63}],
  // (The blue car's own road to the Station Road mini-roundabout, kept clear a little sooner: an everyday car behind it met it coming back.)
  // (And the way from the Wharf Road lights through the next junction: a row ahead of the car stood there with it, 189 s. And the
  // lower end of Somerby Hill: an everyday car close behind touched the question's grey car as the car pulled up.)
  clear:[{x:-862,z:-261,radius:42,from:p(-1061.2,-400.2),to:p(-885.5,-254.3)},{x:-930,z:-595,radius:75,from:p(-692.2,-427.7),to:p(-968.2,-594.6)},
    {x:-1183,z:-598,radius:28,from:p(-1019.1,-597.8),to:p(-1172.5,-564.9)},{x:40,z:105,radius:55,from:p(-305.9,-7.4),to:p(153.2,174.5)}],
  actors:[
    {id:'gate-car',name:'white car',colour:'#e5e7eb',speed:14,path:pts(GATE_CAR)},
    {id:'springfield-car',name:'green car',colour:'#15803d',speed:9,path:pts(SPRINGFIELD_CAR)},
    // On the Wharf Road crossing, late on the lights: from the kerb across the road, towards the car's lane (from the car's own
    // side the shop on the corner hid them until the car had turned).
    {id:'wharf-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-808.4,-614.7],[-817.4,-623.7]])},
    {id:'mini-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(MINI_CAR)},
    {id:'london-car',name:'black car',colour:'#1f2328',speed:9,path:pts(LONDON_CAR)},
    // On the Bridge End Road zebra, from the left kerb.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-331.9,-7.2],[-331.1,2]])},
    // Behind the car up Somerby Hill, past it at the kerb, and on up the hill.
    {id:'hill-car',name:'grey car',colour:'#555b63',speed:9,path:pts(HILL_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The airfield\'s way out, right on to Somerby Hill',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(1080.85,418.28),
      // (Set going as the car comes down the airfield road, so it is there whatever the car's pace.)
      starts:[{actor:'gate-car',at:p(1091.6,536.7),delay:0}],
      endAt:p(1043.4,589.7),
      // The way out, and Somerby Hill to the left (where the white car comes from) and to the right.
      quiet:[{x:1093,z:600,radius:20},{x:1140,z:610,radius:40},{x:1045,z:590,radius:30}],
      place:{
        line:{pause:{kind:'stop',at:p(1093.1,591.2)},when:{actor:'gate-car',at:p(1114.1,603.8)},frame:{yaw:55,pitch:32},
          state:'At the end of the way out, at the edge of Somerby Hill.'},
        clear:{pause:{kind:'stop',at:p(1093.1,591.2)},when:{actor:'gate-car',at:p(1055.6,592.1)},frame:{yaw:-30,pitch:32},
          state:'Still at the edge of Somerby Hill.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left as well as right: turning right, you join the far lane of Somerby Hill, and its traffic comes from the left, down the hill at 50 mph.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Somerby Hill know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are turning right: a left signal misleads the driver of the white car coming down Somerby Hill.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Somerby Hill from the left was close and fast, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','look-left','signal-right','give-way'],['signal-right','look-right','look-left','give-way'],['look-left','look-right','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Look both ways, signal right and wait: the white car coming down Somerby Hill from the left was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again before you go: the near lane, which you cross, carries the traffic coming up Somerby Hill from the town.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the white car went by. Look left again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Somerby Hill was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Somerby Hill was clear.'
        }
      ]
    },
    {
      id:'bridge-end-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Bridge End Road at the London Road lights, right on to London Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-454.4,-9.6),
      // (Set going as the car comes up to the lights, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'springfield-car',at:p(-482.6,-20.1),delay:0}],
      // (Held green for the car and Springfield Road opposite only: with the whole set green, London Road's traffic came
      // into the junction beside the car.)
      lights:p(-514.6,-32.5),
      endAt:p(-564.2,-63.4),
      // The junction, Springfield Road opposite, where the oncoming car comes from, and London Road, where the car turns.
      // (The junction's circle small enough to leave out the other ways' stop lines: a car waiting at its red there is not
      // in the picture's way.)
      quiet:[{x:-540,z:-33,radius:12},{x:-590,z:-15,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-482.6,-20.1)},frame:{yaw:0,pitch:20},state:'Approaching the London Road lights on green.'},
        centre:{pause:{kind:'stop',at:p(-538.5,-34.9)},when:{actor:'springfield-car',at:p(-576.3,-24.5)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(-538.5,-34.9)},when:{actor:'springfield-car',at:p(-498.5,-29.6)},frame:{yaw:30,pitch:32},
          state:'Still waiting in the junction.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time so the drivers behind and coming the other way know you are turning.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','mirror-interior','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'Green does not give you priority over oncoming traffic going ahead. The green car coming out of Springfield Road opposite, going ahead into Bridge End Road, was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['mirror-interior','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait in the junction: the green car coming out of Springfield Road was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into London Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look both ways, into London Road on your right, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'wharf-road-lights',
      turn:'left',
      title:'Pedestrian crossing at the lights, left turn',
      where:'London Road at the Wharf Road lights, left into Wharf Road over its crossing',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-744.3,-547.4),
      // (Set going as the car comes up to the lights, so they are on the crossing as it turns in, whatever held it up.)
      starts:[{actor:'wharf-pedestrian',at:p(-744.3,-547.4),delay:0}],
      lights:p(-783.4,-608),lightsAll:true,
      endAt:p(-846,-603.9),
      // The junction, and the crossing just round the corner in Wharf Road.
      quiet:[{x:-790,z:-612,radius:26},{x:-812,z:-619,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-775.8,-591.2)},frame:{yaw:0,pitch:20},state:'Approaching the Wharf Road lights on green.'},
        turn:{pause:{kind:'stop',at:p(-804.4,-622.6)},when:{actor:'wharf-pedestrian',at:p(-811.2,-617.5)},frame:{yaw:0,pitch:32},
          state:'Turning left into Wharf Road. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(-804.4,-622.6)},when:{actor:'wharf-pedestrian',at:p(-817,-623.3)},frame:{yaw:0,pitch:32},
          state:'Waiting short of the crossing on Wharf Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time so the drivers behind and the people at the crossing know you are turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into a turn',
              message:'Green means go if it is safe: turning, you need a speed you can stop from for anyone still on the crossing in the road you turn into.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'turn'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'turn',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into Wharf Road, the way you are turning, first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove at someone still crossing',
              message:'Someone was still on the crossing just round the corner in Wharf Road, coming into your lane. Your green does not make them vanish: wait until they are clear. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['mirror-interior','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: someone was still on the crossing just round the corner, coming into your lane.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Before you go, look again along the crossing: is anyone else stepping out?'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was on the footway, past your lane: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the pedestrian was past your lane.'
        }
      ]
    },
    {
      id:'station-road-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Station Road at the Station Road East mini-roundabout, left into Station Road East',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-976.8,-295.7),
      starts:[{actor:'mini-car',at:p(-976.8,-295.7),delay:0}],
      endAt:p(-887.6,-253.6),
      // The mini-roundabout, and Station Road East, where the blue car comes from.
      quiet:[{x:-929,z:-235,radius:20},{x:-890,z:-252,radius:30},{x:-955,z:-265,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-951.6,-264.6)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-936.8,-245.6)},when:{actor:'mini-car',at:p(-923.8,-235.6)},frame:{yaw:-20,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-936.8,-245.6)},when:{actor:'mini-car',at:p(-906.3,-246.5)},frame:{yaw:10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the driver coming the other way knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the blue car was already coming on to it.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left','look-right'],any:true,fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look across the mini-roundabout first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Station Road East was already on the mini-roundabout, going all the way round it across your way. Give way to traffic already on it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Creeping forward only puts the front of the car into the blue car\'s way round the mini-roundabout.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Station Road East was already on the mini-roundabout, going all the way round it to turn back.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look along Station Road East',
              message:'Look along Station Road East again before you go: another car may be coming behind the blue one.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone round and back along Station Road East, and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the blue car had gone round.'
        }
      ]
    },
    {
      id:'station-road-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Station Road East, right on to London Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-733.1,-305.3),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'london-car',at:p(-696,-317.4),delay:0}],
      endAt:p(-647.5,-294.2),
      // The junction, London Road to the right (south), where the black car comes from, and to the north, where it goes.
      quiet:[{x:-654,z:-327,radius:20},{x:-650,z:-285,radius:34},{x:-662,z:-355,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-683.6,-321.4)},frame:{yaw:0,pitch:22},state:'Approaching the end of Station Road East.'},
        line:{pause:{kind:'stop',at:p(-662.5,-327.8)},when:{actor:'london-car',at:p(-651.7,-299.8)},frame:{yaw:-75,pitch:26},state:'At the stop line.'},
        clear:{pause:{kind:'stop',at:p(-662.5,-327.8)},when:{actor:'london-car',at:p(-662,-345.3)},frame:{yaw:-40,pitch:26},state:'Still at the stop line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on London Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane of London Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming up London Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s lane.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming up London Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Turning right, you join the far lane: look left for traffic coming down London Road before you go.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car passed. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'London Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: London Road was clear both ways.'
        }
      ]
    },
    {
      id:'bridge-end-zebra',
      title:'Zebra crossing',
      where:'Bridge End Road, the zebra crossing by Witham Place',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-424.8,-2.1),
      starts:[{actor:'zebra-pedestrian',at:p(-424.8,-2.1),delay:0}],
      endAt:p(-305.9,-7.4),
      quiet:[{x:-332,z:-3,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-365.4,0.2)},frame:{yaw:0,pitch:22},state:'On Bridge End Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-341.6,-3)},when:{actor:'zebra-pedestrian',at:p(-331.7,-4.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-341.6,-3)},when:{actor:'zebra-pedestrian',at:p(-331.1,1.5)},frame:{yaw:0,pitch:30},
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
      id:'somerby-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Somerby Hill, past Hillside Drive',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(82.4,134.3),
      starts:[{actor:'hill-car',at:p(82.4,134.3),delay:0}],
      endAt:p(153.2,174.5),
      selfCancel:false,
      // The pull-up, and Hillside Drive on the way to it.
      quiet:[{x:151,z:176,radius:34},{x:120,z:156,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(116.9,154.6)},frame:{yaw:-15,pitch:28},state:'Going up Somerby Hill.'},
        stopped:{pause:{kind:'stop',at:p(153.2,174.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the grey car behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: past Hillside Drive, clear of the junctions.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Hillside Drive could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place past Hillside Drive, clear of the junctions; mirrors, then signal left.'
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
      id:'somerby-move-off',
      turn:'right',
      title:'Moving off',
      where:'Somerby Hill, from the kerb (a hill start)',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(153.2,174.5),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'hill-car',at:p(82.4,134.3),delay:0}],
      endAt:p(214.5,204.7),
      quiet:[{x:151,z:176,radius:50}],
      place:{
        check:{pause:{kind:'stop',at:p(153.2,174.5)},when:{actor:'hill-car',at:p(144,175.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(153.2,174.5)},when:{actor:'hill-car',at:p(183.4,190.7)},frame:{yaw:-170,pitch:26},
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
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the grey car',
              message:'The grey car was just behind you, coming past. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the grey car behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the grey car was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: a cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The grey car had gone by up the hill and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the grey car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
