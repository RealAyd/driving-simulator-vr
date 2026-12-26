import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEAVE_CAR,LOST_CAR,ONCOMING_CAR,STNIC_CAR} from './bodminRoute4Paths';

/**
 * Bodmin route 4, Fore Street and Westheath Avenue: eight challenges from the test centre at Walker Lines: right out of
 * the test centre on to Beatrice Road, Normandy Way west, right out of it on to Lostwithiel Road, St Nicholas Street
 * north, left into Fore Street, Lower Bore Street, pulling up and moving off on Higher Bore Street, the Dunmere Road
 * mini-roundabouts, the signal crossing on Westheath Avenue, Vivian Road and St Mary's Road, right into Rock Lane, Barn
 * Lane, Beacon Road, Harleigh Road and right from it on to St Nicholas Street, then Lostwithiel Road and Normandy Way
 * towards the test centre. Chosen from the map and the published evidence (content/packs/bodmin/ROUTES.md). Scene
 * bodmin-route-4 (OpenStreetMap). A practice route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them, and they have every right to be there.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the houses on the corner hide Lostwithiel Road until there.)
  'lostwithiel-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(601.8,408.6)},when:{actor:'lost-car',at:p(587.8,393.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Normandy Way.'}},
  // (Slowed for the turn: the pedestrian, not the map, sets the moment.)
  'fore-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(197.3,-509.1)},when:{actor:'fore-pedestrian',at:p(198.5,-521.2)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'Slowed to turn left into Fore Street.'}},
  'westheath-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-976.2,-394.4)},lights:'red',when:{actor:'westheath-pedestrian',at:p(-1005.8,-373.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Westheath Avenue. The lights are red.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'rock-lane-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-971.2,-136)},when:{actor:'oncoming-car',at:p(-958.7,-175.4)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on St Mary\'s Road to turn right into Rock Lane.'}},
  // (At the line: the walls on the corner hide St Nicholas Street until there.)
  'st-nicholas-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(295.5,-57.1)},when:{actor:'stnic-car',at:p(315.5,-44.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Harleigh Road.'}}
};

export const BODMIN_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bodmin-4',
  title:'Bodmin: Fore Street and Westheath Avenue',
  scene:'bodmin-route-4',
  briefing:'Bodmin, Fore Street and Westheath Avenue: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:1073.5,z:667.9,headingDeg:138.56},
  // The test centre's way out, Beatrice Road, Normandy Way west, Lostwithiel Road and St Nicholas Street north, Fore
  // Street, Lower and Higher Bore Street, the Dunmere Road mini-roundabouts, Westheath Avenue, Vivian Road, Queen's
  // Crescent, St Mary's Road, Rock Lane, Barn Lane, Beacon Road, Harleigh Road, St Nicholas Street, Lostwithiel Road and
  // Normandy Way.
  through:pts([[918,571],[761,418],[595,410],[480,200],[374.7,22.2],[190.7,-375.8],[149,-561],[-174,-622],[-550,-605],[-865,-492],
    [-964,-408],[-1076,-307],[-1013,17],[-968,-142],[-738,-178],[-450,-240],[-290,-265],[11,-216],[45,-25],[205,207],[356,219],
    [306,-59],[456,158],[598,407],[761,418]]),
  // Pulled in to the kerb on Higher Bore Street.
  shifts:[{from:p(-534.2,-603.7),to:p(-564.2,-602),left:0.58}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    {id:'lost-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(LOST_CAR)},
    // Across the mouth of Fore Street, from the far side towards the car.
    {id:'fore-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[199.3,-522.1],[197.5,-520],[193.5,-515.5]])},
    // Behind the car along Higher Bore Street, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // Across Westheath Avenue on the crossing, from the far kerb into the car's lane.
    {id:'westheath-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-1008,-376.3],[-1003.6,-371.3],[-1000.8,-368]])},
    {id:'oncoming-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(ONCOMING_CAR)},
    {id:'stnic-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(STNIC_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, right on to Beatrice Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(1073.5,667.9),
      // (Set going as the car moves off, so it comes up Beatrice Road as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(1073.5,667.9),delay:0}],
      endAt:p(1057.5,707.9),
      // The way out, Beatrice Road to the right, where the orange car comes from, and to the left, where it goes.
      // (And Normandy Way on to its bend, kept quiet until the car is past: narrow, with cars parked, a stream coming the
      // other way through the one gap kept the car standing at it.)
      quiet:[{x:1085.6,z:684.7,radius:16},{x:1061.6,z:701.7,radius:20},{x:1117.6,z:659.7,radius:22},{x:1010,z:668,radius:34}],
      quietUntil:p(998,658),
      place:{
        line:{pause:{kind:'stop',at:p(1084.1,679.8)},when:{actor:'leave-car',at:p(1069.6,696.7)},frame:{yaw:-60,pitch:32},
          state:'At the end of the way out, at the edge of Beatrice Road.'},
        clear:{pause:{kind:'stop',at:p(1084.1,679.8)},when:{actor:'leave-car',at:p(1105,668.6)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of Beatrice Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic coming up Beatrice Road from the right is in the lane you cross.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Beatrice Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming up Beatrice Road from the right was close, in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the orange car coming up Beatrice Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes down Beatrice Road from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Beatrice Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Beatrice Road was clear.'
        }
      ]
    },
    {
      id:'lostwithiel-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Normandy Way, right at its end on to Lostwithiel Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(653.2,431.8),
      // (Set going as the car comes along Normandy Way, so it comes down Lostwithiel Road as the car gets to the line.)
      starts:[{actor:'lost-car',at:p(653.2,431.8),delay:0}],
      endAt:p(576.3,379.5),
      // The junction, Lostwithiel Road to the right, where the blue car comes from, and to the left, where it goes.
      // (And Normandy Way at the end of Omaha Road: in traffic, a car squeezed past the car there.)
      quiet:[{x:596,z:409,radius:20},{x:580,z:380,radius:22},{x:612,z:435,radius:22},{x:765,z:418,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(627,417.6)},frame:{yaw:0,pitch:22},state:'Approaching the end of Normandy Way.'},
        line:{pause:{kind:'stop',at:p(601.8,408.6)},when:{actor:'lost-car',at:p(587.8,393.5)},frame:{yaw:-70,pitch:26},state:'At the end of Normandy Way.'},
        clear:{pause:{kind:'stop',at:p(601.8,408.6)},when:{actor:'lost-car',at:p(614,437.9)},frame:{yaw:-20,pitch:26},state:'Still at the end of Normandy Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Lostwithiel Road knows where you are going.'}},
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
              message:'Look right first: turning right, you cross the near lane of Lostwithiel Road, and its traffic comes down from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Lostwithiel Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Lostwithiel Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes up Lostwithiel Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Lostwithiel Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Lostwithiel Road was clear both ways.'
        }
      ]
    },
    {
      id:'fore-left',
      turn:'left',
      title:'Turning left, someone crossing the side road',
      where:'Turf Street, left into Fore Street',
      // (Given before Crinnick's Hill, the first road on the left, 43 m on.)
      instruction:'Take the second road on the left, please.',
      instructAt:p(181.4,-415),
      // (Set going as the car comes up St Nicholas Street towards Fore Street.)
      starts:[{actor:'fore-pedestrian',at:p(181.4,-415),delay:0}],
      endAt:p(171.6,-543.3),
      // The mouth of Fore Street, and Turf Street at it.
      quiet:[{x:198,z:-518,radius:16},{x:190,z:-498,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(186.5,-492.7)},frame:{yaw:0,pitch:22},state:'On Turf Street, Fore Street ahead on the left.'},
        line:{pause:{kind:'stop',at:p(197.3,-509.1)},when:{actor:'fore-pedestrian',at:p(199.5,-522.2)},panel:'right',frame:{yaw:-20,pitch:34,shift:-3},state:'Slowed to turn into Fore Street.'},
        clear:{pause:{kind:'stop',at:p(197.3,-509.1)},when:{actor:'fore-pedestrian',at:p(193.5,-515.5)},panel:'right',frame:{yaw:-30,pitch:34,shift:-3},state:'Still waiting to turn in.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn in.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the turn',
              message:'Slow down for the turn: someone was walking towards the mouth of Fore Street.'}}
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
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into the road you are turning into first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'turned-into-pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in on the pedestrian',
              message:'The pedestrian was crossing the mouth of Fore Street. People crossing the road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['look-left','look-right','give-way'],['look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the mouth of Fore Street, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Fore Street',
              message:'Look into Fore Street again before you turn: the pedestrian may not be the only one crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The pedestrian was across and nothing was coming: this was the time to turn.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Fore Street again, then turn in: the pedestrian was across.'
        }
      ]
    },
    {
      id:'higher-bore-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Higher Bore Street, west of Lower Bore Street',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-486.3,-605.9),
      starts:[{actor:'cyclist',at:p(-486.3,-605.9),delay:0}],
      endAt:p(-564.2,-602),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:-564,z:-602,radius:34},{x:-534,z:-604,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-534.2,-603.7)},frame:{yaw:-15,pitch:28},state:'On Higher Bore Street.'},
        stopped:{pause:{kind:'stop',at:p(-564.2,-602)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the junction.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in from the side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junction; mirrors, then signal left.'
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
      id:'higher-bore-move-off',
      turn:'right',
      title:'Moving off',
      where:'Higher Bore Street, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-564.2,-602),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-483.3,-606.1),delay:0}],
      endAt:p(-615.2,-603.1),
      quiet:[{x:-564,z:-602,radius:50},{x:-615,z:-603,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(-564.2,-602)},when:{actor:'cyclist',at:p(-549.3,-605.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-564.2,-602)},when:{actor:'cyclist',at:p(-591.2,-602.3)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Higher Bore Street, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'westheath-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Westheath Avenue, the signal crossing past the Dunmere Road mini-roundabouts',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-944.6,-421.7),
      // (Set going as the car leaves the mini-roundabouts, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'westheath-pedestrian',at:p(-944.6,-421.7),delay:0}],
      lights:p(-1004.9,-371.3),
      endAt:p(-1027.6,-348.9),
      // The crossing, the approach to it, and the road past it.
      // (And Vivian Road, Queen's Crescent and St Mary's Road on to Rock Lane, kept quiet until the car is past: narrow,
      // with cars parked, cars squeezed past the car there in traffic.)
      quiet:[{x:-1005,z:-371,radius:22},{x:-976,z:-394,radius:18},{x:-1030,z:-348,radius:14},{x:-1150,z:-243,radius:30},
        {x:-1125,z:-150,radius:30},{x:-1104,z:-62,radius:30},{x:-1060,z:-20,radius:30},{x:-1010,z:5,radius:26}],
      quietUntil:p(-1008.6,-0.6),
      place:{
        approach:{pause:{kind:'moving',at:p(-976.2,-394.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(-997.6,-375.4)},lights:'red',when:{actor:'westheath-pedestrian',at:p(-1005.8,-373.8)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-997.6,-375.4)},lights:'red',when:{actor:'westheath-pedestrian',at:p(-1000.8,-368)},frame:{yaw:0,pitch:30},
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
      id:'rock-lane-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'St Mary\'s Road, right into Rock Lane',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-986,-78.1),
      // (Set going before the direction is given, so it comes down St Mary's Road as the car comes up to wait.)
      starts:[{actor:'oncoming-car',at:p(-1008.6,-0.6),delay:0}],
      endAt:p(-924.2,-136.6),
      // The junction, St Mary's Road to the north, where the white car comes from, and Rock Lane.
      // (And Rock Lane's end at Barn Lane, kept quiet until the car is past: narrow, with cars parked, a car squeezed past
      // the car there in traffic.)
      // (And Beacon Road's end at Harleigh Road: a car from Beacon Road east squeezed past the car there in traffic.)
      quiet:[{x:-968,z:-142,radius:20},{x:-956,z:-185,radius:24},{x:-940,z:-138,radius:16},{x:-560,z:-300,radius:30},
        {x:357,z:218,radius:26}],
      quietUntil:p(348.3,180.6),
      place:{
        approach:{pause:{kind:'moving',at:p(-977.1,-112.9)},frame:{yaw:0,pitch:20},state:'On St Mary\'s Road.'},
        centre:{pause:{kind:'stop',at:p(-971.2,-136)},when:{actor:'oncoming-car',at:p(-958.7,-175.4)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Rock Lane.'},
        clear:{pause:{kind:'stop',at:p(-971.2,-136)},when:{actor:'oncoming-car',at:p(-973.9,-112.4)},frame:{yaw:40,pitch:32},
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
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The white car coming down St Mary\'s Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the white car coming down St Mary\'s Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Rock Lane',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Rock Lane is clear to turn into, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'st-nicholas-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Harleigh Road, right at its end on to St Nicholas Street',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(302.2,6.6),
      // (Set going as the car comes up Harleigh Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'stnic-car',at:p(302.2,6.6),delay:0}],
      endAt:p(338.8,-22),
      // The junction, St Nicholas Street to the right, where the red car comes from, and to the left, where it goes.
      quiet:[{x:302,z:-60,radius:20},{x:320,z:-38,radius:22},{x:282,z:-82,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(290.9,-33.5)},frame:{yaw:0,pitch:22},state:'Approaching the end of Harleigh Road.'},
        line:{pause:{kind:'stop',at:p(295.5,-57.1)},when:{actor:'stnic-car',at:p(315.5,-44.4)},frame:{yaw:-70,pitch:26},state:'At the end of Harleigh Road.'},
        clear:{pause:{kind:'stop',at:p(295.5,-57.1)},when:{actor:'stnic-car',at:p(281.9,-82.2)},frame:{yaw:-20,pitch:26},state:'Still at the end of Harleigh Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on St Nicholas Street knows where you are going.'}},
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
              message:'Look right first: turning right, you cross the near lane of St Nicholas Street, and its traffic comes up from Lostwithiel Road on the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming up St Nicholas Street from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming up St Nicholas Street from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes down St Nicholas Street from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and St Nicholas Street was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and St Nicholas Street was clear both ways.'
        }
      ]
    }
  ]
},BEFORE));
