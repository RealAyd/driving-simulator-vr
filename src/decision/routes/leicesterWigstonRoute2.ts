import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,DORSET_CAR,GLOUCESTER_CAR,SAFFRON_CAR,TIGERS_CAR,TRENANT_CAR} from './leicesterWigstonRoute2Paths';

/**
 * Leicester (Wigston), Dorset Avenue and Stonesby Avenue: eight challenges from the test centre on Tigers Road, South
 * Wigston: left at the Tigers Road mini-roundabout on the way out, right out of Cumberland Road on to Dorset Avenue,
 * pulling up and moving off on Dorset Avenue, left out of Dorset Avenue on to Gloucester Crescent, the signal crossing on
 * Stonesby Avenue, left at the Trenant Road mini-roundabout on to Saffron Lane, and right off Tigers Road into the test
 * centre. Chosen from the map and the published evidence (content/packs/leicester-wigston/ROUTES.md). Scene
 * leicester-wigston-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the units on the corner hide Saffron Road to the right until there.)
  'tigers-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-310.4,646)},when:{actor:'saffron-car',at:p(-291.2,658.3)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the Tigers Road mini-roundabout.'}},
  // (At the line: the houses on the corner hide Dorset Avenue to the right until there.)
  'cumberland-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-298.6,49.2)},when:{actor:'dorset-car',at:p(-272.2,49.3)},frame:{yaw:-75,pitch:40,shift:-4},
    state:'At the end of Cumberland Road.'}},
  // (At the line: the houses on the corner hide Gloucester Crescent to the right until there.)
  'dorset-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(320,-102.9)},when:{actor:'gloucester-car',at:p(356.2,-86.3)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Dorset Avenue.'}},
  'stonesby-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-77.9,-592.1)},lights:'red',when:{actor:'stonesby-pedestrian',at:p(-125.93,-616.81)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Stonesby Avenue, the signal crossing just ahead, at red.'}},
  // (At the line: the houses on the corner hide Saffron Lane to the right until there.)
  'trenant-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-405.7,-426)},when:{actor:'trenant-car',at:p(-424.6,-448.3)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the Trenant Road mini-roundabout.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'centre-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-402.5,663.7)},when:{actor:'oncoming-car',at:p(-429.6,664.8)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Tigers Road to turn right into the test centre.'}}
};

export const LEICESTER_WIGSTON_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'leicester-wigston-2',
  title:'Leicester (Wigston): Dorset Avenue and Stonesby Avenue',
  scene:'leicester-wigston-route-2',
  briefing:'Leicester (Wigston), Dorset Avenue and Stonesby Avenue: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-447.25,z:632.77,headingDeg:80.35},
  // The car park aisle, the way out, Tigers Road east to the mini-roundabout, Saffron Road north to the Gloucester
  // Crescent mini-roundabout, Gloucester Crescent east, Cumberland Road north, Dorset Avenue east to Gloucester Crescent,
  // Gloucester Crescent and Glenborne Road north to Stonesby Avenue, Stonesby Avenue north-west through the signal crossing
  // to the Trenant Road mini-roundabout, Trenant Road west to Saffron Lane, Saffron Lane and Saffron Road south through
  // the Dorset Avenue and Gloucester Crescent mini-roundabouts to Tigers Road, Tigers Road west, the way in, and the aisle.
  through:pts([[-411,650],[-300,640],[-385,372],[-259,336],[-294,42],[107,14],[334,-109],[356,-199],[435,-402],[200,-485],[-125,-619],
    [-142,-627],[-419,-425],[-462,-3],[-385,372],[-299,643],[-380,656],[-413,645],[-470,636]]),
  // Pulled in to the kerb on Dorset Avenue between Northumberland Road and Cheshire Drive (no side roads along this
  // stretch, no car parked at either kerb for 50 m behind and ahead, and room for the cyclist to pass).
  // Pulled in to the kerb on Dorset Avenue (as above); and the line kept 0.7 m wide of the inside corners turning left out
  // of the way out on to Tigers Road and, coming back, left from the service road on to the car park aisle (the car
  // touched the pavement at both).
  shifts:[{from:p(4.2,30.1),to:p(34.8,24.8),left:.5},{from:p(-410.8,654.4),to:p(-404.9,661),left:-.7},{from:p(-416.9,634.9),to:p(-422.1,631.3),left:-.7}],
  actors:[
    {id:'saffron-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(SAFFRON_CAR)},
    {id:'dorset-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(DORSET_CAR)},
    // Along Dorset Avenue from behind the car at the kerb, past it, and on east.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'gloucester-car',name:'red car',colour:'#dc2626',speed:8,path:pts(GLOUCESTER_CAR),signals:[{from:p(359,-84.4),to:p(328.4,-120.6),side:'off'}]},
    // On the signal crossing over Stonesby Avenue, from the pavement on the car's left across to the far one.
    {id:'stonesby-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-127.68,-613.55],[-126.88,-615.05],[-125.93,-616.81],[-124.7,-619.1],[-123.56,-621.21],[-122.43,-623.33]])},
    {id:'trenant-car',name:'green car',colour:'#16a34a',speed:9,path:pts(TRENANT_CAR)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:7,path:pts(TIGERS_CAR)}
  ],
  challenges:[
    {
      id:'tigers-mini',
      turn:'left',
      title:'Leaving the test centre: mini-roundabout, left turn',
      where:'Tigers Road at the Saffron Road mini-roundabout, left on to Saffron Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-407.7,661.2),
      // (Set going as the car turns on to Tigers Road, so it comes up Saffron Road whatever held the car up on the way.)
      starts:[{actor:'saffron-car',at:p(-407.7,661.2),delay:0}],
      endAt:p(-317.4,587.4),
      // The mini-roundabout, Saffron Road to the right, where the white car comes from, and to the left, where it and the
      // car go.
      quiet:[{x:-300,z:643,radius:14},{x:-285,z:675,radius:24},{x:-315,z:600,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-333.2,653.2)},frame:{yaw:0,pitch:20},state:'On Tigers Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-310.4,646)},when:{actor:'saffron-car',at:p(-291.2,658.3)},frame:{yaw:-40,pitch:34},
          state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-310.4,646)},when:{actor:'saffron-car',at:p(-311.1,606.6)},frame:{yaw:10,pitch:36},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to turn left at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for Saffron Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Saffron Road, on your right, was going round the mini-roundabout ahead, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Saffron Road, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went round. Look right again, down Saffron Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone on up Saffron Road and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone on up Saffron Road ahead of you.'
        }
      ]
    },
    {
      id:'cumberland-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Cumberland Road, right on to Dorset Avenue',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-302.8,176.5),
      // (Set going as the car comes up Cumberland Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'dorset-car',at:p(-302.8,176.5),delay:0}],
      endAt:p(-251.3,55.8),
      // The junction, Dorset Avenue to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-296,z:44,radius:14},{x:-265,z:52,radius:24},{x:-330,z:30,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-309.1,78.4)},frame:{yaw:0,pitch:22},state:'Approaching the end of Cumberland Road.'},
        line:{pause:{kind:'stop',at:p(-298.6,49.2)},when:{actor:'dorset-car',at:p(-272.2,49.3)},frame:{yaw:-75,pitch:28},state:'At the end of Cumberland Road.'},
        clear:{pause:{kind:'stop',at:p(-298.6,49.2)},when:{actor:'dorset-car',at:p(-330.5,28.3)},frame:{yaw:-10,pitch:28},state:'Still at the end of Cumberland Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Dorset Avenue know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Dorset Avenue, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Dorset Avenue from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Dorset Avenue from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Dorset Avenue was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Dorset Avenue was clear both ways.'
        }
      ]
    },
    {
      id:'dorset-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Dorset Avenue, between Northumberland Road and Cheshire Drive',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-20.4,34.4),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(28.8,25.3),
      selfCancel:false,
      // The pull-up, and the stretch of Dorset Avenue behind it.
      quiet:[{x:29,z:25,radius:34},{x:-5,z:31,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(4.2,30.1)},frame:{yaw:-15,pitch:28},state:'On Dorset Avenue.'},
        stopped:{pause:{kind:'stop',at:p(28.8,25.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'dorset-move-off',
      turn:'right',
      title:'Moving off',
      where:'Dorset Avenue, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(28.8,25.3),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(28.8,25.3),delay:0}],
      endAt:p(60,20.7),
      quiet:[{x:29,z:25,radius:40},{x:-5,z:31,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(28.8,25.3)},when:{actor:'cyclist',at:p(12.6,31.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(28.8,25.3)},when:{actor:'cyclist',at:p(53.8,23.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Dorset Avenue, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'dorset-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Dorset Avenue, left on to Gloucester Crescent',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(272.8,-51.0),
      // (Set going as the car comes along Dorset Avenue, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'gloucester-car',at:p(292.9,-84.1),delay:0}],
      endAt:p(327.6,-138.3),
      // The junction, Gloucester Crescent to the right, where the red car comes from, and to the left, where it and the car
      // go.
      quiet:[{x:330,z:-106,radius:14},{x:355,z:-87,radius:24},{x:331,z:-140,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(306.4,-94.4)},frame:{yaw:0,pitch:22},state:'Approaching the end of Dorset Avenue.'},
        line:{pause:{kind:'stop',at:p(320,-102.9)},when:{actor:'gloucester-car',at:p(356.2,-86.3)},frame:{yaw:-70,pitch:26},state:'At the end of Dorset Avenue.'},
        clear:{pause:{kind:'stop',at:p(320,-102.9)},when:{actor:'gloucester-car',at:p(334.7,-162.6)},frame:{yaw:-20,pitch:26},state:'Still at the end of Dorset Avenue.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Gloucester Crescent know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Gloucester Crescent, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming up Gloucester Crescent from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming up Gloucester Crescent from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming down Gloucester Crescent, and anyone crossing the end of Dorset Avenue.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Gloucester Crescent was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Gloucester Crescent was clear.'
        }
      ]
    },
    {
      id:'stonesby-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Stonesby Avenue, the signal crossing before the Trenant Road mini-roundabout',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-25.1,-563.7),
      // (Set going as the car comes up Stonesby Avenue, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'stonesby-pedestrian',at:p(-25.1,-563.7),delay:0}],
      lights:p(-122.3,-617.8),
      endAt:p(-152.1,-608.4),
      // The crossing, the approach to it, and the mini-roundabout past it.
      quiet:[{x:-125,z:-619,radius:16},{x:-95,z:-601,radius:18},{x:-143,z:-626,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-77.9,-592.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(-118.5,-613.9)},lights:'red',when:{actor:'stonesby-pedestrian',at:p(-124.7,-619.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-118.5,-613.9)},lights:'red',when:{actor:'stonesby-pedestrian',at:p(-122.43,-623.33)},frame:{yaw:0,pitch:30},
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
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across. Then left at the mini-roundabout into Trenant Road.'
        }
      ]
    },
    {
      id:'trenant-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Trenant Road at the Saffron Lane mini-roundabout, left on to Saffron Lane',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-340.2,-434.5),
      // (Set going as the car comes along Trenant Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'trenant-car',at:p(-340.2,-434.5),delay:0}],
      endAt:p(-419.2,-370.9),
      // The mini-roundabout, Saffron Lane to the right, where the green car comes from, and to the left, where it and the
      // car go.
      quiet:[{x:-419,z:-425,radius:14},{x:-427,z:-455,radius:24},{x:-420,z:-392,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-389.9,-428.3)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-405.7,-426)},when:{actor:'trenant-car',at:p(-424.6,-448.3)},frame:{yaw:-40,pitch:34},
          state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-405.7,-426)},when:{actor:'trenant-car',at:p(-419.1,-374.5)},frame:{yaw:10,pitch:36},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to turn left at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for Saffron Lane.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming down Saffron Lane, on your right, was going round the mini-roundabout ahead, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming down Saffron Lane, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went round. Look right again, up Saffron Lane, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on down Saffron Lane and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on down Saffron Lane ahead of you.'
        }
      ]
    },
    {
      id:'centre-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Tigers Road, right into the test centre',
      instruction:'Turn right into the test centre, please.',
      instructAt:p(-337,655.1),
      // (Set going as the car comes along Tigers Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-337,655.1),delay:0}],
      endAt:p(-415.9,640.9),
      // (Kept to until the car is along the car park aisle: with traffic, patterns 4 and 14 and Skip ahead, a car on the aisle
      // waiting for the car came within 0.20 m as it turned on to it.)
      quietUntil:p(-480.6,640.9),
      // The way in, Tigers Road ahead, where the silver car comes from, and behind the car, where it goes; and the car park
      // aisle.
      quiet:[{x:-440,z:633,radius:30},{x:-410,z:662,radius:14},{x:-435,z:666,radius:24},{x:-380,z:659,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-371.7,659.6)},frame:{yaw:0,pitch:20},state:'On Tigers Road, the test centre ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(-402.5,663.7)},when:{actor:'oncoming-car',at:p(-429.6,664.8)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the test centre.'},
        clear:{pause:{kind:'stop',at:p(-402.5,663.7)},when:{actor:'oncoming-car',at:p(-374.7,658.8)},frame:{yaw:-40,pitch:32},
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
              message:'The silver car coming along Tigers Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Tigers Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the way in',
              message:'Before you turn, look into the way in (on your right): someone may be walking across it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming along Tigers Road: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into the way in, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
