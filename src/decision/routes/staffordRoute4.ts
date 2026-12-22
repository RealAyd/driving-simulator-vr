import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CRAB_CAR,CYCLIST,FIRST_CAR,RING_CAR} from './staffordRoute4Paths';

/**
 * Stafford, Eccleshall Road and Holmcroft Road: eight challenges from the test centre on Greyfriars Business Park:
 * Greyfriars Way and Greyfriars Place, Greyfriars north, the first exit at the Greyfriars roundabout on to Eccleshall
 * Road over its zebra crossing (pulling up and moving off), right into Crab Lane, Carder Avenue and Woodlands Road, right
 * out on to First Avenue, Holmcroft Road, right at the North Avenue lights on to Stone Road, south over its signal
 * crossing, the Greyfriars roundabout and Greyfriars, and back by Greyfriars Place and Greyfriars Way. Chosen from the map
 * and the published evidence (content/packs/stafford/ROUTES.md). Scene stafford-route-4 (OpenStreetMap). A practice
 * route, not a confirmed test route.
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
  // (At the line: the roundabout's traffic from the right is in view only there.)
  'greyfriars-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(512.3,416.2)},when:{actor:'ring-car',at:p(523,406)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Greyfriars roundabout.'}},
  'eccleshall-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(62.8,90.4)},when:{actor:'zebra-pedestrian',at:p(36,69.4)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Eccleshall Road, the zebra crossing just ahead.'}},
  // (In the road: the oncoming grey car, not the map, sets when the car gets there.)
  'crab-lane-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-694.7,-621.1)},when:{actor:'crab-car',at:p(-722.2,-646)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Just left of the middle of Eccleshall Road, waiting to turn right into Crab Lane.'}},
  // (At the line: the houses on the corner hide First Avenue to the right until there.)
  'first-avenue-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-89.7,-810.4)},when:{actor:'first-car',at:p(-72.1,-795.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Woodlands Road.'}},
  'holmcroft-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(137.5,-451.8)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Holmcroft Road, the Stone Road lights ahead. They are red.'}},
  'stone-road-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(473.6,163.9)},lights:'red',when:{actor:'crossing-pedestrian',at:p(482.5,206.1)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Stone Road. The lights are red.'}}
};

export const STAFFORD_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'stafford-4',
  title:'Stafford: Eccleshall Road and Holmcroft Road',
  scene:'stafford-route-4',
  briefing:'Stafford, Eccleshall Road and Holmcroft Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:456.3,z:694,headingDeg:352.41},
  // Greyfriars Way, Greyfriars Place, Greyfriars, the Greyfriars roundabout, Eccleshall Road, Crab Lane, Carder Avenue,
  // Woodlands Road, First Avenue, Holmcroft Road, Stone Road, the roundabout, Greyfriars, Greyfriars Place and Greyfriars Way.
  through:pts([[396.6,596.9],[515.6,525.9],[559.6,512.9],[545,450],[481,381],[392,335],[287,264],[147,155],[-34,12],[-206,-134],[-375,-316],[-557,-483],[-650,-580],
    [-699,-627],[-640,-707],[-606,-737],[-539,-666],[-460,-603],[-400,-625],[-359,-657],[-280,-716],[-152,-779],[-81,-813],[-16,-675],[19,-604],[97,-439],
    [116,-440],[173,-467],[209,-484],[304,-283],[388,-57],[431,52],[477,178],[517,299],[527,347],[540,420],[559.6,512.9],[515.6,525.9],[396.6,596.9],
    [460,690]]),
  shifts:[
    // Pulled in to the kerb on Eccleshall Road (nothing parked along this stretch: room for the cyclist to pass).
    {from:p(-294.8,-227.9),to:p(-321.3,-257.9),left:0.4},
    // Back into the test centre's road off Greyfriars Way, kept off the footway on the inside of the corner.
    {from:p(401.6,668.5),to:p(411.5,679.3),left:-1.0}],
  actors:[
    {id:'ring-car',name:'blue car',colour:'#2563eb',speed:7,path:pts(RING_CAR)},
    // On the zebra on Eccleshall Road, from the pavement on the car's side across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[34.1,71.7],[34.7,70.9],[35.3,70.2],[36,69.4],[36.6,68.6],[37.2,67.8],[37.8,67],[38.4,66.2],[39.1,65.4],[39.7,64.7],[40.3,63.9]])},
    // Behind the car along Eccleshall Road, past it at the kerb, and on north-west.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'crab-car',name:'grey car',colour:'#6b7280',speed:9,path:pts(CRAB_CAR)},
    {id:'first-car',name:'red car',colour:'#dc2626',speed:8,path:pts(FIRST_CAR)},
    // On the signal crossing on Stone Road, from the far kerb across the car's lane, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[480.6,206.8],[482.5,206.1],[484.4,205.5],[486.3,204.8],[487.8,204.3],[489.6,203.7],[492,202.8]])}
  ],
  challenges:[
    {
      id:'greyfriars-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'Greyfriars at the Greyfriars roundabout, first exit, on to Eccleshall Road',
      instruction:'When you\'re ready, drive out of the test centre, turn left at the end of the road, and at the roundabout take the first exit, please.',
      instructAt:p(456.3,694),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(456.3,694),delay:0}],
      endAt:p(470.1,377.9),
      // The entry from Greyfriars (not the roundabout, where the blue car comes round, nor Eccleshall Road, where it goes), and from the start, Greyfriars where the car joins it: with traffic, pattern 4, the car waited 90 s there for a gap.
      quiet:[{x:516,z:425,radius:12},{x:560,z:513,radius:25}],
      place:{
        approach:{pause:{kind:'moving',at:p(525.8,453.7)},frame:{yaw:0,pitch:22},state:'On Greyfriars, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(512.3,416.2)},when:{actor:'ring-car',at:p(523,406)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(512.3,416.2)},when:{actor:'ring-car',at:p(466,376)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach, so everyone at the roundabout knows you are leaving on to Eccleshall Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round from Stone Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Stone Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along Eccleshall Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off along Eccleshall Road.'
        }
      ]
    },
    {
      id:'eccleshall-zebra',
      title:'Zebra crossing',
      where:'Eccleshall Road, the zebra crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(102,121.5),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(70.7,96.6),delay:0}],
      endAt:p(16,53),
      // The zebra and the approach the car comes along.
      quiet:[{x:40,z:70,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(62.8,90.4)},frame:{yaw:0,pitch:22},state:'On Eccleshall Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(44.1,75.5)},when:{actor:'zebra-pedestrian',at:p(36,69.4)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(44.1,75.5)},when:{actor:'zebra-pedestrian',at:p(39.7,64.7)},frame:{yaw:0,pitch:30},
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
      id:'eccleshall-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Eccleshall Road, between Holmcroft Road and Meakin Grove',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-294.8,-227.9),
      // (Set going as the direction is given, behind the car.)
      starts:[{actor:'cyclist',at:p(-294.8,-227.9),delay:0}],
      endAt:p(-321.3,-257.9),
      selfCancel:false,
      // The pull-up, and the road behind it.
      quiet:[{x:-321,z:-258,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-308,-242.9)},frame:{yaw:-15,pitch:28},state:'On Eccleshall Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-321.3,-257.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the cyclist behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight, clear of Meakin Grove ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Meakin Grove ahead could not see past you.'}},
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
      id:'eccleshall-move-off',
      turn:'right',
      title:'Moving off',
      where:'Eccleshall Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-321.3,-257.9),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-294.8,-227.9),delay:0}],
      endAt:p(-376.8,-315.6),
      quiet:[{x:-321,z:-258,radius:36},{x:-377,z:-316,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-321.3,-257.9)},when:{actor:'cyclist',at:p(-314.4,-253.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-321.3,-257.9)},when:{actor:'cyclist',at:p(-352,-290.4)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Eccleshall Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'crab-lane-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Eccleshall Road, right into Crab Lane',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-625.7,-560.5),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'crab-car',at:p(-625.7,-560.5),delay:0}],
      endAt:p(-668.4,-666.7),
      // The mouth of Crab Lane, where the car goes (not Eccleshall Road ahead, where the grey car comes from).
      quiet:[{x:-690,z:-640,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-661.7,-595.2)},frame:{yaw:0,pitch:20},state:'On Eccleshall Road, Crab Lane coming up on the right.'},
        centre:{pause:{kind:'stop',at:p(-694.7,-621.1)},when:{actor:'crab-car',at:p(-722.2,-646)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Crab Lane.'},
        clear:{pause:{kind:'stop',at:p(-694.7,-621.1)},when:{actor:'crab-car',at:p(-683.1,-614.9)},frame:{yaw:40,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming grey car',
              message:'The grey car coming along Eccleshall Road the other way was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Eccleshall Road the other way has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Crab Lane',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Crab Lane is clear to turn into, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'first-avenue-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Woodlands Road, right on to First Avenue',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-154.4,-779),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'first-car',at:p(-154.4,-779),delay:0}],
      endAt:p(-54.6,-759.5),
      // Woodlands Road behind the car, and First Avenue held back 25 m either side of the junction (traffic waits clear of the car's turn): with Skip ahead, the car waited 62 s there for a gap.
      quiet:[{x:-120,z:-796,radius:10},{x:-81,z:-813,radius:25}],
      place:{
        approach:{pause:{kind:'moving',at:p(-118.5,-796.6)},frame:{yaw:0,pitch:22},state:'Approaching the end of Woodlands Road.'},
        line:{pause:{kind:'stop',at:p(-89.7,-810.4)},when:{actor:'first-car',at:p(-72.1,-795.1)},frame:{yaw:-60,pitch:30},state:'At the end of Woodlands Road.'},
        clear:{pause:{kind:'stop',at:p(-89.7,-810.4)},when:{actor:'first-car',at:p(-87.3,-826.6)},frame:{yaw:-20,pitch:30},state:'Still at the end of Woodlands Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on First Avenue knows where you are going.'}},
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
              message:'Look right first: the red car coming up First Avenue from the right, out round the parked cars was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming up First Avenue from the right, out round the parked cars was close, in the near lane, the one you cross. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car\'s nose into the red car\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming up First Avenue from the right, out round the parked cars was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic, or someone crossing, can come from that side as well.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and First Avenue was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the red car had gone by and First Avenue was clear.'
        }
      ]
    },
    {
      id:'holmcroft-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Holmcroft Road, right at the North Avenue lights on to Stone Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(101.3,-435.3),
      starts:[],
      lights:p(199.7,-479.8),lightsAll:true,
      endAt:p(240.8,-420.3),
      // The junction, North Avenue opposite, whose traffic comes through, and Stone Road south, where the car goes.
      quiet:[{x:208,z:-480,radius:20},{x:230,z:-500,radius:16},{x:240,z:-420,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(137.5,-451.8)},lights:'red',frame:{yaw:0,pitch:22},state:'On Holmcroft Road, the Stone Road lights ahead.'},
        line:{pause:{kind:'stop',at:p(182.6,-473.4)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(182.6,-473.4)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red, with Stone Road traffic crossing in front. The examiner had to stop the car.'}}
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
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look across to North Avenue for anything coming through, and along Stone Road, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look across to North Avenue and along Stone Road, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'stone-road-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Stone Road, the signal crossing by Tillington Street',
      instruction:'Follow the road ahead, please.',
      instructAt:p(458.1,116.4),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(458.1,116.4),delay:0}],
      lights:p(485.4,202.2),
      endAt:p(499.5,239.5),
      // The crossing, the approach to it, and Stone Road beyond it.
      quiet:[{x:486,z:203,radius:20},{x:474,z:164,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(473.6,163.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing on Stone Road.'},
        line:{pause:{kind:'stop',at:p(482.5,188.3)},lights:'red',when:{actor:'crossing-pedestrian',at:p(487.8,204.3)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(482.5,188.3)},lights:'red',when:{actor:'crossing-pedestrian',at:p(492,202.8)},frame:{yaw:0,pitch:30},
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
    }
  ]
},BEFORE));
