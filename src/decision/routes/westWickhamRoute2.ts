import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {AVENUE_CAR,CYCLIST,GLEBE_RIGHT_CAR,LEAVE_CAR,LODGE_CAR,ONCOMING_CAR} from './westWickhamRoute2Paths';

/**
 * West Wickham (London) route 2, Station Road, The Avenue and Hawes Lane: eight challenges from the test centre on Glebe
 * Way: down Rose Walk and right on to Wickham Court Road, ahead at the Glebe Way lights into Station Road and over its
 * signal crossing, right at the Red Lodge Road mini-roundabout on to The Avenue, right into The Drive, left out of
 * Pickhurst Rise on to Red Lodge Road, pulling up and moving off on Hawes Lane, and back by Rose Walk, ahead across
 * Glebe Way to the test centre. Chosen from the map and the published evidence
 * (content/packs/west-wickham-london/ROUTES.md). Scene west-wickham-london-route-2 (OpenStreetMap). A practice route,
 * not a confirmed test route.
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
  // (On Station Road just past the Glebe Way lights, the crossing's lights red ahead.)
  'station-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-236.4,193.6)},lights:'red',when:{actor:'station-pedestrian',at:p(-229.1,131.2)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Station Road past the Glebe Way lights. The crossing\'s lights are red.'}},
  // (At the line: the houses on the corner hide The Avenue until there.)
  'lodge-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-125.3,-359.4)},when:{actor:'avenue-car',at:p(-110.3,-378.6)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Red Lodge Road mini-roundabout.'}},
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'drive-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(249.4,-439.1)},when:{actor:'oncoming-car',at:p(285.7,-423.5)},frame:{yaw:0,pitch:40,shift:-3},
    state:'Waiting on The Avenue to turn right into The Drive.'}},
  // (At the line: the hedges on the corner hide Red Lodge Road to the right until there.)
  'pickhurst-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-121.1,-345.9)},when:{actor:'lodge-car',at:p(-119.2,-365.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Pickhurst Rise.'}}
};

export const WEST_WICKHAM_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'west-wickham-london-2',
  title:'West Wickham route 2',
  scene:'west-wickham-london-route-2',
  briefing:'West Wickham route 2: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:18.44,z:393.51,headingDeg:210.56},
  // Rose Walk, Wickham Court Road, the Glebe Way lights, Station Road, the West Wickham station lights, Red Lodge Road,
  // the mini-roundabout, The Avenue, The Drive, Pickhurst Rise, Red Lodge Road, Hawes Lane, Rose Walk, and across Glebe
  // Way back into Rose Walk by the test centre.
  through:pts([[-121,505],[-180,380],[-226,120],[-200,-240],[-50,-412],[220,-457],[100,-342],[-60,-325],[-150,-290],[0,-130],[150,140],[90,250],[36,362]]),
  // Pulled in to the kerb on Hawes Lane, past The Mead (cars are parked only on the far side here, and none opposite:
  // room for the cyclist to pass).
  shifts:[{from:p(98,-34.5),to:p(111,-23.4),left:.6}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    // Waiting at the crossing on the left, then across Station Road in front of the car.
    {id:'station-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-230.5,130.9],[-221.5,132.9]])},
    {id:'avenue-car',name:'black car',colour:'#1f2328',speed:8,path:pts(AVENUE_CAR),signals:[{from:p(-100,-385),to:p(-124,-375),side:'right'}]},
    {id:'oncoming-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(ONCOMING_CAR)},
    {id:'lodge-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(LODGE_CAR)},
    // Behind the car along Hawes Lane, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'glebe-right-car',name:'grey car',colour:'#555b63',speed:9,path:pts(GLEBE_RIGHT_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre, emerging right',
      where:'Rose Walk by the test centre, right on to Wickham Court Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      // (Given 40 m down Rose Walk, not at the start: the drive ends back on this stretch, so a point at the start
      // would match the end of the way.)
      instructAt:p(-2.4,427.7),
      // (Set going as the car nears the end of Rose Walk, so it comes up as the car stops at the line.)
      starts:[{actor:'leave-car',at:p(-104,504.6),delay:0}],
      endAt:p(-129.5,495.4),
      // The end of Rose Walk, Wickham Court Road to the right, where the orange car comes from, and to the left.
      quiet:[{x:-120,z:510,radius:16},{x:-136,z:478,radius:24},{x:-104,z:540,radius:20}],
      place:{
        line:{pause:{kind:'stop',at:p(-114.4,509.2)},when:{actor:'leave-car',at:p(-128.1,490.7)},frame:{yaw:-60,pitch:32},
          state:'At the end of Rose Walk, at the edge of Wickham Court Road.'},
        clear:{pause:{kind:'stop',at:p(-114.4,509.2)},when:{actor:'leave-car',at:p(-110.4,528.8)},frame:{yaw:-20,pitch:32},
          state:'Still at the end of Rose Walk.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane of Wickham Court Road, which you cross, comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Wickham Court Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming down Wickham Court Road from the right was a few seconds away in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the orange car coming down Wickham Court Road from the right was close, in the lane you were crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Wickham Court Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Wickham Court Road was clear both ways.'
        }
      ]
    },
    {
      id:'station-crossing',
      title:'Pedestrian crossing',
      where:'Station Road, the signal crossing past the Glebe Way lights',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(-218.9,300),
      // (Set going as the car comes up Station Road, so they step out as it comes, whatever traffic held it up.)
      starts:[{actor:'station-pedestrian',at:p(-235.5,178.6),delay:0}],
      lights:p(-226.6,134.6),
      endAt:p(-226.1,124.5),
      // The crossing and Station Road just before it.
      quiet:[{x:-226,z:132,radius:8},{x:-231,z:152,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-236.4,193.6)},lights:'red',frame:{yaw:0,pitch:24},state:'On Station Road at 30 mph, the signal crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-228.9,137.4)},lights:'red',when:{actor:'station-pedestrian',at:p(-229.1,131.2)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-228.9,137.4)},when:{actor:'station-pedestrian',at:p(-223.9,132.4)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing. The lights have turned green.'}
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
              message:'The lights were red with someone stepping out to cross. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone stepping out to cross.'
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
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was past your lane.'
        }
      ]
    },
    {
      id:'lodge-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Red Lodge Road, right at the mini-roundabout on to The Avenue',
      // (Given on Station Road, before the station lights, where the way turns right into Red Lodge Road.)
      instruction:'At the traffic lights, turn right, then at the mini-roundabout, turn right, please.',
      instructAt:p(-207.2,-150.6),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'avenue-car',at:p(-132.6,-337.6),delay:0}],
      endAt:p(-104.9,-388.3),
      // The mini-roundabout, The Avenue to the right, where the black car comes from, and Red Lodge Road ahead, where it
      // goes; and the ends of Pickhurst Rise and Rays Road just before it.
      quiet:[{x:-121,z:-370,radius:14},{x:-98,z:-392,radius:22},{x:-124,z:-398,radius:18},{x:-131,z:-343,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-139.8,-319)},frame:{yaw:0,pitch:22},state:'On Red Lodge Road at 30 mph, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-125.3,-359.4)},when:{actor:'avenue-car',at:p(-110.3,-378.6)},frame:{yaw:-50,pitch:30},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-125.3,-359.4)},when:{actor:'avenue-car',at:p(-126.3,-392.8)},frame:{yaw:-10,pitch:30},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to turn right at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for The Avenue.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming off The Avenue from the right was turning across your way over the mini-roundabout. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming off The Avenue from the right was close, turning across your way.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went round. Look right again, along The Avenue, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on up Red Lodge Road and nothing more was coming from the right: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone up Red Lodge Road and nothing more was coming from the right.'
        }
      ]
    },
    {
      id:'drive-right',
      turn:'right',
      title:'Right turn into a side road',
      where:'The Avenue, right into The Drive',
      instruction:'Take the next road on the right, please.',
      instructAt:p(150,-477.8),
      // (Set going as the direction is given: paced to come along as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(159.9,-476.7),delay:0}],
      endAt:p(248.2,-405.4),
      // The junction, The Avenue ahead, where the oncoming blue car comes from, and the mouth of The Drive.
      quiet:[{x:258,z:-432,radius:16},{x:295,z:-450,radius:28},{x:252,z:-415,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(216.9,-458.7)},frame:{yaw:0,pitch:20},state:'On The Avenue at 30 mph, The Drive ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(249.4,-439.1)},when:{actor:'oncoming-car',at:p(285.7,-423.5)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into The Drive.'},
        clear:{pause:{kind:'stop',at:p(249.4,-439.1)},when:{actor:'oncoming-car',at:p(237.2,-443.4)},frame:{yaw:-30,pitch:32},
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
              message:'Move to just left of the middle of the road to turn right: traffic behind can pass on your left.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move towards the middle of the road.'}},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming blue car',
              message:'The blue car coming along The Avenue towards you was going ahead, and it has priority over you turning right. It was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the blue car coming the other way along The Avenue was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into The Drive',
              message:'Before you turn, look into The Drive (on your right) for anyone crossing its mouth or a car coming out between the parked cars.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing more was coming along The Avenue: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check The Drive is clear to turn into, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'pickhurst-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Pickhurst Rise, left on to Red Lodge Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-19.5,-308.7),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'lodge-car',at:p(-102.1,-343.3),delay:0}],
      endAt:p(-135.1,-321.9),
      // The junction, Red Lodge Road to the right, where the red car comes from (with the mini-roundabout), and to the
      // left; and the end of Rays Road across it.
      quiet:[{x:-127,z:-346,radius:14},{x:-121,z:-372,radius:18},{x:-138,z:-318,radius:16},{x:-133,z:-336,radius:8}],
      place:{
        approach:{pause:{kind:'moving',at:p(-73.3,-335.1)},frame:{yaw:0,pitch:22},state:'Approaching the end of Pickhurst Rise at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-121.1,-345.9)},when:{actor:'lodge-car',at:p(-119.2,-365.8)},frame:{yaw:-60,pitch:28},state:'At the end of Pickhurst Rise.'},
        clear:{pause:{kind:'stop',at:p(-121.1,-345.9)},when:{actor:'lodge-car',at:p(-131.4,-331.4)},frame:{yaw:20,pitch:28},state:'Still at the end of Pickhurst Rise.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Red Lodge Road knows where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of traffic coming down Red Lodge Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming down Red Lodge Road from the right, off the mini-roundabout, was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming down Red Lodge Road from the right was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go: more may come off the mini-roundabout.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking up Red Lodge Road in your way, or coming out of Rays Road opposite.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and the road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by down Red Lodge Road.'
        }
      ]
    },
    {
      id:'hawes-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Hawes Lane, past The Mead',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(33.9,-90.2),
      // (Set going as the car comes to its stop, from 50 m behind: started sooner, it would be past before the car stopped
      // whenever traffic held the car up on the way.)
      starts:[{actor:'cyclist',at:p(106.5,-27.4),delay:0}],
      endAt:p(111,-23.4),
      selfCancel:false,
      // The pull-up, and Hawes Lane behind it.
      quiet:[{x:111,z:-23,radius:34},{x:85,z:-46,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(98,-34.5)},frame:{yaw:-15,pitch:28},state:'On Hawes Lane at 30 mph, past The Mead.'},
        stopped:{pause:{kind:'stop',at:p(111,-23.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight past The Mead, clear of the junction and with no cars parked opposite.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop opposite or within 10 metres of a junction: drivers turning in and out of The Mead could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junction and of the cars parked opposite; mirrors, then signal left.'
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
      id:'hawes-move-off',
      turn:'right',
      title:'Moving off',
      where:'Hawes Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(111,-23.4),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(106.5,-27.4),delay:0}],
      endAt:p(147,8.2),
      quiet:[{x:111,z:-23,radius:50},{x:140,z:5,radius:22},
        // (The tight left turn further on, where a car waiting to come out stood in the way of the turn.)
        {x:102,z:125,radius:14}],
      quietUntil:p(99.7,120.8),
      place:{
        check:{pause:{kind:'stop',at:p(111,-23.4)},when:{actor:'cyclist',at:p(97.8,-32.6)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(111,-23.4)},when:{actor:'cyclist',at:p(130.5,-6.3)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist was just behind you on Hawes Lane, coming past. Let them go by before you move off. The examiner had to stop the car.'}},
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
              message:'The cyclist had gone by along Hawes Lane and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'glebe-crossroads',
      title:'Crossroads, ahead',
      where:'Rose Walk, ahead across Glebe Way to the test centre',
      instruction:'Follow the road ahead, please.',
      instructAt:p(105.5,222.3),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'glebe-right-car',at:p(70.5,294.2),delay:0}],
      endAt:p(49,339.3),
      // The crossroads, Glebe Way to the right, where the grey car comes from, and to the left, where it goes; and the
      // mouth of the parade's service road beside it.
      quiet:[{x:56,z:322,radius:14},{x:28,z:300,radius:26},{x:90,z:345,radius:26},{x:40,z:322,radius:10}],
      place:{
        line:{pause:{kind:'stop',at:p(62.2,312.6)},when:{actor:'glebe-right-car',at:p(40.1,306.3)},frame:{yaw:-60,pitch:32},
          state:'At the end of Rose Walk, at the edge of Glebe Way.'},
        clear:{pause:{kind:'stop',at:p(62.2,312.6)},when:{actor:'glebe-right-car',at:p(79.8,331.4)},frame:{yaw:20,pitch:32},
          state:'Still at the end of Rose Walk.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane of Glebe Way, which you cross, comes from the right.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal not needed',
              message:'You are going straight on: a right signal tells everyone on Glebe Way you are turning.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal not needed',
              message:'You are going straight on: a left signal tells everyone on Glebe Way you are turning.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming along Glebe Way from the right was a second or two away in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Look right and left, then wait: the grey car coming along Glebe Way from the right was close, in the lane you were crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Look left again too: more may be coming along Glebe Way from the Hawes Lane side.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and Glebe Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the grey car had gone by and Glebe Way was clear both ways.'
        }
      ]
    }
  ]
},BEFORE));
