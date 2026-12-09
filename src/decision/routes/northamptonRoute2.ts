import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEAVE_CAR,RING_CAR,SPENCER_CAR} from './northamptonRoute2Paths';

/**
 * Northampton route 2, Gladstone Road and Spencer Bridge Road: eight challenges from the test centre at the Gladstone
 * Business Centre, Heathfield Way: left out of Heathfield Way on to Gladstone Road, pulling up and moving off on
 * Gladstone Road, the Gladstone Road zebra, right at the Spencer Bridge Road lights, right from Spencer Bridge Road into
 * Baring Road, right from Dallington Road into Merthyr Road, and the first exit at the Merthyr Road roundabout, back up
 * Gladstone Road and right into Heathfield Way. Chosen from the map and the published evidence
 * (content/packs/northampton/ROUTES.md). Scene northampton-route-2 (OpenStreetMap). A practice route, not a confirmed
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
  'gladstone-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(303.3,181.8)},when:{actor:'zebra-pedestrian',at:p(309.5,209)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Gladstone Road, the zebra crossing just ahead.'}},
  'spencer-bridge-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(388.4,592)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Spencer Bridge Road lights. They are red.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'baring-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(139.4,643.6)},when:{actor:'spencer-car',at:p(117.3,645.25)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Spencer Bridge Road to turn right into Baring Road.'}},
  // (Waiting to turn: the pedestrian, not the map, sets when the car gets there.)
  'merthyr-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-152.8,55.5)},when:{actor:'merthyr-pedestrian',at:p(-152.6,40.3)},frame:{yaw:20,pitch:40,shift:4},
    state:'Waiting on Dallington Road to turn right into Merthyr Road.'}},
  // (At the line: the roundabout is small, and the cars coming round it are in view only there.)
  'merthyr-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(147.9,-282)},when:{actor:'ring-car',at:p(171.87,-283.27)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the give way line of the Merthyr Road roundabout.'}}
};

export const NORTHAMPTON_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'northampton-2',
  title:'Northampton: Gladstone Road and Spencer Bridge Road',
  scene:'northampton-route-2',
  briefing:'Northampton, Gladstone Road and Spencer Bridge Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:192.2,z:-416.6,headingDeg:246.4},
  // The test centre's way in, Heathfield Way, Gladstone Road south through the Merthyr Road roundabout to the Spencer
  // Bridge Road lights, Spencer Bridge Road west, Baring Road, Dallington Road, Merthyr Road, the Merthyr Road
  // roundabout, Gladstone Road north, and Heathfield Way towards the test centre.
  through:pts([[100,-450],[387,600],[100,610],[-34,440],[-130,80],[-60,-80],[160,-340],[110,-445],[175,-485]]),
  shifts:[
    // Off the Merthyr Road roundabout on to Gladstone Road south, kept clear of the bollard on the splitter island.
    {from:p(186.7,-304.4),to:p(185.3,-284.5),left:-.4},{from:p(182.2,-277.3),to:p(184.7,-271.8),left:.3},
    // Out of the test centre's way in, kept off its left-hand corner on to Heathfield Way (as route 1).
    {from:p(140.3,-427.3),to:p(126.1,-453.7),left:-.8},
    // Pulled in to the kerb on Gladstone Road, short of St Francis Avenue (room for the cyclist to pass).
    {from:p(210.3,-202.6),to:p(221.6,-164.3),left:.4},
    // Into the Merthyr Road roundabout, kept clear of the bollard on the nose of the splitter island (as route 1).
    {from:p(146.3,-282.7),to:p(153,-287.1),left:1.45},
    // (And straight back in to the left, round the kerb on the corner into the roundabout.)
    {from:p(155.8,-294.2),to:p(155.3,-300.1),left:-.6},
    // Off the roundabout on to Gladstone Road, kept off the kerb on the left.
    {from:p(156.3,-301.8),to:p(161.3,-314.5),left:-.8}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    // Behind the car along Gladstone Road, past it at the kerb, and on towards St Francis Avenue.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // Waiting at the Gladstone Road zebra on the left, then across both halves in front of the car.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[311.5,208.5],[302.3,210.5]])},
    {id:'spencer-car',name:'grey car',colour:'#555b63',speed:9,path:pts(SPENCER_CAR)},
    // Waiting on the corner of Dallington Road, then across the mouth of Merthyr Road, the car's lane last.
    {id:'merthyr-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-149.4,42.9],[-158.6,35.2]])},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(RING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre',
      where:'The test centre\'s way out to Heathfield Way, left at its end on to Gladstone Road',
      instruction:'Drive out of the car park, and at the end of the road turn left, please.',
      instructAt:p(192.2,-416.6),
      // (Set going as the car moves off, so it comes down Gladstone Road as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(192.2,-416.6),delay:0}],
      endAt:p(111.8,-429.5),
      // The end of Heathfield Way, Gladstone Road to the right (north-west), where the orange car comes from, and to the
      // left, where it goes.
      quiet:[{x:107,z:-451,radius:16},{x:90,z:-472,radius:24},{x:118,z:-424,radius:20}],
      place:{
        line:{pause:{kind:'stop',at:p(111.1,-453.9)},when:{actor:'leave-car',at:p(96.21,-461.26)},frame:{yaw:-60,pitch:32},
          state:'At the end of Heathfield Way, at the edge of Gladstone Road.'},
        clear:{pause:{kind:'stop',at:p(111.1,-453.9)},when:{actor:'leave-car',at:p(115.58,-421.77)},frame:{yaw:-20,pitch:32},
          state:'Still at the end of Heathfield Way.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','signal-left','signal-right','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the near lane of Gladstone Road, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on Gladstone Road know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming down Gladstone Road from the right was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-left','give-way'],['signal-left','look-right','give-way'],['look-right','look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the orange car coming down Gladstone Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be overtaking towards you, or crossing the end of Heathfield Way on foot.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Gladstone Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Gladstone Road was clear.'
        }
      ]
    },
    {
      id:'gladstone-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Gladstone Road, between the Merthyr Road roundabout and St Francis Avenue',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(191.7,-248.8),
      starts:[{actor:'cyclist',at:p(191.7,-248.8),delay:0}],
      endAt:p(221.6,-164.3),
      selfCancel:false,
      // The pull-up, and the mouth of St Francis Avenue ahead.
      quiet:[{x:220,z:-166,radius:34},{x:244,z:-90,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(196.5,-234.6)},frame:{yaw:-15,pitch:28},state:'On Gladstone Road at 20 mph.'},
        stopped:{pause:{kind:'stop',at:p(221.6,-164.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the roundabout behind and St Francis Avenue ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of St Francis Avenue could not see past you.'}},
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
      id:'gladstone-move-off',
      turn:'right',
      title:'Moving off',
      where:'Gladstone Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(221.6,-164.3),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(191.7,-248.8),delay:0}],
      endAt:p(231.1,-135.9),
      // (And Gladstone Road's bend at Tintern Avenue, where traffic coming out of its one-way arms met the car on the
      // narrow bend and neither could pass: kept clear until the car is over the zebra.)
      quietUntil:p(315.3,242.6),
      quiet:[{x:220,z:-166,radius:40},{x:234,z:-128,radius:18},{x:298,z:118,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(221.6,-164.3)},when:{actor:'cyclist',at:p(215.43,-176.05)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(221.6,-164.3)},when:{actor:'cyclist',at:p(232.42,-131.41)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on down Gladstone Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'gladstone-zebra',
      title:'Zebra crossing',
      where:'Gladstone Road, the zebra crossing south of Brecon Street',
      instruction:'Follow the road ahead, please.',
      instructAt:p(300.6,134.1),
      starts:[{actor:'zebra-pedestrian',at:p(300.6,134.1),delay:0}],
      endAt:p(315.3,242.6),
      quiet:[{x:307,z:209,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(303.3,181.8)},frame:{yaw:0,pitch:22},state:'On Gladstone Road at 30 mph, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(307,202.4)},when:{actor:'zebra-pedestrian',at:p(309.5,209)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(307,202.4)},when:{actor:'zebra-pedestrian',at:p(304.1,210.1)},frame:{yaw:0,pitch:30},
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
              message:'The pedestrian was across your half and on to the far side: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'spencer-bridge-lights',
      turn:'right',
      title:'Traffic lights, emerging right',
      where:'Gladstone Road, right at the lights on to Spencer Bridge Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(353.6,438.3),
      starts:[],
      // (The signal crossing just round the corner on Spencer Bridge Road is one set with the junction: held with it.)
      lights:p(391.2,607.6),lightsAll:true,
      endAt:p(357.3,619.1),
      // The junction, and Spencer Bridge Road to the east, whose traffic crosses in front.
      quiet:[{x:388,z:612,radius:26},{x:420,z:614,radius:22},{x:360,z:619,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(384.8,579.4)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the lights at the end of Gladstone Road.'},
        line:{pause:{kind:'stop',at:p(390.9,601.6)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(390.9,601.6)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red, with Spencer Bridge Road traffic crossing in front. The examiner had to stop the car.'}}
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
              message:'Green means go only if the way is clear. Look both ways along Spencer Bridge Road for anyone late through the lights, and at the crossing round the corner, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways along Spencer Bridge Road, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'baring-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Spencer Bridge Road, right into Baring Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(247.6,624.1),
      // (Set going as the car comes up to wait, so it is there whatever held the car up on the way.)
      starts:[{actor:'spencer-car',at:p(218,628.4),delay:0}],
      endAt:p(103.6,616.3),
      // The junction, Spencer Bridge Road to the west, where the grey car comes from, and Baring Road.
      quiet:[{x:126,z:645,radius:22},{x:95,z:656,radius:28},{x:108,z:622,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(178.6,635.7)},frame:{yaw:0,pitch:20},state:'On Spencer Bridge Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(139.4,643.6)},when:{actor:'spencer-car',at:p(117.3,645.25)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Baring Road.'},
        clear:{pause:{kind:'stop',at:p(139.4,643.6)},when:{actor:'spencer-car',at:p(168.11,634.31)},frame:{yaw:40,pitch:32},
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
              message:'The grey car coming along Spencer Bridge Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Spencer Bridge Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Baring Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Baring Road is clear to turn into, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'merthyr-turn',
      turn:'right',
      title:'Right turn into a side road',
      where:'Dallington Road, right into Merthyr Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-114.1,120.6),
      starts:[{actor:'merthyr-pedestrian',at:p(-114.1,120.6),delay:0}],
      endAt:p(-142.4,23.5),
      // The junction, the mouth of Merthyr Road, and Dallington Road on round to the west.
      quiet:[{x:-158,z:46,radius:20},{x:-150,z:34,radius:16},{x:-190,z:35,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-129.6,78.6)},frame:{yaw:0,pitch:20},state:'On Dallington Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(-152.8,55.5)},when:{actor:'merthyr-pedestrian',at:p(-152.6,40.3)},frame:{yaw:20,pitch:32},
          state:'Waiting to turn right into Merthyr Road.'},
        clear:{pause:{kind:'stop',at:p(-152.8,55.5)},when:{actor:'merthyr-pedestrian',at:p(-157.5,36.1)},frame:{yaw:30,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time so the drivers behind and coming the other way know you are turning.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the turn',
              message:'Slow down for the turn: someone was about to cross the mouth of Merthyr Road.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','horn'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into the road you are turning into first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'turned-into-pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in on the pedestrian',
              message:'The pedestrian was crossing the mouth of Merthyr Road. People crossing the road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the mouth of Merthyr Road, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Merthyr Road',
              message:'Look into Merthyr Road again before you turn: the pedestrian may not be the only one crossing.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look along Dallington Road',
              message:'Look along Dallington Road ahead too: turning right, you cross the way of anything coming round from there.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The pedestrian was across and nothing was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look into Merthyr Road and along Dallington Road, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'merthyr-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Merthyr Road at the Merthyr Road roundabout, first exit on to Gladstone Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(62.8,-220.6),
      // (Set going as the car comes along Merthyr Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(62.8,-220.6),delay:0}],
      endAt:p(154.7,-337.1),
      // The entry, the roundabout's south side, where the black car comes round from Gladstone Road, that arm, and the
      // exit on to Gladstone Road north.
      quiet:[{x:150,z:-284,radius:12},{x:176,z:-283,radius:16},{x:184,z:-262,radius:16},{x:160,z:-322,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(128.2,-266.6)},frame:{yaw:0,pitch:22},state:'Approaching the Merthyr Road roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(147.9,-282)},when:{actor:'ring-car',at:p(171.87,-283.27)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(147.9,-282)},when:{actor:'ring-car',at:p(162.65,-312.03)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach, so everyone at the roundabout knows you are leaving on to Gladstone Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Gladstone Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Gladstone Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off up Gladstone Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off up Gladstone Road.'
        }
      ]
    }
  ]
},BEFORE));
