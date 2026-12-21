import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,EXIT_CAR,FIRST_PEDESTRIAN,ONCOMING_CAR,SECOND_PEDESTRIAN,STALLINGS_CAR,STEP_PEDESTRIAN} from './dudleyRoute1Paths';

/**
 * Dudley, First Avenue and Stallings Lane: eight challenges from the test centre on the Pensnett Trading Estate: out of
 * the car park by Second Avenue, left on to Dudley Road, left into First Avenue, pulling up and moving off on First
 * Avenue, left on to Stallings Lane, left into Second Avenue, someone stepping out between the cars parked on Second Avenue, and
 * right back into Second Avenue's arm to the test centre. Chosen from the map and the published evidence
 * (content/packs/dudley/ROUTES.md). Scene dudley-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
  message:'Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the fences on the corner hide Dudley Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-120.7,454.1)},when:{actor:'exit-car',at:p(-130,464.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Second Avenue, at the edge of Dudley Road.'}},
  'first-avenue-left':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(218.6,408.6)},when:{actor:'first-pedestrian',at:p(221.5,391.4)},panel:'right',frame:{yaw:10,pitch:40,shift:-2},
    state:'Waiting to turn left into First Avenue.'}},
  // (At the line: the hedge on the corner hides Stallings Lane to the right until there.)
  'stallings-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(289.1,-454.8)},when:{actor:'stallings-car',at:p(306,-465.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of First Avenue, at the edge of Stallings Lane.'}},
  'second-avenue-left':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(-98.9,-373.1)},when:{actor:'second-pedestrian',at:p(-106.5,-363.2)},panel:'right',frame:{yaw:20,pitch:40,shift:-2},
    state:'Waiting to turn left into Second Avenue.'}},
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'test-centre-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-131.7,369.4)},when:{actor:'oncoming-car',at:p(-138.3,405)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Second Avenue to turn right into its arm to the test centre.'}}
};

export const DUDLEY_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'dudley-1',
  title:'Dudley: First Avenue and Stallings Lane',
  scene:'dudley-route-1',
  briefing:'Dudley, First Avenue and Stallings Lane: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-279.8,z:345,headingDeg:180},
  // The test centre's car park, Second Avenue's arm and Second Avenue south, Dudley Road east, First Avenue north,
  // Stallings Lane west, Second Avenue south, and back by its arm into the car park.
  through:pts([[-200,376.6],[-125,430],[50,472.3],[214,250],[212.1,5],[240,-465],[-34,-386],[-110.4,-250],[-124.4,149.9],[-180,380.3],[-262,377.1]]),
  // Pulled in to the kerb on First Avenue (no side roads along it here: room for the cyclist to pass).
  shifts:[{from:p(212.5,39.5),to:p(212.2,14.5),left:.5}],
  actors:[
    {id:'exit-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(EXIT_CAR)},
    {id:'first-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(FIRST_PEDESTRIAN)},
    // Behind the car up First Avenue, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'stallings-car',name:'red car',colour:'#b91c1c',speed:10,path:pts(STALLINGS_CAR)},
    {id:'second-pedestrian',name:'pedestrian',colour:'#0f766e',speed:1.3,kind:'pedestrian',path:pts(SECOND_PEDESTRIAN)},
    {id:'step-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(STEP_PEDESTRIAN)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The end of Second Avenue, left on to Dudley Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-124.3,399.6),
      // (Set going as the car comes down Second Avenue, so it comes along Dudley Road as the car reaches the end.)
      starts:[{actor:'exit-car',at:p(-124.3,399.6),delay:0}],
      endAt:p(-80.5,464.4),
      // The end of Second Avenue, Dudley Road to the right, where the white car comes from, and to the left, where it
      // and the car go.
      quiet:[{x:-116,z:461,radius:8},{x:-160,z:465,radius:10},{x:-128,z:465,radius:6},{x:-78,z:464,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-125,431.6)},frame:{yaw:0,pitch:22},state:'Driving down Second Avenue to Dudley Road.'},
        line:{pause:{kind:'stop',at:p(-120.7,454.1)},when:{actor:'exit-car',at:p(-130,464.9)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-120.7,454.1)},when:{actor:'exit-car',at:p(-75,465.1)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Dudley Road know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Dudley Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Dudley Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Dudley Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: along Dudley Road, for anyone crossing to the estate.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Dudley Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'first-avenue-left',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'Dudley Road, left into First Avenue',
      instruction:'Take the next road on the left, please.',
      instructAt:p(146.6,447.8),
      starts:[{actor:'first-pedestrian',at:p(146.6,447.8),delay:0}],
      endAt:p(216.7,364.3),
      // The end of First Avenue, and Dudley Road up to it.
      quiet:[{x:220,z:394,radius:16},{x:218,z:408,radius:14},{x:217,z:372,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(199.6,419.8)},frame:{yaw:0,pitch:22},state:'On Dudley Road at 30 mph, First Avenue ahead on the left.'},
        mouth:{pause:{kind:'stop',at:p(218.6,408.6)},when:{actor:'first-pedestrian',at:p(221.5,391.4)},frame:{yaw:10,pitch:30},
          state:'Waiting to turn left into First Avenue.'},
        clear:{pause:{kind:'stop',at:p(218.6,408.6)},when:{actor:'first-pedestrian',at:p(211,392.8)},frame:{yaw:10,pitch:30},
          state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time for First Avenue.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'mouth'},
          explain:'Interior and left mirrors (a cyclist could be on your left), then signal left for First Avenue.'
        },
        {
          id:'mouth',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in at someone crossing',
              message:'The pedestrian was crossing the end of First Avenue. Someone already crossing a road you turn into has priority: wait for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the end of First Avenue, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into First Avenue',
              message:'Before you turn, look into First Avenue again: someone else may be about to cross, or a car coming out.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and First Avenue was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into First Avenue again and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'first-avenue-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'First Avenue, on the straight past Dandy Bank Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(213.7,154.4),
      starts:[{actor:'cyclist',at:p(213.7,154.4),delay:0}],
      endAt:p(212.2,14.5),
      selfCancel:false,
      // The pull-up, and First Avenue behind it.
      quiet:[{x:212,z:15,radius:34},{x:213,z:90,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(212.5,39.5)},frame:{yaw:-15,pitch:28},state:'On First Avenue at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(212.2,14.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of Dandy Bank Road and the other side roads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of the side road could not see past you.'}},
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
      id:'first-avenue-move-off',
      turn:'right',
      title:'Moving off',
      where:'First Avenue, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(212.2,14.5),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(213.7,154.4),delay:0}],
      endAt:p(211.9,-13.5),
      quiet:[{x:212,z:15,radius:40},{x:213,z:90,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(212.2,14.5)},when:{actor:'cyclist',at:p(213,35.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(212.2,14.5)},when:{actor:'cyclist',at:p(212.2,-18)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on up First Avenue, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'stallings-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of First Avenue, left on to Stallings Lane',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(275.8,-408.7),
      // (Set going as the direction is given, so it comes along Stallings Lane as the car reaches the end.)
      starts:[{actor:'stallings-car',at:p(275.8,-408.7),delay:0}],
      endAt:p(256.5,-465.2),
      // The end of First Avenue, Stallings Lane to the right, where the red car comes from, and to the left, where it
      // and the car go.
      // (And the side road at First Avenue's west arm kept quiet until the car is past it: in traffic a car coming out
      // there met the car.)
      quietUntil:p(70,-436),
      quiet:[{x:290,z:-462,radius:14},{x:330,z:-466,radius:24},{x:250,z:-465,radius:22},{x:80,z:-437,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(284.7,-437.4)},frame:{yaw:0,pitch:22},state:'On First Avenue, Stallings Lane ahead.'},
        line:{pause:{kind:'stop',at:p(289.1,-454.8)},when:{actor:'stallings-car',at:p(306,-465.4)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(289.1,-454.8)},when:{actor:'stallings-car',at:p(250,-465.1)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Stallings Lane know where you are going.'}},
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
              message:'Look right first: Stallings Lane is a dual carriageway, and its near side carries the traffic coming from the right, the lane you join.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Stallings Lane from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Stallings Lane from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: along Stallings Lane, for anyone crossing at the end of First Avenue.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Stallings Lane was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by.'
        }
      ]
    },
    {
      id:'second-avenue-left',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'Stallings Lane, left into Second Avenue',
      instruction:'Take the next road on the left, please.',
      instructAt:p(-47.6,-381.4),
      starts:[{actor:'second-pedestrian',at:p(-47.6,-381.4),delay:0}],
      endAt:p(-109.4,-331.5),
      // The end of Second Avenue, and Stallings Lane up to it, past the side road at First Avenue's west arm (in traffic a
      // car turning there met the car).
      quiet:[{x:-108,z:-364,radius:16},{x:-99,z:-373,radius:14},{x:-109,z:-340,radius:12},{x:80,z:-437,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-86.9,-374.2)},frame:{yaw:0,pitch:22},state:'On Stallings Lane, Second Avenue ahead on the left.'},
        mouth:{pause:{kind:'stop',at:p(-98.9,-373.1)},when:{actor:'second-pedestrian',at:p(-106.5,-363.2)},frame:{yaw:20,pitch:30},
          state:'Waiting to turn left into Second Avenue.'},
        clear:{pause:{kind:'stop',at:p(-98.9,-373.1)},when:{actor:'second-pedestrian',at:p(-116,-362.9)},frame:{yaw:20,pitch:30},
          state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time for Second Avenue: the traffic behind on Stallings Lane is quick.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'mouth'},
          explain:'Interior and left mirrors, then signal left for Second Avenue.'
        },
        {
          id:'mouth',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in at someone crossing',
              message:'The pedestrian was crossing the end of Second Avenue. Someone already crossing a road you turn into has priority: wait for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the end of Second Avenue, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Second Avenue',
              message:'Before you turn, look into Second Avenue again: someone else may be about to cross, or a lorry coming out of the estate.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and Second Avenue was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into Second Avenue again and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'second-avenue-pedestrian',
      title:'Pedestrian stepping out',
      where:'Second Avenue, someone stepping out between the parked cars',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-115.8,-121.8),
      starts:[{actor:'step-pedestrian',at:p(-115.8,-121.8),delay:0}],
      endAt:p(-118.8,-41.9),
      quiet:[{x:-118,z:-85,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-116.9,-101.8)},when:{actor:'step-pedestrian',at:p(-122.2,-80)},frame:{yaw:0,pitch:28},
          state:'On Second Avenue at 20 mph, cars parked along the other side.'},
        held:{pause:{kind:'stop',at:p(-117.3,-91.9)},when:{actor:'step-pedestrian',at:p(-112.2,-80)},frame:{yaw:0,pitch:26},
          state:'Stopped short of where the pedestrian crossed.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','flash-lights','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'unsafe',id:'drove-at-pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove on at someone stepping out',
              message:'The pedestrian had stepped out from between the parked cars into the road ahead. Slow down and stop for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the pedestrian',
              message:'Flashing your headlights means only "I am here": the pedestrian could take it as a signal to cross, or to stop in the road.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-left','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then slow down and stop: someone was stepping out from between the parked cars.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and on the footway: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across, on the footway.'
        }
      ]
    },
    {
      id:'test-centre-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Second Avenue, right into its arm to the test centre',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-131.9,307.5),
      // (Set going as the direction is given: paced to come along as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(-131.9,307.5),delay:0}],
      endAt:p(-170.8,380.3),
      // The junction, Second Avenue ahead, where the grey car comes from, and the arm to the test centre; and Second
      // Avenue south of the staggered junction, narrow with cars parked along it, where traffic met the car head on.
      quiet:[{x:-133,z:380,radius:14},{x:-138,z:420,radius:20},{x:-160,z:381,radius:14},{x:-131,z:345,radius:16},{x:-128,z:200,radius:45},{x:-131,z:275,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(-133,347.5)},frame:{yaw:0,pitch:20},state:'On Second Avenue at 20 mph.'},
        centre:{pause:{kind:'stop',at:p(-131.7,369.4)},when:{actor:'oncoming-car',at:p(-138.3,405)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the arm to the test centre.'},
        clear:{pause:{kind:'stop',at:p(-131.7,369.4)},when:{actor:'oncoming-car',at:p(-134.6,345)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The grey car was coming up Second Avenue towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming up Second Avenue towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the arm',
              message:'Look into the arm before you turn: someone may be walking across its mouth to the test centre.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the arm is clear, then turn: the grey car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
