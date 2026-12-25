import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LANE_CAR,LEAVE_CAR,MINI_CAR,RING_CAR} from './ketteringRoute2Paths';

/**
 * Kettering route 2, Windmill Avenue and London Road: eight challenges from the test centre on Orion Way: right out of
 * the test centre on to Orion Way, left at the Orion Way roundabout into Pytchley Lane and left out of it on to Pytchley
 * Road, right at the Barton Road mini-roundabout, left at the Windmill Avenue lights, pulling up and moving off on
 * Windmill Avenue, Piper's Hill Road, London Road over its signal crossing, and back down Pytchley Road, right at the
 * Pytchley Road roundabout (A509) on to Orion Way. Chosen from the map and the published evidence
 * (content/packs/kettering/ROUTES.md). Scene kettering-route-2 (OpenStreetMap). A practice route, not a confirmed test
 * route.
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
  // (At the line: the hedges on the corner hide Pytchley Road until there.)
  'pytchley-lane-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-49.9,635.5)},when:{actor:'lane-car',at:p(-46.2,645.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Pytchley Lane.'}},
  // (At the line: the houses on the corner hide Barton Road until there.)
  'barton-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(253.9,-351)},when:{actor:'mini-car',at:p(271,-360.7)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Barton Road mini-roundabout.'}},
  'windmill-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(519.7,-305)},lights:'red',frame:{yaw:0,pitch:40,shift:-3},
    state:'Approaching the Windmill Avenue lights on red.'}},
  'london-road-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-34.4,-698.5)},lights:'red',when:{actor:'london-pedestrian',at:p(-9.8,-673.3)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on London Road. The lights are red.'}},
  // (At the line: the roundabout's island and its planting hide the traffic coming round until there.)
  'a509-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-33.9,870.4)},when:{actor:'ring-car',at:p(-48,877.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Pytchley Road roundabout.'}}
};

export const KETTERING_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'kettering-2',
  title:'Kettering: Windmill Avenue and London Road',
  scene:'kettering-route-2',
  briefing:'Kettering, Windmill Avenue and London Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-454.5,z:789,headingDeg:340},
  // The test centre's way out, Orion Way, the Orion Way roundabout, Pytchley Lane, Pytchley Road north, the Barton Road
  // mini-roundabout, Barton Road, the left slip at the lights, Windmill Avenue, Piper's Hill Road, London Road and its roundabout, the mini-roundabout
  // again, Pytchley Road south, the Pytchley Road roundabout (A509), Orion Way and its roundabout.
  through:pts([[-297,702],[-107,717],[-8,433],[59,223],[234,2],[281,-237],[370,-339],[486,-314],[552,-302.5],[551,-589],[453,-831],[232,-904],[-107,-872],
    [-121,-767],[-24,-686],[179,-453],[234,2],[-8,433],[-45,780],[-297,702]]),
  // Pulled in to the kerb on Windmill Avenue (no cars parked along it: room for the cyclist to pass). And wide round
  // the sharp left where the line turned before the tip of the pavement between the two roads.
  shifts:[{from:p(498.7,-710.6),to:p(482.8,-747.3),left:.35},{from:p(-167.86,-821.86),to:p(-163.75,-813.7),left:-2.2}],
  actors:[
    {id:'leave-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(LEAVE_CAR)},
    {id:'lane-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(LANE_CAR)},
    {id:'mini-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(MINI_CAR)},
    // Behind the car up Windmill Avenue, past it at the kerb, and on towards Piper's Hill Road.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the crossing over London Road, from the left-hand kerb across the car's lane, on the red.
    {id:'london-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-7.4,-675.5],[-14.8,-668.7]])},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, right on to Orion Way',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(-454.5,789),
      // (Set going as the car moves off, so it comes round Orion Way's bend as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(-454.5,789),delay:0}],
      endAt:p(-397.5,763.2),
      // The way out, Orion Way to the left, where the white car comes from, and to the right, where it goes.
      quiet:[{x:-436,z:765,radius:16},{x:-447,z:735,radius:22},{x:-405,z:772,radius:22},{x:-375,z:742,radius:20}],
      place:{
        line:{pause:{kind:'stop',at:p(-440.7,763.8)},when:{actor:'leave-car',at:p(-438.5,744.7)},frame:{yaw:30,pitch:32},
          state:'At the end of the way out, at the edge of Orion Way.'},
        clear:{pause:{kind:'stop',at:p(-440.7,763.8)},when:{actor:'leave-car',at:p(-407.9,772.6)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of Orion Way.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left as well as right: turning right, you join the far lane, and the white car coming round the bend from the left was in it.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Orion Way know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming round Orion Way\'s bend from the left was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','look-left','signal-right','give-way'],['look-left','look-right','signal-right','give-way'],['signal-right','look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the white car coming round the bend from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right too before you go: traffic coming the other way along Orion Way is in the near lane, which you cross.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the white car went by. Look left again just before you go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Orion Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-left','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Orion Way was clear.'
        }
      ]
    },
    {
      id:'pytchley-lane-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Pytchley Lane, left on to Pytchley Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-81.3,677.6),
      // (Set going as the car comes up to the end of the road, so it comes up Pytchley Road as the car gets to the line.)
      starts:[{actor:'lane-car',at:p(-81.3,677.6),delay:0}],
      endAt:p(-31.7,561.6),
      // The junction, Pytchley Road to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-40,z:622,radius:20},{x:-47,z:662,radius:24},{x:-34,z:585,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-57.6,645.4)},frame:{yaw:0,pitch:22},state:'Approaching the end of Pytchley Lane at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-49.9,635.5)},when:{actor:'lane-car',at:p(-46.2,645.4)},frame:{yaw:-60,pitch:26},state:'At the end of Pytchley Lane.'},
        clear:{pause:{kind:'stop',at:p(-49.9,635.5)},when:{actor:'lane-car',at:p(-37.1,597.9)},frame:{yaw:-20,pitch:26},state:'Still at the end of Pytchley Lane.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Pytchley Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes from the right, up Pytchley Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming up Pytchley Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming up Pytchley Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you down Pytchley Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Pytchley Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Pytchley Road was clear.'
        }
      ]
    },
    {
      id:'barton-mini',
      turn:'right',
      title:'Mini-roundabout, turn right',
      where:'Pytchley Road at the Barton Road mini-roundabout, right on to Barton Road',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(275.6,-284.7),
      // (Set going as the car comes up Pytchley Road, so it is there whatever traffic, or the crossing, held the car up.)
      starts:[{actor:'mini-car',at:p(275.6,-284.7),delay:0}],
      endAt:p(296.4,-358.1),
      // The mini-roundabout, Barton Road to the right, where the red car comes from, London Road, where it goes, and the
      // car's own approach.
      quiet:[{x:257,z:-361,radius:16},{x:288,z:-356,radius:20},{x:226,z:-393,radius:20},{x:262,z:-326,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(264.9,-318)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(253.9,-351)},when:{actor:'mini-car',at:p(271,-360.7)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(253.9,-351)},when:{actor:'mini-car',at:p(244.2,-373.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a mini-roundabout, signal right on the approach, so the drivers at the other entries know where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the red car was coming along Barton Road to it from the right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Barton Road, on your right, was at the mini-roundabout, going over it across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Barton Road, on your right, was there first, crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went over. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along London Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off along London Road.'
        }
      ]
    },
    {
      id:'windmill-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Barton Road at the Windmill Avenue lights, left on to Windmill Avenue',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(449.2,-327.2),
      starts:[],
      lights:p(550.5,-302),
      endAt:p(573.1,-333),
      // The junction, Windmill Avenue, and Barton Road beyond.
      quiet:[{x:560,z:-300,radius:28},{x:574,z:-340,radius:20},{x:590,z:-290,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(519.7,-305)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the Windmill Avenue lights on red.'},
        line:{pause:{kind:'stop',at:p(546,-300.9)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(546,-300.9)},lights:'red',frame:{yaw:20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the drivers behind know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and Windmill Avenue was clear: this was the time to go.'}}
          ],
          accepted:[['mirror-left','go'],['look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Left mirror, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'windmill-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Windmill Avenue, on the straight before Piper\'s Hill Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(518.6,-664.7),
      starts:[{actor:'cyclist',at:p(518.6,-664.7),delay:0}],
      endAt:p(482.8,-747.3),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:483,z:-747,radius:34},{x:494,z:-720,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(498.7,-710.6)},frame:{yaw:-15,pitch:28},state:'On Windmill Avenue at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(482.8,-747.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the side roads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Pebbleford Road or Piper\'s Hill Road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the side roads; mirrors, then signal left.'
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
      id:'windmill-move-off',
      turn:'right',
      title:'Moving off',
      where:'Windmill Avenue, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(482.8,-747.3),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(518.6,-664.7),delay:0}],
      endAt:p(456.8,-812.3),
      // (And the sharp left from Piper's Hill Road on to London Road kept quiet until the car is round it: the car swings
      // wide there, and a car coming up London Road met it at the corner.)
      quietUntil:p(-150.94,-799.3),
      quiet:[{x:483,z:-747,radius:50},{x:457,z:-812,radius:22},{x:-168,z:-822,radius:30},{x:-150,z:-800,radius:22}],
      place:{
        check:{pause:{kind:'stop',at:p(482.8,-747.3)},when:{actor:'cyclist',at:p(489.8,-735.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(482.8,-747.3)},when:{actor:'cyclist',at:p(471,-773.3)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on towards Piper\'s Hill Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'london-road-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'London Road, the signal crossing by Hillside Avenue',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-72.6,-730.7),
      // (Set going as the car comes down London Road, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'london-pedestrian',at:p(-72.6,-730.7),delay:0}],
      lights:p(-13.1,-674.3),
      endAt:p(13.4,-647.4),
      // The crossing, the approach to it, and London Road past it.
      quiet:[{x:-11,z:-672,radius:22},{x:-40,z:-702,radius:18},{x:12,z:-648,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-34.4,-698.5)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-14.6,-678.6)},lights:'red',when:{actor:'london-pedestrian',at:p(-9.8,-673.3)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-14.6,-678.6)},lights:'red',when:{actor:'london-pedestrian',at:p(-14.8,-668.7)},frame:{yaw:0,pitch:30},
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
      id:'a509-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Pytchley Road at the Pytchley Road roundabout (A509), right on to Orion Way',
      instruction:'At the roundabout, turn right, on to Orion Way, please.',
      instructAt:p(-42.1,792.1),
      // (Set going as the car comes down Pytchley Road: paced to come round as the car stops at the line.)
      starts:[{actor:'ring-car',at:p(-42.1,792.1),delay:0}],
      endAt:p(-91,876.1),
      // The entry, the roundabout, Orion Way, where the black car comes from, and Holdenby, where it goes.
      quiet:[{x:-38,z:902,radius:34},{x:-80,z:878,radius:18},{x:15,z:878,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-43.3,837.3)},frame:{yaw:0,pitch:22},state:'Approaching the Pytchley Road roundabout at 40 mph.'},
        line:{pause:{kind:'stop',at:p(-33.9,870.4)},when:{actor:'ring-car',at:p(-48,877.1)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-33.9,870.4)},when:{actor:'ring-car',at:p(-3.9,882.5)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so the traffic round it knows you are not leaving at Holdenby or Kettering Road.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for Orion Way.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Orion Way, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Orion Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Holdenby and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off along Holdenby.'
        }
      ]
    }
  ]
},BEFORE));
