import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BROAD_LANE_PEDESTRIAN,CYCLIST,LOOP_CAR,LORENZO_PEDESTRIAN,PARTHENON_CAR,RING_CAR,TOWNSEND_CAR} from './norrisGreenRoute2Paths';

/**
 * Norris Green (Liverpool), the Broadway roundabouts and Lorenzo Drive: eight challenges from the test centre off
 * Falklands Approach: straight across Townsend Avenue's dual carriageway, left out of Parthenon Drive on to Strawberry
 * Road, pulling up and moving off on Strawberry Road, the second exit at the north Broadway roundabout, left into Broad
 * Lane with someone crossing its mouth, the first exit at the Lorenzo Drive loop, and straight over the Utting Avenue East
 * lights on the way back. Parthenon Drive, Townsend Avenue, Utting Avenue, Broad Lane and Lorenzo Drive are driven between
 * them. Chosen from the map and the published evidence (content/packs/norris-green-liverpool/ROUTES.md). Scene
 * norris-green-liverpool-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the central reserve's railings hide the south-going carriageway to the right until there.)
  'townsend-crossroads':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-63.3,-301.9)},when:{actor:'townsend-car',at:p(-65.4,-325.2)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the edge of Townsend Avenue\'s south-going carriageway.'}},
  'broadway-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-127.6,32.1)},when:{actor:'ring-car',at:p(-140.3,43.7)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the north Broadway roundabout.'}},
  // (At the line: the houses on the corner hide Parthenon Drive to the right until there.)
  'strawberry-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-247.6,-521.9)},when:{actor:'parthenon-car',at:p(-262.4,-538.9)},frame:{yaw:-80,pitch:40,shift:-4},
    state:'At the end of Parthenon Drive\'s north-west arm, at the edge of Parthenon Drive and Strawberry Road.'}},
  // (Close in: the pedestrian steps off the corner as the car comes to the turn.)
  'broad-lane-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-330.4,141.2)},when:{actor:'broad-lane-pedestrian',at:p(-334,150.5)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'On Utting Avenue at the mouth of Broad Lane, someone crossing it.'}},
  'lorenzo-loop':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(357.4,249.3)},when:{actor:'loop-car',at:p(373.8,262.5)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Lorenzo Drive loop.'}},
  'lorenzo-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(163.2,-26.6)},lights:'red',when:{actor:'lorenzo-pedestrian',at:p(139.2,-52.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Lorenzo Drive, the Utting Avenue East lights ahead. They are red.'}}
};

export const NORRIS_GREEN_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'norris-green-liverpool-2',
  title:'Norris Green: the Broadway roundabouts and Lorenzo Drive',
  scene:'norris-green-liverpool-route-2',
  briefing:'Norris Green, the Broadway roundabouts and Lorenzo Drive: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // On the test centre's way out, facing Falklands Approach.
  start:{x:-15.5,z:-163.4,headingDeg:139.4},
  // The way out to Falklands Approach, Parthenon Drive north-west and straight across Townsend Avenue, Parthenon Drive
  // west, Strawberry Road, Townsend Avenue south to the Broadway roundabouts, Utting Avenue, Broad Lane east to the
  // Lorenzo Drive loop, Lorenzo Drive north-west over the Utting Avenue East lights, Parthenon Drive, Falklands Approach
  // and back in.
  through:pts([[27.3,-156.1],[-14.7,-245.1],[-165.7,-430.1],[-192.7,-301.1],[-119.5,-43.2],[-188.5,113.3],[-296.8,155.7],[-36.8,227.2],[233.2,240.7],[366,215],[277,105],[145.2,-56.3],[85.6,-123.2],[20.6,-153.2],[-10.4,-155.2]]),
  // Pulled in to the kerb on Strawberry Road (Fairfax Road 110 m behind, Malmesbury Road 75 m ahead, and room for the
  // cyclist to pass).
  // (And wide of the kerb's corner turning out of the test centre, of the island where Strawberry Road joins Townsend
  // Avenue, and of the kerb on the Lorenzo Drive loop's way out.)
  shifts:[{from:p(-202.5,-345.2),to:p(-195.1,-321.3),left:.5},{from:p(-1.4,-149.2),to:p(13.5,-149.7),left:-1.2},{from:p(-120.4,-128.4),to:p(-107.1,-121.8),left:1.5},{from:p(372.3,237),to:p(371.5,225.1),left:1.2}],
  actors:[
    {id:'townsend-car',name:'red car',colour:'#dc2626',speed:10,path:pts(TOWNSEND_CAR)},
    {id:'parthenon-car',name:'green car',colour:'#16a34a',speed:8,path:pts(PARTHENON_CAR)},
    // Along Strawberry Road from behind the car at the kerb, past it, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(RING_CAR)},
    {id:'broad-lane-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',path:pts(BROAD_LANE_PEDESTRIAN)},
    {id:'loop-car',name:'blue car',colour:'#1e3a8a',speed:6,path:pts(LOOP_CAR)},
    {id:'lorenzo-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(LORENZO_PEDESTRIAN)}
  ],
  challenges:[
    {
      id:'townsend-crossroads',
      title:'Crossroads, straight across a dual carriageway',
      where:'Parthenon Drive, straight across Townsend Avenue\'s two carriageways towards Strawberry Road',
      instruction:'When you\'re ready, drive out of the test centre and turn left, then left at the end of the road, and straight on at the crossroads, please.',
      instructAt:p(-14.4,-164.3),
      // (Set going as the car comes along Parthenon Drive, so it comes down Townsend Avenue as the car reaches the line.)
      starts:[{actor:'townsend-car',at:p(-36.5,-269.8),delay:0}],
      endAt:p(-90.5,-337),
      // The south-going carriageway at the gap, to the right, where the red car comes from, and to the left, where it goes,
      // and the gap and the north-going carriageway the car crosses into.
      quiet:[{x:-71,z:-303,radius:10},{x:-66,z:-326,radius:14},{x:-74,z:-282,radius:12},{x:-87,z:-306,radius:10},{x:-82,z:-330,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-36.5,-269.8)},frame:{yaw:0,pitch:22},state:'On Parthenon Drive, Townsend Avenue ahead.'},
        line:{pause:{kind:'stop',at:p(-63.3,-301.9)},when:{actor:'townsend-car',at:p(-65.4,-325.2)},frame:{yaw:-70,pitch:26},state:'At the edge of Townsend Avenue\'s south-going carriageway.'},
        clear:{pause:{kind:'stop',at:p(-63.3,-301.9)},when:{actor:'townsend-car',at:p(-73.1,-283.9)},frame:{yaw:-20,pitch:26},state:'Still at the edge of the south-going carriageway.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the crossroads: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight across: a left signal says you are turning on to Townsend Avenue, and its drivers would act on it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight across: a right signal says you are turning on to Townsend Avenue, and its drivers would act on it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the crossroads',
              message:'Slow down for the crossroads: Townsend Avenue is a dual carriageway, and you give way to both its carriageways.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going straight across.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the south-going carriageway\'s traffic, the first you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming down Townsend Avenue from the right was close, in the carriageway you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming down Townsend Avenue from the right was close, in the carriageway you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: the north-going carriageway\'s traffic, which you join next, comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and both carriageways were clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and both carriageways were clear.'
        }
      ]
    },
    {
      id:'strawberry-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Parthenon Drive\'s north-west arm, left on to Strawberry Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-90.5,-337),
      // (Set going as the car comes along Parthenon Drive, so it comes down from the north as the car reaches the end.)
      starts:[{actor:'parthenon-car',at:p(-199.2,-467.1),delay:0}],
      endAt:p(-247.5,-493.5),
      // The end of the arm, Parthenon Drive to the right, where the green car comes from, and Strawberry Road to the left,
      // where it goes.
      quiet:[{x:-257,z:-522,radius:10},{x:-266,z:-548,radius:14},{x:-250,z:-500,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-219,-489.6)},frame:{yaw:0,pitch:22},state:'On Parthenon Drive, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-247.6,-521.9)},when:{actor:'parthenon-car',at:p(-262.4,-538.9)},frame:{yaw:-80,pitch:26},state:'At the end of the road.'},
        clear:{pause:{kind:'stop',at:p(-247.6,-521.9)},when:{actor:'parthenon-car',at:p(-251,-504.7)},frame:{yaw:-40,pitch:26},state:'Still at the end of the road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Parthenon Drive know where you are going.'}},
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
              message:'Look right first: the traffic coming down Parthenon Drive, into the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming down Parthenon Drive from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming down Parthenon Drive from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming up Strawberry Road, and anyone crossing the end of the road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone by and the road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the green car had gone by and the road was clear both ways.'
        }
      ]
    },
    {
      id:'strawberry-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Strawberry Road, south of Fairfax Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-221.6,-407.4),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-194.6,-321.4),
      selfCancel:false,
      // The pull-up, and the stretch of Parthenon Drive behind it.
      quiet:[{x:-195,z:-321,radius:34},{x:-205,z:-352,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-202.5,-345.2)},frame:{yaw:-15,pitch:28},state:'On Strawberry Road, past Fairfax Road.'},
        stopped:{pause:{kind:'stop',at:p(-194.6,-321.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction, or opposite one: drivers coming out of Fairfax Road or Malmesbury Road could not see past you.'}},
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
      id:'strawberry-move-off',
      turn:'right',
      title:'Moving off',
      where:'Strawberry Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-194.6,-321.4),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-194.6,-321.4),delay:0}],
      endAt:p(-183.4,-283.1),
      quiet:[{x:-195,z:-321,radius:40},{x:-205,z:-352,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-194.6,-321.4)},when:{actor:'cyclist',at:p(-202.6,-341.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-194.6,-321.4)},when:{actor:'cyclist',at:p(-192.7,-306.3)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Strawberry Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'broadway-roundabout',
      title:'Roundabout, ahead',
      where:'Townsend Avenue at the north Broadway roundabout, second exit, on towards the south roundabout',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-121.8,-33.3),
      // (Set going as the car comes down Townsend Avenue, so it comes round whatever held the car up.)
      // (Not sooner: it came to its place long before the car, and stood there in the road.)
      starts:[{actor:'ring-car',at:p(-119.8,-24),delay:0}],
      endAt:p(-124.2,75.7),
      // The way in, the roundabout's north side, where the white car comes round from the south roundabout, and Utting
      // Avenue East, where it goes.
      quiet:[{x:-124,z:40,radius:12},{x:-145,z:48,radius:14},{x:-110,z:46,radius:14},{x:-118,z:68,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-129.4,6)},frame:{yaw:0,pitch:22},state:'On Townsend Avenue, the Broadway roundabouts ahead.'},
        line:{pause:{kind:'stop',at:p(-127.6,32.1)},when:{actor:'ring-car',at:p(-140.3,43.7)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-127.6,32.1)},when:{actor:'ring-car',at:p(-111.8,46.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong exit',
              message:'A left signal on the way in says you are leaving at the first exit, on to Utting Avenue East: you are going on to the second.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong exit',
              message:'A right signal on the way in says you are going round past 12 o\'clock: the second exit, towards the south roundabout, is straight on.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the way in: the second exit is straight on.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming round from your right, from the south roundabout, was going on past your way in. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from your right was going on past your way in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone off along Utting Avenue East and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone off along Utting Avenue East.'
        }
      ]
    },
    {
      id:'broad-lane-left',
      turn:'left',
      title:'Turning left, pedestrian crossing the side road',
      where:'Utting Avenue, left into Broad Lane',
      instruction:'Take the next road on the left, please.',
      instructAt:p(-288.9,130.1),
      // (Set going as the car comes along Utting Avenue, so they step off the corner as the car reaches the turn.)
      starts:[{actor:'broad-lane-pedestrian',at:p(-288.9,130.1),delay:0}],
      endAt:p(-321.4,163.2),
      // The mouth of Broad Lane, and Utting Avenue behind the car.
      quiet:[{x:-335,z:150,radius:8},{x:-312,z:136,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-313,136.5)},frame:{yaw:0,pitch:22},state:'On Utting Avenue, Broad Lane ahead on the left.'},
        line:{pause:{kind:'stop',at:p(-330.4,141.2)},when:{actor:'broad-lane-pedestrian',at:p(-334,150.5)},frame:{yaw:-40,pitch:28},state:'At the mouth of Broad Lane.'},
        clear:{pause:{kind:'stop',at:p(-330.4,141.2)},when:{actor:'broad-lane-pedestrian',at:p(-337.8,154.8)},frame:{yaw:-40,pitch:28},state:'Still at the mouth of Broad Lane.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the drivers behind and the people at the corner know you are turning into Broad Lane.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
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
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking into Broad Lane',
              message:'Look into Broad Lane (on your left) as you slow: that is where the pedestrian was crossing.'}},
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned into the pedestrian\'s way',
              message:'The pedestrian was already crossing the mouth of Broad Lane, and someone crossing the road you turn into has priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['look-left','look-right','give-way'],['look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the mouth of Broad Lane, and has priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Broad Lane',
              message:'Look into Broad Lane again before you turn: the pedestrian was just across.'}},
            {kind:'required',id:'check-cyclist',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist could be coming up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across and the mouth of Broad Lane was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into Broad Lane and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'lorenzo-loop',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Broad Lane at the Lorenzo Drive loop, first exit, on to Lorenzo Drive',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(258.9,242.4),
      // (Set going as the car comes along Broad Lane, so it comes round whatever held the car up.)
      starts:[{actor:'loop-car',at:p(258.9,242.4),delay:0}],
      endAt:p(362.5,204),
      // The way in, the loop's south side, where the blue car comes round, and Lorenzo Drive, where it and the car go.
      quiet:[{x:366,z:246,radius:12},{x:378,z:266,radius:14},{x:362,z:212,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(318.1,251.9)},frame:{yaw:0,pitch:22},state:'On Broad Lane, the Lorenzo Drive loop ahead.'},
        line:{pause:{kind:'stop',at:p(357.4,249.3)},when:{actor:'loop-car',at:p(373.8,262.5)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(357.4,249.3)},when:{actor:'loop-car',at:p(354.4,195.1)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are leaving at the first exit, on to Lorenzo Drive.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach the loop at a speed you can stop from at the line: the blue car was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: you give way to traffic already going round the loop, from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round the loop from your right was going on past your way in, to Lorenzo Drive too. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round the loop from your right was going on past your way in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along Lorenzo Drive and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off along Lorenzo Drive.'
        }
      ]
    },
    {
      id:'lorenzo-lights',
      title:'Pedestrian crossing at the traffic lights',
      where:'Lorenzo Drive at the Utting Avenue East lights, straight across into Parthenon Drive',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(264.3,90.8),
      // (Set going as the car comes along Lorenzo Drive, so they are crossing as the car arrives, whatever held it up.)
      starts:[{actor:'lorenzo-pedestrian',at:p(264.3,90.8),delay:0}],
      lights:p(144.2,-52.6),lightsAll:true,
      endAt:p(125.4,-75),
      // (Kept to until the car is on the test centre's way in: Falklands Approach is short.)
      quietUntil:p(3.2,-141),
      // Where the pedestrian crosses, in front of the stop line, Lorenzo Drive behind the car, and Falklands Approach to
      // the way in.
      quiet:[{x:142,z:-55,radius:5},{x:163,z:-27,radius:14},{x:40,z:-168,radius:10},{x:20,z:-152,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(163.2,-26.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Utting Avenue East lights on Lorenzo Drive at 30 mph.'},
        line:{pause:{kind:'stop',at:p(146.5,-47.8)},lights:'red',when:{actor:'lorenzo-pedestrian',at:p(142.4,-55.7)},frame:{yaw:0,pitch:30},state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(146.5,-47.8)},lights:'red',when:{actor:'lorenzo-pedestrian',at:p(145.7,-58.5)},frame:{yaw:0,pitch:30},state:'Still at the lights.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at Utting Avenue East were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping out across Lorenzo Drive. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red, with someone crossing in front of the line.'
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
          explain:'Wait at the line: the lights were red and the pedestrian was crossing in front of you.'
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
