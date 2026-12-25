import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,RING_CAR,SOLAR_CAR,STATION_CAR} from './enfieldRoute2Paths';

/**
 * Enfield (Innova Business Park) route 2, Waltham Cross and Longcroft Drive: eight challenges from the test centre on
 * Solar Way: right out on to Solar Way, right at the Bullsmoor Lane lights on to Hertford Road, right at the Monarchs
 * Way roundabout, the crossing at the Britannia Road lights on Eleanor Cross Road, pulling up and moving off on
 * Longcroft Drive, left out of Queen's Drive on to Eleanor Cross Road, and the Hertford Road zebra on the way back down
 * to Mollison Avenue and the test centre. Chosen from the map and the published evidence
 * (content/packs/enfield-innova/ROUTES.md). Scene enfield-innova-route-2 (OpenStreetMap). A practice route, not a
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
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  'bullsmoor-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-509,413.5)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Bullsmoor Lane lights. They are red.'}},
  // (At the line: the roundabout is small and tucked behind the corner, and the car coming round is in view only there.)
  'monarchs-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-488.7,4.5)},when:{actor:'ring-car',at:p(-474.52,-1.89)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Monarchs Way roundabout.'}},
  'britannia-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(95,-240)},lights:'red',when:{actor:'crossing-pedestrian',at:p(126.5,-232.5)},panel:'right',frame:{yaw:0,pitch:52,shift:6},
    state:'Approaching the Britannia Road lights on Eleanor Cross Road. They are red.'}},
  'hertford-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-514.1,159.7)},when:{actor:'zebra-pedestrian',at:p(-514.4,187.2)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Hertford Road, the zebra crossing just ahead.'}}
};

export const ENFIELD_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'enfield-innova-2',
  title:'Enfield (Innova): Waltham Cross and Longcroft Drive',
  scene:'enfield-innova-route-2',
  briefing:'Enfield (Innova Business Park), Waltham Cross and Longcroft Drive: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:474.8,z:622,headingDeg:277},
  // Solar Way, Mollison Avenue west, Hertford Road north, the Monarchs Way roundabout, Monarchs Way, Eleanor Cross
  // Road east, Longcroft Drive, Berwick Close, Queen's Drive, Eleanor Cross Road and Monarchs Way back west, Hertford
  // Road south, Mollison Avenue east, the Mollison Avenue roundabout, and Solar Way into the test centre's way in.
  through:pts([[377,531],[-100,459],[-540,300],[-513,135],[-300,-25],[-215,-150],[-100,-245],[150,-237],[300,-77],[430,11],[533,-10],[524,-134],[400,-255],[148,-230],[-150,-237],[-420,-1],[-513,135],[-526,240],[-300,454],[200,454],[377,531],[445.1,618]]),
  shifts:[
    // Out of the test centre: kept to the left of its slanting way out as far as the give way line, not cutting the corner.
    {from:p(374.2,620.1),to:p(370.4,621.2),left:1.3},
    // The end of Queen's Drive: whole in its lane at the give way line.
    {from:p(498.2,-251),to:p(498,-254.3),left:.45},
    // Through the Bullsmoor Lane lights on to Hertford Road north, kept off the kerb on the right where the two halves join.
    {from:p(-553.4,370.5),to:p(-548.9,354.7),left:1},
    // Through the Britannia Road lights, kept off the corner of the island on the right past the second stop line.
    // (Past it the eastbound carriageway is one lane, its middle 2 m north of the planned line: kept to that lane.)
    {from:p(151.2,-236.9),to:p(166,-237.5),left:1.2},{from:p(178,-239),to:p(190,-238),left:2.8},
    // Pulled in to the kerb on Longcroft Drive (its cars are parked on the other side: room for the cyclist to pass).
    {from:p(337.9,10.8),to:p(367.7,11.8),left:.4},
    // Wide of the corner coming back off Solar Way into the test centre's way in (a sharp left turn; as route 1).
    {from:p(366.9,617),to:p(371.1,619.7),left:-.8}],
  actors:[
    {id:'solar-car',name:'green car',colour:'#15803d',speed:9,path:pts(SOLAR_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(RING_CAR)},
    // On the crossing over Eleanor Cross Road just past the stop line, from the right-hand kerb across the car's lane.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[126.5,-230.5],[126.5,-244]])},
    // Behind the car along Longcroft Drive, past it at the kerb, and on towards Berwick Close.
    {id:'cyclist',name:'cyclist',colour:'#0e7490',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'station-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(STATION_CAR)},
    // Waiting at the Hertford Road zebra on the left, then across the car's half to the island.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-512.4,187.2],[-521.8,187.2]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, right on to Solar Way',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(474.8,622),
      // (Set going as the car comes along the way out, so it comes up Solar Way as the car reaches the line.)
      starts:[{actor:'solar-car',at:p(425.1,616.4),delay:0}],
      endAt:p(368.9,585.1),
      // The way out, Solar Way to the left (south), where the green car comes from, and to the right, where it goes.
      quiet:[{x:368,z:620,radius:18},{x:362,z:650,radius:26},{x:368,z:588,radius:22}],
      place:{
        line:{pause:{kind:'stop',at:p(371.6,622)},when:{actor:'solar-car',at:p(363.55,633.74)},frame:{yaw:60,pitch:32},
          state:'At the end of the test centre\'s way out, at the edge of Solar Way.'},
        clear:{pause:{kind:'stop',at:p(371.6,622)},when:{actor:'solar-car',at:p(368.15,590.03)},frame:{yaw:-30,pitch:32},
          state:'Still at the edge of Solar Way.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right','look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look both ways first: turning right, you cross the near lane of Solar Way and join the far one, whose traffic comes from the left.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Solar Way know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming up Solar Way from the left was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','look-left','signal-right','give-way'],['signal-right','look-right','look-left','give-way'],['look-left','look-right','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the green car coming up Solar Way from the left was close, in the lane you join.'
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
              message:'The green car had gone by and Solar Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the green car had gone by and Solar Way was clear.'
        }
      ]
    },
    {
      id:'bullsmoor-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Mollison Avenue at the Bullsmoor Lane lights, right on to Hertford Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-450.1,440.2),
      starts:[],
      // (A junction of dual carriageways: its stop lines and crossings are one set, held together.)
      lights:p(-532.8,401.5),lightsAll:true,
      endAt:p(-545.3,337.1),
      // The junction, and Hertford Road north of it.
      quiet:[{x:-545,z:390,radius:30},{x:-546,z:350,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-495.3,419.6)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the Bullsmoor Lane lights.'},
        line:{pause:{kind:'stop',at:p(-528.5,403.4)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-528.5,403.4)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with Hertford Road traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look both ways across the junction for anyone late through the lights, and at the crossings, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and nothing was coming towards you from Bullsmoor Lane: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways across the junction, then turn right: the lights were green and nothing was coming towards you from Bullsmoor Lane. Turning right, you give way to oncoming traffic.'
        }
      ]
    },
    {
      id:'monarchs-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Hertford Road (High Street) at the Monarchs Way roundabout, right on to Monarchs Way',
      instruction:'At the roundabout, turn right, please.',
      instructAt:p(-508.3,101.1),
      // (Set going as the car comes up High Street, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-508.3,101.1),delay:0}],
      // (The signal crossing on Monarchs Way just past the exit is held green while the challenge is in hand.)
      lights:p(-451.4,-12.5),
      endAt:p(-452.8,-13.5),
      // The entry, the roundabout, Monarchs Way into it, where the black car comes from, and High Street north.
      quiet:[{x:-489,z:6,radius:10},{x:-477,z:-10,radius:14},{x:-456,z:-3,radius:18},{x:-481,z:-40,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-494,37.7)},frame:{yaw:0,pitch:22},state:'Approaching the Monarchs Way roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-488.7,4.5)},when:{actor:'ring-car',at:p(-474.52,-1.89)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-488.7,4.5)},when:{actor:'ring-car',at:p(-482.88,-35.57)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at the roundabout, signal right on the approach, so everyone at it knows you are going round.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for the right turn.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Monarchs Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Monarchs Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off up High Street and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off up High Street.'
        }
      ]
    },
    {
      id:'britannia-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Eleanor Cross Road at the Britannia Road lights, the crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(10.4,-242.9),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(10.4,-242.9),delay:0}],
      lights:p(119.7,-237),lightsAll:true,
      endAt:p(194.9,-236.5),
      // The crossing, and the approach to it.
      quiet:[{x:126,z:-237,radius:22},{x:150,z:-237,radius:22},{x:95,z:-239,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(80.3,-240.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(114.5,-239.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(126.5,-236)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(114.5,-239.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(126.5,-242.2)},frame:{yaw:0,pitch:30},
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
      id:'longcroft-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Longcroft Drive, past the bend by Alexandra Way',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(296.7,-85.8),
      starts:[{actor:'cyclist',at:p(315.2,-20),delay:0}],
      endAt:p(367.7,11.8),
      selfCancel:false,
      // The pull-up, and Longcroft Drive ahead.
      quiet:[{x:368,z:12,radius:34},{x:410,z:11,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(315.7,-15)},frame:{yaw:-15,pitch:28},state:'On Longcroft Drive at 20 mph.'},
        stopped:{pause:{kind:'stop',at:p(367.7,11.8)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, past the bend, and clear of the cars parked opposite.'}},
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
      id:'longcroft-move-off',
      turn:'right',
      title:'Moving off',
      where:'Longcroft Drive, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(367.7,11.8),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(315.2,-20),delay:0}],
      endAt:p(397.7,10.5),
      // (And the rest of the loop to Queen's Drive: narrow, with cars parked along it, and a tight corner into Berwick
      // Close where traffic met the car head on; kept clear until the car is on Queen's Drive.)
      quietUntil:p(517.2,-153.9),
      quiet:[{x:368,z:12,radius:40},{x:405,z:11,radius:18},{x:440,z:11,radius:28},{x:495,z:14,radius:26},{x:530,z:5,radius:24},{x:534,z:-40,radius:22},{x:530,z:-90,radius:26}],
      place:{
        check:{pause:{kind:'stop',at:p(367.7,11.8)},when:{actor:'cyclist',at:p(354.79,14.59)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(367.7,11.8)},when:{actor:'cyclist',at:p(402.3,10.24)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Longcroft Drive, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'queens-drive-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Queen\'s Drive, left on to Eleanor Cross Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(517.2,-153.9),
      starts:[{actor:'station-car',at:p(517.2,-153.9),delay:0}],
      endAt:p(464.1,-253.4),
      // The end of Queen's Drive, Station Road to the right, where the red car comes from, and Eleanor Cross Road to
      // the left, where it goes.
      quiet:[{x:498,z:-258,radius:16},{x:530,z:-266,radius:28},{x:470,z:-255,radius:22}],
      place:{
        line:{pause:{kind:'stop',at:p(498,-252.6)},when:{actor:'station-car',at:p(512.14,-262.5)},frame:{yaw:-60,pitch:32},
          state:'At the end of Queen\'s Drive.'},
        clear:{pause:{kind:'stop',at:p(498,-252.6)},when:{actor:'station-car',at:p(469.23,-254.09)},frame:{yaw:-20,pitch:32},
          state:'Still at the end of Queen\'s Drive.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','signal-left','signal-right','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the near lane of Eleanor Cross Road, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on Eleanor Cross Road know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Station Road from the right was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-left','give-way'],['signal-left','look-right','give-way'],['look-right','look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the red car coming along Station Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be overtaking towards you, or crossing the end of Queen\'s Drive on foot.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and the road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and the road was clear.'
        }
      ]
    },
    {
      id:'hertford-zebra',
      title:'Zebra crossing',
      where:'Hertford Road, the zebra crossing south of Arlington Crescent',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-508,119.3),
      starts:[{actor:'zebra-pedestrian',at:p(-508,119.3),delay:0}],
      endAt:p(-523.3,216.9),
      quiet:[{x:-516,z:187,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-514.1,156.7)},frame:{yaw:0,pitch:22},state:'On Hertford Road at 30 mph, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-515.5,180.4)},when:{actor:'zebra-pedestrian',at:p(-514.4,187.2)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-515.5,180.4)},when:{actor:'zebra-pedestrian',at:p(-521.8,187.2)},frame:{yaw:0,pitch:30},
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
              message:'The pedestrian was on the zebra crossing in front of you. Give way to anyone on a zebra, even one with an island in the middle. The examiner had to stop the car.'}},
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
              message:'The pedestrian was across your lanes and on to the island: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
