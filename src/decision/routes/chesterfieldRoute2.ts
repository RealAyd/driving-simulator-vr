import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEAVE_CAR,NEWBOLD_CAR,QUEEN_CAR,SALTERGATE_CAR} from './chesterfieldRoute2Paths';

/**
 * Chesterfield route 2, Holywell Cross and Saltergate: eight challenges from the test centre on Approach Road: right
 * out on to Sheffield Road, ahead at the Holywell Cross mini-roundabout, the crossing at the Saltergate lights, right
 * into St Margaret's Drive, right out of Queen Street on to Newbold Road, pulling up and moving off on Sheffield Road,
 * and left into Approach Road with someone crossing its mouth, back to the test centre. Chosen from the map and
 * the published evidence (content/packs/chesterfield/ROUTES.md). Scene chesterfield-route-2 (OpenStreetMap). A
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
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  'holywell-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(486.8,368.2)},when:{actor:'newbold-car',at:p(467.4,379.2)},frame:{yaw:-30,pitch:44,shift:-4},
    state:'At the give way line of the Holywell Cross mini-roundabout.'}},
  'saltergate-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(482.2,571)},lights:'red',when:{actor:'crossing-pedestrian',at:p(432.7,567.2)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Saltergate. The lights are red.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'st-margarets-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-38.7,490.7)},when:{actor:'saltergate-car',at:p(-74.5,477.1)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Saltergate to turn right into St Margaret\'s Drive.'}},
  // (Slowed to turn: the pedestrian, not the map, sets when the car gets there.)
  'approach-road-turn':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(542,-207.9)},when:{actor:'approach-pedestrian',at:p(540.8,-219.6)},panel:'right',frame:{yaw:-20,pitch:40,shift:-3},
    state:'Slowed to turn into the test centre\'s road.'}}
};

export const CHESTERFIELD_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'chesterfield-2',
  title:'Chesterfield: Holywell Cross and Saltergate',
  scene:'chesterfield-route-2',
  briefing:'Chesterfield, Holywell Cross and Saltergate: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:455,z:-226,headingDeg:86},
  // Approach Road, Sheffield Road south, the Holywell Cross mini-roundabout, Holywell Street, Saltergate west, St
  // Margaret's Drive, Cross Street, Queen Street, Newbold Road, the mini-roundabout again, and Sheffield Road north
  // into Approach Road.
  through:pts([[521,-100],[470,200],[530,440],[600,570],[400,563],[200,535],[110,220],[250,205],[472,250],[521,-100],[495,-227.4]]),
  shifts:[{from:p(486,571.3),to:p(479,570.7),left:0.3,ease:8},
    // Off Holywell Street right on to Saltergate, kept off the kerb on the inside of the turn.
    {from:p(586.1,554.4),to:p(592.1,567.3),left:1},
    // From St Margaret's Drive right into Cross Street (both narrow, one-way), clear of the kerb on the corner.
    {from:p(14,301.2),to:p(15.9,295.6),left:-.6},{from:p(16.7,294),to:p(20,291.7),left:.6},
    // Pulled in to the kerb on Sheffield Road (no cars parked here: room for the cyclist to pass).
    {from:p(469.7,255),to:p(467,225.1),left:.4}],
  actors:[
    {id:'leave-car',name:'green car',colour:'#15803d',speed:9,path:pts(LEAVE_CAR)},
    {id:'newbold-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(NEWBOLD_CAR)},
    // On the crossing over Saltergate just past the stop line, from the right-hand kerb across the car's lane.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[432.7,564.2],[432.7,573.5]])},
    {id:'saltergate-car',name:'grey car',colour:'#555b63',speed:9,path:pts(SALTERGATE_CAR)},
    {id:'queen-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(QUEEN_CAR)},
    // Walking up the footway, across the mouth of Approach Road as the car comes to turn in.
    {id:'approach-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[540.1,-216.4],[541.9,-225.9]])},
    // Behind the car up Sheffield Road, past it at the kerb, and on north.
    {id:'cyclist',name:'cyclist',colour:'#0e7490',speed:6.5,kind:'cyclist',path:pts(CYCLIST)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s road, right on to Sheffield Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(455,-226),
      // (Set going as the car moves off, so it comes down Sheffield Road as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(455,-226),delay:0}],
      endAt:p(544.3,-203.9),
      // The end of Approach Road, Sheffield Road to the left (north), where the green car comes from, and to the right.
      // (And the Holywell Cross mini-roundabout, kept clear from here so no car is waiting in it when the car comes.)
      quietUntil:p(494.3,400.2),
      quiet:[{x:545,z:-221,radius:18},{x:556,z:-250,radius:26},{x:540,z:-192,radius:22},{x:481,z:385,radius:28},{x:498,z:408,radius:20},{x:515,z:428,radius:18},{x:530,z:455,radius:18},{x:440,z:355,radius:26},{x:400,z:325,radius:24}],
      place:{
        line:{pause:{kind:'stop',at:p(540.9,-223.2)},when:{actor:'leave-car',at:p(552.69,-233.99)},frame:{yaw:60,pitch:32},
          state:'At the end of the test centre\'s road, at the edge of Sheffield Road.'},
        clear:{pause:{kind:'stop',at:p(540.9,-223.2)},when:{actor:'leave-car',at:p(540.36,-190.72)},frame:{yaw:-30,pitch:32},
          state:'Still at the edge of Sheffield Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right','look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look both ways first: turning right, you cross the near lane of Sheffield Road and join the far one, whose traffic comes from the left.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Sheffield Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming down Sheffield Road from the left was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','look-left','signal-right','give-way'],['signal-right','look-right','look-left','give-way'],['look-left','look-right','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the green car coming down Sheffield Road from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: the near lane you cross may have filled while you watched the green car.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the green car went by. Look left again just before you go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone by and Sheffield Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the green car had gone by and Sheffield Road was clear.'
        }
      ]
    },
    {
      id:'holywell-mini',
      turn:'left',
      title:'Mini-roundabout, first exit',
      where:'Sheffield Road at the Holywell Cross mini-roundabout, first exit into Holywell Street',
      instruction:'At the mini-roundabout, take the first exit, please.',
      instructAt:p(475.3,275),
      starts:[{actor:'newbold-car',at:p(475.3,275),delay:0}],
      endAt:p(494.3,400.2),
      // The mini-roundabout, and Newbold Road to the right, where the blue car comes from.
      // (And Holywell Street, whose traffic comes up into it across the blue car's way.)
      quiet:[{x:481,z:385,radius:28},{x:455,z:370,radius:26},{x:498,z:408,radius:20},{x:515,z:428,radius:18},{x:530,z:455,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(484.5,346.4)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(486.8,368.2)},when:{actor:'newbold-car',at:p(473.48,381.11)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(486.8,368.2)},when:{actor:'newbold-car',at:p(494.9,401.4)},frame:{yaw:20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach: Holywell Street is the first exit, bearing left.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are taking the first exit, Holywell Street: a right signal says you are turning into Newbold Road.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the blue car was coming up to it from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: Holywell Street is the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Newbold Road, on your right, was at the mini-roundabout, turning across your way into Holywell Street. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming from Newbold Road, on your right, was there first, turning across in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went across. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone into Holywell Street and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone.'
        }
      ]
    },
    {
      id:'saltergate-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Saltergate, the crossing at the Station Road lights',
      instruction:'Follow the road ahead, please.',
      instructAt:p(522.6,571.9),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(522.6,571.9),delay:0}],
      lights:p(437.7,568.8),lightsAll:true,
      endAt:p(403,565.2),
      // The crossing, and the approach to it.
      quiet:[{x:435,z:568,radius:22},{x:460,z:569,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(482.2,571)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Saltergate.'},
        line:{pause:{kind:'stop',at:p(442.4,569.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(432.7,566.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(442.4,569.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(432.7,571.6)},frame:{yaw:0,pitch:30},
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
    },
    {
      id:'st-margarets-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Saltergate, right into St Margaret\'s Drive',
      instruction:'Take the next road on the right, please.',
      instructAt:p(7.9,506.6),
      // (Set going as the car comes up to wait, so it is there whatever held the car up on the way.)
      starts:[{actor:'saltergate-car',at:p(7.9,506.6),delay:0}],
      endAt:p(-43.7,468.2),
      // The junction, Saltergate to the west, where the grey car comes from, and St Margaret's Drive.
      // (And St Margaret's Drive, Cross Street and Queen Street, narrow and one-way in part, where traffic coming down
      // Queen Street met the car at the corner and neither could pass: kept clear until the car is on Queen Street.)
      quietUntil:p(113.7,209.4),
      quiet:[{x:-45,z:486,radius:22},{x:-80,z:476,radius:28},{x:-46,z:470,radius:14},{x:-30,z:420,radius:40},{x:0,z:350,radius:40},{x:40,z:300,radius:30},{x:75,z:295,radius:25},{x:95,z:250,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-9.3,500.7)},frame:{yaw:0,pitch:20},state:'On Saltergate.'},
        centre:{pause:{kind:'stop',at:p(-38.7,490.7)},when:{actor:'saltergate-car',at:p(-74.5,477.1)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into St Margaret\'s Drive.'},
        clear:{pause:{kind:'stop',at:p(-38.7,490.7)},when:{actor:'saltergate-car',at:p(-2.52,499.5)},frame:{yaw:40,pitch:32},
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
              message:'The grey car coming along Saltergate towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Saltergate towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into St Margaret\'s Drive',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check St Margaret\'s Drive is clear to turn into, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'queen-street-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Queen Street, right on to Newbold Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(113.7,209.4),
      starts:[{actor:'queen-car',at:p(113.7,209.4),delay:0}],
      endAt:p(175.8,139.8),
      // The end of Queen Street, Newbold Road to the right, where the red car comes from, and to the left.
      quiet:[{x:150,z:128,radius:16},{x:172,z:142,radius:24},{x:130,z:112,radius:18}],
      place:{
        line:{pause:{kind:'stop',at:p(145.7,135.1)},when:{actor:'queen-car',at:p(163.42,135.54)},frame:{yaw:-60,pitch:32},
          state:'At the end of Queen Street.'},
        clear:{pause:{kind:'stop',at:p(145.7,135.1)},when:{actor:'queen-car',at:p(126.56,109.75)},frame:{yaw:-20,pitch:32},
          state:'Still at the end of Queen Street.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic coming along Newbold Road from the right is in the near lane, the one you cross.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Newbold Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Newbold Road from the right was close, in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the red car coming along Newbold Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Newbold Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Newbold Road was clear.'
        }
      ]
    },
    {
      id:'sheffield-road-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Sheffield Road, north of the Holywell Cross mini-roundabout',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(473,284.8),
      starts:[{actor:'cyclist',at:p(473,284.8),delay:0}],
      endAt:p(467,225.1),
      selfCancel:false,
      // The pull-up, and Sheffield Road ahead.
      quiet:[{x:467,z:225,radius:34},{x:468,z:190,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(469.7,255)},frame:{yaw:-15,pitch:28},state:'On Sheffield Road.'},
        stopped:{pause:{kind:'stop',at:p(467,225.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the mini-roundabout behind and Abercrombie Street ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of a side road could not see past you.'}},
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
      id:'sheffield-road-move-off',
      turn:'right',
      title:'Moving off',
      where:'Sheffield Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(467,225.1),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(473,284.8),delay:0}],
      endAt:p(468.4,195.2),
      quiet:[{x:467,z:225,radius:40},{x:468,z:195,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(467,225.1)},when:{actor:'cyclist',at:p(470.25,237.89)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(467,225.1)},when:{actor:'cyclist',at:p(468.79,190.14)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on up Sheffield Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'approach-road-turn',
      turn:'left',
      title:'Turning left into the test centre',
      where:'Sheffield Road, left into the test centre\'s road',
      instruction:'Take the next road on the left, please.',
      instructAt:p(517.8,-138),
      starts:[{actor:'approach-pedestrian',at:p(517.8,-138),delay:0}],
      endAt:p(531,-222.7),
      // The mouth of Approach Road, and Sheffield Road at it.
      laneClear:true,
      quiet:[{x:543,z:-218,radius:18},{x:550,z:-240,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(531.4,-175.6)},frame:{yaw:0,pitch:22},state:'On Sheffield Road.'},
        line:{pause:{kind:'stop',at:p(542,-207.9)},when:{actor:'approach-pedestrian',at:p(540.8,-219.6)},panel:'right',frame:{yaw:-20,pitch:34,shift:-3},
          state:'Slowed to turn into the test centre\'s road.'},
        clear:{pause:{kind:'stop',at:p(542,-207.9)},when:{actor:'approach-pedestrian',at:p(541.7,-224.5)},panel:'right',frame:{yaw:-30,pitch:34,shift:-3},
          state:'Still waiting to turn in.'}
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
              message:'Slow down for the turn: someone was walking towards the mouth of the test centre\'s road.'}}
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
              message:'The pedestrian was crossing the mouth of the test centre\'s road. People crossing the road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['look-left','look-right','give-way'],['look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the mouth of the test centre\'s road, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the test centre\'s road',
              message:'Look into the test centre\'s road again before you turn: the pedestrian may not be the only one crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The pedestrian was across and nothing was coming: this was the time to turn.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into the test centre\'s road again, then turn in: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
