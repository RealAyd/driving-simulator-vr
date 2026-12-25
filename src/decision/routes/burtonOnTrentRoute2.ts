import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {MAIN_CAR,MINI_CYCLIST,PARK_CYCLIST,PASS_CAR,YARD_CAR} from './burtonOnTrentRoute2Paths';

/**
 * Burton on Trent, Clays Lane and Branston: eight challenges from the test centre on Wellington Park: the third exit at
 * the Wellington Park roundabout with a cyclist coming round, left at the Wellington Road lights with a car coming
 * straight across, left at the Eighth Avenue mini-roundabout behind a cyclist, pulling up and moving off on Clays Lane,
 * right at the end of Clays Lane on to Main Street, Branston, ahead at the First Avenue lights with someone crossing,
 * and right at the test centre crossroads with someone still crossing Wellington Park. Chosen from the map and the
 * published evidence (content/packs/burton-on-trent/ROUTES.md). Scene burton-on-trent-route-2 (OpenStreetMap). A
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
  // (At the line: the garden centre's hedge hides Wellington Park's way in until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(408.3,-274.7)},when:{actor:'park-cyclist',at:p(394.5,-272.5)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Wellington Park roundabout.'}},
  // (At the line: the cyclist is on the mini-roundabout, in the way the car is going, far enough on that the car can
  // draw up to the line behind it.)
  'eighth-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-141.6,-330.2)},when:{actor:'mini-cyclist',at:p(-132.4,-321.3)},frame:{yaw:-10,pitch:36,shift:-3},
    state:'At the give way line of the mini-roundabout, a cyclist on it ahead.'}},
  // (At the line: the houses on the corner hide Main Street to the left until there.)
  'main-street-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-220.8,426.5)},when:{actor:'main-car',at:p(-200.9,431.7)},frame:{yaw:30,pitch:40,shift:4},
    state:'At the give way line at the end of Clays Lane.'}},
  'first-avenue-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-437.6,35.6)},lights:'red',when:{actor:'first-pedestrian',at:p(-430.5,8.6)},frame:{yaw:0,pitch:52,shift:-3},
    state:'On Wellington Road, the First Avenue lights just ahead, at red.'}},
  // (Where the car waits: turning into Wellington Park, the crossing just ahead.)
  'park-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(258.6,-402.7)},when:{actor:'park-pedestrian',at:p(267.4,-394.5)},frame:{yaw:10,pitch:34,shift:-2},
    state:'Turning right into Wellington Park at the lights, on green. Someone is on the crossing.'}}
};

export const BURTON_ON_TRENT_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'burton-on-trent-2',
  title:'Burton on Trent: Clays Lane and Branston',
  scene:'burton-on-trent-route-2',
  briefing:'Burton on Trent, Clays Lane and Branston: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:493.0,z:-392.2,headingDeg:216.9},
  // The test centre's way out, the Wellington Park roundabout, Wellington Park to the Wellington Road lights, Wellington
  // Road south-west to its roundabout, the way down to the Eighth Avenue mini-roundabout, Eighth Avenue, Clays Lane south
  // to Main Street, Branston, Main Street to the A5121, Wellington Road north through the First Avenue lights and the
  // roundabout, east to the test centre crossroads, Wellington Park, the roundabout, and the way back in.
  through:pts([[428.9,-310.0],[330.1,-313.1],[215.0,-392.0],[-145.0,-360.0],[-84.0,-325.0],[-200.0,300.0],[-290.0,447.0],[-461.0,364.0],[-499.0,295.0],[-410.0,-39.0],[-110.0,-407.0],[180.0,-378.0],[330.1,-313.1],[459.5,-350.3],[484.2,-382.8]]),
  shifts:[{from:p(-12.8,79.4),to:p(-21.9,91.3),left:.25},
    // Round the small Wellington Park roundabout to the third exit: kept in from the kerb on the way off (as route 1).
    {from:p(394.0,-255.2),to:p(386.6,-263.7),left:-1.4},
    {from:p(388.2,-272.4),to:p(384.6,-275.9),left:-.6},
    // Back in to the roundabout from Wellington Park: out from the bollard on its splitter (as route 1).
    {from:p(380.7,-282.6),to:p(386.1,-278.2),left:.35},
    // And wide on the ring before the way off to the test centre, off its corner's kerb.
    {from:p(396.4,-274.2),to:p(401,-273.7),left:-1.2},
    // Right into Wellington Park at the lights: round the corner of the middle island, not across it (as route 1).
    {from:p(241.2,-402.4),to:p(250.4,-404.7),left:1.1},
    // Left at the Eighth Avenue mini-roundabout: into Eighth Avenue's own lane, clear of the bollard on its splitter.
    {from:p(-133.5,-319.6),to:p(-115.0,-320.2),left:1.0}
  ],
  // (No pull-in to the kerb for the stop on Clays Lane: the car stops in its lane, and the grey car goes out round it.)
  actors:[
    {id:'park-cyclist',name:'cyclist',colour:'#15803d',speed:5.5,kind:'cyclist',path:pts(PARK_CYCLIST)},
    {id:'yard-car',name:'grey car',colour:'#6b7280',speed:6,path:pts(YARD_CAR)},
    {id:'mini-cyclist',name:'cyclist',colour:'#f59e0b',speed:5,kind:'cyclist',waits:true,path:pts(MINI_CYCLIST)},
    {id:'pass-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(PASS_CAR)},
    {id:'main-car',name:'red car',colour:'#dc2626',speed:9,path:pts(MAIN_CAR)},
    // On the signal crossing over Wellington Road's northbound carriageway at First Avenue, from the middle to the far side.
    {id:'first-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-425.7,9.9],[-427.6,9.4],[-429.6,8.9],[-430.5,8.6],[-431.5,8.4],[-433.4,7.9],[-435.4,7.4],[-437.3,7.0]])},
    // On the signal crossing over Wellington Park at the lights, from the far pavement across to the near one.
    {id:'park-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts([[261.7,-390.4],[263.3,-391.6],[265.4,-393.0],[267.4,-394.5],[269.1,-395.6],[271.1,-397.1],[273.0,-398.5],[274.9,-399.9]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre, roundabout',
      where:'The way out of the test centre at the Wellington Park roundabout, third exit on to Wellington Park',
      instruction:'When you\'re ready, drive on. At the roundabout, take the third exit, please.',
      instructAt:p(493.0,-392.2),
      starts:[{actor:'park-cyclist',at:p(493.0,-392.2),delay:0}],
      endAt:p(378.4,-281.4),
      quiet:[{x:398,z:-263,radius:18},{x:368,z:-292,radius:26},{x:422,z:-249,radius:18},{x:415,z:-285,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(430.2,-309.3)},frame:{yaw:0,pitch:22},state:'On the way out of the test centre, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(408.3,-274.7)},when:{actor:'park-cyclist',at:p(394.5,-272.5)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(408.3,-274.7)},when:{actor:'park-cyclist',at:p(417.1,-251.2)},frame:{yaw:-15,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Wellington Park, is the third, past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, into the garden centre: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: someone was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit is past 12 o\'clock. The roundabout is small, so keep to the left on the way in.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right, cyclists too.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the cyclist',
              message:'The cyclist coming round the roundabout from Wellington Park, on your right, was close, crossing your way in. A cyclist has the same priority as a car. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the cyclist\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the cyclist\'s way.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the cyclist coming round from Wellington Park, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the cyclist went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The cyclist had gone off into the garden centre and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the cyclist had gone off into the garden centre. Keep the right signal on until you pass Maple Way, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'park-left',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Wellington Park at the Wellington Road lights, left on to Wellington Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(296.4,-344.6),
      starts:[{actor:'yard-car',at:p(296.4,-344.6),delay:0}],
      lights:p(267.8,-388.7),
      endAt:p(209.3,-382.0),
      quiet:[{x:247,z:-407,radius:22},{x:215,z:-390,radius:20},{x:230,z:-428,radius:14},{x:270,z:-385,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(270.8,-384.6)},when:{actor:'yard-car',at:p(250.7,-411.4)},frame:{yaw:0,pitch:30,shift:-2},
          state:'On Wellington Park, the Wellington Road lights ahead on green.'}
      },
      stages:[
        {
          id:'approach',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','look-right','look-left','give-way','go','speed-up'],
          neutral:['mirror-right','look-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time so the drivers behind and the people at the crossing know you are turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look into Wellington Road',
              message:'Look into Wellington Road, the way you are turning, before you go: someone may be on the crossing over it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Gave way when there was no need',
              message:'The grey car coming out of the yard opposite was going straight across into Wellington Park, past you in its own lane, not turning across you. The lights were green: there was no one to give way to.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up for the green',
              message:'Green means go if it is safe: take the turn at a speed you can stop from if someone steps on to the crossing.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','look-left','go'],['mirror-interior','mirror-left','signal-left','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Interior and left mirrors, signal left, look into Wellington Road, then go: the grey car coming across from the yard opposite was going straight on into Wellington Park, in its own lane, so it was no reason to wait.'
        }
      ]
    },
    {
      id:'eighth-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'The way down from the Wellington Road roundabout at the Eighth Avenue mini-roundabout, left on to Eighth Avenue',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-144.9,-377.3),
      starts:[{actor:'mini-cyclist',at:p(-144.9,-377.3),delay:0}],
      endAt:p(-110.0,-320.5),
      quiet:[{x:-146,z:-313,radius:22},{x:-120,z:-320,radius:18},{x:-145,z:-355,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-146.2,-353.6)},frame:{yaw:0,pitch:24},state:'Coming down to the mini-roundabout, a cyclist ahead.'},
        line:{pause:{kind:'stop',at:p(-141.6,-330.2)},when:{actor:'mini-cyclist',at:p(-132.4,-321.3)},frame:{yaw:-10,pitch:30},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-141.6,-330.2)},when:{actor:'mini-cyclist',at:p(-98.2,-322.6)},frame:{yaw:20,pitch:30},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the way in: you are taking the first exit, on to Eighth Avenue.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Hazard awareness',title:'Sped up behind a cyclist',
              message:'A cyclist was just ahead, going into the mini-roundabout: speeding up closes the gap. Hang back.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: you are taking the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'cut-in',action:'go',fault:{level:'dangerous',heading:'Hazard awareness',title:'Went in close behind the cyclist',
              message:'The cyclist was on the mini-roundabout, turning the same way as you. Going now puts you alongside them in the turn, where they can wobble or swing out. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Hazard awareness',title:'Crept up on the cyclist',
              message:'Creeping forward only closes on the cyclist in the turn. Wait at the line until they are clear.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the cyclist was still on the mini-roundabout, turning left ahead of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right before going',
              message:'Look right again just before you go: at a mini-roundabout, traffic from the right has priority.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The cyclist was well along Eighth Avenue and nothing was coming from the right: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the cyclist was well along Eighth Avenue. Give them plenty of room if you catch them up.'
        }
      ]
    },
    {
      id:'clays-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Clays Lane, between Cotswold Road and Bridgford Avenue',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(23.3,17.1),
      starts:[],
      selfCancel:false,
      endAt:p(-21.9,91.3),
      quiet:[{x:-22,z:91,radius:40},{x:5,z:57,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(2.6,57.0)},frame:{yaw:-15,pitch:28},state:'On Clays Lane at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-21.9,91.3)},frame:{yaw:20,pitch:30},state:'Stopped at the side of the road.'}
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
              message:'Never stop within 10 metres of a junction: drivers coming out of Cotswold Road could not see past you.'}},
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
      id:'clays-move-off',
      turn:'right',
      title:'Moving off',
      where:'Clays Lane, from the side of the road',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-21.9,91.3),
      starts:[{actor:'pass-car',at:p(-21.9,91.3),delay:0}],
      endAt:p(-41.5,117.8),
      // (And Clays Lane on past Bridgford Avenue and Clay Pit Mews, kept clear until the car is by the cars parked on its
      // far side: with traffic, the car and a car coming the other way met there with no room to pass.)
      quietUntil:p(-190.0,250.0),
      quiet:[{x:-22,z:91,radius:40},{x:5,z:57,radius:30},{x:-60,z:140,radius:34},{x:-110,z:185,radius:26},{x:-150,z:218,radius:28},{x:-185,z:246,radius:22}],
      place:{
        check:{pause:{kind:'stop',at:p(-21.9,91.3)},when:{actor:'pass-car',at:p(-13.1,75.6)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the side of the road.'},
        clear:{pause:{kind:'stop',at:p(-21.9,91.3)},when:{actor:'pass-car',at:p(-39.7,115.4)},frame:{yaw:-170,pitch:26},
          state:'Still stopped at the side of the road.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the blue car',
              message:'The blue car was just behind you, pulling out to come past. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the driver behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirrors, signal and blind spot, then wait: the blue car was coming past.'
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
              message:'The blue car had gone by, on along Clays Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the blue car had gone by.'
        }
      ]
    },
    {
      id:'main-street-right',
      turn:'right',
      title:'Emerging right',
      where:'The end of Clays Lane, right on to Main Street, Branston',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-222.3,376.9),
      starts:[{actor:'main-car',at:p(-222.3,376.9),delay:0}],
      endAt:p(-244.7,440.4),
      // (And Main Street on to its bend towards the A5121, kept quiet until the car is round it: with traffic, a car
      // backing out of the way for the car there held it up for 54 s.)
      quietUntil:p(-436.1,428.4),
      quiet:[{x:-222,z:434,radius:22},{x:-190,z:428,radius:24},{x:-260,z:443,radius:22},{x:-222,z:410,radius:14},
        {x:-330,z:459,radius:18},{x:-386,z:461,radius:18},{x:-410,z:448,radius:18},{x:-436,z:428,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-222.6,397.0)},frame:{yaw:0,pitch:22},state:'On Clays Lane, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-220.8,426.5)},when:{actor:'main-car',at:p(-200.9,431.7)},frame:{yaw:40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-220.8,426.5)},when:{actor:'main-car',at:p(-247.4,441.0)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the way to the line, so the traffic on Main Street knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the junction',
              message:'Come to the end of the road at a speed you can stop from at the line: you cannot yet see along Main Street.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:[],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right','look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking both ways',
              message:'Look both ways first: turning right, you cross the traffic from the right and join the traffic from the left.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Main Street from the left was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'You could already see along Main Street: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Main Street from the left was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right before going',
              message:'Look right again before you go: you cross the traffic from the right first.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing more was coming either way: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the red car had gone by, west along Main Street.'
        }
      ]
    },
    {
      id:'first-avenue-lights',
      title:'Pedestrian crossing at the lights, ahead',
      where:'Wellington Road at the First Avenue lights, ahead',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(-451.8,99.5),
      starts:[{actor:'first-pedestrian',at:p(-451.8,99.5),delay:0}],
      lights:p(-431.0,10.2),
      endAt:p(-423.9,-16.2),
      quiet:[{x:-425,z:2,radius:22},{x:-440,z:30,radius:20},{x:-415,z:-30,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-443.4,58.7)},lights:'red',frame:{yaw:0,pitch:24},state:'On Wellington Road, the First Avenue lights ahead, at red.'},
        line:{pause:{kind:'stop',at:p(-433.0,14.7)},lights:'red',when:{actor:'first-pedestrian',at:p(-431.5,8.4)},frame:{yaw:0,pitch:30},state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-433.0,14.7)},lights:'red',when:{actor:'first-pedestrian',at:p(-437.3,7.0)},frame:{yaw:0,pitch:30},state:'Still at the lights.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at First Avenue were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead: a left signal says you are turning into First Avenue.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead: a right signal says you are turning into Ninth Avenue.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-right','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red, with someone crossing. No signal: you are going ahead.'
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
      id:'park-right',
      turn:'right',
      title:'Pedestrian crossing at the lights, right turn',
      where:'Wellington Road at the test centre crossroads, right into Wellington Park',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(19.5,-392.5),
      starts:[{actor:'park-pedestrian',at:p(176.7,-375.7),delay:0}],
      lights:p(229.8,-398.1),
      endAt:p(277.6,-377.8),
      quiet:[{x:250,z:-404,radius:24},{x:288,z:-430,radius:28},{x:218,z:-386,radius:24},{x:267,z:-390,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(176.7,-375.7)},frame:{yaw:0,pitch:20},state:'On Wellington Road at 40 mph, the lights ahead on green.'},
        centre:{pause:{kind:'stop',at:p(258.6,-402.7)},when:{actor:'park-pedestrian',at:p(267.4,-394.5)},frame:{yaw:10,pitch:32},
          state:'Turning right into Wellington Park on green. Someone is on the crossing.'},
        clear:{pause:{kind:'stop',at:p(258.6,-402.7)},when:{actor:'park-pedestrian',at:p(274.9,-399.9)},frame:{yaw:20,pitch:32},
          state:'Still waiting, short of the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time so the drivers behind and the people at the crossing know you are turning.'}},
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
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into Wellington Park, the way you are turning, first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove at someone still crossing',
              message:'Someone was still on the crossing over Wellington Park, in the lane you were turning into. Give way to people crossing the road you turn into, green or not. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-right','give-way'],['look-left','look-right','give-way'],['mirror-interior','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: someone was still on the crossing over Wellington Park, in the lane you were turning into.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right','look-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Wellington Park',
              message:'Before you go, look again along the crossing and into Wellington Park: is anyone else stepping out?'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian had crossed, past your lane, and the lights were still green: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look along the crossing and into Wellington Park again, then go: the pedestrian was past your lane.'
        }
      ]
    }
  ]
},BEFORE));
