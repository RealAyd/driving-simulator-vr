import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,EMERGE_CAR,LEAVE_CAR,MINI_CAR,ONCOMING_CAR,RING_CAR} from './warringtonRoute1Paths';

/**
 * Warrington, Capesthorne Road and Padgate: eight challenges from the test centre at the Orford Day Centre, Festival
 * Avenue, Warrington: left out of the test centre's way out on to Capesthorne Road, pulling up and moving off on
 * Capesthorne Road past Barrow Avenue, the zebra crossing by Greenwood Crescent, right at the mini-roundabout at the
 * end of Station Road into Padgate Lane, right at the Orford Road lights, the first exit at the Hilden Place roundabout
 * on to Orford Green, and right out of Park Road on to Capesthorne Road, back towards the test centre. Chosen from the
 * map and the published evidence (content/packs/warrington/ROUTES.md). Scene warrington-route-1 (OpenStreetMap). A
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
  // (At the line: the hedges by the way out hide Capesthorne Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-531.2,-237)},when:{actor:'leave-car',at:p(-547.6,-219.7)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the test centre\'s way out, at the edge of Capesthorne Road.'}},
  // (At the line: the houses on the corner hide Padgate Lane to the right until there.)
  'padgate-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(792.3,251.6)},when:{actor:'mini-car',at:p(778.8,270.2)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (In the junction: waiting to turn, with the oncoming car in view.)
  'orford-road-lights':{first:'approach',second:'centre',place:{pause:{kind:'moving',at:p(18.9,841)},when:{actor:'oncoming-car',at:p(-25,880.3)},frame:{yaw:18,pitch:44,shift:-4},
    state:'Approaching the Orford Road lights on green.'}},
  // (At the line: the roundabout's island hides the traffic coming round until there.)
  'hilden-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-253.5,292.8)},when:{actor:'ring-car',at:p(-242.1,294.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Hilden Place roundabout.'}},
  // (At the line: the houses on the corner hide Capesthorne Road to the right until there.)
  'park-road-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-694.5,-82.2)},when:{actor:'emerge-car',at:p(-691.7,-101.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Park Road.'}},
  'capesthorne-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(169.5,-756.6)},when:{actor:'zebra-pedestrian',at:p(186.1,-772.4)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Capesthorne Road, the zebra crossing just ahead.'}}
};

export const WARRINGTON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'warrington-1',
  title:'Warrington: Capesthorne Road and Padgate',
  scene:'warrington-route-1',
  briefing:'Warrington, Capesthorne Road and Padgate: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-541.9,z:-256.3,headingDeg:149.3},
  // The test centre's way out, Capesthorne Road, Poplars Island, the Capesthorne Road roundabout, Blackbrook Avenue,
  // the Padgate roundabout, Station Road, the mini-roundabout, Padgate Lane, the Orford Road lights, Orford Road, the
  // Hilden Place roundabout, Orford Green, School Road, Birtles Road, Burton Road, Park Road and Capesthorne Road.
  through:pts([[-150.4,-465],[381.1,-537.7],[566,-151.4],[695,108.2],[327.4,557.6],[-86.1,768.4],[-261.3,363.8],[-526.3,117.9],
    [-801.1,49.7],[-700,42],[-596,-10],[-650,-84],[-694,-105],[-585,-197]]),
  // Wide of the kerb on the corner out of the test centre's way out; pulled in to the kerb on Capesthorne Road, past Barrow Avenue (no cars parked along this stretch: room for the
  // cyclist to pass); and waiting to turn right at the Orford Road lights a little left of the middle of the road, clear
  // of the grey car going straight over.
  shifts:[{from:p(-692.4,-81.1),to:p(-694.4,-81.4),left:.5},{from:p(-527.8,-234.7),to:p(-524.1,-235.5),left:-.8},{from:p(-128.2,-484.5),to:p(-112.5,-496.8),left:.35},{from:p(13.4,849.1),to:p(9.4,853.6),left:.6},
    // (Out from the inside of the bend: the car cuts it, and its middle went over the pavement.)
    {from:p(-584.5,-84.7),to:p(-586.5,-86.7),left:-.6}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:8,path:pts(LEAVE_CAR)},
    // Along Capesthorne Road from behind the car at the kerb, past it, and on towards Avery Close.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the zebra on Capesthorne Road, from the pavement on the car's side across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[184.4,-774.4],[191,-766.8]])},
    {id:'mini-car',name:'green car',colour:'#166534',speed:7,path:pts(MINI_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:6.5,path:pts(ONCOMING_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    {id:'emerge-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(EMERGE_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The test centre\'s way out, left on to Capesthorne Road',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(-541.9,-256.3),
      // (Set going as the car sets off, so it is there whatever the start.)
      starts:[{actor:'leave-car',at:p(-541.9,-256.3),delay:0}],
      endAt:p(-506,-244),
      // The way out, Capesthorne Road to the right, where the orange car comes from, and to the left, where it goes.
      quiet:[{x:-531,z:-236,radius:14},{x:-565,z:-210,radius:24},{x:-610,z:-185,radius:26},{x:-500,z:-248,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-537.8,-249.4)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(-531.2,-237)},when:{actor:'leave-car',at:p(-547.6,-219.7)},frame:{yaw:-70,pitch:26},state:'At the edge of Capesthorne Road.'},
        clear:{pause:{kind:'stop',at:p(-531.2,-237)},when:{actor:'leave-car',at:p(-509.6,-241.9)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Capesthorne Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come out, so the drivers on Capesthorne Road know where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes along Capesthorne Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Capesthorne Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Capesthorne Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you along Capesthorne Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Capesthorne Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Capesthorne Road was clear. The grey car on the right is parked.'
        }
      ]
    },
    {
      id:'capesthorne-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Capesthorne Road, past Barrow Avenue',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-159.8,-459.9),
      // (The cyclist is set going by the move-off, once the car is stopped: set going here, it would catch the car up
      // and pass it before it stopped, whenever traffic held the car up on Capesthorne Road.)
      starts:[],
      endAt:p(-112.7,-497.1),
      selfCancel:false,
      // The pull-up, and the mouth of Barrow Avenue behind it.
      quiet:[{x:-113,z:-497,radius:34},{x:-178,z:-446,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-142.4,-473.4)},frame:{yaw:-15,pitch:28},state:'On Capesthorne Road, past Barrow Avenue.'},
        stopped:{pause:{kind:'stop',at:p(-112.7,-497.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight past Barrow Avenue, well clear of its mouth and of Avery Close ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Barrow Avenue could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, past Barrow Avenue; mirrors, then signal left.'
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
      id:'capesthorne-move-off',
      turn:'right',
      title:'Moving off',
      where:'Capesthorne Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-112.7,-497.1),
      // (Set going as the car stops at the kerb, 90 m behind it.)
      starts:[{actor:'cyclist',at:p(-112.7,-497.1),delay:0}],
      endAt:p(-92.7,-512.2),
      quiet:[{x:-113,z:-497,radius:40},{x:-170,z:-452,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-112.7,-497.1)},when:{actor:'cyclist',at:p(-123.6,-485.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-112.7,-497.1)},when:{actor:'cyclist',at:p(-95.5,-507.6)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Capesthorne Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'capesthorne-zebra',
      title:'Zebra crossing',
      where:'Capesthorne Road, the zebra crossing by Greenwood Crescent',
      instruction:'Follow the road ahead, please.',
      instructAt:p(131.1,-721.5),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(145.7,-735.1),delay:0}],
      endAt:p(205.6,-788.2),
      // (The zebra and the approach the car comes along: not Capesthorne Road beyond it, where traffic coming the other
      // way queues for the pedestrian.)
      quiet:[{x:186,z:-770,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(169.5,-756.6)},frame:{yaw:0,pitch:22},state:'On Capesthorne Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(181.4,-767.2)},when:{actor:'zebra-pedestrian',at:p(186.1,-772.4)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(181.4,-767.2)},when:{actor:'zebra-pedestrian',at:p(190.1,-767.9)},frame:{yaw:0,pitch:30},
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
      id:'padgate-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Station Road at the mini-roundabout by Green Lane, right into Padgate Lane',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(792.7,186.7),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(764.8,158.3),delay:0}],
      endAt:p(772.6,275.2),
      // The mini-roundabout, Padgate Lane to the right, where the green car comes from (and the car goes), Green Lane,
      // where it goes, and Station Road behind the car.
      quiet:[{x:790,z:267,radius:18},{x:762,z:278,radius:24},{x:812,z:272,radius:18},{x:792,z:243,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(795.7,225.8)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout on Station Road.'},
        line:{pause:{kind:'stop',at:p(792.3,251.6)},when:{actor:'mini-car',at:p(778.8,270.2)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(792.3,251.6)},when:{actor:'mini-car',at:p(805.2,268.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so everyone at the mini-roundabout knows you are turning right.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming along Padgate Lane, on your right.'}}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming along Padgate Lane, on your right, was at the mini-roundabout, going over it across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming along Padgate Lane, on your right, was there first, going over in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went over. Look right again, along Padgate Lane, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on along Green Lane and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on along Green Lane.'
        }
      ]
    },
    {
      id:'orford-road-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Padgate Lane at the Orford Road lights, right on to Orford Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(52.4,779.3),
      // (Set going as the car comes up to the lights. Asked about 34 m short of where the two would meet, it is still 6 m short of there as the car
      // stops in the junction to wait.)
      starts:[{actor:'oncoming-car',at:p(52.4,779.2),delay:0}],
      lights:p(12.3,849.7),lightsAll:true,
      endAt:p(-27.9,839),
      // The junction, Oakwood Avenue opposite, where the grey car comes from, Orford Road, where the car goes, Padgate Lane
      // to the south-east, and Padgate Lane behind the car, where the grey car goes.
      quiet:[{x:5,z:858,radius:20},{x:-25,z:880,radius:28},{x:-30,z:836,radius:22},{x:24,z:874,radius:16},{x:30,z:815,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(28,822.9)},frame:{yaw:0,pitch:20},state:'Approaching the Orford Road lights on green.'},
        centre:{pause:{kind:'stop',at:p(8.5,857.6)},when:{actor:'oncoming-car',at:p(-9.7,871.1)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right.'},
        clear:{pause:{kind:'stop',at:p(8.5,857.6)},when:{actor:'oncoming-car',at:p(21.9,827)},frame:{yaw:30,pitch:32},
          state:'Still waiting in the junction. The lights are green.'}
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
              message:'The grey car coming down Oakwood Avenue opposite, going straight over on its green, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming down Oakwood Avenue opposite was going straight over, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Orford Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming down Oakwood Avenue and the lights were still green: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Orford Road is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'hilden-roundabout',
      turn:'left',
      title:'Roundabout, left turn (second exit)',
      where:'Orford Road at the Hilden Place roundabout, second exit on to Orford Green',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-263.2,370.6),
      // (Set going as the car comes up to the roundabout, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-262.6,407.7),delay:0}],
      endAt:p(-271.1,237.6),
      // The entry, the roundabout's south and east sides, where the black car comes round from Hilden Road, and its west
      // side and the exit on to Orford Green, where it goes.
      quiet:[{x:-255,z:291,radius:14},{x:-222,z:296,radius:18},{x:-198,z:268,radius:18},{x:-186,z:232,radius:18},{x:-265,z:262,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-251.4,322.3)},frame:{yaw:0,pitch:22},state:'Approaching the Hilden Place roundabout.'},
        line:{pause:{kind:'stop',at:p(-253.5,292.8)},when:{actor:'ring-car',at:p(-242.1,294.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-253.5,292.8)},when:{actor:'ring-car',at:p(-264.4,255.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know what is behind.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal too early',
              message:'A left signal on the approach says you are leaving at the first exit, Smith Drive. Orford Green is the second: signal left once you pass Smith Drive.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror and no signal yet: Orford Green is the second exit, so signal left once you pass Smith Drive, the first.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Hilden Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Hilden Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on round the roundabout and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on round the roundabout.'
        }
      ]
    },
    {
      id:'park-road-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Park Road, right on to Capesthorne Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-608.3,-83.6),
      // (Set going as the car comes along Park Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(-608.3,-83.6),delay:0}],
      endAt:p(-688,-113.6),
      // The junction, Capesthorne Road to the right, where the blue car comes from (and the end of Povey Road), and to
      // the left, where it goes.
      quiet:[{x:-700,z:-86,radius:16},{x:-690,z:-108,radius:20},{x:-670,z:-138,radius:24},{x:-706,z:-55,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-662.8,-77.9)},frame:{yaw:0,pitch:22},state:'Approaching the end of Park Road.'},
        line:{pause:{kind:'stop',at:p(-694.5,-82.2)},when:{actor:'emerge-car',at:p(-691.7,-101.1)},frame:{yaw:-60,pitch:28},state:'At the end of Park Road.'},
        clear:{pause:{kind:'stop',at:p(-694.5,-82.2)},when:{actor:'emerge-car',at:p(-703.1,-63)},frame:{yaw:-20,pitch:28},state:'Still at the end of Park Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Capesthorne Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Capesthorne Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Capesthorne Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Capesthorne Road from the right was close, in the lane you cross.'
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
              message:'The blue car had gone by and Capesthorne Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Capesthorne Road was clear both ways.'
        }
      ]
    }
  ]
},BEFORE));
