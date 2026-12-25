import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ARM_CAR_1,ARM_CAR_2,CYCLIST,EMERGE_CAR,RBT_CAR,RING_CAR} from './staffordRoute2Paths';

/**
 * Stafford, Chell Road and Doxey Road: eight challenges from the test centre at Greyfriars Business Park, Frank Foley
 * Way: right out of Greyfriars Way into Greyfriars Place across oncoming traffic, left at the Pans Road lights over the
 * crossing at the mouth of Greyfriars Place, right at the Broad Eye roundabout from Chell Road, pulling up and moving
 * off on Mahogany Drive, right out of Timberfields Road on to Doxey Road, left at the Doxey roundabout on to Pans Road,
 * and left from Greyfriars Place into Greyfriars Way on the way back. Chosen from the map and the published evidence
 * (content/packs/stafford/ROUTES.md). Scene stafford-route-2 (OpenStreetMap). A practice route, not a confirmed test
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
  // (Where the car waits: the white car comes out of the arm of Greyfriars Place as it gets there.)
  'leave-test-centre':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(85.8,-474.9)},when:{actor:'arm-car-1',at:p(122.5,-481)},frame:{yaw:-10,pitch:32,shift:-4},
    state:'At the end of Greyfriars Way, waiting to turn right into Greyfriars Place.'}},
  'pans-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(161.1,-191.7)},when:{actor:'pans-pedestrian',at:p(175.9,-162.7)},frame:{yaw:-5,pitch:44,shift:-3},
    state:'On Greyfriars Place, the Pans Road lights ahead on green.'}},
  // (At the line: the island and the buildings on the corner hide Broad Eye to the right until there.)
  'broad-eye-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(188.5,328.5)},when:{actor:'ring-car',at:p(166.2,339.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Broad Eye roundabout.'}},
  // (At the line: the houses on the corner hide Doxey Road to the right until there.)
  'timberfields-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-192.4,161.4)},when:{actor:'emerge-car',at:p(-223.4,171.4)},frame:{yaw:-75,pitch:40,shift:-4},
    state:'At the end of Timberfields Road.'}},
  // (At the line: the island hides the traffic coming round from Doxey Road until there.)
  'doxey-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-18.8,195.2)},when:{actor:'rbt-car',at:p(-8.4,217.3)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the give way line of the Doxey roundabout.'}},
  // (At the line: the buildings on the corner hide the arm of Greyfriars Place to the right until there.)
  'greyfriars-way-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(94.2,-466.7)},when:{actor:'arm-car-2',at:p(122.5,-481)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Greyfriars Place.'}}
};

export const STAFFORD_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'stafford-2',
  title:'Stafford: Chell Road and Doxey Road',
  scene:'stafford-route-2',
  briefing:'Stafford, Chell Road and Doxey Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:34.5,z:-307.54,headingDeg:352.41},
  // The way out and Greyfriars Way, Greyfriars Place down to the Pans Road lights, Pans Road, Foregate Street, the Gaol
  // Square one-way system, Chell Road, the Broad Eye roundabout, Broad Eye Bridge, Doxey Road, Timberfields Road and
  // the Mahogany Drive loop, Doxey Road out to the Unicorn Way roundabout and back, the Doxey roundabout, Pans Road,
  // Greyfriars Place, Greyfriars Way and the way in.
  through:pts([[94,-475.3],[151,-225],[229,-166],[280,-125],[360,103],[260,195],[195,300],[100,305],[60,296],[-135,174],[-209,116],[-285,99],
    [-412,50],[-367,6],[-274,6],[-209,129],[-285,189],[-235,175],[43,3],[117,-113],[151,-225],[94,-475],[-31,-390],[37,-300]]),
  // Pulled in to the kerb on Mahogany Drive past Spruce Way (nothing parked on that side, and none opposite until past
  // the bend, where the cyclist is back in).
  // And 0.8 m right through the left turns from Pans Road into Greyfriars Place and from Greyfriars Way into the way in
  // (as planned, the car's corner crossed the inside kerb at both).
  shifts:[{from:p(-284.4,98.2),to:p(-301.7,102.6),left:0.5},{from:p(178,-146.3),to:p(180,-155.7),left:-.8},
    {from:p(-19.6,-330.1),to:p(-9.7,-322.2),left:-.8},
    // And 2.5 m left where Foregate Street runs on into Snow Hill: the scene puts a roundabout's chevron board at the end
    // of Foregate Street, on the car's line (the car touched it).
    {from:p(347.8,3.7),to:p(371.7,2.6),left:2.5}],
  actors:[
    {id:'arm-car-1',name:'white car',colour:'#e5e7eb',speed:8,path:pts(ARM_CAR_1)},
    // On the crossing at the mouth of Greyfriars Place, from the pavement on the car's left across to the far one.
    {id:'pans-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[178.2,-164.3],[175.9,-162.7],[171.6,-159.7],[170.8,-159.1]])},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // Along Mahogany Drive from behind the car at the kerb, out round it, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'emerge-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(EMERGE_CAR)},
    {id:'rbt-car',name:'silver car',colour:'#9ca3af',speed:8,path:pts(RBT_CAR)},
    {id:'arm-car-2',name:'yellow car',colour:'#eab308',speed:8,path:pts(ARM_CAR_2)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: right turn',
      where:'The end of Greyfriars Way, right into Greyfriars Place',
      instruction:'When you\'re ready, take the next road on the right, please.',
      // (The start of the car's planned line: the route comes back along the way in past it at the end.)
      instructAt:p(34.5,-307.5),
      // (Set going as the car comes up Greyfriars Way, so it comes out of the arm of Greyfriars Place as the car arrives.)
      starts:[{actor:'arm-car-1',at:p(16.2,-436.2),delay:0}],
      endAt:p(101.2,-444),
      // The end of Greyfriars Way, the arm of Greyfriars Place ahead, where the white car comes from, Greyfriars beyond
      // it, and Greyfriars Place, where it goes.
      quiet:[{x:94,z:-475,radius:16},{x:120,z:-482,radius:20},{x:132,z:-505,radius:20},{x:100,z:-445,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(67.3,-467.4)},frame:{yaw:0,pitch:20},state:'On Greyfriars Way.'},
        centre:{pause:{kind:'stop',at:p(85.8,-474.9)},when:{actor:'arm-car-1',at:p(122.5,-481)},frame:{yaw:-10,pitch:32},
          state:'Waiting at the end of Greyfriars Way to turn right.'},
        clear:{pause:{kind:'stop',at:p(85.8,-474.9)},when:{actor:'arm-car-1',at:p(101.2,-443.6)},frame:{yaw:-50,pitch:32},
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
              message:'The white car coming towards you out of the arm of Greyfriars Place was turning into Greyfriars Place too, a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the white car coming towards you has priority over you turning right, even as it turns the same way.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Greyfriars Place',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone down Greyfriars Place and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Greyfriars Place is clear to turn into, then go: the white car had gone on ahead of you.'
        }
      ]
    },
    {
      id:'pans-crossing',
      turn:'left',
      title:'Pedestrian crossing at the lights, left turn',
      where:'Greyfriars Place at the Pans Road lights, left on to Pans Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(146.1,-249.4),
      // (Set going as the car comes down Greyfriars Place, so they are on the crossing as it gets there, whatever held it
      // up.)
      starts:[{actor:'pans-pedestrian',at:p(146.1,-249.4),delay:0}],
      lights:p(172.9,-165.6),lightsAll:true,
      endAt:p(216.2,-162.5),
      // (And Foregate Street and the Gaol Square one-way system after it, kept clear until the car is round on to Chell
      // Road: with traffic, cars crossing between the two carriageways at the Chell Road junction held the car up and
      // came within touching distance.)
      quietUntil:p(422.8,18.2),
      // The junction, the crossing at the mouth of Greyfriars Place, Pans Road to the left, Pans Road across the
      // junction, and the Foregate Street and Chell Road junction.
      quiet:[{x:176,z:-160,radius:18},{x:174,z:-166,radius:10},{x:205,z:-158,radius:20},{x:150,z:-150,radius:18},
        {x:320,z:-25,radius:22},{x:345,z:0,radius:18},{x:300,z:-75,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(161.1,-191.7)},frame:{yaw:0,pitch:20},state:'Approaching the Pans Road lights on green.'},
        line:{pause:{kind:'stop',at:p(172,-170.3)},when:{actor:'pans-pedestrian',at:p(175.9,-162.7)},frame:{yaw:0,pitch:32},
          state:'At the stop line. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(172,-170.3)},when:{actor:'pans-pedestrian',at:p(171.6,-159.7)},frame:{yaw:-10,pitch:32},
          state:'Waiting at the stop line, short of the crossing. The lights are green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time so the drivers behind and the people at the crossing know you are turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up for the green',
              message:'Green means go if it is safe: someone was still on the crossing in front of you, so you need a speed you can stop from.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look along the crossing and into Pans Road, the way you are turning, first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove at someone still crossing',
              message:'Someone was still on the crossing at the mouth of Greyfriars Place, in your lane. Your green does not make them vanish: wait until they are clear. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['mirror-interior','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: someone was still on the crossing in front of you, in your lane.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Before you go, look again along the crossing and into Pans Road: is anyone else stepping out?'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian had crossed, past your lane, and the lights were still green: this was the time to go.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look along the crossing and into Pans Road again, then go: the pedestrian was past your lane.'
        }
      ]
    },
    {
      id:'broad-eye-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Chell Road at the Broad Eye roundabout, third exit, right on to Broad Eye',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(204.4,264.2),
      // (Set going as the car comes down Chell Road, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(204.4,264.2),delay:0}],
      endAt:p(120.6,321.7),
      // The entry, the roundabout's west side, where the black car comes round from Broad Eye, Broad Eye's way in, and the
      // roundabout's south and east sides, where it goes.
      quiet:[{x:188,z:333,radius:12},{x:168,z:342,radius:10},{x:135,z:328,radius:20},{x:195,z:352,radius:16},{x:215,z:349,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(187.5,305.8)},frame:{yaw:0,pitch:22},state:'On Chell Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(188.5,328.5)},when:{actor:'ring-car',at:p(166.2,339.4)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(188.5,328.5)},when:{actor:'ring-car',at:p(213.5,348.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Broad Street: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Broad Eye, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Broad Eye, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off on Broad Street and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off on Broad Street. Keep the right signal on until you pass the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'mahogany-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Mahogany Drive, past Spruce Way',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-256.4,90.6),
      // (The cyclist is set going by the move-off, once the car is stopped: set going here, it would catch the car up
      // and pass it before it stopped.)
      starts:[],
      endAt:p(-301.6,103.0),
      // (And the rest of the estate, Timberfields Road and Mahogany Drive, narrow with cars parked along them: kept clear
      // until the car is coming back down Timberfields Road. With traffic, a car met it face to face there.)
      quietUntil:p(-284.6,-8.9),
      selfCancel:false,
      // The pull-up, the stretch of Mahogany Drive behind it, and the estate's roads.
      quiet:[{x:-301,z:102,radius:34},{x:-285,z:98,radius:30},{x:-215,z:130,radius:30},{x:-250,z:80,radius:30},{x:-345,z:105,radius:30},
        {x:-400,z:60,radius:30},{x:-360,z:5,radius:30},{x:-300,z:-20,radius:30},{x:-270,z:20,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-284.2,98.7)},frame:{yaw:-15,pitch:28},state:'On Mahogany Drive, past the Spruce Way turning.'},
        stopped:{pause:{kind:'stop',at:p(-301.6,103.0)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of Spruce Way and the driveways\' mouths.'}},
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
      id:'mahogany-move-off',
      turn:'right',
      title:'Moving off',
      where:'Mahogany Drive, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-301.6,103.0),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-301.6,103.0),delay:0}],
      endAt:p(-319.3,105.1),
      quiet:[{x:-301,z:102,radius:40},{x:-285,z:98,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-301.6,103.0)},when:{actor:'cyclist',at:p(-284.3,98.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-301.6,103.0)},when:{actor:'cyclist',at:p(-319.7,104.2)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Mahogany Drive, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'timberfields-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Timberfields Road, right on to Doxey Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-216.5,109.2),
      // (Set going as the car comes down Timberfields Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(-216.5,109.2),delay:0}],
      endAt:p(-225.4,175),
      // The junction, Doxey Road to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-192,z:168,radius:16},{x:-245,z:176,radius:24},{x:-150,z:170,radius:22},{x:-210,z:125,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-195.9,142.8)},frame:{yaw:0,pitch:22},state:'Approaching the end of Timberfields Road.'},
        line:{pause:{kind:'stop',at:p(-192.4,161.4)},when:{actor:'emerge-car',at:p(-223.4,171.4)},frame:{yaw:-75,pitch:28},state:'At the end of Timberfields Road.'},
        clear:{pause:{kind:'stop',at:p(-192.4,161.4)},when:{actor:'emerge-car',at:p(-155.4,169.3)},frame:{yaw:-10,pitch:28},state:'Still at the end of Timberfields Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Doxey Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Doxey Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Doxey Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Doxey Road from the right was close, in the lane you cross.'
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
              message:'The blue car had gone by and Doxey Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Doxey Road was clear both ways.'
        }
      ]
    },
    {
      id:'doxey-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Doxey Road at the Doxey roundabout, first exit, left on to Pans Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-82.2,184.5),
      // (Set going as the car comes along Doxey Road, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'rbt-car',at:p(-82.2,184.5),delay:0}],
      endAt:p(17.7,158.1),
      // (And Pans Road beyond, kept clear until the car is past its bend: with traffic, a car coming down it crept past
      // the car within touching distance.)
      quietUntil:p(41.8,2.3),
      // The entry, the roundabout's south side, where the silver car comes round from Doxey Road, Doxey Road's way in
      // from Broad Eye, and Pans Road, where it goes.
      quiet:[{x:-14,z:194,radius:14},{x:-10,z:215,radius:16},{x:3,z:250,radius:20},{x:15,z:165,radius:16},{x:25,z:135,radius:20},
        {x:35,z:90,radius:20},{x:40,z:40,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-43.7,194.9)},frame:{yaw:0,pitch:22},state:'On Doxey Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-18.8,195.2)},when:{actor:'rbt-car',at:p(-8.4,217.3)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-18.8,195.2)},when:{actor:'rbt-car',at:p(13.1,166.8)},frame:{yaw:10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past Pans Road: the drivers waiting to come on would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car coming round the roundabout from Doxey Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the silver car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car coming round from Doxey Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the silver car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone off up Pans Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the silver car had gone off up Pans Road.'
        }
      ]
    },
    {
      id:'greyfriars-way-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Greyfriars Place, left into Greyfriars Way',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(113.2,-389),
      // (Set going as the car comes up Greyfriars Place, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'arm-car-2',at:p(113.2,-389),delay:0}],
      endAt:p(52.5,-456.6),
      // The junction, the arm of Greyfriars Place to the right, where the yellow car comes from, and Greyfriars Way, where
      // it goes.
      quiet:[{x:94,z:-474,radius:14},{x:120,z:-482,radius:20},{x:136,z:-500,radius:16},{x:70,z:-466,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(98.3,-447.1)},frame:{yaw:0,pitch:22},state:'Approaching the end of Greyfriars Place.'},
        line:{pause:{kind:'stop',at:p(94.2,-466.7)},when:{actor:'arm-car-2',at:p(122.5,-481)},frame:{yaw:-75,pitch:28},state:'At the end of Greyfriars Place.'},
        clear:{pause:{kind:'stop',at:p(94.2,-466.7)},when:{actor:'arm-car-2',at:p(51.3,-455.8)},frame:{yaw:30,pitch:28},state:'Still at the end of Greyfriars Place.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers coming along from Greyfriars know where you are going.'}},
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
              message:'Look right first: turning left, you join the near lane, and its traffic comes along from Greyfriars on the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming along from Greyfriars, on the right, was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the yellow car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the yellow car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car coming along from Greyfriars, on the right, was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: the yellow car is just ahead in Greyfriars Way, and someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone on down Greyfriars Way and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the yellow car had gone on down Greyfriars Way.'
        }
      ]
    }
  ]
},BEFORE));
