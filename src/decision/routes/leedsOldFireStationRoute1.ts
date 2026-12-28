import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,EMERGE_CAR,LEAVE_CAR,MINI_CAR,ONCOMING_CAR,RING_CAR} from './leedsOldFireStationRoute1Paths';

/**
 * Leeds (The Old Fire Station), Oakwood Lane and Oak Tree Drive: eight challenges from the test centre on Gipton Approach,
 * Leeds: left out of the test centre's car park on to Gipton Approach, left at the Wykebeck Valley Road mini-roundabout
 * into Oakwood Lane, the second exit at the Oakwood Lane roundabout on to Amberton Road, the signal crossing on Oak Tree
 * Drive, pulling up and moving off on Foundry Approach, right out of Coldcotes Drive on to Oakwood Lane, and right off
 * Wykebeck Valley Road into Gipton Approach; back along Gipton Approach to the test centre. Chosen from the map and the
 * published evidence (content/packs/leeds-old-fire-station/ROUTES.md). Scene leeds-old-fire-station-route-1
 * (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the hedge along the car park hides Gipton Approach to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(60.5,649.8)},when:{actor:'leave-car',at:p(56.3,662.8)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the test centre\'s way out, at the edge of Gipton Approach.'}},
  // (At the line: the corner hides Wykebeck Valley Road to the right until there.)
  'oakwood-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(359.4,-139.9)},when:{actor:'mini-car',at:p(373,-161.6)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the roundabout's island hides the traffic coming round until there.)
  'oakwood-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(253.1,-491.5)},when:{actor:'ring-car',at:p(260.2,-511)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Oakwood Lane roundabout.'}},
  'oak-tree-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-180.2,-487.8)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-204.5,-466.4)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Oak Tree Drive. The lights are red.'}},
  // (At the line: the houses on the corner hide Oakwood Lane to the right until there.)
  'coldcotes-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(314.3,-209.6)},when:{actor:'emerge-car',at:p(326.9,-192.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Coldcotes Drive.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'gipton-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(438.5,328.9)},when:{actor:'oncoming-car',at:p(442.5,356)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Wykebeck Valley Road to turn right into Gipton Approach.'}}
};

export const LEEDS_OLD_FIRE_STATION_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'leeds-old-fire-station-1',
  title:'Leeds (The Old Fire Station): Oakwood Lane and Oak Tree Drive',
  scene:'leeds-old-fire-station-route-1',
  briefing:'Leeds (The Old Fire Station), Oakwood Lane and Oak Tree Drive: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:36.4,z:620.1,headingDeg:179},
  // The car park, Gipton Approach, Wykebeck Valley Road, the mini-roundabout, Oakwood Lane, the Oakwood Lane roundabout,
  // Amberton Road, the Oak Tree Drive roundabout, Oak Tree Drive, the Foundry Approach roundabout, Foundry Approach,
  // Coldcotes Circus, Coldcotes Drive, Oakwood Lane, the mini-roundabout again, Wykebeck Valley Road, Gipton Approach and
  // the way in.
  through:pts([[55,645],[150,580],[350,400],[400,100],[370,-100],[300,-330],[120,-590],[40,-635],[-100,-560],[-300,-380],[-200,-200],
    [21,-179],[200,-175],[327,-200],[400,100],[300,450],[150,580],[50,672],[30,650]]),
  // Out of the car park clear of the kerb tip between its way out and the gap across to the other carriageway; clear of
  // the island's tip at the end of Gipton Approach, turning left on to Wykebeck Valley Road; wide of the kerb (and a
  // post) on the left at the Foundry Approach roundabout's entry from Oak Tree Drive; pulled in to the kerb on Foundry
  // Approach, past Oak Tree Crescent (no cars parked along this stretch; the street lights on the kerb stay 0.6 m or
  // more clear of the car).
  // (Those the car's lane made needless are out: tools/centres/needless_shifts.mjs.)
  shifts:[{from:p(59.6,651.2),to:p(64.3,652.7),left:1.5},{from:p(431.1,330.6),to:p(435.2,326.2),left:.9},{from:p(-138.8,-192.7),to:p(-122.1,-189.6),left:.4}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    {id:'mini-car',name:'green car',colour:'#166534',speed:7,path:pts(MINI_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // On the signal crossing on Oak Tree Drive, from the pavement on the car's side to the middle of the dual carriageway.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-201.1,-462.7],[-206.5,-468.6],[-208.7,-466.6]])},
    // Along Foundry Approach from behind the car at the kerb, past it, and on towards Coldcotes Circus.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'emerge-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(EMERGE_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The test centre\'s way out, left on to Gipton Approach',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(36.4,620.1),
      // (Set going as the car comes down the car park, so it is there whatever the start.)
      starts:[{actor:'leave-car',at:p(36.4,620.1),delay:0}],
      endAt:p(91.5,631.5),
      // The way out, Gipton Approach to the right, where the orange car comes from, and ahead, where it goes.
      quiet:[{x:66,z:651,radius:14},{x:50,z:668,radius:18},{x:30,z:686,radius:18},{x:88,z:634,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(47.5,638.1)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(60.5,649.8)},when:{actor:'leave-car',at:p(56.3,662.8)},frame:{yaw:-70,pitch:26},state:'At the edge of Gipton Approach.'},
        clear:{pause:{kind:'stop',at:p(60.5,649.8)},when:{actor:'leave-car',at:p(84,637.6)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Gipton Approach.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come out, so the drivers on Gipton Approach know where you are going.'}},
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
              message:'Look right first: the traffic on Gipton Approach comes up from York Road, on your right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming up Gipton Approach from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming up Gipton Approach from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: Gipton Approach is a dual carriageway, but someone may be walking or cycling across the way out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Gipton Approach was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Gipton Approach was clear.'
        }
      ]
    },
    {
      id:'oakwood-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Wykebeck Valley Road at the mini-roundabout, left into Oakwood Lane',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(344.7,-59.5),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(346.1,-79.5),delay:0}],
      endAt:p(336.2,-164.7),
      // The mini-roundabout, Wykebeck Valley Road to the right, where the green car comes from, and Oakwood Lane.
      quiet:[{x:363,z:-148,radius:14},{x:376,z:-166,radius:16},{x:390,z:-186,radius:16},{x:342,z:-160,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(351.9,-113.9)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout on Wykebeck Valley Road.'},
        line:{pause:{kind:'stop',at:p(359.4,-139.9)},when:{actor:'mini-car',at:p(373,-161.6)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(359.4,-139.9)},when:{actor:'mini-car',at:p(345.1,-155.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so everyone at the mini-roundabout knows you are turning left.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming down Wykebeck Valley Road, on your right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming down Wykebeck Valley Road, on your right, was at the mini-roundabout, going round it across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming down Wykebeck Valley Road, on your right, was there first, going round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went round. Look right again, up Wykebeck Valley Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on down Wykebeck Valley Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on down Wykebeck Valley Road.'
        }
      ]
    },
    {
      id:'oakwood-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Oakwood Lane at the Oakwood Lane roundabout, second exit on to Amberton Road (Beech Lane is the first)',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(273.8,-416.8),
      // (Set going as the car comes up to the roundabout, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(269.2,-436.3),delay:0}],
      endAt:p(195.2,-543.4),
      // The entry, the roundabout's east and south sides, where the black car comes round from Foundry Lane, Foundry Lane,
      // Beech Lane, where it goes, the Amberton Road exit and the Oakwood Lane north entry.
      quiet:[{x:253,z:-492,radius:12},{x:266,z:-513,radius:14},{x:290,z:-514,radius:16},{x:226,z:-508,radius:14},{x:204,z:-510,radius:14},
        {x:206,z:-538,radius:14},{x:238,z:-550,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(262.4,-465.5)},frame:{yaw:0,pitch:22},state:'Approaching the Oakwood Lane roundabout.'},
        line:{pause:{kind:'stop',at:p(253.1,-491.5)},when:{actor:'ring-car',at:p(260.2,-511)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(253.1,-491.5)},when:{actor:'ring-car',at:p(221.8,-510.4)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
              message:'Amberton Road is the second exit: signal left on the approach and everyone takes you for Beech Lane, the first. Give no signal on the approach, and signal left once you pass Beech Lane.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past Amberton Road: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: Amberton Road is the second exit, so signal left only once you pass Beech Lane.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Foundry Lane, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Foundry Lane, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car was going off into Beech Lane and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car was going off into Beech Lane. Signal left once you pass it.'
        }
      ]
    },
    {
      id:'oak-tree-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Oak Tree Drive, the signal crossing by North Farm Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-143.4,-521.7),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-143.4,-521.7),delay:0}],
      lights:p(-210.2,-474.8),
      endAt:p(-224.6,-447.4),
      // The crossing, the approach to it, and the mouths of North Farm Road either side.
      quiet:[{x:-205,z:-467,radius:16},{x:-190,z:-480,radius:14},{x:-237,z:-468,radius:12},{x:-222,z:-450,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-180.2,-487.8)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(-198.6,-471.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-204.5,-466.4)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-198.6,-471.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-206.5,-468.6)},frame:{yaw:0,pitch:30},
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
      id:'foundry-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Foundry Approach, east of Oak Tree Crescent',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-194,-203.2),
      // (The cyclist is set going by the move-off, once the car is stopped: set going here, it would catch the car up
      // and pass it before it stopped, whenever traffic held the car up on Foundry Approach.)
      starts:[],
      endAt:p(-123.2,-190.2),
      selfCancel:false,
      // The pull-up, and the mouth of Oak Tree Crescent behind it.
      quiet:[{x:-123,z:-190,radius:34},{x:-162,z:-204,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-159.6,-196.7)},frame:{yaw:-15,pitch:28},state:'On Foundry Approach, just past Oak Tree Crescent on the left.'},
        stopped:{pause:{kind:'stop',at:p(-123.2,-190.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well past Oak Tree Crescent.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Oak Tree Crescent could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, past Oak Tree Crescent; mirrors, then signal left.'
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
      instructAt:p(-123.2,-190.2),
      // (Set going as the car stops at the kerb, 75 m behind it.)
      starts:[{actor:'cyclist',at:p(-123.2,-190.2),delay:0}],
      endAt:p(-97.7,-185.3),
      quiet:[{x:-123,z:-190,radius:40},{x:-170,z:-202,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-123.2,-190.2)},when:{actor:'cyclist',at:p(-138.4,-190.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-123.2,-190.2)},when:{actor:'cyclist',at:p(-101.1,-186.1)},frame:{yaw:-170,pitch:26},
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
      id:'coldcotes-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Coldcotes Drive, right on to Oakwood Lane',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(234.8,-185.5),
      // (Set going as the car comes along Coldcotes Drive, so it is there whatever traffic held the car up on the way; not at once, so that one
      // driving just ahead of the car is out before it comes near, and does not stand at the line giving way to it as the question is asked.)
      starts:[{actor:'emerge-car',at:p(214,-179.1),delay:8}],
      endAt:p(331.1,-183.9),
      // (And the mini-roundabout at Wykebeck Valley Road 60 m on, kept quiet until the car is through it.)
      quietUntil:p(362.1,-138.2),
      // The junction, Oakwood Lane to the right, where the blue car comes from, and to the left, where it goes; the
      // mini-roundabout.
      quiet:[{x:321,z:-211,radius:14},{x:329,z:-188,radius:14},{x:342,z:-161,radius:14},{x:315,z:-236,radius:16},{x:363,z:-148,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(287.5,-201.5)},frame:{yaw:0,pitch:22},state:'Approaching the end of Coldcotes Drive.'},
        line:{pause:{kind:'stop',at:p(314.3,-209.6)},when:{actor:'emerge-car',at:p(326.9,-192.3)},frame:{yaw:-60,pitch:28},state:'At the end of Coldcotes Drive.'},
        clear:{pause:{kind:'stop',at:p(314.3,-209.6)},when:{actor:'emerge-car',at:p(316.5,-236.1)},frame:{yaw:-20,pitch:28},state:'Still at the end of Coldcotes Drive.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Oakwood Lane knows where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Oakwood Lane, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming up Oakwood Lane from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming up Oakwood Lane from the right was close, in the lane you cross.'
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
              message:'The blue car had gone by and Oakwood Lane was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Oakwood Lane was clear both ways.'
        }
      ]
    },
    {
      id:'gipton-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Wykebeck Valley Road, right into Gipton Approach',
      instruction:'Take the next road on the right, please.',
      instructAt:p(424,207.8),
      // (Set going as the car comes down Wykebeck Valley Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(425.2,217.7),delay:0}],
      endAt:p(416.9,362.7),
      // The junction, Wykebeck Valley Road to the south, where the grey car comes from, Gipton Approach both ways (the
      // carriageway the car turns into, and the other one, which comes out on to Wykebeck Valley Road just short of the
      // turn).
      quiet:[{x:438,z:334,radius:14},{x:444,z:362,radius:16},{x:452,z:392,radius:18},{x:434,z:318,radius:12},{x:424,z:352,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(433.7,287.2)},frame:{yaw:0,pitch:20},state:'On Wykebeck Valley Road.'},
        centre:{pause:{kind:'stop',at:p(438.5,328.9)},when:{actor:'oncoming-car',at:p(442.5,356)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Gipton Approach.'},
        clear:{pause:{kind:'stop',at:p(438.5,328.9)},when:{actor:'oncoming-car',at:p(433.2,312.2)},frame:{yaw:20,pitch:32},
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
              message:'The grey car coming up Wykebeck Valley Road was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming up Wykebeck Valley Road was close, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Gipton Approach',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming up Wykebeck Valley Road: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Gipton Approach is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    }
  ]
},BEFORE));
