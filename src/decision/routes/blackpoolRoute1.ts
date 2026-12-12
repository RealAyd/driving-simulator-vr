import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ABBEY_CAR,AVROE_CAR,CYCLIST,LYTHAM_CAR,ONCOMING_CAR} from './blackpoolRoute1Paths';

/**
 * Blackpool, Lytham Road and St Annes Road: eight challenges from the test centre at Unit 8, The Pavilions, Avroe
 * Crescent: left out of Avroe Crescent on to Amy Johnson Way, left at the Squires Gate Lane lights with someone on the
 * crossing, pulling up and moving off on Lytham Road, right at the Highfield Road lights, over the Abbey Road
 * mini-roundabout, the zebra crossing on St Annes Road, and right off Amy Johnson Way into Sir Frank Whittle Way on the
 * way back. Chosen from the map and the published evidence (content/packs/blackpool/ROUTES.md). Scene blackpool-route-1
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
  // (At the line: the units and parked vans on the corner hide Amy Johnson Way to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(503,401.2)},when:{actor:'avroe-car',at:p(515.7,420.1)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Avroe Crescent, at the edge of Amy Johnson Way.'}},
  'squires-gate-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(441.3,203.1)},lights:'red',when:{actor:'squires-pedestrian',at:p(411.3,155.7)},frame:{yaw:0,pitch:48,shift:-4},
    state:'On Amy Johnson Way, the Squires Gate Lane lights just ahead, at red, someone at the crossing.'}},
  // (In the junction: waiting to turn, with the oncoming car in view.)
  'highfield-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-457.4,-370.4)},when:{actor:'lytham-car',at:p(-459,-416.6)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting at the Highfield Road lights to turn right.'}},
  // (At the line: the houses on the corner hide Abbey Road until there.)
  'abbey-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-135.2,-494.9)},when:{actor:'abbey-car',at:p(-119.8,-473.7)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'st-annes-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(270.9,-415.1)},when:{actor:'zebra-pedestrian',at:p(282.4,-381.1)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On St Annes Road, the zebra crossing ahead, someone stepping on.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'whittle-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(534.7,473.9)},when:{actor:'oncoming-car',at:p(547.7,513.7)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Amy Johnson Way to turn right into Sir Frank Whittle Way.'}}
};

export const BLACKPOOL_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'blackpool-1',
  title:'Blackpool: Lytham Road and St Annes Road',
  scene:'blackpool-route-1',
  briefing:'Blackpool, Lytham Road and St Annes Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:367,z:510,headingDeg:350},
  // The Pavilions north, Avroe Crescent, Amy Johnson Way north through its roundabout to the Squires Gate Lane lights,
  // Squires Gate Lane west to the Lytham Road lights, Lytham Road north to the Highfield Road lights, Highfield Road east
  // over the Abbey Road mini-roundabout to the St Annes Road lights, St Annes Road south and over the Squires Gate Lane
  // lights into Amy Johnson Way, south through its roundabout, Sir Frank Whittle Way and The Pavilions south.
  through:pts([[439.6,421.8],[489,330.3],[-200,325.5],[-404,0.6],[-300,-440],[-124.9,-496.7],[100,-575],[323.3,-231],[489,330.3],[534.5,478.6],
    [448,513.6],[387.6,568.7]]),
  // Pulled in to the kerb on Lytham Road, north of Squires Gate Lane (no side roads along this stretch, and room for the
  // cyclist to pass).
  shifts:[{from:p(-381.6,168.2),to:p(-385.9,138.5),left:.5}],
  actors:[
    {id:'avroe-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(AVROE_CAR)},
    // On the crossing over Amy Johnson Way at the Squires Gate Lane lights, from the car's left across to the far side.
    {id:'squires-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[410.1,156.5],[411.3,155.7],[412.6,154.8],[413.9,153.9],[415.2,153],[416.5,152.1],[417.7,151.3]])},
    // Along Lytham Road from behind the car at the kerb, past it, and on north.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'lytham-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(LYTHAM_CAR)},
    {id:'abbey-car',name:'yellow car',colour:'#eab308',speed:7,path:pts(ABBEY_CAR)},
    // On the zebra crossing on St Annes Road, from the pavement on the car's left across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts([[283.7,-381.5],[282.4,-381.1],[280.8,-380.7],[279.3,-380.2],[277.8,-379.7],[276.2,-379.3],[274.9,-378.9]])},
    {id:'oncoming-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The end of Avroe Crescent, left on to Amy Johnson Way',
      instruction:'When you\'re ready, drive along to the end of the road and turn left, please.',
      // (The start of the car's planned line.)
      instructAt:p(365.6,510.4),
      // (Set going as the car comes along Avroe Crescent, so it comes up Amy Johnson Way as the car reaches the end.)
      starts:[{actor:'avroe-car',at:p(431.9,424.6),delay:0}],
      endAt:p(488.3,332.7),
      // The end of Avroe Crescent, Amy Johnson Way to the right, where the white car comes from, and ahead, where it goes.
      quiet:[{x:509,z:398,radius:14},{x:520,z:432,radius:24},{x:499,z:368,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(479.3,408.8)},frame:{yaw:0,pitch:22},state:'On Avroe Crescent, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(503,401.2)},when:{actor:'avroe-car',at:p(515.7,420.1)},frame:{yaw:-70,pitch:26},state:'At the end of Avroe Crescent.'},
        clear:{pause:{kind:'stop',at:p(503,401.2)},when:{actor:'avroe-car',at:p(498.4,365)},frame:{yaw:-20,pitch:26},state:'Still at the end of Avroe Crescent.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Amy Johnson Way know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Amy Johnson Way, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Amy Johnson Way from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Amy Johnson Way from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming down Amy Johnson Way, and anyone crossing the end of Avroe Crescent.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Amy Johnson Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Amy Johnson Way was clear.'
        }
      ]
    },
    {
      id:'squires-gate-lights',
      turn:'left',
      title:'Pedestrian crossing at the traffic lights, left turn',
      where:'Amy Johnson Way at the Squires Gate Lane lights, left on to Squires Gate Lane',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(456.3,240.2),
      // (Set going as the car leaves the roundabout, so they are at the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'squires-pedestrian',at:p(456.3,240.2),delay:0}],
      // (The whole set held green but for the car's red: the crossing is mapped as part of the junction's set.)
      lights:p(417.6,156.3),lightsAll:true,
      endAt:p(373.1,154.9),
      // The junction's mouth and the crossing, the approach to it, and Squires Gate Lane west, where the car goes.
      quiet:[{x:418,z:158,radius:18},{x:436,z:192,radius:20},{x:380,z:153,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(441.3,203.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(420.8,160.8)},lights:'red',when:{actor:'squires-pedestrian',at:p(413.9,153.9)},frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(420.8,160.8)},when:{actor:'squires-pedestrian',at:p(417.7,151.3)},frame:{yaw:-30,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the drivers behind know you are turning on to Squires Gate Lane.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone waiting to cross. Speeding up to get through would put them at risk.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red.'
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
          accepted:[['give-way'],['mirror-interior','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look right along Squires Gate Lane for anyone late through the lights, and check the crossing, before you turn.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green, the pedestrian was across and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','mirror-left','go'],['mirror-left','look-right','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look right along Squires Gate Lane and check the left mirror, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'lytham-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Lytham Road, north of Squires Gate Lane',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-376.2,207.8),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-385.9,138.5),
      selfCancel:false,
      // The pull-up, and the stretch of Lytham Road behind it.
      quiet:[{x:-386,z:138,radius:34},{x:-380,z:175,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-382.3,163.2)},frame:{yaw:-15,pitch:28},state:'On Lytham Road, north of the lights.'},
        stopped:{pause:{kind:'stop',at:p(-385.9,138.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of junctions, driveways and the zebra crossing ahead.'}},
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
      id:'lytham-move-off',
      turn:'right',
      title:'Moving off',
      where:'Lytham Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-385.9,138.5),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-385.9,138.5),delay:0}],
      endAt:p(-389,113),
      quiet:[{x:-386,z:138,radius:40},{x:-380,z:175,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-385.9,138.5)},when:{actor:'cyclist',at:p(-379.8,157.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-385.9,138.5)},when:{actor:'cyclist',at:p(-385.3,120.3)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on up Lytham Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'highfield-right',
      turn:'right',
      title:'Right turn across oncoming traffic at the traffic lights',
      where:'Lytham Road at the Highfield Road lights, right on to Highfield Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-438.8,-237.7),
      // (Set going as the car comes up Lytham Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'lytham-car',at:p(-438.8,-237.7),delay:0}],
      // (The whole set held green while the car waits: the oncoming car comes through on its green.)
      lights:p(-454.9,-362.9),lightsAll:true,
      endAt:p(-420,-405),
      // The junction, Lytham Road ahead, where the silver car comes from, behind the car, where it goes, and Highfield Road
      // and Harrowside either side.
      quiet:[{x:-455,z:-388,radius:18},{x:-461,z:-425,radius:24},{x:-451,z:-350,radius:20},{x:-425,z:-404,radius:16},{x:-485,z:-380,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-451.7,-326.8)},frame:{yaw:0,pitch:20},state:'On Lytham Road, the lights ahead at green.'},
        centre:{pause:{kind:'stop',at:p(-457.4,-370.4)},when:{actor:'lytham-car',at:p(-459,-416.6)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right.'},
        clear:{pause:{kind:'stop',at:p(-457.4,-370.4)},when:{actor:'lytham-car',at:p(-450.4,-342)},frame:{yaw:-40,pitch:32},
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
              message:'The silver car coming down Lytham Road through the green light was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming down Lytham Road towards you has priority over you turning right, green light or not.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Highfield Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming down Lytham Road: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Highfield Road, then go: the silver car had gone by.'
        }
      ]
    },
    {
      id:'abbey-mini',
      title:'Mini-roundabout, ahead',
      where:'Highfield Road at the Abbey Road mini-roundabout, ahead along Highfield Road',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-226,-466.7),
      // (Set going as the car comes along Highfield Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'abbey-car',at:p(-226,-466.7),delay:0}],
      endAt:p(-114.4,-501.6),
      // The mini-roundabout, Abbey Road, where the yellow car comes from, and Highfield Road east, where it and the car go.
      quiet:[{x:-125,z:-497,radius:18},{x:-115,z:-460,radius:24},{x:-95,z:-507,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-168.7,-484.6)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-135.2,-494.9)},when:{actor:'abbey-car',at:p(-119.8,-473.7)},frame:{yaw:-40,pitch:34},
          state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-135.2,-494.9)},when:{actor:'abbey-car',at:p(-96.7,-507.1)},frame:{yaw:10,pitch:36},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight ahead along Highfield Road: a left signal says you are turning, and the yellow car waiting in Abbey Road might pull out.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight ahead along Highfield Road: a right signal says you are turning into Abbey Road.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going straight ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right, here from Abbey Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming up Abbey Road, on your right, was going round the mini-roundabout, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car from Abbey Road, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went round. Look right again, down Abbey Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone on along Highfield Road and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone on along Highfield Road ahead of you.'
        }
      ]
    },
    {
      id:'st-annes-zebra',
      title:'Zebra crossing',
      where:'St Annes Road, the zebra crossing by Lostock Gardens',
      instruction:'Follow the road ahead, please.',
      instructAt:p(254.9,-472.9),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(266,-432),delay:0}],
      endAt:p(284.6,-367),
      // The zebra and the approach the car comes along.
      quiet:[{x:279,z:-382,radius:18},{x:271,z:-412,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(270.9,-415.1)},frame:{yaw:0,pitch:22},state:'On St Annes Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(278.6,-388.1)},when:{actor:'zebra-pedestrian',at:p(280.8,-380.7)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(278.6,-388.1)},when:{actor:'zebra-pedestrian',at:p(274.9,-378.9)},frame:{yaw:0,pitch:30},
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
      id:'whittle-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Amy Johnson Way, right into Sir Frank Whittle Way',
      instruction:'Take the next road on the right, please.',
      instructAt:p(508.4,385.8),
      // (Set going as the car comes down Amy Johnson Way, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(508.4,385.8),delay:0}],
      endAt:p(512.6,495),
      // The junction, Amy Johnson Way ahead round the bend, where the blue car comes from, behind the car, where it goes,
      // and Sir Frank Whittle Way.
      quiet:[{x:536,z:486,radius:16},{x:552,z:522,radius:24},{x:526,z:450,radius:20},{x:515,z:494,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(525.5,443.2)},frame:{yaw:0,pitch:20},state:'On Amy Johnson Way at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(534.7,473.9)},when:{actor:'oncoming-car',at:p(547.7,513.7)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Sir Frank Whittle Way.'},
        clear:{pause:{kind:'stop',at:p(534.7,473.9)},when:{actor:'oncoming-car',at:p(524.6,450.9)},frame:{yaw:-40,pitch:32},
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
              message:'The blue car coming round the bend of Amy Johnson Way towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the blue car coming round the bend towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Sir Frank Whittle Way',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing more was coming round the bend: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Sir Frank Whittle Way, then go: the blue car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
