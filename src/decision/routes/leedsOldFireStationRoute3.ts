import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,GIPTON_VAN,RING_CAR,WYKEBECK_CAR} from './leedsOldFireStationRoute3Paths';

/**
 * Leeds (The Old Fire Station), Foundry Approach and Harehills Lane: eight challenges from the test centre on Gipton
 * Approach: left out of the car park, left at the end of Gipton Approach on to Wykebeck Valley Road, left at the
 * Oakwood Lane mini-roundabout, left into Coldcotes Drive, round Coldcotes Circus, Foundry Approach west (pulling up
 * and moving off), the first exit at the Coldcotes Avenue roundabout, left at the Harehills Lane lights, over Harehills
 * Lane's signal crossing by Kimberley Road, left on to York Road and left into Gipton Approach back to the car park.
 * Chosen from the map and the published evidence (content/packs/leeds-old-fire-station/ROUTES.md). Scene
 * leeds-old-fire-station-route-3 (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the trees along the car park hide Gipton Approach to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(233.2,370.7)},when:{actor:'gipton-van',at:p(214.4,396.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the edge of Gipton Approach.'}},
  // (At the line: the trees on the corner hide Wykebeck Valley Road to the right until there.)
  'wykebeck-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(601,54.1)},when:{actor:'wykebeck-car',at:p(614.7,77.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Gipton Approach.'}},
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'coldcotes-left':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(505.7,-453.3)},when:{actor:'coldcotes-walker',at:p(498.5,-470)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Oakwood Lane, turning left into Coldcotes Drive.'}},
  // (At the line: the roundabout's traffic from the right is in view only there.)
  'coldcotes-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-263.1,-503.5)},when:{actor:'ring-car',at:p(-271.4,-517.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Coldcotes Avenue roundabout.'}},
  'harehills-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-723.6,-371.3)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Harehills Lane lights on Foundry Approach. They are red.'}},
  'harehills-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-596.2,-96.9)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-573.5,-62.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Harehills Lane. The lights are red.'}}
};

export const LEEDS_OLD_FIRE_STATION_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'leeds-old-fire-station-3',
  title:'Leeds (The Old Fire Station): Foundry Approach and Harehills Lane',
  scene:'leeds-old-fire-station-route-3',
  briefing:'Leeds (The Old Fire Station), Foundry Approach and Harehills Lane: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:207.7,z:341.8,headingDeg:179},
  // The car park, Gipton Approach north-east, Wykebeck Valley Road north, the Oakwood Lane mini-roundabout, Oakwood Lane,
  // Coldcotes Drive, Coldcotes Circus, Foundry Approach, Coldcotes Avenue, its roundabout, Foundry Approach west, Harehills
  // Lane south-east, York Road east and Gipton Approach back into the car park.
  through:pts([[226.7,366.7],[321.7,301.7],[521.7,121.7],[571.7,-178.3],[541,-378],[500.8,-466.1],[408.8,-440.3],[248.6,-392.8],[147.7,-426.3],[-169.4,-504.8],
    [-278,-499.9],[-410,-479],[-640.8,-399.9],[-745,-290],[-557.5,-51.4],[-324,227.5],[-228,342],[-110,480.6],[0,466],[180,445],[208,384],[185,362]]),
  shifts:[
    // Out of the car park, wide of the kerb and the lamp post on the corner on to Gipton Approach.
    {from:p(225.4,361.5),to:p(244.6,369.2),left:-1.2},
    // Pulled in to the kerb on Foundry Approach (nothing parked either side: room for the cyclist to pass).
    {from:p(92.7,-454.7),to:p(63.7,-462.2),left:0.4},
    // Into the car park off Gipton Approach, wide of the kerb on the corner.
    {from:p(204,405),to:p(212,387.5),left:-1.0}],
  actors:[
    {id:'gipton-van',name:'white van',colour:'#e5e7eb',speed:9,path:pts(GIPTON_VAN)},
    {id:'wykebeck-car',name:'blue car',colour:'#2563eb',speed:9,path:pts(WYKEBECK_CAR)},
    // Along the footway on the car's side of Oakwood Lane, across the mouth of Coldcotes Drive.
    {id:'coldcotes-walker',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[497.8,-482],[498,-479],[498.2,-476],[498.4,-473],[498.5,-470],[498.7,-467],[498.9,-464],[499.1,-461],[499.3,-458],[499.5,-455]])},
    // Behind the car along Foundry Approach, past it at the kerb, and on towards the roundabout.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // On the crossing on Harehills Lane, from the far (south-west) kerb across the car's lane, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-576,-60.7],[-573.5,-62.8],[-571,-64.9],[-569.8,-65.9],[-568.5,-67],[-567.2,-68.1],[-566,-69.1]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The test centre\'s way out, left on to Gipton Approach',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(207.7,341.8),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'gipton-van',at:p(207.7,341.8),delay:0}],
      endAt:p(265.7,350.9),
      // The way out, Gipton Approach to the right, where the white van comes from, and ahead, where it goes.
      quiet:[{x:233,z:372,radius:14},{x:214,z:396,radius:18},{x:195,z:418,radius:18},{x:264,z:352,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(220.7,355.1)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(233.2,370.7)},when:{actor:'gipton-van',at:p(214.4,396.2)},frame:{yaw:-60,pitch:30},state:'At the edge of Gipton Approach.'},
        clear:{pause:{kind:'stop',at:p(233.2,370.7)},when:{actor:'gipton-van',at:p(263.1,353.2)},frame:{yaw:-20,pitch:30},state:'Still at the edge of Gipton Approach.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Gipton Approach knows where you are going.'}},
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
              message:'Look right first: the white van coming up Gipton Approach from the right, in the lane you were joining was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white van',
              message:'The white van coming up Gipton Approach from the right, in the lane you were joining was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white van\'s way',
              message:'Edging out put the car\'s nose into the white van\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white van coming up Gipton Approach from the right, in the lane you were joining was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white van went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic, or someone crossing, can come from that side as well.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white van had gone by and Gipton Approach was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the white van had gone by and Gipton Approach was clear.'
        }
      ]
    },
    {
      id:'wykebeck-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Gipton Approach, left on to Wykebeck Valley Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(557.5,92.3),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'wykebeck-car',at:p(557.5,92.3),delay:0}],
      endAt:p(599.5,-14.2),
      // The junction and Wykebeck Valley Road to the right, where the blue car comes from (nothing kept out ahead of it: traffic already there would stop short and hold it up).
      quiet:[{x:604,z:52,radius:16},{x:622,z:96,radius:24},{x:645,z:165,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(576.6,76.1)},frame:{yaw:0,pitch:22},state:'Approaching the end of Gipton Approach.'},
        line:{pause:{kind:'stop',at:p(601,54.1)},when:{actor:'wykebeck-car',at:p(614.7,77.7)},frame:{yaw:-60,pitch:30},state:'At the end of Gipton Approach.'},
        clear:{pause:{kind:'stop',at:p(601,54.1)},when:{actor:'wykebeck-car',at:p(603,16)},frame:{yaw:-20,pitch:30},state:'Still at the end of Gipton Approach.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Wykebeck Valley Road knows where you are going.'}},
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
              message:'Look right first: the blue car coming up Wykebeck Valley Road from the right, in the lane you were joining was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming up Wykebeck Valley Road from the right, in the lane you were joining was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Edging out put the car\'s nose into the blue car\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming up Wykebeck Valley Road from the right, in the lane you were joining was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic, or someone crossing, can come from that side as well.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Wykebeck Valley Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the blue car had gone by and Wykebeck Valley Road was clear.'
        }
      ]
    },
    {
      id:'coldcotes-left',
      turn:'left',
      title:'Turning left into Coldcotes Drive',
      where:'Oakwood Lane, left into Coldcotes Drive',
      instruction:'Take the next road on the left, please.',
      instructAt:p(514.1,-437.7),
      // (Set going as the direction is given: paced to come to the mouth of Coldcotes Drive as the car gets there.)
      starts:[{actor:'coldcotes-walker',at:p(514.1,-437.7),delay:0}],
      endAt:p(472,-459.4),
      // Oakwood Lane up to Coldcotes Drive, its mouth, the footway across it, and Coldcotes Drive.
      quiet:[{x:508,z:-446,radius:14},{x:500,z:-466,radius:14},{x:474,z:-459,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(508.3,-445.8)},frame:{yaw:0,pitch:20},state:'On Oakwood Lane, past the mini-roundabout.'},
        give:{pause:{kind:'stop',at:p(505.7,-453.3)},when:{actor:'coldcotes-walker',at:p(498.5,-470)},frame:{yaw:-30,pitch:32},state:'Turning left into Coldcotes Drive.'},
        clear:{pause:{kind:'stop',at:p(505.7,-453.3)},when:{actor:'coldcotes-walker',at:p(499.3,-458)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'give'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'give',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'turned-into-walker',action:'go',fault:{level:'dangerous',heading:'Junctions - turning left',title:'Turned in across the pedestrian',
              message:'Someone was walking across the mouth of Coldcotes Drive. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the mouth of Coldcotes Drive, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check Coldcotes Drive and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across Coldcotes Drive and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check Coldcotes Drive and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    },
    {
      id:'foundry-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Foundry Approach, between Coldcotes Circus and Oak Tree Crescent',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(106.4,-448.7),
      // (Set going as the direction is given, behind the car.)
      starts:[{actor:'cyclist',at:p(106.4,-448.7),delay:0}],
      endAt:p(63.7,-462.2),
      selfCancel:false,
      // The pull-up, and the road behind it.
      quiet:[{x:64,z:-462,radius:34},{x:110,z:-447,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(92.7,-454.7)},frame:{yaw:-15,pitch:28},state:'On Foundry Approach at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(63.7,-462.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the side roads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of the side roads could not see past you.'}},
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
      id:'foundry-move-off',
      turn:'right',
      title:'Moving off',
      where:'Foundry Approach, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(63.7,-462.2),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(106.4,-448.7),delay:0}],
      endAt:p(9.6,-472.2),
      quiet:[{x:64,z:-462,radius:40},{x:10,z:-472,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(63.7,-462.2)},when:{actor:'cyclist',at:p(72.8,-462.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(63.7,-462.2)},when:{actor:'cyclist',at:p(25.3,-469.2)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Foundry Approach, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'coldcotes-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'Coldcotes Avenue at its roundabout with Oak Tree Drive, first exit on to Foundry Approach',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-233.2,-505.7),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-233.2,-505.7),delay:0}],
      endAt:p(-334.8,-491.5),
      // The entry, the roundabout's east side, where the black car comes round from Oak Tree Drive, and Foundry Approach, where it and the car go.
      quiet:[{x:-263,z:-503,radius:14},{x:-271,z:-520,radius:16},{x:-262,z:-545,radius:20},{x:-300,z:-495,radius:14},{x:-335,z:-491,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-250.2,-504.9)},frame:{yaw:0,pitch:22},state:'Approaching the roundabout on Coldcotes Avenue.'},
        line:{pause:{kind:'stop',at:p(-263.1,-503.5)},when:{actor:'ring-car',at:p(-271.4,-517.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-263.1,-503.5)},when:{actor:'ring-car',at:p(-303.9,-495)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach, so everyone at the roundabout knows you are leaving on to Foundry Approach.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round from Oak Tree Drive, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Oak Tree Drive, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off on to Foundry Approach and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off on to Foundry Approach.'
        }
      ]
    },
    {
      id:'harehills-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Foundry Approach, left at the lights on to Harehills Lane',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-677.1,-389.7),
      starts:[],
      lights:p(-764.6,-352.5),lightsAll:true,
      endAt:p(-760.1,-312.2),
      // The junction, Harehills Lane to the right, whose traffic crosses in front, and Harehills Lane south-east, where the car goes.
      quiet:[{x:-770,z:-345,radius:24},{x:-800,z:-380,radius:26},{x:-760,z:-312,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-723.6,-371.3)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the Harehills Lane lights on Foundry Approach.'},
        line:{pause:{kind:'stop',at:p(-752.3,-357.2)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-752.3,-357.2)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the traffic behind knows where you are going.'}},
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
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with Harehills Lane traffic crossing in front. The examiner had to stop the car.'}}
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
              message:'Green means go only if the way is clear. Look both ways along Harehills Lane for anyone late through the lights, and at the crossing round the corner, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways along Harehills Lane, then turn left: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'harehills-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Harehills Lane, the signal crossing by Kimberley Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-616.1,-120.7),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-616.1,-120.7),delay:0}],
      lights:p(-572.8,-67),
      endAt:p(-545.2,-36.6),
      // The crossing, the approach to it, and Harehills Lane beyond it.
      quiet:[{x:-571,z:-65,radius:22},{x:-596,z:-97,radius:18},{x:-545,z:-37,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-596.2,-96.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing on Harehills Lane.'},
        line:{pause:{kind:'stop',at:p(-578.1,-75.6)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-569.8,-65.9)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-578.1,-75.6)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-567.2,-68.1)},frame:{yaw:0,pitch:30},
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
